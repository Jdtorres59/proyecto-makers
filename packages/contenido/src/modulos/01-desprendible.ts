import { consultarNorma } from "@makers/conocimiento";
import {
  aplicarPorcentaje,
  aportesDePension,
  formatearCOP,
  type Leccion,
  type Modulo,
  netoConAuxilio,
  netoDelMes,
  type Paso,
  type PreguntaDeReto,
  topeAuxilioDeTransporte,
  umbralRetencionUVT,
  umbralRetencion,
  umbralSolidaridad,
} from "@makers/core";

/*
 * Módulo 1: Tu desprendible (docs/ideas/12, documento de Juan José). Lecciones 1 a 3 (issue #8); la 4, la 5,
 * el reto y el cierre (issue #9). Ningún monto va escrito en el texto: salen de las constantes de abajo
 * y de las cuentas de @makers/core con la fecha del módulo. La prueba del módulo revisa este archivo.
 * Sin paso de acción: la medalla ("Desprendible desbloqueado") llega al aprobar el reto, validado en la API (medallaConReto).
 */

// ---------- Ejemplos ----------

/** La oferta de ejemplo de todo el módulo: salario bruto mensual. */
export const BRUTO_EJEMPLO = 4_000_000;

/** Deslizador de la predicción de la lección 1: de este valor hasta el bruto de ejemplo. */
const PREDICCION_DESDE = 3_000_000;
const PREDICCION_PASO = 10_000;
/** A menos de esto del neto real, la predicción "tenía buen ojo". */
const MARGEN_BUEN_OJO = 100_000;

/** El descuento de ejemplo de un "fondo social" sin autorización (lección 2). */
const FONDO_SOCIAL = 50_000;

/** Base de la regla del 92: de cada cien pesos que ganas. */
const CIEN = 100;

/** Calculadora de la lección 3. */
const CALCULADORA = { min: 1_500_000, max: 8_000_000, paso: 50_000, inicial: 3_000_000 };

/** Escenarios del quiz "¿Y si ganaras…?" de la lección 3. */
export const SALARIO_CON_AUXILIO = 2_600_000;
export const SALARIO_CON_SOLIDARIDAD = 8_000_000;
/** Las dos ofertas del último escenario: la primera tiene auxilio y la segunda no. */
export const OFERTAS_COMPARADAS = [3_500_000, 3_600_000] as const;

/** Desprendible ilustrado de la lección 4: período del 1 al 30 del mes, con los 30 días trabajados. */
const PERIODO = { desde: 1, hasta: 30 };
/** Salario del segundo "Caza el error" de la lección 4: por debajo del tope, así que le falta el auxilio. */
export const SALARIO_SIN_AUXILIO = 2_800_000;
/**
 * Cifras equivocadas a propósito de los "Caza el error". Regla: un punto porcentual de más en la salud del primero
 * (5 % en vez de 4 %) y uno de menos en la pensión de la pregunta 4 del reto (3 % en vez de 4 %). Los montos salen
 * de aplicar ese porcentaje al bruto; el resto del desprendible cuadra con ese error y no tiene otro.
 */
const PUNTO_DE_ERROR = 1;

/** La tercera oferta de la lección 5 (las otras dos son OFERTAS_COMPARADAS). */
export const OFERTA_C = 3_900_000;

/** Reto final: el salario de la pregunta del auxilio y las dos ofertas de la última pregunta (A con auxilio, B sin). */
export const SALARIO_RETO_AUXILIO = 3_000_000;
export const OFERTAS_RETO = [3_450_000, 3_550_000] as const;
/** Se aprueba con 4 de 5 (sección 6 del documento). */
const APROBAR_RETO_CON = 4;

// ---------- Cifras ----------

function norma(clave: string, hoy: string): number {
  const n = consultarNorma(clave, hoy);
  if (!n) throw new Error(`No hay una norma vigente "${clave}" al ${hoy}`);
  return n.valor;
}

/** Las cifras del módulo en la fecha `hoy`, todas de core y de conocimiento. */
function cifras(hoy: string) {
  const smmlv = norma("smmlv", hoy);
  const ejemplo = netoConAuxilio(BRUTO_EJEMPLO, hoy);
  const pension = aportesDePension(BRUTO_EJEMPLO, hoy);
  const pctSalud = norma("aporte_salud_empleado", hoy);
  const pctPension = pension.porcentajeTrabajador;
  const tope = topeAuxilioDeTransporte(hoy);
  const solidaridad = umbralSolidaridad(hoy);
  return {
    año: hoy.slice(0, 4),
    ejemplo,
    descuentos: ejemplo.salud + ejemplo.pension,
    pension,
    pctSalud,
    pctPension,
    pctDescuentos: pctSalud + pctPension,
    pctSolidaridad: norma("fondo_solidaridad_pensional", hoy),
    auxilio: norma("auxilio_transporte", hoy),
    tope,
    smmlvTope: tope / smmlv,
    solidaridad,
    smmlvSolidaridad: solidaridad / smmlv,
    retencion: umbralRetencion(hoy),
    retencionUVT: umbralRetencionUVT(hoy),
  };
}

