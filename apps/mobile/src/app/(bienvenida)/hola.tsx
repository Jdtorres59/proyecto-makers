import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Boton } from '@/components/boton';
import { Entrada } from '@/components/entrada';
import { Icono } from '@/components/icono';
import { Luca } from '@/components/luca';
import { Pantalla } from '@/components/pantalla';
import { Texto } from '@/components/texto';
import { Espacio, useTema } from '@/constants/tema';
import { grabado, type NombreIcono } from '@/lib/assets';
import { useLuca } from '@/lib/datos/contexto';

/** Presentación corta de Luca después de la autorización: quién es y qué viene, antes del Módulo 0. */
export default function Hola() {
  const tema = useTema();
  const { modulos } = useLuca();
  const m0 = modulos.find((m) => m.orden === 0);
  const primera = m0?.lecciones[0];
  const minutos = m0?.lecciones.reduce((t, l) => t + l.minutos, 0) ?? 0;
  const empezar = () =>
    router.replace(m0 && primera ? { pathname: '/leccion/[modulo]/[leccion]', params: { modulo: m0.id, leccion: primera.id } } : '/transicion');

  const hechos: { icono: NombreIcono; texto: string }[] = [
    { icono: 'aprender', texto: `${m0?.lecciones.length ?? 6} lecciones cortas, unos ${minutos} minutos en total` },
    { icono: 'candado', texto: 'No te pido ningún dato: todo pasa con el caso de Valentina' },
    { icono: 'flecha', texto: 'Puedes saltarlas cuando quieras' },
  ];

  return (
    <Pantalla pie={<Boton titulo="Empezar" onPress={empezar} />}>
      <Entrada indice={0} style={estilos.escenario}>
        <Image source={grabado('forma-sol', tema.oscuro)} style={StyleSheet.absoluteFill} contentFit="contain" alt="" aria-hidden />
        <Luca pose="saluda" tamano={160} gesto="saluda" />
      </Entrada>
      <Entrada indice={1} style={{ gap: Espacio.s }}>
        <Texto tipo="titulo">Hola, soy Luca.</Texto>
        <Texto>Te ayudo a entender tu plata y a decidir con tus números. Yo te explico; tú decides.</Texto>
        <Texto>Antes de pedirte nada, te muestro cómo pienso con Valentina, una persona de ejemplo que acaba de empezar su primer trabajo formal.</Texto>
      </Entrada>
      <View style={{ gap: Espacio.m }}>
        {hechos.map((h, i) => (
          <Entrada key={h.icono} indice={2 + i} style={estilos.hecho}>
            <View style={[estilos.ficha, { backgroundColor: tema.papel, borderColor: tema.linea }]}>
              <Icono nombre={h.icono} tamano={20} />
            </View>
            <Texto style={{ flex: 1 }}>{h.texto}</Texto>
          </Entrada>
        ))}
      </View>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  escenario: { height: 200, alignItems: 'center', justifyContent: 'center', marginTop: Espacio.s },
  hecho: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m },
  ficha: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
