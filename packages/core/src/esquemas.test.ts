import { expect, test } from "vitest";
import { ChecklistGuardada, EventoDeUso, Leccion, Modulo, Paso, PerfilFinanciero, ResultadoDeReto, RetoSinLecciones, RondaDeReto, RondaEmpezada } from "./esquemas";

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
  // Una tercera caja vale, pero necesita al menos una tarjeta.
  expect(() => Paso.parse({ ...clasificar, grupos: [...clasificar.grupos, { id: "tercero", texto: "Tercero" }] })).toThrow();
  expect(() => Paso.parse({ ...clasificar, grupos: [clasificar.grupos[0]] })).toThrow();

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

test("los eventos de medición del issue #10 validan su forma", () => {
  const validos = [
    { name: "leccion_terminada", properties: { modulo: "desprendible", leccion: "m1-neto", aciertos: 7, intentos: 9, segundos: 184, repetida: false } },
    { name: "prediccion_neto", properties: { modulo: "desprendible", leccion: "m1-neto", predicho: 3_100_000, real: 3_312_000 } },
    { name: "modulo_terminado", properties: { modulo: "lo-basico" } },
    { name: "reto_terminado", properties: { modulo: "desprendible", aciertos: 4, de: 5, ronda: 1 } },
    { name: "recomendacion_vista", properties: { modulo: "prima" } },
    { name: "recomendacion_abierta", properties: { modulo: "prima" } },
    { name: "microleccion_terminada", properties: { microleccion: "repaso-neto", modulo: "desprendible", aciertos: 2, intentos: 3, segundos: 40 } },
  ];
  for (const evento of validos) expect(EventoDeUso.parse(evento)).toEqual(evento);

  const leccion = validos[0]!.properties;
  for (const malo of [
    { name: "leccion_terminada", properties: { ...leccion, aciertos: 10 } }, // más aciertos que intentos
    { name: "leccion_terminada", properties: { ...leccion, segundos: -1 } },
    { name: "leccion_terminada", properties: { ...leccion, intentos: 2.5 } },
    { name: "leccion_terminada", properties: { modulo: "desprendible", leccion: "m1-neto", aciertos: 1, intentos: 1, segundos: 3 } }, // sin repetida
    { name: "prediccion_neto", properties: { modulo: "desprendible", leccion: "m1-neto", predicho: "3100000", real: 3_312_000 } },
    { name: "prediccion_neto", properties: { modulo: "desprendible", leccion: "m1-neto", predicho: 3_100_000.5, real: 3_312_000 } },
    { name: "prediccion_neto", properties: { predicho: 3_100_000, real: 3_312_000 } },
    { name: "modulo_terminado", properties: {} },
    { name: "modulo_terminado", properties: { modulo: "" } },
    { name: "reto_terminado", properties: { modulo: "desprendible", aciertos: 6, de: 5, ronda: 1 } },
    { name: "reto_terminado", properties: { modulo: "desprendible", aciertos: 3, de: 5, ronda: 0 } },
    { name: "recomendacion_abierta", properties: {} },
    { name: "microleccion_terminada", properties: { microleccion: "repaso-neto", modulo: "desprendible", aciertos: 4, intentos: 3, segundos: 40 } },
  ]) {
    expect(() => EventoDeUso.parse(malo), JSON.stringify(malo)).toThrow();
  }
});

test("clasificar acepta tres cajas (Tú / Tu empresa / Ambos) y no cuatro", () => {
  const tres = {
    tipo: "clasificar",
    pregunta: "¿Quién lo paga?",
    grupos: [{ id: "tu", texto: "Tú" }, { id: "empresa", texto: "Tu empresa" }, { id: "ambos", texto: "Ambos" }],
    tarjetas: [
      { id: "arl", texto: "ARL", grupo: "empresa" },
      { id: "salud", texto: "Salud", grupo: "ambos" },
      { id: "solidaridad", texto: "Fondo de Solidaridad", grupo: "tu" },
    ],
  };
  expect(Paso.parse(tres)).toEqual(tres);
  expect(() => Paso.parse({ ...tres, grupos: [...tres.grupos, { id: "nadie", texto: "Nadie" }] })).toThrow();
  expect(() => Paso.parse({ ...tres, tarjetas: [...tres.tarjetas, { id: "arl", texto: "Repetida", grupo: "tu" }] })).toThrow();
});

