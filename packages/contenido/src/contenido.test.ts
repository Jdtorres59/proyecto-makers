import { readFileSync } from "node:fs";
import { consultarNorma } from "@makers/conocimiento";
import {
  aportesDePension,
  CIFRAS_SIN_VERIFICAR,
  cesantias,
  curvaDeSimular,
  eventosDePlata,
  calificarReto,
  medallaConReto,
  Modulo,
  netoConAuxilio,
  netoDelMes,
  type Paso,
  type PerfilFinanciero,
  prima,
  simular,
  textoDePrediccion,
  tieneAuxilioDeTransporte,
  topeAuxilioDeTransporte,
  umbralRetencion,
  umbralSolidaridad,
} from "@makers/core";
import { describe, expect, test } from "vitest";
import { MODULOS, modulosPara, SALARIO_EJEMPLO } from "./index";
import {
  BRUTO_EJEMPLO,
  OFERTA_C,
  OFERTAS_COMPARADAS,
  OFERTAS_RETO,
  SALARIO_CON_AUXILIO,
  SALARIO_CON_SOLIDARIDAD,
  SALARIO_RETO_AUXILIO,
  SALARIO_SIN_AUXILIO,
} from "./modulos/01-desprendible";

const HOY = "2026-11-15";

// Persona ficticia por encima del tope del auxilio, para que core calcule montos.
const perfil: PerfilFinanciero = {
  nombre: "Camila",
  empresa: null,
  cargo: null,
  salario: 4_000_000,
  diaDePago: 30,
  fechaIngreso: "2026-03-01",
  deudas: [],
  meta: null,
  vivienda: "familia",
};

test("en enero, antes de cargar el salario mínimo del año, los módulos no se caen", () => {
  expect(() => modulosPara(null, "2027-01-02")).not.toThrow();
  expect(() => modulosPara(perfil, "2027-01-02")).not.toThrow();
});

describe("núcleo", () => {
  const modulos = modulosPara(null, HOY);

  test("trece módulos válidos (el 0 primero), en orden y con ids únicos", () => {
    for (const m of modulos) Modulo.parse(m);
    expect(modulos.map((m) => m.orden)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(modulos.map((m) => m.id)).size).toBe(13);
    expect(new Set(modulos.flatMap((m) => m.lecciones.map((l) => l.id))).size).toBe(modulos.flatMap((m) => m.lecciones).length);
  });

  test("portada y medalla con el nombre de DESIGN.md (orden con dos dígitos)", () => {
    for (const m of modulos) {
      expect(m.portada).toBe(`${String(m.orden).padStart(2, "0")}-${m.id}`);
      expect(m.medalla).toBe(m.portada);
    }
  });

  // Módulo 1: lo revisó Juan José Gil el 12 de diciembre de 2026 (#13). Módulo 0: lo publicó Juan David el 14 de diciembre.
  test("están publicados los módulos 0 y 1", () => {
    expect(modulos.filter((m) => m.publicado).map((m) => m.id)).toEqual(["lo-basico", "desprendible"]);
  });

  test("MODULOS se arma con la fecha de hoy", () => {
    expect(MODULOS).toHaveLength(13);
    expect(MODULOS[0]!.id).toBe("lo-basico");
  });
});

/** Literales con texto (llevan un espacio) que tienen dígitos fuera de ${}: comillas dobles y plantillas, sin lo interpolado. */
function textosConDigitos(archivo: string) {
  const fuente = readFileSync(new URL(archivo, import.meta.url), "utf8");
  const literales = [...fuente.matchAll(/"([^"\n]*)"|`([^`]*)`/g)].map((x) => (x[1] ?? x[2]!).replace(/\$\{[^}]*\}/g, ""));
  return literales.filter((t) => t.includes(" ") && /\d/.test(t));
}

const EJERCICIOS = ["opcion_multiple", "estimar", "ordenar", "repartir", "comparar", "clasificar", "simular", "voltear", "emparejar", "tocar_zona"];

