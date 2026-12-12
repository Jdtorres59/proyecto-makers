import type { Leccion, RespuestaDePaso } from "./esquemas";
import { pasoSeCalifica } from "./gamificacion";

/*
 * Medición de uso (issue #10). Cifras que la app manda en `leccion_terminada`; ver `EventoDeUso` en esquemas.ts.
 */

/**
 * Aciertos e intentos de una lección: `intentos` son todas las respuestas a pasos calificados y `aciertos` las
 * acertadas. Como en las gotas, se ignoran las respuestas a pasos que no existen o no se califican.
 */
export function medicionDeLeccion(leccion: Leccion, respuestas: RespuestaDePaso[]): { aciertos: number; intentos: number } {
  const validas = respuestas.filter((r) => {
    const paso = leccion.pasos[r.paso];
    return paso !== undefined && pasoSeCalifica(paso);
  });
  return { aciertos: validas.filter((r) => r.bien).length, intentos: validas.length };
}

/** Segundos enteros entre dos instantes en milisegundos (nunca negativos: un reloj que salta atrás da 0). */
export function segundosEntre(desdeMs: number, hastaMs: number): number {
  return Math.max(0, Math.round((hastaMs - desdeMs) / 1000));
}
