import { ahorroMensual, costoPrestamo, formatearCOP, type Leccion, type Modulo, type Paso, netoDelMes, poderDeCompra, valorFuturo } from "@makers/core";
import { SALARIO_EJEMPLO } from "./02-prima-cesantias";

/*
 * Módulo 0: Lo básico (docs/ideas/11). Seis lecciones sin IA y sin datos de la persona, con Valentina,
 * un personaje ficticio. Ningún monto va escrito en el texto: salen de las constantes de abajo y de las
 * cuentas de @makers/core. Las tasas son supuestos redondos y el texto dice que son de ejemplo.
 * La prueba del módulo revisa este archivo.
 */

// ---------- Supuestos ----------

/** Gastos del mes de Valentina, en la caja correcta del ejercicio "fijo o cambia". */
export const GASTOS_VALENTINA = [
  { id: "arriendo", texto: "Arriendo", monto: 1_200_000, grupo: "fijo" },
  { id: "celular", texto: "Celular e internet", monto: 150_000, grupo: "fijo" },
  { id: "transporte", texto: "Transporte", monto: 250_000, grupo: "fijo" },
  { id: "mercado", texto: "Mercado", monto: 600_000, grupo: "cambia" },
  { id: "salidas", texto: "Salidas", monto: 400_000, grupo: "cambia" },
  { id: "domicilios", texto: "Domicilios", monto: 300_000, grupo: "cambia" },
] as const;

const DOMICILIOS_AL_MES = 12;
const PRECIO_DOMICILIO = 25_000;
const SEMANAS_AL_MES = 4;
const MESES_AL_AÑO = 12;

/** Tasa efectiva anual de ejemplo para el ahorro. No es una promesa de rentabilidad. */
export const TASA_AHORRO_EJEMPLO = 10;
const AHORRO_MENSUAL = 100_000;
const AÑOS_AHORRANDO = 10;
const AÑOS_SIMULADOR = 20;
const EDAD_EMPIEZA_VALENTINA = 25;

/** Tasa efectiva anual de ejemplo para el crédito del celular. No es una oferta real. */
export const TASA_PRESTAMO_EJEMPLO = 28;
const PRECIO_CELULAR = 1_800_000;
const PLAZO_CORTO = 12;
const PLAZO_LARGO = 36;
const CUOTAS_TELEVISOR = 48;

/** Inflación anual de ejemplo. No es una cifra oficial. */
export const INFLACION_EJEMPLO = 5;
const PRECIO_ALMUERZO = 18_000;
const AÑOS_ALMUERZO = 5;
const PLATA_QUIETA = 1_000_000;
const AÑOS_QUIETA = [5, 10] as const;

/** El múltiplo de `paso` igual o mayor que `valor`: el techo de un deslizador. */
const techo = (valor: number, paso: number) => Math.ceil(valor / paso) * paso;

const REGLA_TOTAL = "Mira el total, no la cuota.";
const REGLA_TEMPRANO = "Empezar temprano pesa más que guardar mucho.";
const REGLA_PROTEGER = "Guardar no es lo mismo que proteger.";

// ---------- Lecciones ----------

function flujo(neto: number): Leccion {
  const suma = (grupo: string) => GASTOS_VALENTINA.filter((g) => g.grupo === grupo).reduce((t, g) => t + g.monto, 0);
  const fijos = suma("fijo");
  const cambian = suma("cambia");
  const queda = neto - fijos - cambian;
  return {
    id: "m0-flujo",
    titulo: "Lo que entra y lo que sale",
    minutos: 3,
    escena: "escenas/m0-flujo",
    pasos: [
      {
        tipo: "idea",
        titulo: "Llegó el día de pago",
        texto: `Es el primer día de pago de Valentina en su primer trabajo formal. A su cuenta le llegan ${formatearCOP(neto)}. ¿A dónde se va esa plata?`,
        tuyo: null,
      },
      {
        tipo: "clasificar",
        pregunta: "Estos son los gastos de Valentina en un mes. ¿Cuáles son fijos y cuáles cambian según lo que ella decida?",
        grupos: [
          { id: "fijo", texto: "Fijo" },
          { id: "cambia", texto: "Cambia" },
        ],
        tarjetas: GASTOS_VALENTINA.map((g) => ({ id: g.id, texto: `${g.texto}: ${formatearCOP(g.monto)}`, grupo: g.grupo })),
      },
      {
        tipo: "estimar",
        pregunta: `Le llegan ${formatearCOP(neto)} y paga todos esos gastos. ¿Cuánto le queda al final del mes?`,
        min: 0,
        max: neto,
        paso: 1_000,
        respuesta: queda,
        cuenta: `Sus gastos suman ${formatearCOP(fijos + cambian)}: ${formatearCOP(fijos)} fijos y ${formatearCOP(cambian)} que cambian. ${formatearCOP(neto)} menos ${formatearCOP(fijos + cambian)} da ${formatearCOP(queda)}.`,
      },
      {
        tipo: "idea",
        titulo: "La decisión está en lo que cambia",
        texto:
          `Los gastos fijos suman ${formatearCOP(fijos)} y casi no se mueven de un mes a otro. Los que cambian suman ${formatearCOP(cambian)}, ` +
          `y ahí está la decisión: cada peso que Valentina no gasta en mercado, salidas o domicilios se suma a los ${formatearCOP(queda)} que le quedan.`,
        tuyo: null,
      },
      { tipo: "regla", texto: "Lo que queda no es lo que sobra: es lo que decides." },
    ],
  };
}

