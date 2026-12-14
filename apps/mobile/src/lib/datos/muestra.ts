import {
  AGUA_INICIAL,
  aportesDelEmpleado,
  calcularRacha,
  calificarReto,
  type ChecklistGuardada,
  type DocumentoLeido,
  eventosDePlata,
  formatearCOP,
  type Gamificacion,
  gotasDeLeccion,
  gotasDelReto,
  medallaConReto,
  netoDelMes,
  type PerfilFinanciero,
  type Progreso,
  type Renglon,
  type TipoDocumento,
} from '@makers/core';

import { ProblemaLuca } from './errores';
import type { FuenteDeDatos } from './fuente';
import { modulosPara } from '@makers/contenido';

/*
 * Datos de muestra: el caso ficticio de Valentina del prototipo. Solo se escriben a mano los datos de
 * entrada (lo que diría cada papel); toda cifra derivada sale de packages/core/src/cuentas.ts.
 */

const HOY = '2026-11-15';

/** Lo que trae el desprendible ficticio de noviembre. */
const PAPEL = {
  empresa: 'Logística Andina S.A.S.',
  cargo: 'Analista de compras',
  fechaIngreso: '2026-10-01',
  salario: 3_600_000,
  diaDePago: 30,
} as const;

/** Lo que traen el extracto de la tarjeta y la oferta del préstamo de la decisión. */
export const PAPELES_DECISION = {
  saldo: 2_400_000,
  tasaTarjeta: 26.5,
  tasaPrestamo: 18.9,
  seguroMensual: 4_800,
} as const;

const tasa = (n: number) => `${n.toFixed(2).replace('.', ',')} % E.A.`;
const r = (clave: string, etiqueta: string, texto: string, monto: number | null): Renglon => ({ clave, etiqueta, texto, monto, confianza: 'alta', explicacion: null });

function desprendible(salario: number): DocumentoLeido {
  const { salud, pension, solidaridad } = aportesDelEmpleado(salario, HOY);
  return {
    id: 'muestra-desprendible-nov-2026',
    tipo: 'desprendible',
    titulo: PAPEL.empresa,
    periodo: '1 al 30 de noviembre de 2026',
    subidoEn: `${HOY}T14:20:00.000Z`,
    renglones: [
      r('salario_basico', 'Salario básico', 'Salario básico', salario),
      r('salud', 'Salud', 'Aporte salud 4 %', salud),
      r('pension', 'Pensión', 'Aporte pensión 4 %', pension),
      ...(solidaridad > 0 ? [r('solidaridad', 'Fondo de Solidaridad', 'FSP 1 %', solidaridad)] : []),
      r('neto', 'Neto a pagar', 'Neto a pagar', netoDelMes(salario, HOY)),
    ],
  };
}

const extracto = (): DocumentoLeido => ({
  id: 'muestra-extracto-nov-2026',
  tipo: 'extracto',
  titulo: 'Tarjeta de crédito',
  periodo: 'Extracto de noviembre de 2026',
  subidoEn: `${HOY}T15:02:00.000Z`,
  renglones: [
    r('saldo_total', 'Saldo total', 'Saldo total', PAPELES_DECISION.saldo),
    r('tasa_ea', 'Tasa de interés', tasa(PAPELES_DECISION.tasaTarjeta), null),
    r('fecha_limite', 'Fecha límite de pago', '12 dic 2026', null),
  ],
});

const oferta = (): DocumentoLeido => ({
  id: 'muestra-oferta-prestamo',
  tipo: 'oferta_credito',
  titulo: 'Préstamo de libre inversión',
  periodo: 'Oferta preaprobada',
  subidoEn: `${HOY}T15:03:00.000Z`,
  renglones: [
    r('monto', 'Monto', 'Monto', PAPELES_DECISION.saldo),
    r('tasa_ea', 'Tasa de interés', tasa(PAPELES_DECISION.tasaPrestamo), null),
    r('plazo', 'Plazo', '6 a 36 meses', null),
    r('seguro', 'Seguro de vida', 'Seguro de vida al mes', PAPELES_DECISION.seguroMensual),
  ],
});