type Cifras = ReturnType<typeof cifras>;
const $ = formatearCOP;

// ---------- Lecciones ----------

function cuantoLlega(c: Cifras): Leccion {
  const { ejemplo, descuentos } = c;
  const paraTi = CIEN - c.pctDescuentos;
  return {
    id: "m1-cuanto-llega",
    titulo: "¿Cuánto crees que te llega?",
    minutos: 4,
    escena: "escenas/m1-cuanto-llega",
    pasos: [
      {
        tipo: "idea",
        titulo: "Te ofrecen un trabajo",
        texto:
          `¡Hola! Imagínate esto: te llaman de una empresa y te dicen "te ofrecemos ${$(BRUTO_EJEMPLO)} al mes". ` +
          "Ya estás pensando en el viaje, el apto, los ahorros… 💧 Pausa. Antes de gastarte esa plata, una pregunta.",
        tuyo: null,
      },
      {
        tipo: "estimar",
        pregunta: "¿Cuánto crees que te llega de verdad a tu cuenta cada mes? No hay respuesta mala, solo curiosidad.",
        min: PREDICCION_DESDE,
        max: BRUTO_EJEMPLO,
        paso: PREDICCION_PASO,
        respuesta: ejemplo.neto,
        cuenta: `Te llegan ${$(ejemplo.neto)}. Por el camino se quedaron ${$(descuentos)}.`,
        prediccion: true,
        cercania: {
          margen: MARGEN_BUEN_OJO,
          exacto: "¡Le pegaste! Tenías buen ojo.",
          cerca: "¡Casi! Tenías buen ojo.",
          lejos: "Tranqui, a casi todos nos pasa. Justo para esto estamos aquí.",
        },
        caida: {
          desde: BRUTO_EJEMPLO,
          gotas: [
            { texto: "Salud", monto: ejemplo.salud },
            { texto: "Pensión", monto: ejemplo.pension },
          ],
        },
      },
      {
        tipo: "idea",
        titulo: "Bruto y neto",
        texto:
          `Bruto es lo que dice tu contrato (${$(BRUTO_EJEMPLO)}). Neto es lo que de verdad cae a tu cuenta (${$(ejemplo.neto)}). ` +
          "En el medio están los descuentos.",
        tuyo: null,
      },
      {
        tipo: "idea",
        titulo: `La regla del ${paraTi}`,
        texto:
          `De cada ${$(CIEN)} que ganas, ${$(paraTi)} son para ti y ${$(c.pctDescuentos)} se van a salud y pensión. ` +
          "No es plata perdida: en la próxima lección vemos para qué sirve.",
        tuyo: null,
      },
      {
        tipo: "clasificar",
        pregunta: "¿Mito o realidad? Pon cada frase en su caja.",
        grupos: [
          { id: "mito", texto: "Mito" },
          { id: "realidad", texto: "Realidad" },
        ],
        tarjetas: [
          {
            id: "m1-contrato-banco",
            texto: `"Si el contrato dice ${$(BRUTO_EJEMPLO)}, eso es lo que me llega al banco."`,
            grupo: "mito",
            explicacion: `Eso es el bruto. Te llegan ${$(ejemplo.neto)}.`,
          },
          {
            id: "m1-no-descontar",
            texto: '"Puedo pedir que no me descuenten salud y pensión."',
            grupo: "mito",
            explicacion: "Son obligatorias por ley si tienes contrato. Además te sirven, ya lo vemos.",
          },
          {
            id: "m1-devengado",
            texto: '"Devengado es lo que ganas y deducciones es lo que te quitan."',
            grupo: "realidad",
            explicacion: "Así se lee un desprendible. Primero lo que ganas, luego lo que se descuenta.",
          },
          {
            id: "m1-costo-empresa",
            texto: `"Con un contrato de ${$(BRUTO_EJEMPLO)}, la empresa solo gasta ${$(BRUTO_EJEMPLO)} en ti."`,
            grupo: "mito",
            explicacion: `La empresa paga aportes aparte. Solo en pensión son ${$(c.pension.empresa)} más cada mes, sin contar otros aportes.`,
          },
        ],
      },
      {
        tipo: "idea",
        titulo: "Siguiente pregunta",
        texto: `Vas bien 🌱 Ahora: ¿a dónde se fueron esos ${$(descuentos)}? Vamos.`,
        tuyo: null,
      },
    ],
  };
}

