import {
  type Decision,
  type DocumentoLeido,
  type EventoDePlata,
  EventoDeUso,
  type EventoIA,
  type Gamificacion,
  type Modulo,
  type PerfilFinanciero,
  type Progreso,
  type RespuestaDePaso,
  type ResultadoDeLeccion,
  type ResultadoDeReto,
  type RondaDeReto,
} from '@makers/core';
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';

import { fuenteDeApi } from './api';
import { comoProblema, type ProblemaLuca } from './errores';
import type { Archivo, Cierre, FuenteDeDatos, Turno } from './fuente';
import { fuenteDeMuestra, perfilDesdeDesprendible, reiniciarMuestra } from './muestra';

/** Un destino del plan de la prima. */
export type Destino = { id: string; nombre: string; monto: number };

/** Lo que la pantalla de cierre y "Lo que viene" necesitan de la decisión además del contrato `Decision`. */
/**
 * Por qué no salió una llamada del reto, para decirlo distinto en la pantalla: faltan lecciones (409 con `faltan`), la
 * ronda ya no está abierta (otro 409), las respuestas no calzan (400) o no hubo conexión o el servidor falló.
 */
export type FallaDeReto = { ok: false; tipo: 'lecciones'; faltan: string[] } | { ok: false; tipo: 'ronda' | 'invalido' | 'red' };

function fallaDeReto(e: unknown): FallaDeReto {
  const p = comoProblema(e);
  if (p.estado === 409) {
    const faltan = (p.cuerpo as { faltan?: unknown } | undefined)?.faltan;
    return Array.isArray(faltan) && faltan.length ? { ok: false, tipo: 'lecciones', faltan: faltan.map(String) } : { ok: false, tipo: 'ronda' };
  }
  return { ok: false, tipo: p.estado === 400 ? 'invalido' : 'red' };
}

export type ResumenDecision = { total: number; primeraCuota: number; cuotas: number; abono: number };

