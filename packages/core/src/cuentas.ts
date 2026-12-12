import { consultarNorma, hoyEnColombia } from "@makers/conocimiento";
import { aplicarPorcentaje, type Pesos, pesos } from "./dinero";
import type { EventoDePlata, Paso, PerfilFinanciero } from "./esquemas";

/*
 * Cuentas de plata de Luca. Funciones puras: mismas entradas, mismo resultado.
 * Las cifras legales salen de @makers/conocimiento en la fecha de la cuenta; si no hay norma vigente, lanzan.
 * Fechas "AAAA-MM-DD". Plata entera en pesos.
 */

function norma(clave: string, fecha: string): number {
  const n = consultarNorma(clave, fecha);
  if (!n) throw new Error(`No hay una norma vigente "${clave}" al ${fecha}`);
  return n.valor;
}

// ---------- Fechas ----------

const partes = (fecha: string) => fecha.split("-").map(Number) as [number, number, number];
const ultimoDia = (año: number, mes: number) => new Date(Date.UTC(año, mes, 0)).getUTCDate();
const dd = (n: number) => String(n).padStart(2, "0");
/** Fecha con el día recortado al último del mes (un 31 en noviembre queda en 30). */
const fecha = (año: number, mes: number, dia: number) => `${año}-${dd(mes)}-${dd(Math.min(dia, ultimoDia(año, mes)))}`;

/**
 * Días entre dos fechas, ambas incluidas, en año comercial de 360 días (meses de 30), como se
 * liquidan prima y cesantías. El 31 cuenta como 30 y el último día de febrero también.
 */
export function dias360(desde: string, hasta: string): number {
  const [a1, m1, d1] = partes(desde);
  const [a2, m2, d2] = partes(hasta);
  const ajustar = (a: number, m: number, d: number) => (d === ultimoDia(a, m) ? 30 : Math.min(d, 30));
  return (a2 - a1) * 360 + (m2 - m1) * 30 + ajustar(a2, m2, d2) - ajustar(a1, m1, d1) + 1;
}

/** Días trabajados dentro de un periodo, contando desde la fecha de ingreso si fue después de que empezó. */
export function diasTrabajados(fechaIngreso: string, desde: string, hasta: string): number {
  const inicio = fechaIngreso > desde ? fechaIngreso : desde;
  return inicio > hasta ? 0 : dias360(inicio, hasta);
}

// ---------- Sueldo ----------

export type Aportes = { salud: Pesos; pension: Pesos; solidaridad: Pesos };

/** Lo que se le descuenta al empleado por salud, pensión y Fondo de Solidaridad Pensional. */
export function aportesDelEmpleado(salario: Pesos, fecha: string): Aportes {
  // shortcut: desde 16 SMMLV hay un aporte escalonado que no está en conocimiento; cargarlo si llega alguien con ese salario.
  if (salario >= limiteDelNeto(fecha)) throw new RangeError("El neto por encima de 16 salarios mínimos no está implementado");
  return {
    salud: aplicarPorcentaje(salario, norma("aporte_salud_empleado", fecha)),
    pension: aplicarPorcentaje(salario, norma("aporte_pension_empleado", fecha)),
    solidaridad: salario >= umbralSolidaridad(fecha) ? aplicarPorcentaje(salario, norma("fondo_solidaridad_pensional", fecha)) : 0,
  };
}

/** Salario desde el cual se paga el 1 % al Fondo de Solidaridad Pensional: 4 SMMLV (incluido). */
export function umbralSolidaridad(fecha: string): Pesos {
  return 4 * norma("smmlv", fecha);
}

/**
 * Cotización total a pensión, en porcentaje del salario: 16 % (Decreto 4982 de 2007, art. 1). El trabajador pone el
 * 25 % (Ley 797 de 2003, art. 7), que es la norma `aporte_pension_empleado` (4 %); la empresa pone el resto (12 %).
 * Falta verificación humana: no es una norma de conocimiento porque un agente no las agrega. Se verifica en #13.
 */
export const COTIZACION_PENSION_TOTAL = 16;

/** La pensión de un mes: lo que pone el trabajador (se descuenta), lo que pone la empresa (aparte) y el total. */
export function aportesDePension(salario: Pesos, fecha: string): { trabajador: Pesos; empresa: Pesos; total: Pesos; porcentajeTrabajador: number; porcentajeEmpresa: number } {
  const porcentajeTrabajador = norma("aporte_pension_empleado", fecha);
  const porcentajeEmpresa = COTIZACION_PENSION_TOTAL - porcentajeTrabajador;
  const trabajador = aplicarPorcentaje(salario, porcentajeTrabajador);
  const empresa = aplicarPorcentaje(salario, porcentajeEmpresa);
  return { trabajador, empresa, total: trabajador + empresa, porcentajeTrabajador, porcentajeEmpresa };
}