function aDondeVan(c: Cifras): Leccion {
  const { ejemplo, descuentos, pension } = c;
  const pctTotal = pension.porcentajeTrabajador + pension.porcentajeEmpresa;
  return {
    id: "m1-a-donde-van",
    titulo: `¿A dónde se van los ${$(descuentos)}?`,
    minutos: 5,
    escena: "escenas/m1-a-donde-van",
    pasos: [
      {
        tipo: "idea",
        titulo: "Sigamos la plata",
        texto: `Quedamos en que se fueron ${$(descuentos)}. Hoy los seguimos hasta su destino.`,
        tuyo: null,
      },
      {
        tipo: "idea",
        titulo: `Salud: ${c.pctSalud} % = ${$(ejemplo.salud)}`,
        texto: "Va a tu EPS. Es lo que te cubre cuando te enfermas: consultas, urgencias, cirugías y, si te incapacitan, ayuda a cubrir ese tiempo.",
        tuyo: null,
      },
      {
        tipo: "idea",
        titulo: `Pensión: ${c.pctPension} % = ${$(ejemplo.pension)}`,
        texto:
          `Es ahorro para cuando ya no puedas o no quieras trabajar. Tu ${pension.porcentajeTrabajador} % se suma al ${pension.porcentajeEmpresa} % que pone la empresa: ` +
          `en total es el ${pctTotal} % de tu salario, o sea ${$(pension.total)} al mes.`,
        tuyo: null,
      },
      {
        tipo: "idea",
        titulo: "Lo que pone la empresa",
        texto:
          `Ese ${pension.porcentajeEmpresa} % de pensión no sale de tu bolsillo: lo paga la empresa aparte. ` +
          "No lo ves en el desprendible, pero es parte de lo que cuesta tenerte contratado.",
        tuyo: null,
      },
      {
        tipo: "emparejar",
        pregunta: "Une cada aporte con su destino y para qué te sirve.",
        columnas: [
          {
            titulo: "Aporte",
            elementos: [
              { id: "salud", texto: `Salud ${c.pctSalud} % (tú)` },
              { id: "pension-tu", texto: `Pensión ${pension.porcentajeTrabajador} % (tú)` },
              { id: "pension-empresa", texto: `Pensión ${pension.porcentajeEmpresa} % (empresa)` },
            ],
          },
          {
            // Las dos pensiones van al mismo destino: la app acepta cualquiera de los dos con el mismo texto.
            titulo: "Destino",
            elementos: [
              { id: "eps", texto: "Tu EPS" },
              { id: "fondo-tu", texto: "Tu fondo de pensión" },
              { id: "fondo-empresa", texto: "Tu fondo de pensión" },
            ],
          },
          {
            titulo: "Para qué te sirve",
            elementos: [
              { id: "medico", texto: "Médico, urgencias e incapacidades" },
              { id: "retiro", texto: "Tu ahorro para el retiro" },
              { id: "se-suma", texto: "Se suma a tu pensión sin salir de tu bolsillo" },
            ],
          },
        ],
        parejas: [
          ["salud", "eps", "medico"],
          ["pension-tu", "fondo-tu", "retiro"],
          ["pension-empresa", "fondo-empresa", "se-suma"],
        ],
      },
      {
        tipo: "clasificar",
        pregunta: "¿Quién lo paga?",
        grupos: [
          { id: "tu", texto: "Tú (se descuenta)" },
          { id: "empresa", texto: "Tu empresa (aparte)" },
          { id: "ambos", texto: "Ambos" },
        ],
        tarjetas: [
          { id: "m1-salud-tu", texto: `${c.pctSalud} % de salud`, grupo: "tu" },
          { id: "m1-pension-tu", texto: `${pension.porcentajeTrabajador} % de pensión`, grupo: "tu" },
          { id: "m1-pension-empresa", texto: `${pension.porcentajeEmpresa} % de pensión`, grupo: "empresa" },
          { id: "m1-pension-total", texto: `${pctTotal} % de pensión en total`, grupo: "ambos" },
        ],
      },
      {
        tipo: "clasificar",
        pregunta: "¿Pueden descontarme esto? Responde Sí o No.",
        grupos: [
          { id: "si", texto: "Sí" },
          { id: "no", texto: "No" },
        ],
        tarjetas: [
          {
            id: "m1-descuento-salud",
            texto: `Te descuentan el ${c.pctSalud} % de salud.`,
            grupo: "si",
            explicacion: "Es un descuento de ley. No necesita tu autorización.",
          },
          {
            id: "m1-fondo-social",
            texto: `Te descuentan ${$(FONDO_SOCIAL)} de un "fondo social" de la empresa y no firmaste nada.`,
            grupo: "no",
            explicacion: "Fuera de los descuentos de ley, necesitan tu autorización expresa. Si no la diste, pregunta a recursos humanos.",
          },
          {
            id: "m1-libranza",
            texto: "Te descuentan la cuota de un crédito de libranza que tú firmaste.",
            grupo: "si",
            explicacion: "Ese sí, porque lo autorizaste. Revisa que la cuota coincida con lo que firmaste.",
          },
        ],
      },
      {
        tipo: "idea",
        titulo: "Hay excepciones",
        texto: `Ya sabes a dónde va cada peso del ${c.pctDescuentos} % 🌱 Pero ojo: hay excepciones que cambian tu neto. La siguiente lección te va a sorprender.`,
        tuyo: null,
      },
    ],
  };
}

