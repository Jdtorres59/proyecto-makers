import { formatearCOP, type Paso, simular } from '@makers/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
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
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Apilado, Espacio, Forma, Fuente, Movimiento, useLetraGrande, useTema } from '@/constants/tema';
import { haptica } from '@/lib/haptica';

import { Boton } from './boton';
import { Cifra } from './cifra';
import { Deslizador } from './deslizador';
import { Entrada } from './entrada';
import { Icono } from './icono';
import { BurbujaLuca, Luca } from './luca';
import { Nota, textoCasi } from './nota';
import { Emparejar, TocarZona, Voltear } from './pasos-modulo1';
import { Tarjeta } from './tarjeta';
import { Texto } from './texto';

type Props = {
  paso: Paso;
  /** El paso ya permite seguir. */
  alListo(): void;
  /** Para "accion": la persona dice que ya la cumplió. */
  alCumplirAccion?(): void;
};

/** Pinta cualquier paso del contrato `Paso` de packages/core. Un tipo nuevo exige un caso nuevo aquí. */
export function PasoVista({ paso, alListo, alCumplirAccion }: Props) {
  switch (paso.tipo) {
    case 'idea':
      return <Idea paso={paso} alListo={alListo} />;
    case 'opcion_multiple':
      return <OpcionMultiple paso={paso} alListo={alListo} />;
    case 'estimar':
      return <Estimar paso={paso} alListo={alListo} />;
    case 'ordenar':
      return <Ordenar paso={paso} alListo={alListo} />;
    case 'repartir':
      return <Repartir paso={paso} alListo={alListo} />;
    case 'comparar':
      return <Comparar paso={paso} alListo={alListo} />;
    case 'regla':
      return <Regla paso={paso} alListo={alListo} />;
    case 'accion':
      return <Accion paso={paso} alListo={alListo} alCumplir={alCumplirAccion} />;
    case 'clasificar':
      return <Clasificar paso={paso} alListo={alListo} />;
    case 'simular':
      return <Simular paso={paso} alListo={alListo} />;
    case 'voltear':
      return <Voltear paso={paso} alListo={alListo} />;
    case 'emparejar':
      return <Emparejar paso={paso} alListo={alListo} />;
    case 'tocar_zona':
      return <TocarZona paso={paso} alListo={alListo} />;
    default: {
      // Un tipo nuevo en core sin caso aquí no compila.
      const sinPintar: never = paso;
      return sinPintar;
    }
  }
}

type De<T extends Paso['tipo']> = { paso: Extract<Paso, { tipo: T }>; alListo(): void };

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
      <Entrada indice={0}>
        <Texto tipo="titulo2">{paso.titulo}</Texto>
      </Entrada>
      <Entrada indice={1}>
        <BurbujaLuca texto={paso.texto} pose="explica" />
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
function Opcion({ texto, estado, alTocar, deshabilitada }: { texto: string; estado: 'neutra' | 'bien' | 'mal'; alTocar(): void; deshabilitada?: boolean }) {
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

function OpcionMultiple({ paso, alListo }: De<'opcion_multiple'>) {
  const [malas, setMalas] = useState<string[]>([]);
  const [acerto, setAcerto] = useState(false);
  const elegir = (id: string) => {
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
        <BurbujaLuca texto={paso.pregunta} pose="piensa" grande tamanoLuca={64} />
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

function Estimar({ paso, alListo }: De<'estimar'>) {
  const tema = useTema();
  const inicial = paso.min + Math.round((paso.max - paso.min) * 0.35 / paso.paso) * paso.paso;
  const [apuesta, setApuesta] = useState(inicial);
  const [revelado, setRevelado] = useState(false);
  const diferencia = paso.respuesta - apuesta;
  const prediccion = paso.prediccion === true;
  const comparacion =
    diferencia === 0
      ? prediccion
        ? `Predijiste ${formatearCOP(apuesta)}: justo eso.`
        : 'Le pegaste exacto.'
      : `${prediccion ? 'Predijiste' : 'Dijiste'} ${formatearCOP(apuesta)}: ${diferencia > 0 ? `es ${formatearCOP(diferencia)} más` : `es ${formatearCOP(-diferencia)} menos`} de lo que pensabas.`;
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="piensa" grande tamanoLuca={64} />
      </Entrada>
      {!revelado ? (
        <Entrada indice={1} style={{ gap: Espacio.m }}>
          <Texto tipo="gigante" esCifra style={{ textAlign: 'center' }} accessibilityElementsHidden aria-hidden>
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
              haptica.firme();
              setRevelado(true);
              alListo();
            }}
          />
        </Entrada>
      ) : (
        <Animated.View entering={FadeIn.duration(Movimiento.medio)} style={{ gap: Espacio.m }}>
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
          <Tarjeta variante="maiz" style={{ gap: Espacio.s }}>
            <Texto tipo="pequeno" color={tema.sobreMaiz} style={{ fontFamily: Fuente.negrita }}>
              La respuesta
            </Texto>
            <Cifra valor={paso.respuesta} tamano={44} color={tema.sobreMaiz} />
            <Texto color={tema.sobreMaiz}>{paso.cuenta}</Texto>
          </Tarjeta>
          <Nota bien={!prediccion && diferencia === 0} texto={comparacion} />
        </Animated.View>
      )}
    </View>
  );
}

