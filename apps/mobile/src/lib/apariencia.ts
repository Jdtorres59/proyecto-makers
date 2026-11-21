import * as SecureStore from 'expo-secure-store';
import { Appearance, Platform } from 'react-native';

/** Cómo se ve Luca: como el teléfono, siempre clara o siempre oscura. */
export type Apariencia = 'auto' | 'claro' | 'oscuro';

const CLAVE = 'luca.apariencia';

/** En web no hay cómo forzarla (RN-web no trae `Appearance.setColorScheme`): ahí sigue al navegador y la opción no se muestra. */
export const APARIENCIA_DISPONIBLE = Platform.OS !== 'web';

export function aparienciaGuardada(): Apariencia {
  if (!APARIENCIA_DISPONIBLE) return 'auto';
  try {
    const valor = SecureStore.getItem(CLAVE);
    return valor === 'claro' || valor === 'oscuro' ? valor : 'auto';
  } catch {
    return 'auto';
  }
}

// RN 0.88: 'auto' quita la elección de la app y vuelve a seguir al sistema.
const aplicar = (a: Apariencia) => Appearance.setColorScheme(a === 'claro' ? 'light' : a === 'oscuro' ? 'dark' : 'auto');

export function cambiarApariencia(a: Apariencia) {
  if (!APARIENCIA_DISPONIBLE) return;
  aplicar(a);
  try {
    SecureStore.setItem(CLAVE, a);
  } catch {
    // Si no se pudo guardar, la elección vale hasta cerrar la app.
  }
}

// Se aplica al importar el módulo (desde _layout), antes del primer render: sin parpadeo al abrir.
if (APARIENCIA_DISPONIBLE) {
  const inicial = aparienciaGuardada();
  if (inicial !== 'auto') aplicar(inicial);
}
