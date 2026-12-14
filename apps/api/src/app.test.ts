import { proveedorSimulado, type RegistroIA } from "@makers/ai";
import { desprendible, loBasico } from "@makers/contenido";
import { Bienvenida, ChecklistGuardada, type Decision, type DocumentoLeido, Gamificacion, type PerfilFinanciero, type Progreso, ResultadoDeLeccion, ResultadoDeReto, RetoSinLecciones, RondaEmpezada } from "@makers/core";
import { expect, test } from "vitest";
import { crearApp, type Datos, type MovimientoDeGotas } from "./app";

const DOC = "11111111-1111-4111-8111-111111111111";
const AJENO = "22222222-2222-4222-8222-222222222222";

/** Datos en memoria con dos usuarios: u1 tiene un PDF subido; el documento AJENO es de u2. */
function memoria() {
  const usuarios = new Set(["u1", "u2"]);
  const perfiles = new Map<string, PerfilFinanciero>();
  const lecturas = new Map<string, DocumentoLeido & { usuario: string }>();
  const progreso = new Map<string, Progreso>();
  const decisiones = new Map<string, Decision & { usuario: string }>();
  const bienvenidas = new Map<string, string>();
  // Como drop_movements: clave única (usuario, tipo, ref). Y activity_days: un día por usuario una vez.
  const movimientos = new Map<string, MovimientoDeGotas & { usuario: string }>();
  const dias = new Map<string, Set<string>>();
  // Como challenge_rounds (una fila por ronda; abierta con aciertos y aprobado en null) y saved_checklists.
  const rondas: { usuario: string; modulo: string; ronda: number; de: number; aprobarCon: number; aciertos: number | null; aprobado: boolean | null }[] = [];
  const listas = new Map<string, { usuario: string; id: string; guardadaEn: string }>();
  const archivos = new Map([
    [DOC, { usuario: "u1", adjunto: { mediaType: "application/pdf" as const, datos: Buffer.from("%PDF ficticio").toString("base64") }, subidoEn: "2026-11-15T15:00:00.000Z" }],
    [AJENO, { usuario: "u2", adjunto: { mediaType: "application/pdf" as const, datos: "" }, subidoEn: "2026-11-15T15:00:00.000Z" }],
  ]);
  const datos: Datos = {
    leerPerfil: async (u) => perfiles.get(u) ?? null,
    guardarPerfil: async (u, p) => void perfiles.set(u, p),
    leerArchivo: async (u, id) => {
      const a = archivos.get(id);
      return a?.usuario === u ? { adjunto: a.adjunto, subidoEn: a.subidoEn } : null;
    },
    leerLectura: async (u, id) => {
      const l = lecturas.get(id);
      if (l?.usuario !== u) return null;
      const { usuario, ...doc } = l;
      return doc;
    },
    guardarLectura: async (u, doc) => void lecturas.set(doc.id, { ...doc, usuario: u }),
    leerProgreso: async (u) => progreso.get(u) ?? { leccionesTerminadas: [], medallas: [] },
    sumarProgreso: async (u, p) => {
      const antes = progreso.get(u) ?? { leccionesTerminadas: [], medallas: [] };
      progreso.set(u, {
        leccionesTerminadas: [...new Set([...antes.leccionesTerminadas, ...p.leccionesTerminadas])],
        medallas: [...new Set([...antes.medallas, ...p.medallas])],
      });
    },
    crearDecision: async (u, { pregunta, documentos }) => {
      const decision: Decision = { id: crypto.randomUUID(), pregunta, documentos, caminoElegido: null, motivos: [], nota: null, creadaEn: "2026-11-15T15:00:00.000Z" };
      decisiones.set(decision.id, { ...decision, usuario: u });
      return decision;
    },
    leerDecision: async (u, id) => {
      const x = decisiones.get(id);
      if (x?.usuario !== u) return null;
      const { usuario, ...decision } = x;
      return decision;
    },
    cerrarDecision: async (u, id, { caminoElegido, motivos, nota, documentos }) => {
      const x = decisiones.get(id);
      if (x?.usuario !== u) return null;
      const { usuario, ...decision } = x;
      const cerrada = { ...decision, caminoElegido, motivos, nota, documentos: [...new Set([...decision.documentos, ...documentos])] };
      decisiones.set(id, { ...cerrada, usuario });
      return cerrada;
    },
    leerBienvenida: async (u) => bienvenidas.get(u) ?? null,
    terminarBienvenida: async (u) => {
      if (!bienvenidas.has(u)) bienvenidas.set(u, new Date().toISOString());
      return bienvenidas.get(u)!;
    },
    leerSaldos: async (u) => ({ gotas: [...movimientos.values()].filter((m) => m.usuario === u).reduce((t, m) => t + m.gotas, 0), agua: 0 }),
    leerDiasActivos: async (u) => [...(dias.get(u) ?? [])],
    marcarDiaActivo: async (u, dia) => void dias.set(u, new Set([...(dias.get(u) ?? []), dia])),
    sumarGotas: async (u, m) => {
      const clave = `${u}|${m.tipo}|${m.ref}`;
      if (movimientos.has(clave)) return false;
      movimientos.set(clave, { ...m, usuario: u });
      return true;
    },
    gotasDe: async (u, refs) => [...movimientos.values()].filter((m) => m.usuario === u && refs.includes(m.ref)).reduce((t, m) => t + m.gotas, 0),
    leccionesConGotas: async (u, ids) => ids.filter((id) => movimientos.has(`${u}|leccion|${id}`)),
    empezarRonda: async (u, { modulo, de, aprobarCon }) => {
      const ronda = Math.max(0, ...rondas.filter((x) => x.usuario === u && x.modulo === modulo).map((x) => x.ronda)) + 1;
      rondas.push({ usuario: u, modulo, ronda, de, aprobarCon, aciertos: null, aprobado: null });
      return ronda;
    },
    ultimaRonda: async (u, modulo) => {
      const x = rondas.filter((r) => r.usuario === u && r.modulo === modulo).sort((a, b) => b.ronda - a.ronda)[0];
      return x ? { ronda: x.ronda, de: x.de, aprobarCon: x.aprobarCon, aciertos: x.aciertos, aprobado: x.aprobado } : null;
    },
    cerrarRonda: async (u, { modulo, ronda, aciertos, aprobado }) => {
      const x = rondas.find((r) => r.usuario === u && r.modulo === modulo && r.ronda === ronda);
      if (!x || x.aprobado !== null) return false;
      Object.assign(x, { aciertos, aprobado });
      return true;
    },
    leerChecklists: async (u) => [...listas.values()].filter((l) => l.usuario === u).map(({ id, guardadaEn }) => ({ id, guardadaEn })),
    guardarChecklist: async (u, id) => {
      if (!listas.has(`${u}|${id}`)) listas.set(`${u}|${id}`, { usuario: u, id, guardadaEn: new Date().toISOString() });
    },
    borrarUsuario: async (u) => {
      usuarios.delete(u);
    },
    borrarTodo: async (u) => {
      perfiles.delete(u);
      progreso.delete(u);
      bienvenidas.delete(u);
      for (const [id, l] of lecturas) if (l.usuario === u) lecturas.delete(id);
      for (const [id, x] of decisiones) if (x.usuario === u) decisiones.delete(id);
      for (const [id, m] of movimientos) if (m.usuario === u) movimientos.delete(id);
      dias.delete(u);
      for (let i = rondas.length - 1; i >= 0; i--) if (rondas[i]!.usuario === u) rondas.splice(i, 1);
      for (const [id, l] of listas) if (l.usuario === u) listas.delete(id);
    },
  };
  return { datos, perfiles, lecturas, usuarios, movimientos, rondas, listas };
}