function excepciones(c: Cifras, hoy: string): Leccion {
  const conAuxilio = netoConAuxilio(SALARIO_CON_AUXILIO, hoy);
  const [ofertaA, ofertaB] = OFERTAS_COMPARADAS;
  const netoA = netoConAuxilio(ofertaA, hoy).neto;
  const netoB = netoConAuxilio(ofertaB, hoy).neto;
  // "Alrededor del tope": el valor del deslizador justo debajo del escalón.
  const cercaDelTope = Math.floor(c.tope / CALCULADORA.paso) * CALCULADORA.paso;
  return {
    id: "m1-excepciones",
    titulo: "Las excepciones que mueven tu neto",
    minutos: 5,
    escena: "escenas/m1-excepciones",
    pasos: [
      {
        tipo: "idea",
        titulo: "Tres excepciones",
        texto: `Hasta aquí: neto = bruto − ${c.pctDescuentos} %. Pero hay tres excepciones, y una de ellas puede dejarte con menos plata aunque ganes más.`,
        tuyo: null,
      },
      {
        tipo: "voltear",
        pregunta: "Voltea cada tarjeta para ver la excepción.",
        tarjetas: [
          {
            id: "auxilio",
            frente: "Auxilio de transporte",
            reverso:
              `Si ganas hasta ${c.smmlvTope} salarios mínimos (${$(c.tope)} en ${c.año}), la empresa te paga ${$(c.auxilio)} extra cada mes. ` +
              "No se descuenta y no cuenta para salud ni pensión.",
          },
          {
            id: "solidaridad",
            frente: "Fondo de solidaridad pensional",
            reverso:
              `Si ganas ${c.smmlvSolidaridad} salarios mínimos o más (${$(c.solidaridad)} en ${c.año}), se te descuenta un ${c.pctSolidaridad} % adicional para pensión. ` +
              "Ese plus ayuda a financiar subsidios de pensión.",
          },
          {
            id: "retencion",
            frente: "Retención en la fuente",
            reverso:
              "Es un adelanto de tu impuesto de renta que tu empresa le gira a la DIAN. No es una multa. " +
              `Empieza cuando tu base gravable mensual supera ${c.retencionUVT} UVT (${$(c.retencion)} en ${c.año}). ` +
              'Ojo: esa base ya viene "depurada" (se le restan aportes y otros descuentos permitidos), así que la ves con salarios bastante más altos. ' +
              "Si te retuvieron de más, se corrige en tu declaración de renta.",
          },
        ],
      },
      {
        tipo: "simular",
        pregunta: `Mueve el deslizador despacio alrededor de ${$(cercaDelTope)}. ¿Viste ese escalón?`,
        calculo: "neto",
        parametros: {},
        variable: { etiqueta: "Salario bruto", ...CALCULADORA },
        etiquetas: { base: "Salario bruto", resultado: "Te llega" },
      },
      {
        tipo: "clasificar",
        pregunta: "¿Y si ganaras…? Responde Sí o No.",
        grupos: [
          { id: "si", texto: "Sí" },
          { id: "no", texto: "No" },
        ],
        tarjetas: [
          {
            id: "m1-gana-auxilio",
            texto: `Ganas ${$(SALARIO_CON_AUXILIO)}. ¿Te pagan auxilio de transporte?`,
            grupo: conAuxilio.auxilio > 0 ? "si" : "no",
            explicacion: `Estás por debajo de ${$(c.tope)}, así que se suma ${$(conAuxilio.auxilio)} a tu neto.`,
          },
          {
            id: "m1-gana-solidaridad",
            texto: `Ganas ${$(SALARIO_CON_SOLIDARIDAD)}. ¿Pagas fondo de solidaridad?`,
            grupo: netoConAuxilio(SALARIO_CON_SOLIDARIDAD, hoy).solidaridad > 0 ? "si" : "no",
            explicacion: `Superas los ${$(c.solidaridad)} (${c.smmlvSolidaridad} salarios mínimos), así que se descuenta un ${c.pctSolidaridad} % adicional.`,
          },
          {
            id: "m1-gana-retencion",
            texto: `Ganas ${$(BRUTO_EJEMPLO)}. ¿Te aplican retención en la fuente?`,
            // La base depurada es menor que el bruto menos aportes: si este no llega a 95 UVT, ella tampoco.
            grupo: netoDelMes(BRUTO_EJEMPLO, hoy) < c.retencion ? "no" : "si",
            explicacion: `Tu base depurada queda muy por debajo de ${$(c.retencion)}. Todavía no la ves.`,
          },
        ],
      },
      {
        tipo: "opcion_multiple",
        pregunta: `Una oferta de ${$(ofertaA)} u otra de ${$(ofertaB)} sin auxilio. ¿Cuál te deja más neto al mes?`,
        opciones: [
          { id: "a", texto: $(ofertaA) },
          { id: "b", texto: $(ofertaB) },
        ],
        correcta: netoA > netoB ? "a" : "b",
        siAcierta: `Te llegan ${$(netoA)} contra ${$(netoB)}. Por eso se compara por neto, no por bruto.`,
        siFalla: `Uy, casi. Fíjate: con ${$(ofertaB)} te llegan ${$(netoB)}, y con ${$(ofertaA)}, ${$(netoA)} por el auxilio. Intenta con la otra.`,
      },
      {
        tipo: "idea",
        titulo: "El bruto engaña",
        texto: "Ahora sabes que el bruto engaña 🌱 Vamos a leer un desprendible de verdad.",
        tuyo: null,
      },
    ],
  };
}