/**
 * Neto del mes: salario menos los aportes del empleado. No incluye auxilio de transporte,
 * retención en la fuente ni otros descuentos (libranzas, embargos): el desprendible real manda.
 */
export function netoDelMes(salario: Pesos, fecha: string): Pesos {
  const { salud, pension, solidaridad } = aportesDelEmpleado(salario, fecha);
  return pesos(salario) - salud - pension - solidaridad;
}

/**
 * Primer salario que el neto ya no sabe calcular: 16 SMMLV, donde empieza el aporte escalonado al Fondo de
 * Solidaridad que no está en conocimiento. Para validar un salario escrito antes de llamar a las cuentas.
 */
export function limiteDelNeto(fecha: string): Pesos {
  return 16 * norma("smmlv", fecha);
}

/** Salario más alto que todavía recibe auxilio de transporte: 2 SMMLV (incluido). Es el escalón del neto. */
export function topeAuxilioDeTransporte(fecha: string): Pesos {
  return 2 * norma("smmlv", fecha);
}

/** true si el salario da derecho a auxilio de transporte (hasta 2 SMMLV): el auxilio cambia neto, prima y cesantías. */
export function tieneAuxilioDeTransporte(salario: Pesos, fecha: string): boolean {
  return salario <= topeAuxilioDeTransporte(fecha);
}

export type NetoConAuxilio = Aportes & { auxilio: Pesos; neto: Pesos };

/**
 * Neto del mes con auxilio de transporte, desglosado como en el desprendible:
 * salario − salud − pensión − solidaridad + auxilio (solo hasta 2 SMMLV).
 * Supone un mes completo trabajado y sin retención en la fuente ni otros descuentos.
 */
export function netoConAuxilio(salario: Pesos, fecha: string): NetoConAuxilio {
  const { salud, pension, solidaridad } = aportesDelEmpleado(salario, fecha);
  const auxilio = tieneAuxilioDeTransporte(salario, fecha) ? norma("auxilio_transporte", fecha) : 0;
  return { salud, pension, solidaridad, auxilio, neto: pesos(salario) - salud - pension - solidaridad + auxilio };
}

/**
 * "Mi neto" (Módulo 1, lección 5): el neto del mes del salario guardado en el perfil (`mi_bruto`), con auxilio de
 * transporte, con las normas de `fecha`. El perfil guarda solo el bruto y el neto se calcula al leerlo, así no queda
 * desfasado cuando cambian las normas. null si no hay salario, si es 0 o si core no lo sabe calcular (desde 16 SMMLV
 * o sin normas vigentes). Lo lee el módulo 3 ("Tu plan del mes") como punto de partida.
 */
export function netoDelPerfil(salario: Pesos | null, fecha: string): Pesos | null {
  if (salario === null || salario <= 0) return null;
  try {
    if (salario >= limiteDelNeto(fecha)) return null;
    return netoConAuxilio(salario, fecha).neto;
  } catch {
    return null;
  }
}

/**
 * Aproximación: bruto mensual en UVT desde el cual "aquí puede aparecer retención en la fuente".
 * 137,5 UVT ≈ $7.200.000 en 2026. Sale de 95 UVT (primer rango de la tabla del art. 383 del E.T.)
 * sobre la base depurada con salud, pensión y solidaridad (9 %) y la renta exenta del 25 %:
 * 95 ÷ (0,91 × 0,75) ≈ 139 UVT. Se redondea hacia abajo para avisar un poco antes. Deducciones
 * como dependientes, medicina prepagada o AFC suben el umbral real. Es un aviso, no un cálculo de retención.
 */
export const UMBRAL_AVISO_RETENCION_UVT = 137.5;

/** Umbral aproximado del aviso de retención en pesos para la fecha (ver UMBRAL_AVISO_RETENCION_UVT). */
export function umbralAvisoRetencion(fecha: string): Pesos {
  return Math.round(UMBRAL_AVISO_RETENCION_UVT * norma("uvt", fecha));
}

/**
 * Primer rango con retención de la tabla del art. 383 del Estatuto Tributario: base gravable mensual (depurada) de
 * más de 95 UVT. Falta verificación humana: sale del texto del Módulo 1 (docs/ideas/12), no de una norma de
 * conocimiento, porque un agente no las agrega. Se verifica en #13. La UVT sí es una norma verificada.
 */
export const UMBRAL_RETENCION_UVT = 95;