const MODULOS = async () => [loBasico("2026-11-15"), desprendible("2026-11-15")];

function preparar(gastado = 0) {
  const registros: RegistroIA[] = [];
  const mem = memoria();
  /** La fecha de hoy en Colombia; las pruebas de racha la mueven. */
  const reloj = { hoy: "2026-11-15" };
  const app = crearApp({
    proveedor: proveedorSimulado(),
    topeDiarioUsd: 0.5,
    verificarToken: async (token) => {
      const u = ({ bueno: "u1", otro: "u2" } as Record<string, string>)[token];
      return u && mem.usuarios.has(u) ? u : null;
    },
    gastoDeHoyUsd: async () => gastado,
    registrar: async (r) => `run_${registros.push(r)}`,
    datos: mem.datos,
    hoy: () => reloj.hoy,
    modulos: MODULOS,
  });
  const pedir = (ruta: string, metodo = "GET", cuerpo?: unknown, token = "bueno") =>
    app.request(ruta, {
      method: metodo,
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      ...(cuerpo !== undefined && { body: JSON.stringify(cuerpo) }),
    });
  return { app, pedir, registros, reloj, ...mem };
}

const ndjson = async (r: Response) => (await r.text()).trim().split("\n").map((linea) => JSON.parse(linea));

const valentina: PerfilFinanciero = {
  nombre: "Valentina", empresa: "Logística Andina S.A.S.", cargo: "Analista de compras", salario: 3_600_000, diaDePago: 30, fechaIngreso: "2026-10-01",
  deudas: [{ id: "celular", tipo: "celular", nombre: "Celular", cuotaMensual: 186_000, cuotasRestantes: 3, saldo: null, tasaEA: null, diaDePago: 5 }],
  meta: "Irme a vivir sola", vivienda: "familia",
};

test("health es público; lo demás exige sesión", async () => {
  const { app, pedir } = preparar();
  expect((await app.request("/health")).status).toBe(200);
  for (const [ruta, metodo] of [["/me", "GET"], ["/perfil", "GET"], ["/eventos", "GET"], ["/yo", "DELETE"], ["/bienvenida", "POST"], [`/documentos/${DOC}/leer`, "POST"], ["/gotas", "GET"], ["/lecciones/m0-flujo/terminar", "POST"]] as const) {
    expect((await pedir(ruta, metodo, undefined, "")).status, ruta).toBe(401);
  }
  expect((await pedir("/ai/run", "POST", { agente: "base", mensaje: "hola" }, "malo")).status).toBe(401);
});

test("valida la solicitud y el agente", async () => {
  const { pedir } = preparar();
  expect((await pedir("/ai/run", "POST", { agente: "base", mensaje: "" })).status).toBe(400);
  expect((await pedir("/ai/run", "POST", { agente: "no_existe", mensaje: "hola" })).status).toBe(404);
  // Los agentes con salida estructurada solo se usan desde su ruta.
  expect((await pedir("/ai/run", "POST", { agente: "leer_documento", mensaje: "hola" })).status).toBe(404);
});

test("corta cuando el usuario llegó al tope de gasto del día, en todas las rutas con IA", async () => {
  const { pedir, registros } = preparar(0.5);
  expect((await pedir("/ai/run", "POST", { agente: "base", mensaje: "hola" })).status).toBe(429);
  expect((await pedir(`/documentos/${DOC}/leer`, "POST")).status).toBe(429);
  expect((await pedir(`/documentos/${DOC}/explicar`, "POST")).status).toBe(429);
  expect(registros).toHaveLength(0);
});