test("estimar puede ser una predicción que no se califica", () => {
  const prediccion = { tipo: "estimar", pregunta: "¿Cuánto te llega de $3.600.000?", min: 2_000_000, max: 3_600_000, paso: 50_000, respuesta: 3_312_000, cuenta: "3.600.000 − 8 %", prediccion: true };
  expect(Paso.parse(prediccion)).toEqual(prediccion);
  expect(() => Paso.parse({ ...prediccion, prediccion: "si" })).toThrow();
});

test("voltear: tarjetas con frente y reverso, ids sin repetir", () => {
  const voltear = {
    tipo: "voltear",
    pregunta: "Voltea cada tarjeta",
    tarjetas: [{ id: "devengado", frente: "Devengado", reverso: "Lo que ganaste antes de descuentos." }],
  };
  expect(Paso.parse(voltear)).toEqual(voltear);
  expect(() => Paso.parse({ ...voltear, tarjetas: [] })).toThrow();
  expect(() => Paso.parse({ ...voltear, tarjetas: [...voltear.tarjetas, voltear.tarjetas[0]] })).toThrow();
  expect(() => Paso.parse({ ...voltear, tarjetas: [{ id: "x", frente: "X", reverso: "" }] })).toThrow();
});

test("emparejar: dos o tres columnas y cada elemento en una sola pareja", () => {
  const emparejar = {
    tipo: "emparejar",
    pregunta: "Une cada aporte con su destino y para qué sirve",
    columnas: [
      { titulo: "Aporte", elementos: [{ id: "salud", texto: "4 % salud" }, { id: "pension", texto: "4 % pensión" }] },
      { titulo: "Destino", elementos: [{ id: "eps", texto: "EPS" }, { id: "fondo", texto: "Fondo de pensiones" }] },
      { titulo: "Para qué", elementos: [{ id: "citas", texto: "Citas y medicamentos" }, { id: "vejez", texto: "Tu vejez" }] },
    ],
    parejas: [["salud", "eps", "citas"], ["pension", "fondo", "vejez"]],
  };
  expect(Paso.parse(emparejar)).toEqual(emparejar);
  const dos = { ...emparejar, columnas: emparejar.columnas.slice(0, 2), parejas: [["salud", "eps"], ["pension", "fondo"]] };
  expect(Paso.parse(dos)).toEqual(dos);
  // Cuatro columnas, una sola, una pareja que repite un elemento, una pareja corta y un id que no existe.
  expect(() => Paso.parse({ ...emparejar, columnas: [...emparejar.columnas, emparejar.columnas[0]] })).toThrow();
  expect(() => Paso.parse({ ...emparejar, columnas: emparejar.columnas.slice(0, 1), parejas: [["salud"], ["pension"]] })).toThrow();
  expect(() => Paso.parse({ ...emparejar, parejas: [["salud", "eps", "citas"], ["salud", "fondo", "vejez"]] })).toThrow();
  expect(() => Paso.parse({ ...emparejar, parejas: [["salud", "eps"], ["pension", "fondo", "vejez"]] })).toThrow();
  expect(() => Paso.parse({ ...emparejar, parejas: [["salud", "eps", "citas"], ["pension", "fondo", "otro"]] })).toThrow();
});

