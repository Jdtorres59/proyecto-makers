import { formatearCOP, type Paso, simular, textoDePrediccion } from '@makers/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, type ImageSource } from 'expo-image';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  type AnimatedRef,
  FadeIn,
  FadeInDown,
  Easing,
  Keyframe,
  measure,
  type SharedValue,
  useAnimatedRef,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { acento, Apilado, Espacio, Forma, Fuente, Movimiento, useLetraGrande, useTema } from '@/constants/tema';
import { grabado, sticker } from '@/lib/assets';
import { haptica } from '@/lib/haptica';

import { Boton } from './boton';
import { CalculadoraNeto } from './calculadora-neto';
import { Cifra } from './cifra';
import { Deslizador } from './deslizador';
import { Entrada } from './entrada';
import { CAE, useCuadros } from './gotas';
import { Icono } from './icono';
import { BurbujaLuca, Luca } from './luca';
import { conCifras, Nota, textoCasi, useAnunciar } from './nota';
import { Checklist, Premium } from './pasos-checklist';
import { Emparejar, TocarZona, Voltear } from './pasos-modulo1';
import { type Respuesta, useResponder } from './respuesta';
import { Tarjeta } from './tarjeta';
import { Texto } from './texto';

type Props = {
  paso: Paso;
  /** El paso ya permite seguir. */
  alListo(): void;
  /** Para "accion": la persona dice que ya la cumplió. */
  alCumplirAccion?(): void;
  /** La lección tiene escena con Luca: la regla no lo repite. */
  conEscena?: boolean;
  /** Cada respuesta en un paso calificado, con su intento. Los pasos sin calificar no lo llaman. */
  alResponder?(r: Respuesta): void;
  /** Para un "estimar" de predicción: al revelar, el valor que la persona predijo (en pesos). Lo mide `prediccion_neto`. */
  alPredecir?(predicho: number): void;
  /** Para "Tu neto" (`guardaEnPerfil`): el salario con que empieza el campo, el del perfil si lo hay. */
  salarioInicial?: number;
  /** Para "Tu neto" (`guardaEnPerfil`): el bruto calculable del campo, que la lección guarda al seguir. */
  alBruto?(bruto: number | null): void;
};

/** Pinta cualquier paso del contrato `Paso` de packages/core. Un tipo nuevo exige un caso nuevo aquí. */
export function PasoVista({ paso, alListo, alCumplirAccion, conEscena, alResponder, alPredecir, salarioInicial, alBruto }: Props) {
  // PasoVista se monta de nuevo en cada paso (key), así los intentos empiezan en 1.
  const responder = useResponder(alResponder);
  switch (paso.tipo) {
    case 'idea':
      return <Idea paso={paso} alListo={alListo} />;
    case 'opcion_multiple':
      return <OpcionMultiple paso={paso} alListo={alListo} responder={responder} />;
    case 'estimar':
      return <Estimar paso={paso} alListo={alListo} responder={responder} alPredecir={alPredecir} />;
    case 'ordenar':
      return <Ordenar paso={paso} alListo={alListo} responder={responder} />;
    case 'repartir':
      return <Repartir paso={paso} alListo={alListo} />;
    case 'comparar':
      return <Comparar paso={paso} alListo={alListo} />;
    case 'regla':
      return <Regla paso={paso} alListo={alListo} conEscena={conEscena} />;
    case 'accion':
      return <Accion paso={paso} alListo={alListo} alCumplir={alCumplirAccion} />;
    case 'clasificar':
      return <Clasificar paso={paso} alListo={alListo} responder={responder} />;
    case 'simular':
      return <Simular paso={paso} alListo={alListo} salarioInicial={salarioInicial} alBruto={alBruto} />;
    case 'voltear':
      return <Voltear paso={paso} alListo={alListo} />;
    case 'emparejar':
      return <Emparejar paso={paso} alListo={alListo} responder={responder} />;
    case 'tocar_zona':
      return <TocarZona paso={paso} alListo={alListo} responder={responder} />;
    case 'checklist':
      return <Checklist paso={paso} alListo={alListo} />;
    case 'premium':
      return <Premium paso={paso} alListo={alListo} />;
    default: {
      // Un tipo nuevo en core sin caso aquí no compila.
      const sinPintar: never = paso;
      return sinPintar;
    }
  }
}

type De<T extends Paso['tipo']> = { paso: Extract<Paso, { tipo: T }>; alListo(): void; responder?: (bien: boolean) => void };

export { conCifras };

/** Llama alListo una vez al montar: pasos que no piden nada para seguir. */
function useListoAlMontar(alListo: () => void) {
  useEffect(() => {
    alListo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Idea({ paso, alListo }: De<'idea'>) {
  const tema = useTema();
  useListoAlMontar(alListo);
  return (
    <View style={estilos.columna}>
      <Entrada indice={0} style={{ gap: Espacio.s }}>
        {paso.opcional ? (
          // Bonus: se lee si sirve; "Seguir" funciona igual. El texto va con la palabra, no solo con el color.
          <View style={[estilos.aviso, { alignSelf: 'flex-start', borderColor: tema.linea, backgroundColor: tema.superficie }]} accessibilityLabel={`Opcional: ${paso.opcional}`}>
            <Icono nombre="chispa" tamano={16} color={tema.texto} />
            <Texto tipo="pequeno" style={{ fontFamily: Fuente.negrita }}>
              Opcional · {paso.opcional}
            </Texto>
          </View>
        ) : null}
        <Texto tipo="titulo2">{paso.titulo}</Texto>
      </Entrada>
      <Entrada indice={1}>
        <BurbujaLuca texto={conCifras(paso.texto)} pose="explica" />
      </Entrada>
      {paso.tuyo ? (
        <Entrada indice={2}>
          <Tarjeta variante="superficie" style={{ gap: Espacio.xs }}>
            <View style={estilos.fila}>
              <Icono nombre="chispa" tamano={18} color={tema.texto} />
              <Texto tipo="pequeno" style={{ fontFamily: Fuente.negrita }}>
                Con tus números
              </Texto>
            </View>
            <Texto>{paso.tuyo}</Texto>
          </Tarjeta>
        </Entrada>
      ) : null}
    </View>
  );
}

/** Opción grande con su estado: neutra, elegida bien (verde con visto) o mal (tiembla y se apaga a 0,7). */
export function Opcion({ texto, estado, alTocar, deshabilitada }: { texto: string; estado: 'neutra' | 'bien' | 'mal'; alTocar(): void; deshabilitada?: boolean }) {
  const tema = useTema();
  const x = useSharedValue(0);
  const animado = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  useEffect(() => {
    if (estado === 'mal') x.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 70 }), withTiming(-5, { duration: 60 }), withSpring(0, Movimiento.resorte)));
  }, [estado, x]);
  const bien = estado === 'bien';
  return (
    <Pressable onPress={alTocar} disabled={deshabilitada} accessibilityRole="button" accessibilityLabel={`${texto}${bien ? '. Correcta' : estado === 'mal' ? '. No es esta' : ''}`} aria-selected={bien} aria-disabled={!!deshabilitada}>
      <Animated.View
        style={[
          estilos.opcion,
          { borderColor: tema.linea, backgroundColor: bien ? tema.verde : tema.papel, opacity: estado === 'mal' ? 0.7 : 1 }, // 0,7: el texto descartado sigue en 5,9:1 en claro
          animado,
        ]}>
        <Texto tipo="cuerpoFuerte" color={bien ? tema.sobreVerde : tema.texto} style={{ flex: 1 }}>
          {texto}
        </Texto>
        {bien ? <Icono nombre="check" tamano={20} color={tema.sobreVerde} /> : estado === 'mal' ? <Icono nombre="cerrar" tamano={18} color={tema.textoSuave} /> : null}
      </Animated.View>
    </Pressable>
  );
}