function necesidadGusto(): Leccion {
  const alMes = DOMICILIOS_AL_MES * PRECIO_DOMICILIO;
  const alAño = alMes * MESES_AL_AÑO;
  const unoPorSemanaAlMes = SEMANAS_AL_MES * PRECIO_DOMICILIO;
  const unoPorSemanaAlAño = unoPorSemanaAlMes * MESES_AL_AÑO;
  return {
    id: "m0-necesidad-gusto",
    titulo: "Cada peso sirve una vez",
    minutos: 3,
    escena: "escenas/m0-necesidad-gusto",
    pasos: [
      {
        tipo: "idea",
        titulo: `${DOMICILIOS_AL_MES} domicilios al mes`,
        texto: `Valentina pide ${DOMICILIOS_AL_MES} domicilios al mes, unos ${DOMICILIOS_AL_MES / SEMANAS_AL_MES} por semana. Cada uno le cuesta ${formatearCOP(PRECIO_DOMICILIO)}. Ninguno parece mucho.`,
        tuyo: null,
      },
      {
        tipo: "clasificar",
        pregunta: "¿Valentina lo necesita o lo quiere?",
        grupos: [
          { id: "necesito", texto: "Lo necesito" },
          { id: "quiero", texto: "Lo quiero" },
        ],
        tarjetas: [
          { id: "mercado", texto: "El mercado", grupo: "necesito" },
          { id: "arriendo", texto: "El arriendo", grupo: "necesito" },
          { id: "tercer-domicilio", texto: "El tercer domicilio de la semana", grupo: "quiero" },
          { id: "zapatos", texto: "Zapatos para el trabajo", grupo: "necesito" },
          { id: "suscripcion", texto: "Una suscripción que no usa", grupo: "quiero" },
        ],
      },
      {
        tipo: "estimar",
        pregunta: "¿Cuánto suman sus domicilios en un año?",
        min: 0,
        max: techo(alAño * 1.5, 100_000),
        paso: 100_000,
        respuesta: alAño,
        cuenta: `${DOMICILIOS_AL_MES} domicilios por ${formatearCOP(PRECIO_DOMICILIO)} son ${formatearCOP(alMes)} al mes. Por ${MESES_AL_AÑO} meses, ${formatearCOP(alAño)} al año.`,
      },
      {
        tipo: "comparar",
        pregunta: "Los gustos están bien; lo que importa es verlos antes de decidir. Dos caminos para el mismo año:",
        caminos: [
          { id: "igual", titulo: `Seguir igual: ${DOMICILIOS_AL_MES} domicilios al mes`, total: alAño, cuotaMensual: alMes, meses: MESES_AL_AÑO },
          {
            id: "viaje",
            titulo: `Uno a la semana, y ${formatearCOP(alAño - unoPorSemanaAlAño)} para un viaje`,
            total: unoPorSemanaAlAño,
            cuotaMensual: unoPorSemanaAlMes,
            meses: MESES_AL_AÑO,
          },
        ],
      },
      { tipo: "regla", texto: "Escoger algo es dejar de escoger otra cosa." },
    ],
  };
}