test("tocar_zona: cada pregunta y cada error apuntan a algo que existe", () => {
  const documento = {
    titulo: "Desprendible de Valentina",
    zonas: [
      { id: "encabezado", nombre: "Encabezado", explicacion: "Quién te paga y qué periodo es.", renglones: [{ id: "periodo", etiqueta: "Periodo", valor: "1 al 30 de noviembre" }] },
      { id: "devengados", nombre: "Devengados", explicacion: "Lo que ganaste.", renglones: [{ id: "basico", etiqueta: "Salario básico", valor: "$3.500.000" }] },
      { id: "deducciones", nombre: "Deducciones", explicacion: "Lo que te descuentan.", renglones: [{ id: "salud", etiqueta: "Salud 4 %", valor: "$160.000" }] },
      { id: "totales", nombre: "Totales", explicacion: "Lo que te llega.", renglones: [{ id: "neto", etiqueta: "Neto a pagar", valor: "$3.429.095" }] },
    ],
  };
  const ubicar = { tipo: "tocar_zona", modo: "ubicar", documento, preguntas: [{ id: "q1", pregunta: "Toca dónde está lo que te descuentan", zona: "deducciones" }] };
  expect(Paso.parse(ubicar)).toEqual(ubicar);
  expect(() => Paso.parse({ ...ubicar, preguntas: [{ id: "q1", pregunta: "¿Y el auxilio?", zona: "auxilio" }] })).toThrow();

  const error = {
    tipo: "tocar_zona",
    modo: "error",
    pregunta: "Este desprendible tiene un error. Cázalo.",
    documento,
    error: { zona: "deducciones", renglon: "salud", explicacion: "Salud es 4 % de $3.500.000: $140.000, no $160.000." },
  };
  expect(Paso.parse(error)).toEqual(error);
  expect(() => Paso.parse({ ...error, error: { ...error.error, zona: "firmas" } })).toThrow();
  // El renglón existe, pero en otra zona.
  expect(() => Paso.parse({ ...error, error: { ...error.error, renglon: "neto" } })).toThrow();
  // Zonas con id repetido y un modo que no existe.
  expect(() => Paso.parse({ ...ubicar, documento: { ...documento, zonas: [...documento.zonas, documento.zonas[0]] } })).toThrow();
  expect(() => Paso.parse({ ...ubicar, modo: "adivinar" })).toThrow();
});

test("simular con cálculo neto: deslizador en pesos de $1.500.000 a $8.000.000", () => {
  const neto = {
    tipo: "simular",
    pregunta: "Mueve el salario y mira cuánto te llega",
    calculo: "neto",
    parametros: {},
    variable: { etiqueta: "Salario bruto", min: 1_500_000, max: 8_000_000, paso: 50_000, inicial: 3_500_000 },
    etiquetas: { base: "Bruto", resultado: "Te llega" },
  };
  expect(Paso.parse(neto)).toEqual(neto);
  expect(() => Paso.parse({ ...neto, variable: { ...neto.variable, inicial: 3_525_000 } })).toThrow();
  expect(() => Paso.parse({ ...neto, variable: { ...neto.variable, min: 0 } })).toThrow();
  expect(() => Paso.parse({ ...neto, variable: { ...neto.variable, min: 1, paso: 1, inicial: 1 } })).toThrow();
  expect(() => Paso.parse({ ...neto, parametros: { monto: 5 } })).toThrow();
});

test("simular neto con campo: la persona escribe su salario (lección 5, Tu neto)", () => {
  const tuNeto = {
    tipo: "simular",
    pregunta: "Escribe tu salario bruto",
    calculo: "neto",
    parametros: {},
    entrada: "campo",
    variable: { etiqueta: "Tu salario bruto", min: 1_500_000, max: 8_000_000, paso: 50_000, inicial: 4_000_000 },
    etiquetas: { base: "Bruto", resultado: "Te llega" },
  };
  expect(Paso.parse(tuNeto)).toEqual(tuNeto);
  expect(Paso.parse({ ...tuNeto, entrada: "deslizador" })).toEqual({ ...tuNeto, entrada: "deslizador" });
  expect(() => Paso.parse({ ...tuNeto, entrada: "teclado" })).toThrow();
});

test("una lección no cobra agua: costoAgua es 0 o no viene", () => {
  const leccion = { id: "m1-1", titulo: "Tu sueldo no es lo que te llega", minutos: 3, pasos: [{ tipo: "regla", texto: "El neto es lo que llega." }] };
  expect(Leccion.parse(leccion)).toEqual(leccion);
  expect(Leccion.parse({ ...leccion, costoAgua: 0 }).costoAgua).toBe(0);
  expect(() => Leccion.parse({ ...leccion, costoAgua: 5 })).toThrow();
});

