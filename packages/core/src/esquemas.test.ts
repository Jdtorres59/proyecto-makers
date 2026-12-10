import { expect, test } from "vitest";
import { EventoDeUso, Modulo, Paso, PerfilFinanciero } from "./esquemas";

test("un perfil vacío es válido: Luca empieza sin saber nada", () => {
  const vacio = { nombre: null, empresa: null, cargo: null, salario: null, diaDePago: null, fechaIngreso: null, deudas: [], meta: null, vivienda: null };
  expect(PerfilFinanciero.parse(vacio)).toEqual(vacio);
  expect(() => PerfilFinanciero.parse({ ...vacio, salario: 3_600_000.5 })).toThrow();
  expect(() => PerfilFinanciero.parse({ ...vacio, fechaIngreso: "01/10/2026" })).toThrow();
});

test("un módulo rechaza un tipo de paso que la app no sabe pintar", () => {
  const modulo = (pasos: unknown[]) => ({
    id: "prima", orden: 2, capacidad: "E", titulo: "Prima y cesantías", promesa: "Saber cuánto te llega y cuándo",
    portada: "portada-prima", medalla: "medalla-prima", publicado: false,
    lecciones: [{ id: "prima-1", titulo: "Tu primera prima", minutos: 3, pasos }],
  });
  const estimar = { tipo: "estimar", pregunta: "¿Cuánto crees que te llega?", min: 0, max: 1_800_000, paso: 50_000, respuesta: 900_000, cuenta: "3.600.000 × 90 ÷ 360" };
  expect(Modulo.parse(modulo([estimar, { tipo: "regla", texto: "La prima es medio sueldo por semestre trabajado." }])).lecciones[0]!.pasos).toHaveLength(2);
  expect(() => Modulo.parse(modulo([{ tipo: "video", url: "x" }]))).toThrow();
});

test("clasificar y simular validan su forma", () => {
  const clasificar = {
    tipo: "clasificar",
    pregunta: "¿Fijo o cambia?",
    grupos: [{ id: "fijo", texto: "Fijo" }, { id: "cambia", texto: "Cambia" }],
    tarjetas: [{ id: "arriendo", texto: "Arriendo", grupo: "fijo" }, { id: "salidas", texto: "Salidas", grupo: "cambia" }],
  };
  expect(Paso.parse(clasificar)).toEqual(clasificar);
  expect(() => Paso.parse({ ...clasificar, tarjetas: [...clasificar.tarjetas, { id: "x", texto: "X", grupo: "otro" }] })).toThrow();
  expect(() => Paso.parse({ ...clasificar, grupos: [...clasificar.grupos, { id: "tercero", texto: "Tercero" }] })).toThrow();

  const simular = {
    tipo: "simular",
    pregunta: "Mueve los años",
    variable: { etiqueta: "Años", min: 1, max: 20, paso: 1, inicial: 10 },
    etiquetas: { base: "Lo que puso", resultado: "Lo que tiene" },
    calculo: "ahorro_compuesto",
    parametros: { aporteMensual: 100_000, tasaEA: 10 },
  };
  expect(Paso.parse(simular)).toEqual(simular);
  expect(() => Paso.parse({ ...simular, calculo: "poder_de_compra" })).toThrow();
  expect(() => Paso.parse({ ...simular, variable: { ...simular.variable, inicial: 25 } })).toThrow();
});

test("los eventos de uso que registra la app son válidos y los desconocidos no", () => {
  for (const evento of [
    { name: "modulo0_terminado", properties: {} },
    { name: "modulo0_saltado", properties: { leccion: "m0-crece" } },
    { name: "transicion_camino", properties: { camino: "contar" } },
    { name: "inicio_numeros_descartado", properties: {} },
  ]) {
    expect(EventoDeUso.parse(evento)).toEqual(evento);
  }
  expect(() => EventoDeUso.parse({ name: "transicion_camino", properties: { camino: "otro" } })).toThrow();
  expect(() => EventoDeUso.parse({ name: "evento_inventado", properties: {} })).toThrow();
});