// ---------- Lección 4: el desprendible ----------

type Renglon = { id: string; etiqueta: string; valor: string };
type Zona = { id: string; nombre: string; explicacion: string; renglones: Renglon[] };

/** Explicaciones de Luca al tocar cada zona del desprendible (lección 4 y los Caza el error). */
const EXPLICA = {
  encabezado: "Aquí está quién te paga, tu cargo, el período y cuántos días te están pagando.",
  devengados: "Devengado es todo lo que ganas en el mes: el salario y, si te toca, el auxilio de transporte.",
  deducciones: "Aquí está lo que se descuenta. Si ves algo que no reconoces, pregunta.",
  totales: "El neto a pagar: lo que de verdad cae a tu cuenta.",
};

/**
 * Zonas B, C y D de un desprendible de un mes completo. `deducciones` son los renglones de la zona C: los totales se
 * suman con ellos, así un desprendible con un error a propósito cuadra con ese error y no tiene otro.
 */
function zonasDeDinero(bruto: number, auxilio: number, deducciones: { id: string; etiqueta: string; monto: number }[]): Zona[] {
  const devengado = bruto + auxilio;
  const descuentos = deducciones.reduce((t, d) => t + d.monto, 0);
  return [
    {
      id: "devengados",
      nombre: "Devengados (lo que ganas)",
      explicacion: EXPLICA.devengados,
      renglones: [
        { id: "salario", etiqueta: "Salario básico", valor: $(bruto) },
        { id: "auxilio", etiqueta: "Auxilio de transporte", valor: auxilio > 0 ? $(auxilio) : `${$(0)} (no aplica)` },
        { id: "total-devengado", etiqueta: "Total devengado", valor: $(devengado) },
      ],
    },
    {
      id: "deducciones",
      nombre: "Deducciones (lo que se descuenta)",
      explicacion: EXPLICA.deducciones,
      renglones: [
        ...deducciones.map((d) => ({ id: d.id, etiqueta: d.etiqueta, valor: $(d.monto) })),
        { id: "total-deducciones", etiqueta: "Total deducciones", valor: $(descuentos) },
      ],
    },
    { id: "totales", nombre: "Totales", explicacion: EXPLICA.totales, renglones: [{ id: "neto", etiqueta: "Neto a pagar", valor: $(devengado - descuentos) }] },
  ];
}

/** Salud y pensión de ley de un bruto, como renglones de deducciones. */
function deDeLey(c: Cifras, bruto: number, hoy: string) {
  const { salud, pension } = netoConAuxilio(bruto, hoy);
  return [
    { id: "salud", etiqueta: `Salud ${c.pctSalud} %`, monto: salud },
    { id: "pension", etiqueta: `Pensión ${c.pctPension} %`, monto: pension },
  ];
}

