import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, Keyframe } from 'react-native-reanimated';

import { Boton } from '@/components/boton';
import { Celebracion } from '@/components/celebracion';
import { Entrada } from '@/components/entrada';
import { Icono } from '@/components/icono';
import { Ilustracion } from '@/components/luca';
import { Pantalla } from '@/components/pantalla';
import { PasoVista, TarjetaRegla } from '@/components/pasos';
import { Tajadas } from '@/components/tajadas';
import { Texto } from '@/components/texto';
import { Espacio, Forma, Movimiento, useTema } from '@/constants/tema';
import type { NombreAsset } from '@/lib/assets';
import { useLuca } from '@/lib/datos/contexto';
import { leccionDePrueba } from '@/lib/datos/pasos-de-prueba';
import { haptica } from '@/lib/haptica';

/** La medalla llega desde 0,6 (nada aparece de la nada) con un leve rebote: es el premio, pasa pocas veces. */
const MEDALLA = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: Easing.out(Easing.back(1.6)) },
})
  .delay(600)
  .duration(420);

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
  const { modulos, terminarLeccion, ganarMedalla, progreso, bienvenidaLista, registrarEvento } = useLuca();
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
  // Se fija al abrir: al ganarla, progreso cambia y la pantalla de cierre debe seguir viéndola como nueva.
  const [yaTeniaMedalla] = useState(() => !!modulo && progreso.medallas.includes(modulo.id));

  useEffect(() => {
    if (!terminada || !leccion) return;
    if (modulo) {
      terminarLeccion(leccion.id);
      if (accionCumplida) ganarMedalla(modulo.id);
      if (modulo.orden === 0 && !proxima && !yaTerminada) registrarEvento({ name: 'modulo0_terminado', properties: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminada]);

  if (!leccion) return null;
  const total = leccion.pasos.length;
  const ultimo = indice === total - 1;
  const regla = leccion.pasos.find((p) => p.tipo === 'regla');
  const medallaNueva = accionCumplida && !yaTeniaMedalla && !!modulo;

  const saltar = () => {
    haptica.toque();
    registrarEvento({ name: 'modulo0_saltado', properties: { leccion: leccion.id } });
    router.replace('/transicion');
  };
  const irAProxima = () =>
    router.replace(proxima && modulo ? { pathname: '/leccion/[modulo]/[leccion]', params: { modulo: modulo.id, leccion: proxima.id } } : '/transicion');

  const seguir = () => {
    haptica.firme();
    if (ultimo) return setTerminada(true);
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
    ) : (
      <Boton titulo={modulo ? 'Volver al módulo' : 'Volver'} onPress={() => router.back()} />
    );
    return (
      <Pantalla pie={pie}>
        <Entrada indice={0} style={{ marginTop: Espacio.l }}>
          <Celebracion tamano={140} />
        </Entrada>
        <Entrada indice={1} style={{ gap: Espacio.s }}>
          <Texto tipo="titulo" style={{ textAlign: 'center' }}>
            Lección terminada
          </Texto>
          <Texto suave style={{ textAlign: 'center' }}>
            {leccion.titulo}
          </Texto>
        </Entrada>
        {medallaNueva ? (
          <Entrada indice={2} style={{ alignItems: 'center', gap: Espacio.s }}>
            <Animated.View entering={MEDALLA}>
              <Ilustracion nombre={`medallas/${modulo!.medalla}` as NombreAsset} ancho={128} />
            </Animated.View>
            <Texto tipo="titulo3" style={{ textAlign: 'center' }}>
              Ganaste la medalla de {modulo!.titulo.toLowerCase()}
            </Texto>
          </Entrada>
        ) : regla && regla.tipo === 'regla' ? (
          <Entrada indice={2}>
            <TarjetaRegla texto={regla.texto} />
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
  const paso = <PasoVista key={indice} paso={leccion.pasos[indice]} alListo={alListo} alCumplirAccion={() => setAccionCumplida(true)} />;
  // La escena es una franja de 0,42 del ancho; el panel arranca a sus cuatro quintos y deja el resto al paso.
  const anchoEscena = Math.min(width, 560);
  const altoEscena = Math.round(anchoEscena * 0.42);

  return (
    <Pantalla
      cabecera={
        enBienvenida ? (
          <>
            <Tajadas total={total} actual={indice + 1} etiqueta={`Paso ${indice + 1} de ${total}`} />
            {botonSaltar}
          </>
        ) : (
          <>
            {cerrar}
            <Tajadas total={total} actual={indice + 1} etiqueta={`Paso ${indice + 1} de ${total}`} />
            <View style={{ width: 44 }} />
          </>
        )
      }
      fondo={
        leccion.escena ? (
          <Animated.View entering={FadeIn.duration(Movimiento.medio)}>
            <Ilustracion nombre={leccion.escena as NombreAsset} ancho={anchoEscena} alto={altoEscena} />
          </Animated.View>
        ) : undefined
      }
      pie={<Boton titulo={ultimo ? 'Terminar' : 'Seguir'} disabled={!listo} onPress={seguir} />}>
      {leccion.escena ? (
        <>
          <View style={{ height: Math.max(0, altoEscena * 0.7 - Espacio.l - Espacio.xl) }} />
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

const estilos = StyleSheet.create({
  cerrar: { width: 44, height: 44, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  saltar: { minHeight: 44, paddingHorizontal: Espacio.m, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  panel: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, gap: Espacio.l },
  sombra: { position: 'absolute', left: 0, right: 0, top: Forma.sombra, bottom: 0, borderRadius: Forma.radio },
});
