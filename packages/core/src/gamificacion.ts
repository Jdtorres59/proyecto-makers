import type { GotasDeLeccion, GotasDeReto, Leccion, Modulo, Paso, Racha, Reto, RespuestaDePaso, RondaDeReto } from "./esquemas";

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
  /** Extra por sacar todo bien en el reto (5 de 5) en la primera ronda. */
  retoPerfecto: 20,
} as const;

/** Saldo de agua con que empieza toda persona. El agua (freemium) está apagada: es 0 y nada lo cambia. */
export const AGUA_INICIAL = 0;

/**
 * Nombre de la insignia de los módulos que tienen uno propio. Los demás dicen "la medalla de …". Solo nombra: cómo se
 * gana lo dice `medallaConReto`.
 */
export const INSIGNIAS: Readonly<Record<string, string>> = { desprendible: "Desprendible desbloqueado" };

/**
 * true si la medalla del módulo se gana al aprobar su reto final (issue #9; la API lo valida y la suma). Los módulos
 * sin reto la ganan con su paso de acción, como siempre. Ningún módulo la gana solo por terminar las lecciones.
 */
export function medallaConReto(modulo: Pick<Modulo, "reto">): boolean {
  return modulo.reto !== undefined;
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
 * Gotas de un reto aprobado (solo se llama si `calificarReto` dice que aprobó). Perfecto es sacar todas bien en la
 * primera ronda ("5 de 5 a la primera"): en la ronda 2 la persona ya vio las respuestas. Quien suma (la API) da cada
 * parte una sola vez por módulo.
 */
export function gotasDelReto({ aciertos, de }: { aciertos: number; de: number }, ronda: number): GotasDeReto {
  const perfecto = aciertos === de && ronda === 1 ? GOTAS.retoPerfecto : 0;
  return { reto: GOTAS.reto, perfecto, total: GOTAS.reto + perfecto };
}

/** Si la respuesta (id de opción o de renglón) es la correcta para esa pregunta del reto. */
export function respuestaDeRetoEsCorrecta(paso: Paso, respuesta: string): boolean {
  if (paso.tipo === "opcion_multiple") return respuesta === paso.correcta;
  if (paso.tipo === "tocar_zona" && paso.modo === "error") return respuesta === paso.error.renglon;
  return false;
}

export type RetoCalificado = { aciertos: number; de: number; aprobado: boolean; falladas: string[] };

/**
 * Califica una ronda del reto con el contenido. Exige una respuesta por pregunta, ni más ni menos: si falta una,
 * sobra o se repite, devuelve null (la API responde 400). `falladas` va en el orden de las preguntas del reto.
 */
export function calificarReto(reto: Reto, { respuestas }: RondaDeReto): RetoCalificado | null {
  const porPregunta = new Map(respuestas.map((r) => [r.pregunta, r.respuesta]));
  if (porPregunta.size !== respuestas.length || respuestas.length !== reto.preguntas.length) return null;
  if (!reto.preguntas.every((q) => porPregunta.has(q.id))) return null;
  const falladas = reto.preguntas.filter((q) => !respuestaDeRetoEsCorrecta(q.paso, porPregunta.get(q.id)!)).map((q) => q.id);
  const de = reto.preguntas.length;
  const aciertos = de - falladas.length;
  return { aciertos, de, aprobado: aciertos >= reto.aprobarCon, falladas };
}

/**
 * El orden de la ronda siguiente del reto: las mismas preguntas, primero las falladas y después las acertadas, cada
 * grupo al revés de como salió. No garantiza un orden distinto: si cada grupo tiene a lo sumo una pregunta y las
 * falladas ya iban primero (por ejemplo [a, b] con a fallada), sale igual.
 */
export function ordenDeOtraRonda(orden: string[], falladas: string[]): string[] {
  const malas = orden.filter((id) => falladas.includes(id)).reverse();
  const buenas = orden.filter((id) => !falladas.includes(id)).reverse();
  return [...malas, ...buenas];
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
