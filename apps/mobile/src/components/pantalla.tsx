import { router } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Espacio, Forma, useTema } from '@/constants/tema';
import { grabado } from '@/lib/assets';

import { Icono } from './icono';
import { Tajadas } from './tajadas';

type Props = {
  children: ReactNode;
  /** Acción fija abajo (el botón de seguir). */
  pie?: ReactNode;
  /** Cabecera con atrás y progreso. */
  cabecera?: ReactNode;
  /** En pestañas la barra ya cuida el borde inferior. */
  conPestanas?: boolean;
  /** Ilustración fija detrás del contenido (la escena de una lección). El contenido se desliza por encima. */
  fondo?: ReactNode;
  /** Al cambiar, el scroll vuelve arriba (un paso nuevo de una lección empieza desde arriba). */
  claveScroll?: string | number;
};

/** Lleva el scroll de la pantalla hasta abajo: para que una respuesta que aparece no quede escondida bajo el botón. */
const Desplazar = createContext<() => void>(() => {});
export const useAlFinal = () => useContext(Desplazar);

/** Andamio de toda pantalla: fondo, área segura, scroll para pantallas chicas y letra grande, ancho máximo. */
export function Pantalla({ children, pie, cabecera, conPestanas, fondo, claveScroll }: Props) {
  const tema = useTema();
  // Con el contenido desplazado, la cabecera gana un borde: el texto se corta en una línea, no contra el botón.
  const [desplazada, setDesplazada] = useState(false);
  const enfocada = useIsFocused();
  const scroll = useRef<ScrollViewInstance>(null);
  // Espera un cuadro: la respuesta recién montada todavía no tiene alto.
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [claveScroll]);
  const [alFinal] = useState(() => () => setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 120));
  return (
    <SafeAreaView style={[estilos.fondo, { backgroundColor: tema.fondo }, ocultaEnWeb(enfocada)]} edges={conPestanas ? ['top'] : ['top', 'bottom']}>
      <KeyboardAvoidingView style={estilos.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {cabecera ? (
          <View style={{ borderBottomWidth: 1, borderBottomColor: desplazada ? tema.lineaSuave : 'transparent', backgroundColor: tema.fondo, zIndex: 1 }}>
            <View style={estilos.cabecera}>{cabecera}</View>
          </View>
        ) : null}
        <View style={estilos.fondo}>
          {fondo ? (
            <View style={[StyleSheet.absoluteFill, { alignItems: 'center' }]} pointerEvents="none" accessible={false} aria-hidden importantForAccessibility="no-hide-descendants">
              {fondo}
            </View>
          ) : null}
          <ScrollView
            ref={scroll}
            scrollEventThrottle={32}
            onScroll={cabecera ? (e) => setDesplazada(e.nativeEvent.contentOffset.y > 4) : undefined}
            contentContainerStyle={[estilos.contenido, pie ? { paddingBottom: Espacio.xxxl + Espacio.l } : null]}
            keyboardShouldPersistTaps="handled">
            <Desplazar.Provider value={alFinal}>{children}</Desplazar.Provider>
          </ScrollView>
        </View>
        {pie ? <View style={[estilos.pie, { backgroundColor: tema.fondo, borderTopColor: tema.lineaSuave }]}>{pie}</View> : null}
      </KeyboardAvoidingView>
      <Grano />
    </SafeAreaView>
  );
}

/**
 * En web las pantallas que no están al frente (otras pestañas, la de abajo en la pila) siguen en el DOM y se
 * podían recorrer con teclado y lector de pantalla. Se sacan con display none. En el celular lo hace el navegador.
 */
export const ocultaEnWeb = (enfocada: boolean) => (Platform.OS === 'web' && !enfocada ? { display: 'none' as const } : null);

const LADO_GRANO = 256;

/**
 * Grano de papel sobre toda la pantalla (DESIGN.md). La textura ya trae su opacidad. Se arma con cuadros
 * de 256 porque resizeMode="repeat" de RN no repite en la nueva arquitectura de iOS.
 */
export function Grano() {
  const { oscuro } = useTema();
  const { width, height } = useWindowDimensions();
  const columnas = Math.ceil(width / LADO_GRANO);
  const filas = Math.ceil(height / LADO_GRANO);
  return (
    // El contenedor recorta: la grilla mide más que la pantalla y en web haría scroll horizontal.
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents="none" accessible={false} aria-hidden importantForAccessibility="no-hide-descendants">
      <View style={[estilos.grano, { width: columnas * LADO_GRANO, height: filas * LADO_GRANO }]}>
        {Array.from({ length: columnas * filas }, (_, i) => (
          <Image key={i} source={grabado('grano', oscuro)} style={{ width: LADO_GRANO, height: LADO_GRANO }} cachePolicy="memory" alt="" aria-hidden />
        ))}
      </View>
    </View>
  );
}

/** Atrás + tajadas de progreso, como en el prototipo. */
export function Cabecera({ alVolver, progreso }: { alVolver?: () => void; progreso?: { total: number; actual: number; etiqueta: string } }) {
  const tema = useTema();
  // Siempre hay atrás: canGoBack puede dar false en el primer render de una pantalla abierta justo al cerrar una hoja.
  // Sin historia, atrás lleva al inicio.
  const volver = alVolver ?? (() => (router.canGoBack() ? router.back() : router.navigate('/')));
  return (
    <>
      <Pressable
        onPress={volver}
        accessibilityRole="button"
        accessibilityLabel="Atrás"
        hitSlop={4}
        style={({ pressed }) => [estilos.atras, { borderColor: tema.linea, backgroundColor: pressed ? tema.superficie : tema.papel }]}>
        <Icono nombre="atras" tamano={22} />
      </Pressable>
      {progreso ? <Tajadas {...progreso} /> : <View style={{ flex: 1 }} />}
      <View style={estilos.atrasVacio} />
    </>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1 },
  grano: { position: 'absolute', top: 0, left: 0, flexDirection: 'row', flexWrap: 'wrap' },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: Espacio.l, paddingHorizontal: Espacio.xl, paddingTop: Espacio.s, paddingBottom: Espacio.s, width: '100%', maxWidth: 560, alignSelf: 'center' },
  contenido: { flexGrow: 1, paddingHorizontal: Espacio.xl, paddingTop: Espacio.l, paddingBottom: Espacio.xxl, gap: Espacio.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  pie: { paddingHorizontal: Espacio.xl, paddingTop: Espacio.m, paddingBottom: Espacio.s, gap: Espacio.xs, borderTopWidth: 1, width: '100%', alignItems: 'stretch' },
  atras: { width: 44, height: 44, borderRadius: Forma.radioChico, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  atrasVacio: { width: 44 },
});
