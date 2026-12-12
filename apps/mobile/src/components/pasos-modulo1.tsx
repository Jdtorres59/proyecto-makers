import type { Paso } from '@makers/core';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Espacio, Forma, Fuente, Movimiento, useTema } from '@/constants/tema';
import { haptica } from '@/lib/haptica';

import { Boton } from './boton';
import { DocumentoZonas, letraDeZona, type EstadoRenglon } from './documento-zonas';
import { Entrada } from './entrada';
import { Icono } from './icono';
import { BurbujaLuca } from './luca';
import { Nota, textoCasi, useAnunciar } from './nota';
import { Texto } from './texto';

/** Pasos nuevos del Módulo 1 (issue #5). Los pinta `PasoVista` de pasos.tsx. */
type De<T extends Paso['tipo']> = { paso: Extract<Paso, { tipo: T }>; alListo(): void; responder?: (bien: boolean) => void };

/** Llama alListo una sola vez cuando `listo` pasa a true. */
function useListoCuando(listo: boolean, alListo: () => void) {
  useEffect(() => {
    if (!listo) return;
    haptica.logro();
    alListo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo]);
}

const aparece = FadeInDown.springify().damping(Movimiento.resorte.damping);

// ---------------------------------------------------------------------------------------------------------------
// Voltear

/** Tarjetas con un concepto al frente y su explicación atrás. Se sigue cuando todas se voltearon una vez. */
export function Voltear({ paso, alListo }: De<'voltear'>) {
  const [vistas, setVistas] = useState<string[]>([]);
  const todas = vistas.length === paso.tarjetas.length;
  useListoCuando(todas, alListo);
  useAnunciar(todas ? 'Las volteaste todas.' : null);
  return (
    <View style={estilos.columna}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="muestra" />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        <Texto tipo="pequeno" suave style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
          {todas ? 'Las volteaste todas.' : `Toca cada tarjeta para voltearla · ${vistas.length} de ${paso.tarjetas.length}`}
        </Texto>
        {paso.tarjetas.map((t) => (
          <TarjetaVolteable key={t.id} frente={t.frente} reverso={t.reverso} alVoltear={() => setVistas((v) => (v.includes(t.id) ? v : [...v, t.id]))} />
        ))}
      </Entrada>
    </View>
  );
}

