import { z } from "zod";

/**
 * Una norma colombiana con cifra. Toda cifra legal que el producto muestre sale de aquí,
 * nunca de la memoria del modelo. Agregar o cambiar una entrada exige fuente y verificación humana.
 */
export const Norma = z.object({
  clave: z.string().regex(/^[a-z0-9_]+$/),
  nombre: z.string().min(1),
  valor: z.number(),
  /** "dia": día del mes que fija la norma; el mes va en la clave y en el nombre. "uvt": cuántas UVT (se multiplica por la norma `uvt`). */
  unidad: z.enum(["COP", "porcentaje", "dia", "uvt"]),
  fuente: z.string().min(1),
  url: z.url(),
  vigenteDesde: z.iso.date(),
  /** null cuando la norma no trae fecha de fin. */
  vigenteHasta: z.iso.date().nullable(),
  verificadoPor: z.string().min(1),
  verificadoEl: z.iso.date(),
  nota: z.string().optional(),
});
export type Norma = z.infer<typeof Norma>;

export const NORMAS: Norma[] = z.array(Norma).parse([
  {
    clave: "smmlv",
    nombre: "Salario mínimo mensual legal vigente",
    valor: 1_750_905,
    unidad: "COP",
    fuente: "Decreto 1469 de 2025; mismo valor en el Decreto 0159 de 2026 (Diario Oficial 53.403)",
    url: "https://normativa.colpensiones.gov.co/colpens/compilacion/docs/decreto_0159_2026.htm",
    vigenteDesde: "2026-01-01",
    vigenteHasta: "2026-12-31",
    verificadoPor: "Claude, contra la compilación normativa de Colpensiones",
    verificadoEl: "2026-11-14",
    nota: "El Consejo de Estado suspendió el Decreto 1469 y el Gobierno expidió el 0159 con el mismo valor. El estado jurídico final de ambos decretos no se revisó; la cifra no cambió.",
  },
  {
    clave: "auxilio_transporte",
    nombre: "Auxilio de transporte mensual (para quien gana hasta 2 salarios mínimos)",
    valor: 249_095,
    unidad: "COP",
    fuente: "Decreto 1470 de 2025 (29 de diciembre de 2025). Ley 15 de 1959 y Ley 1/1963: se paga a quien devenga hasta dos salarios mínimos",
    url: "https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1470_2025.htm",
    vigenteDesde: "2026-01-01",
    vigenteHasta: "2026-12-31",
    verificadoPor: "Juan José Gil, contra el Decreto 1470 de 2025",
    verificadoEl: "2026-12-11",
    nota: "La suspensión del Consejo de Estado fue sobre el decreto del salario mínimo (1469); según la prensa de enero de 2026 el auxilio siguió vigente. Confirmar al cargar 2027.",
  },
  {
    clave: "uvt",
    nombre: "Unidad de Valor Tributario (UVT)",
    valor: 52_374,
    unidad: "COP",
    fuente: "Resolución DIAN 000238 de 2025: UVT para el año gravable 2026",
    url: "https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0238_2025.htm",
    vigenteDesde: "2026-01-01",
    vigenteHasta: "2026-12-31",
    verificadoPor: "Juan José Gil, contra la Resolución DIAN 000238 de 2025",
    verificadoEl: "2026-12-11",
  },
  {
    clave: "aporte_salud_empleado",
    nombre: "Aporte a salud a cargo del empleado",
    valor: 4,
    unidad: "porcentaje",
    fuente: "Ley 1122 de 2007, art. 10 (modifica el art. 204 de la Ley 100 de 1993): 12,5 % en total, 4 % a cargo del empleado",
    url: "http://www.secretariasenado.gov.co/senado/basedoc/ley_1122_2007.html",
    vigenteDesde: "2007-01-01",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
  },
  {
    clave: "aporte_pension_empleado",
    nombre: "Aporte a pensión a cargo del empleado",
    valor: 4,
    unidad: "porcentaje",
    fuente: "Decreto 4982 de 2007, art. 1 (cotización del 16 % desde 2008) y Ley 797 de 2003, art. 7 (el trabajador paga el 25 % de la cotización): 16 % × 25 % = 4 %",
    url: "https://normativa.colpensiones.gov.co/colpens/compilacion/docs/decreto_4982_2007.htm",
    vigenteDesde: "2008-01-01",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
    nota: "El 75/25 se leyó en http://www.secretariasenado.gov.co/senado/basedoc/ley_0797_2003.html. La Ley 2381 de 2024 (art. 20) mantiene 16 % y 25 % para el trabajador; según la nota del Senado, sus artículos exequibles rigen desde el 1 de abril de 2027 (Sentencia C-264-26).",
  },
  {
    clave: "cotizacion_pension_total",
    nombre: "Cotización total a pensión (trabajador más empresa)",
    valor: 16,
    unidad: "porcentaje",
    fuente: "Decreto 4982 de 2007, art. 1: la cotización al Sistema General de Pensiones es del 16 % del ingreso base desde 2008. La empresa pone el 75 % y el trabajador el 25 % (Ley 797 de 2003, art. 7)",
    url: "https://normativa.colpensiones.gov.co/colpens/compilacion/docs/decreto_4982_2007.htm",
    vigenteDesde: "2008-01-01",
    vigenteHasta: null,
    verificadoPor: "Juan José Gil (JuanJo), revisión del Módulo 1",
    verificadoEl: "2026-12-12",
    nota: "La Ley 2381 de 2024 (art. 20) mantiene el 16 %; según la nota del Senado, sus artículos exequibles rigen desde el 1 de abril de 2027 (Sentencia C-264-26). Revisar al cargar 2027.",
  },
  {
    clave: "retencion_umbral_uvt",
    nombre: "Base gravable mensual desde la que empieza la retención en la fuente por salarios",
    valor: 95,
    unidad: "uvt",
    fuente: "Estatuto Tributario, art. 383: la tabla de retención para pagos laborales tarifa 0 % hasta 95 UVT de base gravable mensual depurada",
    url: "http://www.secretariasenado.gov.co/senado/basedoc/estatuto_tributario_pr015.html",
    vigenteDesde: "2019-01-01",
    vigenteHasta: null,
    verificadoPor: "Juan José Gil (JuanJo), revisión del Módulo 1",
    verificadoEl: "2026-12-12",
    nota: "Se mide sobre la base depurada (salario menos aportes y deducciones permitidas), no sobre el bruto. El aviso de la calculadora (137,5 UVT de bruto) es una aproximación aparte.",
  },
  {
    clave: "fondo_solidaridad_pensional",
    nombre: "Aporte adicional al Fondo de Solidaridad Pensional desde 4 salarios mínimos",
    valor: 1,
    unidad: "porcentaje",
    fuente: "Ley 797 de 2003, art. 8 (modifica el art. 27 de la Ley 100 de 1993): 1 % adicional para bases iguales o superiores a 4 SMMLV",
    url: "http://www.secretariasenado.gov.co/senado/basedoc/ley_0797_2003.html",
    vigenteDesde: "2003-01-29",
    // La Ley 2381 de 2024 cambia la escala (1,5 % desde 4 SMMLV) a partir del 1 de abril de 2027; esa escala no se cargó.
    vigenteHasta: "2027-03-31",
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
    nota: "Desde 16 SMMLV hay un aporte adicional escalonado (0,2 % a 1 %) que no está cargado: las cuentas de core no calculan el neto por encima de 16 SMMLV.",
  },
  {
    clave: "prima_pago_junio",
    nombre: "Último día para pagar la prima del primer semestre (junio)",
    valor: 30,
    unidad: "dia",
    fuente: "Código Sustantivo del Trabajo, art. 306 (modificado por la Ley 1788 de 2016): 30 días de salario por año, la mitad máximo el 30 de junio",
    url: "http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo_pr010.html",
    vigenteDesde: "2016-07-07",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
  },
  {
    clave: "prima_pago_diciembre",
    nombre: "Último día para pagar la prima del segundo semestre (diciembre)",
    valor: 20,
    unidad: "dia",
    fuente: "Código Sustantivo del Trabajo, art. 306 (modificado por la Ley 1788 de 2016): la otra mitad a más tardar los primeros veinte días de diciembre",
    url: "http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo_pr010.html",
    vigenteDesde: "2016-07-07",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
  },
  {
    clave: "cesantias_consignacion_febrero",
    nombre: "Último día para consignar las cesantías del año anterior en el fondo (febrero)",
    valor: 14,
    unidad: "dia",
    fuente: "Ley 50 de 1990, art. 99, numeral 3: se consignan antes del 15 de febrero del año siguiente. Cesantía de un mes de salario por año: Código Sustantivo del Trabajo, art. 249",
    url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=281",
    vigenteDesde: "1991-01-01",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
    nota: "La norma dice antes del 15 de febrero, por eso el último día es el 14. El art. 249 se leyó en http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo_pr008.html",
  },
  {
    clave: "intereses_cesantias_tasa",
    nombre: "Intereses sobre las cesantías, por año",
    valor: 12,
    unidad: "porcentaje",
    fuente: "Ley 50 de 1990, art. 99, numeral 2: intereses legales del 12 % anual o proporcionales por fracción",
    url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=281",
    vigenteDesde: "1991-01-01",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
  },
  {
    clave: "intereses_cesantias_pago_enero",
    nombre: "Último día para pagar los intereses de cesantías del año anterior (enero)",
    valor: 31,
    unidad: "dia",
    fuente: "Decreto 116 de 1976, art. 1 (compilado en el art. 2.2.1.3.4 del Decreto 1072 de 2015): se pagan en el mes de enero del año siguiente",
    url: "https://alphasig.metropol.gov.co/normograma/compilacion/docs/decreto_0116_1976.htm",
    vigenteDesde: "1976-02-16",
    vigenteHasta: null,
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
    nota: "Se leyó en el normograma del Área Metropolitana del Valle de Aburrá porque el Gestor Normativo de Función Pública no cargó. Conviene confirmarlo en Función Pública o en el Diario Oficial.",
  },
  {
    clave: "tasa_usura_consumo",
    nombre: "Tasa de usura para crédito de consumo y ordinario (efectiva anual)",
    valor: 28.34,
    unidad: "porcentaje",
    fuente: "Superintendencia Financiera, Resolución 1707 de 2026: interés bancario corriente de 18,89 % E.A.; la usura es 1,5 veces ese valor",
    url: "https://www.superfinanciera.gov.co/publicaciones/10116308/superfinanciera-certifica-el-interes-bancario-corriente/",
    vigenteDesde: "2026-11-01",
    vigenteHasta: "2026-11-30",
    verificadoPor: "Falta verificación de una persona. Leída por Claude en la fuente citada",
    verificadoEl: "2026-11-15",
    nota: "Cambia cada mes: el 1 de diciembre de 2026 esta prueba se pone en rojo hasta cargar la de diciembre.",
  },
  {
    clave: "tasa_usura_consumo",
    nombre: "Tasa de usura para crédito de consumo y ordinario (efectiva anual)",
    valor: 29.27,
    unidad: "porcentaje",
    fuente: "Superintendencia Financiera, certificación del interés bancario corriente para diciembre de 2026 (19,51 % E.A.); la usura es 1,5 veces ese valor. Falta el número de la resolución",
    url: "https://www.superfinanciera.gov.co/publicaciones/10116308/superfinanciera-certifica-el-interes-bancario-corriente/",
    vigenteDesde: "2026-12-01",
    vigenteHasta: "2026-12-31",
    verificadoPor: "Juan José Gil, contra la certificación de la Superintendencia Financiera",
    verificadoEl: "2026-12-11",
    nota: "Cambia cada mes: el 1 de enero de 2027 la prueba de normas vigentes se pone en rojo hasta cargar la de enero.",
  },
]);

/** Fecha de hoy en Colombia, AAAA-MM-DD. */
export function hoyEnColombia(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
}

/**
 * Fecha para las cifras de ejemplo del contenido (personajes ficticios): `fecha` si ya hay salario mínimo cargado
 * para ese día; si no (enero, antes de cargar el decreto del año), el último día con uno. Así el contenido no se cae
 * en el cambio de año. Nunca sirve para las cuentas de una persona real: esas dicen que falta la norma.
 */
export function fechaConNormas(fecha: string = hoyEnColombia()): string {
  if (consultarNorma("smmlv", fecha)) return fecha;
  const fines = NORMAS.filter((n) => n.clave === "smmlv" && n.vigenteHasta !== null && n.vigenteHasta < fecha).map((n) => n.vigenteHasta!);
  return fines.sort().at(-1) ?? fecha;
}

/** La norma vigente en una fecha, o undefined si no hay una cargada para esa fecha. */
export function consultarNorma(clave: string, fecha: string = hoyEnColombia()): Norma | undefined {
  return NORMAS.find(
    (n) => n.clave === clave && n.vigenteDesde <= fecha && (n.vigenteHasta === null || fecha <= n.vigenteHasta),
  );
}