function OpcionMultiple({ paso, alListo, responder }: De<'opcion_multiple'>) {
  const [malas, setMalas] = useState<string[]>([]);
  const [acerto, setAcerto] = useState(false);
  const elegir = (id: string) => {
    if (acerto || malas.includes(id)) return;
    responder?.(id === paso.correcta);
    if (id === paso.correcta) {
      haptica.logro();
      setAcerto(true);
      alListo();
    } else {
      haptica.firme();
      setMalas((m) => [...m, id]);
    }
  };
  const nota = acerto ? paso.siAcierta : malas.length ? paso.siFalla : null;
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={conCifras(paso.pregunta)} pose="piensa" />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        {paso.opciones.map((o) => (
          <Opcion
            key={o.id}
            texto={o.texto}
            estado={acerto && o.id === paso.correcta ? 'bien' : malas.includes(o.id) ? 'mal' : 'neutra'}
            deshabilitada={acerto || malas.includes(o.id)}
            alTocar={() => elegir(o.id)}
          />
        ))}
      </Entrada>
      {nota ? (
        <Animated.View key={nota} entering={FadeInDown.springify().damping(Movimiento.resorte.damping)}>
          <Nota texto={nota} bien={acerto} />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Qué tan cerca quedó la apuesta: dentro del 10 % de la respuesta cuenta como acierto. */
function veredicto(apuesta: number, respuesta: number) {
  const diferencia = respuesta - apuesta;
  if (diferencia === 0) return { bien: true, texto: 'Exacto. Le pegaste.' };
  const cerca = Math.abs(diferencia) <= Math.abs(respuesta) * 0.1;
  const cuanto = formatearCOP(Math.abs(diferencia));
  if (cerca) return { bien: true, texto: `Muy cerca: te ${diferencia > 0 ? 'faltaron' : 'pasaste por'} ${cuanto}.` };
  return { bien: false, texto: diferencia > 0 ? `Te quedaste corto por ${cuanto}.` : `Te pasaste por ${cuanto}.` };
}

/** Una predicción no se califica: solo se dice dónde quedó frente a la respuesta. */
function comparacion(apuesta: number, respuesta: number) {
  const diferencia = respuesta - apuesta;
  if (diferencia === 0) return `Predijiste ${formatearCOP(apuesta)}: justo eso.`;
  return `Predijiste ${formatearCOP(apuesta)}: es ${formatearCOP(Math.abs(diferencia))} ${diferencia > 0 ? 'más' : 'menos'} de lo que pensabas.`;
}

function Estimar({ paso, alListo, responder, alPredecir }: De<'estimar'> & { alPredecir?(predicho: number): void }) {
  const tema = useTema();
  // Arranca en la mitad: no le sugiere a nadie una respuesta.
  const medio = paso.min + Math.round((paso.max - paso.min) / 2 / paso.paso) * paso.paso;
  const [apuesta, setApuesta] = useState(medio);
  const [revelado, setRevelado] = useState(false);
  // Un doble toque llega antes de que `revelado` cambie: el ref evita responder o predecir dos veces.
  const yaRevelado = useRef(false);
  const prediccion = paso.prediccion === true;
  // Con gotas que caen, la nota (que baja la pantalla hasta ella) espera a que caigan: primero se ve el bruto.
  const reducido = useReducedMotion();
  const esperaNota = paso.caida && !reducido ? duracionCaida(paso.caida.gotas.length) : 0;
  const [notaVisible, setNotaVisible] = useState(false);
  useEffect(() => {
    if (!revelado) return;
    const id = setTimeout(() => setNotaVisible(true), esperaNota);
    return () => clearTimeout(id);
  }, [revelado, esperaNota]);
  // La predicción no se califica; si el paso trae textos por cercanía, core elige cuál dice Luca.
  const juicio = prediccion
    ? { bien: false, texto: [comparacion(apuesta, paso.respuesta), textoDePrediccion(paso, apuesta)].filter(Boolean).join(' ') }
    : veredicto(apuesta, paso.respuesta);
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={conCifras(paso.pregunta)} pose="piensa" />
      </Entrada>
      {!revelado ? (
        <Entrada indice={1} style={{ gap: Espacio.m }}>
          <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
            {prediccion ? 'Tu predicción' : 'Lo que crees'}
          </Texto>
          <Texto tipo="gigante" esCifra style={{ textAlign: 'center', marginTop: -Espacio.s }} accessibilityElementsHidden aria-hidden>
            {formatearCOP(apuesta)}
          </Texto>
          <Deslizador
            min={paso.min}
            max={paso.max}
            paso={paso.paso}
            valor={apuesta}
            alCambiar={setApuesta}
            etiqueta={prediccion ? 'Tu predicción' : 'Lo que crees'}
            textoValor={formatearCOP(apuesta)}
          />
          <View style={estilos.extremos}>
            <Texto tipo="pequeno" suave esCifra>
              {formatearCOP(paso.min)}
            </Texto>
            <Texto tipo="pequeno" suave esCifra>
              {formatearCOP(paso.max)}
            </Texto>
          </View>
          <Boton
            titulo={prediccion ? 'Guardar mi predicción' : 'Ver la respuesta'}
            variante="secundario"
            onPress={() => {
              if (revelado || yaRevelado.current) return;
              yaRevelado.current = true;
              haptica.firme();
              setRevelado(true);
              // Una predicción no se califica: no responde, pero avisa lo que predijo.
              if (prediccion) alPredecir?.(apuesta);
              else responder?.(juicio.bien);
              alListo();
            }}
          />
        </Entrada>
      ) : (
        <Animated.View entering={FadeIn.duration(Movimiento.medio)} style={{ gap: Espacio.m }}>
          {paso.caida ? <CaidaDeGotas desde={paso.caida.desde} gotas={paso.caida.gotas} /> : null}
          {prediccion ? (
            // Una predicción no se califica: se pone junto a la respuesta, sin visto ni equis.
            <Tarjeta variante="superficie" style={{ gap: Espacio.xs }}>
              <Texto tipo="pequeno" suave style={{ fontFamily: Fuente.negrita }}>
                Tu predicción
              </Texto>
              <Texto tipo="titulo2" esCifra>
                {formatearCOP(apuesta)}
              </Texto>
            </Tarjeta>
          ) : null}
          <Tarjeta variante="maiz" style={{ gap: Espacio.m }}>
            <Texto tipo="pequeno" color={tema.sobreMaiz} style={{ fontFamily: Fuente.negrita }}>
              La respuesta
            </Texto>
            <Cifra valor={paso.respuesta} tamano={44} color={tema.sobreMaiz} />
            <ReglaRevelada min={paso.min} max={paso.max} apuesta={apuesta} respuesta={paso.respuesta} />
            <Texto color={tema.sobreMaiz}>{paso.cuenta}</Texto>
          </Tarjeta>
          {/* Sin calificar, Luca no celebra ni se pone atento: solo explica. */}
          {notaVisible ? <Nota bien={juicio.bien} neutra={prediccion} texto={juicio.texto} /> : null}
        </Animated.View>
      )}
    </View>
  );
}

/**
 * La revelación con gotas (lección 1 del Módulo 1): del bruto caen, una tras otra, las gotas de los descuentos con su
 * monto. Las cifras vienen hechas del contenido. Con "Reducir movimiento", `useCuadros` deja cada gota en su último cuadro.
 */
const CAIDA_DEMORA = 300;
const CAIDA_ENTRE_GOTAS = 650;
const CAIDA_CUADRO = 170;
/** Cuánto tardan en caer todas las gotas, más un respiro para leer los montos. */
const duracionCaida = (gotas: number) => CAIDA_DEMORA + (gotas - 1) * CAIDA_ENTRE_GOTAS + CAE.length * CAIDA_CUADRO + 600;

function CaidaDeGotas({ desde, gotas }: { desde: number; gotas: { texto: string; monto: number }[] }) {
  const tema = useTema();
  return (
    <View accessible accessibilityLabel={`De ${formatearCOP(desde)} se quedaron por el camino: ${gotas.map((g) => `${g.texto}, ${formatearCOP(g.monto)}`).join('; ')}.`}>
      <Tarjeta variante="papel" style={{ gap: Espacio.s }}>
        <Texto tipo="pequeno" suave style={{ fontFamily: Fuente.negrita }}>
          Lo que dice tu contrato
        </Texto>
        <Texto tipo="titulo" esCifra>
          {formatearCOP(desde)}
        </Texto>
        <View style={estilos.gotasCaen} aria-hidden>
          {gotas.map((g, i) => (
            <GotaQueCae key={i} texto={g.texto} monto={g.monto} demora={CAIDA_DEMORA + i * CAIDA_ENTRE_GOTAS} color={tema.textoSuave} />
          ))}
        </View>
      </Tarjeta>
    </View>
  );
}

function GotaQueCae({ texto, monto, demora, color }: { texto: string; monto: number; demora: number; color: string }) {
  const tema = useTema();
  const cuadro = useCuadros(CAE.length, CAIDA_CUADRO, demora);
  // Hasta que la gota toca el piso, su monto no se ve: así se lee que cayó del bruto.
  const cayo = cuadro >= 3;
  return (
    <View style={estilos.gotaQueCae}>
      <Image source={grabado(CAE[cuadro], tema.oscuro)} style={{ width: 36, height: 48 }} contentFit="contain" alt="" />
      <View style={{ opacity: cayo ? 1 : 0, alignItems: 'center' }}>
        <Texto tipo="pequeno" color={color}>
          {texto}
        </Texto>
        <Texto tipo="cuerpoFuerte" esCifra>
          −{formatearCOP(monto)}
        </Texto>
      </View>
    </View>
  );
}

/**
 * La misma pista del deslizador con dos marcas: "Tú" queda donde la dejaste y "Real" sale de ahí y viaja
 * hasta la respuesta. Así se ve la distancia, no solo se lee.
 */
function ReglaRevelada({ min, max, apuesta, respuesta }: { min: number; max: number; apuesta: number; respuesta: number }) {
  const tema = useTema();
  const [ancho, setAncho] = useState(0);
  const fraccion = (v: number) => Math.max(0, Math.min(1, (v - min) / (max - min || 1)));
  const real = useSharedValue(fraccion(apuesta));
  useEffect(() => {
    real.set(withDelay(350, withSpring(fraccion(respuesta), Movimiento.resorteSuave)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const marcaReal = useAnimatedStyle(() => ({ transform: [{ translateX: real.value * ancho }] }));
  const etiqueta = (f: number) => Math.max(0, Math.min(ancho - 56, f * ancho - 28));
  return (
    <View style={{ paddingTop: 22, paddingBottom: 22 }} accessible accessibilityLabel={`Dijiste ${formatearCOP(apuesta)}. La respuesta es ${formatearCOP(respuesta)}.`}>
      <View onLayout={(e) => setAncho(e.nativeEvent.layout.width)} style={[estilos.pistaRevelada, { borderColor: tema.sobreMaiz, backgroundColor: tema.papel }]} />
      {ancho ? (
        <>
          <View style={[estilos.marca, { left: fraccion(apuesta) * ancho - 9, borderColor: tema.sobreMaiz, backgroundColor: tema.papel }]} />
          <Texto tipo="pequeno" color={tema.sobreMaiz} style={[estilos.etiquetaMarca, { left: etiqueta(fraccion(apuesta)), bottom: 0 }]}>
            Tú
          </Texto>
          <Animated.View style={[estilos.marcaReal, marcaReal]}>
            <View style={[estilos.marca, { left: -9, top: 0, borderColor: tema.sobreMaiz, backgroundColor: tema.sobreMaiz }]} />
            <Texto tipo="pequeno" color={tema.sobreMaiz} style={[estilos.etiquetaMarca, { left: -28, top: -22, fontFamily: Fuente.negrita }]}>
              Real
            </Texto>
          </Animated.View>
        </>
      ) : null}
    </View>
  );
}

function Ordenar({ paso, alListo, responder }: De<'ordenar'>) {
  const tema = useTema();
  const [orden, setOrden] = useState<string[]>([]);
  const [resultado, setResultado] = useState<'bien' | 'mal' | null>(null);
  const tocar = (id: string) => {
    if (resultado === 'bien') return;
    haptica.eleccion();
    const i = orden.indexOf(id);
    const nuevo = i >= 0 ? orden.slice(0, i) : [...orden, id];
    setOrden(nuevo);
    setResultado(null);
    if (nuevo.length === paso.tarjetas.length) {
      const bien = nuevo.join() === paso.ordenCorrecto.join();
      responder?.(bien);
      setResultado(bien ? 'bien' : 'mal');
      if (bien) {
        haptica.logro();
        alListo();
      } else {
        haptica.firme();
        setTimeout(() => setOrden([]), 1400);
      }
    }
  };
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="piensa" />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        {paso.tarjetas.map((t) => {
          const n = orden.indexOf(t.id) + 1;
          const colocada = n > 0;
          const bien = resultado === 'bien';
          return (
            <Pressable
              key={t.id}
              onPress={() => tocar(t.id)}
              accessibilityRole="button"
              accessibilityLabel={`${t.texto}${colocada ? `, puesto ${n}` : ''}${bien && t.detalle ? `. ${t.detalle}` : ''}`}
              style={[estilos.opcion, { borderColor: tema.linea, backgroundColor: bien ? tema.verde : colocada ? tema.superficie : tema.papel }]}>
              <View style={[estilos.numero, { borderColor: bien ? tema.sobreVerde : tema.linea, backgroundColor: colocada ? (bien ? tema.verde : tema.maiz) : 'transparent' }]}>
                <Texto maxFontSizeMultiplier={1.2} tipo="cuerpoFuerte" esCifra color={bien ? tema.sobreVerde : tema.sobreMaiz}>
                  {colocada ? n : ''}
                </Texto>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Texto tipo="cuerpoFuerte" color={bien ? tema.sobreVerde : tema.texto}>
                  {t.texto}
                </Texto>
                {/* El cálculo de cada tarjeta aparece al revelar el orden (lección 5: el neto de cada oferta). */}
                {bien && t.detalle ? (
                  <Texto tipo="pequeno" esCifra color={tema.sobreVerde}>
                    {t.detalle}
                  </Texto>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </Entrada>
      {resultado ? (
        <Animated.View key={resultado} entering={FadeInDown.springify().damping(Movimiento.resorte.damping)}>
          <Nota
            bien={resultado === 'bien'}
            texto={resultado === 'bien' ? (paso.siAcierta ?? 'Eso es. Ese es el orden.') : (paso.siFalla ?? 'Casi. Piensa qué te cobra cada mes que sigue ahí, e inténtalo de nuevo.')}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Colores del reparto: tintas del sistema que se distinguen entre sí en claro y oscuro. */
function useColoresReparto() {
  const tema = useTema();
  // Tinta, verde, maíz y tajada: se distinguen entre sí en claro y oscuro (salvia y verde no).
  return [tema.linea, tema.verde, tema.maiz, tema.tajada];
}

/** Barra del reparto: una tajada por destino, del ancho de lo que le tocó. */
export function BarraReparto({ montos, total }: { montos: number[]; total: number }) {
  const tema = useTema();
  const colores = useColoresReparto();
  return (
    <View style={[estilos.barra, { borderColor: tema.linea, backgroundColor: tema.papel }]} accessible={false}>
      {montos.map((m, i) => (m > 0 ? <View key={i} style={{ flex: m / total, backgroundColor: colores[i % colores.length] }} /> : null))}
      {total - montos.reduce((a, b) => a + b, 0) > 0 ? <View style={{ flex: (total - montos.reduce((a, b) => a + b, 0)) / total }} /> : null}
    </View>
  );
}

/** Fila de reparto con menos y más de 44 pt. Se usa en el paso "repartir" y en la lección de la prima. */
export function FilaReparto({
  nombre,
  detalle,
  monto,
  color,
  alSumar,
  alQuitar,
  alLlenar,
  puedeSumar,
}: {
  nombre: string;
  detalle?: string;
  monto: number;
  color: string;
  alSumar(): void;
  alQuitar(): void;
  /** Mantener presionado +: le da todo lo que queda sin destino (o lo que le falta para su tope). */
  alLlenar?(): void;
  puedeSumar: boolean;
}) {
  const tema = useTema();
  const boton = (signo: '−' | '+', accion: () => void, activo: boolean, etiqueta: string, largo?: () => void) => (
    <Pressable
      onPress={() => (haptica.eleccion(), accion())}
      onLongPress={largo ? () => (haptica.firme(), largo()) : undefined}
      accessibilityHint={largo ? 'Mantén presionado para darle todo lo que queda' : undefined}
      disabled={!activo}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      aria-disabled={!activo}
      style={({ pressed }) => [estilos.botonReparto, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel, opacity: activo ? 1 : 0.4 }]}>
      <Texto tipo="titulo3">{signo}</Texto>
    </Pressable>
  );
  return (
    <View style={[estilos.filaReparto, { borderBottomColor: tema.lineaSuave }]}>
      <View style={[estilos.punto, { backgroundColor: color, borderColor: tema.linea }]} />
      <View style={{ flex: 1 }}>
        <Texto tipo="cuerpoFuerte">{nombre}</Texto>
        {detalle ? (
          <Texto tipo="pequeno" suave>
            {detalle}
          </Texto>
        ) : null}
        <Texto tipo="cuerpoFuerte" esCifra>
          {formatearCOP(monto)}
        </Texto>
      </View>
      {boton('−', alQuitar, monto > 0, `Quitar a ${nombre}. Tiene ${formatearCOP(monto)}`)}
      {boton('+', alSumar, puedeSumar, `Sumar a ${nombre}. Tiene ${formatearCOP(monto)}`, alLlenar)}
    </View>
  );
}

function Repartir({ paso, alListo }: De<'repartir'>) {
  const colores = useColoresReparto();
  const [montos, setMontos] = useState(() => paso.destinos.map(() => 0));
  const libre = paso.total - montos.reduce((a, b) => a + b, 0);
  useEffect(() => {
    if (libre === 0) alListo();
  }, [libre, alListo]);
  const cambiar = (i: number, delta: number) => setMontos((ms) => ms.map((m, j) => (j === i ? Math.max(0, m + delta) : m)));
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={libre === 0 ? 'Cada peso tiene destino. Si te gusta así, sigue.' : paso.pregunta} pose={libre === 0 ? 'pulgar' : 'explica'} />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        <BarraReparto montos={montos} total={paso.total} />
        <Texto tipo="pequeno" suave esCifra accessibilityLiveRegion="polite">
          {libre === 0 ? 'Todo tiene destino' : `${formatearCOP(libre)} sin destino`}
        </Texto>
      </Entrada>
      <Entrada indice={2}>
        {paso.destinos.map((d, i) => (
          <FilaReparto
            key={d.id}
            nombre={d.texto}
            monto={montos[i]}
            color={colores[i % colores.length]}
            puedeSumar={libre > 0}
            alSumar={() => cambiar(i, Math.min(paso.paso, libre))}
            alQuitar={() => cambiar(i, -Math.min(paso.paso, montos[i]))}
            alLlenar={() => cambiar(i, libre)}
          />
        ))}
      </Entrada>
    </View>
  );
}

/**
 * Predecir y revelar: primero se ve lo que muestra la vitrina (la cuota) y la persona apuesta cuál sale más
 * caro. Al tocar, las barras crecen hasta el total, una tras otra, y cada camino dice cuánto paga de más.
 */
function Comparar({ paso, alListo }: De<'comparar'>) {
  const [apuesta, setApuesta] = useState<string | null>(null);
  const maximo = Math.max(...paso.caminos.map((c) => c.total));
  const minimo = Math.min(...paso.caminos.map((c) => c.total));
  const caro = paso.caminos.find((c) => c.total === maximo)!;
  const barato = paso.caminos.find((c) => c.total === minimo)!;
  const apostar = (id: string) => {
    if (apuesta) return;
    haptica.firme();
    setApuesta(id);
    alListo();
  };
  const diferencia = `${formatearCOP(maximo - minimo)} más que "${barato.titulo}"`;
  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca texto={conCifras(paso.pregunta)} pose="muestra" />
      </Entrada>
      <Entrada indice={1}>
        <Texto tipo="cuerpoFuerte" style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
          {apuesta ? 'Esto es lo que se paga en total' : '¿Cuál crees que sale más caro al final? Toca uno.'}
        </Texto>
      </Entrada>
      <Entrada indice={2} style={{ gap: Espacio.s }}>
        {paso.caminos.map((c, i) => (
          <Camino key={c.id} camino={c} indice={i} maximo={maximo} minimo={minimo} revelado={!!apuesta} elegido={apuesta === c.id} alTocar={() => apostar(c.id)} />
        ))}
      </Entrada>
      {apuesta ? (
        <Animated.View entering={FadeInDown.delay(paso.caminos.length * 180 + 300).springify().damping(Movimiento.resorte.damping)}>
          <Nota bien={apuesta === caro.id} texto={apuesta === caro.id ? `Eso. "${caro.titulo}" es el que más cuesta: ${diferencia}.` : `El que más cuesta es "${caro.titulo}": ${diferencia}.`} />
        </Animated.View>
      ) : null}
    </View>
  );
}

function Camino({
  camino: c,
  indice,
  maximo,
  minimo,
  revelado,
  elegido,
  alTocar,
}: {
  camino: Extract<Paso, { tipo: 'comparar' }>['caminos'][number];
  indice: number;
  maximo: number;
  minimo: number;
  revelado: boolean;
  elegido: boolean;
  alTocar(): void;
}) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  const demora = indice * 180;
  const fraccion = useSharedValue(0);
  useEffect(() => {
    if (revelado) fraccion.set(withDelay(demora, withTiming(c.total / maximo, { duration: 650, easing: Easing.out(Easing.cubic) })));
  }, [revelado, demora, c.total, maximo, fraccion]);
  const relleno = useAnimatedStyle(() => ({ width: `${fraccion.value * 100}%` }));
  const pago = c.meses === 1 ? 'Un solo pago' : `${formatearCOP(c.cuotaMensual)} al mes durante ${c.meses} meses`;
  return (
    <Pressable
      onPress={alTocar}
      disabled={revelado}
      accessibilityRole="button"
      aria-selected={elegido}
      accessibilityLabel={`${c.titulo}. ${pago}${revelado ? `. ${formatearCOP(c.total)} en total` : ''}${elegido ? '. Tu apuesta' : ''}`}
      style={({ pressed }) => [estilos.camino, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
        <Texto tipo="cuerpoFuerte" style={letraGrande ? undefined : { flex: 1 }}>
          {c.titulo}
        </Texto>
        {elegido ? (
          <View style={[estilos.sello, { backgroundColor: tema.linea }]}>
            <Texto tipo="pequeno" color={tema.fondo} style={{ fontFamily: Fuente.acentoItalica }}>
              Tu apuesta
            </Texto>
          </View>
        ) : null}
      </View>
      <Texto tipo="pequeno" suave esCifra>
        {pago}
      </Texto>
      {revelado ? (
        <Animated.View entering={FadeIn.delay(demora)} style={{ gap: Espacio.s }}>
          <View style={[estilos.medidor, { borderColor: tema.linea, backgroundColor: tema.fondo }]}>
            <Animated.View style={[{ height: '100%', backgroundColor: c.total === minimo ? tema.salvia : tema.maiz }, relleno]} />
          </View>
          <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
            <Cifra valor={c.total} tamano={26} demora={demora} />
            {c.total > minimo ? (
              <Texto tipo="cuerpoFuerte" esCifra>
                +{formatearCOP(c.total - minimo)}
              </Texto>
            ) : (
              <Texto tipo="pequeno" suave>
                El que menos cuesta
              </Texto>
            )}
          </View>
        </Animated.View>
      ) : null}
    </Pressable>
  );
}

/** La regla que la persona se lleva, impresa en maíz. */
export function TarjetaRegla({ texto }: { texto: string }) {
  const tema = useTema();
  return (
    <Tarjeta variante="maiz" style={{ gap: Espacio.s }}>
      <Texto tipo="cuerpo" color={tema.sobreMaiz} style={{ fontFamily: Fuente.acentoItalica }}>
        Lo que te llevas
      </Texto>
      <Texto tipo="titulo2" color={tema.sobreMaiz} style={acento}>
        {texto}
      </Texto>
    </Tarjeta>
  );
}

/** La regla cae como un sello: grande y un poco girada, se asienta con un golpe. Pasa una vez por lección. */
const ESTAMPA = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 1.25 }, { rotate: '-4deg' }] },
  70: { opacity: 1, transform: [{ scale: 0.97 }, { rotate: '0.5deg' }], easing: Easing.in(Easing.quad) },
  100: { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }], easing: Easing.out(Easing.quad) },
})
  .delay(150)
  .duration(420);

function Regla({ paso, alListo, conEscena }: De<'regla'> & { conEscena?: boolean }) {
  useListoAlMontar(alListo);
  useEffect(() => {
    const id = setTimeout(haptica.logro, 450);
    return () => clearTimeout(id);
  }, []);
  return (
    <View style={estilos.columna}>
      {/* Con escena, Luca ya está arriba: no se repite. */}
      {conEscena ? null : (
        <Entrada indice={0} style={{ alignItems: 'center' }}>
          <Luca pose="celebra" tamano={120} gesto="celebra" />
        </Entrada>
      )}
      <Animated.View entering={ESTAMPA}>
        <TarjetaRegla texto={paso.texto} />
      </Animated.View>
    </View>
  );
}

function Accion({ paso, alListo, alCumplir }: De<'accion'> & { alCumplir?: () => void }) {
  const tema = useTema();
  const [hecha, setHecha] = useState(false);
  useListoAlMontar(alListo);
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto="Esto no se aprende leyendo: se hace. Cuando lo hagas, ganas la medalla del módulo." pose="muestra" />
      </Entrada>
      <Entrada indice={1}>
        <Tarjeta style={{ gap: Espacio.s }}>
          <Texto tipo="pequeno" suave>
            Tu acción
          </Texto>
          <Texto tipo="titulo3">{paso.texto}</Texto>
          <View style={[estilos.fila, { marginTop: Espacio.xs }]}>
            <Icono nombre="info" tamano={18} color={tema.textoSuave} />
            <Texto tipo="pequeno" suave style={{ flex: 1 }}>
              {paso.comoSeComprueba}
            </Texto>
          </View>
        </Tarjeta>
      </Entrada>
      <Entrada indice={2}>
        {hecha ? (
          <Nota bien texto="Listo. Al terminar la lección te entrego la medalla." />
        ) : (
          <Boton
            titulo="Ya lo hice"
            variante="secundario"
            icono={<Icono nombre="check" tamano={20} color={tema.sobreVerde} />}
            onPress={() => {
              haptica.logro();
              setHecha(true);
              alCumplir?.();
            }}
          />
        )}
      </Entrada>
    </View>
  );
}

/** La caja bajo el dedo (su índice), o -1 si no hay ninguna. Corre en el hilo de la interfaz. */
function cajaBajo(cajas: AnimatedRef<View>[], x: number, y: number) {
  'worklet';
  for (let i = 0; i < cajas.length; i++) {
    const m = measure(cajas[i]);
    if (m && x >= m.pageX && x <= m.pageX + m.width && y >= m.pageY && y <= m.pageY + m.height) return i;
  }
  return -1;
}

/** La tarjeta de abajo sube al frente: nada aparece de la nada. */
const SIGUIENTE = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 10 }, { scale: 0.94 }] },
  100: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }], easing: Easing.out(Easing.cubic) },
}).duration(240);
/** La tarjeta bien ubicada aparece en su caja desde 0,6, con un leve rebote. */
const FICHA = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: Easing.out(Easing.back(1.6)) },
}).duration(280);
/**
 * En la web, Reanimated deja la vista con `position: absolute` al terminar un Keyframe de entrada: la tarjeta deja de
 * ocupar su lugar y tapa las cajas (pasaba también en el Módulo 0). Allá entran sin animación.
 */
