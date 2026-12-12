import { calificarReto, ordenDeOtraRonda, type ResultadoDeReto } from '@makers/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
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
import { useLuca } from '@/lib/datos/contexto';
import { haptica } from '@/lib/haptica';

type Fase = 'intro' | 'preguntas' | 'enviando' | 'error' | 'otra';

/**
 * El reto final de un módulo (issue #9): sus preguntas una por pantalla, cada una se responde una vez. Al terminar la
 * ronda la manda a la API, que la califica con el contenido. Si aprueba, va al cierre del módulo; si no, ofrece otra
 * ronda con las mismas preguntas en otro orden, las falladas primero, sin perder gotas. Cada ronda manda `reto_terminado`.
 */
export default function RetoPantalla() {
  const tema = useTema();
  const { modulo: idModulo } = useLocalSearchParams<{ modulo: string }>();
  const { modulos, progreso, gamificacion, aprobarReto, retoTerminado } = useLuca();
  const modulo = modulos.find((m) => m.id === idModulo);
  const reto = modulo?.reto;
  const [fase, setFase] = useState<Fase>('intro');
  const [orden, setOrden] = useState<string[]>(() => reto?.preguntas.map((q) => q.id) ?? []);
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  /** La ronda en esta pantalla (1 la primera); la de verdad la cuenta la API. */
  const [rondaLocal, setRondaLocal] = useState(1);
  const [resultado, setResultado] = useState<ResultadoDeReto | null>(null);
  // La medalla al abrir: si ya la tenía, el cierre no la celebra como nueva.
  const [yaTeniaMedalla] = useState(() => !!modulo && progreso.medallas.includes(modulo.id));
  const eventoDeRonda = useRef(0);

  if (!modulo || !reto) return null;
  const preguntas = orden.map((id) => reto.preguntas.find((q) => q.id === id)!);
  const actual = preguntas[indice];
  const respondida = actual ? respuestas[actual.id] !== undefined : false;
  const ultima = indice === preguntas.length - 1;
  const cuerpo = { respuestas: reto.preguntas.map((q) => ({ pregunta: q.id, respuesta: respuestas[q.id] ?? '' })) };

  const enviar = async () => {
    setFase('enviando');
    const r = await aprobarReto(modulo.id, cuerpo);
    // Medición (#10): una vez por ronda, apruebe o no. Con la API caída se mide con la cuenta local de la ronda.
    if (eventoDeRonda.current !== rondaLocal) {
      eventoDeRonda.current = rondaLocal;
      const nota = r ?? calificarReto(reto, cuerpo);
      if (nota) retoTerminado(modulo.id, { aciertos: nota.aciertos, de: nota.de, ronda: r?.ronda ?? rondaLocal });
    }
    if (!r) return setFase('error');
    setResultado(r);
    if (r.aprobado) {
      haptica.logro();
      router.replace({
        pathname: '/cierre/[modulo]',
        params: { modulo: modulo.id, gotas: String(r.gotasDelModulo), ganadas: String(r.ganadas.total), aciertos: String(r.aciertos), de: String(r.de), nueva: yaTeniaMedalla ? '0' : '1' },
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
    setOrden(ordenDeOtraRonda(orden, resultado?.falladas ?? []));
    setRespuestas({});
    setIndice(0);
    setResultado(null);
    setRondaLocal((n) => n + 1);
    setFase('preguntas');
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

  if (fase === 'intro') {
    return (
      <Pantalla cabecera={cerrar} pie={<Boton titulo="Empezar el reto" onPress={() => (haptica.firme(), setFase('preguntas'))} />}>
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
            texto={`Son ${reto.preguntas.length} preguntas mezcladas, unos ${reto.minutos} minutos. Apruebas con ${reto.aprobarCon}. Cada una se responde una vez y equivocarte no te quita gotas.`}
            pose="explica"
          />
        </Entrada>
      </Pantalla>
    );
  }

  if (fase === 'otra' && resultado) {
    return (
      <Pantalla cabecera={cerrar} pie={<Boton titulo="Otra ronda" onPress={otraRonda} />}>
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
      <View style={estilos.enviando} accessibilityLiveRegion="polite">
        <ActivityIndicator color={tema.textoSuave} />
        <Texto suave>Revisando tus respuestas…</Texto>
      </View>
    ) : fase === 'error' ? (
      <View style={{ gap: Espacio.s }}>
        <Texto accessibilityLiveRegion="polite">No pude mandar tu reto. Revisa tu conexión y vuelve a intentarlo: no se suma dos veces.</Texto>
        <Boton titulo="Reintentar" onPress={() => void enviar()} />
      </View>
    ) : (
      <Boton titulo={ultima ? 'Ver mi resultado' : 'Siguiente'} disabled={!respondida} onPress={seguir} />
    );

  return (
    <Pantalla
      claveScroll={`${rondaLocal}-${indice}`}
      cabecera={
        <>
          {cerrar}
          <Tajadas total={preguntas.length} actual={indice + 1} etiqueta={`Pregunta ${indice + 1} de ${preguntas.length}`} />
          <ContadorGotas gotas={gamificacion.gotas} />
        </>
      }
      pie={pie}>
      <Texto tipo="pequeno" suave>
        {reto.titulo} · {rondaLocal > 1 ? `Ronda ${rondaLocal} · ` : ''}Pregunta {indice + 1} de {preguntas.length}
      </Texto>
      {actual ? (
        <PreguntaReto
          key={`${rondaLocal}-${actual.id}`}
          pregunta={actual}
          respuesta={respuestas[actual.id] ?? null}
          alResponder={(id) => setRespuestas((r) => (r[actual.id] !== undefined ? r : { ...r, [actual.id]: id }))}
        />
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cerrar: { width: 44, height: 44, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  enviando: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Espacio.s, minHeight: 56 },
});