/**
 * Cifras que core usa sin ser normas verificadas de conocimiento (regla de IA 4). Un módulo que las muestre no se
 * publica hasta que una persona las cargue como norma con su clave (`norma`): lo revisa contenido.test.ts. Issue #13.
 */
export const CIFRAS_SIN_VERIFICAR = [
  { nombre: "COTIZACION_PENSION_TOTAL", valor: COTIZACION_PENSION_TOTAL, norma: "cotizacion_pension_total", modulos: ["desprendible"], issue: "#13" },
  { nombre: "UMBRAL_RETENCION_UVT", valor: UMBRAL_RETENCION_UVT, norma: "retencion_umbral_uvt", modulos: ["desprendible"], issue: "#13" },
] as const;

/** 95 UVT en pesos para la fecha: donde empieza la retención sobre la base depurada (no sobre el bruto). */
export function umbralRetencion(fecha: string): Pesos {
  return Math.round(UMBRAL_RETENCION_UVT * norma("uvt", fecha));
}

/** true si con ese bruto conviene avisar "aquí puede aparecer retención". Aproximado: el desprendible manda. */
export function puedeTenerRetencion(salario: Pesos, fecha: string): boolean {
  return salario >= umbralAvisoRetencion(fecha);
}

// ---------- Prestaciones ----------

/** Salario × días ÷ 360. Así se liquidan la prima (por semestre) y las cesantías (por año). */
const proporcional = (salario: Pesos, dias: number) => Math.round((pesos(salario) * dias) / 360);

/** Prima de servicios: 30 días de salario por año, pagada por semestre (CST art. 306). */
export const prima = (salario: Pesos, diasDelSemestre: number): Pesos => proporcional(salario, diasDelSemestre);

/** Cesantías: un mes de salario por año (CST art. 249). */
export const cesantias = (salario: Pesos, diasDelAño: number): Pesos => proporcional(salario, diasDelAño);

/** Intereses de cesantías: tasa anual proporcional a los días del año liquidado. */
export function interesesDeCesantias(cesantiasDelAño: Pesos, diasDelAño: number, fecha: string): Pesos {
  return Math.round((pesos(cesantiasDelAño) * norma("intereses_cesantias_tasa", fecha) * diasDelAño) / 36_000);
}

// ---------- Deudas ----------

export type CostoDeuda = { cuotas: number; primeraCuota: Pesos; intereses: Pesos; seguro: Pesos; total: Pesos };

/** Tasa mensual equivalente a una efectiva anual en porcentaje. 26.5 -> 0,01978... */
export const tasaMensual = (tasaEA: number) => (1 + tasaEA / 100) ** (1 / 12) - 1;

/**
 * Tarjeta de crédito diferida a n cuotas: abono fijo a capital más intereses sobre el saldo que queda.
 * A una cuota no cobra intereses. La primera cuota es la más alta.
 */
export function costoTarjeta(saldo: Pesos, tasaEA: number, cuotas: number): CostoDeuda {
  if (!Number.isInteger(cuotas) || cuotas < 1) throw new RangeError(`Cuotas inválidas: ${cuotas}`);
  pesos(saldo);
  if (cuotas === 1) return { cuotas, primeraCuota: saldo, intereses: 0, seguro: 0, total: saldo };
  const i = tasaMensual(tasaEA);
  const intereses = Math.round((i * saldo * (cuotas + 1)) / 2);
  return { cuotas, primeraCuota: Math.round(saldo / cuotas + i * saldo), intereses, seguro: 0, total: saldo + intereses };
}

/**
 * Plazo con el que se modela "pagar solo el mínimo". Es el supuesto del prototipo: el mínimo real
 * lo fija cada banco y sale del extracto.
 */
export const CUOTAS_PAGO_MINIMO = 36;

export const costoPagoMinimo = (saldo: Pesos, tasaEA: number) => costoTarjeta(saldo, tasaEA, CUOTAS_PAGO_MINIMO);

/** Préstamo de cuota fija (sistema francés) con un seguro fijo cada mes. La cuota incluye el seguro. */
export function costoPrestamo(monto: Pesos, tasaEA: number, meses: number, seguroMensual: Pesos = 0): CostoDeuda {
  if (!Number.isInteger(meses) || meses < 1) throw new RangeError(`Meses inválidos: ${meses}`);
  const i = tasaMensual(tasaEA);
  const capitalEIntereses = i === 0 ? pesos(monto) / meses : (pesos(monto) * i) / (1 - (1 + i) ** -meses);
  const cuota = Math.round(capitalEIntereses) + pesos(seguroMensual);
  const total = cuota * meses;
  const seguro = seguroMensual * meses;
  return { cuotas: meses, primeraCuota: cuota, intereses: total - monto - seguro, seguro, total };
}