test("responde en streaming y registra la ejecución a nombre del usuario", async () => {
  const { pedir, registros } = preparar();
  const respuesta = await pedir("/ai/run", "POST", { agente: "base", mensaje: "¿Cuánto es el 4% de $3.600.000?" });
  expect(respuesta.status).toBe(200);
  const eventos = await ndjson(respuesta);
  expect(eventos.at(-1)).toEqual({ tipo: "fin", runId: "run_1", estado: "ok" });
  expect(eventos).toContainEqual({ tipo: "herramienta", nombre: "calcular_porcentaje" });
  expect(eventos.filter((e) => e.tipo === "texto").map((e) => e.delta).join("")).toContain("$144.000");
  expect(registros[0]).toMatchObject({ user_id: "u1", agent: "base", status: "ok" });
});

test("perfil: vacío al empezar, se guarda validado y alimenta lo que viene", async () => {
  const { pedir } = preparar();
  expect(await (await pedir("/perfil")).json()).toMatchObject({ salario: null, deudas: [] });
  expect((await pedir("/perfil", "PUT", { ...valentina, salario: 3_600_000.5 })).status).toBe(400);
  expect((await pedir("/perfil", "PUT", valentina)).status).toBe(200);
  expect(await (await pedir("/perfil")).json()).toEqual(valentina);
  const eventos = await (await pedir("/eventos")).json();
  expect(eventos.map((e: { tipo: string; fecha: string }) => `${e.fecha} ${e.tipo}`)).toEqual([
    "2026-11-30 sueldo", "2026-12-05 cuota", "2026-12-20 prima", "2027-01-31 intereses_cesantias", "2027-02-14 cesantias",
  ]);
  // Otro usuario no ve el perfil de u1.
  expect(await (await pedir("/perfil", "GET", undefined, "otro")).json()).toMatchObject({ salario: null });
});

test("leer y explicar un documento ya subido", async () => {
  const { pedir, registros } = preparar();
  expect((await pedir("/documentos/no-es-uuid/leer", "POST")).status).toBe(400);
  expect((await pedir(`/documentos/${AJENO}/leer`, "POST")).status).toBe(404);
  expect((await pedir(`/documentos/${DOC}/explicar`, "POST")).status).toBe(404);

  const leido = await (await pedir(`/documentos/${DOC}/leer`, "POST")).json();
  expect(leido).toMatchObject({ id: DOC, tipo: "desprendible", subidoEn: "2026-11-15T15:00:00.000Z" });
  expect(leido.renglones.every((r: { explicacion: unknown }) => r.explicacion === null)).toBe(true);
  expect(await (await pedir(`/documentos/${DOC}`)).json()).toEqual(leido);

  const explicado = await (await pedir(`/documentos/${DOC}/explicar`, "POST")).json();
  expect(explicado.renglones.find((r: { clave: string }) => r.clave === "salud").explicacion).toContain("3312000");
  expect(registros.map((r) => r.agent)).toEqual(["leer_documento", "explicar_documento"]);
  // El otro usuario no lo ve.
  expect((await pedir(`/documentos/${DOC}`, "GET", undefined, "otro")).status).toBe(404);
});

test("si la lectura falla, responde 502 y no guarda nada", async () => {
  const { datos, lecturas } = memoria();
  const roto = crearApp({
    proveedor: { ...proveedorSimulado(), turno: () => Promise.reject(new Error("sin red")) },
    topeDiarioUsd: 0.5, verificarToken: async () => "u1", gastoDeHoyUsd: async () => 0, registrar: async () => null, hoy: () => "2026-11-15",
    datos, modulos: MODULOS,
  });
  expect((await roto.request(`/documentos/${DOC}/leer`, { method: "POST", headers: { Authorization: "Bearer x" } })).status).toBe(502);
  expect(lecturas.size).toBe(0);
});

test("progreso y medallas se suman sin perder lo anterior", async () => {
  const { pedir } = preparar();
  await pedir("/progreso", "POST", { leccionesTerminadas: ["E1-1"], medallas: [] });
  const progreso = await (await pedir("/progreso", "POST", { leccionesTerminadas: ["E1-2", "E1-1"], medallas: ["E1"] })).json();
  expect(progreso).toEqual({ leccionesTerminadas: ["E1-1", "E1-2"], medallas: ["E1"] });
  expect((await pedir("/progreso", "POST", { leccionesTerminadas: "E1" })).status).toBe(400);
});

test("una decisión: se crea, se conversa con contexto y la cierra la persona", async () => {
  const { pedir, registros } = preparar();
  await pedir("/perfil", "PUT", valentina);
  await pedir(`/documentos/${DOC}/leer`, "POST");
  const creada = await pedir("/decisiones", "POST", { pregunta: "¿Pago el mínimo o pido un préstamo?" });
  expect(creada.status).toBe(201);
  const decision = await creada.json();

  const eventos = await ndjson(
    await pedir(`/decisiones/${decision.id}/conversar`, "POST", {
      mensaje: "Debo $2.400.000 en la tarjeta al 26,5% y me ofrecen un préstamo al 18,9%.",
      documentos: [DOC],
    }),
  );
  expect(eventos.at(-1)).toMatchObject({ tipo: "fin", estado: "ok" });
  expect(eventos.filter((e) => e.tipo === "herramienta").map((e) => e.nombre)).toEqual(["costo_tarjeta", "costo_pago_minimo", "costo_prestamo"]);
  expect(registros.at(-1)).toMatchObject({ agent: "acompanar_decision", user_id: "u1" });

  expect((await pedir(`/decisiones/${decision.id}/cerrar`, "POST", { caminoElegido: "prestamo", motivos: [], nota: null }, "otro")).status).toBe(404);
  const cerrada = await (await pedir(`/decisiones/${decision.id}/cerrar`, "POST", { caminoElegido: "prestamo", motivos: ["Comparo el total"], nota: null, documentos: [DOC] })).json();
  expect(cerrada).toMatchObject({ caminoElegido: "prestamo", motivos: ["Comparo el total"], documentos: [DOC] });
  expect((await pedir(`/decisiones/${decision.id}/conversar`, "POST", { mensaje: "¿y ahora?" })).status).toBe(409);
});