/** Explicación en lenguaje llano de cada renglón, con la cuenta hecha con las cifras del papel. */
function explicar(doc: DocumentoLeido): DocumentoLeido {
  const monto = (clave: string) => doc.renglones.find((x) => x.clave === clave)?.monto ?? 0;
  const c = (n: number) => formatearCOP(n).slice(1);
  const textos: Record<string, string> = {
    salario_basico: 'Lo que pactaste en el contrato por un mes completo. De aquí salen casi todas las demás cuentas: salud, pensión, prima y cesantías.',
    salud: `Va a tu EPS y es lo que te da derecho a citas, exámenes y urgencias. Es el 4 % de tu salario: ${c(monto('salario_basico'))} × 4 % = ${c(monto('salud'))}.`,
    pension: 'Va a tu ahorro para la vejez, a tu nombre. También es el 4 % de tu salario. Tu empresa pone otra parte que no ves en este papel.',
    solidaridad: 'Un aporte extra a pensión que pagan quienes ganan desde cuatro salarios mínimos.',
    neto: `Lo que te consignan: el salario menos los descuentos. ${c(monto('salario_basico'))} − ${c(monto('salud'))} − ${c(monto('pension'))}.`,
    saldo_total: 'Todo lo que le debes hoy a la tarjeta, incluidas las compras a cuotas que aún no has pagado.',
    tasa_ea: 'Lo que te cobran de interés en un año. Para comparar dos créditos, compara esta tasa y el costo total, no la cuota.',
    fecha_limite: 'Hasta ese día puedes pagar sin que te cobren intereses de mora ni te reporten.',
    monto: 'La plata que te prestan. Con ella pagarías la tarjeta completa.',
    plazo: 'Los meses en que lo pagarías. A más meses la cuota baja, pero el total sube.',
    seguro: 'Un seguro de vida que se suma a cada cuota. Hace que el préstamo cueste más de lo que dice su tasa.',
  };
  return { ...doc, renglones: doc.renglones.map((x) => ({ ...x, explicacion: textos[x.clave] ?? null })) };
}

const esperar = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const PERFIL_VACIO: PerfilFinanciero = {
  nombre: 'Valentina',
  empresa: null,
  cargo: null,
  salario: null,
  diaDePago: null,
  fechaIngreso: null,
  deudas: [],
  meta: null,
  vivienda: null,
};

let guardado: PerfilFinanciero = PERFIL_VACIO;

let documentosGuardados: DocumentoLeido[] = [];
let progresoGuardado: Progreso = { leccionesTerminadas: [], medallas: [] };
let bienvenidaTerminada: string | null = null;
let eventosRegistrados: string[] = [];
/** Como drop_movements y activity_days: gotas por clave "tipo|ref" (una vez cada una) y días con lección. */
let movimientosDeGotas = new Map<string, number>();
let diasActivos: string[] = [];
/** Como challenge_rounds (por módulo, en orden; `aciertos` y `aprobado` en null mientras está abierta) y saved_checklists. */
type RondaDeMuestra = { ronda: number; aciertos: number | null; de: number; aprobado: boolean | null };
let rondasDeReto: Record<string, RondaDeMuestra[]> = {};
let checklistsGuardadas: ChecklistGuardada[] = [];

function sumarAlProgreso(p: Progreso) {
  const unir = (a: string[], b: string[]) => [...new Set([...a, ...b])];
  progresoGuardado = { leccionesTerminadas: unir(progresoGuardado.leccionesTerminadas, p.leccionesTerminadas), medallas: unir(progresoGuardado.medallas, p.medallas) };
  return progresoGuardado;
}

/** El módulo con su reto y todas sus lecciones con gotas, o el mismo error que la API (404 o 409 con `faltan`). */
function moduloConReto(moduloId: string) {
  const modulo = modulosPara(guardado, HOY).find((m) => m.id === moduloId);
  if (!modulo?.reto) throw new ProblemaLuca('servidor', 'Ese módulo no tiene reto', 404);
  const faltan = modulo.lecciones.map((l) => l.id).filter((id) => !movimientosDeGotas.has(`leccion|${id}`));
  if (faltan.length) throw new ProblemaLuca('servidor', 'Termina las lecciones del módulo antes del reto', 409, { error: 'Termina las lecciones del módulo antes del reto', faltan });
  return modulo;
}

/** Suma un movimiento si su clave no estaba, como la clave única de la tabla. Devuelve si se sumó. */
function sumarGotas(clave: string, gotas: number) {
  if (movimientosDeGotas.has(clave)) return false;
  movimientosDeGotas.set(clave, gotas);
  return true;
}
const estadoDeGotas = (): Gamificacion => ({
  gotas: [...movimientosDeGotas.values()].reduce((a, b) => a + b, 0),
  agua: AGUA_INICIAL,
  racha: calcularRacha(diasActivos, HOY),
});

