import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { Espacio, Forma, useTema } from '@/constants/tema';

import { Luca } from './luca';
import { useAlFinal } from './pantalla';
import { Texto } from './texto';

/** Las cifras de plata y los porcentajes van en negrita: el ojo las encuentra sin leer todo el párrafo. */
export function conCifras(texto: string): (string | { fuerte: string })[] {
  // split con un grupo deja las coincidencias en los índices impares; "10 %" no se parte entre líneas.
  return texto.split(/(\$[\d.]+\d|\d+(?:,\d+)? ?%)/).map((t, i) => (i % 2 ? { fuerte: t.replace(' ', ' ') } : t)).filter((t) => t !== '');
}

/**
 * Lo que Luca responde a una respuesta: celebra en verde si acierta, se ve atento si no. Cuando la persona falla,
 * el texto empieza por "Uy, casi." y explica; nunca dice "incorrecto". `neutra` es para lo que no se califica
 * (una predicción): Luca solo explica. Al aparecer, la pantalla baja hasta ella y VoiceOver la lee. Con
 * `bajar={false}` no baja: sirve cuando la nota va arriba de lo que se está tocando (el desprendible de `tocar_zona`).
 */
export function Nota({ texto, bien, neutra, bajar = true }: { texto: string; bien: boolean; neutra?: boolean; bajar?: boolean }) {
  const tema = useTema();
  const alFinal = useAlFinal();
  useEffect(() => {
    if (bajar) alFinal();
  }, [alFinal, bajar]);
  useAnunciar(texto);
  const verde = bien && !neutra;
  const color = verde ? tema.sobreVerde : tema.texto;
  return (
    <View style={[estilos.nota, { backgroundColor: verde ? tema.verde : tema.superficie, borderColor: tema.linea }]} accessibilityLiveRegion="polite">
      <Luca pose={neutra ? 'explica' : verde ? 'pulgar' : 'atento'} tamano={60} gesto={verde ? 'celebra' : 'quieto'} />
      <Texto style={{ flex: 1 }} color={color}>
        {conCifras(texto).map((t, i) =>
          typeof t === 'string' ? (
            t
          ) : (
            <Texto key={i} tipo="cuerpoFuerte" color={color}>
              {t.fuerte}
            </Texto>
          ),
        )}
      </Texto>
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
