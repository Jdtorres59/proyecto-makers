import { expect, test } from "vitest";
import type { Leccion } from "./esquemas";
import { medicionDeLeccion, segundosEntre } from "./medicion";

/** idea (no se califica), opción múltiple, estimar de predicción (no), clasificar de dos tarjetas. */
const leccion: Leccion = {
  id: "prueba",
  titulo: "Prueba",
  minutos: 3,
  pasos: [
    { tipo: "idea", titulo: "Idea", texto: "Texto", tuyo: null },
    { tipo: "opcion_multiple", pregunta: "¿?", opciones: [{ id: "a", texto: "A" }, { id: "b", texto: "B" }], correcta: "a", siAcierta: "Eso", siFalla: "Uy" },
    { tipo: "estimar", pregunta: "¿Cuánto?", min: 0, max: 100, paso: 10, respuesta: 50, cuenta: "50", prediccion: true },
    {
      tipo: "clasificar",
      pregunta: "Ordena",
      grupos: [{ id: "g1", texto: "Uno" }, { id: "g2", texto: "Dos" }],
      tarjetas: [{ id: "t1", texto: "T1", grupo: "g1" }, { id: "t2", texto: "T2", grupo: "g2" }],
    },
  ],
};

test("aciertos e intentos cuentan respuestas de pasos calificados, pieza por pieza", () => {
  expect(medicionDeLeccion(leccion, [])).toEqual({ aciertos: 0, intentos: 0 });
  const respuestas = [
    { paso: 1, bien: false, intento: 1 },
    { paso: 1, bien: true, intento: 2 },
    { paso: 3, bien: true, intento: 1 },
    { paso: 3, bien: false, intento: 2 },
    { paso: 3, bien: true, intento: 3 },
  ];
  expect(medicionDeLeccion(leccion, respuestas)).toEqual({ aciertos: 3, intentos: 5 });
});

test("se ignoran respuestas a pasos que no se califican o no existen", () => {
  const respuestas = [
    { paso: 0, bien: true, intento: 1 },
    { paso: 2, bien: true, intento: 1 },
    { paso: 9, bien: true, intento: 1 },
    { paso: 1, bien: true, intento: 1 },
  ];
  expect(medicionDeLeccion(leccion, respuestas)).toEqual({ aciertos: 1, intentos: 1 });
});

test("segundos redondeados y nunca negativos", () => {
  expect(segundosEntre(1_000, 64_400)).toBe(63);
  expect(segundosEntre(1_000, 1_499)).toBe(0);
  expect(segundosEntre(5_000, 1_000)).toBe(0);
});