describe("módulo 0: lo básico", () => {
  const m = modulosPara(null, HOY)[0]!;
  const pasos = m.lecciones.flatMap((l) => l.pasos);

  test("datos del módulo", () => {
    expect(m).toMatchObject({ id: "lo-basico", orden: 0, portada: "00-lo-basico", medalla: "00-lo-basico", publicado: true });
  });

  test("seis lecciones con ids definitivos y su escena", () => {
    const ids = ["m0-flujo", "m0-necesidad-gusto", "m0-crece", "m0-cobra", "m0-precios", "m0-tus-numeros"];
    expect(m.lecciones.map((l) => l.id)).toEqual(ids);
    expect(m.lecciones.map((l) => l.escena)).toEqual(ids.map((id) => `escenas/${id}`));
  });

  test("cada lección con idea, regla (salvo la 6) y al menos un ejercicio; una sola acción, al final de la 6", () => {
    m.lecciones.forEach((l, i) => {
      const tipos = l.pasos.map((p) => p.tipo);
      expect(tipos).toContain("idea");
      if (i < 5) expect(tipos).toContain("regla");
      expect(tipos.some((t) => EJERCICIOS.includes(t))).toBe(true);
    });
    expect(pasos.filter((p) => p.tipo === "accion")).toHaveLength(1);
    expect(m.lecciones.at(-1)!.pasos.at(-1)!.tipo).toBe("accion");
  });

  test("sin cifras escritas a mano", () => {
    expect(textosConDigitos("./modulos/00-lo-basico.ts")).toEqual([]);
  });

  test("estimar dentro del rango y con extremos sobre la grilla del paso", () => {
    const estimar = pasos.filter((p) => p.tipo === "estimar");
    // Las respuestas de interés compuesto e inflación no son redondas: la app dice cuánto se alejó la apuesta.
    expect(estimar.map((p) => p.respuesta)).toEqual([3_600_000, 19_986_386, 22_973]);
    for (const p of estimar) {
      expect(p.respuesta).toBeGreaterThanOrEqual(p.min);
      expect(p.respuesta).toBeLessThanOrEqual(p.max);
      expect(p.min % p.paso).toBe(0);
      expect(p.max % p.paso).toBe(0);
    }
  });

  test("cada estimar trae sus cifras: no pide recordar montos de pasos anteriores", () => {
    for (const p of pasos) if (p.tipo === "estimar") expect(p.pregunta).toMatch(/\$\d/);
  });

  test("cada simular es válido y su pregunta no adelanta el resultado", () => {
    // Los de años (el Módulo 0 no tiene calculadora de neto).
    const sims = pasos.filter((p) => p.tipo === "simular" && p.calculo !== "neto");
    expect(sims).toHaveLength(2);
    for (const p of sims) {
      for (const años of [p.variable.min, p.variable.inicial, p.variable.max]) {
        const r = simular(p, años);
        expect(Number.isSafeInteger(r.base) && Number.isSafeInteger(r.resultado)).toBe(true);
      }
    }
    const [ahorro, colchon] = sims;
    expect(simular(ahorro!, 20)).toEqual({ base: 24_000_000, resultado: 71_825_923 });
    expect(ahorro!.pregunta).not.toContain("$71.825.923");
    expect(simular(colchon!, 5).resultado).toBe(783_526);
    expect(simular(colchon!, 10).resultado).toBe(613_913);
    expect(colchon!.pregunta).not.toMatch(/\$613\.913|\$783\.526/);
  });

  test("las cifras del documento salen de core", () => {
    const texto = JSON.stringify(m);
    expect(netoDelMes(SALARIO_EJEMPLO, HOY)).toBe(3_864_000);
    for (const cifra of ["$3.864.000", "$4.200.000", "$51.839.538", "$19.986.386", "$774.432", "$22.973"]) {
      expect(texto).toContain(cifra);
    }
    const celular = m.lecciones[3]!.pasos.find((p) => p.tipo === "comparar")!;
    expect(celular.tipo === "comparar" && celular.caminos.map((c) => [c.total, c.cuotaMensual])).toEqual([
      [1_800_000, 1_800_000],
      [2_052_348, 171_029],
      [2_574_432, 71_512],
    ]);
    expect(texto).toContain("de ejemplo");
  });
});

