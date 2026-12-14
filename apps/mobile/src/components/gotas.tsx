import type { GotasDeLeccion, Racha } from '@makers/core';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeOutUp, Keyframe, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { acento, Espacio, Forma, Fuente, Movimiento, useTema } from '@/constants/tema';
import { grabado, type PiezaGrabado } from '@/lib/assets';

import { Boton } from './boton';
import { Texto } from './texto';

/*
 * Gotas y racha (issue #7). Las cifras llegan hechas (core y la API): aquí solo se pintan. Con "Reducir movimiento"
 * no hay caídas, brotes ni "+10" que suben: se ve el cuadro final.
 */

const dias = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`;
const gotasEn = (n: number) => `${n} ${n === 1 ? 'gota' : 'gotas'}`;

/** "+10" que sube desde el contador y se desvanece. */
const SUBE = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 6 }] },
  20: { opacity: 1, transform: [{ translateY: 0 }] },
  100: { opacity: 0, transform: [{ translateY: -18 }], easing: Easing.out(Easing.cubic) },
}).duration(900);

/** Pastilla con la gota y el saldo. Cuando sube, rebota un poco y suelta un "+N". */
export function ContadorGotas({ gotas }: { gotas: number }) {
  const tema = useTema();
  const reducido = useReducedMotion();
  const anterior = useRef(gotas);
  const [suma, setSuma] = useState<{ n: number; clave: number } | null>(null);
  const escala = useSharedValue(1);
  useEffect(() => {
    const diferencia = gotas - anterior.current;
    anterior.current = gotas;
    if (diferencia <= 0 || reducido) return;
    setSuma((s) => ({ n: diferencia, clave: (s?.clave ?? 0) + 1 }));
    escala.set(withSequence(withSpring(1.12, Movimiento.resorteVivo), withSpring(1, Movimiento.resorte)));
    const id = setTimeout(() => setSuma(null), 950);
    return () => clearTimeout(id);
  }, [gotas, reducido, escala]);
  const animado = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={gotasEn(gotas)}>
      <Animated.View style={[estilos.pastilla, { borderColor: tema.linea, backgroundColor: tema.papel }, animado]}>
        <Image source={grabado('gota', tema.oscuro)} style={estilos.gota} alt="" aria-hidden />
        <Texto tipo="cuerpoFuerte" esCifra maxFontSizeMultiplier={1.4}>
          {gotas}
        </Texto>
      </Animated.View>
      {suma ? (
        <Animated.View key={suma.clave} entering={SUBE} exiting={FadeOutUp} style={estilos.suma} pointerEvents="none" aria-hidden>
          <Texto tipo="pequeno" style={{ fontFamily: Fuente.negrita }} esCifra maxFontSizeMultiplier={1.4}>
            +{suma.n}
          </Texto>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Pastilla de la racha: 🌱 y los días seguidos. */
export function ContadorRacha({ racha }: { racha: Racha }) {
  const tema = useTema();
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={racha.actual === 0 ? 'Racha: todavía sin días' : racha.actual === 1 ? 'Racha de 1 día' : `Racha de ${racha.actual} días seguidos`}
      style={[estilos.pastilla, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
      <Texto tipo="cuerpoFuerte" maxFontSizeMultiplier={1.4} aria-hidden>
        🌱
      </Texto>
      <Texto tipo="cuerpoFuerte" esCifra maxFontSizeMultiplier={1.4}>
        {dias(racha.actual)}
      </Texto>
    </View>
  );
}

/** Pasa por los cuadros uno tras otro y se queda en el último. Con movimiento reducido, solo el último. */
export function useCuadros(total: number, ms: number, demora = 0) {
  const reducido = useReducedMotion();
  const [cuadro, setCuadro] = useState(reducido ? total - 1 : 0);
  useEffect(() => {
    if (reducido) return;
    const ids: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i < total; i++) ids.push(setTimeout(() => setCuadro(i), demora + i * ms));
    return () => ids.forEach(clearTimeout);
  }, [total, ms, demora, reducido]);
  return cuadro;
}

export const CAE: PiezaGrabado[] = ['gota', 'gota-cae-1', 'gota-cae-2', 'gota-cae-3', 'gota'];

/**
 * Lo que ganó la lección, en el cierre: la gota se desprende, cae y salpica; después "+N 💧" y de dónde salió.
 * Abajo, la racha. Si la lección ya había dado sus gotas, lo dice sin hacer sentir mal.
 */
export function GotasGanadas({ ganadas, primeraVez, racha }: { ganadas: GotasDeLeccion; primeraVez: boolean; racha: Racha }) {
  const tema = useTema();
  const cuadro = useCuadros(CAE.length, 170, 500);
  const gano = primeraVez && ganadas.total > 0;
  const desglose = ganadas.pasos > 0 ? `${ganadas.leccion} por terminar la lección y ${ganadas.pasos} por tus aciertos.` : `${ganadas.leccion} por terminar la lección.`;
  return (
    <View style={[estilos.ganadas, { borderColor: tema.linea, backgroundColor: tema.papel }]}>
      {gano ? (
        <View style={estilos.filaGanadas} accessible accessibilityLabel={`Ganaste ${gotasEn(ganadas.total)}. ${desglose}`}>
          <View style={estilos.caida} aria-hidden>
            <Image source={grabado(CAE[cuadro], tema.oscuro)} style={estilos.gotaGrande} contentFit="contain" alt="" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Texto tipo="titulo2" esCifra>
              +{ganadas.total} 💧
            </Texto>
            <Texto tipo="pequeno" suave>
              {desglose}
            </Texto>
          </View>
        </View>
      ) : (
        <Texto suave>Esta lección ya te dio sus gotas. Repasarla igual cuenta para tu racha.</Texto>
      )}
      <View style={[estilos.divisor, { backgroundColor: tema.lineaSuave }]} />
      <Texto tipo="cuerpoFuerte" accessibilityLabel={racha.actual === 1 ? 'Racha de 1 día' : `Llevas ${racha.actual} días seguidos`}>
        🌱 {racha.actual === 1 ? 'Racha de 1 día.' : `Llevas ${racha.actual} días seguidos.`}
      </Texto>
    </View>
  );
}

/** Mientras la API responde: el mismo marco, para que el cierre no salte al llegar las cifras. */
export function GotasCargando() {
  const tema = useTema();
  return (
    <View style={[estilos.ganadas, estilos.filaGanadas, { borderColor: tema.linea, backgroundColor: tema.papel }]} accessible accessibilityLabel="Contando tus gotas" accessibilityLiveRegion="polite">
      <Image source={grabado('gota', tema.oscuro)} style={estilos.gota} alt="" aria-hidden />
      <Texto suave style={{ flex: 1 }}>
        Contando tus gotas…
      </Texto>
      <ActivityIndicator color={tema.textoSuave} />
    </View>
  );
}

/** Si la API falló: sin culpas y con reintento. La suma es idempotente, así que reintentar no suma dos veces. */
export function GotasConError({ alReintentar }: { alReintentar(): void }) {
  const tema = useTema();
  return (
    <View style={[estilos.ganadas, { borderColor: tema.linea, backgroundColor: tema.papel }]} accessibilityLiveRegion="polite">
      <Texto>No pude sumar tus gotas de esta lección. Revisa tu conexión y vuelve a intentarlo: no se suman dos veces.</Texto>
      <Boton titulo="Reintentar" variante="secundario" onPress={alReintentar} />
    </View>
  );
}

const BROTE: PiezaGrabado[] = ['hoja-brote-1', 'hoja-brote-2', 'hoja-brote-3', 'hoja-brote-4', 'hoja'];

/**
 * La hoja que Luca gana al terminar un módulo: brota desde su nacimiento (32, 60 del viewBox de 64) en cuatro cuadros,
 * con un leve giro, y se queda abierta. `primera`: es el primer módulo del núcleo que termina.
 */
export function HojaNueva({ primera }: { primera: boolean }) {
  const tema = useTema();
  const reducido = useReducedMotion();
  const cuadro = useCuadros(BROTE.length, 260, 700);
  const giro = useSharedValue(reducido ? 0 : -10);
  useEffect(() => {
    if (!reducido) giro.set(withTiming(0, { duration: 1400, easing: Easing.out(Easing.back(1.4)) }));
  }, [giro, reducido]);
  // El nacimiento está en el 94 % del alto: gira desde ahí, como una hoja de verdad.
  const animado = useAnimatedStyle(() => ({ transform: [{ rotate: `${giro.value}deg` }] }));
  return (
    <View style={{ alignItems: 'center', gap: Espacio.s }} accessible accessibilityLabel={primera ? 'Tu primera hoja. Luca ganó una hoja por terminar el módulo.' : 'Una hoja más. Luca ganó una hoja por terminar el módulo.'}>
      <Animated.View style={[{ transformOrigin: '50% 94%' }, animado]} aria-hidden>
        <Image source={grabado(BROTE[cuadro], tema.oscuro)} style={estilos.hoja} contentFit="contain" alt="" />
      </Animated.View>
      <Texto tipo="titulo2" style={[{ textAlign: 'center' }, acento]}>
        {primera ? 'Tu primera hoja' : 'Una hoja más'}
      </Texto>
      <Texto suave style={{ textAlign: 'center' }}>
        Terminaste el módulo. Con cada módulo, Luca suma una hoja.
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  pastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 10,
    borderWidth: 2,
    borderRadius: Forma.radioChico,
  },
  gota: { width: 14, height: 19 },
  suma: { position: 'absolute', top: -20, right: 4 },
  ganadas: { borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.l, gap: Espacio.m },
  filaGanadas: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m },
  caida: { width: 48, height: 64, alignItems: 'center', justifyContent: 'flex-end' },
  gotaGrande: { width: 48, height: 64 },
  divisor: { height: 1.5 },
  hoja: { width: 112, height: 112 },
});