const enWeb = Platform.OS === 'web';

/** Un nombre a mitad de frase: "Tu empresa" pasa a "tu empresa", pero las siglas ("ARL", "EPS") se quedan. */
function enFrase(texto: string) {
  return /^\p{Lu}\p{Ll}/u.test(texto) ? texto[0].toLowerCase() + texto.slice(1) : texto;
}

type TarjetaDeClasificar = Extract<Paso, { tipo: 'clasificar' }>['tarjetas'][number];

/**
 * Mazo de tarjetas y dos o tres cajas. La de arriba se arrastra a una caja, o se toca la caja: si es la suya vuela
 * hasta ella y la caja suma; si no, tiembla, Luca dice "Uy, casi." con la explicación y la tarjeta se va al fondo
 * del mazo para intentarla otra vez. Las cajas son botones, así que VoiceOver y quien no arrastra hacen lo mismo
 * con un toque (también cuando son tres y van apiladas).
 */
function Clasificar({ paso, alListo, responder }: De<'clasificar'>) {
  // Tres cajas no caben a lo ancho de un teléfono (las fichas se cortan): van una debajo de otra, a todo el ancho.
  const apiladas = paso.grupos.length > 2;
  // Siempre tres refs (los hooks no cambian de número); se usan tantas como cajas.
  const cajaA = useAnimatedRef<View>();
  const cajaB = useAnimatedRef<View>();
  const cajaC = useAnimatedRef<View>();
  const cajas = [cajaA, cajaB, cajaC].slice(0, paso.grupos.length);
  const encima = useSharedValue(-1);
  const [ubicadas, setUbicadas] = useState<string[]>([]);
  /** Orden del mazo: lo fallado pasa al fondo. */
  const [mazo, setMazo] = useState(() => paso.tarjetas.map((t) => t.id));
  const [aviso, setAviso] = useState<{ texto: string; bien: boolean; n: number } | null>(null);
  // La tarjeta de arriba registra aquí cómo responder, para que el toque en una caja haga lo mismo que soltarla.
  const responderRef = useRef<(i: number) => void>(() => {});
  const pendientes = mazo.filter((id) => !ubicadas.includes(id)).map((id) => paso.tarjetas.find((t) => t.id === id)!);
  const actual = pendientes[0];
  const terminado = !actual;
  // Mito o realidad, Sí o No: el aviso trae un porqué largo y las tarjetas son frases enteras.
  const conExplicacion = paso.tarjetas.some((t) => t.explicacion);

  useEffect(() => {
    if (!terminado) return;
    haptica.logro();
    alListo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminado]);

  /** true si la tarjeta de arriba va en esa caja. */
  const elegir = (grupo: string) => {
    const bien = grupo === actual.grupo;
    responder?.(bien);
    const caja = paso.grupos.find((g) => g.id === grupo)!.texto;
    if (bien) haptica.eleccion();
    else haptica.firme();
    const suya = paso.grupos.find((g) => g.id === actual.grupo)!.texto;
    // Con explicación (Mito o realidad, Sí o No), Luca dice el porqué; sin ella, en qué caja iba.
    const porque = actual.explicacion;
    const texto = porque
      ? bien
        ? `Bien: ${suya}. ${porque}`
        : textoCasi(`Fíjate: ${enFrase(porque)}`, undefined, pendientes.length > 1 ? 'Intenta con otra; esta vuelve al final.' : 'Inténtalo otra vez.')
      : bien
        ? `Bien: ${enFrase(actual.texto)} va en ${enFrase(caja)}.`
        : textoCasi(`${actual.texto} no va en ${enFrase(caja)}.`, `Va en ${enFrase(suya)}.`, pendientes.length > 1 ? 'Vuelve al final del mazo.' : 'Inténtalo otra vez.');
    setAviso((a) => ({ texto, bien, n: (a?.n ?? 0) + 1 }));
    return bien;
  };

  /** Después de fallar: la tarjeta de arriba pasa al fondo del mazo. */
  const alFondo = () => setMazo((m) => [...m.filter((id) => id !== actual.id), actual.id]);

  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca texto={conCifras(paso.pregunta)} pose="piensa" />
      </Entrada>
      {/* Encima de las cajas: la tarjeta arrastrada pasa por delante. */}
      <Entrada indice={1} style={{ gap: Espacio.s, zIndex: 2 }}>
        {actual ? (
          <>
            <Puntos total={paso.tarjetas.length} hechas={ubicadas.length} />
            {/* Arriba de la tarjeta: aunque las cajas crezcan, la respuesta siempre se ve. */}
            <Aviso
              key={aviso?.n ?? 0}
              texto={aviso?.texto ?? 'Arrástrala a su caja, o toca la caja.'}
              tono={aviso ? (aviso.bien ? 'bien' : 'mal') : 'neutro'}
              largo={conExplicacion && !!aviso}
            />
            <View style={{ paddingBottom: Espacio.m }}>
              {pendientes.length > 2 ? <CapaMazo nivel={2} /> : null}
              {pendientes.length > 1 ? <CapaMazo nivel={1} /> : null}
              <Animated.View key={actual.id} entering={enWeb ? undefined : SIGUIENTE}>
                <TarjetaClasificable
                  tarjeta={actual}
                  cajas={cajas}
                  grupos={paso.grupos}
                  encima={encima}
                  responderRef={responderRef}
                  alElegir={elegir}
                  alDevolver={alFondo}
                  alUbicar={() => setUbicadas((u) => (u.includes(actual.id) ? u : [...u, actual.id]))}
                />
              </Animated.View>
            </View>
          </>
        ) : (
          <Animated.View entering={FadeInDown.springify().damping(Movimiento.resorte.damping)}>
            {/* Con explicaciones, la de la última tarjeta no se pierde al terminar. */}
            <Nota bien texto={aviso?.bien && conExplicacion ? `${aviso.texto} Todo quedó en su caja.` : 'Todo quedó en su caja.'} />
          </Animated.View>
        )}
      </Entrada>
      <Entrada indice={2} style={{ gap: Espacio.s, zIndex: 1 }}>
        <View style={[estilos.cajas, apiladas && { flexDirection: 'column' }]}>
          {paso.grupos.map((g, i) => (
            <Caja
              key={g.id}
              apilada={apiladas}
              caja={cajas[i]}
              indice={i}
              encima={encima}
              titulo={g.texto}
              activa={!terminado}
              conMontos={paso.tarjetas.some((t) => t.monto)}
              fichasCortas={conExplicacion}
              alTocar={() => responderRef.current(i)}
              tarjetas={paso.tarjetas.filter((t) => t.grupo === g.id && ubicadas.includes(t.id))}
            />
          ))}
        </View>
      </Entrada>
    </View>
  );
}

