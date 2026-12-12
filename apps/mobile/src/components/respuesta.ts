import { useRef } from 'react';

/**
 * Lo que un paso calificado avisa cada vez que la persona responde: `bien` si acertó e `intento`, el número de esta
 * respuesta dentro del paso (1 la primera). En pasos con varias piezas (clasificar, emparejar, ubicar) cada pieza
 * que se suelta es una respuesta. Las gotas salen de aquí (gotasDeLeccion en core) y lo reutiliza la medición (#10).
 * Los pasos que no se califican (idea, regla, predicción, voltear, simular…) no responden.
 */
export type Respuesta = { bien: boolean; intento: number };

/** Devuelve `responder(bien)`, que numera los intentos del paso y avisa a `alResponder`. Se reinicia con el paso. */
export function useResponder(alResponder?: (r: Respuesta) => void) {
  const intentos = useRef(0);
  return (bien: boolean) => {
    intentos.current += 1;
    alResponder?.({ bien, intento: intentos.current });
  };
}