/** Qué porcentaje del sueldo neto se va en cuotas, redondeado a entero. */
export function porcentajeDelSueldo(cuotas: Pesos, neto: Pesos): number {
  if (neto <= 0) throw new RangeError("El neto debe ser mayor que cero");
  return Math.round((pesos(cuotas) / pesos(neto)) * 100);
}

// ---------- Ahorro e inflación ----------

/**
 * Ahorro mensual con interés compuesto: un aporte fijo al final de cada mes y capitalización mensual
 * con la tasa mensual equivalente a la efectiva anual (en porcentaje). Devuelve lo puesto y lo que hay al final.
 */
export function ahorroMensual(aporte: Pesos, tasaEA: number, meses: number): { puesto: Pesos; total: Pesos } {
  if (!Number.isInteger(meses) || meses < 0) throw new RangeError(`Meses inválidos: ${meses}`);
  const i = tasaMensual(tasaEA);
  const puesto = pesos(aporte) * meses;
  return { puesto, total: i === 0 ? puesto : Math.round((aporte * ((1 + i) ** meses - 1)) / i) };
}

/** Un monto que crece a una tasa anual en porcentaje durante unos años: un precio con inflación, o una plata que rinde. */
export const valorFuturo = (monto: Pesos, tasaAnual: number, años: number): Pesos => Math.round(pesos(monto) * (1 + tasaAnual / 100) ** años);

/** Lo que compraría hoy un monto guardado quieto durante unos años, con una inflación anual en porcentaje. */
export const poderDeCompra = (monto: Pesos, inflacionAnual: number, años: number): Pesos => Math.round(pesos(monto) / (1 + inflacionAnual / 100) ** años);

export type PasoSimular = Extract<Paso, { tipo: "simular" }>;

/** Lo que pinta un paso "simular". `desglose` solo llega en el cálculo "neto". */
export type ResultadoSimular = { base: Pesos; resultado: Pesos; desglose?: NetoConAuxilio };

/**
 * Las cifras que pinta un paso "simular" con el deslizador en `valor`: años en "ahorro_compuesto" y
 * "poder_de_compra", salario bruto en pesos en "neto". `fecha` solo la usa "neto", para las normas vigentes
 * (si falta, hoy en Colombia).
 */
export function simular(paso: PasoSimular, valor: number, fecha?: string): ResultadoSimular {
  switch (paso.calculo) {
    case "ahorro_compuesto": {
      const { puesto, total } = ahorroMensual(paso.parametros.aporteMensual, paso.parametros.tasaEA, valor * 12);
      return { base: puesto, resultado: total };
    }
    case "poder_de_compra":
      return { base: paso.parametros.monto, resultado: poderDeCompra(paso.parametros.monto, paso.parametros.inflacionAnual, valor) };
    case "neto": {
      const desglose = netoConAuxilio(valor, fecha ?? hoyEnColombia());
      return { base: valor, resultado: desglose.neto, desglose };
    }
  }
}

/** Un punto por cada posición del deslizador, de `min` a `max`: la curva para el gráfico del paso. */
export function curvaDeSimular(paso: PasoSimular, fecha?: string): ({ valor: number } & ResultadoSimular)[] {
  const { min, max, paso: salto } = paso.variable;
  const puntos = [];
  for (let valor = min; valor <= max; valor += salto) puntos.push({ valor, ...simular(paso, valor, fecha) });
  return puntos;
}

// ---------- Lo que viene ----------

/**
 * Lo próximo que le pasa a la plata de la persona desde hoy (incluido): el siguiente sueldo, prima,
 * intereses de cesantías, cesantías y la siguiente cuota de cada deuda con día de pago. Ordenado por fecha.
 * Prima y cesantías se proyectan al final del periodo, suponiendo que sigue en el mismo trabajo.
 * Si el salario da derecho a auxilio de transporte, los montos van en null: sin la norma del auxilio no se pueden calcular bien.
 */