describe("módulo 2: prima y cesantías", () => {
  const m = modulosPara(null, HOY)[2]!;
  const pasos = m.lecciones.flatMap((l) => l.pasos);

  test("de 3 a 5 lecciones, cada una con idea, ejercicio y regla; una acción al final", () => {
    expect(m.lecciones.length).toBeGreaterThanOrEqual(3);
    expect(m.lecciones.length).toBeLessThanOrEqual(5);
    for (const l of m.lecciones) {
      const tipos = l.pasos.map((p) => p.tipo);
      expect(tipos).toContain("idea");
      expect(tipos).toContain("regla");
      expect(tipos.some((t) => ["opcion_multiple", "estimar", "ordenar", "repartir", "comparar"].includes(t))).toBe(true);
    }
    expect(pasos.filter((p) => p.tipo === "accion")).toHaveLength(1);
    expect(m.lecciones.at(-1)!.pasos.at(-1)!.tipo).toBe("accion");
  });

  test("sin cifras escritas a mano: ningún texto del archivo lleva dígitos fuera de ${}", () => {
    expect(textosConDigitos("./modulos/02-prima-cesantias.ts")).toEqual([]);
  });

  test("las fechas y la tasa del texto salen de conocimiento", () => {
    const texto = JSON.stringify(m);
    for (const clave of ["prima_pago_junio", "prima_pago_diciembre", "intereses_cesantias_pago_enero", "cesantias_consignacion_febrero"]) {
      expect(texto).toContain(`el ${consultarNorma(clave, HOY)!.valor} de`);
    }
    expect(texto).toContain(`${consultarNorma("intereses_cesantias_tasa", HOY)!.valor} %`);
  });

  test("lo que el texto dice en palabras coincide con las cuentas de core", () => {
    // "Medio sueldo por semestre" y "un sueldo por año".
    expect(prima(SALARIO_EJEMPLO, 180)).toBe(SALARIO_EJEMPLO / 2);
    expect(cesantias(SALARIO_EJEMPLO, 360)).toBe(SALARIO_EJEMPLO);
    // El ejemplo no puede tener auxilio de transporte, que core no calcula.
    expect(tieneAuxilioDeTransporte(SALARIO_EJEMPLO, HOY)).toBe(false);
    const estimar = pasos.filter((p) => p.tipo === "estimar");
    expect(estimar.map((p) => p.respuesta)).toEqual([1_050_000, 2_800_000, 224_000]);
    for (const p of estimar) {
      expect(p.respuesta).toBeGreaterThanOrEqual(p.min);
      expect(p.respuesta).toBeLessThanOrEqual(p.max);
      expect(p.respuesta % p.paso).toBe(0);
    }
  });

  test("sin perfil, ningún paso trae montos de la persona", () => {
    expect(pasos.filter((p) => p.tipo === "idea").every((p) => p.tuyo === null)).toBe(true);
  });

  test("con perfil, la idea y el reparto usan los montos de la persona", () => {
    const suyo = modulosPara(perfil, HOY)[2]!;
    const eventos = eventosDePlata(perfil, HOY);
    const primaSuya = eventos.find((e) => e.tipo === "prima")!.monto!;
    const ideas = suyo.lecciones.flatMap((l) => l.pasos).filter((p) => p.tipo === "idea");
    expect(ideas[0]!.tuyo).toContain("$2.000.000");
    expect(primaSuya).toBe(2_000_000);
    const reparto = suyo.lecciones.flatMap((l) => l.pasos).find((p) => p.tipo === "repartir")!;
    expect(reparto.total).toBe(primaSuya);
  });

  test("con auxilio de transporte, avisa en vez de dar un monto equivocado", () => {
    const conAuxilio = modulosPara({ ...perfil, salario: 2_500_000 }, HOY)[2]!;
    const idea = conAuxilio.lecciones[0]!.pasos[0]!;
    expect(idea.tipo === "idea" && idea.tuyo).toContain("auxilio de transporte");
  });
});

/** Todos los textos que la persona lee en un paso: preguntas, tarjetas, opciones, explicaciones. */
function textosDe(paso: Paso): string[] {
  const textos: string[] = [];
  const recorrer = (v: unknown) => {
    if (typeof v === "string") textos.push(v);
    else if (Array.isArray(v)) v.forEach(recorrer);
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (!["tipo", "id", "grupo", "correcta", "calculo", "entrada", "modo", "zona", "renglon"].includes(k)) recorrer(x);
  };
  recorrer(paso);
  return textos;
}

