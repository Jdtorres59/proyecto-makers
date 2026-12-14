import { hoyEnColombia } from '@makers/conocimiento';
import {
  curvaDeSimular,
  formatearCOP,
  limiteDelNeto,
  netoConAuxilio,
  type Paso,
  puedeTenerRetencion,
  simular,
  topeAuxilioDeTransporte,
  umbralAvisoRetencion,
} from '@makers/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedProps, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { Apilado, Espacio, Fuente, Movimiento, useLetraGrande, useTema } from '@/constants/tema';
import { haptica } from '@/lib/haptica';

import { Aviso } from './aviso';
import { Boton } from './boton';
import { Campo } from './campo';
import { Cifra } from './cifra';
import { Deslizador } from './deslizador';
import { Entrada } from './entrada';
import { BurbujaLuca } from './luca';
import { Tarjeta } from './tarjeta';
import { Texto } from './texto';

type PasoNeto = Extract<Paso, { tipo: 'simular'; calculo: 'neto' }>;

const CirculoAnimado = Animated.createAnimatedComponent(Circle);

/** Paso de 10.000 para el mensaje del escalón: las dos cifras redondas que quedan a cada lado del tope. */
const REDONDEO_ESCALON = 10_000;

/**
 * La calculadora de neto del Módulo 1 (lecciones 3 y 5): bruto, salud, pensión, solidaridad, auxilio y neto
 * en vivo, más el gráfico del neto según el bruto con el escalón del auxilio de transporte. Toda cifra sale de
 * core (`simular`, `curvaDeSimular`, `netoConAuxilio`); la app solo pinta.
 * Con `entrada: "campo"` ("Tu neto") la persona escribe su salario en vez de mover el deslizador.
 */
