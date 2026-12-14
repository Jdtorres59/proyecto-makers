import {
  gotasDeLeccion,
  INSIGNIAS,
  medallaConReto,
  medicionDeLeccion,
  type Progreso,
  type RespuestaDePaso,
  type ResultadoDeLeccion,
  segundosEntre,
} from '@makers/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, Keyframe, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Boton } from '@/components/boton';
import { Celebracion } from '@/components/celebracion';
import { Entrada } from '@/components/entrada';
import { ContadorGotas, GotasCargando, GotasConError, GotasGanadas, HojaNueva } from '@/components/gotas';
import { Icono } from '@/components/icono';
import { Ilustracion } from '@/components/luca';
import { Pantalla } from '@/components/pantalla';
import { PasoVista } from '@/components/pasos';
import { Tajadas } from '@/components/tajadas';
import { Texto } from '@/components/texto';
import { acento, Espacio, Forma, Movimiento, useTema } from '@/constants/tema';
import type { NombreAsset } from '@/lib/assets';
import { moduloTerminado, nucleo, useLuca } from '@/lib/datos/contexto';
import { leccionDePrueba } from '@/lib/datos/pasos-de-prueba';
import { haptica } from '@/lib/haptica';

/** La medalla llega desde 0,6 (nada aparece de la nada) con un leve rebote: es el premio, pasa pocas veces. */
const MEDALLA = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: Easing.out(Easing.back(1.6)) },
})
  .delay(600)
  .duration(420);
/** En la web, Reanimated deja con position: absolute lo que entra con un Keyframe y la medalla tapa su título. */
const MEDALLA_SEGURA = Platform.OS === 'web' ? undefined : MEDALLA;

/**
 * Reproductor de cualquier lección: un paso por pantalla, tajadas de progreso y cierre con celebración.
 * Si la lección tiene escena, la ilustración queda fija detrás y el paso va en un panel de papel encima.
 * En la bienvenida (Módulo 0 sin terminar la bienvenida) no hay cerrar: hay "Saltar", que lleva a la
 * transición, y al terminar se sigue a la próxima lección.
 */
