import { calificarReto, type Modulo, ordenDeOtraRonda, type ResultadoDeReto } from '@makers/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Boton } from '@/components/boton';
import { Entrada } from '@/components/entrada';
import { ContadorGotas } from '@/components/gotas';
import { Icono } from '@/components/icono';
import { BurbujaLuca, Luca } from '@/components/luca';
import { Pantalla } from '@/components/pantalla';
import { PreguntaReto } from '@/components/pregunta-reto';
import { Tajadas } from '@/components/tajadas';
import { Tarjeta } from '@/components/tarjeta';
import { Texto } from '@/components/texto';
import { acento, Espacio, Forma, useTema } from '@/constants/tema';
import { type FallaDeReto, useLuca } from '@/lib/datos/contexto';
import { haptica } from '@/lib/haptica';

type Fase = 'intro' | 'empezando' | 'preguntas' | 'enviando' | 'error' | 'otra';

/**
 * El reto final de un módulo (issue #9): sus preguntas una por pantalla, cada una se responde una vez. "Empezar el
 * reto" y "Otra ronda" abren la ronda en la API (desde ahí cuenta, aunque la persona salga a la mitad). Al terminar la
 * ronda la manda a la API, que la califica con el contenido. Si aprueba, va al cierre del módulo; si no, ofrece otra
 * ronda con las mismas preguntas en otro orden, las falladas primero, sin perder gotas. Cada ronda manda `reto_terminado`.
 */
