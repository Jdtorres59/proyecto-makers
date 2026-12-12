import { describe, expect, test } from "vitest";
import { Gamificacion, type Leccion, LeccionTerminada, type Paso, Reto, RondaDeReto } from "./esquemas";
import {
  AGUA_INICIAL,
  calcularRacha,
  GOTAS,
  gotasDeLeccion,
  gotasDelPaso,
  gotasDelReto,
  gotasMaximasDeLeccion,
  gotasPorIntento,
  calificarReto,
  INSIGNIAS,
  medallaConReto,
  ordenDeOtraRonda,
  pasoSeCalifica,
  respuestaDeRetoEsCorrecta,
} from "./gamificacion";

const om: Paso = { tipo: "opcion_multiple", pregunta: "¿?", opciones: [{ id: "a", texto: "A" }, { id: "b", texto: "B" }], correcta: "a", siAcierta: "Eso", siFalla: "Uy" };

/** idea (no se califica), opción múltiple, estimar de predicción (no), clasificar, regla (no). */
const leccion: Leccion = {
  id: "prueba",
  titulo: "Prueba",
  minutos: 3,
  pasos: [
    { tipo: "idea", titulo: "Idea", texto: "Texto", tuyo: null },
    om,
    { tipo: "estimar", pregunta: "¿Cuánto?", min: 0, max: 100, paso: 10, respuesta: 50, cuenta: "50", prediccion: true },
    {
      tipo: "clasificar",
      pregunta: "Ordena",
      grupos: [{ id: "g1", texto: "Uno" }, { id: "g2", texto: "Dos" }],
      tarjetas: [{ id: "t1", texto: "T1", grupo: "g1" }, { id: "t2", texto: "T2", grupo: "g2" }],
    },
    { tipo: "regla", texto: "Regla" },
  ],
};

test("la tabla de gotas del issue #7", () => {
  expect(GOTAS).toEqual({ primerIntento: 10, segundoIntento: 5, leccion: 20, reto: 50, retoPerfecto: 20 });
  expect(AGUA_INICIAL).toBe(0);
  expect(INSIGNIAS.desprendible).toBe("Desprendible desbloqueado");
});

test("la medalla llega con el reto solo si el módulo tiene reto", () => {
  expect(medallaConReto({ reto: undefined })).toBe(false);
  expect(medallaConReto({ reto: { titulo: "Reto", minutos: 3, aprobarCon: 1, preguntas: [{ id: "q", paso: om }] } })).toBe(true);
});

test("qué pasos se califican", () => {
  expect(leccion.pasos.map(pasoSeCalifica)).toEqual([false, true, false, true, false]);
  expect(pasoSeCalifica({ tipo: "estimar", pregunta: "", min: 0, max: 10, paso: 1, respuesta: 5, cuenta: "" })).toBe(true);
  expect(pasoSeCalifica({ tipo: "voltear", pregunta: "", tarjetas: [{ id: "a", frente: "a", reverso: "b" }] })).toBe(false);
  expect(pasoSeCalifica({ tipo: "comparar", pregunta: "", caminos: [] })).toBe(false);
});

describe("gotas de un paso", () => {
  test("por intento: 10, 5 y después nada", () => {
    expect([1, 2, 3, 7].map(gotasPorIntento)).toEqual([10, 5, 0, 0]);
  });
  test("a la primera, al segundo intento, o con más fallos", () => {
    expect(gotasDelPaso([{ bien: true }])).toBe(10);
    expect(gotasDelPaso([{ bien: false }, { bien: true }])).toBe(5);
    expect(gotasDelPaso([{ bien: false }, { bien: false }, { bien: true }])).toBe(0);
  });
  test("en un paso de varias piezas cuentan los fallos de todas", () => {
    expect(gotasDelPaso([{ bien: true }, { bien: true }, { bien: true }])).toBe(10);
    expect(gotasDelPaso([{ bien: true }, { bien: false }, { bien: true }, { bien: true }])).toBe(5);
  });
  test("equivocarse no resta: sin acierto o sin respuestas el paso da 0, nunca menos", () => {
    expect(gotasDelPaso([{ bien: false }])).toBe(0);
    expect(gotasDelPaso([])).toBe(0);
  });
});