/** Respuesta escrita de Luca en la conversación de la decisión (sin modelo). */
const RESPUESTA_DEMO = 'Entiendo. Es una decisión que vale la pena mirar con calma y con tus números, no a ojo.';

export const fuenteDeMuestra: FuenteDeDatos = {
  hoy: () => HOY,
  perfil: async () => guardado,
  guardarPerfil: async (perfil) => {
    guardado = perfil;
  },
  documentos: async () => documentosGuardados,
  leerDocumento: async (archivo) => {
    await esperar(300);
    const doc = archivo.pista === 'extracto' ? extracto() : archivo.pista === 'oferta_credito' ? oferta() : desprendible(PAPEL.salario);
    documentosGuardados = [doc, ...documentosGuardados.filter((d) => d.id !== doc.id)];
    return doc;
  },
  explicarDocumento: async (doc) => {
    await esperar(300);
    return explicar(doc);
  },
  eventos: async (perfil) => eventosDePlata(perfil, HOY),
  modulos: async (perfil) => modulosPara(perfil, HOY),
  progreso: async () => progresoGuardado,
  sumarProgreso: async (p) => {
    // Como POST /progreso: las medallas de módulos con reto solo llegan aprobándolo.
    const conReto = new Set(modulosPara(guardado, HOY).filter(medallaConReto).map((m) => m.id));
    sumarAlProgreso({ leccionesTerminadas: p.leccionesTerminadas, medallas: p.medallas.filter((m) => !conReto.has(m)) });
    return progresoGuardado;
  },
  // Las mismas cuentas de core que usa la API; la demostración solo guarda en memoria.
  gotas: async () => estadoDeGotas(),
  terminarLeccion: async (id, respuestas) => {
    const leccion = modulosPara(guardado, HOY).flatMap((m) => m.lecciones).find((l) => l.id === id);
    if (!leccion) throw new Error(`No existe la lección ${id}`);
    const ganadas = gotasDeLeccion(leccion, respuestas);
    const primeraVez = sumarGotas(`leccion|${id}`, ganadas.total);
    if (!diasActivos.includes(HOY)) diasActivos = [...diasActivos, HOY];
    const progreso = sumarAlProgreso({ leccionesTerminadas: [id], medallas: [] });
    return { ganadas: primeraVez ? ganadas : { pasos: 0, leccion: 0, total: 0 }, primeraVez, estado: estadoDeGotas(), progreso };
  },
  // Las mismas validaciones y cuentas que POST /retos/:id/empezar y /aprobar, con los mismos códigos de error.
  empezarReto: async (moduloId) => {
    const modulo = moduloConReto(moduloId);
    const rondas = rondasDeReto[moduloId] ?? [];
    const ronda = rondas.length + 1;
    rondasDeReto = { ...rondasDeReto, [moduloId]: [...rondas, { ronda, aciertos: null, de: modulo.reto!.preguntas.length, aprobado: null }] };
    return { ronda };
  },
  aprobarReto: async (moduloId, respuestas) => {
    const modulo = moduloConReto(moduloId);
    const nota = calificarReto(modulo.reto!, respuestas);
    if (!nota) throw new ProblemaLuca('archivo', 'Responde cada pregunta del reto una vez', 400);
    const ultima = (rondasDeReto[moduloId] ?? []).at(-1);
    if (!ultima) throw new ProblemaLuca('servidor', 'Empieza el reto antes de mandar tus respuestas', 409, {});
    let calificada = { ...nota, ronda: ultima.ronda };
    if (ultima.aprobado === null) Object.assign(ultima, { aciertos: nota.aciertos, aprobado: nota.aprobado });
    else if (ultima.aprobado && ultima.aciertos !== null) calificada = { aciertos: ultima.aciertos, de: ultima.de, aprobado: true, falladas: [], ronda: ultima.ronda };
    else throw new ProblemaLuca('servidor', 'Esa ronda ya terminó. Empieza otra.', 409, {});
    let ganadas = { reto: 0, perfecto: 0, total: 0 };
    if (calificada.aprobado) {
      sumarAlProgreso({ leccionesTerminadas: [], medallas: [moduloId] });
      const posibles = gotasDelReto(calificada, calificada.ronda);
      const reto = sumarGotas(`reto|${moduloId}`, posibles.reto) ? posibles.reto : 0;
      const perfecto = posibles.perfecto > 0 && sumarGotas(`reto_perfecto|${moduloId}`, posibles.perfecto) ? posibles.perfecto : 0;
      ganadas = { reto, perfecto, total: reto + perfecto };
    }
    const refs = [moduloId, ...modulo.lecciones.map((l) => l.id)];
    const gotasDelModulo = [...movimientosDeGotas.entries()].filter(([clave]) => refs.includes(clave.split('|')[1]!)).reduce((t, [, g]) => t + g, 0);
    return { ...calificada, ganadas, gotasDelModulo, estado: estadoDeGotas(), progreso: progresoGuardado };
  },
  checklists: async () => checklistsGuardadas,
  guardarChecklist: async (id) => {
    // Como la API: solo listas que existen en el contenido.
    const existe = modulosPara(guardado, HOY).some((m) => m.lecciones.some((l) => l.pasos.some((p) => p.tipo === 'checklist' && p.id === id)));
    if (!existe) throw new ProblemaLuca('servidor', 'No encontré esa lista', 404);
    if (!checklistsGuardadas.some((c) => c.id === id)) checklistsGuardadas = [...checklistsGuardadas, { id, guardadaEn: new Date().toISOString() }];
    return checklistsGuardadas;
  },
  crearDecision: async (pregunta) => ({ id: `demo-${Date.now()}`, pregunta, documentos: [], caminoElegido: null, motivos: [], nota: null, creadaEn: new Date().toISOString() }),
  conversar: async (_id, _mensaje, _historial, _docs, alEvento) => {
    for (const palabra of RESPUESTA_DEMO.split(/(?<= )/)) {
      await esperar(40);
      alEvento({ tipo: 'texto', delta: palabra });
    }
    alEvento({ tipo: 'fin', runId: null, estado: 'ok' });
  },
  cerrarDecision: async (id, cierre) => ({ id, pregunta: '¿Mínimo, diferir o préstamo?', documentos: cierre.documentos, caminoElegido: cierre.caminoElegido, motivos: cierre.motivos, nota: cierre.nota, creadaEn: new Date().toISOString() }),
  bienvenida: async () => ({ terminadaEn: bienvenidaTerminada }),
  terminarBienvenida: async () => ({ terminadaEn: (bienvenidaTerminada ??= new Date().toISOString()) }),
  registrarEvento: async (name, properties) => {
    eventosRegistrados.push(name);
    // Para revisar la medición en el recorrido: sale en la consola de Metro.
    if (__DEV__) console.log('[evento de muestra]', name, JSON.stringify(properties));
  },
  yaRegistrado: async (name) => eventosRegistrados.includes(name),
  borrarTodo: async () => reiniciarMuestra(),
  // En la demostración no hay cuenta: solo se vuelve a empezar.
  borrarCuenta: async () => reiniciarMuestra(),
};