function Ordenar({ paso, alListo }: De<'ordenar'>) {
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
              accessibilityLabel={`${t.texto}${colocada ? `, puesto ${n}` : ''}`}
              style={[estilos.opcion, { borderColor: tema.linea, backgroundColor: bien ? tema.verde : colocada ? tema.superficie : tema.papel }]}>
              <View style={[estilos.numero, { borderColor: bien ? tema.sobreVerde : tema.linea, backgroundColor: colocada ? (bien ? tema.verde : tema.maiz) : 'transparent' }]}>
                <Texto maxFontSizeMultiplier={1.2} tipo="cuerpoFuerte" esCifra color={bien ? tema.sobreVerde : tema.sobreMaiz}>
                  {colocada ? n : ''}
                </Texto>
              </View>
              <Texto tipo="cuerpoFuerte" color={bien ? tema.sobreVerde : tema.texto} style={{ flex: 1 }}>
                {t.texto}
              </Texto>
            </Pressable>
          );
        })}
      </Entrada>
      {resultado ? (
        <Animated.View key={resultado} entering={FadeInDown.springify().damping(Movimiento.resorte.damping)}>
          <Nota bien={resultado === 'bien'} texto={resultado === 'bien' ? 'Eso es. Ese es el orden.' : 'Casi. Piensa qué te cobra cada mes que sigue ahí, e inténtalo de nuevo.'} />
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

function Comparar({ paso, alListo }: De<'comparar'>) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  const [elegido, setElegido] = useState<string | null>(null);
  const maximo = Math.max(...paso.caminos.map((c) => c.total));
  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="muestra" />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        {paso.caminos.map((c) => {
          const abierto = elegido === c.id;
          return (
            <Pressable
              key={c.id}
              onPress={() => {
                haptica.eleccion();
                setElegido(c.id);
                alListo();
              }}
              accessibilityRole="button"
              aria-selected={abierto}
              accessibilityLabel={`${c.titulo}. ${formatearCOP(c.total)} en total, cuota de ${formatearCOP(c.cuotaMensual)}, ${c.meses} meses${abierto ? '. Elegido' : ''}`}
              style={[estilos.camino, { borderColor: tema.linea, backgroundColor: abierto ? tema.superficie : tema.papel }]}>
              <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
                <Texto tipo="cuerpoFuerte" style={letraGrande ? undefined : { flex: 1 }}>
                  {c.titulo}
                </Texto>
                <Texto tipo="titulo3" esCifra>
                  {formatearCOP(c.total)}
                </Texto>
              </View>
              <View style={[estilos.medidor, { backgroundColor: tema.lineaSuave }]}>
                <View style={{ width: `${(c.total / maximo) * 100}%`, height: '100%', backgroundColor: tema.maiz, borderRadius: 4 }} />
              </View>
              {abierto ? (
                <Animated.View entering={FadeIn} style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
                  <Texto tipo="pequeno" suave esCifra>
                    Cuota de {formatearCOP(c.cuotaMensual)}
                  </Texto>
                  <Texto tipo="pequeno" suave esCifra>
                    {c.meses} {c.meses === 1 ? 'mes' : 'meses'}
                  </Texto>
                </Animated.View>
              ) : null}
            </Pressable>
          );
        })}
      </Entrada>
    </View>
  );
}

/** La regla que la persona se lleva, impresa en maíz. */
export function TarjetaRegla({ texto }: { texto: string }) {
  const tema = useTema();
  return (
    <Tarjeta variante="maiz" style={{ gap: Espacio.s }}>
      <Texto tipo="pequeno" color={tema.sobreMaiz} style={{ fontFamily: Fuente.negrita }}>
        Lo que te llevas
      </Texto>
      <Texto tipo="titulo2" color={tema.sobreMaiz}>
        {texto}
      </Texto>
    </Tarjeta>
  );
}