export default function RetoPantalla() {
  const tema = useTema();
  const { modulo: idModulo } = useLocalSearchParams<{ modulo: string }>();
  const { modulos, progreso, gamificacion, empezarReto, aprobarReto, retoTerminado } = useLuca();
  const modulo = modulos.find((m) => m.id === idModulo);
  const reto = modulo?.reto;
  const [fase, setFase] = useState<Fase>('intro');
  const [orden, setOrden] = useState<string[]>(() => reto?.preguntas.map((q) => q.id) ?? []);
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  /** La ronda que abrió la API (1 la primera que existe). 0 antes de empezar. */
  const [ronda, setRonda] = useState(0);
  const [resultado, setResultado] = useState<ResultadoDeReto | null>(null);
  /** Por qué falló la última llamada, y cuál fue: sin ronda abierta hay que volver a empezar, no reintentar el envío. */
  const [falla, setFalla] = useState<{ falla: FallaDeReto; al: 'empezar' | 'enviar' } | null>(null);
  // La medalla al abrir: si ya la tenía, el cierre no la celebra como nueva.
  const [yaTeniaMedalla] = useState(() => !!modulo && progreso.medallas.includes(modulo.id));
  const eventoDeRonda = useRef(0);
  // Si la persona ya salió de esta pantalla cuando responde la API, no se la lleva al cierre.
  const enfocada = useIsFocused();
  const sigueAqui = useRef(true);
  useEffect(() => {
    sigueAqui.current = enfocada;
  }, [enfocada]);
  useEffect(() => () => void (sigueAqui.current = false), []);

  if (!modulo || !reto) return null;
  const preguntas = orden.map((id) => reto.preguntas.find((q) => q.id === id)!);
  const actual = preguntas[indice];
  const respondida = actual ? respuestas[actual.id] !== undefined : false;
  const ultima = indice === preguntas.length - 1;
  const cuerpo = { respuestas: reto.preguntas.map((q) => ({ pregunta: q.id, respuesta: respuestas[q.id] ?? '' })) };

  const empezar = async (nuevoOrden: string[]) => {
    setFase('empezando');
    setFalla(null);
    const r = await empezarReto(modulo.id);
    if (!r.ok) return (setFalla({ falla: r, al: 'empezar' }), setFase('error'));
    setOrden(nuevoOrden);
    setRespuestas({});
    setIndice(0);
    setResultado(null);
    setRonda(r.ronda);
    setFase('preguntas');
  };

  const enviar = async () => {
    setFase('enviando');
    setFalla(null);
    const r = await aprobarReto(modulo.id, cuerpo);
    // Medición (#10): una vez por ronda, apruebe o no. Sin conexión se mide con la cuenta local de la ronda.
    const nota = r.ok ? r.resultado : r.tipo === 'red' ? calificarReto(reto, cuerpo) : null;
    if (nota && eventoDeRonda.current !== ronda) {
      eventoDeRonda.current = ronda;
      retoTerminado(modulo.id, { aciertos: nota.aciertos, de: nota.de, ronda });
    }
    if (!r.ok) return (setFalla({ falla: r, al: 'enviar' }), setFase('error'));
    setResultado(r.resultado);
    if (r.resultado.aprobado) {
      haptica.logro();
      if (!sigueAqui.current) return;
      router.replace({
        pathname: '/cierre/[modulo]',
        params: {
          modulo: modulo.id,
          gotas: String(r.resultado.gotasDelModulo),
          ganadas: String(r.resultado.ganadas.total),
          aciertos: String(r.resultado.aciertos),
          de: String(r.resultado.de),
          nueva: yaTeniaMedalla ? '0' : '1',
        },
      });
    } else setFase('otra');
  };

  const seguir = () => {
    haptica.firme();
    if (ultima) return void enviar();
    setIndice(indice + 1);
  };

  const otraRonda = () => {
    haptica.toque();
    void empezar(ordenDeOtraRonda(orden, resultado?.falladas ?? []));
  };

  const cerrar = (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Cerrar el reto"
      hitSlop={4}
      style={({ pressed }) => [estilos.cerrar, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel }]}>
      <Icono nombre="cerrar" tamano={20} />
    </Pressable>
  );

  // Las fallas al empezar se ven en la intro (o en "Uy, casi."), con su salida.
  const reintentar = () => {
    if (!falla) return;
    haptica.toque();
    // Sin conexión al enviar se reintenta lo mismo; en cualquier otro caso se abre una ronda nueva.
    if (falla.al === 'enviar' && falla.falla.tipo === 'red') return void enviar();
    void empezar(resultado ? ordenDeOtraRonda(orden, resultado.falladas) : orden);
  };
  const avisoDeFalla = falla ? <AvisoDeFalla falla={falla.falla} al={falla.al} modulo={modulo} alReintentar={reintentar} /> : null;
  const abriendo = fase === 'empezando' || (fase === 'error' && falla?.al === 'empezar');

  if (!resultado && (fase === 'intro' || abriendo)) {
    return (
      <Pantalla cabecera={cerrar} pie={fase === 'empezando' ? <Cargando texto="Preparando tu reto…" /> : (avisoDeFalla ?? <Boton titulo="Empezar el reto" onPress={() => (haptica.firme(), void empezar(orden))} />)}>
        <Entrada indice={0} style={{ alignItems: 'center', marginTop: Espacio.l }}>
          <Luca pose="celebra" tamano={140} />
        </Entrada>
        <Entrada indice={1} style={{ gap: Espacio.s }}>
          <Texto tipo="pequeno" suave style={{ textAlign: 'center' }}>
            Reto final · {modulo.titulo}
          </Texto>
          <Texto tipo="titulo" style={[{ textAlign: 'center' }, acento]}>
            {reto.titulo}
          </Texto>
        </Entrada>
        <Entrada indice={2}>
          <BurbujaLuca
            texto={`Son ${reto.preguntas.length} preguntas mezcladas, unos ${reto.minutos} minutos. Apruebas con ${reto.aprobarCon}. Cada una se responde una vez y equivocarte no te quita gotas. La ronda cuenta desde que empiezas, aunque salgas a la mitad.`}
            pose="explica"
          />
        </Entrada>
      </Pantalla>
    );
  }

  if (resultado && (fase === 'otra' || abriendo)) {
    return (
      <Pantalla cabecera={cerrar} pie={fase === 'empezando' ? <Cargando texto="Preparando otra ronda…" /> : (avisoDeFalla ?? <Boton titulo="Otra ronda" onPress={otraRonda} />)}>
        <Entrada indice={0} style={{ alignItems: 'center', marginTop: Espacio.l }}>
          <Luca pose="atento" tamano={120} />
        </Entrada>
        <Entrada indice={1} style={{ gap: Espacio.s }}>
          <Texto tipo="titulo" style={[{ textAlign: 'center' }, acento]}>
            Uy, casi.
          </Texto>
          <Texto style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
            Sacaste {resultado.aciertos} de {resultado.de}. Para aprobar necesitas {reto.aprobarCon}.
          </Texto>
        </Entrada>
        <Entrada indice={2}>
          <Tarjeta variante="superficie" style={{ gap: Espacio.s }}>
            <Texto>Vamos otra vez con las mismas preguntas, en otro orden y primero las que se te escaparon.</Texto>
            <Texto>Tus gotas siguen ahí: equivocarte no cuesta nada.</Texto>
          </Tarjeta>
        </Entrada>
      </Pantalla>
    );
  }

  const pie =
    fase === 'enviando' ? (
      <Cargando texto="Revisando tus respuestas…" />
    ) : fase === 'error' ? (
      avisoDeFalla
    ) : (
      <Boton titulo={ultima ? 'Ver mi resultado' : 'Siguiente'} disabled={!respondida} onPress={seguir} />
    );

  return (
    <Pantalla
      claveScroll={`${ronda}-${indice}`}
      cabecera={
        <>
          {cerrar}
          <Tajadas total={preguntas.length} actual={indice + 1} etiqueta={`Pregunta ${indice + 1} de ${preguntas.length}`} />
          <ContadorGotas gotas={gamificacion.gotas} />
        </>
      }
      pie={pie}>
      <Texto tipo="pequeno" suave>
        {reto.titulo} · {ronda > 1 ? `Ronda ${ronda} · ` : ''}Pregunta {indice + 1} de {preguntas.length}
      </Texto>
      {actual ? (
        <PreguntaReto
          key={`${ronda}-${actual.id}`}
          pregunta={actual}
          respuesta={respuestas[actual.id] ?? null}
          alResponder={(id) => setRespuestas((r) => (r[actual.id] !== undefined ? r : { ...r, [actual.id]: id }))}
        />
      ) : null}
    </Pantalla>
  );
}