function crece(): Leccion {
  const meses = AÑOS_AHORRANDO * MESES_AL_AÑO;
  const diezAños = ahorroMensual(AHORRO_MENSUAL, TASA_AHORRO_EJEMPLO, meses);
  const ganado = diezAños.total - diezAños.puesto;
  // Valentina guarda diez años y deja crecer otros diez; Laura guarda los segundos diez.
  const valentina = valorFuturo(diezAños.total, TASA_AHORRO_EJEMPLO, AÑOS_AHORRANDO);
  const laura = diezAños.total;
  const empiezaLaura = EDAD_EMPIEZA_VALENTINA + AÑOS_AHORRANDO;
  const final = empiezaLaura + AÑOS_AHORRANDO;
  const veinte = ahorroMensual(AHORRO_MENSUAL, TASA_AHORRO_EJEMPLO, AÑOS_SIMULADOR * MESES_AL_AÑO);

  return {
    id: "m0-crece",
    titulo: "La plata que crece",
    minutos: 3,
    escena: "escenas/m0-crece",
    pasos: [
      {
        tipo: "idea",
        titulo: "Guardar un poco cada mes",
        texto:
          `Valentina decide guardar ${formatearCOP(AHORRO_MENSUAL)} al final de cada mes. ` +
          `Para la cuenta usamos una tasa de ejemplo del ${TASA_AHORRO_EJEMPLO} % efectivo anual: no es una cifra oficial ni una promesa de rentabilidad.`,
        tuyo: null,
      },
      {
        tipo: "estimar",
        pregunta: `Valentina cree que en ${AÑOS_AHORRANDO} años tendrá lo que puso: ${formatearCOP(diezAños.puesto)}. ¿Cuánto crees tú que tendrá?`,
        min: 0,
        max: techo(diezAños.total * 1.5, 500_000),
        paso: 500_000,
        respuesta: diezAños.total,
        cuenta:
          `En ${AÑOS_AHORRANDO} años pone ${formatearCOP(diezAños.puesto)}. Cada mes su plata gana intereses, y esos intereses también ganan: ` +
          `con el ${TASA_AHORRO_EJEMPLO} % de ejemplo llega a ${formatearCOP(diezAños.total)}, ${formatearCOP(ganado)} más de lo que puso.`,
      },
      {
        tipo: "simular",
        pregunta: `Mueve los años. A los ${AÑOS_SIMULADOR} habrá puesto ${formatearCOP(veinte.puesto)} y tendrá ${formatearCOP(veinte.total)}: mira cuándo empieza a crecer más rápido.`,
        calculo: "ahorro_compuesto",
        parametros: { aporteMensual: AHORRO_MENSUAL, tasaEA: TASA_AHORRO_EJEMPLO },
        variable: { etiqueta: "Años guardando", min: 1, max: AÑOS_SIMULADOR, paso: 1, inicial: AÑOS_AHORRANDO },
        etiquetas: { base: "Lo que puso", resultado: "Lo que tiene" },
      },
      {
        tipo: "opcion_multiple",
        pregunta:
          `Valentina guarda ${formatearCOP(AHORRO_MENSUAL)} al mes de los ${EDAD_EMPIEZA_VALENTINA} a los ${empiezaLaura} años, y para. ` +
          `Su prima Laura guarda lo mismo de los ${empiezaLaura} a los ${final}. A los ${final}, ¿quién tiene más?`,
        opciones: [
          { id: "valentina", texto: "Valentina" },
          { id: "laura", texto: "Laura" },
          { id: "igual", texto: "Las dos lo mismo, pusieron igual" },
        ],
        correcta: "valentina",
        siAcierta: `Valentina: ${formatearCOP(valentina)} contra ${formatearCOP(laura)} de Laura, y las dos pusieron ${formatearCOP(diezAños.puesto)}. Los años de espera hicieron casi todo el trabajo.`,
        siFalla: `Las dos pusieron ${formatearCOP(diezAños.puesto)}, pero a los ${final} Valentina tiene ${formatearCOP(valentina)} y Laura ${formatearCOP(laura)}. La plata de Valentina siguió creciendo ${AÑOS_AHORRANDO} años más.`,
      },
      { tipo: "regla", texto: REGLA_TEMPRANO },
    ],
  };
}

