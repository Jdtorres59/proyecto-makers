import { z } from "zod";

/** Lo que la app le pide a la API en POST /ai/run. */
export const SolicitudIA = z.object({
  agente: z.string().min(1),
  mensaje: z.string().trim().min(1).max(4000),
});
export type SolicitudIA = z.infer<typeof SolicitudIA>;

/** Lo que la API devuelve, una línea JSON por evento (NDJSON). */
export type EventoIA =
  | { tipo: "texto"; delta: string }
  | { tipo: "herramienta"; nombre: string }
  | { tipo: "fin"; runId: string | null; estado: "ok" | "rechazo" | "truncado" | "error" };

/*
 * Contratos de Luca 1.0. Son el acuerdo entre la app y la API: la app arma sus datos de
 * muestra con estos tipos y la API responde con ellos. Los edita solo quien trabaja el backend.
 * Plata: entero en pesos. Fechas: "AAAA-MM-DD".
 */

const Plata = z.number().int().nonnegative();
const Fecha = z.iso.date();

export const Deuda = z.object({
  id: z.string(),
  tipo: z.enum(["tarjeta", "celular", "credito", "educativo", "otra"]),
  nombre: z.string(),
  cuotaMensual: Plata.nullable(),
  cuotasRestantes: z.number().int().nonnegative().nullable(),
  saldo: Plata.nullable(),
  /** Tasa efectiva anual en porcentaje, por ejemplo 26.5. */
  tasaEA: z.number().nonnegative().nullable(),
  /** Día del mes en que se paga la cuota. Opcional para no romper datos de muestra anteriores. */
  diaDePago: z.number().int().min(1).max(31).nullable().optional(),
});
export type Deuda = z.infer<typeof Deuda>;

/** Lo que Luca sabe de la persona. Todo campo puede faltar: se llena de a poco. */
export const PerfilFinanciero = z.object({
  nombre: z.string().nullable(),
  empresa: z.string().nullable(),
  cargo: z.string().nullable(),
  salario: Plata.nullable(),
  diaDePago: z.number().int().min(1).max(31).nullable(),
  fechaIngreso: Fecha.nullable(),
  deudas: z.array(Deuda),
  meta: z.string().nullable(),
  vivienda: z.enum(["familia", "arriendo", "propia", "otra"]).nullable(),
});
export type PerfilFinanciero = z.infer<typeof PerfilFinanciero>;

export const TipoDocumento = z.enum(["desprendible", "extracto", "oferta_credito", "certificado_cesantias", "contrato", "otro"]);
export type TipoDocumento = z.infer<typeof TipoDocumento>;

/** Un renglón que la IA leyó de un documento. La persona siempre puede corregirlo. */
export const Renglon = z.object({
  clave: z.string(),
  etiqueta: z.string(),
  /** Tal como aparece en el papel. */
  texto: z.string(),
  monto: Plata.nullable(),
  confianza: z.enum(["alta", "media", "baja"]),
  /** Explicación en lenguaje llano; llega después, con /documentos/:id/explicar. */
  explicacion: z.string().nullable(),
});
export type Renglon = z.infer<typeof Renglon>;

export const DocumentoLeido = z.object({
  id: z.string(),
  tipo: TipoDocumento,
  titulo: z.string(),
  periodo: z.string().nullable(),
  subidoEn: z.iso.datetime(),
  renglones: z.array(Renglon),
});
export type DocumentoLeido = z.infer<typeof DocumentoLeido>;

/** Algo que le pasa a la plata de la persona en una fecha. Alimenta "Lo que viene". */
export const EventoDePlata = z.object({
  fecha: Fecha,
  tipo: z.enum(["sueldo", "prima", "cesantias", "intereses_cesantias", "cuota", "decision"]),
  titulo: z.string(),
  monto: Plata.nullable(),
  sentido: z.enum(["entra", "sale"]),
});
export type EventoDePlata = z.infer<typeof EventoDePlata>;

const Opcion = z.object({ id: z.string(), texto: z.string() });

/** El deslizador de un paso "simular": enteros, con inicial y extremos sobre la grilla del paso. La unidad la pone el cálculo. */
const Variable = z
  .object({ etiqueta: z.string(), min: z.number().int().nonnegative(), max: z.number().int(), paso: z.number().int().positive(), inicial: z.number().int() })
  .refine((v) => v.min < v.max && (v.max - v.min) % v.paso === 0, "max debe quedar sobre la grilla de min y paso")
  .refine((v) => v.inicial >= v.min && v.inicial <= v.max && (v.inicial - v.min) % v.paso === 0, "inicial debe estar en el rango y sobre la grilla")
  .refine((v) => (v.max - v.min) / v.paso <= 200, "el deslizador tiene a lo sumo 201 posiciones (la curva calcula una por posición)");