test("clasificar acepta una explicación por tarjeta (Mito o realidad, Sí o No)", () => {
  const mito = {
    tipo: "clasificar",
    pregunta: "¿Mito o realidad?",
    grupos: [{ id: "mito", texto: "Mito" }, { id: "realidad", texto: "Realidad" }],
    tarjetas: [
      { id: "bruto", texto: "Lo del contrato es lo que me llega.", grupo: "mito", explicacion: "Eso es el bruto." },
      { id: "devengado", texto: "Devengado es lo que ganas.", grupo: "realidad", explicacion: "Así se lee un desprendible." },
    ],
  };
  expect(Paso.parse(mito)).toEqual(mito);
  expect(() => Paso.parse({ ...mito, tarjetas: [{ ...mito.tarjetas[0], explicacion: "" }, mito.tarjetas[1]] })).toThrow();
});

test("estimar de predicción: textos por cercanía y revelación con gotas", () => {
  const base = { tipo: "estimar", pregunta: "¿Cuánto te llega?", min: 3_000_000, max: 4_000_000, paso: 10_000, respuesta: 3_680_000, cuenta: "Te llegan $3.680.000." };
  const cercania = { margen: 100_000, cerca: "¡Casi!", lejos: "Tranqui." };
  const caida = { desde: 4_000_000, gotas: [{ texto: "Salud", monto: 160_000 }, { texto: "Pensión", monto: 160_000 }] };
  const prediccion = { ...base, prediccion: true, cercania, caida };
  expect(Paso.parse(prediccion)).toEqual(prediccion);
  // cercania sin predicción no tiene sentido: un estimar calificado ya dice qué tan cerca quedó.
  expect(() => Paso.parse({ ...base, cercania })).toThrow();
  // Las gotas tienen que cuadrar: 4.000.000 − 160.000 − 150.000 no es 3.680.000.
  expect(() => Paso.parse({ ...prediccion, caida: { ...caida, gotas: [caida.gotas[0], { texto: "Pensión", monto: 150_000 }] } })).toThrow();
  expect(() => Paso.parse({ ...prediccion, cercania: { ...cercania, margen: 0 } })).toThrow();
  expect(Paso.parse({ ...prediccion, cercania: { ...cercania, exacto: "¡Le pegaste!" } })).toBeTruthy();
  // caida tampoco va en un estimar calificado.
  expect(() => Paso.parse({ ...base, caida })).toThrow();
  // A lo sumo 3 gotas (cuadrando con la respuesta).
  const cuatro = { desde: 4_000_000, gotas: [80_000, 80_000, 80_000, 80_000].map((monto, i) => ({ texto: `G${i}`, monto })) };
  expect(() => Paso.parse({ ...prediccion, caida: cuatro })).toThrow();
  const tres = { desde: 4_000_000, gotas: [160_000, 80_000, 80_000].map((monto, i) => ({ texto: `G${i}`, monto })) };
  expect(Paso.parse({ ...prediccion, caida: tres })).toBeTruthy();
});

test("checklist (lección 4): ítems con ids únicos y un id que la API acepta en la ruta", () => {
  const lista = { tipo: "checklist", id: "m1-reviso-cada-mes", titulo: "5 cosas que reviso cada mes", texto: "Guárdala", items: [{ id: "dias", texto: "Los días pagados" }, { id: "neto", texto: "El neto" }] };
  expect(Paso.parse(lista)).toEqual(lista);
  expect(Paso.safeParse({ ...lista, items: [] }).success).toBe(false);
  expect(Paso.safeParse({ ...lista, items: [lista.items[0], lista.items[0]] }).success).toBe(false);
  expect(Paso.safeParse({ ...lista, id: "Con espacios" }).success).toBe(false);
  expect(ChecklistGuardada.safeParse({ id: "m1-reviso-cada-mes", guardadaEn: "2026-12-12T15:00:00.000Z" }).success).toBe(true);
});

test("premium (lección 5): una tarjeta con título, texto y botón, que no hace nada", () => {
  expect(Paso.safeParse({ tipo: "premium", titulo: "Sube tu desprendible", texto: "Lo leo contigo", boton: "Subir mi desprendible" }).success).toBe(true);
  expect(Paso.safeParse({ tipo: "premium", titulo: "Sube tu desprendible", texto: "", boton: "Subir" }).success).toBe(false);
});