type Estado = {
  /** true en el modo demostración (datos ficticios, sin cuenta). */
  demo: boolean;
  hoy: string;
  /** Carga inicial: 'cargando', 'listo' o el problema que la impidió. */
  carga: 'cargando' | 'listo' | ProblemaLuca;
  recargar(): void;
  perfil: PerfilFinanciero | undefined;
  /** Si el último guardado del perfil falló, el problema; se limpia al guardar bien. */
  problemaGuardado: ProblemaLuca | null;
  documentos: DocumentoLeido[];
  /** El desprendible más reciente, si lo hay. */
  documento: DocumentoLeido | null;
  eventos: EventoDePlata[];
  modulos: Modulo[];
  progreso: Progreso;
  /** Gotas, agua y racha. Si la API no las pudo dar, en 0: no impide entrar. */
  gamificacion: Gamificacion;
  planPrima: Destino[] | null;
  decision: (Decision & { resumen: ResumenDecision }) | null;
  /** La decisión abierta (creada y sin cerrar) y los dos papeles que la persona subió para ella. */
  decisionEnCurso: Decision | null;
  papeles: { extracto: string | null; oferta: string | null };
  /** Archivo elegido para el desprendible que la pantalla de lectura va a leer. */
  archivoPendiente: Archivo | null;
  /** La persona terminó la bienvenida (GET /bienvenida), no "ya tiene salario". */
  bienvenidaLista: boolean;
  /** Inicio le ofrece dar sus números a quien no los dio, hasta que diga "Ahora no". */
  ofrecerNumeros: boolean;
  descartarOfertaNumeros(): void;
  /** Eventos de medición del Módulo 0 (tabla `events`). */
  registrarEvento(e: EventoDeUso): void;
  elegirArchivo(a: Archivo | null): void;
  /** Lee el desprendible pendiente y aprende de él lo que pueda (en la demo, el papel ficticio trae todo). */
  leerDesprendible(): Promise<DocumentoLeido>;
  leerDocumento(archivo: Archivo): Promise<DocumentoLeido>;
  explicarDocumento(id: string): Promise<void>;
  /** La persona corrige un monto que Luca leyó. Si es el salario, también cambia el perfil. */
  corregirRenglon(docId: string, clave: string, monto: number): void;
  actualizarPerfil(cambios: Partial<PerfilFinanciero>): Promise<void>;
  /** POST /bienvenida y entra a la app. */
  terminarBienvenida(): Promise<void>;
  /**
   * Termina una lección con las respuestas de sus pasos calificados. Devuelve las gotas ganadas y el estado nuevo,
   * o null si la API falló (la lección igual se intenta guardar). Reintentar es seguro: la API suma una sola vez.
   */
  terminarLeccion(id: string, respuestas: RespuestaDePaso[]): Promise<ResultadoDeLeccion | null>;
  /**
   * Para el reto final (issue #9): registra `reto_terminado` al terminar cada ronda, apruebe o no. `ronda` es 1 la
   * primera vez que la persona hace el reto de ese módulo. Solo mide: las gotas del reto las decide #9 con la API.
   */
  retoTerminado(modulo: string, reto: { aciertos: number; de: number; ronda: number }): void;
  /** Empieza una ronda del reto (issue #9): la API la cuenta desde ya, aunque la persona salga a la mitad. */
  empezarReto(modulo: string): Promise<{ ok: true; ronda: number } | FallaDeReto>;
  /**
   * Manda una ronda del reto final (issue #9). La API califica la ronda abierta con el contenido y, si aprueba, suma la
   * medalla y las gotas una vez. Reintentar es seguro.
   */
  aprobarReto(modulo: string, ronda: RondaDeReto): Promise<{ ok: true; resultado: ResultadoDeReto } | FallaDeReto>;
  /** Ids de las listas (paso checklist) que la persona guardó en su perfil. */
  checklists: string[];
  /** "Guardar en mi perfil". true si quedó guardada. */
  guardarChecklist(id: string): Promise<boolean>;
  /** Suma la medalla. Va después de que `terminarLeccion` resuelva, para no competir con ella. */
  ganarMedalla(modulo: string): Promise<void>;
  guardarPlanPrima(plan: Destino[]): void;
  iniciarDecision(pregunta: string): Promise<Decision>;
  /** `decisionId` explícito: justo después de crearla, el estado todavía no se actualizó. */
  conversar(decisionId: string, mensaje: string, historial: Turno[], alEvento: (e: EventoIA) => void): Promise<void>;
  guardarPapel(cual: 'extracto' | 'oferta', docId: string): void;
  cerrarDecision(cierre: Cierre, resumen: ResumenDecision): Promise<void>;
  borrarTodo(): Promise<void>;
  /** Borra la cuenta en el servidor. Quien llama cierra la sesión después. */
  borrarCuenta(): Promise<void>;
  /** Solo en desarrollo: muestra desbloqueados los módulos con `publicado: false` para poder recorrerlos. */
  verBorradores: boolean;
  alternarBorradores?: () => void;
};

const Contexto = createContext<Estado | null>(null);

export function useLuca() {
  const estado = use(Contexto);
  if (!estado) throw new Error('useLuca se usa dentro de ProveedorLuca');
  return estado;
}

const PROGRESO_VACIO: Progreso = { leccionesTerminadas: [], medallas: [] };
export const GAMIFICACION_VACIA: Gamificacion = { gotas: 0, agua: 0, racha: { actual: 0, mejor: 0, hoy: false } };
const sinRepetir = (lista: string[], id: string) => (lista.includes(id) ? lista : [...lista, id]);
/** Une dos progresos sin perder nada: una respuesta vieja que llega tarde no borra una lección ni una medalla. */
const unirProgreso = (a: Progreso, b: Progreso): Progreso => ({
  leccionesTerminadas: [...new Set([...a.leccionesTerminadas, ...b.leccionesTerminadas])],
  medallas: [...new Set([...a.medallas, ...b.medallas])],
});
const CLAVES_SALARIO = ['salario_basico', 'salario'];
/** Evento que guarda el "Ahora no" de la oferta de Inicio: así no se repite en otra sesión ni en otro teléfono. */
const NUMEROS_DESCARTADOS = 'inicio_numeros_descartado';

/** Día 15 del mes siguiente: primera cuota de una decisión de deuda. */
function primeraCuotaDesde(hoy: string) {
  const [a, m] = hoy.split('-').map(Number);
  return m === 12 ? `${a + 1}-01-15` : `${a}-${String(m + 1).padStart(2, '0')}-15`;
}

/**
 * Estado de Luca para una sesión. `activo` en false (sin sesión o sin autorización) no carga nada.
 * Se monta de nuevo al cambiar de persona o de modo (el layout le pone `key`), así nada se cruza.
 */