/**
 * Un deslizador que cambia un resultado en vivo. La cuenta la hace core por id (simular() en cuentas.ts),
 * así app y contenido usan la misma. El valor del deslizador son años en "ahorro_compuesto" y "poder_de_compra",
 * y pesos de salario bruto en "neto". La app pinta dos cifras: `etiquetas.base` y `etiquetas.resultado`;
 * la curva para el gráfico sale de curvaDeSimular().
 */
const BaseSimular = z.object({
  tipo: z.literal("simular"),
  pregunta: z.string(),
  variable: Variable,
  etiquetas: z.object({ base: z.string(), resultado: z.string() }),
});
const PasoSimular = z.discriminatedUnion("calculo", [
  /** Ahorro mensual con interés compuesto. Base: lo puesto. Resultado: lo que tiene. */
  BaseSimular.extend({
    calculo: z.literal("ahorro_compuesto"),
    parametros: z.object({ aporteMensual: Plata.positive(), tasaEA: z.number().nonnegative() }),
  }),
  /** Plata quieta con inflación. Base: el monto. Resultado: lo que compraría hoy. */
  BaseSimular.extend({
    calculo: z.literal("poder_de_compra"),
    parametros: z.object({ monto: Plata.positive(), inflacionAnual: z.number().nonnegative() }),
  }),
  /**
   * Salario bruto a neto (Módulo 1). El deslizador va en pesos. Base: el bruto. Resultado: el neto con auxilio
   * de transporte; simular() también devuelve el desglose (salud, pensión, solidaridad, auxilio).
   */
  BaseSimular.extend({
    calculo: z.literal("neto"),
    parametros: z.object({}).strict(),
    /**
     * Cómo pone el bruto la persona. "deslizador" (por defecto): recorre el rango de `variable` (lección 3).
     * "campo": escribe su salario, que empieza en `variable.inicial` como ejemplo (lección 5, "Tu neto").
     */
    entrada: z.enum(["deslizador", "campo"]).optional(),
    variable: Variable.refine((v) => v.min > 0, "el salario del deslizador empieza por encima de cero"),
  }),
]);

/** true si ningún id se repite. */
const unicos = (ids: string[]) => new Set(ids).size === ids.length;

/**
 * Tarjetas que van a una de dos o tres cajas (lección 2: Tú / Tu empresa / Ambos); `grupo` es el id de la caja correcta.
 * Con dos cajas sirve también para "Mito o realidad" y "Sí o No": cada tarjeta trae su `explicacion`.
 */
const PasoClasificar = z
  .object({
    tipo: z.literal("clasificar"),
    pregunta: z.string(),
    grupos: z.array(Opcion).min(2).max(3),
    tarjetas: z
      .array(
        z.object({
          id: z.string(),
          texto: z.string(),
          grupo: z.string(),
          // monto: si la tarjeta es un gasto, la caja muestra cuánto suma lo que va entrando.
          monto: z.number().int().positive().optional(),
          /**
           * El porqué de la respuesta, en palabras de Luca. La app lo dice al acertar y, al fallar, después de
           * "Uy, casi. Fíjate:". Sin él, la app dice en qué caja iba.
           */
          explicacion: z.string().min(1).optional(),
        }),
      )
      .min(2),
  })
  .refine((p) => unicos(p.grupos.map((g) => g.id)) && unicos(p.tarjetas.map((t) => t.id)), "los ids de grupos y de tarjetas no se repiten")
  .refine((p) => p.tarjetas.every((t) => p.grupos.some((g) => g.id === t.grupo)), "cada tarjeta va a uno de los grupos")
  .refine((p) => p.grupos.every((g) => p.tarjetas.some((t) => t.grupo === g.id)), "cada grupo recibe al menos una tarjeta");

/** Tarjetas que se voltean: el frente nombra un concepto y el reverso lo explica (lección 3). */
const PasoVoltear = z
  .object({
    tipo: z.literal("voltear"),
    pregunta: z.string(),
    tarjetas: z.array(z.object({ id: z.string(), frente: z.string().min(1), reverso: z.string().min(1) })).min(1),
  })
  .refine((p) => unicos(p.tarjetas.map((t) => t.id)), "los ids de las tarjetas no se repiten");