test("idea opcional, ordenar con cálculo al revelar y Tu neto que guarda el bruto", () => {
  expect(Paso.safeParse({ tipo: "idea", titulo: "Recargos", texto: "…", tuyo: null, opcional: "Si trabajas en turnos" }).success).toBe(true);
  const ordenar = {
    tipo: "ordenar",
    pregunta: "Ordena",
    tarjetas: [{ id: "a", texto: "A", detalle: "A − 8 %" }, { id: "b", texto: "B" }],
    ordenCorrecto: ["a", "b"],
    siAcierta: "Eso",
    siFalla: "Uy, casi.",
  };
  expect(Paso.parse(ordenar)).toEqual(ordenar);
  const neto = {
    tipo: "simular", pregunta: "Tu neto", calculo: "neto", parametros: {}, entrada: "campo", guardaEnPerfil: true,
    variable: { etiqueta: "Salario bruto", min: 1_500_000, max: 8_000_000, paso: 50_000, inicial: 4_000_000 },
    etiquetas: { base: "Salario bruto", resultado: "Te llega" },
  };
  expect(Paso.safeParse(neto).success).toBe(true);
  // Solo el modo campo guarda: el deslizador de la lección 3 es para explorar.
  expect(Paso.safeParse({ ...neto, entrada: "deslizador" }).success).toBe(false);
  expect(Paso.safeParse({ ...neto, entrada: undefined }).success).toBe(false);
});

test("módulo con reto: preguntas de opción múltiple o Caza el error, y la ronda que manda la app", () => {
  const om = { tipo: "opcion_multiple", pregunta: "¿?", opciones: [{ id: "a", texto: "A" }, { id: "b", texto: "B" }], correcta: "a", siAcierta: "Eso", siFalla: "Uy, casi." };
  const modulo = {
    id: "desprendible", orden: 1, capacidad: "E", titulo: "Tu desprendible", promesa: "…", portada: "01-desprendible", medalla: "01-desprendible", publicado: false,
    lecciones: [{ id: "m1-a", titulo: "A", minutos: 3, pasos: [{ tipo: "regla", texto: "x" }] }],
    reto: { titulo: "Tu primer desprendible", minutos: 3, aprobarCon: 1, preguntas: [{ id: "q1", paso: om }] },
    cierre: "¡Mira!",
  };
  expect(Modulo.parse(modulo).reto!.preguntas).toHaveLength(1);
  expect(Modulo.safeParse({ ...modulo, reto: { ...modulo.reto, aprobarCon: 2 } }).success).toBe(false);
  expect(Modulo.safeParse({ ...modulo, reto: { ...modulo.reto, preguntas: [{ id: "q1", paso: { tipo: "idea", titulo: "x", texto: "y", tuyo: null } }] } }).success).toBe(false);
  expect(RondaDeReto.safeParse({ respuestas: [{ pregunta: "q1", respuesta: "a" }] }).success).toBe(true);
  // La app ya no manda cuántos acertó: solo las respuestas.
  expect(RondaDeReto.safeParse({ aciertos: 5, de: 5 }).success).toBe(false);
  expect(RondaDeReto.safeParse({ respuestas: [] }).success).toBe(false);
  expect(RondaEmpezada.safeParse({ ronda: 1 }).success).toBe(true);
  expect(RondaEmpezada.safeParse({ ronda: 0 }).success).toBe(false);
  expect(RetoSinLecciones.safeParse({ error: "x", faltan: ["m1-tu-neto"] }).success).toBe(true);
  expect(RetoSinLecciones.safeParse({ error: "x", faltan: [] }).success).toBe(false);
  const resultado = {
    aprobado: true, aciertos: 4, de: 5, ronda: 1, falladas: ["q3"], ganadas: { reto: 50, perfecto: 0, total: 50 }, gotasDelModulo: 170,
    estado: { gotas: 170, agua: 0, racha: { actual: 1, mejor: 1, hoy: true } }, progreso: { leccionesTerminadas: [], medallas: ["desprendible"] },
  };
  expect(ResultadoDeReto.parse(resultado)).toEqual(resultado);
});