function cobra(): Leccion {
  const corto = costoPrestamo(PRECIO_CELULAR, TASA_PRESTAMO_EJEMPLO, PLAZO_CORTO);
  const largo = costoPrestamo(PRECIO_CELULAR, TASA_PRESTAMO_EJEMPLO, PLAZO_LARGO);
  const porcentajeDeMas = Math.round((largo.intereses / PRECIO_CELULAR) * 100);
  return {
    id: "m0-cobra",
    titulo: "La plata que cobra",
    minutos: 3,
    escena: "escenas/m0-cobra",
    pasos: [
      {
        tipo: "idea",
        titulo: "Un celular en cuotas",
        texto:
          `Valentina quiere un celular de ${formatearCOP(PRECIO_CELULAR)} y la tienda le ofrece pagarlo en cuotas. ` +
          `Para la cuenta usamos una tasa de ejemplo del ${TASA_PRESTAMO_EJEMPLO} % efectivo anual, no una oferta real.`,
        tuyo: null,
      },
      {
        tipo: "opcion_multiple",
        pregunta: "¿Qué mirarías primero para decidir?",
        opciones: [
          { id: "cuota", texto: "Lo que pago cada mes" },
          { id: "total", texto: "Lo que pago en total" },
          { id: "numero", texto: "Cuántas cuotas son" },
        ],
        correcta: "total",
        siAcierta: "Eso. El total es lo que de verdad te cuesta el celular; la cuota solo dice cómo se reparte el pago.",
        siFalla: "La cuota y el número de cuotas dicen cómo se reparte el pago, no cuánto cuesta. Mira lo que sigue: la cuota más baja sale más cara.",
      },
      {
        tipo: "comparar",
        pregunta: "Tres formas de pagar el mismo celular:",
        caminos: [
          { id: "contado", titulo: "De contado", total: PRECIO_CELULAR, cuotaMensual: PRECIO_CELULAR, meses: 1 },
          { id: "corto", titulo: `A ${PLAZO_CORTO} cuotas`, total: corto.total, cuotaMensual: corto.primeraCuota, meses: PLAZO_CORTO },
          { id: "largo", titulo: `A ${PLAZO_LARGO} cuotas`, total: largo.total, cuotaMensual: largo.primeraCuota, meses: PLAZO_LARGO },
        ],
      },
      {
        tipo: "idea",
        titulo: "La cuota más pequeña es el celular más caro",
        texto:
          `A ${PLAZO_LARGO} cuotas paga ${formatearCOP(largo.primeraCuota)} al mes, que se siente liviano. Pero al final paga ${formatearCOP(largo.total)}: ` +
          `${formatearCOP(largo.intereses)} de intereses, un ${porcentajeDeMas} % más que de contado.`,
        tuyo: null,
      },
      { tipo: "regla", texto: REGLA_TOTAL },
    ],
  };
}

function precios(): Leccion {
  const almuerzoDespues = valorFuturo(PRECIO_ALMUERZO, INFLACION_EJEMPLO, AÑOS_ALMUERZO);
  const [corto, largo] = AÑOS_QUIETA;
  return {
    id: "m0-precios",
    titulo: "Los precios suben",
    minutos: 3,
    escena: "escenas/m0-precios",
    pasos: [
      {
        tipo: "idea",
        titulo: "El almuerzo de hoy",
        texto:
          `El almuerzo de Valentina cuesta ${formatearCOP(PRECIO_ALMUERZO)}. Los precios suben un poco cada año: ` +
          `para la cuenta usamos una inflación de ejemplo del ${INFLACION_EJEMPLO} % anual, no una cifra oficial.`,
        tuyo: null,
      },
      {
        tipo: "estimar",
        pregunta: `¿Cuánto costará el mismo almuerzo en ${AÑOS_ALMUERZO} años?`,
        min: PRECIO_ALMUERZO,
        max: techo(almuerzoDespues * 1.3, 500),
        paso: 500,
        respuesta: almuerzoDespues,
        cuenta: `Cada año el precio sube el ${INFLACION_EJEMPLO} % sobre el del año anterior. En ${AÑOS_ALMUERZO} años, ${formatearCOP(PRECIO_ALMUERZO)} se vuelven ${formatearCOP(almuerzoDespues)}.`,
      },
      {
        tipo: "simular",
        pregunta:
          `Un ${formatearCOP(PLATA_QUIETA)} guardado debajo del colchón no cambia, pero los precios sí. ` +
          `En ${corto} años compra lo que hoy compran ${formatearCOP(poderDeCompra(PLATA_QUIETA, INFLACION_EJEMPLO, corto))}; ` +
          `en ${largo}, lo que hoy compran ${formatearCOP(poderDeCompra(PLATA_QUIETA, INFLACION_EJEMPLO, largo))}. Mueve los años.`,
        calculo: "poder_de_compra",
        parametros: { monto: PLATA_QUIETA, inflacionAnual: INFLACION_EJEMPLO },
        variable: { etiqueta: "Años guardado", min: 0, max: AÑOS_SIMULADOR, paso: 1, inicial: corto },
        etiquetas: { base: "Lo que tiene guardado", resultado: "Lo que alcanza a comprar, en plata de hoy" },
      },
      {
        tipo: "idea",
        titulo: "La plata quieta pierde",
        texto: "Por eso guardar sin más no basta: la plata quieta compra menos cada año. Qué hacer con ella es tema de los módulos del colchón y de inversión.",
        tuyo: null,
      },
      { tipo: "regla", texto: REGLA_PROTEGER },
    ],
  };
}