/**
 * Unir elementos de dos o tres columnas (lección 2: aporte → destino → para qué sirve). Cada fila de `parejas`
 * es una respuesta correcta: un id por columna, en el orden de las columnas. Cada elemento sale en una sola fila.
 */
const PasoEmparejar = z
  .object({
    tipo: z.literal("emparejar"),
    pregunta: z.string(),
    columnas: z.array(z.object({ titulo: z.string(), elementos: z.array(Opcion).min(2) })).min(2).max(3),
    parejas: z.array(z.array(z.string())).min(2),
  })
  .refine((p) => p.columnas.every((c) => unicos(c.elementos.map((e) => e.id))), "los ids no se repiten dentro de una columna")
  .refine((p) => p.columnas.every((c) => c.elementos.length === p.parejas.length), "todas las columnas tienen un elemento por pareja")
  .refine((p) => p.parejas.every((fila) => fila.length === p.columnas.length), "cada pareja tiene un id por columna")
  .refine(
    (p) => p.columnas.every((c, i) => c.elementos.every((e) => p.parejas.filter((fila) => fila[i] === e.id).length === 1)),
    "cada elemento de cada columna sale en exactamente una pareja",
  );

/**
 * Un documento (por ejemplo un desprendible) partido en zonas: encabezado, devengados, deducciones, totales.
 * Cada zona trae la explicación de Luca que la app muestra al tocarla.
 */
const DocumentoConZonas = z
  .object({
    titulo: z.string(),
    zonas: z
      .array(
        z.object({
          id: z.string(),
          nombre: z.string(),
          explicacion: z.string().min(1),
          renglones: z.array(z.object({ id: z.string(), etiqueta: z.string(), valor: z.string() })),
        }),
      )
      .min(2),
  })
  .refine((d) => unicos(d.zonas.map((zona) => zona.id)), "los ids de las zonas no se repiten")
  .refine((d) => unicos(d.zonas.flatMap((zona) => zona.renglones.map((r) => r.id))), "los ids de los renglones no se repiten en el documento");

const zonaExiste = (d: z.infer<typeof DocumentoConZonas>, zona: string) => d.zonas.some((x) => x.id === zona);

/**
 * Tocar una zona del documento. Dos usos:
 * - "ubicar" ("Toca dónde está…", lección 4): cada pregunta tiene una zona correcta.
 * - "error" ("Caza el error", reto): el documento tiene un renglón con error; `zona` y `renglon` dicen dónde está,
 *   y `explicacion` dice qué está mal.
 */
const PasoTocarZona = z.discriminatedUnion("modo", [
  z
    .object({
      tipo: z.literal("tocar_zona"),
      modo: z.literal("ubicar"),
      documento: DocumentoConZonas,
      preguntas: z.array(z.object({ id: z.string(), pregunta: z.string(), zona: z.string() })).min(1),
    })
    .refine((p) => unicos(p.preguntas.map((q) => q.id)), "los ids de las preguntas no se repiten")
    .refine((p) => p.preguntas.every((q) => zonaExiste(p.documento, q.zona)), "cada pregunta apunta a una zona que existe"),
  z
    .object({
      tipo: z.literal("tocar_zona"),
      modo: z.literal("error"),
      pregunta: z.string(),
      documento: DocumentoConZonas,
      error: z.object({ zona: z.string(), renglon: z.string(), explicacion: z.string().min(1) }),
    })
    .refine((p) => zonaExiste(p.documento, p.error.zona), "el error apunta a una zona que existe")
    .refine(
      (p) => p.documento.zonas.find((x) => x.id === p.error.zona)?.renglones.some((r) => r.id === p.error.renglon) ?? false,
      "el renglón del error existe dentro de su zona",
    ),
]);

