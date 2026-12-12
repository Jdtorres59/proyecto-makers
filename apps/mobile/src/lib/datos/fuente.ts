import type {
  Bienvenida,
  ChecklistGuardada,
  Decision,
  DocumentoLeido,
  EventoDePlata,
  EventoIA,
  Gamificacion,
  Modulo,
  PerfilFinanciero,
  Progreso,
  RespuestaDePaso,
  ResultadoDeLeccion,
  ResultadoDeReto,
  RondaDeReto,
  RondaEmpezada,
  TipoDocumento,
} from '@makers/core';

/** Un archivo elegido por la persona (selector o cámara). En el modo demostración solo trae `pista`. */
export type Archivo = { uri: string; nombre: string; mime: string; pista?: TipoDocumento };

export type Turno = { rol: 'persona' | 'luca'; texto: string };
export type Cierre = { caminoElegido: string; motivos: string[]; nota: string | null; documentos: string[] };

/**
 * Lo que las pantallas le piden a "los datos de Luca". Dos implementaciones: `fuenteDeMuestra` (modo
 * demostración, el caso ficticio de Valentina) y `fuenteDeApi` (la API real con la sesión de Supabase).
 * Todo método puede lanzar `ProblemaLuca`.
 */
export interface FuenteDeDatos {
  /** Fecha de hoy para las cuentas, "AAAA-MM-DD". */
  hoy(): string;
  perfil(): Promise<PerfilFinanciero>;
  guardarPerfil(perfil: PerfilFinanciero): Promise<void>;
  /** Los documentos ya leídos, del más nuevo al más viejo. */
  documentos(): Promise<DocumentoLeido[]>;
  /** Sube y lee un documento. */
  leerDocumento(archivo: Archivo): Promise<DocumentoLeido>;
  /** Llena `explicacion` en cada renglón. */
  explicarDocumento(doc: DocumentoLeido): Promise<DocumentoLeido>;
  eventos(perfil: PerfilFinanciero): Promise<EventoDePlata[]>;
  /** Los 12 módulos del núcleo, de @makers/contenido. */
  modulos(perfil: PerfilFinanciero): Promise<Modulo[]>;
  progreso(): Promise<Progreso>;
  /** Suma lecciones y medallas; devuelve el progreso completo. */
  sumarProgreso(p: Progreso): Promise<Progreso>;
  /** Gotas, agua y racha (GET /gotas). */
  gotas(): Promise<Gamificacion>;
  /** Termina una lección (POST /lecciones/:id/terminar): la deja en el progreso, cuenta para la racha y da sus gotas la primera vez. */
  terminarLeccion(id: string, respuestas: RespuestaDePaso[]): Promise<ResultadoDeLeccion>;
  /** Empieza una ronda del reto (POST /retos/:id/empezar): desde aquí cuenta, aunque la persona salga a la mitad. */
  empezarReto(modulo: string): Promise<RondaEmpezada>;
  /** Manda una ronda del reto final de un módulo (POST /retos/:id/aprobar): la califica y, si aprueba, da medalla y gotas. */
  aprobarReto(modulo: string, ronda: RondaDeReto): Promise<ResultadoDeReto>;
  /** Las listas que la persona guardó en su perfil (GET /checklists). */
  checklists(): Promise<ChecklistGuardada[]>;
  /** "Guardar en mi perfil" de un paso checklist; devuelve las guardadas. */
  guardarChecklist(id: string): Promise<ChecklistGuardada[]>;
  crearDecision(pregunta: string): Promise<Decision>;
  /** Conversa con Luca sobre la decisión; avisa cada evento a medida que llega. */
  conversar(decisionId: string, mensaje: string, historial: Turno[], documentos: string[], alEvento: (e: EventoIA) => void): Promise<void>;
  cerrarDecision(decisionId: string, cierre: Cierre): Promise<Decision>;
  /** Si la persona terminó la bienvenida (GET /bienvenida). */
  bienvenida(): Promise<Bienvenida>;
  /** La marca como terminada (POST /bienvenida). La primera vez cuenta. */
  terminarBienvenida(): Promise<Bienvenida>;
  /** Un evento de uso en la tabla `events`. No lanza: medir no puede romper la app. */
  registrarEvento(name: string, properties: Record<string, unknown>): Promise<void>;
  /** Si la persona ya registró un evento con ese nombre. */
  yaRegistrado(name: string): Promise<boolean>;
  /** Borra todo lo que Luca sabe. */
  borrarTodo(): Promise<void>;
  /** Borra la cuenta y todo lo que Luca sabe (Apple lo exige). Después hay que cerrar sesión. */
  borrarCuenta(): Promise<void>;
}