describe("módulo 1: tu desprendible", () => {
  const m = modulosPara(null, HOY)[1]!;
  // Los pasos de las lecciones y las preguntas del reto: las reglas de tono valen para todos.
  const pasos = [...m.lecciones.flatMap((l) => l.pasos), ...(m.reto?.preguntas.map((q) => q.paso) ?? [])];
  const texto = JSON.stringify(m);
  const ejemplo = netoConAuxilio(BRUTO_EJEMPLO, HOY);

  test("candado (#13): no se publica mientras use cifras de core sin verificar como norma", () => {
    // Un módulo de la lista solo se publica cuando cada cifra existe como norma verificada en conocimiento.
    const pendientes = CIFRAS_SIN_VERIFICAR.filter((c) => (c.modulos as readonly string[]).includes(m.id) && !consultarNorma(c.norma, HOY));
    expect(pendientes).toEqual([]);
    expect(
      !m.publicado || pendientes.length === 0,
      `#13: "${m.id}" está publicado pero usa cifras sin verificar (${pendientes.map((c) => `${c.nombre} = ${c.valor}, falta la norma "${c.norma}"`).join("; ")}). Una persona las verifica y las carga en conocimiento antes de publicar.`,
    ).toBe(true);
  });

  test("datos del módulo: publicado tras la revisión de #13", () => {
    expect(m).toMatchObject({ id: "desprendible", orden: 1, portada: "01-desprendible", medalla: "01-desprendible", publicado: true });
  });

  test("cinco lecciones con ids definitivos y su escena", () => {
    const ids = ["m1-cuanto-llega", "m1-a-donde-van", "m1-excepciones", "m1-linea-por-linea", "m1-tu-neto"];
    expect(m.lecciones.map((l) => l.id)).toEqual(ids);
    expect(m.lecciones.map((l) => l.escena)).toEqual(ids.map((id) => `escenas/${id}`));
  });

  test("las pantallas del documento, en orden", () => {
    expect(m.lecciones.map((l) => l.pasos.map((p) => p.tipo))).toEqual([
      ["idea", "estimar", "idea", "idea", "clasificar", "idea"],
      ["idea", "idea", "idea", "idea", "emparejar", "clasificar", "clasificar", "idea"],
      ["idea", "voltear", "simular", "clasificar", "opcion_multiple", "idea"],
      ["idea", "tocar_zona", "idea", "idea", "tocar_zona", "tocar_zona", "tocar_zona", "idea", "checklist", "idea"],
      ["idea", "ordenar", "simular", "premium", "idea"],
    ]);
  });

  test("sin paso accion: la medalla llega al aprobar el reto (#9)", () => {
    expect(pasos.some((p) => p.tipo === "accion")).toBe(false);
    expect(medallaConReto(m)).toBe(true);
  });

  test("sin cifras escritas a mano", () => {
    expect(textosConDigitos("./modulos/01-desprendible.ts")).toEqual([]);
  });

  test("las cifras clave salen de core", () => {
    expect(ejemplo).toMatchObject({ salud: 160_000, pension: 160_000, solidaridad: 0, auxilio: 0, neto: 3_680_000 });
    expect(aportesDePension(BRUTO_EJEMPLO, HOY)).toMatchObject({ empresa: 480_000, total: 640_000 });
    expect(topeAuxilioDeTransporte(HOY)).toBe(3_501_810);
    expect(umbralSolidaridad(HOY)).toBe(7_003_620);
    expect(umbralRetencion(HOY)).toBe(4_975_530);
    expect(netoConAuxilio(OFERTAS_COMPARADAS[0], HOY).neto).toBe(3_469_095);
    expect(netoConAuxilio(OFERTAS_COMPARADAS[1], HOY).neto).toBe(3_312_000);
    for (const cifra of ["$4.000.000", "$3.680.000", "$320.000", "$160.000", "$480.000", "$640.000", "$3.501.810", "$249.095", "$7.003.620", "$4.975.530", "$3.469.095", "$3.312.000", "$92", "8 %", "12 %", "16 %", "95 UVT", "en 2026"]) {
      expect(texto).toContain(cifra);
    }
  });

  test("predicción de la lección 1: deslizador de $3.000.000 a $4.000.000, sin calificar, con gotas que cuadran", () => {
    const p = m.lecciones[0]!.pasos[1]!;
    expect(p.tipo).toBe("estimar");
    if (p.tipo !== "estimar") return;
    expect(p).toMatchObject({ min: 3_000_000, max: BRUTO_EJEMPLO, respuesta: ejemplo.neto, prediccion: true });
    expect((p.respuesta - p.min) % p.paso).toBe(0);
    expect(p.caida).toEqual({ desde: BRUTO_EJEMPLO, gotas: [{ texto: "Salud", monto: 160_000 }, { texto: "Pensión", monto: 160_000 }] });
    expect(textoDePrediccion(p, 3_600_000)).toBe("¡Casi! Tenías buen ojo.");
    expect(textoDePrediccion(p, ejemplo.neto)).toBe("¡Le pegaste! Tenías buen ojo.");
    expect(textoDePrediccion(p, 3_500_000)).toBe("Tranqui, a casi todos nos pasa. Justo para esto estamos aquí.");
  });

  test("los quices con explicación: Mito o realidad, ¿Pueden descontarme esto? y ¿Y si ganaras…?", () => {
    const conExplicacion = pasos.filter((p) => p.tipo === "clasificar" && p.grupos.length === 2);
    expect(conExplicacion.map((p) => p.tipo === "clasificar" && [p.grupos.map((g) => g.texto), p.tarjetas.map((t) => t.grupo)])).toEqual([
      [["Mito", "Realidad"], ["mito", "mito", "realidad", "mito"]],
      [["Sí", "No"], ["si", "no", "si"]],
      [["Sí", "No"], ["si", "si", "no"]],
    ]);
    for (const p of conExplicacion) if (p.tipo === "clasificar") expect(p.tarjetas.every((t) => t.explicacion)).toBe(true);
    // Las respuestas del quiz coinciden con core.
    expect(netoConAuxilio(SALARIO_CON_AUXILIO, HOY).auxilio).toBeGreaterThan(0);
    expect(netoConAuxilio(SALARIO_CON_SOLIDARIDAD, HOY).solidaridad).toBeGreaterThan(0);
    // Con $4.000.000, ni el bruto menos aportes (que es más que la base depurada) llega a 95 UVT.
    expect(netoDelMes(BRUTO_EJEMPLO, HOY)).toBeLessThan(umbralRetencion(HOY));
    const ofertas = pasos.find((p) => p.tipo === "opcion_multiple")!;
    expect(ofertas.tipo === "opcion_multiple" && ofertas.opciones.find((o) => o.id === ofertas.correcta)!.texto).toBe("$3.500.000");
  });

  test("emparejar de 3 columnas y clasificar de 3 cajas (¿Quién lo paga?)", () => {
    const emparejar = pasos.find((p) => p.tipo === "emparejar")!;
    expect(emparejar.tipo === "emparejar" && emparejar.columnas.map((c) => c.titulo)).toEqual(["Aporte", "Destino", "Para qué te sirve"]);
    const cajas = pasos.find((p) => p.tipo === "clasificar" && p.grupos.length === 3)!;
    expect(cajas.tipo === "clasificar" && cajas.tarjetas.map((t) => [t.texto, t.grupo])).toEqual([
      ["4 % de salud", "tu"],
      ["4 % de pensión", "tu"],
      ["12 % de pensión", "empresa"],
      ["16 % de pensión en total", "ambos"],
    ]);
  });

  test("calculadora de la lección 3: neto de $1.500.000 a $8.000.000 de a $50.000, con el escalón en el rango", () => {
    const sim = pasos.find((p) => p.tipo === "simular")!;
    expect(sim.tipo === "simular" && sim.calculo).toBe("neto");
    if (sim.tipo !== "simular") return;
    expect(sim.variable).toMatchObject({ min: 1_500_000, max: 8_000_000, paso: 50_000 });
    expect(sim.pregunta).toContain("$3.500.000");
    const curva = curvaDeSimular(sim, HOY);
    expect(curva).toHaveLength(131);
    expect(curva.find((x) => x.valor === 3_500_000)!.resultado).toBe(3_469_095);
    expect(curva.find((x) => x.valor === 3_550_000)!.resultado).toBe(3_266_000);
    expect(simular(sim, 4_000_000, HOY).resultado).toBe(3_680_000);
  });

  test("tono: tuteo, nunca incorrecto, solo 💧 y 🌱 (máximo 2 por pantalla), pesos con puntos de miles", () => {
    for (const p of pasos) {
      const t = textosDe(p).join(" ");
      expect(t).not.toMatch(/incorrect/i);
      expect(t).not.toMatch(/\busted\b|\bvos\b/i);
      const emojis = t.match(/\p{Extended_Pictographic}/gu) ?? [];
      expect(emojis.every((e) => e === "💧" || e === "🌱")).toBe(true);
      expect(emojis.length).toBeLessThanOrEqual(2);
      // Ningún monto sin puntos de miles ("$4000000") y nada de gotas ganadas en el texto (las pone la app).
      expect(t).not.toMatch(/\$\d{4,}/);
      expect(t).not.toMatch(/\+\s?\d+\s?gotas/i);
      expect(t).not.toMatch(/ra[ií]z/i);
    }
    // Al fallar, "Uy, casi.".
    for (const p of pasos) if (p.tipo === "opcion_multiple") expect(p.siFalla.startsWith("Uy, casi.")).toBe(true);
  });

  test("la lección 2 no habla de fondos ni regímenes de pensión", () => {
    const l2 = JSON.stringify(m.lecciones[1]);
    expect(l2).not.toMatch(/r[ée]gimen|Colpensiones|fondo privado|prima media|ahorro individual|AFP/i);
    // "Tu fondo de pensión" solo como destino del emparejar.
    expect(l2.match(/fondo de pensi[óo]n/gi)).toHaveLength(2);
  });
});

