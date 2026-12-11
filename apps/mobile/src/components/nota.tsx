import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { Espacio, Forma, useTema } from '@/constants/tema';

import { Luca } from './luca';
import { Texto } from './texto';

/**
 * Lo que Luca responde a una respuesta: celebra si acierta, se ve atento si no. Cuando la persona falla, el texto
 * empieza por "Uy, casi." y explica; nunca dice "incorrecto".
 */
export function Nota({ texto, bien }: { texto: string; bien: boolean }) {
  const tema = useTema();
  useAnunciar(texto);
  return (
    <View style={[estilos.nota, { backgroundColor: tema.superficie, borderColor: tema.linea }]} accessibilityLiveRegion="polite">
      <Luca pose={bien ? 'pulgar' : 'atento'} tamano={52} gesto={bien ? 'celebra' : 'quieto'} />
      <Texto style={{ flex: 1 }}>{texto}</Texto>
    </View>
  );
}

/** VoiceOver no lee `accessibilityLiveRegion` (solo Android): en iOS se anuncia a mano cada texto nuevo. */
export function useAnunciar(texto: string | null | undefined) {
  useEffect(() => {
    if (texto && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(texto);
  }, [texto]);
}

/** "Uy, casi." más la explicación, si la hay, y qué pasa ahora. */
export function textoCasi(queFallo: string, explicacion?: string, despues?: string) {
  return ['Uy, casi.', queFallo, explicacion, despues].filter(Boolean).join(' ');
}

const estilos = StyleSheet.create({
  nota: { flexDirection: 'row', alignItems: 'center', gap: Espacio.m, borderWidth: Forma.contorno, borderRadius: Forma.radio, padding: Espacio.m },
});