/** Se encoge de lado, cambia de cara y vuelve a abrirse: el alto se ajusta solo a la cara que se ve. */
function TarjetaVolteable({ frente, reverso, alVoltear }: { frente: string; reverso: string; alVoltear(): void }) {
  const tema = useTema();
  const [atras, setAtras] = useState(false);
  const ancho = useSharedValue(1);
  const animado = useAnimatedStyle(() => ({ transform: [{ scaleX: ancho.value }] }));
  // Un toque mientras gira no cuenta: si no, la tarjeta se voltea dos veces y queda igual.
  const girando = useRef(false);
  const voltear = () => {
    if (girando.current) return;
    girando.current = true;
    haptica.toque();
    const terminar = () => {
      girando.current = false;
    };
    const cambiar = () => {
      setAtras((a) => !a);
      alVoltear();
      ancho.set(withTiming(1, { duration: Movimiento.rapido }, () => scheduleOnRN(terminar)));
    };
    ancho.set(withTiming(0, { duration: Movimiento.rapido }, () => scheduleOnRN(cambiar)));
  };
  return (
    <Pressable onPress={voltear} accessibilityRole="button" accessibilityLabel={atras ? `${frente}: ${reverso}` : frente} accessibilityHint={atras ? 'Toca para ver el frente' : 'Toca para voltearla'}>
      <Animated.View style={[estilos.volteable, { borderColor: tema.linea, backgroundColor: atras ? tema.superficie : tema.papel }, animado]}>
        {atras ? (
          <>
            <Texto tipo="pequeno" suave style={{ fontFamily: Fuente.negrita }}>
              {frente}
            </Texto>
            <Texto>{reverso}</Texto>
          </>
        ) : (
          <View style={estilos.filaEntre}>
            <Texto tipo="titulo3" style={{ flex: 1 }}>
              {frente}
            </Texto>
            <Icono nombre="flecha" tamano={20} color={tema.textoSuave} />
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Emparejar

/**
 * Un elemento de la primera columna a la vez; la persona elige su pareja en cada columna siguiente con botones (no
 * hay que arrastrar). Si falla, Luca dice "Uy, casi." con la pareja correcta y el elemento vuelve al final de la ronda.
 */
export function Emparejar({ paso, alListo, responder }: De<'emparejar'>) {
  const tema = useTema();
  const [cola, setCola] = useState(() => paso.columnas[0].elementos.map((e) => e.id));
  const [unidas, setUnidas] = useState<string[][]>([]);
  const [eleccion, setEleccion] = useState<string[]>([]);
  const [nota, setNota] = useState<{ texto: string; bien: boolean; n: number } | null>(null);
  const terminado = cola.length === 0;
  // Dos toques antes de que se pinte la respuesta no cuentan dos veces: se libera al cambiar la ronda.
  const procesando = useRef(false);
  useEffect(() => {
    procesando.current = false;
  }, [cola, eleccion]);
  useListoCuando(terminado, alListo);

  const textoDe = (columna: number, id: string) => paso.columnas[columna].elementos.find((e) => e.id === id)!.texto;
  const actual = cola[0];
  const pareja = actual ? paso.parejas.find((f) => f[0] === actual)! : null;
  const columna = eleccion.length + 1;
  // Lo que ya quedó unido no se vuelve a ofrecer. Dos elementos con el mismo texto ("Tu fondo de pensión" para las dos
  // pensiones) son la misma respuesta: se ofrece un solo botón y vale para cualquiera de las dos parejas.
  const ofrecidos = pareja
    ? paso.columnas[columna].elementos
        .filter((e) => !unidas.some((f) => f[columna] === e.id))
        .filter((e, i, libres) => libres.findIndex((x) => x.texto === e.texto) === i)
    : [];

  const elegir = (id: string) => {
    if (!pareja || procesando.current) return;
    procesando.current = true;
    const n = (nota?.n ?? 0) + 1;
    if (textoDe(columna, pareja[columna]) !== textoDe(columna, id)) {
      responder?.(false);
      haptica.firme();
      const correcta = pareja.map((p, i) => textoDe(i, p)).join(' → ');
      setNota({
        texto: textoCasi(`"${textoDe(0, actual)}" no va con "${textoDe(columna, id)}".`, `Va así: ${correcta}.`, cola.length > 1 ? 'Vuelve al final de la ronda.' : 'Inténtalo otra vez.'),
        bien: false,
        n,
      });
      setEleccion([]);
      setCola((c) => [...c.slice(1), c[0]]);
      return;
    }
    // Se guarda el id de la pareja: si eligió el gemelo con el mismo texto, cuenta como el suyo.
    const nueva = [...eleccion, pareja[columna]];
    if (nueva.length < paso.columnas.length - 1) {
      haptica.eleccion();
      setEleccion(nueva);
      return;
    }
    // La pareja completa es una respuesta; los pasos intermedios en una de tres columnas no.
    responder?.(true);
    haptica.eleccion();
    setNota({ texto: `Eso es: ${pareja.map((p, i) => textoDe(i, p)).join(' → ')}.`, bien: true, n });
    setUnidas((u) => [...u, pareja]);
    setEleccion([]);
    setCola((c) => c.slice(1));
  };

  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="piensa" />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        {actual ? (
          <>
            <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
              Pareja {unidas.length + 1} de {paso.parejas.length}
            </Texto>
            <View style={[estilos.actual, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
              <Texto tipo="pequeno" suave>
                {paso.columnas[0].titulo}
              </Texto>
              <Texto tipo="titulo3">{textoDe(0, actual)}</Texto>
              {eleccion.map((id, i) => (
                <View key={id} style={estilos.fila}>
                  <Icono nombre="check" tamano={16} color={tema.texto} />
                  <Texto tipo="cuerpoFuerte" style={{ flex: 1 }}>
                    {paso.columnas[i + 1].titulo}: {textoDe(i + 1, id)}
                  </Texto>
                </View>
              ))}
            </View>
            <Texto tipo="cuerpoFuerte">{paso.columnas[columna].titulo}</Texto>
            {ofrecidos.map((e) => (
              <Pressable
                key={`${actual}-${columna}-${e.id}`}
                onPress={() => elegir(e.id)}
                accessibilityRole="button"
                accessibilityLabel={`${paso.columnas[columna].titulo}: ${e.texto}`}
                style={({ pressed }) => [estilos.opcion, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel }]}>
                <Texto tipo="cuerpoFuerte" style={{ flex: 1 }}>
                  {e.texto}
                </Texto>
              </Pressable>
            ))}
          </>
        ) : null}
        {nota ? (
          <Animated.View key={nota.n} entering={aparece}>
            <Nota bien={nota.bien} texto={terminado ? `${nota.texto} Todo quedó unido.` : nota.texto} />
          </Animated.View>
        ) : null}
      </Entrada>
      {unidas.length ? (
        <View style={{ gap: Espacio.xs }} accessible accessibilityLabel={`Unidas: ${unidas.map((f) => f.map((p, i) => textoDe(i, p)).join(', ')).join('. ')}`}>
          {unidas.map((f) => (
            <View key={f.join()} style={[estilos.ficha, { backgroundColor: tema.verde }]}>
              <Icono nombre="check" tamano={14} color={tema.sobreVerde} />
              <Texto tipo="pequeno" color={tema.sobreVerde} style={{ flexShrink: 1 }}>
                {f.map((p, i) => textoDe(i, p)).join(' · ')}
              </Texto>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Tocar zona y Caza el error

export function TocarZona({ paso, alListo, responder }: De<'tocar_zona'>) {
  return paso.modo === 'ubicar' ? <Ubicar paso={paso} alListo={alListo} responder={responder} /> : <CazaElError paso={paso} alListo={alListo} responder={responder} />;
}

type PasoZona = Extract<Paso, { tipo: 'tocar_zona' }>;

/** "Toca dónde está…": una pregunta a la vez. La que falla vuelve al final de la ronda. */
function Ubicar({ paso, alListo, responder }: { paso: Extract<PasoZona, { modo: 'ubicar' }>; alListo(): void; responder?: (bien: boolean) => void }) {
  const [cola, setCola] = useState(() => paso.preguntas.map((q) => q.id));
  const [encontradas, setEncontradas] = useState<string[]>([]);
  const [respuesta, setRespuesta] = useState<{ zona: string; bien: boolean } | null>(null);
  const pregunta = paso.preguntas.find((q) => q.id === cola[0]);
  const terminado = cola.length === 0;
  useListoCuando(terminado, alListo);
  const zonas = paso.documento.zonas;
  useAnunciar(pregunta && !respuesta ? pregunta.pregunta : null);
  const zona = (id: string) => zonas.find((z) => z.id === id)!;
  const letra = (id: string) => letraDeZona(zonas.findIndex((z) => z.id === id));

  const tocar = (id: string) => {
    if (!pregunta || respuesta) return;
    const bien = id === pregunta.zona;
    responder?.(bien);
    if (bien) {
      haptica.eleccion();
      setEncontradas((e) => (e.includes(id) ? e : [...e, id]));
    } else haptica.firme();
    setRespuesta({ zona: id, bien });
    // La última, bien respondida: no hace falta "Siguiente".
    if (bien && cola.length === 1) setCola([]);
  };
  const siguiente = () => {
    if (!respuesta) return;
    haptica.toque();
    setCola((c) => (respuesta.bien ? c.slice(1) : [...c.slice(1), c[0]]));
    setRespuesta(null);
  };

  const nota = respuesta
    ? respuesta.bien
      ? `Eso es, la zona ${letra(respuesta.zona)}: ${zona(respuesta.zona).nombre}. ${zona(respuesta.zona).explicacion}`
      : textoCasi(
          `Esa es la zona ${letra(respuesta.zona)}, ${zona(respuesta.zona).nombre}.`,
          zona(respuesta.zona).explicacion,
          cola.length > 1 ? 'Busca en otra zona: esta pregunta vuelve al final de la ronda.' : 'Busca en otra zona.',
        )
    : null;
  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca key={pregunta?.id ?? 'fin'} texto={pregunta ? pregunta.pregunta : 'Ya sabes dónde está cada cosa.'} pose={pregunta ? 'piensa' : 'pulgar'} />
      </Entrada>
      {nota ? (
        <Animated.View key={`${respuesta?.zona}-${cola.join()}`} entering={aparece} style={{ gap: Espacio.s }}>
          <Nota bien={respuesta!.bien} texto={nota} bajar={false} />
          {!terminado ? <Boton titulo={respuesta!.bien ? 'Siguiente pregunta' : 'Seguir'} variante="secundario" onPress={siguiente} /> : null}
        </Animated.View>
      ) : null}
      <Entrada indice={1}>
        <DocumentoZonas
          documento={paso.documento}
          tocar="zonas"
          nombresVisibles={respuesta ? [...encontradas, respuesta.zona] : encontradas}
          estadoZona={(id) => (respuesta?.zona === id ? (respuesta.bien ? 'bien' : 'casi') : encontradas.includes(id) && terminado ? 'bien' : 'neutra')}
          alTocarZona={tocar}
          deshabilitado={!!respuesta || terminado}
        />
      </Entrada>
    </View>
  );
}

/** "Caza el error": cada renglón es un botón. Uno trae el error. */
function CazaElError({ paso, alListo, responder }: { paso: Extract<PasoZona, { modo: 'error' }>; alListo(): void; responder?: (bien: boolean) => void }) {
  const [revisados, setRevisados] = useState<string[]>([]);
  const [encontrado, setEncontrado] = useState(false);
  const [ultimo, setUltimo] = useState<string | null>(null);
  useListoCuando(encontrado, alListo);
  const renglon = (id: string) => paso.documento.zonas.flatMap((z) => z.renglones).find((r) => r.id === id)!;

  const tocar = (id: string) => {
    if (encontrado) return;
    setUltimo(id);
    // Volver a tocar un renglón ya revisado no cuenta como otro intento.
    if (!revisados.includes(id)) responder?.(id === paso.error.renglon);
    if (id === paso.error.renglon) return setEncontrado(true);
    haptica.firme();
    setRevisados((r) => (r.includes(id) ? r : [...r, id]));
  };
  const estado = (id: string): EstadoRenglon => (encontrado && id === paso.error.renglon ? 'error' : revisados.includes(id) ? 'revisado' : 'neutro');
  const nota = encontrado
    ? `¡Lo cazaste! ${paso.error.explicacion}`
    : ultimo
      ? textoCasi(`"${renglon(ultimo).etiqueta}" está bien.`, undefined, 'Busca en otro renglón.')
      : null;
  return (
    <View style={estilos.columnaJunta}>
      <Entrada indice={0}>
        <BurbujaLuca texto={paso.pregunta} pose="lee" />
      </Entrada>
      {nota ? (
        <Animated.View key={`${ultimo}-${encontrado}`} entering={aparece}>
          <Nota bien={encontrado} texto={nota} bajar={false} />
        </Animated.View>
      ) : (
        <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
          Toca el renglón que tiene el error.
        </Texto>
      )}
      <Entrada indice={1}>
        <DocumentoZonas documento={paso.documento} tocar="renglones" nombresVisibles={paso.documento.zonas.map((z) => z.id)} estadoRenglon={estado} alTocarRenglon={tocar} deshabilitado={encontrado} />
      </Entrada>
    </View>
  );
}

const estilos = StyleSheet.create({
  columna: { gap: Espacio.xl },
  columnaJunta: { gap: Espacio.m },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Espacio.s },
  filaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Espacio.m },
  volteable: { minHeight: 72, borderWidth: Forma.contorno, borderRadius: Forma.radio, paddingHorizontal: Espacio.l, paddingVertical: Espacio.m, gap: Espacio.xs, justifyContent: 'center' },
  actual: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, gap: Espacio.xs },
  opcion: { minHeight: 52, borderWidth: Forma.contorno, borderRadius: Forma.radio, paddingHorizontal: Espacio.l, paddingVertical: Espacio.m, flexDirection: 'row', alignItems: 'center' },
  ficha: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, paddingHorizontal: Espacio.s, paddingVertical: 6 },
});