describe("módulo 1: lecciones 4 y 5, reto y cierre (issue #9)", () => {
  const m = modulosPara(null, HOY)[1]!;
  const [, , , l4, l5] = m.lecciones as [unknown, unknown, unknown, (typeof m.lecciones)[number], (typeof m.lecciones)[number]];
  const ejemplo = netoConAuxilio(BRUTO_EJEMPLO, HOY);
  const valores = (p: Paso) => (p.tipo === "tocar_zona" ? Object.fromEntries(p.documento.zonas.flatMap((z) => z.renglones.map((r) => [r.id, r.valor]))) : {});
  const pesos = (v: string) => Number(v.replace(/\D/g, ""));

  test("el desprendible ilustrado: Empresa Ejemplo S.A.S., zonas A a D y cifras de core", () => {
    const doc = l4.pasos[1]!;
    expect(doc.tipo === "tocar_zona" && doc.modo).toBe("ubicar");
    if (doc.tipo !== "tocar_zona" || doc.modo !== "ubicar") return;
    expect(doc.documento.zonas.map((z) => z.id)).toEqual(["encabezado", "devengados", "deducciones", "totales"]);
    expect(valores(doc)).toEqual({
      empresa: "Empresa Ejemplo S.A.S.", cargo: "Analista", periodo: "1 al 30 del mes", dias: "30",
      salario: "$4.000.000", auxilio: "$0 (no aplica)", "total-devengado": "$4.000.000",
      salud: "$160.000", pension: "$160.000", "total-deducciones": "$320.000", neto: "$3.680.000",
    });
    expect(doc.preguntas.map((q) => q.zona)).toEqual(["devengados", "encabezado", "deducciones", "totales"]);
    expect(doc.documento.zonas.find((z) => z.id === "deducciones")!.explicacion).toBe("Aquí está lo que se descuenta. Si ves algo que no reconoces, pregunta.");
  });

  test("Caza el error: un error en cada desprendible y lo demás cuadra con core", () => {
    const cazas = l4.pasos.filter((p) => p.tipo === "tocar_zona" && p.modo === "error");
    expect(cazas).toHaveLength(3);
    const [salud, auxilio, fondo] = cazas.map(valores);
    // 1: salud al 5 % ($200.000); el resto suma con ese error.
    expect(salud).toMatchObject({ salario: "$4.000.000", salud: "$200.000", pension: "$160.000", "total-deducciones": "$360.000", neto: "$3.640.000" });
    // 2: $2.800.000 sin el auxilio que le toca.
    expect(netoConAuxilio(SALARIO_SIN_AUXILIO, HOY).auxilio).toBe(249_095);
    expect(auxilio).toMatchObject({ salario: "$2.800.000", auxilio: "$0 (no aplica)", "total-devengado": "$2.800.000", "total-deducciones": "$224.000", neto: "$2.576.000" });
    // 3: el fondo social de $50.000 que no se firmó.
    expect(fondo).toMatchObject({ "fondo-social": "$50.000", "total-deducciones": "$370.000", neto: "$3.630.000" });
    expect(cazas.map((p) => p.tipo === "tocar_zona" && p.modo === "error" && p.error.renglon)).toEqual(["salud", "auxilio", "fondo-social"]);
    const texto = JSON.stringify(cazas);
    for (const cifra of ["4 % ($160.000)", "por debajo de $3.501.810", "te corresponden $249.095"]) expect(texto).toContain(cifra);
    // Cada documento cuadra: devengado − deducciones = neto.
    for (const v of cazas.map(valores)) expect(pesos(v["total-devengado"]!) - pesos(v["total-deducciones"]!)).toBe(pesos(v.neto!));
  });

  test("la tarjeta del IBC y la de recargos, opcional y sin porcentajes hasta que una persona los verifique", () => {
    const ideas = l4.pasos.filter((p) => p.tipo === "idea");
    expect(ideas.find((p) => p.titulo === "El IBC")!.texto).toContain("No incluye el auxilio de transporte");
    const recargos = ideas.find((p) => p.titulo === "Horas extras y recargos")!;
    expect(recargos.tipo === "idea" && recargos.opcional).toBe("Si trabajas en turnos");
    expect(recargos.texto).toContain("El recargo se suma al valor de la hora ordinaria");
    expect(recargos.texto).not.toMatch(/%|\d/);
    expect(ideas.filter((p) => p.tipo === "idea" && p.opcional)).toHaveLength(1);
  });

  test("el checklist de 5 cosas que reviso cada mes", () => {
    const lista = l4.pasos.find((p) => p.tipo === "checklist")!;
    expect(lista.tipo === "checklist" && lista.id).toBe("m1-reviso-cada-mes");
    if (lista.tipo !== "checklist") return;
    expect(lista.titulo).toBe("5 cosas que reviso cada mes");
    expect(lista.items).toHaveLength(5);
    expect(lista.items[1]!.texto).toBe("Salud y pensión están al 4 % cada una.");
    expect(lista.items[2]!.texto).toBe("Si gano hasta 2 salarios mínimos, aparece el auxilio de transporte.");
    // Un solo checklist en el contenido con ese id: es el que la API acepta guardar.
    const todas = modulosPara(null, HOY).flatMap((x) => x.lecciones.flatMap((l) => l.pasos)).filter((p) => p.tipo === "checklist");
    expect(todas).toHaveLength(1);
  });

  test("ordenar 3 ofertas por neto: C, A, B, con el cálculo al revelar", () => {
    const ordenar = l5.pasos[1]!;
    expect(ordenar.tipo).toBe("ordenar");
    if (ordenar.tipo !== "ordenar") return;
    const netos = [OFERTAS_COMPARADAS[0], OFERTAS_COMPARADAS[1], OFERTA_C].map((b) => netoConAuxilio(b, HOY).neto);
    expect(netos).toEqual([3_469_095, 3_312_000, 3_588_000]);
    expect(ordenar.ordenCorrecto).toEqual(["c", "a", "b"]);
    expect(ordenar.tarjetas.map((t) => t.detalle)).toEqual([
      "$3.500.000 − 8 % + auxilio de $249.095 = $3.469.095",
      "$3.600.000 − 8 % (sin auxilio) = $3.312.000",
      "$3.900.000 − 8 % (sin auxilio) = $3.588.000",
    ]);
    expect(ordenar.siAcierta).toContain("$157.095 menos");
    expect(ordenar.siAcierta).toContain("por $118.905");
    expect(ordenar.siFalla!.startsWith("Uy, casi.")).toBe(true);
  });

  test("Tu neto: campo con $4.000.000 de ejemplo que guarda el bruto en el perfil", () => {
    const sim = l5.pasos.find((p) => p.tipo === "simular")!;
    expect(sim).toMatchObject({ calculo: "neto", entrada: "campo", guardaEnPerfil: true, variable: { inicial: BRUTO_EJEMPLO } });
    expect(sim.tipo === "simular" && simular(sim, BRUTO_EJEMPLO, HOY).resultado).toBe(3_680_000);
    expect(sim.tipo === "simular" && sim.pregunta).toContain("usa $4.000.000 como ejemplo");
    // Solo un paso del contenido guarda el salario.
    const guardan = modulosPara(null, HOY).flatMap((x) => x.lecciones.flatMap((l) => l.pasos)).filter((p) => p.tipo === "simular" && p.calculo === "neto" && p.guardaEnPerfil);
    expect(guardan).toHaveLength(1);
  });

  test("el bonus de subir el desprendible es premium: no es un ejercicio y no bloquea", () => {
    const bonus = l5.pasos.find((p) => p.tipo === "premium")!;
    expect(bonus).toMatchObject({ titulo: "Sube tu desprendible y lo leo contigo" });
    expect(l5.pasos.at(-1)!.tipo).toBe("idea");
  });

  test("reto: 5 preguntas mezcladas, se aprueba con 4 y las respuestas salen de core", () => {
    const reto = m.reto!;
    expect(reto.aprobarCon).toBe(4);
    expect(reto.preguntas.map((q) => [q.id, q.paso.tipo])).toEqual([
      ["neto", "opcion_multiple"],
      ["retencion", "opcion_multiple"],
      ["auxilio", "opcion_multiple"],
      ["pension", "tocar_zona"],
      ["ofertas", "opcion_multiple"],
    ]);
    const [neto, , auxilio, pension, ofertas] = reto.preguntas.map((q) => q.paso);
    expect(neto!.tipo === "opcion_multiple" && neto!.opciones.map((o) => o.texto)).toEqual(["$3.680.000", "$3.840.000", "$3.360.000", "$4.000.000"]);
    expect(neto!.tipo === "opcion_multiple" && neto!.correcta).toBe("neto");
    expect(netoConAuxilio(SALARIO_RETO_AUXILIO, HOY).auxilio).toBeGreaterThan(0);
    expect(auxilio!.tipo === "opcion_multiple" && auxilio!.correcta).toBe("verdadero");
    // El siFalla sale de la respuesta correcta, no escrito a mano.
    expect(auxilio!.tipo === "opcion_multiple" && auxilio!.siFalla).toBe("Uy, casi. Es verdadero: estás por debajo de $3.501.810, el tope de 2 salarios mínimos.");
    expect(valores(pension!)).toMatchObject({ salario: "$4.000.000", salud: "$160.000", pension: "$120.000" });
    expect(pension!.tipo === "tocar_zona" && pension!.modo === "error" && pension!.error.renglon).toBe("pension");
    expect(OFERTAS_RETO.map((b) => netoConAuxilio(b, HOY).neto)).toEqual([3_423_095, 3_266_000]);
    expect(ofertas!.tipo === "opcion_multiple" && ofertas!.correcta).toBe("a");
    expect(JSON.stringify(ofertas)).toContain("$3.423.095 contra $3.266.000");
    // Con las respuestas correctas, 5 de 5; con dos falladas, no aprueba.
    const correctas = reto.preguntas.map((q) => ({
      pregunta: q.id,
      respuesta: q.paso.tipo === "opcion_multiple" ? q.paso.correcta : q.paso.tipo === "tocar_zona" && q.paso.modo === "error" ? q.paso.error.renglon : "",
    }));
    expect(calificarReto(reto, { respuestas: correctas })).toEqual({ aciertos: 5, de: 5, aprobado: true, falladas: [] });
    const dosMal = correctas.map((r, i) => (i < 2 ? { ...r, respuesta: "otra" } : r));
    expect(calificarReto(reto, { respuestas: dosMal })).toMatchObject({ aciertos: 3, aprobado: false, falladas: ["neto", "retencion"] });
  });

  test("cierre del módulo: el texto de la sección 7, sin raíces, y lo que viene es prima y cesantías", () => {
    expect(m.cierre).toContain("primera hoja 🌱");
    // "Tu neto quedó guardado" lo dice la pantalla solo si hay neto: el contenido no lo promete.
    expect(m.cierre).not.toContain("neto quedó guardado");
    expect(m.cierre).toContain("prima y cesantías");
    expect(m.cierre).not.toMatch(/ra[ií]z|incorrect/i);
    expect((m.cierre!.match(/\p{Extended_Pictographic}/gu) ?? []).length).toBeLessThanOrEqual(2);
    expect(modulosPara(null, HOY).find((x) => x.orden === m.orden + 1)!.id).toBe("prima-cesantias");
  });
});