export function CalculadoraNeto({ paso, alListo, inicial, alBruto }: { paso: PasoNeto; alListo(): void } & Extra) {
  // Una sola fecha para toda la pantalla: si cruza la medianoche del 31 de diciembre, no mezcla normas de dos años.
  const fecha = useMemo(() => hoyEnColombia(), []);
  // Sin las normas del año (salario mínimo, auxilio, UVT) core lanza: mejor decirlo que tumbar la lección.
  const normas = useMemo(() => {
    try {
      return { tope: topeAuxilioDeTransporte(fecha), limite: limiteDelNeto(fecha), umbral: umbralAvisoRetencion(fecha) };
    } catch {
      return null;
    }
  }, [fecha]);
  useEffect(() => {
    if (!normas) alListo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!normas) return <Aviso texto="Todavía no tengo las cifras de este año (salario mínimo y auxilio de transporte). Vuelve pronto y hacemos la cuenta." />;
  return <Calculadora paso={paso} alListo={alListo} fecha={fecha} inicial={inicial} alBruto={alBruto} {...normas} />;
}

type Extra = {
  /** "Tu neto": el salario con que empieza el campo (el del perfil, si lo hay). Si falta, `variable.inicial`. */
  inicial?: number;
  /**
   * "Tu neto" con `guardaEnPerfil`: el bruto que hay que guardar al seguir, o null si no hay nada que guardar (el campo
   * no se puede calcular, la persona dijo "No, déjalo" o todavía no contesta si cambia el salario que ya tenía).
   */
  alBruto?(bruto: number | null): void;
};
type PropsCalculadora = { paso: PasoNeto; alListo(): void; fecha: string; tope: number; limite: number; umbral: number } & Extra;

function Calculadora({ paso, alListo, fecha, tope, limite, umbral, inicial, alBruto }: PropsCalculadora) {
  const tema = useTema();
  const letraGrande = useLetraGrande();
  const conCampo = paso.entrada === 'campo';
  const { variable } = paso;

  const [valor, setValor] = useState(variable.inicial);
  const [texto, setTexto] = useState(String(conCampo && inicial ? inicial : variable.inicial));
  const listo = useRef(false);
  const avisar = () => {
    if (listo.current) return;
    listo.current = true;
    alListo();
  };
  // "Tu neto" ya trae un salario de ejemplo que se puede calcular: con verlo basta para seguir.
  useEffect(() => {
    if (conCampo) avisar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const escrito = Number(texto.replace(/\D/g, '')) || 0;
  // En "Tu neto" solo se calcula un salario completo: desde el mínimo del paso y por debajo del límite de core.
  // Mientras se escribe ("35", "350") no se pinta un neto absurdo.
  const calculable = !conCampo || (escrito >= variable.min && escrito < limite);
  const bruto = conCampo ? escrito : valor;
  const d = calculable ? (simular(paso, bruto, fecha).desglose ?? netoConAuxilio(bruto, fecha)) : null;
  const cruzo = calculable && bruto > tope;
  const retencion = calculable && puedeTenerRetencion(bruto, fecha);
  const guarda = conCampo && paso.guardaEnPerfil === true;
  // Si ya había un salario guardado (con el que empieza el campo) y la persona escribe otro, se pregunta antes de
  // reemplazarlo: el ejemplo de la lección no debe pisar su salario de verdad sin avisar.
  const previo = guarda && inicial ? inicial : null;
  const preguntar = guarda && d !== null && previo !== null && bruto !== previo;
  const [respuesta, setRespuesta] = useState<{ bruto: number; cambiar: boolean } | null>(null);
  const cambiar = preguntar && respuesta?.bruto === bruto ? respuesta.cambiar : null;
  const paraGuardar = d && (previo === null || bruto === previo || cambiar === true) ? bruto : null;
  useEffect(() => {
    if (guarda) alBruto?.(paraGuardar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guarda, paraGuardar]);

  // Háptica firme una vez cada vez que el bruto pasa el tope: se siente el escalón.
  const antes = useRef(cruzo);
  useEffect(() => {
    if (cruzo && !antes.current) {
      haptica.firme();
      // Quien usa lector de pantalla oye el escalón sin tener que buscar la burbuja nueva.
      AccessibilityInfo.announceForAccessibility(textoEscalon(fecha, tope));
    }
    antes.current = cruzo;
  }, [cruzo, fecha, tope]);

  const cambiarDeslizador = (v: number) => {
    setValor(v);
    avisar();
  };
  const cambiarTexto = (t: string) => {
    setTexto(t.replace(/\D/g, '').slice(0, 10));
  };

  const filas: { etiqueta: string; valor: number; signo?: '+' | '−'; oculto?: boolean }[] = d
    ? [
        { etiqueta: paso.etiquetas.base, valor: bruto },
        { etiqueta: 'Salud (4 %)', valor: d.salud, signo: '−' },
        { etiqueta: 'Pensión (4 %)', valor: d.pension, signo: '−' },
        { etiqueta: 'Fondo de solidaridad', valor: d.solidaridad, signo: '−', oculto: d.solidaridad === 0 },
        { etiqueta: 'Auxilio de transporte', valor: d.auxilio, signo: '+' },
      ]
    : [];

  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="muestra" />
      </Entrada>
      <Entrada indice={1}>
        <Tarjeta style={{ gap: Espacio.m }}>
          {conCampo ? (
            <Campo
              etiqueta={variable.etiqueta}
              esCifra
              keyboardType="number-pad"
              inputMode="numeric"
              value={escrito > 0 ? formatearCOP(escrito) : ''}
              placeholder={formatearCOP(variable.inicial)}
              onChangeText={cambiarTexto}
              returnKeyType="done"
            />
          ) : (
            <>
              <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
                <Texto tipo="pequeno" suave style={letraGrande ? undefined : { flex: 1 }}>
                  {variable.etiqueta}
                </Texto>
                <Texto tipo="titulo2" esCifra aria-hidden accessibilityElementsHidden>
                  {formatearCOP(valor)}
                </Texto>
              </View>
              <Deslizador
                min={variable.min}
                max={variable.max}
                paso={variable.paso}
                valor={valor}
                alCambiar={cambiarDeslizador}
                etiqueta={variable.etiqueta}
                textoValor={d ? `${formatearCOP(valor)}. ${paso.etiquetas.resultado}: ${formatearCOP(d.neto)}${d.auxilio ? ', con auxilio de transporte' : ', sin auxilio de transporte'}` : formatearCOP(valor)}
              />
              <View style={estilos.extremos}>
                <Texto tipo="pequeno" suave esCifra>
                  {formatearCOP(variable.min)}
                </Texto>
                <Texto tipo="pequeno" suave esCifra>
                  {formatearCOP(variable.max)}
                </Texto>
              </View>
            </>
          )}
          {conCampo && escrito >= limite ? (
            <Aviso texto={`Con ${formatearCOP(limite)} o más, el aporte al Fondo de Solidaridad sube por tramos y esa cuenta todavía no la hago. Prueba con un salario más bajo.`} />
          ) : null}
          {conCampo && escrito < variable.min ? (
            <Texto tipo="pequeno" suave>
              {escrito > 0 ? `Escribe tu salario bruto del mes completo, desde ${formatearCOP(variable.min)}.` : 'Escribe tu salario bruto del mes, sin puntos.'}
            </Texto>
          ) : null}

          {d ? (
            <>
              <View style={[estilos.desglose, { borderColor: tema.lineaSuave }]}>
                {filas
                  .filter((f) => !f.oculto)
                  .map((f) => (
                    <View key={f.etiqueta} style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
                      <Texto tipo="pequeno" suave style={letraGrande ? undefined : { flex: 1 }}>
                        {f.etiqueta}
                      </Texto>
                      <Cifra valor={f.valor} tamano={18} signo={f.signo} color={f.signo === '+' && f.valor > 0 ? tema.verde : undefined} />
                    </View>
                  ))}
              </View>
              <View style={[estilos.filaEntre, letraGrande && [Apilado.fila, { gap: 2 }]]}>
                <Texto tipo="cuerpoFuerte" style={letraGrande ? undefined : { flex: 1 }}>
                  {paso.etiquetas.resultado}
                </Texto>
                <Cifra valor={d.neto} tamano={30} />
              </View>
            </>
          ) : null}
        </Tarjeta>
      </Entrada>

      <Entrada indice={2}>
        <Tarjeta style={{ gap: Espacio.s }}>
          <Texto tipo="pequeno" suave>
            Lo que te llega según el bruto
          </Texto>
          <GraficoNeto paso={paso} fecha={fecha} tope={tope} punto={d ? { bruto, neto: d.neto } : null} />
          {d && (bruto < variable.min || bruto > variable.max) ? (
            <Texto tipo="pequeno" suave>
              Tu salario queda fuera del gráfico, que va de {formatearCOP(variable.min)} a {formatearCOP(variable.max)}.
            </Texto>
          ) : null}
        </Tarjeta>
      </Entrada>

      {guarda && d ? (
        <BurbujaLuca
          texto={
            previo === null
              ? `Este es tu punto de partida: ${formatearCOP(d.neto)}. Lo guardo para armar tu plan del mes.`
              : bruto === previo
                ? `Este es tu punto de partida: ${formatearCOP(d.neto)}. Sale del salario que ya tenías guardado.`
                : cambiar === true
                  ? `Listo: al seguir, tu salario queda en ${formatearCOP(bruto)} y tu punto de partida en ${formatearCOP(d.neto)}.`
                  : cambiar === false
                    ? `Dejo tu salario de ${formatearCOP(previo)}. Esta cuenta queda solo para mirar.`
                    : `Con ${formatearCOP(bruto)} te llegan ${formatearCOP(d.neto)}.`
          }
          pose="guarda"
        />
      ) : null}
      {preguntar && cambiar === null ? (
        <Tarjeta variante="superficie" style={{ gap: Espacio.s }}>
          <Texto accessibilityLiveRegion="polite">
            ¿Cambio tu salario de {formatearCOP(previo!)} a {formatearCOP(bruto)}?
          </Texto>
          <Boton titulo="Sí, cámbialo" variante="secundario" onPress={() => (haptica.toque(), setRespuesta({ bruto, cambiar: true }))} />
          <Boton titulo="No, déjalo" variante="texto" onPress={() => (haptica.toque(), setRespuesta({ bruto, cambiar: false }))} />
        </Tarjeta>
      ) : null}
      {cruzo ? (
        <Animated.View entering={FadeInDown.duration(Movimiento.medio)}>
          <MensajeEscalon fecha={fecha} tope={tope} />
        </Animated.View>
      ) : null}
      {retencion ? (
        // Informativo, no un error: tarjeta de superficie sin rol de alerta (no interrumpe al ir y volver).
        <Animated.View entering={FadeIn.duration(Movimiento.medio)}>
          <Tarjeta variante="superficie">
            <Texto tipo="pequeno">
              {`Cerca de ${formatearCOP(Math.round(umbral / 100_000) * 100_000)} de bruto puede empezar la retención en la fuente, y esta cuenta no la incluye. Tu desprendible manda.`}
            </Texto>
          </Tarjeta>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Las dos cifras redondas a cada lado del tope y sus netos, de core para la fecha. */
function escalon(fecha: string, tope: number) {
  const debajo = Math.floor(tope / REDONDEO_ESCALON) * REDONDEO_ESCALON;
  const encima = debajo + REDONDEO_ESCALON;
  return { debajo, encima, a: netoConAuxilio(debajo, fecha), b: netoConAuxilio(encima, fecha) };
}

const cola = (fecha: string, tope: number) => {
  const { debajo, encima, a, b } = escalon(fecha, tope);
  return `. Al pasar de ${formatearCOP(tope)} (dos salarios mínimos) se va el auxilio de transporte de ${formatearCOP(a.auxilio)}: ganas ${formatearCOP(encima - debajo)} más y te llegan ${formatearCOP(a.neto - b.neto)} menos.`;
};

function textoEscalon(fecha: string, tope: number) {
  const { debajo, encima, a, b } = escalon(fecha, tope);
  return `Con ${formatearCOP(debajo)} te llegan ${formatearCOP(a.neto)}. Con ${formatearCOP(encima)}, solo ${formatearCOP(b.neto)}${cola(fecha, tope)}`;
}

/** "Con $3.500.000 te llegan $3.469.095. Con $3.510.000, solo $3.229.200…": las cifras salen de core para la fecha. */
function MensajeEscalon({ fecha, tope }: { fecha: string; tope: number }) {
  const { debajo, encima, a, b } = escalon(fecha, tope);
  return (
    <BurbujaLuca
      pose="atento"
      texto={[
        'Con ',
        { fuerte: formatearCOP(debajo) },
        ' te llegan ',
        { fuerte: formatearCOP(a.neto) },
        '. Con ',
        { fuerte: formatearCOP(encima) },
        ', solo ',
        { fuerte: formatearCOP(b.neto) },
        cola(fecha, tope),
      ]}
    />
  );
}

/** "$3,5 M": para los ejes, donde no cabe la cifra completa. */
const millones = (n: number) => `$${(n / 1_000_000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`;

const ALTO = 220;
const MARGEN = { arriba: 16, abajo: 24, izquierda: 48, derecha: 12 };

/**
 * Neto según el bruto, de `min` a `max` del deslizador. La curva es la de core más dos puntos en el tope
 * (el último con auxilio y el primero sin él), así el escalón cae vertical y no como una rampa.
 */
function GraficoNeto({ paso, fecha, tope, punto: actual }: { paso: PasoNeto; fecha: string; tope: number; punto: { bruto: number; neto: number } | null }) {
  const tema = useTema();
  const [ancho, setAncho] = useState(0);
  const { min, max } = paso.variable;

  const puntos = useMemo(() => {
    const curva = curvaDeSimular(paso, fecha).map((p) => ({ x: p.valor, y: p.resultado }));
    if (tope >= min && tope < max) {
      curva.push({ x: tope, y: netoConAuxilio(tope, fecha).neto }, { x: tope + 1, y: netoConAuxilio(tope + 1, fecha).neto });
      curva.sort((a, b) => a.x - b.x);
    }
    return curva;
  }, [paso, fecha, tope, min, max]);
  const yMin = Math.min(...puntos.map((p) => p.y));
  const yMax = Math.max(...puntos.map((p) => p.y));

  const ancho_ = Math.max(ancho - MARGEN.izquierda - MARGEN.derecha, 1);
  const alto_ = ALTO - MARGEN.arriba - MARGEN.abajo;
  const px = (x: number) => MARGEN.izquierda + ((Math.min(max, Math.max(min, x)) - min) / (max - min)) * ancho_;
  const py = (y: number) => MARGEN.arriba + (1 - (y - yMin) / (yMax - yMin || 1)) * alto_;
  const linea = puntos.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(' ');

  // El punto solo se pinta si el salario cae dentro del gráfico: pegado al borde mentiría.
  const bruto = actual?.bruto ?? min;
  const neto = actual?.neto ?? yMin;
  const visible = actual !== null && bruto >= min && bruto <= max;
  // El punto se desliza con resorte, igual que las cifras. Al medir el ancho (o al cambiarlo) salta a su sitio.
  const cx = useSharedValue(px(bruto));
  const cy = useSharedValue(py(neto));
  const anchoAntes = useRef(ancho);
  useEffect(() => {
    const x = px(bruto);
    const y = py(Math.min(yMax, Math.max(yMin, neto)));
    if (anchoAntes.current !== ancho) {
      cx.set(x);
      cy.set(y);
    } else {
      cx.set(withSpring(x, Movimiento.resorte));
      cy.set(withSpring(y, Movimiento.resorte));
    }
    anchoAntes.current = ancho;
    // px y py dependen del ancho medido y de la curva: cambian con ellos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bruto, neto, ancho, yMin, yMax]);
  const punto = useAnimatedProps(() => ({ cx: cx.value, cy: cy.value }));

  const conTope = tope >= min && tope < max;
  const netoTope = conTope ? netoConAuxilio(tope, fecha).neto : 0;
  const netoDespues = conTope ? netoConAuxilio(tope + 1, fecha).neto : 0;
  const auxilioTope = conTope ? netoConAuxilio(tope, fecha).auxilio : 0;
  const etiquetaY = { fontFamily: Fuente.media, fontSize: 11 };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Gráfico del neto según el bruto, de ${formatearCOP(min)} a ${formatearCOP(max)}. Sube con el bruto, pero al pasar de ${formatearCOP(tope)} cae de golpe porque se va el auxilio de transporte de ${formatearCOP(auxilioTope)}.`}
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      style={{ height: ALTO }}>
      {ancho > 0 ? (
        <Svg width={ancho} height={ALTO}>
          {/* Ejes: base y lado izquierdo, en línea suave para que manden la curva y el punto. */}
          <Line x1={MARGEN.izquierda} y1={ALTO - MARGEN.abajo} x2={ancho - MARGEN.derecha} y2={ALTO - MARGEN.abajo} stroke={tema.lineaSuave} strokeWidth={1.5} />
          <Line x1={MARGEN.izquierda} y1={MARGEN.arriba} x2={MARGEN.izquierda} y2={ALTO - MARGEN.abajo} stroke={tema.lineaSuave} strokeWidth={1.5} />
          <SvgText x={MARGEN.izquierda - 6} y={py(yMax) + 4} textAnchor="end" fill={tema.textoSuave} {...etiquetaY}>
            {millones(yMax)}
          </SvgText>
          <SvgText x={MARGEN.izquierda - 6} y={py(yMin) + 4} textAnchor="end" fill={tema.textoSuave} {...etiquetaY}>
            {millones(yMin)}
          </SvgText>
          <SvgText x={MARGEN.izquierda} y={ALTO - 6} textAnchor="start" fill={tema.textoSuave} {...etiquetaY}>
            {millones(min)}
          </SvgText>
          <SvgText x={ancho - MARGEN.derecha} y={ALTO - 6} textAnchor="end" fill={tema.textoSuave} {...etiquetaY}>
            {millones(max)}
          </SvgText>
          {conTope ? (
            <>
              <Line x1={px(tope)} y1={MARGEN.arriba} x2={px(tope)} y2={ALTO - MARGEN.abajo} stroke={tema.linea} strokeWidth={1.5} strokeDasharray="4 4" />
              <SvgText x={px(tope)} y={ALTO - 6} textAnchor="middle" fill={tema.texto} {...etiquetaY} fontFamily={Fuente.semi}>
                {millones(tope)}
              </SvgText>
            </>
          ) : null}
          <Polyline points={linea} fill="none" stroke={tema.linea} strokeWidth={2.5} strokeLinejoin="round" />
          {conTope ? (
            <>
              {/* El escalón resaltado: tramo grueso, punto hueco arriba (ya no te toca) y la caída en pesos. */}
              <Line x1={px(tope)} y1={py(netoTope)} x2={px(tope)} y2={py(netoDespues)} stroke={tema.linea} strokeWidth={5} strokeLinecap="round" />
              <Circle cx={px(tope)} cy={py(netoTope)} r={4.5} fill={tema.papel} stroke={tema.linea} strokeWidth={2} />
              <SvgText x={px(tope) - 8} y={py(netoTope) - 12} textAnchor="end" fill={tema.texto} fontFamily={Fuente.negrita} fontSize={12}>
                {`−${formatearCOP(auxilioTope)}`}
              </SvgText>
            </>
          ) : null}
          {visible ? <CirculoAnimado animatedProps={punto} r={7} fill={tema.maiz} stroke={tema.linea} strokeWidth={2.5} /> : null}
        </Svg>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  columna: { gap: Espacio.xl },
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Espacio.m },
  extremos: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -Espacio.s },
  desglose: { gap: Espacio.s, paddingTop: Espacio.m, borderTopWidth: 1.5 },
});