function lineaPorLinea(c: Cifras, hoy: string): Leccion {
  const { ejemplo } = c;
  const desprendibleEjemplo = {
    titulo: "Desprendible de nómina · Empresa Ejemplo S.A.S.",
    zonas: [
      {
        id: "encabezado",
        nombre: "Encabezado",
        explicacion: EXPLICA.encabezado,
        renglones: [
          { id: "empresa", etiqueta: "Empresa", valor: "Empresa Ejemplo S.A.S." },
          { id: "cargo", etiqueta: "Cargo", valor: "Analista" },
          { id: "periodo", etiqueta: "Período", valor: `${PERIODO.desde} al ${PERIODO.hasta} del mes` },
          { id: "dias", etiqueta: "Días trabajados", valor: String(PERIODO.hasta - PERIODO.desde + 1) },
        ],
      },
      ...zonasDeDinero(BRUTO_EJEMPLO, ejemplo.auxilio, deDeLey(c, BRUTO_EJEMPLO, hoy)),
    ],
  };

  // Caza el error 1: la salud con un punto de más.
  const pctSaludMal = c.pctSalud + PUNTO_DE_ERROR;
  const saludMal = aplicarPorcentaje(BRUTO_EJEMPLO, pctSaludMal);
  // Caza el error 2: un salario con auxilio al que no se lo pagaron.
  const sinAuxilio = netoConAuxilio(SALARIO_SIN_AUXILIO, hoy);
  const cazas: { pregunta: string; documento: { titulo: string; zonas: Zona[] }; error: { zona: string; renglon: string; explicacion: string } }[] = [
    {
      pregunta: "Mira este con calma. ¿Dónde está el error? Tócalo.",
      documento: {
        titulo: "Desprendible",
        zonas: zonasDeDinero(BRUTO_EJEMPLO, ejemplo.auxilio, [
          { id: "salud", etiqueta: `Salud ${pctSaludMal} %`, monto: saludMal },
          { id: "pension", etiqueta: `Pensión ${c.pctPension} %`, monto: ejemplo.pension },
        ]),
      },
      error: {
        zona: "deducciones",
        renglon: "salud",
        explicacion: `La parte tuya de la salud es ${c.pctSalud} % (${$(ejemplo.salud)}). Si ves otro porcentaje, pregunta.`,
      },
    },
    {
      pregunta: `Ahora uno de ${$(SALARIO_SIN_AUXILIO)}. ¿Qué le falta?`,
      documento: { titulo: "Desprendible", zonas: zonasDeDinero(SALARIO_SIN_AUXILIO, 0, deDeLey(c, SALARIO_SIN_AUXILIO, hoy)) },
      error: {
        zona: "devengados",
        renglon: "auxilio",
        explicacion: `Con ${$(SALARIO_SIN_AUXILIO)} estás por debajo de ${$(c.tope)}, así que te corresponden ${$(sinAuxilio.auxilio)} de auxilio.`,
      },
    },
    {
      pregunta: "El último. Imagínate que no firmaste nada fuera de lo de ley.",
      documento: {
        titulo: "Desprendible",
        zonas: zonasDeDinero(BRUTO_EJEMPLO, ejemplo.auxilio, [...deDeLey(c, BRUTO_EJEMPLO, hoy), { id: "fondo-social", etiqueta: "Fondo social", monto: FONDO_SOCIAL }]),
      },
      error: {
        zona: "deducciones",
        renglon: "fondo-social",
        explicacion: "Fuera de los descuentos de ley, necesitan tu autorización expresa. Si no la diste, pregunta a recursos humanos.",
      },
    },
  ];

  const REVISO_CADA_MES = [
    { id: "dias", texto: "Los días pagados coinciden con los días que trabajé." },
    { id: "aportes", texto: `Salud y pensión están al ${c.pctSalud} % cada una.` },
    { id: "auxilio", texto: `Si gano hasta ${c.smmlvTope} salarios mínimos, aparece el auxilio de transporte.` },
    { id: "autorice", texto: "No hay descuentos que yo no autoricé." },
    { id: "neto", texto: "El neto a pagar es lo que cayó a mi cuenta." },
  ];

  return {
    id: "m1-linea-por-linea",
    titulo: "Lee tu desprendible línea por línea",
    minutos: 5,
    escena: "escenas/m1-linea-por-linea",
    pasos: [
      {
        tipo: "idea",
        titulo: "Solo cuatro zonas",
        texto: "Un desprendible parece un formulario del banco, pero tiene solo cuatro zonas. Te enseño dónde mirar.",
        tuyo: null,
      },
      {
        tipo: "tocar_zona",
        modo: "ubicar",
        documento: desprendibleEjemplo,
        preguntas: [
          { id: "antes", pregunta: "¿Cuánto ganas antes de descuentos? Toca la zona.", zona: "devengados" },
          { id: "dias", pregunta: "¿Cuántos días te están pagando?", zona: "encabezado" },
          { id: "descuentan", pregunta: "¿Cuánto te descuentan en total?", zona: "deducciones" },
          { id: "llega", pregunta: "¿Cuánto te llega a la cuenta?", zona: "totales" },
        ],
      },
      {
        tipo: "idea",
        titulo: "El IBC",
        texto:
          "Verás una sigla, IBC (ingreso base de cotización). Es el valor sobre el que se calculan salud y pensión. " +
          "No incluye el auxilio de transporte.",
        tuyo: null,
      },
      {
        tipo: "idea",
        titulo: "Caza el error",
        texto: "Ahora te muestro tres desprendibles. Cada uno tiene un error. Tócalo.",
        tuyo: null,
      },
      ...cazas.map((x, i): Paso => ({
        tipo: "tocar_zona",
        modo: "error",
        ...x,
        documento: { ...x.documento, titulo: `${x.documento.titulo} ${i + 1} de ${cazas.length}` },
      })),
      {
        // Los porcentajes de los recargos son cifras legales que no están en conocimiento: esperan la verificación
        // de una persona (#13). Mientras tanto, la tarjeta explica sin cifras (ver estado.md).
        tipo: "idea",
        titulo: "Horas extras y recargos",
        texto:
          "Si trabajas de noche, en domingo o en festivo, tu desprendible suma recargos. " +
          "El recargo se suma al valor de la hora ordinaria; tu desprendible lo muestra en devengados. " +
          "Revisa que coincida con los turnos que hiciste.",
        tuyo: null,
        opcional: "Si trabajas en turnos",
      },
      {
        tipo: "checklist",
        id: "m1-reviso-cada-mes",
        titulo: `${REVISO_CADA_MES.length} cosas que reviso cada mes`,
        texto: "Esta lista te sirve para cada desprendible que te llegue. Guárdala y queda en tu perfil.",
        items: REVISO_CADA_MES,
      },
      {
        tipo: "idea",
        titulo: "Ya sabes leerlo",
        texto: "Ya sabes leer un desprendible 🌱 Falta lo más importante: que sirva para decidir.",
        tuyo: null,
      },
    ],
  };
}