export function ProveedorLuca({ children, demo, activo }: { children: ReactNode; demo: boolean; activo: boolean }) {
  const fuente: FuenteDeDatos = demo ? fuenteDeMuestra : fuenteDeApi;
  const hoy = fuente.hoy();
  /**
   * Manda un evento de uso sin esperar. Se valida con el contrato antes de salir (un evento mal armado se avisa en la
   * consola y no se manda) y una falla nunca sube: registrar no puede romper la lección.
   */
  const registrar = (e: EventoDeUso) => {
    const valido = EventoDeUso.safeParse(e);
    if (!valido.success) return console.warn('Evento fuera del contrato, no se registra', e.name, valido.error.message);
    fuente.registrarEvento(valido.data.name, valido.data.properties).catch((err) => console.warn('No se registró el evento', e.name, err));
  };
  const [carga, setCarga] = useState<Estado['carga']>('cargando');
  const [intento, setIntento] = useState(0);
  const [perfil, setPerfil] = useState<PerfilFinanciero>();
  const [problemaGuardado, setProblemaGuardado] = useState<ProblemaLuca | null>(null);
  const [documentos, setDocumentos] = useState<DocumentoLeido[]>([]);
  const [eventosBase, setEventos] = useState<EventoDePlata[]>([]);
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [progreso, setProgreso] = useState<Progreso>(PROGRESO_VACIO);
  const [gamificacion, setGamificacion] = useState<Gamificacion>(GAMIFICACION_VACIA);
  const [checklists, setChecklists] = useState<string[]>([]);
  const [planPrima, setPlanPrima] = useState<Destino[] | null>(null);
  const [decision, setDecision] = useState<Estado['decision']>(null);
  const [decisionEnCurso, setDecisionEnCurso] = useState<Decision | null>(null);
  const [papeles, setPapeles] = useState<Estado['papeles']>({ extracto: null, oferta: null });
  const [archivoPendiente, setArchivoPendiente] = useState<Archivo | null>(null);
  const [bienvenidaLista, setBienvenidaLista] = useState(false);
  const [numerosDescartados, setNumerosDescartados] = useState(false);
  const [verBorradores, setVerBorradores] = useState(__DEV__);

  const refrescarDerivados = useCallback(
    async (p: PerfilFinanciero) => {
      const [ev, mods] = await Promise.all([fuente.eventos(p), fuente.modulos(p)]);
      setEventos(ev);
      setModulos(mods);
    },
    [fuente],
  );

  useEffect(() => {
    if (!activo) return;
    let vigente = true;
    if (demo) reiniciarMuestra();
    (async () => {
      try {
        const [p, docs, prog, bienvenida, descartados, gotas, listas] = await Promise.all([
          fuente.perfil(),
          fuente.documentos(),
          fuente.progreso(),
          fuente.bienvenida(),
          // Si esto falla, a lo sumo se ofrece una vez más: no vale la pena bloquear la entrada.
          fuente.yaRegistrado(NUMEROS_DESCARTADOS).catch(() => false),
          // Tampoco las gotas: con una API sin /gotas se entra igual, en 0.
          fuente.gotas().catch(() => GAMIFICACION_VACIA),
          // Una API sin la ruta nueva tampoco impide entrar: la lista se ve sin guardar.
          fuente.checklists().catch(() => []),
        ]);
        const [ev, mods] = await Promise.all([fuente.eventos(p), fuente.modulos(p)]);
        if (!vigente) return;
        setPerfil(p);
        setDocumentos(docs);
        setProgreso(prog);
        setGamificacion(gotas);
        setChecklists(listas.map((l) => l.id));
        setEventos(ev);
        setModulos(mods);
        setBienvenidaLista(bienvenida.terminadaEn !== null);
        setNumerosDescartados(descartados);
        setCarga('listo');
      } catch (e) {
        if (vigente) setCarga(comoProblema(e));
      }
    })();
    return () => {
      vigente = false;
    };
  }, [activo, demo, fuente, intento]);

  const agregarDocumento = (doc: DocumentoLeido) => setDocumentos((ds) => [doc, ...ds.filter((d) => d.id !== doc.id)]);

  const guardarPerfil = async (nuevo: PerfilFinanciero) => {
    setPerfil(nuevo);
    try {
      await fuente.guardarPerfil(nuevo);
      setProblemaGuardado(null);
      await refrescarDerivados(nuevo);
    } catch (e) {
      setProblemaGuardado(comoProblema(e));
    }
  };

  const eventos: EventoDePlata[] = decision
    ? [...eventosBase, { fecha: primeraCuotaDesde(hoy), tipo: 'decision' as const, titulo: decision.caminoElegido ?? 'Tu decisión', monto: decision.resumen.primeraCuota, sentido: 'sale' as const }].sort((x, y) =>
        x.fecha < y.fecha ? -1 : x.fecha > y.fecha ? 1 : 0,
      )
    : eventosBase;

  const valor: Estado = {
    demo,
    hoy,
    carga: activo ? carga : 'listo',
    recargar: () => (setCarga('cargando'), setIntento((n) => n + 1)),
    perfil,
    problemaGuardado,
    documentos,
    documento: documentos.find((d) => d.tipo === 'desprendible') ?? null,
    eventos,
    modulos,
    progreso,
    gamificacion,
    planPrima,
    decision,
    decisionEnCurso,
    papeles,
    archivoPendiente,
    bienvenidaLista,
    ofrecerNumeros: bienvenidaLista && perfil?.salario === null && !numerosDescartados,
    descartarOfertaNumeros() {
      setNumerosDescartados(true);
      registrar({ name: NUMEROS_DESCARTADOS, properties: {} });
    },
    registrarEvento: registrar,
    retoTerminado: (modulo, { aciertos, de, ronda }) => registrar({ name: 'reto_terminado', properties: { modulo, aciertos, de, ronda } }),
    elegirArchivo: setArchivoPendiente,
    async leerDesprendible() {
      const archivo = archivoPendiente ?? { uri: '', nombre: 'desprendible', mime: 'application/pdf', pista: 'desprendible' as const };
      const doc = await fuente.leerDocumento(archivo);
      agregarDocumento(doc);
      if (perfil) {
        // Con datos reales solo se toma el salario; empresa, día de pago e ingreso los confirma la persona.
        const salario = doc.renglones.find((x) => CLAVES_SALARIO.includes(x.clave))?.monto ?? perfil.salario;
        await guardarPerfil(demo ? perfilDesdeDesprendible(perfil, doc) : { ...perfil, salario });
      }
      return doc;
    },
    async leerDocumento(archivo) {
      const doc = await fuente.leerDocumento(archivo);
      agregarDocumento(doc);
      return doc;
    },
    async explicarDocumento(id) {
      const doc = documentos.find((d) => d.id === id);
      if (!doc || doc.renglones.every((x) => x.explicacion)) return;
      agregarDocumento(await fuente.explicarDocumento(doc));
    },
    corregirRenglon(docId, clave, monto) {
      setDocumentos((ds) =>
        ds.map((d) => (d.id === docId ? { ...d, renglones: d.renglones.map((r) => (r.clave === clave ? { ...r, monto, texto: r.texto, confianza: 'alta' as const } : r)) } : d)),
      );
      if (CLAVES_SALARIO.includes(clave) && perfil) guardarPerfil({ ...perfil, salario: monto });
    },
    actualizarPerfil: async (cambios) => {
      if (perfil) await guardarPerfil({ ...perfil, ...cambios });
    },
    async terminarBienvenida() {
      // Entra aunque el POST falle: lo peor que pasa es repetir la bienvenida la próxima vez, con su progreso guardado.
      await fuente.terminarBienvenida().catch((e) => console.warn('No se marcó la bienvenida', e));
      setBienvenidaLista(true);
    },
    async terminarLeccion(id, respuestas) {
      setProgreso((p) => ({ ...p, leccionesTerminadas: sinRepetir(p.leccionesTerminadas, id) }));
      try {
        const resultado = await fuente.terminarLeccion(id, respuestas);
        setProgreso((p) => unirProgreso(p, resultado.progreso));
        setGamificacion(resultado.estado);
        return resultado;
      } catch (e) {
        // Sin gotas esta vez, pero que la lección no se pierda (por ejemplo, con una API sin la ruta nueva).
        console.warn('No se sumaron las gotas de la lección', e);
        await fuente.sumarProgreso({ leccionesTerminadas: [id], medallas: [] }).then((p) => setProgreso((q) => unirProgreso(q, p)), () => {});
        return null;
      }
    },
    async empezarReto(modulo) {
      try {
        return { ok: true, ronda: (await fuente.empezarReto(modulo)).ronda };
      } catch (e) {
        console.warn('No se pudo empezar el reto', e);
        return fallaDeReto(e);
      }
    },
    async aprobarReto(modulo, ronda) {
      try {
        const resultado = await fuente.aprobarReto(modulo, ronda);
        setProgreso((p) => unirProgreso(p, resultado.progreso));
        setGamificacion(resultado.estado);
        return { ok: true, resultado };
      } catch (e) {
        console.warn('No se pudo mandar la ronda del reto', e);
        return fallaDeReto(e);
      }
    },
    checklists,
    async guardarChecklist(id) {
      try {
        setChecklists((await fuente.guardarChecklist(id)).map((l) => l.id));
        return true;
      } catch (e) {
        console.warn('No se guardó la lista', e);
        return false;
      }
    },
    async ganarMedalla(modulo) {
      setProgreso((p) => ({ ...p, medallas: sinRepetir(p.medallas, modulo) }));
      await fuente.sumarProgreso({ leccionesTerminadas: [], medallas: [modulo] }).then((p) => setProgreso((q) => unirProgreso(q, p)), () => {});
    },
    // shortcut: el plan de la prima vive solo en el teléfono; la API no tiene dónde guardarlo todavía.
    guardarPlanPrima: setPlanPrima,
    async iniciarDecision(pregunta) {
      const d = await fuente.crearDecision(pregunta);
      setDecisionEnCurso(d);
      setPapeles({ extracto: null, oferta: null });
      return d;
    },
    async conversar(decisionId, mensaje, historial, alEvento) {
      await fuente.conversar(decisionId, mensaje, historial, [papeles.extracto, papeles.oferta].filter((x) => x !== null), alEvento);
    },
    guardarPapel: (cual, docId) => setPapeles((p) => ({ ...p, [cual]: docId })),
    async cerrarDecision(cierre, resumen) {
      if (!decisionEnCurso) return;
      const cerrada = await fuente.cerrarDecision(decisionEnCurso.id, cierre);
      setDecision({ ...cerrada, resumen });
      setDecisionEnCurso(null);
    },
    async borrarTodo() {
      await fuente.borrarTodo();
      setDocumentos([]);
      setProgreso(PROGRESO_VACIO);
      setGamificacion(GAMIFICACION_VACIA);
      setChecklists([]);
      setPlanPrima(null);
      setDecision(null);
      setDecisionEnCurso(null);
      const p = await fuente.perfil();
      setPerfil(p);
      await refrescarDerivados(p);
      setBienvenidaLista(false);
      setNumerosDescartados(false);
    },
    borrarCuenta: () => fuente.borrarCuenta(),
    verBorradores: __DEV__ && verBorradores,
    alternarBorradores: __DEV__ ? () => setVerBorradores((v) => !v) : undefined,
  };
  return <Contexto value={valor}>{children}</Contexto>;
}

/** Los 12 módulos del núcleo: el Módulo 0 (Lo básico) no cuenta para el crecimiento ni para "de 12". */
export const nucleo = (modulos: Modulo[]) => modulos.filter((m) => m.orden > 0);

/** Etapa de crecimiento de Luca según módulos terminados (DESIGN.md): 0, 1 a 3, 4 a 7, 8 a 11, 12. */
export function etapaDeCrecimiento(terminados: number) {
  const etapas = ['0-semilla', '1-brote', '2-plantula', '3-arbolito', '4-arbol'] as const;
  return etapas[terminados === 0 ? 0 : terminados <= 3 ? 1 : terminados <= 7 ? 2 : terminados <= 11 ? 3 : 4];
}

/** Un módulo está terminado cuando ganó la medalla (cumplió su acción o aprobó su reto) y terminó todas sus lecciones. */
export function moduloTerminado(m: Modulo, p: Progreso) {
  return p.medallas.includes(m.id) && m.lecciones.every((l) => p.leccionesTerminadas.includes(l.id));
}

/** Se puede abrir si está publicado, o si en desarrollo se pidió ver borradores. */
export const moduloAbierto = (m: Modulo, verBorradores: boolean) => m.publicado || (verBorradores && m.lecciones.length > 0);