/** Los tipos de paso que la app sabe pintar. Un tipo nuevo exige pantalla nueva. */
export const Paso = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("idea"), titulo: z.string(), texto: z.string(), tuyo: z.string().nullable() }),
  z.object({
    tipo: z.literal("opcion_multiple"),
    pregunta: z.string(),
    opciones: z.array(Opcion).min(2),
    correcta: z.string(),
    siAcierta: z.string(),
    siFalla: z.string(),
  }),
  z.object({
    tipo: z.literal("estimar"),
    pregunta: z.string(),
    min: Plata,
    max: Plata,
    paso: Plata,
    respuesta: Plata,
    /** Cómo se llega a la respuesta, para mostrar al revelar. */
    cuenta: z.string(),
    /**
     * true: es una predicción y no se califica (lección 1 del Módulo 1). La app guarda el valor que puso la persona
     * y al revelar lo compara con `respuesta`, sin acierto ni error. Si falta, se califica como siempre.
     */
    prediccion: z.boolean().optional(),
    /**
     * Solo con `prediccion`: lo que Luca dice según qué tan cerca quedó. `cerca` si la predicción quedó a menos de
     * `margen` pesos de `respuesta`, `lejos` si no. Lo decide `textoDePrediccion` de core; la app no compara.
     */
    cercania: z
      .object({
        margen: Plata.positive(),
        cerca: z.string().min(1),
        lejos: z.string().min(1),
        /** Si la predicción es justo la respuesta. Si falta, dice `cerca`. */
        exacto: z.string().min(1).optional(),
      })
      .optional(),
    /**
     * Solo con `prediccion`. Revelación con gotas (lección 1 del Módulo 1): de `desde` (el bruto) caen las `gotas`
     * (salud, pensión) y queda `respuesta`. `desde` menos la suma de las gotas es `respuesta`.
     */
    caida: z
      .object({ desde: Plata, gotas: z.array(z.object({ texto: z.string().min(1), monto: Plata.positive() })).min(1).max(3) })
      .optional(),
  })
    .refine((p) => !p.cercania || p.prediccion === true, "cercania solo va en un estimar de predicción")
    .refine((p) => !p.caida || p.prediccion === true, "caida solo va en un estimar de predicción")
    .refine((p) => !p.caida || p.caida.desde - p.caida.gotas.reduce((t, g) => t + g.monto, 0) === p.respuesta, "desde menos las gotas es la respuesta"),
  z.object({ tipo: z.literal("ordenar"), pregunta: z.string(), tarjetas: z.array(Opcion).min(2), ordenCorrecto: z.array(z.string()) }),
  z.object({ tipo: z.literal("repartir"), pregunta: z.string(), total: Plata, paso: Plata, destinos: z.array(Opcion).min(2) }),
  z.object({
    tipo: z.literal("comparar"),
    pregunta: z.string(),
    caminos: z.array(z.object({ id: z.string(), titulo: z.string(), total: Plata, cuotaMensual: Plata, meses: z.number().int().positive() })).min(2),
  }),
  z.object({ tipo: z.literal("regla"), texto: z.string() }),
  /** Lo que la persona hace fuera de la lección para completar el módulo. */
  z.object({ tipo: z.literal("accion"), texto: z.string(), comoSeComprueba: z.string() }),
  PasoClasificar,
  PasoSimular,
  PasoVoltear,
  PasoEmparejar,
  PasoTocarZona,
]);
export type Paso = z.infer<typeof Paso>;

export const Leccion = z.object({
  id: z.string(),
  titulo: z.string(),
  minutos: z.number().int().positive(),
  /** Ilustración de fondo, por nombre en apps/mobile/assets (por ejemplo "escenas/m0-flujo"). */
  escena: z.string().optional(),
  /** Gotas de agua que cuesta la lección. La monetización por agua está apagada: si viene, es 0. */
  costoAgua: z.literal(0).optional(),
  pasos: z.array(Paso).min(1),
});
export type Leccion = z.infer<typeof Leccion>;

export const Modulo = z.object({
  id: z.string(),
  /** 0 es el Módulo 0 (Lo básico), que va antes del núcleo. */
  orden: z.number().int().nonnegative(),
  capacidad: z.enum(["E", "G", "S", "D", "P", "I", "F"]),
  titulo: z.string(),
  /** "Al terminar puedes…" */
  promesa: z.string(),
  /** Nombres de los assets en apps/mobile/assets. */
  portada: z.string(),
  medalla: z.string(),
  /** false mientras una persona no haya verificado sus cifras: la app lo muestra bloqueado. */
  publicado: z.boolean(),
  lecciones: z.array(Leccion),
});
export type Modulo = z.infer<typeof Modulo>;

export const Progreso = z.object({
  leccionesTerminadas: z.array(z.string()),
  /** Ids de módulo cuya acción ya se cumplió. */
  medallas: z.array(z.string()),
});
export type Progreso = z.infer<typeof Progreso>;