// ---------- Lección 5: tu neto ----------

function tuNeto(c: Cifras, hoy: string): Leccion {
  const [brutoA, brutoB] = OFERTAS_COMPARADAS;
  const ofertas = [
    { id: "a", letra: "A", bruto: brutoA },
    { id: "b", letra: "B", bruto: brutoB },
    { id: "c", letra: "C", bruto: OFERTA_C },
  ].map((o) => ({ ...o, ...netoConAuxilio(o.bruto, hoy) }));
  const [a, b, cOferta] = ofertas as [(typeof ofertas)[number], (typeof ofertas)[number], (typeof ofertas)[number]];
  const porNeto = [...ofertas].sort((x, y) => y.neto - x.neto);
  const calculo = (o: (typeof ofertas)[number]) =>
    o.auxilio > 0
      ? `${$(o.bruto)} − ${c.pctDescuentos} % + auxilio de ${$(o.auxilio)} = ${$(o.neto)}`
      : `${$(o.bruto)} − ${c.pctDescuentos} % (sin auxilio) = ${$(o.neto)}`;
  return {
    id: "m1-tu-neto",
    titulo: "Tu neto es tu punto de partida",
    minutos: 4,
    escena: "escenas/m1-tu-neto",
    pasos: [
      {
        tipo: "idea",
        titulo: "Compara por lo que te llega",
        texto: "Ya sabes leer un desprendible. Ahora lo que importa: cuando te ofrezcan trabajo, compara por lo que te llega, no por lo que dice el contrato.",
        tuyo: null,
      },
      {
        tipo: "ordenar",
        pregunta: "Ordena las ofertas de la que más a la que menos neto te deja. Toca la primera, luego la segunda…",
        tarjetas: ofertas.map((o) => ({ id: o.id, texto: `Oferta ${o.letra}: ${$(o.bruto)}`, detalle: calculo(o) })),
        ordenCorrecto: porNeto.map((o) => o.id),
        siAcierta:
          `B paga más bruto que A, pero te llega ${$(a.neto - b.neto)} menos cada mes. C sí supera a A por ${$(cOferta.neto - a.neto)}. ` +
          "Esto es solo el neto del mes (la prima y las cesantías las vemos en el próximo módulo), pero la regla sirve: compara netos, no brutos.",
        siFalla: `Uy, casi. Fíjate en el neto, no en el bruto: hasta ${$(c.tope)} se suma el auxilio de transporte. Intenta otra vez.`,
      },
      {
        tipo: "simular",
        pregunta: `Escribe tu salario bruto mensual, o el que esperas ganar. Si todavía no tienes trabajo, usa ${$(BRUTO_EJEMPLO)} como ejemplo.`,
        calculo: "neto",
        parametros: {},
        entrada: "campo",
        guardaEnPerfil: true,
        variable: { etiqueta: "Tu salario bruto", ...CALCULADORA, inicial: BRUTO_EJEMPLO },
        etiquetas: { base: "Salario bruto", resultado: "Te llega" },
      },
      {
        tipo: "premium",
        titulo: "Sube tu desprendible y lo leo contigo",
        texto: "¿Tienes tu desprendible a la mano? Muy pronto podrás subirlo y lo leemos juntos, línea por línea.",
        boton: "Subir mi desprendible",
      },
      {
        tipo: "idea",
        titulo: "Ya tienes tu neto",
        texto: "Ya tienes tu neto 🌱 Ahora toca el reto final.",
        tuyo: null,
      },
    ],
  };
}

// ---------- Reto final ----------