describe("gotas de una lección", () => {
  test("todo a la primera: 10 por paso calificado más 20 de la lección", () => {
    const r = gotasDeLeccion(leccion, [
      { paso: 1, bien: true, intento: 1 },
      { paso: 3, bien: true, intento: 1 },
      { paso: 3, bien: true, intento: 2 },
    ]);
    expect(r).toEqual({ pasos: 20, leccion: 20, total: 40 });
    expect(gotasMaximasDeLeccion(leccion)).toBe(40);
  });
  test("un fallo en cada paso: 5 y 5", () => {
    const r = gotasDeLeccion(leccion, [
      { paso: 1, bien: false, intento: 1 },
      { paso: 1, bien: true, intento: 2 },
      { paso: 3, bien: false, intento: 1 },
      { paso: 3, bien: true, intento: 2 },
      { paso: 3, bien: true, intento: 3 },
    ]);
    expect(r.total).toBe(30);
  });
  test("las respuestas a pasos sin calificar o que no existen no cuentan: no se pueden inventar gotas", () => {
    const r = gotasDeLeccion(leccion, [
      { paso: 0, bien: true, intento: 1 },
      { paso: 2, bien: true, intento: 1 },
      { paso: 4, bien: true, intento: 1 },
      { paso: 99, bien: true, intento: 1 },
    ]);
    expect(r).toEqual({ pasos: 0, leccion: 20, total: 20 });
  });
  test("sin respuestas igual da las de la lección", () => {
    expect(gotasDeLeccion(leccion, []).total).toBe(GOTAS.leccion);
  });
});

test("reto: 50 al aprobar y 20 extra con todo bien, solo en la primera ronda", () => {
  expect(gotasDelReto({ aciertos: 4, de: 5 }, 1)).toEqual({ reto: 50, perfecto: 0, total: 50 });
  expect(gotasDelReto({ aciertos: 5, de: 5 }, 1)).toEqual({ reto: 50, perfecto: 20, total: 70 });
  // En la segunda ronda ya vio las respuestas: 5 de 5 no es "a la primera".
  expect(gotasDelReto({ aciertos: 5, de: 5 }, 2)).toEqual({ reto: 50, perfecto: 0, total: 50 });
});

describe("calificar el reto", () => {
  const caza: Paso = {
    tipo: "tocar_zona",
    modo: "error",
    pregunta: "Caza el error",
    documento: {
      titulo: "Desprendible",
      zonas: [
        { id: "b", nombre: "Devengados", explicacion: "Lo que ganas", renglones: [{ id: "salario", etiqueta: "Salario", valor: "$1" }] },
        { id: "c", nombre: "Deducciones", explicacion: "Lo que se descuenta", renglones: [{ id: "pension", etiqueta: "Pensión", valor: "$1" }] },
      ],
    },
    error: { zona: "c", renglon: "pension", explicacion: "La pensión es el 4 %" },
  };
  const reto = Reto.parse({
    titulo: "Reto",
    minutos: 3,
    aprobarCon: 2,
    preguntas: [
      { id: "q1", paso: om },
      { id: "q2", paso: caza },
      { id: "q3", paso: { ...om, correcta: "b" } },
    ],
  });
  const ronda = (r: Record<string, string>) => RondaDeReto.parse({ respuestas: Object.entries(r).map(([pregunta, respuesta]) => ({ pregunta, respuesta })) });

  test("cuenta aciertos con el contenido, no con el teléfono", () => {
    expect(calificarReto(reto, ronda({ q1: "a", q2: "pension", q3: "b" }))).toEqual({ aciertos: 3, de: 3, aprobado: true, falladas: [] });
    expect(calificarReto(reto, ronda({ q1: "a", q2: "salario", q3: "b" }))).toEqual({ aciertos: 2, de: 3, aprobado: true, falladas: ["q2"] });
    expect(calificarReto(reto, ronda({ q3: "a", q2: "salario", q1: "a" }))).toEqual({ aciertos: 1, de: 3, aprobado: false, falladas: ["q2", "q3"] });
    // Una respuesta que no existe es un fallo, no un error.
    expect(calificarReto(reto, ronda({ q1: "zzz", q2: "pension", q3: "b" }))!.aciertos).toBe(2);
  });

  test("exige una respuesta por pregunta", () => {
    expect(calificarReto(reto, ronda({ q1: "a", q2: "pension" }))).toBeNull();
    expect(calificarReto(reto, ronda({ q1: "a", q2: "pension", q3: "b", q4: "a" }))).toBeNull();
    expect(calificarReto(reto, ronda({ q1: "a", q2: "pension", q9: "b" }))).toBeNull();
    const repetida = RondaDeReto.parse({ respuestas: [{ pregunta: "q1", respuesta: "a" }, { pregunta: "q1", respuesta: "a" }, { pregunta: "q2", respuesta: "pension" }] });
    expect(calificarReto(reto, repetida)).toBeNull();
  });

  test("solo opción múltiple y Caza el error responden", () => {
    expect(respuestaDeRetoEsCorrecta(caza, "pension")).toBe(true);
    expect(respuestaDeRetoEsCorrecta({ tipo: "regla", texto: "x" }, "x")).toBe(false);
  });

  test("el esquema del reto: ids únicos, umbral alcanzable y solo los tipos que se responden", () => {
    expect(Reto.safeParse({ titulo: "R", minutos: 3, aprobarCon: 4, preguntas: [{ id: "q", paso: om }] }).success).toBe(false);
    expect(Reto.safeParse({ titulo: "R", minutos: 3, aprobarCon: 1, preguntas: [{ id: "q", paso: om }, { id: "q", paso: om }] }).success).toBe(false);
    expect(Reto.safeParse({ titulo: "R", minutos: 3, aprobarCon: 1, preguntas: [{ id: "q", paso: { tipo: "regla", texto: "x" } }] }).success).toBe(false);
    expect(Reto.safeParse({ titulo: "R", minutos: 3, aprobarCon: 1, preguntas: [{ id: "Q 1", paso: om }] }).success).toBe(false);
  });

  test("la otra ronda: las mismas preguntas, las falladas primero y en otro orden", () => {
    const orden = ["q1", "q2", "q3", "q4", "q5"];
    expect(ordenDeOtraRonda(orden, ["q2", "q4"])).toEqual(["q4", "q2", "q5", "q3", "q1"]);
    expect(ordenDeOtraRonda(orden, ["q1", "q2"])).toEqual(["q2", "q1", "q5", "q4", "q3"]);
    expect(ordenDeOtraRonda(orden, orden)).toEqual(["q5", "q4", "q3", "q2", "q1"]);
    for (const falladas of [["q1"], ["q5"], ["q1", "q2", "q3"], ["q3"]]) {
      const otra = ordenDeOtraRonda(orden, falladas);
      expect([...otra].sort()).toEqual(orden);
      expect(otra).not.toEqual(orden);
      expect(otra.slice(0, falladas.length).sort()).toEqual([...falladas].sort());
    }
    // El límite del comentario: con grupos de una pregunta y la fallada ya primero, el orden se repite.
    expect(ordenDeOtraRonda(["a", "b"], ["a"])).toEqual(["a", "b"]);
  });
});