test("bienvenida: sin terminar al empezar; la primera marca cuenta y es de cada usuario", async () => {
  const { pedir } = preparar();
  expect(await (await pedir("/bienvenida")).json()).toEqual({ terminadaEn: null });
  const { terminadaEn } = Bienvenida.parse(await (await pedir("/bienvenida", "POST")).json());
  expect(terminadaEn).not.toBeNull();
  expect(await (await pedir("/bienvenida", "POST")).json()).toEqual({ terminadaEn });
  expect(await (await pedir("/bienvenida", "GET", undefined, "otro")).json()).toEqual({ terminadaEn: null });
  await pedir("/yo", "DELETE");
  expect(await (await pedir("/bienvenida")).json()).toEqual({ terminadaEn: null });
});

test("borrar todo deja a Luca sin saber nada de la persona", async () => {
  const { pedir } = preparar();
  await pedir("/perfil", "PUT", valentina);
  await pedir(`/documentos/${DOC}/leer`, "POST");
  await pedir("/progreso", "POST", { leccionesTerminadas: ["E1-1"], medallas: ["E1"] });
  expect((await pedir("/yo", "DELETE")).status).toBe(204);
  expect(await (await pedir("/perfil")).json()).toMatchObject({ salario: null });
  expect(await (await pedir("/eventos")).json()).toEqual([]);
  expect(await (await pedir("/progreso")).json()).toEqual({ leccionesTerminadas: [], medallas: [] });
  expect((await pedir(`/documentos/${DOC}`)).status).toBe(404);
});

test("borrar la cuenta borra los datos y el usuario; borrar todo conserva la cuenta", async () => {
  const { pedir, usuarios, perfiles } = preparar();
  await pedir("/perfil", "PUT", valentina);
  await pedir("/yo", "DELETE");
  expect(usuarios.has("u1")).toBe(true);
  await pedir("/perfil", "PUT", valentina);
  expect((await pedir("/cuenta", "DELETE", undefined, "")).status).toBe(401);
  expect((await pedir("/cuenta", "DELETE")).status).toBe(204);
  expect(perfiles.has("u1")).toBe(false);
  expect(usuarios.has("u1")).toBe(false);
  expect(usuarios.has("u2")).toBe(true);
  // El token del usuario borrado ya no sirve.
  expect((await pedir("/me")).status).toBe(401);
});