/** Una decisión de plata que la persona tomó con ayuda de Luca. Decide ella, no Luca. */
export const Decision = z.object({
  id: z.string(),
  pregunta: z.string(),
  documentos: z.array(z.string()),
  caminoElegido: z.string().nullable(),
  motivos: z.array(z.string()),
  nota: z.string().nullable(),
  creadaEn: z.iso.datetime(),
});
export type Decision = z.infer<typeof Decision>;

/** Si la persona terminó la bienvenida y cuándo (GET y POST /bienvenida). */
export const Bienvenida = z.object({ terminadaEn: z.iso.datetime().nullable() });
export type Bienvenida = z.infer<typeof Bienvenida>;

const Conteo = z.number().int().nonnegative();

/**
 * Eventos de uso. La app los inserta en la tabla `events` (name, properties) y de ahí sale la evidencia de uso
 * (`supabase/consultas/pitch-modulo1.sql`). Un nombre o una propiedad nueva se agregan aquí primero.
 *
 * Módulo 0, su transición y la oferta de Inicio:
 * - `modulo0_saltado.leccion`: id de la lección donde la persona tocó "Saltar".
 * - `inicio_numeros_descartado`: el "Ahora no" de la oferta de dar los números en Inicio; la app lo lee para no repetirla.
 *
 * Medición (issue #10):
 * - `leccion_terminada`: cada vez que se termina una lección, también al repasarla (`repetida: true`).
 *   `aciertos` son las respuestas acertadas y `intentos` todas las respuestas, solo de los pasos calificados
 *   (`pasoSeCalifica`); en clasificar, emparejar y tocar zona cada pieza es una respuesta. `segundos`: desde que se
 *   abrió la lección hasta tocar "Seguir" en el último paso, redondeado (incluye el tiempo con la app en segundo plano).
 * - `prediccion_neto`: al revelar un `estimar` con `prediccion: true`. `predicho` es lo que dejó en el deslizador y
 *   `real` la `respuesta` del paso, los dos en pesos. Diferencia = predicho − real.
 * - `modulo_terminado`: la primera vez que quedan terminadas todas las lecciones del módulo (también el Módulo 0, que
 *   además manda `modulo0_terminado`). No depende de la medalla.
 * - `reto_terminado`: al terminar una ronda del reto final de un módulo (issue #9), apruebe o no. `ronda` es 1 la
 *   primera vez que hace el reto, 2 la segunda… `de` es cuántas preguntas tenía.
 * - `recomendacion_vista` / `recomendacion_abierta` (issue #11): se mostró o se tocó la recomendación de un módulo.
 * - `microleccion_terminada` (issue #12): igual que `leccion_terminada`, para una microlección de repaso de un módulo.
 */
export const EventoDeUso = z.discriminatedUnion("name", [
  z.object({ name: z.literal("modulo0_terminado"), properties: z.object({}) }),
  z.object({ name: z.literal("modulo0_saltado"), properties: z.object({ leccion: z.string() }) }),
  z.object({ name: z.literal("transicion_camino"), properties: z.object({ camino: z.enum(["subir", "contar", "despues"]) }) }),
  z.object({ name: z.literal("inicio_numeros_descartado"), properties: z.object({}) }),
  z.object({
    name: z.literal("leccion_terminada"),
    properties: z
      .object({ modulo: z.string().min(1), leccion: z.string().min(1), aciertos: Conteo, intentos: Conteo, segundos: Conteo, repetida: z.boolean() })
      .refine((p) => p.aciertos <= p.intentos, "No puede haber más aciertos que intentos"),
  }),
  z.object({
    name: z.literal("prediccion_neto"),
    properties: z.object({ modulo: z.string().min(1), leccion: z.string().min(1), predicho: Plata, real: Plata }),
  }),
  z.object({ name: z.literal("modulo_terminado"), properties: z.object({ modulo: z.string().min(1) }) }),
  z.object({
    name: z.literal("reto_terminado"),
    properties: z
      .object({ modulo: z.string().min(1), aciertos: Conteo, de: z.number().int().positive(), ronda: z.number().int().positive() })
      .refine((p) => p.aciertos <= p.de, "No puede haber más aciertos que preguntas"),
  }),
  z.object({ name: z.literal("recomendacion_vista"), properties: z.object({ modulo: z.string().min(1) }) }),
  z.object({ name: z.literal("recomendacion_abierta"), properties: z.object({ modulo: z.string().min(1) }) }),
  z.object({
    name: z.literal("microleccion_terminada"),
    properties: z
      .object({ microleccion: z.string().min(1), modulo: z.string().min(1), aciertos: Conteo, intentos: Conteo, segundos: Conteo })
      .refine((p) => p.aciertos <= p.intentos, "No puede haber más aciertos que intentos"),
  }),
]);
export type EventoDeUso = z.infer<typeof EventoDeUso>;

