import type { GotasDeLeccion, GotasDeReto, Leccion, Paso, Racha, RespuestaDePaso, RetoAprobado } from "./esquemas";

/*
 * Gamificación del Módulo 1 (issue #7). Todo determinista: la app la usa para el contador en vivo y la API para sumar
 * de verdad, con las mismas funciones. Equivocarse nunca resta: a lo sumo un paso deja de dar gotas.
 */

/** Cuántas gotas da cada cosa. Se ajustan aquí y en ningún otro lugar. */
export const GOTAS = {
  /** Un paso calificado acertado a la primera. */
  primerIntento: 10,
  /** Un paso calificado acertado al segundo intento (con un solo fallo antes). */
  segundoIntento: 5,
  /** Terminar una lección. */
  leccion: 20,
  /** Aprobar el reto final de un módulo. */
  reto: 50,
  /** Extra por sacar todo bien en el reto (5 de 5). */
  retoPerfecto: 20,
} as const;

/** Saldo de agua con que empieza toda persona. El agua (freemium) está apagada: es 0 y nada lo cambia. */
export const AGUA_INICIAL = 0;

/**
 * Módulos cuya medalla (insignia) se gana al terminar todas sus lecciones, con su nombre. Los demás la ganan con su paso
 * de acción, como siempre. Es una lista explícita para que los borradores sin acción no regalen medalla ni hoja.
 */
export const INSIGNIAS: Readonly<Record<string, string>> = { desprendible: "Desprendible desbloqueado" };

/** true si el módulo da su medalla al terminar sus lecciones (tiene entrada en INSIGNIAS). */
export function medallaAlTerminarLecciones(moduloId: string): boolean {
  return Object.prototype.hasOwnProperty.call(INSIGNIAS, moduloId);
}

/**
 * Si un paso se califica (tiene respuesta correcta y da gotas por acierto). No se califican los que solo cuentan
 * o exploran: idea, regla, acción, repartir, simular, voltear, la apuesta de comparar y el estimar de predicción.
 */
export function pasoSeCalifica(paso: Paso): boolean {
  switch (paso.tipo) {
    case "opcion_multiple":
    case "ordenar":
    case "clasificar":
    case "emparejar":
    case "tocar_zona":
      return true;
    case "estimar":
      return paso.prediccion !== true;
    default:
      return false;
  }
}

/** Gotas de un paso según el intento en que se resolvió: 10 al primero, 5 al segundo, 0 después. */
export function gotasPorIntento(intento: number): number {
  return intento === 1 ? GOTAS.primerIntento : intento === 2 ? GOTAS.segundoIntento : 0;
}

/**
 * Gotas de un paso calificado a partir de sus respuestas. El paso se resuelve en el intento `fallos + 1`: sin fallos
 * es a la primera; con uno, al segundo. Un paso con varias piezas cuenta los fallos de todas. Sin ningún acierto
 * (un estimar que se quedó lejos) no da gotas.
 */
export function gotasDelPaso(respuestas: Pick<RespuestaDePaso, "bien">[]): number {
  if (!respuestas.some((r) => r.bien)) return 0;
  return gotasPorIntento(respuestas.filter((r) => !r.bien).length + 1);
}

/**
 * Gotas de una lección terminada: las de sus pasos calificados más las de la lección. Las respuestas a pasos que no
 * existen o no se califican no cuentan, así que una lección no puede dar más de 10 por paso calificado más 20.
 */
export function gotasDeLeccion(leccion: Leccion, respuestas: RespuestaDePaso[]): GotasDeLeccion {
  let pasos = 0;
  leccion.pasos.forEach((paso, i) => {
    if (pasoSeCalifica(paso)) pasos += gotasDelPaso(respuestas.filter((r) => r.paso === i));
  });
  return { pasos, leccion: GOTAS.leccion, total: pasos + GOTAS.leccion };
}

/** Lo más que puede dar una lección: todo a la primera. */
export function gotasMaximasDeLeccion(leccion: Leccion): number {
  return leccion.pasos.filter(pasoSeCalifica).length * GOTAS.primerIntento + GOTAS.leccion;
}

/**
 * Gotas de un reto aprobado (issue #9 decide cuándo se aprueba y solo entonces llama). Perfecto es sacar todas bien.
 * Quien suma (la API) da cada parte una sola vez por módulo.
 */
export function gotasDelReto({ aciertos, de }: RetoAprobado): GotasDeReto {
  const perfecto = aciertos === de ? GOTAS.retoPerfecto : 0;
  return { reto: GOTAS.reto, perfecto, total: GOTAS.reto + perfecto };
}

const DIA_MS = 86_400_000;
/** Número de día desde 1970 (UTC), para restar fechas sin husos horarios. */
const comoDia = (fecha: string) => {
  const [a, m, d] = fecha.split("-").map(Number) as [number, number, number];
  return Math.round(Date.UTC(a, m - 1, d) / DIA_MS);
};
const DIA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * La racha a partir de los días con actividad ("AAAA-MM-DD" en hora de Colombia, en cualquier orden y con repetidos)
 * y la fecha de hoy. Terminar varias lecciones el mismo día cuenta una vez. Los días después de hoy no cuentan.
 */
export function calcularRacha(dias: string[], hoy: string): Racha {
  const hoyN = comoDia(hoy);
  const numeros = [...new Set(dias.filter((d) => DIA.test(d)).map(comoDia))].filter((n) => n <= hoyN).sort((a, b) => a - b);
  const hay = new Set(numeros);

  const hoyCuenta = hay.has(hoyN);
  let actual = 0;
  for (let n = hoyCuenta ? hoyN : hoyN - 1; hay.has(n); n--) actual++;

  let mejor = 0;
  let seguidos = 0;
  numeros.forEach((n, i) => {
    seguidos = i > 0 && numeros[i - 1] === n - 1 ? seguidos + 1 : 1;
    mejor = Math.max(mejor, seguidos);
  });
  return { actual, mejor, hoy: hoyCuenta };
}