export function eventosDePlata(perfil: PerfilFinanciero, hoy: string): EventoDePlata[] {
  const eventos: EventoDePlata[] = [];
  const [año] = partes(hoy);
  const { salario, fechaIngreso, diaDePago } = perfil;
  // shortcut: sin la norma del auxilio de transporte no hay montos para salarios hasta 2 SMMLV; cargarla y sumarla.
  const conMonto = salario !== null && !tieneAuxilioDeTransporte(salario, hoy);
  const monto = (calcular: (s: Pesos) => Pesos) => (conMonto ? calcular(salario!) : null);

  /** La primera fecha con ese día del mes que cae en `desde` o después (este mes o el siguiente). */
  const proximoDiaDelMes = (dia: number, desde = hoy) => {
    const [a, m] = partes(desde);
    return [fecha(a, m, dia), m === 12 ? fecha(a + 1, 1, dia) : fecha(a, m + 1, dia)].find((f) => f >= desde)!;
  };

  if (salario !== null && diaDePago !== null) {
    const f = proximoDiaDelMes(diaDePago, fechaIngreso && fechaIngreso > hoy ? fechaIngreso : hoy);
    let neto: Pesos | null = null;
    try {
      neto = monto((s) => netoDelMes(s, f));
    } catch (e) {
      if (!(e instanceof RangeError)) throw e;
    }
    eventos.push({ fecha: f, tipo: "sueldo", titulo: "Tu sueldo", monto: neto, sentido: "entra" });
  }

  if (salario !== null && fechaIngreso) {
    // Prima: el próximo pago con días trabajados en su semestre.
    const semestres = [año, año + 1].flatMap((a) => [
      { desde: `${a}-01-01`, hasta: `${a}-06-30`, pago: fecha(a, 6, norma("prima_pago_junio", hoy)) },
      { desde: `${a}-07-01`, hasta: `${a}-12-31`, pago: fecha(a, 12, norma("prima_pago_diciembre", hoy)) },
    ]);
    const semestre = semestres.find((s) => s.pago >= hoy && diasTrabajados(fechaIngreso, s.desde, s.hasta) > 0);
    if (semestre) {
      const dias = diasTrabajados(fechaIngreso, semestre.desde, semestre.hasta);
      eventos.push({ fecha: semestre.pago, tipo: "prima", titulo: "Tu prima", monto: monto((s) => prima(s, dias)), sentido: "entra" });
    }

    // Intereses y cesantías se pagan a comienzos del año siguiente al que se liquidan.
    const años = [año - 1, año].map((a) => ({
      a,
      dias: diasTrabajados(fechaIngreso, `${a}-01-01`, `${a}-12-31`),
      intereses: fecha(a + 1, 1, norma("intereses_cesantias_pago_enero", hoy)),
      consignacion: fecha(a + 1, 2, norma("cesantias_consignacion_febrero", hoy)),
    }));
    const paraIntereses = años.find((x) => x.intereses >= hoy && x.dias > 0);
    if (paraIntereses) {
      const { dias, intereses } = paraIntereses;
      eventos.push({
        fecha: intereses,
        tipo: "intereses_cesantias",
        titulo: "Intereses de tus cesantías",
        monto: monto((s) => interesesDeCesantias(cesantias(s, dias), dias, intereses)),
        sentido: "entra",
      });
    }
    const paraCesantias = años.find((x) => x.consignacion >= hoy && x.dias > 0);
    if (paraCesantias) {
      const { dias, consignacion } = paraCesantias;
      eventos.push({
        fecha: consignacion,
        tipo: "cesantias",
        titulo: "Tus cesantías llegan a tu fondo",
        monto: monto((s) => cesantias(s, dias)),
        sentido: "entra",
      });
    }
  }

  for (const deuda of perfil.deudas) {
    if (deuda.cuotaMensual === null || !deuda.diaDePago || deuda.cuotasRestantes === 0) continue;
    eventos.push({
      fecha: proximoDiaDelMes(deuda.diaDePago),
      tipo: "cuota",
      titulo: `Cuota: ${deuda.nombre}`,
      monto: deuda.cuotaMensual,
      sentido: "sale",
    });
  }

  return eventos.sort((x, y) => (x.fecha < y.fecha ? -1 : x.fecha > y.fecha ? 1 : 0));
}


// ---------- Predicción ----------

type PasoEstimar = Extract<Paso, { tipo: "estimar" }>;

/**
 * Lo que Luca dice al revelar una predicción según qué tan cerca quedó (`cercania` del paso): `cerca` si quedó a
 * menos de `margen` pesos de la respuesta, `lejos` si no, y `exacto` (o `cerca`) si es justo la respuesta.
 * null si el paso no trae `cercania`.
 */
export function textoDePrediccion(paso: PasoEstimar, predicho: Pesos): string | null {
  if (!paso.cercania) return null;
  const distancia = Math.abs(pesos(predicho) - paso.respuesta);
  if (distancia === 0) return paso.cercania.exacto ?? paso.cercania.cerca;
  return distancia < paso.cercania.margen ? paso.cercania.cerca : paso.cercania.lejos;
}