function Cargando({ texto }: { texto: string }) {
  const tema = useTema();
  return (
    <View style={estilos.enviando} accessibilityLiveRegion="polite">
      <ActivityIndicator color={tema.textoSuave} />
      <Texto suave>{texto}</Texto>
    </View>
  );
}

/**
 * Qué pasó y qué hacer, según la falla: si faltan lecciones, cuál y un enlace a ella; si la ronda ya no está abierta o
 * las respuestas no calzan, empezar otra; sin conexión, reintentar lo mismo (no se suma dos veces).
 */
function AvisoDeFalla({ falla, al, modulo, alReintentar }: { falla: FallaDeReto; al: 'empezar' | 'enviar'; modulo: Modulo; alReintentar(): void }) {
  if (falla.tipo === 'lecciones') {
    const leccion = modulo.lecciones.find((l) => l.id === falla.faltan[0]);
    const n = leccion ? modulo.lecciones.indexOf(leccion) + 1 : null;
    return (
      <View style={{ gap: Espacio.s }}>
        <Texto accessibilityLiveRegion="polite">
          {leccion ? `Te falta terminar la lección ${n}: ${leccion.titulo}. El reto se abre cuando termines todas.` : 'Te faltan lecciones del módulo. El reto se abre cuando termines todas.'}
        </Texto>
        {leccion ? (
          <Boton
            titulo={`Ir a la lección ${n}`}
            onPress={() => (haptica.toque(), router.replace({ pathname: '/leccion/[modulo]/[leccion]', params: { modulo: modulo.id, leccion: leccion.id } }))}
          />
        ) : null}
      </View>
    );
  }
  const texto =
    falla.tipo === 'red'
      ? al === 'empezar'
        ? 'No pude abrir tu reto. Revisa tu conexión y vuelve a intentarlo.'
        : 'No pude mandar tu reto. Revisa tu conexión y vuelve a intentarlo: no se suma dos veces.'
      : falla.tipo === 'ronda'
        ? 'Esta ronda ya no está abierta (quizá empezaste otra en otro lado). Empieza una nueva.'
        : 'Algo no cuadró con tus respuestas. Empieza una ronda nueva.';
  return (
    <View style={{ gap: Espacio.s }}>
      <Texto accessibilityLiveRegion="polite">{texto}</Texto>
      <Boton titulo={falla.tipo === 'red' ? 'Reintentar' : 'Empezar otra ronda'} onPress={alReintentar} />
    </View>
  );
}

const estilos = StyleSheet.create({
  cerrar: { width: 44, height: 44, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  enviando: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Espacio.s, minHeight: 56 },
});