function Regla({ paso, alListo }: De<'regla'>) {
  useListoAlMontar(alListo);
  useEffect(() => haptica.logro(), []);
  return (
    <View style={estilos.columna}>
      <Entrada indice={0} style={{ alignItems: 'center' }}>
        <Luca pose="celebra" tamano={120} gesto="celebra" />
      </Entrada>
      <Entrada indice={1}>
        <TarjetaRegla texto={paso.texto} />
      </Entrada>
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

/**
 * Mazo de tarjetas y dos o tres cajas. La de arriba se arrastra a una caja: si es la suya entra; si no, tiembla,
 * Luca dice "Uy, casi." con la explicación y la tarjeta se va al fondo del mazo para intentarla otra vez.
 * Cada tarjeta trae además un botón por caja, para VoiceOver y para quien no arrastra.
 */
function Clasificar({ paso, alListo }: De<'clasificar'>) {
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
  const pendientes = mazo.filter((id) => !ubicadas.includes(id)).map((id) => paso.tarjetas.find((t) => t.id === id)!);
  const actual = pendientes[0];
  const terminado = !actual;

  useEffect(() => {
    if (!terminado) return;
    haptica.logro();
    alListo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminado]);

  /** true si la tarjeta de arriba va en esa caja. */
  const elegir = (grupo: string) => {
    const bien = grupo === actual.grupo;
    const caja = paso.grupos.find((g) => g.id === grupo)!.texto;
    if (bien) haptica.eleccion();
    else haptica.firme();
    const otra = pendientes.length > 1 ? 'Vuelve al final del mazo.' : 'Inténtalo otra vez.';
    setAviso((a) => ({
      texto: bien ? `Bien, esa va en ${caja}.` : textoCasi(`"${actual.texto}" no va en ${caja}.`, `Va en ${paso.grupos.find((g) => g.id === actual.grupo)!.texto}.`, otra),
      bien,
      n: (a?.n ?? 0) + 1,
    }));
    return bien;
  };

  /** Después de fallar: la tarjeta de arriba pasa al fondo del mazo. */
  const alFondo = () => setMazo((m) => [...m.filter((id) => id !== actual.id), actual.id]);

  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="piensa" />
      </Entrada>
      {/* Encima de las cajas: la tarjeta arrastrada pasa por delante. */}
      <Entrada indice={1} style={{ gap: Espacio.s, zIndex: 2 }}>
        {actual ? (
          <>
            <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
              Tarjeta {ubicadas.length + 1} de {paso.tarjetas.length}
            </Texto>
            <View style={{ paddingBottom: Espacio.m }}>
              {pendientes.length > 2 ? <CapaMazo nivel={2} /> : null}
              {pendientes.length > 1 ? <CapaMazo nivel={1} /> : null}
              <Animated.View key={actual.id} entering={enWeb ? undefined : SIGUIENTE}>
                <TarjetaClasificable
                  texto={actual.texto}
                  grupos={paso.grupos}
                  cajas={cajas}
                  encima={encima}
                  alElegir={elegir}
                  alDevolver={alFondo}
                  alUbicar={() => setUbicadas((u) => (u.includes(actual.id) ? u : [...u, actual.id]))}
                />
              </Animated.View>
            </View>
          </>
        ) : (
          <Animated.View entering={FadeInDown.springify().damping(Movimiento.resorte.damping)}>
            <Nota bien texto="Todo quedó en su caja." />
          </Animated.View>
        )}
      </Entrada>
      <Entrada indice={2} style={{ gap: Espacio.s, zIndex: 1 }}>
        <View style={[estilos.cajas, apiladas && { flexDirection: 'column' }]}>
          {paso.grupos.map((g, i) => (
            <Caja key={g.id} apilada={apiladas} caja={cajas[i]} indice={i} encima={encima} titulo={g.texto} tarjetas={paso.tarjetas.filter((t) => t.grupo === g.id && ubicadas.includes(t.id))} />
          ))}
        </View>
        {actual && aviso && !aviso.bien ? (
          <Animated.View key={aviso.n} entering={FadeInDown.springify().damping(Movimiento.resorte.damping)}>
            <Nota bien={false} texto={aviso.texto} />
          </Animated.View>
        ) : actual ? (
          <Texto key={aviso?.n} tipo="pequeno" style={{ textAlign: 'center', minHeight: 19 }} accessibilityLiveRegion="polite">
            {aviso?.texto ?? 'Arrástrala a su caja o toca un botón.'}
          </Texto>
        ) : null}
      </Entrada>
    </View>
  );
}

/** Papel de las tarjetas que esperan debajo de la de arriba. */
function CapaMazo({ nivel }: { nivel: 1 | 2 }) {
  const tema = useTema();
  return <View style={[estilos.capaMazo, { left: Espacio.m * nivel, right: Espacio.m * nivel, top: 6 * nivel, bottom: Espacio.m + Forma.sombra - 6 * nivel, backgroundColor: tema.superficie, borderColor: tema.linea }]} />;
}

function TarjetaClasificable({
  texto,
  grupos,
  cajas,
  encima,
  alElegir,
  alDevolver,
  alUbicar,
}: {
  texto: string;
  grupos: readonly { id: string; texto: string }[];
  cajas: AnimatedRef<View>[];
  encima: SharedValue<number>;
  /** true si acertó. */
  alElegir(grupo: string): boolean;
  /** Terminó de temblar después de fallar: va al fondo del mazo. */
  alDevolver(): void;
  /** Terminó de entrar en su caja. */
  alUbicar(): void;
}) {
  const tema = useTema();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const alzada = useSharedValue(0);
  const salida = useSharedValue(0);
  const ubicada = useRef(false);
  /** 1 mientras la tarjeta tiembla o sale: el arrastre no la mueve ni la cuenta. */
  const bloqueada = useSharedValue(0);

  const responder = (i: number) => {
    // Mientras sale o tiembla, un segundo toque o arrastre no cuenta otra vez.
    if (ubicada.current) return;
    bloqueada.set(1);
    if (alElegir(grupos[i].id)) {
      ubicada.current = true;
      salida.set(withTiming(1, { duration: Movimiento.rapido }, () => scheduleOnRN(alUbicar)));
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

  const arrastre = usePanGesture({
    minDistance: 2,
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
    opacity: 1 - salida.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: (1 + alzada.value * 0.04) * (1 - salida.value * 0.5) },
      { rotate: `${alzada.value * Math.max(-4, Math.min(4, x.value / 30))}deg` },
    ],
  }));
  // Levantada, la sombra sólida se aleja: la tarjeta se despega del papel.
  const sombra = useAnimatedStyle(() => ({ transform: [{ translateY: Forma.sombra + alzada.value * 5 }] }));

  return (
    <GestureDetector gesture={arrastre}>
      <Animated.View style={[{ paddingBottom: Forma.sombra }, movida]}>
        <Animated.View style={[estilos.sombraTarjeta, { backgroundColor: tema.linea }, sombra]} />
        <View style={[estilos.tarjetaClasificar, { backgroundColor: tema.papel, borderColor: tema.linea }]}>
          <Texto tipo="titulo3" style={{ textAlign: 'center' }} accessibilityHint="Arrástrala a una caja o usa los botones de abajo">
            {texto}
          </Texto>
          <View style={estilos.botonesCaja}>
            {grupos.map((g, i) => (
              <Pressable
                key={g.id}
                onPress={() => responder(i)}
                accessibilityRole="button"
                accessibilityLabel={`Poner en ${g.texto}`}
                style={({ pressed }) => [estilos.botonCaja, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.fondo }]}>
                <Texto tipo="cuerpoFuerte" style={{ textAlign: 'center' }}>
                  {g.texto}
                </Texto>
              </Pressable>
            ))}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

/** Caja de destino: se ilumina y crece un poco cuando la tarjeta pasa por encima. */
function Caja({ caja, apilada, indice, encima, titulo, tarjetas }: { caja: AnimatedRef<View>; apilada?: boolean; indice: number; encima: SharedValue<number>; titulo: string; tarjetas: { id: string; texto: string }[] }) {
  const tema = useTema();
  const viva = useAnimatedStyle(() => {
    const activa = encima.value === indice;
    return { backgroundColor: activa ? tema.superficie : tema.papel, transform: [{ scale: withSpring(activa ? 1.04 : 1, Movimiento.resorteVivo) }] };
  });
  return (
    <Animated.View
      ref={caja}
      accessible
      accessibilityLabel={`Caja ${titulo}: ${tarjetas.length ? tarjetas.map((t) => t.texto).join(', ') : 'vacía'}`}
      style={[apilada ? estilos.cajaApilada : estilos.caja, { borderColor: tema.linea, borderStyle: tarjetas.length ? 'solid' : 'dashed' }, viva]}>
      <Texto tipo="titulo3">{titulo}</Texto>
      {tarjetas.map((t) => (
        <Animated.View key={t.id} entering={enWeb ? undefined : FICHA} style={[estilos.ficha, { backgroundColor: tema.verde }]}>
          <Icono nombre="check" tamano={14} color={tema.sobreVerde} />
          <Texto tipo="pequeno" color={tema.sobreVerde} style={{ flexShrink: 1 }}>
            {t.texto}
          </Texto>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

const unidadAños = (n: number) => `${n} ${n === 1 ? 'año' : 'años'}`;

/** Un deslizador en años que mueve dos cifras y dos barras. La cuenta es de core (`simular`), nunca de aquí. */
function Simular({ paso, alListo }: De<'simular'>) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  const { variable, etiquetas } = paso;
  const [años, setAños] = useState(variable.inicial);
  const movido = useRef(false);
  const { base, resultado } = simular(paso, años);
  // La escala es la cifra más alta de todo el recorrido: las barras crecen, no se reacomodan.
  const tope = useMemo(() => {
    let t = 1;
    for (let v = variable.min; v <= variable.max; v += variable.paso) {
      const r = simular(paso, v);
      t = Math.max(t, r.base, r.resultado);
    }
    return t;
  }, [paso, variable]);

  const cambiar = (v: number) => {
    setAños(v);
    if (movido.current) return;
    movido.current = true;
    alListo();
  };

  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="muestra" />
      </Entrada>
      <Entrada indice={1}>
        <Tarjeta style={{ gap: Espacio.m }}>
          <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
            <Texto tipo="pequeno" suave style={letraGrande ? undefined : { flex: 1 }}>
              {variable.etiqueta}
            </Texto>
            <Texto tipo="titulo2" esCifra aria-hidden accessibilityElementsHidden>
              {unidadAños(años)}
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
          <View style={estilos.extremos}>
            <Texto tipo="pequeno" suave esCifra>
              {unidadAños(variable.min)}
            </Texto>
            <Texto tipo="pequeno" suave esCifra>
              {unidadAños(variable.max)}
            </Texto>
          </View>
          <BarraSimulada etiqueta={etiquetas.base} valor={base} tope={tope} color={tema.salvia} />
          <BarraSimulada etiqueta={etiquetas.resultado} valor={resultado} tope={tope} color={tema.maiz} />
        </Tarjeta>
      </Entrada>
    </View>
  );
}

/** Etiqueta, cifra que rueda y barra que crece con resorte. */
function BarraSimulada({ etiqueta, valor, tope, color }: { etiqueta: string; valor: number; tope: number; color: string }) {
  const tema = useTema();
  const fraccion = useSharedValue(valor / tope);
  useEffect(() => {
    fraccion.set(withSpring(valor / tope, Movimiento.resorte));
  }, [valor, tope, fraccion]);
  const relleno = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, fraccion.value)) * 100}%` }));
  const letraGrande = useLetraGrande();
  return (
    <View style={{ gap: Espacio.xs }}>
      {/* Etiqueta y cifra en una fila: las dos barras caben junto al deslizador sin hacer scroll. */}
      <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
        <Texto tipo="pequeno" suave style={letraGrande ? undefined : { flex: 1 }}>
          {etiqueta}
        </Texto>
        <Cifra valor={valor} tamano={24} />
      </View>
      <View style={[estilos.barraSimulada, { borderColor: tema.linea, backgroundColor: tema.fondo }]} accessible={false}>
        <Animated.View style={[estilos.rellenoSimulado, { backgroundColor: color, borderRightColor: tema.linea }, relleno]} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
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
  medidor: { height: 10, borderRadius: 4, overflow: 'hidden' },
  capaMazo: { position: 'absolute', borderWidth: 2, borderRadius: Forma.radio },
  sombraTarjeta: { position: 'absolute', left: 0, right: 0, top: 0, bottom: Forma.sombra, borderRadius: Forma.radio },
  tarjetaClasificar: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, gap: Espacio.m },
  botonesCaja: { flexDirection: 'row', flexWrap: 'wrap', gap: Espacio.s },
  botonCaja: { flexGrow: 1, flexBasis: 120, minHeight: Forma.tactil, borderWidth: 2, borderRadius: Forma.radioChico, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Espacio.m },
  cajas: { flexDirection: 'row', gap: Espacio.m },
  /** Apilada: sin flex, para que crezca con su contenido; el título y las fichas en fila, y si no caben bajan. */
  cajaApilada: { minHeight: 64, borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.m, gap: Espacio.s, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  caja: { flex: 1, minHeight: 96, borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.m, gap: Espacio.s },
  ficha: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, paddingHorizontal: Espacio.s, paddingVertical: 6 },
  barraSimulada: { height: 22, borderRadius: 6, borderWidth: 2, overflow: 'hidden' },
  rellenoSimulado: { height: '100%', borderRightWidth: 2 },
});