/*
 * Gamificación (issue #7): gotas, racha y primera hoja. Las cuentas están en gamificacion.ts.
 * La API suma las gotas (POST /lecciones/:id/terminar; la ruta del reto llega con #9); la app no escribe en las tablas.
 */

/**
 * Una respuesta de la persona en un paso calificado. `paso` es la posición del paso en la lección (desde 0) e
 * `intento` el número de esta respuesta dentro del paso (1 la primera). En pasos con varias piezas (clasificar,
 * emparejar, ubicar) cada pieza que se suelta es una respuesta. Los pasos que no se califican no mandan respuestas.
 */
export const RespuestaDePaso = z.object({ paso: z.number().int().nonnegative(), bien: z.boolean(), intento: z.number().int().positive() });
export type RespuestaDePaso = z.infer<typeof RespuestaDePaso>;

/** Cuerpo de POST /lecciones/:id/terminar. */
export const LeccionTerminada = z.object({ respuestas: z.array(RespuestaDePaso).max(500) });
export type LeccionTerminada = z.infer<typeof LeccionTerminada>;

/**
 * Días seguidos con al menos una lección terminada, en hora de Colombia. `hoy`: ya hay una hoy. Si no hay de hoy
 * pero sí de ayer, la racha sigue viva (`actual` cuenta hasta ayer); un día entero sin lección la deja en 0.
 */
export const Racha = z.object({ actual: z.number().int().nonnegative(), mejor: z.number().int().nonnegative(), hoy: z.boolean() });
export type Racha = z.infer<typeof Racha>;

/** GET /gotas. `agua` es el saldo de agua del freemium futuro: hoy siempre 0 (la monetización está apagada). */
export const Gamificacion = z.object({ gotas: z.number().int().nonnegative(), agua: z.number().int().nonnegative(), racha: Racha });
export type Gamificacion = z.infer<typeof Gamificacion>;

/** Gotas que ganó una lección terminada. Todo en 0 si la lección ya había dado sus gotas antes (`primeraVez: false`). */
export const GotasDeLeccion = z.object({ pasos: z.number().int().nonnegative(), leccion: z.number().int().nonnegative(), total: z.number().int().nonnegative() });
export type GotasDeLeccion = z.infer<typeof GotasDeLeccion>;

/**
 * Respuesta de POST /lecciones/:id/terminar. `progreso` es el progreso completo ya con esta lección: la app lo une
 * al suyo, así una respuesta que llegue antes no deja la lección como pendiente.
 */
export const ResultadoDeLeccion = z.object({ ganadas: GotasDeLeccion, primeraVez: z.boolean(), estado: Gamificacion, progreso: Progreso });
export type ResultadoDeLeccion = z.infer<typeof ResultadoDeLeccion>;

/**
 * Lo que manda el reto final de un módulo al aprobarse (issue #9). Todavía no hay ruta: la crea #9 y valida en el
 * servidor que el módulo tenga reto, que `de` sea su número de preguntas, que las lecciones estén terminadas y el umbral.
 */
export const RetoAprobado = z
  .object({ aciertos: z.number().int().nonnegative(), de: z.number().int().positive().max(50) })
  .refine((r) => r.aciertos <= r.de, "no hay más aciertos que preguntas");
export type RetoAprobado = z.infer<typeof RetoAprobado>;

/** Gotas de un reto aprobado: `reto` la primera vez que se aprueba, `perfecto` la primera vez que sale perfecto. */
export const GotasDeReto = z.object({ reto: z.number().int().nonnegative(), perfecto: z.number().int().nonnegative(), total: z.number().int().nonnegative() });
export type GotasDeReto = z.infer<typeof GotasDeReto>;

/** Respuesta de la ruta del reto (issue #9). */
export const ResultadoDeReto = z.object({ ganadas: GotasDeReto, estado: Gamificacion });
export type ResultadoDeReto = z.infer<typeof ResultadoDeReto>;