function tusNumeros(neto: number): Leccion {
  const reglas = [
    { id: "total", texto: REGLA_TOTAL },
    { id: "temprano", texto: REGLA_TEMPRANO },
    { id: "proteger", texto: REGLA_PROTEGER },
  ];
  const situacion = (pregunta: string, correcta: string, siAcierta: string): Paso => ({
    tipo: "opcion_multiple",
    pregunta,
    opciones: reglas,
    correcta,
    siAcierta,
    siFalla: `Esta vez aplica otra: "${reglas.find((r) => r.id === correcta)!.texto}" ${siAcierta}`,
  });
  return {
    id: "m0-tus-numeros",
    titulo: "Tus números son otros",
    minutos: 3,
    escena: "escenas/m0-tus-numeros",
    pasos: [
      situacion(
        `Una tienda ofrece un televisor a ${CUOTAS_TELEVISOR} cuotas sin cuota inicial. ¿Qué regla aplica?`,
        "total",
        "Sin cuota inicial y con muchas cuotas, la cuota se ve pequeña; lo que cuenta es cuánto pagas al final.",
      ),
      situacion(
        "Tu primo acaba de empezar a trabajar y dice que va a ahorrar cuando gane más. ¿Qué regla aplica?",
        "temprano",
        "Lo que guarde desde ya tiene más años para crecer que lo que guarde después, aunque sea menos.",
      ),
      situacion(
        "Tu tía guarda sus ahorros en efectivo en un cajón desde hace años. ¿Qué regla aplica?",
        "proteger",
        "La plata en el cajón no se pierde, pero cada año compra menos.",
      ),
      {
        tipo: "idea",
        titulo: "¿Y a ti?",
        texto: `Valentina gana ${formatearCOP(SALARIO_EJEMPLO)} y a su cuenta le llegan ${formatearCOP(neto)}. ¿Y a ti? Tu contrato, tu sueldo y tus descuentos son otros.`,
        tuyo: null,
      },
      {
        tipo: "idea",
        titulo: "Qué hace Luca con tu desprendible",
        texto:
          "Lo lee línea por línea, te explica en palabras simples a dónde va tu plata y calcula tus fechas, como la prima y las cesantías. " +
          "Y te promete tres cosas: nunca te pide las claves del banco, no vende tus datos y lo borras cuando quieras.",
        tuyo: null,
      },
      {
        tipo: "accion",
        texto: "Ubica tu último desprendible: el correo de nómina, el portal de tu empresa o una foto. Solo ubícalo, no tienes que subirlo.",
        comoSeComprueba: "Ya sé dónde está",
      },
    ],
  };
}

/** El Módulo 0 con las cifras de la fecha `hoy` (el neto de Valentina depende de las normas vigentes). */
export function loBasico(hoy: string): Modulo {
  const neto = netoDelMes(SALARIO_EJEMPLO, hoy);
  return {
    id: "lo-basico",
    orden: 0,
    capacidad: "G",
    titulo: "Lo básico",
    promesa: "Al terminar sabes a dónde se va la plata, por qué crece o cobra con el tiempo y qué le pasa cuando los precios suben.",
    portada: "00-lo-basico",
    medalla: "00-lo-basico",
    publicado: false,
    lecciones: [flujo(neto), necesidadGusto(), crece(), cobra(), precios(), tusNumeros(neto)],
  };
}