/** Vuelve al estado inicial: cada vez que alguien entra a la demostración empieza de cero. */
export function reiniciarMuestra() {
  guardado = PERFIL_VACIO;
  documentosGuardados = [];
  progresoGuardado = { leccionesTerminadas: [], medallas: [] };
  bienvenidaTerminada = null;
  eventosRegistrados = [];
  movimientosDeGotas = new Map();
  diasActivos = [];
  rondasDeReto = {};
  checklistsGuardadas = [];
}

/** Lo que el desprendible le enseña a Luca del perfil. */
export function perfilDesdeDesprendible(perfil: PerfilFinanciero, doc: DocumentoLeido): PerfilFinanciero {
  const salario = doc.renglones.find((x) => x.clave === 'salario_basico')?.monto ?? perfil.salario;
  return { ...perfil, empresa: doc.titulo, cargo: PAPEL.cargo, fechaIngreso: PAPEL.fechaIngreso, diaDePago: PAPEL.diaDePago, salario };
}

/** Datos de entrada para las preguntas del celular a cuotas (lo que la persona contaría). */
export const CELULAR_DE_MUESTRA = { cuotaMensual: 186_000, cuotasRestantes: 3, diaDePago: 5 } as const;

/** Archivos que ofrece la hoja de subir mientras no hay selector real. */
export const ARCHIVOS_DE_MUESTRA: { tipo: TipoDocumento; nombre: string; donde: string }[] = [
  { tipo: 'extracto', nombre: 'extracto-nov-2026.pdf', donde: 'Descargas · hoy' },
  { tipo: 'oferta_credito', nombre: 'oferta-prestamo.pdf', donde: 'Correo · ayer' },
];