describe("racha", () => {
  test("sin días, 0", () => {
    expect(calcularRacha([], "2026-12-12")).toEqual({ actual: 0, mejor: 0, hoy: false });
  });
  test("varias lecciones el mismo día cuentan una vez", () => {
    expect(calcularRacha(["2026-12-12", "2026-12-12", "2026-12-12"], "2026-12-12")).toEqual({ actual: 1, mejor: 1, hoy: true });
  });
  test("días seguidos hasta hoy, en cualquier orden", () => {
    expect(calcularRacha(["2026-12-12", "2026-12-10", "2026-12-11"], "2026-12-12")).toEqual({ actual: 3, mejor: 3, hoy: true });
  });
  test("si hoy todavía no hay lección pero ayer sí, la racha sigue viva", () => {
    expect(calcularRacha(["2026-12-10", "2026-12-11"], "2026-12-12")).toEqual({ actual: 2, mejor: 2, hoy: false });
  });
  test("un día entero sin lección la reinicia; la mejor queda", () => {
    expect(calcularRacha(["2026-12-08", "2026-12-09", "2026-12-10"], "2026-12-12")).toEqual({ actual: 0, mejor: 3, hoy: false });
    expect(calcularRacha(["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-12"], "2026-12-12")).toEqual({ actual: 1, mejor: 3, hoy: true });
  });
  test("cruza meses y años", () => {
    expect(calcularRacha(["2026-12-31", "2027-01-01", "2026-12-30"], "2027-01-01").actual).toBe(3);
    expect(calcularRacha(["2028-02-28", "2028-02-29", "2028-03-01"], "2028-03-01").actual).toBe(3);
  });
  test("ignora días después de hoy y textos que no son fechas", () => {
    expect(calcularRacha(["2026-12-13", "ayer", "2026-12-12"], "2026-12-12")).toEqual({ actual: 1, mejor: 1, hoy: true });
  });
});

test("contratos: el cuerpo de terminar una lección y el estado", () => {
  expect(LeccionTerminada.safeParse({ respuestas: [{ paso: 0, bien: true, intento: 1 }] }).success).toBe(true);
  expect(LeccionTerminada.safeParse({ respuestas: [{ paso: -1, bien: true, intento: 1 }] }).success).toBe(false);
  expect(LeccionTerminada.safeParse({ respuestas: [{ paso: 0, bien: true, intento: 0 }] }).success).toBe(false);
  expect(Gamificacion.safeParse({ gotas: 0, agua: 0, racha: { actual: 0, mejor: 0, hoy: false } }).success).toBe(true);
  expect(Gamificacion.safeParse({ gotas: -5, agua: 0, racha: { actual: 0, mejor: 0, hoy: false } }).success).toBe(false);
});