test("CORS: solo los orígenes permitidos, y la consulta previa no exige sesión", async () => {
  const { app } = preparar();
  const previa = (origen: string, a = app) =>
    a.request("/perfil", { method: "OPTIONS", headers: { Origin: origen, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": "authorization,content-type" } });
  const local = await previa("http://localhost:8081");
  expect(local.status).toBe(204);
  expect(local.headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:8081");
  expect(local.headers.get("Access-Control-Allow-Headers")?.toLowerCase()).toContain("authorization");
  expect((await previa("https://intruso.example")).headers.get("Access-Control-Allow-Origin")).toBeNull();

  const web = crearApp({
    proveedor: proveedorSimulado(), topeDiarioUsd: 0.5, verificarToken: async () => "u1", gastoDeHoyUsd: async () => 0, registrar: async () => null,
    hoy: () => "2026-11-15", datos: memoria().datos, modulos: MODULOS, origenesPermitidos: ["https://luca.example"],
  });
  expect((await previa("https://luca.example", web)).headers.get("Access-Control-Allow-Origin")).toBe("https://luca.example");
  expect((await previa("http://localhost:8081", web)).headers.get("Access-Control-Allow-Origin")).toBeNull();
  // Las respuestas reales también llevan el encabezado, incluido un 401.
  const r = await web.request("/me", { headers: { Origin: "https://luca.example" } });
  expect(r.status).toBe(401);
  expect(r.headers.get("Access-Control-Allow-Origin")).toBe("https://luca.example");
});

// m0-necesidad-gusto: 0 idea, 1 estimar, 2 clasificar (2 o más tarjetas), 3 comparar, 4 regla. Se califican el 1 y el 2.
const terminar = (pedir: ReturnType<typeof preparar>["pedir"], leccion: string, respuestas: unknown[], token = "bueno") =>
  pedir(`/lecciones/${leccion}/terminar`, "POST", { respuestas }, token);

test("gotas: en 0 al empezar, con el agua en 0", async () => {
  const { pedir } = preparar();
  expect(Gamificacion.parse(await (await pedir("/gotas")).json())).toEqual({ gotas: 0, agua: 0, racha: { actual: 0, mejor: 0, hoy: false } });
});

test("terminar una lección: suma las gotas de core, la marca terminada y cuenta para la racha de hoy", async () => {
  const { pedir } = preparar();
  const respuestas = [
    { paso: 2, bien: true, intento: 1 },
    { paso: 2, bien: false, intento: 2 }, // un fallo en clasificar: ese paso da 5
    { paso: 2, bien: true, intento: 3 },
    { paso: 1, bien: true, intento: 1 }, // estimar a la primera: 10
    { paso: 3, bien: true, intento: 1 }, // comparar no se califica: no cuenta
  ];
  const r = ResultadoDeLeccion.parse(await (await terminar(pedir, "m0-necesidad-gusto", respuestas)).json());
  expect(r).toEqual({
    ganadas: { pasos: 15, leccion: 20, total: 35 },
    primeraVez: true,
    estado: { gotas: 35, agua: 0, racha: { actual: 1, mejor: 1, hoy: true } },
    progreso: { leccionesTerminadas: ["m0-necesidad-gusto"], medallas: [] },
  });
  expect(await (await pedir("/progreso")).json()).toEqual({ leccionesTerminadas: ["m0-necesidad-gusto"], medallas: [] });
});

test("repetir una lección o reintentar la llamada no suma dos veces; la racha del día cuenta una vez", async () => {
  const { pedir } = preparar();
  const todoBien = [{ paso: 1, bien: true, intento: 1 }, { paso: 2, bien: true, intento: 1 }];
  expect((await (await terminar(pedir, "m0-necesidad-gusto", todoBien)).json()).ganadas.total).toBe(40);
  const otra = ResultadoDeLeccion.parse(await (await terminar(pedir, "m0-necesidad-gusto", todoBien)).json());
  expect(otra).toMatchObject({ ganadas: { pasos: 0, leccion: 0, total: 0 }, primeraVez: false, estado: { gotas: 40, agua: 0, racha: { actual: 1, mejor: 1, hoy: true } } });
  // Otra lección el mismo día: más gotas, la misma racha.
  const segunda = ResultadoDeLeccion.parse(await (await terminar(pedir, "m0-cobra", [{ paso: 1, bien: true, intento: 1 }])).json());
  expect(segunda.estado).toEqual({ gotas: 70, agua: 0, racha: { actual: 1, mejor: 1, hoy: true } });
});

test("equivocarse no cuesta gotas: con todo fallado la lección igual da las suyas", async () => {
  const { pedir } = preparar();
  const r = ResultadoDeLeccion.parse(await (await terminar(pedir, "m0-necesidad-gusto", [{ paso: 1, bien: false, intento: 1 }, { paso: 2, bien: false, intento: 1 }, { paso: 2, bien: false, intento: 2 }, { paso: 2, bien: true, intento: 3 }])).json());
  expect(r.ganadas).toEqual({ pasos: 0, leccion: 20, total: 20 });
});

test("no se pueden inventar gotas: lo más es 10 por paso calificado y la lección debe existir", async () => {
  const { pedir } = preparar();
  const inventadas = Array.from({ length: 50 }, (_, i) => ({ paso: i % 5, bien: true, intento: 1 }));
  expect((await (await terminar(pedir, "m0-necesidad-gusto", inventadas)).json()).ganadas.total).toBe(40);
  expect((await terminar(pedir, "no-existe", [])).status).toBe(404);
  expect((await terminar(pedir, "M0 NECESIDAD", [])).status).toBe(400);
  expect((await terminar(pedir, "m0-cobra", [{ paso: 1, bien: "si", intento: 1 }])).status).toBe(400);
  expect((await pedir("/lecciones/m0-cobra/terminar", "POST", {})).status).toBe(400);
});

test("racha en días de Colombia: sigue con días seguidos y un día sin lección la reinicia", async () => {
  const { pedir, reloj } = preparar();
  const racha = async () => Gamificacion.parse(await (await pedir("/gotas")).json()).racha;
  await terminar(pedir, "m0-flujo", []);
  reloj.hoy = "2026-11-16";
  // Al otro día, antes de la lección, la racha sigue viva.
  expect(await racha()).toEqual({ actual: 1, mejor: 1, hoy: false });
  await terminar(pedir, "m0-flujo", []); // repetir también cuenta para la racha
  expect(await racha()).toEqual({ actual: 2, mejor: 2, hoy: true });
  reloj.hoy = "2026-11-18";
  expect(await racha()).toEqual({ actual: 0, mejor: 2, hoy: false });
  await terminar(pedir, "m0-cobra", []);
  expect(await racha()).toEqual({ actual: 1, mejor: 2, hoy: true });
});

test("gotas y racha son de cada usuario, y borrar todo las borra", async () => {
  const { pedir } = preparar();
  await terminar(pedir, "m0-flujo", [{ paso: 1, bien: true, intento: 1 }]);
  expect(await (await pedir("/gotas", "GET", undefined, "otro")).json()).toEqual({ gotas: 0, agua: 0, racha: { actual: 0, mejor: 0, hoy: false } });
  // El otro usuario sí gana las suyas con la misma lección.
  expect((await (await terminar(pedir, "m0-flujo", [], "otro")).json()).primeraVez).toBe(true);
  await pedir("/yo", "DELETE");
  expect(await (await pedir("/gotas")).json()).toEqual({ gotas: 0, agua: 0, racha: { actual: 0, mejor: 0, hoy: false } });
  expect((await (await pedir("/gotas", "GET", undefined, "otro")).json()).gotas).toBe(20);
});

test("terminar: la lección queda guardada antes de sumar gotas y la respuesta trae el progreso completo", async () => {
  const mem = memoria();
  const orden: string[] = [];
  let fallarGotas = true;
  const datos: Datos = {
    ...mem.datos,
    sumarProgreso: async (u, p) => (orden.push("progreso"), mem.datos.sumarProgreso(u, p)),
    marcarDiaActivo: async (u, dia) => (orden.push("dia"), mem.datos.marcarDiaActivo(u, dia)),
    sumarGotas: async (u, m) => {
      orden.push("gotas");
      if (fallarGotas) throw new Error("sin red");
      return mem.datos.sumarGotas(u, m);
    },
  };
  const app = crearApp({
    proveedor: proveedorSimulado(), topeDiarioUsd: 0.5, verificarToken: async () => "u1", gastoDeHoyUsd: async () => 0, registrar: async () => null,
    hoy: () => "2026-11-15", datos, modulos: MODULOS,
  });
  const terminarYa = () =>
    app.request("/lecciones/m0-cobra/terminar", { method: "POST", headers: { Authorization: "Bearer x", "Content-Type": "application/json" }, body: JSON.stringify({ respuestas: [{ paso: 1, bien: true, intento: 1 }] }) });
  // Si sumar gotas falla, la lección y el día ya quedaron: la medalla o el progreso que la app pida después no la pierden.
  expect((await terminarYa()).status).toBe(500);
  expect(orden.indexOf("gotas")).toBeGreaterThan(Math.max(orden.indexOf("progreso"), orden.indexOf("dia")));
  expect(await mem.datos.leerProgreso("u1")).toEqual({ leccionesTerminadas: ["m0-cobra"], medallas: [] });
  // Reintentar es seguro: suma una vez y devuelve el progreso con la lección.
  fallarGotas = false;
  await mem.datos.sumarProgreso("u1", { leccionesTerminadas: [], medallas: ["lo-basico"] });
  const r = ResultadoDeLeccion.parse(await (await terminarYa()).json());
  expect(r.progreso).toEqual({ leccionesTerminadas: ["m0-cobra"], medallas: ["lo-basico"] });
  expect(r.ganadas.total).toBe(30);
  expect((await (await terminarYa()).json()).ganadas.total).toBe(0);
});

// ---------- Reto final (issue #9) ----------

const M1 = desprendible("2026-11-15");
const RETO = M1.reto!;
/** La respuesta correcta de cada pregunta del reto del Módulo 1, sacada del contenido. */
const correcta = (q: (typeof RETO.preguntas)[number]) =>
  q.paso.tipo === "opcion_multiple" ? q.paso.correcta : q.paso.tipo === "tocar_zona" && q.paso.modo === "error" ? q.paso.error.renglon : "";
/** Una ronda con `fallar` preguntas falladas (las primeras). */
const ronda = (fallar = 0) => ({ respuestas: RETO.preguntas.map((q, i) => ({ pregunta: q.id, respuesta: i < fallar ? "otra" : correcta(q) })) });
type Pedir = ReturnType<typeof preparar>["pedir"];
const empezar = (pedir: Pedir, token = "bueno", modulo = "desprendible") => pedir(`/retos/${modulo}/empezar`, "POST", undefined, token);
const aprobar = (pedir: Pedir, cuerpo: unknown, token = "bueno", modulo = "desprendible") => pedir(`/retos/${modulo}/aprobar`, "POST", cuerpo, token);
/** Una ronda completa, como la hace la app: empezar y mandar las respuestas. */
const jugar = async (pedir: Pedir, cuerpo: unknown, token = "bueno") => {
  expect((await empezar(pedir, token)).status).toBe(200);
  return ResultadoDeReto.parse(await (await aprobar(pedir, cuerpo, token)).json());
};
/** Termina las cinco lecciones del Módulo 1 (con cero respuestas: 20 gotas cada una). */
const terminarModulo1 = async (pedir: Pedir, token = "bueno") => {
  for (const l of M1.lecciones) await terminar(pedir, l.id, [], token);
};

test("reto: 404 si el módulo no tiene reto, 400 si las respuestas no cuadran con las preguntas", async () => {
  const { pedir } = preparar();
  await terminarModulo1(pedir);
  expect((await empezar(pedir, "bueno", "lo-basico")).status).toBe(404);
  expect((await aprobar(pedir, ronda(), "bueno", "lo-basico")).status).toBe(404);
  expect((await aprobar(pedir, ronda(), "bueno", "no-existe")).status).toBe(404);
  expect(RondaEmpezada.parse(await (await empezar(pedir)).json())).toEqual({ ronda: 1 });
  // El número de aciertos del teléfono ya no sirve: hay que mandar las respuestas.
  expect((await aprobar(pedir, { aciertos: 5, de: 5 })).status).toBe(400);
  const { respuestas } = ronda();
  expect((await aprobar(pedir, { respuestas: respuestas.slice(1) })).status).toBe(400);
  expect((await aprobar(pedir, { respuestas: [...respuestas, respuestas[0]] })).status).toBe(400);
  expect((await aprobar(pedir, { respuestas: [...respuestas.slice(1), { pregunta: "inventada", respuesta: "a" }] })).status).toBe(400);
  expect((await (await pedir("/gotas")).json()).gotas).toBe(100);
});

test("reto: 409 con las lecciones que faltan; las de POST /progreso no cuentan, solo las que dieron gotas", async () => {
  const { pedir, rondas } = preparar();
  for (const l of M1.lecciones.slice(0, 4)) await terminar(pedir, l.id, []);
  const sinUna = await empezar(pedir);
  expect(sinUna.status).toBe(409);
  expect(RetoSinLecciones.parse(await sinUna.json()).faltan).toEqual([M1.lecciones[4]!.id]);
  expect((await aprobar(pedir, ronda())).status).toBe(409);
  // Marcar la última como terminada a mano no la cuenta: no pasó por /lecciones/:id/terminar.
  await pedir("/progreso", "POST", { leccionesTerminadas: [M1.lecciones[4]!.id], medallas: [] });
  expect((await empezar(pedir)).status).toBe(409);
  expect(rondas).toHaveLength(0);
  expect((await (await pedir("/progreso")).json()).medallas).toEqual([]);
  expect((await (await pedir("/gotas")).json()).gotas).toBe(80);
});

test("reto: aprobar sin empezar responde 409", async () => {
  const { pedir, rondas } = preparar();
  await terminarModulo1(pedir);
  const r = await aprobar(pedir, ronda());
  expect(r.status).toBe(409);
  expect(((await r.json()) as { error: string }).error).toMatch(/Empieza el reto/);
  expect(rondas).toHaveLength(0);
  expect((await (await pedir("/gotas")).json()).gotas).toBe(100);
});

test("reto: POST /progreso no da la medalla de un módulo con reto; la de otros sí", async () => {
  const { pedir } = preparar();
  const progreso = await (await pedir("/progreso", "POST", { leccionesTerminadas: [], medallas: ["desprendible", "E1"] })).json();
  expect(progreso).toEqual({ leccionesTerminadas: [], medallas: ["E1"] });
});

test("reto: 5 de 5 a la primera da +50 y +20, la medalla y las gotas del módulo; repetirlo no da más", async () => {
  const { pedir } = preparar();
  await terminarModulo1(pedir);
  const r = await jugar(pedir, ronda());
  expect(r).toMatchObject({ aprobado: true, aciertos: 5, de: 5, ronda: 1, falladas: [], ganadas: { reto: 50, perfecto: 20, total: 70 }, gotasDelModulo: 170 });
  expect(r.estado.gotas).toBe(170);
  expect(r.progreso.medallas).toEqual(["desprendible"]);
  // Otra vez, perfecto o no: la medalla sigue y no hay más gotas.
  const otra = await jugar(pedir, ronda());
  expect(otra).toMatchObject({ aprobado: true, ronda: 2, ganadas: { reto: 0, perfecto: 0, total: 0 }, gotasDelModulo: 170 });
  expect(otra.estado.gotas).toBe(170);
});

test("reto: con 4 de 5 aprueba sin el extra; con 3 no aprueba ni suma, y la ronda 2 perfecta no es 'a la primera'", async () => {
  const cuatro = preparar();
  await terminarModulo1(cuatro.pedir);
  expect(await jugar(cuatro.pedir, ronda(1))).toMatchObject({ aprobado: true, aciertos: 4, ganadas: { reto: 50, perfecto: 0, total: 50 } });
  // Aprobado con 4, un 5 de 5 después ya no da el extra.
  expect((await jugar(cuatro.pedir, ronda())).ganadas.total).toBe(0);

  const { pedir, rondas } = preparar();
  await terminarModulo1(pedir);
  const primera = await jugar(pedir, ronda(2));
  expect(primera).toMatchObject({ aprobado: false, aciertos: 3, de: 5, ronda: 1, falladas: ["neto", "retencion"], ganadas: { total: 0 }, gotasDelModulo: 100 });
  expect(primera.progreso.medallas).toEqual([]);
  // Sin perder gotas: siguen las de las lecciones.
  expect(primera.estado.gotas).toBe(100);
  // La ronda fallada quedó cerrada: mandar otra vez sin empezar no la recalifica.
  expect((await aprobar(pedir, ronda())).status).toBe(409);
  const segunda = await jugar(pedir, ronda());
  expect(segunda).toMatchObject({ aprobado: true, aciertos: 5, ronda: 2, ganadas: { reto: 50, perfecto: 0, total: 50 }, gotasDelModulo: 150 });
  expect(segunda.progreso.medallas).toEqual(["desprendible"]);
  expect(rondas.map((x) => [x.ronda, x.aciertos, x.aprobado])).toEqual([[1, 3, false], [2, 5, true]]);
});

test("reto: salir a la mitad gasta la ronda; volver y sacar 5 de 5 no da el extra", async () => {
  const { pedir, rondas } = preparar();
  await terminarModulo1(pedir);
  // Empieza, ve qué falló y sale con la X antes de "Ver mi resultado": no manda nada.
  expect(RondaEmpezada.parse(await (await empezar(pedir)).json()).ronda).toBe(1);
  const vuelta = await jugar(pedir, ronda());
  expect(vuelta).toMatchObject({ aprobado: true, aciertos: 5, ronda: 2, ganadas: { reto: 50, perfecto: 0, total: 50 }, gotasDelModulo: 150 });
  expect(rondas.map((x) => [x.ronda, x.aprobado])).toEqual([[1, null], [2, true]]);
});

test("reto: dos rondas a la vez no suman dos veces", async () => {
  const { pedir } = preparar();
  await terminarModulo1(pedir);
  // Dos pantallas empiezan: cada una tiene su número, y solo se califica la última.
  const [a, b] = await Promise.all([empezar(pedir), empezar(pedir)]);
  expect([((await a.json()) as { ronda: number }).ronda, ((await b.json()) as { ronda: number }).ronda].sort()).toEqual([1, 2]);
  // Las dos mandan 5 de 5 al tiempo: una califica la ronda 2 (sin el extra) y la otra la encuentra cerrada.
  const [x, y] = await Promise.all([aprobar(pedir, ronda()), aprobar(pedir, ronda())]);
  const r = [ResultadoDeReto.parse(await x.json()), ResultadoDeReto.parse(await y.json())];
  expect(r.map((z) => z.ronda)).toEqual([2, 2]);
  expect(r.map((z) => z.ganadas.total).sort()).toEqual([0, 50]);
  expect((await (await pedir("/gotas")).json()).gotas).toBe(150);
  // Con la misma ronda abierta pasa igual: una sola suma.
  const otro = preparar();
  await terminarModulo1(otro.pedir);
  await empezar(otro.pedir);
  const dobles = await Promise.all([aprobar(otro.pedir, ronda()), aprobar(otro.pedir, ronda())]);
  const totales = await Promise.all(dobles.map(async (z) => ResultadoDeReto.parse(await z.json()).ganadas.total));
  expect(totales.sort()).toEqual([0, 70]);
  expect((await (await otro.pedir("/gotas")).json()).gotas).toBe(170);
});

test("reto: las rondas, la medalla y las gotas son de cada usuario, y borrar todo borra las rondas", async () => {
  const { pedir, rondas } = preparar();
  await terminarModulo1(pedir);
  await jugar(pedir, ronda(2));
  await terminarModulo1(pedir, "otro");
  // La ronda fallada de u1 no le quita el "a la primera" a u2.
  expect(await jugar(pedir, ronda(), "otro")).toMatchObject({ ronda: 1, ganadas: { total: 70 } });
  await pedir("/yo", "DELETE");
  expect(rondas.every((x) => x.usuario === "u2")).toBe(true);
  // Sin datos, u1 empieza de cero: sin lecciones, el reto pide terminarlas.
  expect((await empezar(pedir)).status).toBe(409);
});

test("reto: si sumar las gotas falla, la medalla ya quedó y reintentar suma lo que faltó, una sola vez", async () => {
  const mem = memoria();
  let fallar = true;
  const datos: Datos = {
    ...mem.datos,
    sumarGotas: async (u, m) => {
      if (fallar && m.tipo !== "leccion") throw new Error("sin red");
      return mem.datos.sumarGotas(u, m);
    },
  };
  const app = crearApp({
    proveedor: proveedorSimulado(), topeDiarioUsd: 0.5, verificarToken: async () => "u1", gastoDeHoyUsd: async () => 0, registrar: async () => null,
    hoy: () => "2026-11-15", datos, modulos: MODULOS,
  });
  const pedir = (ruta: string, metodo = "GET", cuerpo?: unknown) =>
    app.request(ruta, { method: metodo, headers: { Authorization: "Bearer x", "Content-Type": "application/json" }, ...(cuerpo !== undefined && { body: JSON.stringify(cuerpo) }) });
  await terminarModulo1(pedir);
  await empezar(pedir);
  expect((await aprobar(pedir, ronda())).status).toBe(500);
  expect((await mem.datos.leerProgreso("u1")).medallas).toEqual(["desprendible"]);
  // La ronda 1 quedó calificada y aprobada.
  expect(mem.rondas.map((x) => [x.ronda, x.aciertos, x.aprobado])).toEqual([[1, 5, true]]);
  fallar = false;
  // El reintento (sin empezar otra) encuentra la ronda 1 aprobada y suma lo que faltó, con su calificación guardada.
  const r = ResultadoDeReto.parse(await (await aprobar(pedir, ronda(2))).json());
  expect(r).toMatchObject({ ronda: 1, aciertos: 5, ganadas: { reto: 50, perfecto: 20, total: 70 } });
  // Una tercera llamada ya no suma (es el caso del límite: muestra ganadas en 0).
  expect(ResultadoDeReto.parse(await (await aprobar(pedir, ronda())).json())).toMatchObject({ ronda: 1, ganadas: { total: 0 } });
});

// ---------- Checklist "5 cosas que reviso cada mes" (issue #9) ----------

test("checklist: se guarda una vez por persona, solo si existe en el contenido, y borrar todo la borra", async () => {
  const { pedir } = preparar();
  expect(await (await pedir("/checklists")).json()).toEqual([]);
  const guardada = await pedir("/checklists/m1-reviso-cada-mes/guardar", "POST");
  expect(guardada.status).toBe(200);
  const listas = (await guardada.json()) as unknown[];
  expect(listas.map((x) => ChecklistGuardada.parse(x).id)).toEqual(["m1-reviso-cada-mes"]);
  // Repetir no cambia la fecha ni duplica.
  const otra = (await (await pedir("/checklists/m1-reviso-cada-mes/guardar", "POST")).json()) as ChecklistGuardada[];
  expect(otra).toEqual(listas);
  expect((await pedir("/checklists/no-existe/guardar", "POST")).status).toBe(404);
  expect((await pedir("/checklists/Con Espacios/guardar", "POST")).status).toBe(400);
  // El otro usuario no la ve.
  expect(await (await pedir("/checklists", "GET", undefined, "otro")).json()).toEqual([]);
  await pedir("/yo", "DELETE");
  expect(await (await pedir("/checklists")).json()).toEqual([]);
});

test("checklist y reto exigen sesión", async () => {
  const { pedir } = preparar();
  expect((await pedir("/checklists", "GET", undefined, "")).status).toBe(401);
  expect((await pedir("/checklists/m1-reviso-cada-mes/guardar", "POST", undefined, "")).status).toBe(401);
  expect((await aprobar(pedir, ronda(), "")).status).toBe(401);
  expect((await empezar(pedir, "")).status).toBe(401);
});