function retoFinal(c: Cifras, hoy: string): Modulo["reto"] {
  const { ejemplo, descuentos } = c;
  const auxilioReto = netoConAuxilio(SALARIO_RETO_AUXILIO, hoy);
  // La respuesta y su explicación salen de core: si el decreto del año moviera el tope, cambian solas.
  const conAuxilioReto = auxilioReto.auxilio > 0;
  const porQueAuxilioReto = `Estás ${conAuxilioReto ? "por debajo" : "por encima"} de ${$(c.tope)}, el tope de ${c.smmlvTope} salarios mínimos.`;
  const [brutoA, brutoB] = OFERTAS_RETO;
  const netoA = netoConAuxilio(brutoA, hoy);
  const netoB = netoConAuxilio(brutoB, hoy);
  // Pensión con un punto de menos (la regla PUNTO_DE_ERROR de arriba).
  const pensionMal = aplicarPorcentaje(BRUTO_EJEMPLO, c.pctPension - PUNTO_DE_ERROR);
  const preguntas: PreguntaDeReto[] = [
    {
      id: "neto",
      paso: {
        tipo: "opcion_multiple",
        pregunta: `Te ofrecen ${$(BRUTO_EJEMPLO)} de bruto. ¿Cuánto te llega?`,
        opciones: [
          { id: "neto", texto: $(ejemplo.neto) },
          // Distractor: el bruto menos solo la salud (el 4 %), como si se olvidara la pensión.
          { id: "solo-salud", texto: $(BRUTO_EJEMPLO - ejemplo.salud) },
          // Distractor: el bruto menos el doble de los descuentos (el 16 %), como si se restara también lo de la empresa.
          { id: "doble", texto: $(BRUTO_EJEMPLO - 2 * descuentos) },
          // Distractor: el bruto, como si no hubiera descuentos.
          { id: "bruto", texto: $(BRUTO_EJEMPLO) },
        ],
        correcta: "neto",
        siAcierta: `Bruto menos el ${c.pctDescuentos} % de salud y pensión.`,
        siFalla: `Uy, casi. Es el bruto menos el ${c.pctDescuentos} % de salud y pensión: ${$(ejemplo.neto)}.`,
      },
    },
    {
      id: "retencion",
      paso: {
        tipo: "opcion_multiple",
        pregunta: "¿Qué es la retención en la fuente?",
        opciones: [
          { id: "multa", texto: "Una multa por ganar más" },
          { id: "adelanto", texto: "Un adelanto de tu impuesto de renta" },
          { id: "ahorro", texto: "Un ahorro extra para tu pensión" },
        ],
        correcta: "adelanto",
        siAcierta: "Tu empresa lo gira a la DIAN. No es una multa.",
        siFalla: "Uy, casi. Es un adelanto de tu impuesto de renta: tu empresa lo gira a la DIAN. No es una multa.",
      },
    },
    {
      id: "auxilio",
      paso: {
        tipo: "opcion_multiple",
        pregunta: `Verdadero o falso: si ganas ${$(SALARIO_RETO_AUXILIO)}, te corresponde auxilio de transporte.`,
        opciones: [
          { id: "verdadero", texto: "Verdadero" },
          { id: "falso", texto: "Falso" },
        ],
        correcta: conAuxilioReto ? "verdadero" : "falso",
        siAcierta: porQueAuxilioReto,
        siFalla: `Uy, casi. Es ${conAuxilioReto ? "verdadero" : "falso"}: ${porQueAuxilioReto.charAt(0).toLowerCase()}${porQueAuxilioReto.slice(1)}`,
      },
    },
    {
      id: "pension",
      paso: {
        tipo: "tocar_zona",
        modo: "error",
        pregunta: `Caza el error: salario ${$(BRUTO_EJEMPLO)}, salud ${$(ejemplo.salud)} y pensión ${$(pensionMal)}. ¿Qué está mal? Tócalo.`,
        documento: {
          titulo: "Desprendible del reto",
          zonas: zonasDeDinero(BRUTO_EJEMPLO, ejemplo.auxilio, [
            { id: "salud", etiqueta: "Salud", monto: ejemplo.salud },
            { id: "pension", etiqueta: "Pensión", monto: pensionMal },
          ]),
        },
        error: { zona: "deducciones", renglon: "pension", explicacion: `La pensión también es el ${c.pctPension} %: ${$(ejemplo.pension)}.` },
      },
    },
    {
      id: "ofertas",
      paso: {
        tipo: "opcion_multiple",
        pregunta: `Oferta A: ${$(brutoA)} con auxilio. Oferta B: ${$(brutoB)} sin auxilio. ¿Cuál te deja más neto?`,
        opciones: [
          { id: "a", texto: "Oferta A" },
          { id: "b", texto: "Oferta B" },
        ],
        correcta: netoA.neto > netoB.neto ? "a" : "b",
        siAcierta: `A te deja ${$(netoA.neto)} contra ${$(netoB.neto)} de B.`,
        siFalla: `Uy, casi. A te deja ${$(netoA.neto)} contra ${$(netoB.neto)} de B, por el auxilio.`,
      },
    },
  ];
  return { titulo: "Tu primer desprendible", minutos: 3, aprobarCon: APROBAR_RETO_CON, preguntas };
}

/**
 * Lo que dice Luca en la pantalla de cierre del módulo (sección 7 del documento, sin raíces: no están en el demo). "Tu
 * neto quedó guardado" no va aquí: la pantalla lo dice solo si hay un neto guardado.
 */
const CIERRE =
  "¡Mira! Me salió mi primera hoja 🌱 Ya sabes cuánto te llega de verdad, a dónde va cada descuento y qué revisar cada mes. " +
  "Lo que viene: prima y cesantías, la plata extra que muchos no saben que tienen.";

/** El Módulo 1 con las cifras de la fecha `hoy` (todas dependen de las normas vigentes). */
export function desprendible(hoy: string): Modulo {
  const c = cifras(hoy);
  return {
    id: "desprendible",
    orden: 1,
    capacidad: "E",
    titulo: "Tu desprendible",
    promesa: "Al terminar lees tu desprendible línea por línea y sabes cuánto te queda de verdad cada mes.",
    portada: "01-desprendible",
    medalla: "01-desprendible",
    publicado: true,
    lecciones: [cuantoLlega(c), aDondeVan(c), excepciones(c, hoy), lineaPorLinea(c, hoy), tuNeto(c, hoy)],
    reto: retoFinal(c, hoy),
    cierre: CIERRE,
  };
}