/** Un punto por tarjeta: los llenos ya están en su caja. */
function Puntos({ total, hechas }: { total: number; hechas: number }) {
  const tema = useTema();
  return (
    <View style={estilos.puntos} accessible accessibilityLabel={`Tarjeta ${hechas + 1} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[estilos.puntoMazo, { borderColor: tema.linea, backgroundColor: i < hechas ? tema.verde : i === hechas ? tema.maiz : 'transparent' }]} />
      ))}
    </View>
  );
}

/**
 * La respuesta a cada intento: una pastilla que entra con un saltico, verde si acertó. `largo`: trae una explicación
 * de varias frases, así que va a todo el ancho, alineada a la izquierda y en letra de cuerpo.
 */
function Aviso({ texto, tono, largo }: { texto: string; tono: 'bien' | 'mal' | 'neutro'; largo?: boolean }) {
  const tema = useTema();
  useAnunciar(tono === 'neutro' ? null : texto);
  const fondo = tono === 'bien' ? tema.verde : tono === 'mal' ? tema.superficie : 'transparent';
  const color = tono === 'bien' ? tema.sobreVerde : tono === 'mal' ? tema.texto : tema.textoSuave;
  return (
    <Animated.View
      entering={tono === 'neutro' || enWeb ? undefined : FICHA}
      style={[estilos.aviso, largo && estilos.avisoLargo, { backgroundColor: fondo, borderColor: tono === 'neutro' ? 'transparent' : tema.linea }]}
      accessibilityLiveRegion="polite">
      {tono === 'bien' ? <Icono nombre="check" tamano={16} color={color} /> : null}
      <Texto
        tipo={largo ? 'cuerpo' : 'pequeno'}
        color={color}
        style={largo ? { textAlign: 'left', flexShrink: 1 } : { textAlign: 'center', flexShrink: 1, fontFamily: tono === 'neutro' ? Fuente.media : Fuente.negrita }}>
        {texto}
      </Texto>
    </Animated.View>
  );
}

/** Papel de las tarjetas que esperan debajo de la de arriba. */
function CapaMazo({ nivel }: { nivel: 1 | 2 }) {
  const tema = useTema();
  return <View style={[estilos.capaMazo, { left: Espacio.m * nivel, right: Espacio.m * nivel, top: 6 * nivel, bottom: Espacio.m + Forma.sombra - 6 * nivel, backgroundColor: tema.superficie, borderColor: tema.linea }]} />;
}

function TarjetaClasificable({
  tarjeta,
  cajas,
  grupos,
  encima,
  responderRef,
  alElegir,
  alDevolver,
  alUbicar,
}: {
  tarjeta: TarjetaDeClasificar;
  cajas: AnimatedRef<View>[];
  grupos: readonly { id: string; texto: string }[];
  encima: SharedValue<number>;
  responderRef: { current: (i: number) => void };
  /** true si acertó. */
  alElegir(grupo: string): boolean;
  /** Terminó de temblar después de fallar: va al fondo del mazo. */
  alDevolver(): void;
  /** Terminó de entrar en su caja. */
  alUbicar(): void;
}) {
  const tema = useTema();
  const dibujo = sticker(tarjeta.id);
  const reposo = useAnimatedRef<View>();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const alzada = useSharedValue(0);
  const salida = useSharedValue(0);
  const ubicada = useRef(false);
  /** 1 mientras la tarjeta tiembla o sale: el arrastre no la mueve ni la cuenta. */
  const bloqueada = useSharedValue(0);

  /** Vuela del lugar donde está hasta el centro de la caja y se encoge al entrar. Corre en el hilo de la interfaz. */
  const volar = (i: number) => {
    'worklet';
    const c = measure(cajas[i]);
    const r = measure(reposo);
    const fin = () => {
      'worklet';
      scheduleOnRN(alUbicar);
    };
    if (c && r) {
      const curva = { duration: 300, easing: Easing.out(Easing.cubic) };
      x.set(withTiming(c.pageX + c.width / 2 - (r.pageX + r.width / 2), curva));
      y.set(withTiming(c.pageY + c.height / 2 - (r.pageY + r.height / 2), curva));
    }
    salida.set(withTiming(1, { duration: 300, easing: Easing.in(Easing.quad) }, fin));
  };

  const responder = (i: number) => {
    // Mientras sale o tiembla, un segundo toque o arrastre no cuenta otra vez.
    if (ubicada.current) return;
    bloqueada.set(1);
    if (alElegir(grupos[i].id)) {
      ubicada.current = true;
      scheduleOnUI(volar, i);
      return;
    }
    // Mientras tiembla tampoco: al terminar se suelta y pasa al fondo del mazo.
    ubicada.current = true;
    const soltar = () => {
      ubicada.current = false;
      bloqueada.set(0);
      alDevolver();
    };
    y.set(withSpring(0, Movimiento.resorte));
    x.set(
      withSequence(
        withTiming(0, { duration: 180 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 70 }),
        withTiming(-6, { duration: 60 }),
        withSpring(0, Movimiento.resorte, () => scheduleOnRN(soltar)),
      ),
    );
  };
  useEffect(() => {
    responderRef.current = responder;
  });

  const arrastre = usePanGesture({
    minDistance: 6,
    onActivate: () => {
      'worklet';
      if (bloqueada.value) return;
      alzada.set(withSpring(1, Movimiento.resorteVivo));
      scheduleOnRN(haptica.toque);
    },
    onUpdate: (e) => {
      'worklet';
      if (bloqueada.value) return;
      x.set(e.translationX);
      y.set(e.translationY);
      encima.set(cajaBajo(cajas, e.absoluteX, e.absoluteY));
    },
    onDeactivate: (e) => {
      'worklet';
      if (bloqueada.value) return;
      const i = e.canceled ? -1 : cajaBajo(cajas, e.absoluteX, e.absoluteY);
      encima.set(-1);
      alzada.set(withSpring(0, Movimiento.resorte));
      if (i >= 0) return scheduleOnRN(responder, i);
      x.set(withSpring(0, Movimiento.resorte));
      y.set(withSpring(0, Movimiento.resorte));
    },
  });

  const movida = useAnimatedStyle(() => ({
    opacity: 1 - salida.value * salida.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: (1 + alzada.value * 0.05) * (1 - salida.value * 0.65) },
      { rotate: `${alzada.value * Math.max(-5, Math.min(5, x.value / 25))}deg` },
    ],
  }));
  // Levantada, la sombra sólida se aleja: la tarjeta se despega del papel.
  const sombra = useAnimatedStyle(() => ({ transform: [{ translateY: Forma.sombra + alzada.value * 6 }] }));

  return (
    <Animated.View ref={reposo}>
      <GestureDetector gesture={arrastre}>
        <Animated.View style={[{ paddingBottom: Forma.sombra }, movida]}>
          <Animated.View style={[estilos.sombraTarjeta, { backgroundColor: tema.linea }, sombra]} />
          <View
            style={[estilos.tarjetaClasificar, { backgroundColor: tema.papel, borderColor: tema.linea }]}
            accessible
            accessibilityLabel={`${tarjeta.texto}${tarjeta.monto ? `, ${formatearCOP(tarjeta.monto)}` : ''}`}
            accessibilityHint="Toca la caja donde va">
            <View style={[estilos.agarre, { backgroundColor: tema.lineaSuave }]} />
            <View style={estilos.cuerpoTarjeta}>
              {dibujo ? <Sticker fuente={dibujo} lado={52} /> : null}
              <View style={{ flexShrink: 1, gap: Espacio.xs }}>
                <Texto tipo="titulo2" style={{ textAlign: dibujo ? 'left' : 'center' }}>
                  {tarjeta.texto}
                </Texto>
                {tarjeta.monto ? (
                  <Texto tipo="titulo3" suave esCifra style={{ textAlign: dibujo ? 'left' : 'center' }}>
                    {formatearCOP(tarjeta.monto)}
                  </Texto>
                ) : null}
              </View>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

/**
 * Sticker de una tarjeta. En oscuro va sobre un sello redondo de papel claro, como Luca pequeño:
 * el contorno en tinta café se pierde contra el fondo oscuro.
 */
function Sticker({ fuente, lado }: { fuente: ImageSource; lado: number }) {
  const tema = useTema();
  const imagen = <Image source={fuente} style={{ width: tema.oscuro ? lado * 0.72 : lado, height: tema.oscuro ? lado * 0.72 : lado }} contentFit="contain" alt="" aria-hidden />;
  if (!tema.oscuro) return imagen;
  return <View style={[estilos.selloSticker, { width: lado, height: lado, borderRadius: lado / 2 }]}>{imagen}</View>;
}

/** Caja de destino y botón: se ilumina y crece cuando la tarjeta pasa por encima, y suma lo que va entrando. */
function Caja({
  caja,
  apilada,
  indice,
  encima,
  titulo,
  tarjetas,
  activa,
  conMontos,
  fichasCortas,
  alTocar,
}: {
  caja: AnimatedRef<View>;
  /** Son tres: van una debajo de otra, a todo el ancho. */
  apilada?: boolean;
  indice: number;
  encima: SharedValue<number>;
  titulo: string;
  tarjetas: TarjetaDeClasificar[];
  activa: boolean;
  /** Las tarjetas traen monto: la caja muestra su suma desde $0. */
  conMontos: boolean;
  /** Las tarjetas son frases enteras: la ficha muestra dos renglones (la etiqueta de la caja las lee completas). */
  fichasCortas?: boolean;
  alTocar(): void;
}) {
  const tema = useTema();
  const total = tarjetas.reduce((s, t) => s + (t.monto ?? 0), 0);
  const viva = useAnimatedStyle(() => {
    const encimaDeEsta = encima.value === indice;
    return { backgroundColor: encimaDeEsta ? tema.maiz : tema.papel, transform: [{ scale: withSpring(encimaDeEsta ? 1.05 : 1, Movimiento.resorteVivo) }] };
  });
  return (
    <Pressable
      onPress={activa ? () => alTocar() : undefined}
      disabled={!activa}
      accessibilityRole="button"
      accessibilityLabel={`Caja ${titulo}${conMontos ? `, ${formatearCOP(total)}` : ''}: ${tarjetas.length ? tarjetas.map((t) => t.texto).join(', ') : 'vacía'}`}
      accessibilityHint={activa ? `Pone la tarjeta en ${titulo}` : undefined}
      style={apilada ? undefined : { flex: 1 }}>
      {({ pressed }) => (
        <Animated.View ref={caja} style={[apilada ? estilos.cajaApilada : estilos.caja, { borderColor: tema.linea, borderStyle: tarjetas.length ? 'solid' : 'dashed', opacity: pressed ? 0.85 : 1 }, viva]}>
          <Texto tipo="titulo3">{titulo}</Texto>
          {conMontos ? <Cifra valor={total} tamano={20} /> : null}
          <View style={estilos.fichas}>
            {tarjetas.map((t, i) =>
              // Con sticker, queda pegado en la caja, un poco torcido; el nombre ya va en la etiqueta de la caja.
              sticker(t.id) ? (
                <Animated.View key={t.id} entering={enWeb ? undefined : FICHA} style={{ transform: [{ rotate: i % 2 ? '6deg' : '-5deg' }] }}>
                  <Sticker fuente={sticker(t.id)!} lado={34} />
                </Animated.View>
              ) : (
                <Animated.View key={t.id} entering={enWeb ? undefined : FICHA} style={[estilos.ficha, { backgroundColor: tema.verde }]}>
                  <Icono nombre="check" tamano={12} color={tema.sobreVerde} />
                  <Texto
                    tipo="pequeno"
                    color={tema.sobreVerde}
                    numberOfLines={fichasCortas ? 2 : undefined}
                    ellipsizeMode="tail"
                    style={{ flexShrink: 1, fontSize: 12, lineHeight: 16 }}>
                    {t.texto}
                  </Texto>
                </Animated.View>
              ),
            )}
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

const unidadAños = (n: number) => `${n} ${n === 1 ? 'año' : 'años'}`;
const ALTO_GRAFICA = 150;

/**
 * Un año por barra. Cada barra apila dos partes: abajo la menor entre base y resultado, arriba lo que crece
 * (maíz) o lo que se pierde (punteado). Las barras hasta el año elegido se encienden; se mueve con el
 * deslizador o pasando el dedo por la gráfica. La cuenta es de core (`simular`), nunca de aquí.
 */
function Simular({ paso, alListo, salarioInicial, alBruto }: De<'simular'> & Pick<Props, 'salarioInicial' | 'alBruto'>) {
  // El neto (Módulo 1) tiene su propia pantalla: desglose, gráfico con el escalón y el modo "Tu neto".
  if (paso.calculo === 'neto') return <CalculadoraNeto paso={paso} alListo={alListo} inicial={salarioInicial} alBruto={alBruto} />;
  return <SimularAños paso={paso} alListo={alListo} />;
}

function SimularAños({ paso, alListo }: De<'simular'>) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  const { variable, etiquetas } = paso;
  const [años, setAños] = useState(variable.inicial);
  const [ancho, setAncho] = useState(0);
  const movido = useRef(false);
  const serie = useMemo(() => {
    const valores: { v: number; base: number; resultado: number }[] = [];
    for (let v = variable.min; v <= variable.max; v += variable.paso) valores.push({ v, ...simular(paso, v) });
    return valores;
  }, [paso, variable]);
  // La escala es la cifra más alta de todo el recorrido: las barras crecen, no se reacomodan.
  const tope = Math.max(1, ...serie.map((p) => Math.max(p.base, p.resultado)));
  const { base, resultado } = simular(paso, años);
  const crece = serie[serie.length - 1].resultado >= serie[serie.length - 1].base;

  const cambiar = (v: number) => {
    if (v === años) return;
    setAños(v);
    if (movido.current) return;
    movido.current = true;
    alListo();
  };
  const desdeX = (x: number) => {
    const i = Math.max(0, Math.min(serie.length - 1, Math.floor((x / (ancho || 1)) * serie.length)));
    if (serie[i].v !== años) haptica.eleccion();
    cambiar(serie[i].v);
  };
  const recorrer = usePanGesture({
    minDistance: 0,
    onUpdate: (e) => {
      'worklet';
      scheduleOnRN(desdeX, e.x);
    },
  });
  const tocar = useTapGesture({
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(desdeX, e.x);
    },
  });
  const gesto = useCompetingGestures(recorrer, tocar);

  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={conCifras(paso.pregunta)} pose="muestra" />
      </Entrada>
      <Entrada indice={1}>
        <Tarjeta style={{ gap: Espacio.m }}>
          <Texto tipo="titulo2" esCifra aria-hidden accessibilityElementsHidden>
            {variable.min === 0 && años === 0 ? 'Hoy' : `A los ${unidadAños(años)}`}
          </Texto>
          <View style={[estilos.cifrasSimuladas, letraGrande && Apilado.fila]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Leyenda color={tema.salvia} texto={etiquetas.base} />
              <Cifra valor={base} tamano={22} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Leyenda color={crece ? tema.maiz : tema.salvia} texto={etiquetas.resultado} />
              <Cifra valor={resultado} tamano={22} />
            </View>
          </View>
          <GestureDetector gesture={gesto}>
            <View style={[estilos.grafica, { borderBottomColor: tema.linea }]} onLayout={(e) => setAncho(e.nativeEvent.layout.width)} accessible={false}>
              {serie.map((p) => {
                const alto = (Math.max(p.base, p.resultado) / tope) * ALTO_GRAFICA;
                const bajo = (Math.min(p.base, p.resultado) / tope) * ALTO_GRAFICA;
                const encendida = p.v <= años;
                const elegida = p.v === años;
                return (
                  <View key={p.v} style={[estilos.columnaGrafica, { opacity: encendida ? 1 : 0.28 }]}>
                    <View
                      style={{
                        height: Math.max(0, alto - bajo),
                        backgroundColor: crece ? tema.maiz : 'transparent',
                        borderWidth: crece ? 0 : 1.5,
                        borderStyle: 'dashed',
                        borderBottomWidth: 0,
                        borderColor: tema.textoSuave,
                        borderTopLeftRadius: 3,
                        borderTopRightRadius: 3,
                      }}
                    />
                    <View style={{ height: bajo, backgroundColor: tema.salvia, borderTopLeftRadius: alto - bajo < 1 ? 3 : 0, borderTopRightRadius: alto - bajo < 1 ? 3 : 0 }} />
                    {elegida ? <View style={[estilos.marcaAño, { borderColor: tema.linea, height: alto + 8 }]} /> : null}
                  </View>
                );
              })}
            </View>
          </GestureDetector>
          <View style={[estilos.extremos, { marginTop: -Espacio.xs }]}>
            <Texto tipo="pequeno" suave esCifra>
              {variable.min === 0 ? 'Hoy' : unidadAños(variable.min)}
            </Texto>
            <Leyenda color={crece ? tema.maiz : 'transparent'} punteado={!crece} texto={crece ? 'Lo que ganó' : 'Lo que perdió'} />
            <Texto tipo="pequeno" suave esCifra>
              {unidadAños(variable.max)}
            </Texto>
          </View>
          <Deslizador
            min={variable.min}
            max={variable.max}
            paso={variable.paso}
            valor={años}
            alCambiar={cambiar}
            etiqueta={variable.etiqueta}
            textoValor={`${unidadAños(años)}. ${etiquetas.base}: ${formatearCOP(base)}. ${etiquetas.resultado}: ${formatearCOP(resultado)}`}
          />
        </Tarjeta>
      </Entrada>
    </View>
  );
}

function Leyenda({ color, texto, punteado }: { color: string; texto: string; punteado?: boolean }) {
  const tema = useTema();
  return (
    <View style={estilos.fila}>
      <View style={[estilos.cuadroLeyenda, { backgroundColor: color, borderColor: punteado ? tema.textoSuave : tema.linea, borderStyle: punteado ? 'dashed' : 'solid' }]} />
      <Texto tipo="pequeno" suave style={{ flexShrink: 1 }}>
        {texto}
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  gotasCaen: { flexDirection: 'row', justifyContent: 'space-around', gap: Espacio.m },
  gotaQueCae: { alignItems: 'center', gap: Espacio.xs },
  pistaRevelada: { height: 14, borderRadius: 7, borderWidth: 2 },
  marca: { position: 'absolute', top: 20, width: 18, height: 18, borderRadius: 9, borderWidth: 2.5 },
  marcaReal: { position: 'absolute', left: 0, top: 20, width: 0, height: 18 },
  etiquetaMarca: { position: 'absolute', width: 56, textAlign: 'center' },
  sello: { paddingHorizontal: Espacio.s, paddingVertical: 2, borderRadius: 6 },
  puntos: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  puntoMazo: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  avisoLargo: { alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', borderRadius: Forma.radio, paddingVertical: Espacio.s },
  aviso: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'center', minHeight: 32, paddingHorizontal: Espacio.m, paddingVertical: 6, borderRadius: 16, borderWidth: 2 },
  agarre: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: Espacio.xs },
  fichas: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  cuerpoTarjeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Espacio.m },
  // Los colores del sello de Luca (luca.tsx): papel y maíz fijos, no cambian con el tema.
  selloSticker: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#F6EEDC', borderWidth: 2, borderColor: '#D99A2B' },
  cifrasSimuladas: { flexDirection: 'row', gap: Espacio.m },
  grafica: { height: ALTO_GRAFICA + 10, flexDirection: 'row', alignItems: 'flex-end', gap: 2, borderBottomWidth: 2 },
  columnaGrafica: { flex: 1, justifyContent: 'flex-end' },
  marcaAño: { position: 'absolute', bottom: -2, left: -2, right: -2, borderWidth: 2, borderRadius: 4 },
  cuadroLeyenda: { width: 12, height: 12, borderRadius: 3, borderWidth: 1.5 },
  columna: { gap: Espacio.xl },
  /** Clasificar: tarjeta y cajas cerca, para que quepan juntas en la pantalla mientras se arrastra. */
  columnaJunta: { gap: Espacio.m },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Espacio.s },
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Espacio.m },
  opcion: { minHeight: 56, borderWidth: Forma.contorno, borderRadius: Forma.radio, paddingHorizontal: Espacio.l, paddingVertical: Espacio.m, flexDirection: 'row', alignItems: 'center', gap: Espacio.m },
  extremos: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -Espacio.s },
  numero: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  barra: { flexDirection: 'row', height: 22, borderRadius: 6, borderWidth: Forma.contorno, overflow: 'hidden' },
  filaReparto: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m, paddingVertical: Espacio.m, borderBottomWidth: 1 },
  punto: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  botonReparto: { width: 48, height: 48, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  camino: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, gap: Espacio.s },
  medidor: { height: 16, borderRadius: 6, borderWidth: 2, overflow: 'hidden' },
  capaMazo: { position: 'absolute', borderWidth: 2, borderRadius: Forma.radio },
  sombraTarjeta: { position: 'absolute', left: 0, right: 0, top: 0, bottom: Forma.sombra, borderRadius: Forma.radio },
  tarjetaClasificar: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.m, gap: Espacio.xs },
  cajas: { flexDirection: 'row', gap: Espacio.m },
  caja: { minHeight: 104, borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.m, gap: 4 },
  /** Apilada: crece con su contenido; el título, la suma y las fichas en fila, y si no caben bajan. */
  cajaApilada: { minHeight: 64, borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.m, gap: Espacio.s, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  ficha: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1, maxWidth: '100%' },
});