export default function LeccionPantalla() {
  const tema = useTema();
  const { width } = useWindowDimensions();
  const { modulo: idModulo, leccion: idLeccion } = useLocalSearchParams<{ modulo: string; leccion: string }>();
  const { modulos, terminarLeccion, ganarMedalla, progreso, gamificacion, bienvenidaLista, registrarEvento, perfil, actualizarPerfil } = useLuca();
  const modulo = modulos.find((m) => m.id === idModulo);
  const leccion = idModulo === 'prueba' && __DEV__ ? leccionDePrueba() : modulo?.lecciones.find((l) => l.id === idLeccion);
  const enBienvenida = !bienvenidaLista && modulo?.orden === 0;
  const posicion = modulo && leccion ? modulo.lecciones.indexOf(leccion) : -1;
  const proxima = modulo?.lecciones[posicion + 1];
  const [yaTerminada] = useState(() => !!leccion && progreso.leccionesTerminadas.includes(leccion.id));
  const [indice, setIndice] = useState(0);
  const [listo, setListo] = useState(false);
  const [accionCumplida, setAccionCumplida] = useState(false);
  const [terminada, setTerminada] = useState(false);
  const alListo = () => setListo(true);
  // 0: escena grande (idea y regla cuentan la historia); 1: escena chica, el ejercicio manda.
  const narrativo = (tipo?: string) => tipo === 'idea' || tipo === 'regla';
  const tipoActual = leccion?.pasos[indice]?.tipo;
  const compacta = useSharedValue(narrativo(tipoActual) ? 0 : 1);
  // Se fija al abrir: al ganarla, progreso cambia y la pantalla de cierre debe seguir viéndola como nueva.
  const [yaTeniaMedalla] = useState(() => !!modulo && progreso.medallas.includes(modulo.id));
  // El progreso al abrir: para saber si esta lección termina el módulo y si es la primera hoja.
  const [progresoAntes] = useState<Progreso>(() => progreso);
  /** Las respuestas de los pasos calificados, con su paso: de aquí salen las gotas (core) y la medición (#10). */
  const [respuestas, setRespuestas] = useState<RespuestaDePaso[]>([]);
  /** El cierre: esperando a la API, con el resultado, o con un error que se puede reintentar. */
  const [cierre, setCierre] = useState<'cargando' | 'error' | ResultadoDeLeccion>('cargando');
  const medallaPedida = useRef(false);
  /** "Tu neto" (lección 5): el bruto que quedó en el campo; se guarda en el perfil al seguir. */
  const brutoParaGuardar = useRef<number | null>(null);
  // El salario del perfil al abrir: el campo de "Tu neto" empieza con él (si no hay, con el ejemplo del paso).
  const [salarioAlAbrir] = useState(() => perfil?.salario ?? undefined);
  // Para `segundos` de leccion_terminada: desde que se abrió la lección.
  const [abiertaEn] = useState(() => Date.now());
  // El módulo de los eventos: en la lección de prueba de desarrollo no hay módulo, va "prueba".
  const idModuloEvento = modulo?.id ?? idModulo;

  // La medalla llega con la acción de la lección; en los módulos con reto (Módulo 1), al aprobar el reto (pantalla del reto).
  const completaLecciones = !!modulo && !!leccion && modulo.lecciones.every((l) => l.id === leccion.id || progresoAntes.leccionesTerminadas.includes(l.id));
  const ganaMedalla = !!modulo && !yaTeniaMedalla && accionCumplida;
  // Terminó las lecciones de un módulo con reto que aún no aprueba: el cierre lleva al reto.
  const tocaReto = !!modulo && medallaConReto(modulo) && completaLecciones && !yaTeniaMedalla;
  const progresoDespues: Progreso = {
    leccionesTerminadas: leccion ? [...progresoAntes.leccionesTerminadas, leccion.id] : progresoAntes.leccionesTerminadas,
    medallas: ganaMedalla && modulo ? [...progresoAntes.medallas, modulo.id] : progresoAntes.medallas,
  };
  // La hoja de Luca: solo módulos del núcleo, y solo la vez que el módulo queda terminado.
  const hojaNueva = !!modulo && modulo.orden > 0 && moduloTerminado(modulo, progresoDespues) && !moduloTerminado(modulo, progresoAntes);
  const primeraHoja = hojaNueva && nucleo(modulos).every((m) => !moduloTerminado(m, progresoAntes));

  /** Termina la lección en la API y después, si toca, pide la medalla: así las dos llamadas no compiten. Reintentar es seguro. */
  const enviarCierre = async () => {
    if (!modulo || !leccion) return;
    const resultado = await terminarLeccion(leccion.id, respuestas);
    if (ganaMedalla && !medallaPedida.current) {
      medallaPedida.current = true;
      await ganarMedalla(modulo.id);
    }
    setCierre(resultado ?? 'error');
  };

  useEffect(() => {
    if (!terminada || !leccion) return;
    // Medición (#10): cada vez que se termina, también al repasarla. Ver EventoDeUso en core.
    registrarEvento({
      name: 'leccion_terminada',
      properties: {
        modulo: idModuloEvento,
        leccion: leccion.id,
        ...medicionDeLeccion(leccion, respuestas),
        segundos: segundosEntre(abiertaEn, Date.now()),
        repetida: yaTerminada,
      },
    });
    // La primera vez que quedan terminadas todas sus lecciones (no depende de la medalla).
    if (modulo && !yaTerminada && completaLecciones) registrarEvento({ name: 'modulo_terminado', properties: { modulo: modulo.id } });
    if (modulo) {
      if (modulo.orden === 0 && !proxima && !yaTerminada) registrarEvento({ name: 'modulo0_terminado', properties: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminada]);

  // Las escenas son casi cuadradas: franja de 0,6 del ancho, y el panel solo tapa su borde de abajo.
  const anchoEscena = Math.min(width, 560);
  const altoEscena = Math.round(anchoEscena * 0.6);
  useEffect(() => {
    compacta.set(withTiming(narrativo(tipoActual) ? 0 : 1, { duration: 380, easing: Easing.inOut(Easing.cubic) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoActual]);
  // Chica, la escena queda en 0,42 y anclada arriba; el hueco sobre el panel se encoge con ella.
  const escenaViva = useAnimatedStyle(() => ({ transform: [{ scale: 1 - compacta.value * 0.58 }] }));
  const hueco = useAnimatedStyle(() => ({ height: Math.max(0, altoEscena * (1 - compacta.value * 0.58) * 0.88 - Espacio.l - Espacio.xl) }));

  if (!leccion) return null;
  const total = leccion.pasos.length;
  const ultimo = indice === total - 1;
  const medallaNueva = ganaMedalla;
  // Gotas en vivo: las de los pasos ya resueltos (el actual cuenta cuando deja seguir, así el contador nunca baja).
  // Las de la lección y el saldo de verdad los da la API al terminar.
  const resueltas = respuestas.filter((r) => r.paso < indice || (r.paso === indice && listo));
  const enVivo = yaTerminada ? 0 : gotasDeLeccion(leccion, resueltas).pasos;
  const contador = <ContadorGotas gotas={gamificacion.gotas + enVivo} />;

  const saltar = () => {
    haptica.toque();
    registrarEvento({ name: 'modulo0_saltado', properties: { leccion: leccion.id } });
    router.replace('/transicion');
  };
  const irAProxima = () =>
    router.replace(proxima && modulo ? { pathname: '/leccion/[modulo]/[leccion]', params: { modulo: modulo.id, leccion: proxima.id } } : '/transicion');

  const seguir = () => {
    haptica.firme();
    // "Tu neto": guarda el bruto como el salario del perfil (mi_bruto). El neto se calcula con core al leerlo.
    const actual = leccion.pasos[indice];
    if (actual?.tipo === 'simular' && actual.calculo === 'neto' && actual.guardaEnPerfil) {
      const bruto = brutoParaGuardar.current;
      if (bruto !== null && bruto !== perfil?.salario) actualizarPerfil({ salario: bruto });
    }
    if (ultimo) {
      setTerminada(true);
      enviarCierre();
      return;
    }
    setIndice(indice + 1);
    setListo(false);
  };

  const cerrar = (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Cerrar la lección"
      hitSlop={4}
      style={({ pressed }) => [estilos.cerrar, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel }]}>
      <Icono nombre="cerrar" tamano={20} />
    </Pressable>
  );

  const botonSaltar = (
    <Pressable
      onPress={saltar}
      accessibilityRole="button"
      accessibilityLabel="Saltar lo básico e ir a tus números"
      hitSlop={4}
      style={({ pressed }) => [estilos.saltar, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel }]}>
      <Texto tipo="cuerpoFuerte">Saltar</Texto>
    </Pressable>
  );

  if (terminada) {
    const pie = enBienvenida ? (
      <>
        <Boton titulo={proxima ? 'Siguiente lección' : 'Seguir'} onPress={irAProxima} />
        {proxima ? <Boton titulo="Saltar el resto" variante="texto" onPress={saltar} /> : null}
      </>
    ) : tocaReto ? (
      <>
        <Boton titulo="Ir al reto final" onPress={() => router.replace({ pathname: '/reto/[modulo]', params: { modulo: modulo!.id } })} />
        <Boton titulo="Volver al módulo" variante="texto" onPress={() => router.back()} />
      </>
    ) : (
      <Boton titulo={modulo ? 'Volver al módulo' : 'Volver'} onPress={() => router.back()} />
    );
    return (
      <Pantalla pie={pie}>
        <Entrada indice={0} style={{ marginTop: Espacio.l }}>
          <Celebracion tamano={120} />
        </Entrada>
        <Entrada indice={1} style={{ gap: Espacio.s }}>
          <Texto tipo="titulo" style={[{ textAlign: 'center' }, acento]}>
            {modulo ? `Lección ${posicion + 1} de ${modulo.lecciones.length}, lista` : 'Lección terminada'}
          </Texto>
          <Texto suave style={{ textAlign: 'center' }}>
            {leccion.titulo}
          </Texto>
        </Entrada>
        {modulo ? (
          <Entrada indice={2}>
            {cierre === 'cargando' ? (
              <GotasCargando />
            ) : cierre === 'error' ? (
              <GotasConError alReintentar={() => (setCierre('cargando'), enviarCierre())} />
            ) : (
              <GotasGanadas ganadas={cierre.ganadas} primeraVez={cierre.primeraVez} racha={cierre.estado.racha} />
            )}
          </Entrada>
        ) : null}
        {hojaNueva ? (
          <Entrada indice={3}>
            <HojaNueva primera={primeraHoja} />
          </Entrada>
        ) : null}
        {medallaNueva ? (
          <Entrada indice={4} style={{ alignItems: 'center', gap: Espacio.s }}>
            <Animated.View entering={MEDALLA_SEGURA}>
              <Ilustracion nombre={`medallas/${modulo!.medalla}` as NombreAsset} ancho={128} />
            </Animated.View>
            <Texto tipo="titulo2" style={[{ textAlign: 'center' }, acento]}>
              {INSIGNIAS[modulo!.id] ?? `Ganaste la medalla de ${modulo!.titulo.toLowerCase()}`}
            </Texto>
          </Entrada>
        ) : modulo ? (
          <Entrada indice={3}>
            <CaminoLecciones
              lecciones={modulo.lecciones}
              terminadas={[...progreso.leccionesTerminadas, leccion.id]}
              actual={leccion.id}
              medalla={modulo.medalla}
              titulo={modulo.titulo}
              ganada={yaTeniaMedalla}
              conReto={medallaConReto(modulo)}
            />
          </Entrada>
        ) : null}
      </Pantalla>
    );
  }

  const encabezado = (
    <Texto tipo="pequeno" suave>
      {enBienvenida && modulo ? `Lección ${posicion + 1} de ${modulo.lecciones.length} · ` : modulo ? `${modulo.titulo} · ` : ''}
      {leccion.titulo}
    </Texto>
  );
  /* La clave reinicia el paso: entradas, voz de Luca y estado. */
  const paso = (
    <PasoVista
      key={indice}
      paso={leccion.pasos[indice]}
      alListo={alListo}
      alCumplirAccion={() => setAccionCumplida(true)}
      conEscena={!!leccion.escena}
      alResponder={(r) => setRespuestas((rs) => [...rs, { paso: indice, ...r }])}
      salarioInicial={salarioAlAbrir}
      alBruto={(b) => (brutoParaGuardar.current = b)}
      alPredecir={(predicho) => {
        const actual = leccion.pasos[indice];
        if (actual?.tipo !== 'estimar' || !actual.prediccion) return;
        registrarEvento({ name: 'prediccion_neto', properties: { modulo: idModuloEvento, leccion: leccion.id, predicho, real: actual.respuesta } });
      }}
    />
  );

  return (
    <Pantalla
      claveScroll={indice}
      cabecera={
        enBienvenida ? (
          <>
            <Tajadas total={total} actual={indice + 1} etiqueta={`Paso ${indice + 1} de ${total}`} />
            {contador}
            {botonSaltar}
          </>
        ) : (
          <>
            {cerrar}
            <Tajadas total={total} actual={indice + 1} etiqueta={`Paso ${indice + 1} de ${total}`} />
            {contador}
          </>
        )
      }
      fondo={
        leccion.escena ? (
          <Animated.View entering={FadeIn.duration(Movimiento.medio)} style={[{ transformOrigin: 'top' }, escenaViva]}>
            <Ilustracion nombre={leccion.escena as NombreAsset} ancho={anchoEscena} alto={altoEscena} />
          </Animated.View>
        ) : undefined
      }
      pie={<Boton titulo={ultimo ? 'Terminar' : 'Seguir'} disabled={!listo} onPress={seguir} />}>
      {leccion.escena ? (
        <>
          <Animated.View style={hueco} />
          {/* El texto nunca va sobre la ilustración: siempre en papel. */}
          <View style={{ paddingBottom: Forma.sombra }}>
            <View style={[estilos.sombra, { backgroundColor: tema.linea }]} />
            <View style={[estilos.panel, { backgroundColor: tema.fondo, borderColor: tema.linea }]}>
              {encabezado}
              {paso}
            </View>
          </View>
        </>
      ) : (
        <>
          {encabezado}
          {paso}
        </>
      )}
    </Pantalla>
  );
}

/** Las lecciones del módulo como un camino: las hechas en verde, la recién terminada salta, las que faltan punteadas. */
function CaminoLecciones({
  lecciones,
  terminadas,
  actual,
  medalla,
  titulo,
  ganada,
  conReto,
}: {
  lecciones: { id: string; titulo: string }[];
  terminadas: string[];
  actual: string;
  medalla: string;
  titulo: string;
  /** Ya la tiene (repasa una lección): la medalla va encendida. */
  ganada: boolean;
  /** La medalla se gana con el reto final, no con la última lección. */
  conReto: boolean;
}) {
  const tema = useTema();
  return (
    <View accessible accessibilityLabel={`Llevas ${lecciones.filter((l) => terminadas.includes(l.id)).length} de ${lecciones.length} lecciones`}>
      {lecciones.map((l, i) => {
        const hecha = terminadas.includes(l.id);
        const esta = l.id === actual;
        return (
          <View key={l.id} style={estilos.paradaCamino}>
            {i < lecciones.length - 1 ? <View style={[estilos.tramo, { backgroundColor: hecha ? tema.verde : tema.lineaSuave }]} /> : null}
            <Animated.View
              entering={esta ? MEDALLA : undefined}
              style={[estilos.parada, { borderColor: tema.linea, borderStyle: hecha ? 'solid' : 'dashed', backgroundColor: esta ? tema.maiz : hecha ? tema.verde : tema.papel }]}>
              {hecha ? <Icono nombre="check" tamano={16} color={esta ? tema.sobreMaiz : tema.sobreVerde} /> : <Texto tipo="pequeno" suave esCifra>{i + 1}</Texto>}
            </Animated.View>
            <Texto tipo={esta ? 'cuerpoFuerte' : 'cuerpo'} suave={!hecha} style={{ flex: 1 }}>
              {l.titulo}
            </Texto>
          </View>
        );
      })}
      {/* La meta del camino: la medalla, apagada hasta ganarla. */}
      <View style={[estilos.paradaCamino, { marginTop: Espacio.xs }]}>
        <View style={{ width: 30, alignItems: 'center', opacity: ganada ? 1 : 0.45 }}>
          <Ilustracion nombre={`medallas/${medalla}` as NombreAsset} ancho={40} />
        </View>
        <Texto tipo="pequeno" suave style={{ flex: 1 }}>
          {ganada ? `Ya tienes la medalla de ${titulo.toLowerCase()}` : conReto ? `Después de las lecciones, el reto final y la medalla de ${titulo.toLowerCase()}` : `Al final, la medalla de ${titulo.toLowerCase()}`}
        </Texto>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  paradaCamino: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m, minHeight: 44 },
  parada: { width: 30, height: 30, borderRadius: 15, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  tramo: { position: 'absolute', left: 14, top: 30 + 7, width: 3, height: 44 - 30 },
  cerrar: { width: 44, height: 44, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  saltar: { minHeight: 44, paddingHorizontal: Espacio.m, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  panel: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, gap: Espacio.l },
  sombra: { position: 'absolute', left: 0, right: 0, top: Forma.sombra, bottom: 0, borderRadius: Forma.radio },
});
