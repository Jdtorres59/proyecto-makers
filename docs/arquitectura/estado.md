# Estado

Documento de relevo. Quien termina una tarea lo actualiza para que la siguiente persona o agente sepa dónde va el trabajo.

Última actualización: 13 de diciembre de 2026 (Módulo 0 sin preguntas de memoria).

## Módulo 0 sin preguntas de memoria (13 de diciembre de 2026)

- Lección 1: se quitó "¿cuánto le queda?"; después de clasificar, una idea muestra la cuenta ($964.000 en el ejemplo de hoy).
- Lección 2: la pregunta de domicilios trae cantidad y precio, y va antes de clasificar.
- Lección 5: la pregunta del almuerzo repite el precio de hoy.
- La lección 1 ahora da menos gotas (un ejercicio calificado en vez de dos). Las pruebas de gotas de la API usan la lección 2.
- Verificado en el simulador (lecciones 1 y 2). Llega a los teléfonos con actualización OTA, sin build nuevo.

## Política de datos y prueba abierta de TestFlight (13 de diciembre de 2026)

- **Política de datos** en `apps/mobile/public/privacidad.html`, servida en https://luca-demo-delta.vercel.app/privacidad. Responsable: Juan David Torres Casas. Es un borrador escrito con Claude y aprobado por Juan David, sin revisión legal. Si cambia lo que la app guarda o con quién lo comparte (Supabase, Vercel, Anthropic), hay que actualizarla.
- **Build 6 de iPhone** (`production`, mismo fingerprint `fc875ff`) para la prueba externa de TestFlight con enlace público. El build 5 no existe: un intento falló al entrar a Apple después de subir el número.

## Módulo 0 publicado y arreglo de enero (13 de diciembre de 2026, PR #31)

- **Módulo 0 "Lo básico" con `publicado: true`.** Revisado en el simulador: las 6 lecciones, clasificar con movimiento reducido (las tarjetas avanzan y las cajas suman), estimar y simular en la lección 5. La frase del colchón de la lección 5 ahora dice $1.000.000, la misma cifra del simulador.
- **Arreglo de enero** (ver `decisiones.md`, 13 de diciembre): sin el salario mínimo 2027 cargado la app ya no se cae el 1 de enero. Las cifras de ejemplo usan 2026 y los montos de la persona salen vacíos hasta cargar el decreto.
- **Qué falta en enero**: cargar salario mínimo, auxilio y UVT 2027 en `packages/conocimiento` con verificación de una persona (regla 4). El CI se pone en rojo el 1 de enero hasta que se carguen, a propósito.
- **Qué falta del Módulo 0**: probar el tono con 3 a 5 personas del perfil y revisar que "no lo vendemos ni lo compartimos con bancos" coincida con la política de datos.

Verificado: `pnpm typecheck` limpio, `pnpm test` 191 de 191 y `pnpm eval` 7 de 7.

## Módulo 1: validación y publicación (12 de diciembre de 2026, issue #13)

Rama `claude/m1-publicar-13`, cortada de `v1` después de fusionar #18, #20, #19, #23, #24, #25 y #26.

**Publicado: `desprendible` tiene `publicado: true`.** Lo revisó Juan José Gil (JuanJo) el 12 de diciembre de 2026.

- **"Nequi"**: la pregunta de la lección 1 dice "¿Cuánto crees que te llega de verdad a tu cuenta cada mes?". Decisión del equipo.
- **Normas verificadas por Juan José Gil el 12 de diciembre**:
  - `cotizacion_pension_total` (16 %): `aportesDePension` la lee de ahí.
  - `retencion_umbral_uvt` (95 UVT, art. 383 del Estatuto Tributario): `umbralRetencion` y el texto de la lección 3 la leen de ahí. `Norma.unidad` acepta ahora `"uvt"`.
  - `CIFRAS_SIN_VERIFICAR` queda vacía. La prueba sigue en `contenido.test.ts` para las cifras que vengan.
- **Ya verificadas antes**: salario mínimo, auxilio y UVT 2026 (11 de diciembre).
- **Reforma pensional**: la lección 2 no explica fondos ni regímenes. Según la nota de `conocimiento`, la Ley 2381 de 2024 mantiene el 16 % y rige desde el 1 de abril de 2027; revisar al cargar 2027.
- **Comprobado en la web** ("Probar sin cuenta", con el interruptor de desarrollo apagado): en Aprender solo "Tu desprendible" se abre, con sus 5 lecciones. Los demás dicen "Lo estamos escribiendo". Como el Módulo 2 no está publicado, el cierre muestra "muy pronto" en vez de "Ir al módulo 2".
- **Quedó pendiente (se publicó a pedido de Juan José; si una revisión encuentra un error, se corrige o se vuelve a `publicado: false`)**:
  - Los porcentajes de recargos no están verificados; la tarjeta opcional de la lección 4 sale sin ellos.
  - El aviso de retención de la calculadora (137,5 UVT, unos $7.200.000) no se verificó con un liquidador.
  - No hubo revisión legal ligera de los textos de descuentos con autorización.
  - No se probó el tono con personas del perfil.
- **`makers-dev`, hecho el 14 de diciembre**: aplicadas `20261212000000_gamificacion.sql`, `20261213000000_reto_y_checklists.sql` y `20261214000000_sin_truncate.sql` (quita TRUNCATE a `anon` y `authenticated` en las 11 tablas de antes). No había datos de prueba de `desprendible` que limpiar (0 medallas, 0 eventos, 0 `drop_movements`). Avisos que quedan: la protección de contraseñas filtradas de Auth está apagada (se prende en el panel de Supabase) y 9 índices sin uso (normal sin tráfico). Falta desplegar la API nueva.

Verificado: `pnpm typecheck` limpio, `pnpm test` 188 de 188, `pnpm eval` 7 de 7 y `expo lint` sin errores.

## Pendiente al 16 de noviembre de 2026

Web publicada y conectada a la API: https://luca-demo-delta.vercel.app (ingreso real más "Probar sin cuenta"). API: https://luca-api-flax.vercel.app. Detalle en "Producción".

Lo que falta para cerrar la app 1.0, en orden:

1. Hecho el 16 de noviembre: API desplegada, web conectada y primeras llamadas reales al modelo (ver "Producción").
2. Juan David: URL de la web agregada en Supabase el 20 de noviembre. Falta probar un ingreso real con Google y con código al correo. Apple está sin configurar.
3. Hecho el 20 de noviembre y fusionado en `v1`: pasada final (ver "pasada final"). La web la tiene: publicada el 20 de noviembre.
4. Builds para teléfonos, 20 de noviembre (ver "Builds para teléfonos"): la tercera tanda, desde `v1` en `5e75007`, trae la Fase B y Configuración. APK de Android listo para instalar y build 4 de iPhone subido a App Store Connect; una actualización prendió el ingreso con Apple en el iPhone. Falta: agregar testers en TestFlight, probar los dos en un teléfono real (lista en "Tercera tanda") y permitir `makers://` en Supabase para entrar con Google.

Módulo 0, 9 de diciembre: la propuesta está en `docs/ideas/11 - Modulo 0.md` (seis lecciones sin IA antes de pedir documentos, la transición y el límite con el Módulo 1). Decisión en `decisiones.md`. Falta el visto bueno de Juan David y la revisión de Juanjo; después se construye en tres partes: backend (esquema con `orden` 0, pasos `clasificar` y `simular`, contenido, `onboarded_at`), diseño (6 escenas, portada y medalla) y app (pasos nuevos, bienvenida sin pedir el desprendible). El backend está hecho en `claude/m0-backend-0abc06` (ver "Módulo 0: backend") y la app en `claude/m0-app-a4a6ef` (ver "Módulo 0: app"); falta diseño.

Módulo 0, diseño, 10 de diciembre (fusionado en `v1`): las 8 ilustraciones están en `apps/mobile/assets` (`escenas/m0-*`, `portadas/00-lo-basico`, `medallas/00-lo-basico`), con prompts en `docs/marca/direccion-1.0/fuente/modulo0.py` y hoja de contacto en `docs/marca/direccion-1.0/modulo0-hoja.webp`. La app ya los tenía en `assets.ts`. Como las escenas salieron casi cuadradas, la franja de la escena en la lección pasó de 0,42 a 0,6 del ancho y el panel solo tapa su borde de abajo (revisado en el simulador, claro y oscuro).

Contenido: 1 de 12 módulos escrito (prima y cesantías). Los otros 11 se escriben en `packages/contenido`, cada persona en su rama desde `v1` y con PR hacia `v1`, tocando solo `packages/contenido` y `packages/conocimiento`. No se edita `packages/core/src/esquemas.ts` desde esas ramas.

## Módulo 1: lecciones 4 y 5, reto final y cierre (12 de diciembre de 2026, issue #9)

Rama `claude/m1-reto-cierre-9`, cortada de `claude/m1-lecciones-1-3-8` y con su último estado fusionado (candado `CIFRAS_SIN_VERIFICAR`, fichas cortas de Mito, `cercania.exacto`). Toca `packages/core`, `packages/contenido`, `apps/api`, `supabase/migrations`, `apps/mobile` (sin `assets`) y estos documentos. Fuente: `docs/ideas/12 - Modulo 1.md`, lecciones 4 y 5 y secciones 6 (reto) y 7 (cierre). El módulo sigue con `publicado: false` y ninguna lección tiene paso `accion`.

**Pantallas**

| Pantalla del documento | Qué quedó |
|---|---|
| L4 gancho | `idea` con la escena `escenas/m1-linea-por-linea` |
| L4 desprendible ilustrado + "Toca dónde está…" | `tocar_zona` modo `ubicar`: Empresa Ejemplo S.A.S., zonas A (encabezado, período 1 al 30), B (devengados), C (deducciones), D (totales), 4 preguntas. La que falla vuelve al final de la ronda |
| Tarjeta del IBC | `idea` |
| Caza el error (3 desprendibles) | Intro + 3 `tocar_zona` modo `error`: salud al 5 % ($200.000, total $360.000, neto $3.640.000); $2.800.000 sin auxilio ($224.000, neto $2.576.000); fondo social que no aplica ($370.000, neto $3.630.000). Los totales cuadran con el error |
| Bonus horas extras y recargos | `idea` con el chip "Opcional · Si trabajas en turnos". **Sin porcentajes** (regla 4 de IA): el texto con cifras espera la norma (ver "Para #13") |
| "5 cosas que reviso cada mes" | Paso nuevo `checklist` (`m1-reviso-cada-mes`) con "Guardar en mi perfil". Los porcentajes salen de core. Guardar nunca bloquea la lección: si falla, se puede reintentar o seguir. Al guardar: "Quedó guardada en tu perfil." (no promete recordatorios) |
| L4 cierre | `idea` |
| L5 gancho | `idea` con la escena `escenas/m1-tu-neto` |
| Ordena 3 ofertas por neto | `ordenar` A $3.500.000, B $3.600.000, C $3.900.000; orden correcto C, A, B. Al acertar, cada tarjeta muestra su cuenta (`detalle`) y Luca da las diferencias ($157.095 y $118.905) |
| "Tu neto" | `simular` neto con `entrada: "campo"` y `guardaEnPerfil`, empieza en el salario del perfil o en $4.000.000. Burbuja "Este es tu punto de partida…" y, al seguir, `actualizarPerfil({ salario })`. Si ya había un salario y se escribe otro, pregunta "¿Cambio tu salario de $X a $Y?" ("Sí, cámbialo" / "No, déjalo") y solo lo cambia con el sí |
| Bonus "Sube tu desprendible y lo leo contigo" | Paso nuevo `premium`: candado, sello "Premium · Pronto", botón punteado que no hace nada (sin opacidad, para no bajar el contraste). No bloquea |
| L5 cierre | `idea`; al terminar, "Ir al reto final" |
| Reto final (sección 6) | Pantalla `app/reto/[modulo].tsx`: intro, 5 preguntas (neto de $4.000.000, retención, auxilio con $3.000.000, caza el error de pensión, ofertas $3.450.000 contra $3.550.000), una respuesta por pregunta. Aprueba con 4. "Empezar el reto" abre la ronda en la API: salir a la mitad la gasta. Errores distintos: faltan lecciones ("Te falta terminar la lección N", con botón a ella), ronda ya cerrada o respuestas que no calzan ("Empezar otra ronda") y sin conexión ("Reintentar") |
| Segunda ronda | "Uy, casi." con aciertos y umbral; "Otra ronda" con las mismas preguntas, primero las falladas (`ordenDeOtraRonda`). No quita gotas |
| Cierre del módulo (sección 7) | Pantalla `app/cierre/[modulo].tsx`: la hoja (primera hoja si es el primer módulo del núcleo), "Aprobaste el reto con X de Y", el texto de cierre, resumen (gotas del módulo, insignia con su medalla y el neto: "Tu neto quedó guardado" solo si hay; "Sin guardar" sin salario; "Sin calcular" con un salario desde el límite del fondo de solidaridad), "Ir al módulo 2" solo si `moduloAbierto` (si no, "Lo que viene: prima y cesantías, muy pronto.") y "Volver al inicio". Sin la medalla redirige al módulo |

En la pantalla del módulo, el reto aparece después de las lecciones: con borde punteado y candado hasta terminarlas; ganado, lleva al cierre. La medalla dice "Se gana al aprobar el reto final."

**Cifras.** Nada a mano: constantes con nombre (`PERIODO`, `SALARIO_SIN_AUXILIO` $2.800.000, `OFERTA_C` $3.900.000, `SALARIO_RETO_AUXILIO` $3.000.000, `OFERTAS_RETO`, `APROBAR_RETO_CON` 4, `PUNTO_DE_ERROR` 1) y todo lo demás de core y conocimiento con la fecha. Los distractores del reto son expresiones comentadas: $3.840.000 = bruto − solo salud, $3.360.000 = bruto − el doble de descuentos, $4.000.000 = el bruto. La pensión equivocada del reto es `pctPension − PUNTO_DE_ERROR`. No hay cifras legales nuevas sin norma: `CIFRAS_SIN_VERIFICAR` queda igual (las lecciones nuevas usan 4 %, 8 %, el tope y el auxilio, que tienen norma).

**Contratos** (`esquemas.ts`): `PasoChecklist`, `PasoPremium`, `idea.opcional`, `detalle` en las tarjetas de `ordenar` y `siAcierta`/`siFalla` en el paso, `guardaEnPerfil` en `simular` neto (solo con `campo`), `PreguntaDeReto` (opción múltiple o caza el error), `Reto { titulo, minutos, aprobarCon, preguntas }` con ids únicos y `aprobarCon` ≤ preguntas, `Modulo.reto` y `Modulo.cierre`, `RondaDeReto { respuestas }` (reemplaza a `RetoAprobado`), `ResultadoDeReto { aprobado, aciertos, de, ronda, falladas, ganadas, gotasDelModulo, estado, progreso }` y `ChecklistGuardada`. Todo con prueba en `esquemas.test.ts`.

**Core**: `medallaConReto(modulo)` reemplaza a `medallaAlTerminarLecciones`; `calificarReto(reto, ronda)` (null si falta, sobra o se repite una respuesta); `respuestaDeRetoEsCorrecta`; `gotasDelReto(..., ronda)` (perfecto solo en la ronda 1); `ordenDeOtraRonda`; `netoDelPerfil(salario, fecha)` en cuentas.

**API** (`apps/api/src/app.ts`):
- `POST /retos/:id/empezar` (revisión): abre la ronda siguiente en `challenge_rounds` y devuelve `RondaEmpezada { ronda }`. La app la llama en "Empezar el reto" y "Otra ronda". Desde ahí la ronda cuenta: salir a la mitad la gasta.
- `POST /retos/:id/aprobar` con `RondaDeReto`: 404 si el módulo no tiene reto; 400 si las respuestas no calzan con las preguntas; 409 sin ronda abierta (sin `/empezar`, o la última ya cerrada sin aprobar). **El servidor califica** con el contenido la última ronda abierta. Si aprueba: medalla, +50 (`reto`) y +20 (`reto_perfecto`) solo con 5 de 5 en la ronda 1, la primera que existe; idempotente por `drop_movements`. La ronda se cierra **antes** de sumar (update solo si `passed is null`): dos llamadas a la vez la califican una vez. Si la suma falla, el reintento encuentra la ronda cerrada y aprobada y suma lo que faltó con la calificación guardada.
- Las dos exigen que **cada lección del módulo tenga su `drop_movements` de tipo `leccion`** (solo la API lo escribe, en `/lecciones/:id/terminar`), no `lesson_progress`, que se puede llenar con `POST /progreso`. El 409 trae `RetoSinLecciones { error, faltan }`. Caso borde: quien terminó lecciones antes de la migración de gotas (o cuando la suma falló y la app cayó a `POST /progreso`) no tiene esos movimientos; el reto le dice qué lección le falta y al repetirla se crean. Ningún usuario real hizo lecciones del Módulo 1 con la API vieja (el módulo no está publicado).
- `POST /progreso` ignora las medallas de los módulos con reto (`medallaConReto`): solo las da `aprobar`.
- `GET /checklists` y `POST /checklists/:id/guardar` (404 si el id no es un paso `checklist` del contenido; repetir no duplica).
- `DELETE /yo` y `DELETE /cuenta` borran también `challenge_rounds` y `saved_checklists`.

**Base** (`supabase/migrations/20261213000000_reto_y_checklists.sql`, **sin aplicar en `makers-dev`**; en la revisión se editó en lugar de crear otra porque no está aplicada en ningún entorno): `challenge_rounds` (user_id, module_id, round ≥ 1, total, required, correct y passed en null mientras está abierta, started_at, finished_at; `unique (user_id, module_id, round)`; un check exige "todo en null" o "cerrada con passed = (correct >= required)" y correct ≤ total) y `saved_checklists` (user_id, checklist_id con formato de id, saved_at; llave (user_id, checklist_id)). RLS activo, solo lectura del dueño (`(select auth.uid()) = user_id`), sin insert/update/delete/truncate/references/trigger para `anon` ni `authenticated`: escribe solo la API. **`medals`**: se quita la política "registrar mis medallas" y se revoca insert, update, truncate, references y trigger a `anon` y `authenticated`. La API escribe `medals` y `lesson_progress` con la llave secreta (salta RLS) y la app nunca inserta directo, así que nada se rompe. Probada en Postgres 16 local con copias de los scripts de prueba: las 5 migraciones aplican; la llave única rechaza otra ronda 1; los checks rechazan passed que no calza con correct, correct > total, cerrada a medias, ronda 0, umbral mayor que el total y un id de lista malo; cerrar dos veces la misma ronda actualiza 0 filas; cada usuario ve solo lo suyo y `anon` nada; insertar, actualizar y borrar rondas o listas y darse una medalla como `authenticated` o `anon` da "permission denied" (leer y borrar las medallas propias sigue); borrar el usuario de `auth.users` deja 0 filas. Hallazgo para el equipo: en las tablas de antes (`lesson_progress`, `decisions`, etc.) `anon` y `authenticated` conservan TRUNCATE, que salta RLS; aquí solo se quitó en `medals`.

**App**: `pasos-checklist.tsx` (`Checklist`, `Premium`), `pregunta-reto.tsx`, `reto/[modulo].tsx`, `cierre/[modulo].tsx`; `calculadora-neto.tsx` con `inicial` y `alBruto`; la fuente de datos (`api.ts`, `muestra.ts`, `contexto.tsx`) con `empezarReto`, `aprobarReto` (devuelven `ok` o una `FallaDeReto`: lecciones, ronda, inválido o red, leída del código HTTP que ahora guarda `ProblemaLuca`), `checklists` y `guardarChecklist`. En modo demo todo se guarda en la muestra, que replica las rutas (rondas abiertas y cerradas, lecciones por gotas, medallas de `/progreso`, ids de lista, mismos códigos de error). Si la persona ya salió de la pantalla del reto cuando responde la API, no se la lleva al cierre. `retoTerminado(modulo, { aciertos, de, ronda })` se llama al terminar cada ronda, apruebe o no (si la API falla, con la ronda y la calificación locales).

**Pruebas**: core (reto, rondas, `netoDelPerfil`, contratos), contenido (describe "lecciones 4 y 5, reto y cierre": cifras del documento y de los 3 desprendibles, recargos sin dígitos ni porcentajes, la lista, el orden y los netos de las ofertas, el reto contra core con `calificarReto` 5 de 5 y 3 de 5, el cierre y el módulo siguiente; las pruebas de tono ahora recorren también el reto), API (404/400/409 con `faltan`, lecciones marcadas con `/progreso` que no cuentan, aprobar sin empezar 409, `/progreso` sin la medalla, 5 de 5 a la primera +70 y repetir 0, 4 de 5 +50 y luego 5 de 5 0, 3 de 5 y ronda 2 sin perfecto, salir a la mitad y volver sin el extra, dos rondas a la vez y dos envíos a la vez que suman una vez, aislamiento y `DELETE /yo`, la suma que falla y el reintento que completa, listas y 401).

Verificado: `pnpm typecheck` limpio, `pnpm test` 184 de 184 (12 archivos), `pnpm eval` 7 de 7, `expo lint` sin errores. En la web (`expo start --web` con variables ficticias, "Probar sin cuenta", Chromium a 390×844 ×2): el módulo entero en claro (L1 a L5 con fallas a propósito en ubicar, Caza el error y ordenar; reto con 3 de 5, "Uy, casi.", ronda 2 con las falladas primero y 5 de 5; cierre con 245 💧 y "50 de ellas por el reto"; "Ir al módulo 2" abre Prima y cesantías) y en oscuro (todo bien a la primera: 5 de 5 en la ronda 1, "70 de ellas por el reto", neto guardado $3.193.095 con $3.200.000). Consola sin errores ni avisos; eventos: `leccion_terminada` de las 5 lecciones, `modulo_terminado` al terminar la L5, `reto_terminado` con `{"aciertos":3,"de":5,"ronda":1}` y `{"aciertos":5,"de":5,"ronda":2}` en claro y `{"aciertos":5,"de":5,"ronda":1}` en oscuro. Capturas en `docs/arquitectura/capturas/issue-9/`.

Verificado después de la revisión: `pnpm typecheck` limpio, `pnpm test` 188 de 188, `pnpm eval` 7 de 7, `expo lint` sin errores, migración en Postgres 16 local (arriba). En la web: claro, módulo entero sin fallas, reto con dos respuestas y salida por la X; al volver, "Ronda 2 · Pregunta 1 de 5", 5 de 5 con "50 de ellas por el reto" (sin el extra) y `reto_terminado` `{"aciertos":5,"de":5,"ronda":2}`; cierre con "Tu neto quedó guardado $3.680.000"; al rehacer la lección 5 con $3.200.000, "¿Cambio tu salario de $4.000.000 a $3.200.000?" y con "No, déjalo" el cierre sigue en $3.680.000. Oscuro, sin neto (campo vacío): 5 de 5 en la ronda 1, "70 de ellas por el reto", "Tu neto · Sin guardar" y la burbuja sin "Tu neto quedó guardado". Consola sin errores. Sin verificar en la web: "Sin calcular" (salario desde el límite del fondo de solidaridad), "muy pronto" sin el botón al módulo 2 (la demo ve borradores) y los avisos de 409/400/red del reto (cubiertos por las pruebas de API y la muestra).

**Para #13 y el equipo**
- **Recargos con porcentajes**, cuando haya norma verificada (nocturno, dominical y festivo, con su vigencia). Texto propuesto: "El recargo nocturno es del 35 % (de 7 p. m. a 6 a. m.). El trabajo en domingo o festivo se recarga 90 % desde el 1 de julio de 2026 y la ley lo sube al 100 % en 2027." Hoy la tarjeta lo dice sin cifras.
- **Rondas con otros números**: la segunda ronda repite las mismas preguntas en otro orden. Variar las cifras queda para después.
- **Aplicar la migración `20261213000000_reto_y_checklists.sql` en `makers-dev`** y revisar los avisos de seguridad, antes de desplegar la API nueva (sin las tablas, el reto y las listas fallan).
- **Limpiar `makers-dev`** antes de medir: las filas de `medals` del módulo `desprendible`, los eventos `modulo_terminado` con `properties->>'modulo' = 'desprendible'` y los `drop_movements` de prueba guardados con la regla vieja (medalla al terminar las lecciones).
- **`modulo_terminado` sigue significando "terminó las lecciones"**, no "aprobó el reto". Para medir quién aprueba está `reto_terminado` (y la medalla). Si el equipo quiere que `modulo_terminado` llegue con el reto, se cambia en la pantalla de lección y en el reto.
- **Desbloquear el Módulo 2** no está modelado: "Ir al módulo 2" abre su pantalla, que hoy ya se puede abrir.
- **Límite que queda: las respuestas correctas viajan en el bundle** (el contenido entero va en la app). Con `/empezar` ya no se puede repetir la ronda 1 saliendo antes del resultado, pero una app modificada puede leer las respuestas y sacar 5 de 5 en la ronda 1. Corregirlo exige servir el reto sin respuestas desde la API (y que la app pida la explicación de cada una después de responder). Queda para después.
- **El 409 por lecciones mira `drop_movements`**, que escribe solo la API, pero `/lecciones/:id/terminar` lo llama la app con las respuestas que quiera: terminar una lección "a mano" sigue siendo posible, solo que ya no con `POST /progreso`.
- **Reintento con `ganadas: 0`**: si la suma de gotas falla y el reintento completa, la respuesta de un tercer envío muestra `ganadas` en 0 aunque la persona sí las ganó antes. Se deja así.
- **Medalla de la regla vieja**: quien la tenga sin ronda aprobada ve "Ya tienes la medalla. Termina las lecciones para completar el módulo." (ya no "Ya cumpliste la acción") y el reto como aprobado. Se arregla limpiando `makers-dev` (abajo).
- Premium "Sube tu desprendible" es solo la tarjeta: la función no existe.

## Módulo 1: lecciones 1 a 3 (12 de diciembre de 2026, issue #8)

Rama `claude/m1-lecciones-1-3-8`, cortada de `claude/m1-eventos-10` (trae #4, #5, #6, #7 y #10). Toca `packages/contenido`, `packages/core` (contrato y cuentas), `apps/mobile` (pasos, sin `assets`) y estos documentos. Fuente: `docs/ideas/12 - Modulo 1.md`, el documento de Juan José (v1, 19 de noviembre de 2026) copiado tal cual. Las lecciones 4 y 5, el reto y el cierre del módulo son de #9.

**Contenido** (`packages/contenido/src/modulos/01-desprendible.ts`). `desprendible(hoy)` arma el módulo con la fecha, como el Módulo 0; `modulosPara` lo llama con `hoy`. Sigue con `publicado: false` hasta #13 y sin paso `accion` (la medalla llega al terminar las lecciones, #7). Constantes con nombre: `BRUTO_EJEMPLO` ($4.000.000), el deslizador de la predicción ($3.000.000 a $4.000.000 de a $10.000), `MARGEN_BUEN_OJO` ($100.000), `FONDO_SOCIAL` ($50.000), la calculadora ($1.500.000 a $8.000.000 de a $50.000, empieza en $3.000.000), `SALARIO_CON_AUXILIO` ($2.600.000), `SALARIO_CON_SOLIDARIDAD` ($8.000.000) y `OFERTAS_COMPARADAS` ($3.500.000 y $3.600.000). Todo lo demás (neto, salud, pensión, 8 %, 12 %, 16 %, $480.000, $640.000, tope del auxilio, auxilio, 2 y 4 salarios mínimos, solidaridad, 95 UVT, el año, la regla del 92) sale de core y de conocimiento con la fecha.

| Pantalla del documento | Paso |
|---|---|
| **`m1-cuanto-llega`** (escena `escenas/m1-cuanto-llega`, 4 min) | |
| 1.1 Gancho | `idea` "Te ofrecen un trabajo" (con 💧) |
| 1.2 Predicción y 1.3 Revelación | `estimar` con `prediccion: true`, `cercania` (¡Casi! / Tranqui) y `caida` (Salud y Pensión de $160.000 caen de $4.000.000). `cuenta`: "Te llegan $3.680.000. Por el camino se quedaron $320.000." |
| 1.4 Bruto y neto | `idea` |
| 1.5 La regla del 92 | `idea` "La regla del 92" |
| 1.6 Mito o realidad (4) | `clasificar` Mito / Realidad con `explicacion` |
| 1.7 Cierre | `idea` "Siguiente pregunta" (🌱, sin gotas ni raíz) |
| **`m1-a-donde-van`** (escena `escenas/m1-a-donde-van`, 5 min) | |
| 2.1 Gancho | `idea` "Sigamos la plata" |
| 2.2 Salud, 2.3 Pensión, 2.4 Lo que pone la empresa | tres `idea` |
| 2.5 Emparejar | `emparejar` de 3 columnas (Aporte, Destino, Para qué te sirve) |
| 2.6 ¿Quién lo paga? | `clasificar` de 3 cajas |
| 2.7 ¿Pueden descontarme esto? (3) | `clasificar` Sí / No con `explicacion` |
| 2.8 Cierre | `idea` "Hay excepciones" |
| **`m1-excepciones`** (escena `escenas/m1-excepciones`, 5 min) | |
| 3.1 Gancho | `idea` "Tres excepciones" |
| 3.2 Tarjetas que se voltean (3) | `voltear` (auxilio, solidaridad, retención) |
| 3.3 Calculadora | `simular` con `calculo: "neto"` (el mensaje del escalón y el aviso de retención son de #6) |
| 3.4 ¿Y si ganaras…? (4) | `clasificar` Sí / No con `explicacion` para los tres primeros y `opcion_multiple` para el de $3.500.000 frente a $3.600.000 |
| 3.5 Cierre | `idea` "El bruto engaña" |

La lección 2 no explica fondos ni regímenes: "Tu fondo de pensión" sale solo como destino del emparejar. Los cierres no dicen cuántas gotas (las pone el cierre de la app) ni hablan de raíces.

**Contrato** (`packages/core/src/esquemas.ts`, pruebas en `esquemas.test.ts`):
- `clasificar.tarjetas[].explicacion?`: el porqué, que la app dice al acertar y al fallar.
- `estimar.cercania?: { margen, cerca, lejos }`, solo con `prediccion: true`.
- `estimar.caida?: { desde, gotas: { texto, monto }[] }` (1 a 3 gotas); `desde` menos las gotas tiene que ser `respuesta`.

**Core** (`cuentas.ts`, pruebas en `neto.test.ts`): `umbralSolidaridad` (4 SMMLV, ahora lo usa `aportesDelEmpleado`), `COTIZACION_PENSION_TOTAL` (16) y `aportesDePension` (trabajador, empresa, total y sus porcentajes), `UMBRAL_RETENCION_UVT` (95) y `umbralRetencion` ($4.975.530 en 2026), `textoDePrediccion`. **El 16 % y las 95 UVT no son normas de conocimiento y les falta verificación humana** (regla de IA 4): quedan para #13 con el resto de cifras antes de publicar. No se agregaron normas.

**App** (`apps/mobile`, sin `assets`):
- `clasificar` con `explicacion`: "Bien: Mito. [porqué]" al acertar; "Uy, casi. Fíjate: [porqué] Intenta con otra; esta vuelve al final." al fallar, y la tarjeta vuelve al fondo del mazo. La nota final conserva la explicación de la última tarjeta.
- `estimar` de predicción: la nota suma el texto de `textoDePrediccion`. Con `caida`, antes de la respuesta va una tarjeta con "Lo que dice tu contrato", el bruto y las gotas que caen una tras otra (`gota-cae-1..3`, `useCuadros` y `CAE` de `gotas.tsx`, ahora exportados); el monto de cada gota aparece cuando toca el piso. La nota de Luca espera a que caigan, para que la pantalla no baje antes de verlas. Con "Reducir movimiento" se ve todo quieto y la nota sale de una. El lector de pantalla lee la tarjeta entera en una frase.
- `emparejar`: elementos de una columna con el mismo texto son la misma respuesta (un solo botón; vale para cualquiera de las dos parejas).

**Pruebas del módulo** (`contenido.test.ts`): ids, escenas y tipos de paso en el orden del documento; sin `accion` y con `medallaAlTerminarLecciones`; sin cifras escritas a mano (`textosConDigitos`); las cifras clave contra core; la predicción (rango, gotas, textos por cercanía); las respuestas de los quices contra core; emparejar y las 3 cajas; la calculadora (131 posiciones, $3.469.095 y $3.266.000 a cada lado del escalón); tono (nunca "incorrect", sin "usted" ni "vos", solo 💧 y 🌱 y máximo 2 por pantalla, pesos con puntos de miles, sin "+N gotas" ni "raíz", "Uy, casi." en `siFalla`); la lección 2 sin regímenes. La prueba de `simular` del Módulo 0 ahora deja fuera los de neto.

Verificado: `pnpm typecheck` limpio, `pnpm test` 156 de 156 (19 nuevas: 6 en core y 13 del Módulo 1 en contenido), `pnpm eval` 7 de 7 y `expo lint` sin errores (con Node 22 en la sesión; el repo pide 24 o 26). En la web (Chromium 390 × 844, escala 2, "Probar sin cuenta", Módulo 1 abierto con el interruptor de desarrollo), claro y oscuro: las tres lecciones seguidas, con la predicción en $3.600.000 ("¡Casi! Tenías buen ojo.") en claro y en $3.300.000 ("Tranqui…") en oscuro, un fallo a propósito en cada ejercicio (Mito o realidad, emparejar con la pareja gemela de "Tu fondo de pensión", las 3 cajas, Sí / No, el quiz y las ofertas), la calculadora cruzando el tope y el cierre del módulo con +25, +35 y +30 gotas, la primera hoja y "Desprendible desbloqueado". La consola, sin errores ni avisos:

```
[evento de muestra] modulo0_saltado {"leccion":"m0-flujo"}
[evento de muestra] transicion_camino {"camino":"despues"}
[evento de muestra] prediccion_neto {"modulo":"desprendible","leccion":"m1-cuanto-llega","predicho":3600000,"real":3680000}
[evento de muestra] leccion_terminada {"modulo":"desprendible","leccion":"m1-cuanto-llega","aciertos":4,"intentos":5,"segundos":20,"repetida":false}
[evento de muestra] leccion_terminada {"modulo":"desprendible","leccion":"m1-a-donde-van","aciertos":10,"intentos":13,"segundos":32,"repetida":false}
[evento de muestra] leccion_terminada {"modulo":"desprendible","leccion":"m1-excepciones","aciertos":4,"intentos":6,"segundos":21,"repetida":false}
[evento de muestra] modulo_terminado {"modulo":"desprendible"}
```

En oscuro, lo mismo con `"predicho":3300000`. Con movimiento reducido (oscuro, lección 1), las gotas aparecen quietas con su monto y la nota sale de una.

Capturas en `docs/arquitectura/capturas/issue-8/` (9, en webp). Se probó con `expo start --web` y variables `EXPO_PUBLIC_*` ficticias; el servidor se detuvo al terminar.

No verificado:
- Simulador de iOS y Android (no hay en la sesión), VoiceOver y TalkBack, letra grande del sistema.
- Las cifras de 2026 y los textos de derechos (fondo social, libranza) esperan la revisión de #13; el 16 % de pensión y las 95 UVT, además, la verificación de una persona.
- "Nequi": resuelto en #13, ahora dice "a tu cuenta".
- La API con estas lecciones contra Supabase real: las gotas se vieron con la fuente de muestra (mismas cuentas de core).

### Ajustes de la revisión (12 de diciembre)

- **Candado de publicación**: core exporta `CIFRAS_SIN_VERIFICAR` (`COTIZACION_PENSION_TOTAL` = 16 y `UMBRAL_RETENCION_UVT` = 95, con la clave de norma que les tocaría: `cotizacion_pension_total` y `retencion_umbral_uvt`). `contenido.test.ts` falla, nombrando #13, si `desprendible` pasa a `publicado: true` mientras alguna de esas claves no exista en `conocimiento`. Se comprobó con una copia temporal de la prueba con `publicado: true`: falla con el mensaje de #13. Cuando una persona cargue las normas, core debe leerlas de ahí y sacarlas de la lista.
- **Mito o realidad y los Sí / No**: cuando las tarjetas traen `explicacion`, la ficha dentro de la caja muestra 2 renglones con puntos suspensivos (la etiqueta de la caja, para el lector de pantalla, sigue con la frase entera) y el aviso va a todo el ancho, alineado a la izquierda y en letra de cuerpo. Revisado en la web a 390 y 320 px, claro y oscuro (capturas 10 a 13). A 320 px una palabra larga ("Devengado") roza el borde de su ficha.
- **Predicción exacta**: `cercania.exacto?`; con $3.680.000 justos Luca dice "¡Le pegaste! Tenías buen ojo." (antes, "justo eso. ¡Casi!"). `caida` también exige `prediccion: true`, y hay pruebas del máximo de 3 gotas.
- **Contenido**: la tarjeta de retención del quiz calcula su caja (`netoDelMes` < `umbralRetencion` → "no"); la explicación de Realidad ya no lleva doble dos puntos. `GotaQueCae` usa la posición como `key`.

**Para #9 y #13: limpiar la medalla y los eventos de prueba en `makers-dev`** (#9 cerró sin acceso a `makers-dev`: queda para #13, ver su sección). Con estas tres lecciones, la medalla "Desprendible desbloqueado" llega al terminar la lección 3 (regla de #7) y sale `modulo_terminado` con `{"modulo":"desprendible"}`. #9 mueve la medalla a "aprobar el reto" y agrega las lecciones 4 y 5, así que todo lo que se haya guardado antes en `makers-dev` queda mal: **borrar las filas de `medals` del módulo `desprendible` y los eventos `modulo_terminado` con `properties->>'modulo' = 'desprendible'`** (también los `drop_movements` de prueba, si los hay) antes de medir con la consulta del pitch. Lo hace quien cierre #9 o, a más tardar, #13 antes de publicar.

**"Nequi" (resuelto el 12 de diciembre en #13).** El equipo decidió no nombrar la marca: la pregunta dice "a tu cuenta".

## Módulo 1: eventos de uso (12 de diciembre de 2026, issue #10)

Rama `claude/m1-eventos-10`, cortada de `claude/m1-gamificacion-7` (issue #7). Toca `packages/core`, `apps/mobile` (menos `assets`), `supabase/consultas` (carpeta nueva, sin migraciones) y estos documentos. No toca `packages/contenido`, `apps/mobile/assets` ni la API.

**Contrato** (`EventoDeUso` en `packages/core/src/esquemas.ts`, prueba en `esquemas.test.ts` con válidos e inválidos). Todos van a `events` (name, properties). Plata en pesos enteros; conteos enteros no negativos.

| Evento | Propiedades | Cuándo se dispara |
|---|---|---|
| `leccion_terminada` | `modulo`, `leccion`, `aciertos`, `intentos`, `segundos`, `repetida` | Cada vez que se toca "Terminar" en el último paso de cualquier lección, también al repasarla (`repetida: true`). En la lección de prueba de desarrollo, `modulo` es `prueba` |
| `prediccion_neto` | `modulo`, `leccion`, `predicho`, `real` | Al tocar "Guardar mi predicción" en cualquier `estimar` con `prediccion: true` (no en los estimar calificados). `real` = `paso.respuesta`: el neto del ejemplo de la lección, no el de la persona. Un doble toque no lo manda dos veces (guarda con `useRef` en `pasos.tsx`) |
| `modulo_terminado` | `modulo` | La primera vez que quedan terminadas todas las lecciones de un módulo, incluido el Módulo 0 (que además manda `modulo0_terminado`, que sigue igual). No depende de la medalla: en el Módulo 0, quien saltó lecciones no lo manda al terminar la sexta |
| `reto_terminado` | `modulo`, `aciertos`, `de`, `ronda` | Lo llama el reto del issue #9 con `retoTerminado(modulo, { aciertos, de, ronda })` de `useLuca()`, al terminar cada ronda, apruebe o no. `ronda` es 1 la primera vez. Solo mide: no depende de la ruta del reto (que #7 quitó) y no suma gotas |
| `recomendacion_vista` / `recomendacion_abierta` | `modulo` | Solo contrato (issue #11): se mostró / se tocó la recomendación de ese módulo |
| `microleccion_terminada` | `microleccion`, `modulo`, `aciertos`, `intentos`, `segundos` | Solo contrato (issue #12): como `leccion_terminada`, para una microlección de repaso; `modulo` es el que repasa |

Qué significa cada cifra de `leccion_terminada` (`medicionDeLeccion` y `segundosEntre` en `packages/core/src/medicion.ts`, con prueba):
- `intentos`: todas las respuestas a pasos calificados (`pasoSeCalifica`), las mismas que la lección guarda para las gotas. En clasificar, emparejar y tocar zona cada pieza es una respuesta; en ordenar, cada orden completo.
- `aciertos`: cuántas de esas respuestas fueron correctas (siempre ≤ `intentos`, el contrato lo exige).
- `segundos`: desde que se abrió la pantalla de la lección hasta "Terminar", redondeado. Incluye el tiempo con la app en segundo plano.

**App**:
- `pasos.tsx`: `PasoVista` recibe `alPredecir(predicho)`, que el `estimar` de predicción llama al revelar. La lección arma `prediccion_neto`.
- `leccion/[modulo]/[leccion].tsx`: guarda la hora de apertura y, al terminar, manda `leccion_terminada` y, si toca, `modulo_terminado`. Salen una sola vez, en el efecto de `terminada`, al tocar "Terminar": no esperan a `terminarLeccion` ni a `ganarMedalla` (que desde `581af0b` van en orden en `enviarCierre`), y reintentar el cierre tras un error no los repite. Si la API falla, el evento ya salió aunque la lección no quede guardada: mide lo que hizo la persona, no lo que guardó el servidor.
- `contexto.tsx`: `registrarEvento` valida contra `EventoDeUso` antes de mandar (fuera de contrato: aviso en consola y no se manda) y no espera ni deja subir errores. `retoTerminado` para #9.
- `lib/supabase.ts` (fuente real): inserta en `events` sin `user_id`, que sale de `auth.uid()` con la política "registrar mis eventos" de la migración base. Un error de Supabase o de red queda en `console.warn`; nunca lanza.
- Fuente de muestra: escribe `[evento de muestra] nombre {propiedades}` en la consola (solo en desarrollo).

**Consulta del pitch**: `supabase/consultas/pitch-modulo1.sql`, archivo para el editor SQL de Supabase (rol postgres), no vista ni migración (ver `decisiones.md`). Parámetros en el CTE `parametros`: `modulo` (por defecto `desprendible`), `desde` (fecha, null = todo), `excluir` (lista de `user_id`, p. ej. las cuentas del equipo; vacía por defecto) y `leccion_prediccion` (null = todas). Devuelve una fila:
- `empezaron`: personas con al menos un `leccion_terminada` válido del módulo (no hay evento de abrir y `lesson_progress` no guarda el módulo). `terminaron`: personas con `modulo_terminado`. `pct_terminaron`: de las que empezaron, cuántas terminaron.
- `lecciones_primera_vez`, `aciertos_por_leccion` (promedio), `pct_aciertos` (suma de aciertos ÷ suma de intentos), `minutos_mediana` y `minutos_promedio_hasta_1h`. Se toma el primer `leccion_terminada` con `repetida: false` por persona y lección (`distinct on`), porque dos teléfonos o un fallo de red seguido de volver a abrir pueden mandar dos.
- `lecciones_con_prediccion`, `predicciones` (la primera de cada persona en cada lección), `diferencia_pesos` y `diferencia_pct` (promedio de predicho − real, con signo: negativo es que creían que el neto era menor), `desfase_pesos` y `desfase_pct` (sin signo) y `predijeron_menos`. **`real` es la respuesta del paso, el neto del ejemplo de la lección, no el neto de la persona**: la cifra dice qué tan lejos está la intuición de la gente del neto de un caso dado. Si `lecciones_con_prediccion` es mayor que 1, se fija `leccion_prediccion` para no mezclar preguntas distintas.
- Las propiedades vienen del teléfono y cualquiera puede escribir lo que quiera en sus propias filas. Cada valor se lee con `jsonb_typeof` dentro de un `case` antes de convertir (`::numeric`, `::boolean`), así que un tipo raro, un negativo o más aciertos que intentos se ignoran en vez de tumbar la consulta.

Corrida con datos FICTICIOS en Postgres 16 local, con el esquema `auth` mínimo y las cuatro migraciones:
- `supabase/consultas/pitch-modulo1-datos-de-prueba.sql`: 5 personas inventadas. Una tiene solo Módulo 0 y la lección de prueba; además hay un repaso y una segunda predicción, que no deben contar.
- Después, `pitch-modulo1-datos-raros.sql`: tipos raros (`"aciertos":"seis"`, `"repetida":"no"`, `segundos` negativo, más aciertos que intentos, `leccion` como lista, `predicho` como texto, `real` nulo o 0) y un `leccion_terminada` duplicado con `repetida: false`.

La salida es la misma antes y después de los datos raros:

```
modulo                    | desprendible
empezaron                 | 4
terminaron                | 3
pct_terminaron            | 75.0
lecciones_primera_vez     | 7
aciertos_por_leccion      | 5.9
pct_aciertos              | 83.7
minutos_mediana           | 3.5
minutos_promedio_hasta_1h | 4.0
lecciones_con_prediccion  | 1
predicciones              | 4
diferencia_pesos          | -262000
diferencia_pct            | -7.9
desfase_pesos             | 356000
desfase_pct               | 10.7
predijeron_menos          | 3
```

Coincide con lo calculado a mano en el encabezado del archivo de datos. Con `desde` = 2026-12-03 y Ana en `excluir`: empezaron 3, terminaron 2, 66,7 %, 5 lecciones, 83,3 % de aciertos, 3 predicciones con diferencia −212.000 (−6,4 %).

En la misma corrida, como `authenticated` (Ana):
- insertar un evento propio sin `user_id` funciona;
- insertarlo a nombre de otra persona lo rechaza RLS;
- la consulta solo la ve a ella (empezaron 1).

`anon` ve 0 filas.

Verificado: `pnpm typecheck` limpio, `pnpm test` 137 de 137 (4 nuevas en core para #10; las otras 2 vienen de #7), `pnpm eval` 7 de 7 y `expo lint` sin errores. En la web (Chromium 390 × 844, "Probar sin cuenta"), con un parche local de dos lecciones en `desprendible` que no se subió (el Módulo 1 no tiene lecciones en contenido), la consola mostró:

```
[evento de muestra] modulo0_saltado {"leccion":"m0-flujo"}
[evento de muestra] transicion_camino {"camino":"despues"}
[evento de muestra] prediccion_neto {"modulo":"desprendible","leccion":"parche-m1-a","predicho":2700000,"real":3312000}
[evento de muestra] leccion_terminada {"modulo":"desprendible","leccion":"parche-m1-a","aciertos":1,"intentos":2,"segundos":7,"repetida":false}
[evento de muestra] leccion_terminada {"modulo":"desprendible","leccion":"parche-m1-b","aciertos":1,"intentos":1,"segundos":3,"repetida":false}
[evento de muestra] modulo_terminado {"modulo":"desprendible"}
[evento de muestra] leccion_terminada {"modulo":"desprendible","leccion":"parche-m1-b","aciertos":1,"intentos":1,"segundos":3,"repetida":true}
```

Sin errores ni avisos en la consola; el cierre de lección (gotas, hoja, medalla) se vio igual que en #7. Después de la revisión se repitió el recorrido con dos clics seguidos en "Guardar mi predicción" (en el mismo tick): salió un solo `prediccion_neto` y los mismos 7 eventos.

No verificado:
- Los eventos en `events` de `makers-dev` (sin acceso a Supabase desde la sesión). La política de insert es la de la migración base, ya aplicada; esta tarea no agrega migraciones.
- `modulo_terminado` del Módulo 0 en la web (hace falta recorrer las 6 lecciones); la regla es la misma que se vio con el Módulo 1.
- La consulta en Supabase real y con los ids reales del Módulo 1, que aún no existen.
- Teléfono (iOS, Android).

Para #9: llamar `retoTerminado(modulo.id, { aciertos, de, ronda })` al terminar cada ronda; las gotas del reto van por la ruta que #9 cree en la API. Para #11 y #12: mandar los eventos con `registrarEvento` de `useLuca()`; ya están en el contrato.

## Módulo 1: gotas, racha y primera hoja (12 de diciembre de 2026, issue #7)

Rama `claude/m1-gamificacion-7`, cortada de `claude/m1-base`. Toca `packages/core`, `apps/api`, `supabase/migrations` (una nueva), `apps/mobile` (menos `assets`) y estos documentos. No toca `packages/contenido` ni `apps/mobile/assets`.

**Cuentas** (`packages/core/src/gamificacion.ts`, con `gamificacion.test.ts`). Todo determinista; la app y la API llaman las mismas funciones.
- `GOTAS`: `primerIntento` 10, `segundoIntento` 5, `leccion` 20, `reto` 50, `retoPerfecto` 20. Se ajustan solo ahí. `AGUA_INICIAL` = 0.
- `pasoSeCalifica(paso)`: opción múltiple, ordenar, clasificar, emparejar, tocar zona y estimar (menos el de predicción). No dan gotas: idea, regla, acción, repartir, simular, voltear y la apuesta de comparar.
- `gotasDelPaso(respuestas)`: el paso se resuelve en el intento `fallos + 1`, así que da 10 sin fallos, 5 con uno y 0 con más. En un paso de varias piezas (clasificar, emparejar, ubicar) cuentan los fallos de todas. Sin ningún acierto (un estimar lejos) da 0. Nunca resta.
- `gotasDeLeccion(leccion, respuestas)` → `{ pasos, leccion, total }`. Ignora respuestas a pasos que no existen o no se califican, así que el techo es 10 por paso calificado más 20 (`gotasMaximasDeLeccion`).
- `gotasDelReto({ aciertos, de })` → `{ reto: 50, perfecto: 20 si aciertos === de, total }`.
- `calcularRacha(dias, hoy)` → `{ actual, mejor, hoy }`. Varias lecciones el mismo día cuentan una vez; si hoy no hay pero ayer sí, la racha sigue viva; un día entero sin lección la deja en 0. Ignora días después de hoy.
- `INSIGNIAS`: `desprendible` → "Desprendible desbloqueado". Es también la lista explícita de módulos que dan su medalla al terminar las lecciones: `medallaAlTerminarLecciones(moduloId)`. Un módulo que no está ahí solo la da con su paso `accion`.

**Contrato** (`esquemas.ts`): `RespuestaDePaso { paso, bien, intento }`, `LeccionTerminada { respuestas }`, `Racha`, `Gamificacion { gotas, agua, racha }`, `GotasDeLeccion`, `ResultadoDeLeccion { ganadas, primeraVez, estado, progreso }` (el progreso ya con la lección: la app lo une al suyo), `RetoAprobado { aciertos, de }`, `GotasDeReto`, `ResultadoDeReto { ganadas, estado }`. Los tres del reto quedan sin ruta hasta #9. No se tocó `EventoDeUso`.

**Base** (`supabase/migrations/20261212000000_gamificacion.sql`, sin aplicar en `makers-dev`):
- `drop_movements` (id, user_id, kind `leccion` | `reto` | `reto_perfecto`, ref, amount > 0, detail jsonb, created_at) con `unique (user_id, kind, ref)`: la clave hace idempotente la suma. `ref` es la lección o el módulo.
- `activity_days` (user_id, day, created_at), llave (user_id, day): un día por persona.
- `wallets` (user_id, drops_balance, water_balance en 0, updated_at). El saldo de gotas lo sube el trigger `drop_movements_sumar` (función `sumar_gotas`, `security definer`, `search_path` vacío, sin `execute` para nadie) en la misma transacción del movimiento.
- RLS en las tres, con una sola política de lectura "solo el dueño". Insertar, cambiar y borrar está revocado para `anon` y `authenticated`: solo la API escribe (con la llave secreta). Si la app pudiera insertar, cualquiera se inventaría gotas.

**API** (`apps/api/src/app.ts`, pruebas en `app.test.ts`):

| Ruta | Qué hace |
|---|---|
| `GET /gotas` | `Gamificacion`: saldo de gotas y agua, y la racha calculada con los días guardados y la fecha de hoy en Colombia |
| `POST /lecciones/:id/terminar` | Cuerpo `LeccionTerminada`. Busca la lección en `@makers/contenido` (404 si no existe), calcula con `gotasDeLeccion`, guarda primero el día y la lección terminada y después suma el movimiento si no existía: si la suma falla, la lección no se pierde y reintentar es seguro. Devuelve `ResultadoDeLeccion` con el progreso; repetida o reintentada, `ganadas` en 0 y `primeraVez: false`. El día es el de Colombia en el servidor: una lección terminada a las 11:59 p. m. que llega después de medianoche cuenta para el día siguiente; la fecha del teléfono no se usa |

**Sin ruta del reto hasta #9** (ya existe: ver la sección de #9, que la crea con estas validaciones y califica en el servidor). `POST /retos/:id/aprobar` se quitó: confiaba en `aciertos` y `de` del teléfono. Quedan `gotasDelReto`, su prueba y el contrato. Cuando #9 la cree, el servidor debe validar que el módulo tiene reto en `@makers/contenido`, que `de` es el número de preguntas de ese reto, que la persona terminó todas las lecciones del módulo y que `aciertos` pasa el umbral (4 de 5); si no, 400 o 409 sin gotas.

`Dependencias.modulos()` da el contenido; en `index.ts` es un `import()` perezoso, para que una norma vencida tumbe solo estas rutas y no toda la API. `DELETE /yo` y `DELETE /cuenta` borran también `drop_movements`, `activity_days` y `wallets`. `leerDiasActivos` trae los 730 días más recientes (orden descendente): la racha actual siempre es exacta, la mejor racha puede quedarse corta para quien lleve más de dos años.

**App**:
- `components/respuesta.ts`: `Respuesta { bien, intento }` y `useResponder`. `PasoVista` recibe `alResponder` y cada paso calificado avisa cada respuesta (clasificar cada tarjeta, emparejar cada pareja completa, ubicar cada toque, Caza el error cada renglón nuevo, ordenar cada orden completo, estimar al revelar). La lección las guarda con su `paso`; el issue #10 puede sacar de ahí `aciertos` e `intentos`.
- `components/gotas.tsx`: `ContadorGotas` (la gota SVG y el saldo; al subir rebota y suelta "+N"), `ContadorRacha` (🌱 y los días), `GotasGanadas` (la gota cae y salpica con `gota-cae-1..3`, "+N 💧", de dónde salió y la racha) y `HojaNueva` (brota con `hoja-brote-1..4` y queda `hoja`, girando desde el nacimiento). Con "Reducir movimiento" se ve el cuadro final, sin "+N".
- **Inicio**: gotas y racha junto al avatar. **Lección**: el contador en la cabecera (en la bienvenida, junto a "Saltar"). Suma en vivo los pasos ya resueltos (el actual cuando deja seguir, así nunca baja) con `gotasDeLeccion`; el saldo de verdad llega de la API al terminar.
- **Cierre de lección**: "+N 💧" con el desglose y la racha; si ya había dado sus gotas, "Esta lección ya te dio sus gotas. Repasarla igual cuenta para tu racha." Al terminar un módulo del núcleo, la hoja ("Tu primera hoja" si es el primero) y, si la medalla es nueva, el nombre de `INSIGNIAS` ("Desprendible desbloqueado") o el de siempre.
- **Cierre mientras llega la respuesta**: "Contando tus gotas…" con un indicador. Si `POST /lecciones/:id/terminar` falla: "No pude sumar tus gotas de esta lección. Revisa tu conexión y vuelve a intentarlo: no se suman dos veces." con "Reintentar" (la suma es idempotente). El contador de la cabecera no baja sin explicación.
- **Medalla al terminar las lecciones**: solo los módulos de `INSIGNIAS` (hoy el Módulo 1); la pantalla del módulo lo dice. La medalla se pide después de que `terminarLeccion` responde, para que su progreso no pise el de la lección.
- `contexto.tsx`: `gamificacion`, `terminarLeccion(id, respuestas)` (async, devuelve el resultado o null) y `ganarMedalla` (async). El progreso que llega se une al que hay (nunca se reemplaza). Si `GET /gotas` falla, se entra en 0; si `POST /lecciones/:id/terminar` falla, la lección se guarda por `POST /progreso` como antes, sin gotas, y el cierre ofrece reintentar.
- `ContadorGotas` y `GotasGanadas` dicen "1 gota" y "1 día" en singular, también al lector de pantalla. En la bienvenida, la cabecera (tajadas, contador y "Saltar") cabe a 320 px.
- Demostración (`muestra.ts`): las mismas cuentas de core, en memoria, con la misma regla de una vez por lección.
- Arreglo en la web: la medalla del cierre entraba con un `Keyframe` y quedaba con `position: absolute`, encima de su título. En la web entra sin animación.

Verificado (primera entrega): `pnpm typecheck` limpio, `pnpm test` 131 de 131 (19 nuevas de core y 8 de la API), `pnpm eval` 7 de 7 y `expo lint` sin errores. La migración, en un Postgres 16 local con un esquema `auth` y `storage` mínimo y las cuatro migraciones en orden: saldo por trigger, idempotencia, `amount` negativo rechazado, aislamiento entre dos usuarios con `set role authenticated`, escritura denegada desde la app y `anon` sin filas. Recorrido en la web (Chromium a 390 × 844, "Probar sin cuenta"), claro, oscuro y oscuro con movimiento reducido: lección 1 del Módulo 0 con un fallo en clasificar (el contador sigue en 0 con "Uy, casi."; al terminar el paso, 5) y cierre con "+25 💧" y "Racha de 1 día"; Inicio con 25 y 1 día; las dos lecciones del Módulo 1 (+40 y +30), la primera hoja con la medalla "Desprendible desbloqueado"; repetir la lección 1 sin gotas; Inicio con 95. Consola sin errores. Capturas en `docs/arquitectura/capturas/issue-7/`. Como el Módulo 1 todavía no tiene lecciones en `packages/contenido`, el recorrido usó un parche local de dos lecciones que no se subió.

Verificado (ajustes de la revisión): `pnpm typecheck` limpio, `pnpm test` 133 de 133 (nuevas: el orden de escritura con la suma que falla y el reintento, la ruta del reto en 404 y `medallaAlTerminarLecciones`; se quitó la del reto), `pnpm eval` 7 de 7 y `expo lint` sin errores. En la web, el recorrido de arriba en claro (mismas cifras: 25, +40, +30, 95, consola sin errores) y el cierre con una fuente que falla una vez a propósito: "Contando tus gotas…", el error con "Reintentar" y, al reintentar, "+30 💧" con la racha. La cabecera de la bienvenida a 320 px. Captura nueva: `11-cierre-error-reintentar-claro.webp`.

Límites conocidos:
- Las lecciones terminadas antes de la migración no tienen movimiento: la próxima vez que se terminen dan sus gotas una vez.
- La ruta no exige `publicado`: el Módulo 1 sigue en `publicado: false` hasta #13 y sus lecciones dan gotas igual.
- Las respuestas por paso vienen del teléfono (ver `decisiones.md`); el techo es 10 por paso calificado más 20.

No verificado:
- La migración en `makers-dev` (sin acceso a Supabase desde la sesión) ni los avisos de seguridad de Supabase después de aplicarla. **Antes de desplegar la API nueva hay que aplicarla**: sin las tablas, `GET /gotas` falla (la app entra en 0) y `POST /lecciones/:id/terminar` falla (la app guarda la lección sin gotas).
- Las rutas contra Supabase real (`index.ts`): el `upsert` con `ignoreDuplicates` y `.select()` que dice si se insertó se probó solo con el doble en memoria.
- Simulador de iOS y Android, VoiceOver y TalkBack, letra grande del sistema en la cabecera de la lección (el contador le quita ancho a las tajadas).
- El Módulo 1 de verdad: cuando el currículo escriba sus lecciones, revisar que ninguna tenga paso `accion` (o la medalla dejará de llegar al terminar) y que el cierre con hoja y medalla quepa en una pantalla.

Para #9 (reto): crear la ruta con las validaciones de arriba y su llamada en la app; la propuesta es que la medalla del módulo llegue al aprobar el reto (ver `decisiones.md`). Para #10 (eventos): las respuestas por paso ya están en la pantalla de lección (`respuestas`); faltan los segundos.

## Módulo 1: arte (11 de diciembre de 2026, issue #4)

Solo toca `apps/mobile/assets`, `docs/marca` y `DESIGN.md`.

- **5 escenas** en `apps/mobile/assets/escenas`, una por lección: `m1-cuanto-llega`, `m1-a-donde-van`, `m1-excepciones`, `m1-linea-por-linea`, `m1-tu-neto`. Son **provisionales**: salen de `docs/marca/direccion-1.0/fuente/modulo1.py componer`, que arma poses y objetos ya aprobados con las gotas y un gráfico del escalón en vector (`componer_m1.cjs`). Los prompts para generarlas con Codex, como las del Módulo 0, están en `modulo1.py` y en `prompts.md`. `lib/assets.ts` todavía no las nombra en `ESCENAS`: la app (#5 o quien escriba el contenido) las agrega y el contenido las pone en `Leccion.escena`.
- **Gotas y primera hoja** en `apps/mobile/assets/grabado`, SVG con variante `-oscuro`: `gota`, `gota-cae-1` a `-3` (revelación de la lección 1), `hoja-brote-1` a `-4` (brote con el nacimiento fijo en (32, 60) del viewBox 64×64) y `hoja`. Salen de `vectores_m1.py`. La animación la hace la app (#7).
- **Desprendible de Empresa Ejemplo S.A.S.**: componente `documento-zonas.tsx` de #5, no imagen. Datos y colores de las zonas A a D en la sección "Desprendible de ejemplo" de `DESIGN.md`; maqueta en `docs/marca/direccion-1.0/desprendible-ejemplo.webp`.
- **Hoja de contacto** en claro y oscuro: `docs/marca/direccion-1.0/modulo1-hoja.webp` (`modulo1.py hoja`), con las escenas, los vectores, la maqueta y tres maquetas de la lección (franja de 0,6 del ancho y el panel encima, como en `[leccion].tsx`).

No verificado: las escenas dentro de la app real (se revisaron en la maqueta de la hoja de contacto, no en el simulador), y el contraste de la tinta de las escenas en oscuro, que tiene el mismo límite que las del Módulo 0 (sin variante oscura).

## Módulo 1: neto con auxilio (11 de diciembre de 2026, issue #2)

Rama `claude/project-thread-qi9swd`, cortada de `v1`. Solo toca `packages/conocimiento`, `packages/core` y estos documentos.

- **Normas nuevas**: `auxilio_transporte` ($249.095) y `uvt` ($52.374), vigentes en 2026, verificadas por Juan José Gil el 11 de diciembre. Las de 2027 se cargan cuando salga el decreto: el 1 de enero la prueba de normas vigentes se pone en rojo a propósito.
- **`netoConAuxilio(salario, fecha)`** en `cuentas.ts` devuelve `{ salud, pension, solidaridad, auxilio, neto }`. El auxilio aplica hasta 2 SMMLV, tope incluido. La calculadora y el paso `simular` del issue #3 la usan; nadie hace cuentas a mano.
- **Aviso de retención**: `puedeTenerRetencion(salario, fecha)` y `umbralAvisoRetencion(fecha)` (137,5 UVT ≈ $7.201.425 en 2026). Es aproximado.
- **Sin tocar**: `netoDelMes` (sigue sin auxilio, la usan la herramienta de IA y el Módulo 0), prima, cesantías y `eventosDePlata`, que siguen en null hasta 2 SMMLV.

Verificado: `pnpm typecheck` limpio, `pnpm test` todo en verde (con la usura de diciembre del PR #17 fusionada), `pnpm eval` 7 de 7. Las cifras de referencia del documento del Módulo 1 están en `packages/core/src/neto.test.ts`.

## Módulo 1: ejercicios nuevos en core (11 de diciembre de 2026, issue #3)

Contrato para las pantallas (#5). Todo está en `packages/core/src/esquemas.ts`, con pruebas en `esquemas.test.ts` y `cuentas.test.ts`. La app compila pero **todavía no pinta los tipos nuevos**: igual que pasó con el Módulo 0, una lección que los use se queda trabada hasta #5.

- **`voltear`** `{ pregunta, tarjetas: { id, frente, reverso }[] }`: al menos una tarjeta, ids sin repetir, frente y reverso no vacíos.
- **`emparejar`** `{ pregunta, columnas: { titulo, elementos: Opcion[] }[], parejas: string[][] }`: 2 o 3 columnas. Cada fila de `parejas` es una respuesta correcta, con un id por columna en el orden de las columnas. Todas las columnas tienen tantos elementos como parejas y cada elemento sale en una sola pareja.
- **`tocar_zona`**: un `documento { titulo, zonas: { id, nombre, explicacion, renglones: { id, etiqueta, valor }[] }[] }` (al menos 2 zonas; ids de zonas y de renglones únicos). `explicacion` es lo que dice Luca al tocar la zona. Dos modos:
  - `modo: "ubicar"` con `preguntas: { id, pregunta, zona }[]` ("Toca dónde está…"). Cada `zona` existe.
  - `modo: "error"` con `pregunta` y `error: { zona, renglon, explicacion }` ("Caza el error"). La zona existe y el renglón está dentro de esa zona.
- **`simular` con `calculo: "neto"`**, `parametros: {}`. El deslizador va en pesos de bruto (el contenido pone $1.500.000 a $8.000.000, paso $50.000; zod pide min > 0). `simular(paso, valor, fecha?)` devuelve `{ base: bruto, resultado: neto, desglose: { salud, pension, solidaridad, auxilio, neto } }` con `netoConAuxilio` de #2. `curvaDeSimular(paso, fecha?)` da un punto por posición del deslizador (`{ valor, base, resultado, desglose? }`) para el gráfico; sirve también para los otros cálculos. `fecha` solo la usa "neto" (si falta, hoy en Colombia).
- **`clasificar`** acepta 2 o 3 cajas (`grupos` dejó de ser una tupla). Ids de grupos y de tarjetas sin repetir; cada caja recibe al menos una tarjeta.
- **`estimar.prediccion?: boolean`**: con `true` no se califica. La app guarda el valor que puso la persona y al revelar lo compara con `respuesta`.
- **`Leccion.costoAgua?: 0`**: la monetización por agua está apagada; si viene, zod solo acepta 0.

- **Deslizador de `simular`**: a lo sumo 201 posiciones (`(max - min) / paso <= 200`), porque la curva calcula una por posición. $1.500.000 a $8.000.000 de a $50.000 son 131.

Para #5 (resuelto en la sección de arriba salvo `Simular` y `contenido.test.ts`, que son de #6), lo que fallaba en `apps/mobile/src/components/pasos.tsx`:
- El `switch` de `PasoVista` no tiene `default` con `never`, así que tsc no avisa que faltan `voltear`, `emparejar` y `tocar_zona`.
- `Clasificar` crea solo dos refs de caja (`cajaA`, `cajaB`): con tres cajas la tercera queda sin ref y `measure` falla. El aviso "Prueba en la otra caja" tampoco sirve con tres.
- `Simular` siempre muestra el valor como años: con "neto" hay que mostrar pesos con `formatearCOP`.
- En `contenido.test.ts`, la prueba de simular trata el valor como años en todo cálculo; separarla por `calculo` cuando haya un "neto" en contenido.

Verificado: `pnpm typecheck` limpio (6 paquetes) y `pnpm test` con todo en verde salvo la norma de usura de siempre.

## Módulo 1: la app pinta los ejercicios nuevos (11 de diciembre de 2026, issue #5)

Rama `claude/project-thread-x4z6jr`, cortada de `v1`. Solo toca `apps/mobile` (menos `assets`) y este documento. No cambia `esquemas.ts`.

- **Archivos**: `components/pasos-modulo1.tsx` (voltear, emparejar, tocar zona y Caza el error), `components/documento-zonas.tsx` (el documento con zonas, dibujado con tokens y no como imagen) y `components/nota.tsx` (la nota de Luca, que salió de `pasos.tsx`). En `pasos.tsx` cambian `Estimar`, `Clasificar` y el `switch`, que ahora tiene `default` con `never`: un tipo nuevo en core sin pantalla no compila. `Simular` no se tocó (es de #6).
- **Tono al fallar**: todo empieza por "Uy, casi.", dice qué falló y cuál era la respuesta, y lo fallado vuelve al final de la ronda (la tarjeta al fondo del mazo en clasificar, el elemento al final en emparejar, la pregunta al final en "ubicar"). Nunca dice "incorrecto". El esquema no trae una explicación por tarjeta en clasificar ni por pareja en emparejar, así que la explicación es la respuesta correcta ("Va en Tu empresa", "Va así: Salud → EPS → Citas"). Si el contenido necesita un porqué, backend puede agregar un campo opcional `explicacion`.
- **voltear**: se sigue cuando todas las tarjetas se voltearon una vez. **emparejar**: un elemento de la primera columna a la vez; su pareja se elige con botones en cada columna siguiente (no hay arrastre). **tocar_zona "ubicar"**: las zonas se ven como "Zona A, B…" hasta que se encuentran, para no regalar la respuesta; al tocar, Luca lee la `explicacion` de la zona tocada. **"error"**: cada renglón es un botón; el cazado se imprime en maíz y Luca dice `error.explicacion`. Colores de zona: A `linea`, B `verde`, C `maiz`, D `tajada` (acordados con #4, que los usa en su maqueta).
- **clasificar con 3 cajas**: las cajas van una debajo de otra a todo el ancho (a lo ancho se cortaban las fichas). Cada tarjeta sigue con un botón por caja.
- **estimar con `prediccion: true`**: el botón dice "Guardar mi predicción" y al revelar pone la predicción junto a la respuesta, sin visto ni "le pegaste". El valor vive solo en el paso; si una lección posterior lo necesita, hay que subirlo al reproductor.
- **VoiceOver**: `accessibilityLiveRegion` solo funciona en Android, así que en iOS las notas, el fin de voltear y cada pregunta nueva de "ubicar" se anuncian con `AccessibilityInfo.announceForAccessibility`.
- **Arreglo en la web (también afectaba al Módulo 0)**: Reanimated deja con `position: absolute` la vista que entra con un `Keyframe`, así que en la web la tarjeta de clasificar dejaba de ocupar su lugar y tapaba las cajas. En la web la tarjeta y las fichas entran sin animación.
- **Escenas `m1-*`** agregadas a `ESCENAS` en `lib/assets.ts` (las dibuja #4, PR 18). Mientras no estén, se ve el marco grabado vacío.
- **Lección de prueba**: suma seis pasos (predicción, 3 cajas, voltear, emparejar de 3 columnas, ubicar y Caza el error) sobre un desprendible ficticio de Empresa Ejemplo S.A.S. con las cifras de `netoConAuxilio`, nada a mano.

Verificado: `pnpm typecheck` limpio, `pnpm test` todo en verde, `pnpm eval` 7 de 7 y `expo lint` sin errores. Recorrido completo en la web (Chromium a 390 × 844, "Probar sin cuenta", lección de prueba) en claro y en oscuro, con un fallo a propósito en cada ejercicio y un arrastre real a una caja. Capturas en `docs/arquitectura/capturas/modulo1/` (`apps/mobile/capturas` está en `.gitignore`).

No verificado:
- El simulador de iOS y Android: esta sesión no tiene simulador. Falta recorrer los seis pasos en Expo Go, sobre todo el arrastre a 3 cajas apiladas y el volteo.
- VoiceOver y TalkBack reales.
- Letra grande del sistema en los pasos nuevos.

### Fusión con la UX del Módulo 0 (12 de diciembre, rama `claude/m1-base`)

#20 se cortó de `v1` antes de #21 (UX del Módulo 0). Al fusionarlos se dejó todo lo de #21 y se sumó lo de #20:
- **`Nota`** vive solo en `components/nota.tsx`, con lo de #21 (baja la pantalla con `useAlFinal`, cifras en negrilla con `conCifras`, verde si acierta, Luca de 60) y lo de #20 (`textoCasi`, anuncio a VoiceOver en iOS). `conCifras` se mudó ahí también; `pasos.tsx` lo reexporta. Nota nueva `neutra`: Luca "explica", sin verde ni gesto.
- **`clasificar`**: la base es la de #21 (se toca la caja o se arrastra, la tarjeta vuela, puntos, aviso arriba de la tarjeta, montos y stickers). De #20: 2 o 3 cajas (tres van apiladas y siguen siendo botones, así que tocar la caja es la alternativa a arrastrar), lo fallado va al fondo del mazo con "Uy, casi." en el aviso, la tarjeta bloqueada mientras tiembla y sin `Keyframe` en la web (también el aviso y las fichas). Los botones por caja dentro de la tarjeta de #20 ya no existen: los reemplazan las cajas tocables de #21. Los nombres a mitad de frase pasan a minúscula solo en la primera letra, para no dañar siglas como "ARL".
- **`estimar`**: el `veredicto` de #21 (dentro del 10 % cuenta como acierto) y, con `prediccion: true`, nada se califica: "Tu predicción" en la etiqueta, el botón "Guardar mi predicción", la tarjeta con la predicción junto a la respuesta y una nota neutra ("Predijiste…").

Después se fusionó también #19 (calculadora de neto): la lección de prueba trae los pasos de los dos PR.

Verificado el 12 de diciembre, con #18, #20 y #19 fusionados: `pnpm typecheck` limpio, `pnpm test` 104 de 104, `pnpm eval` 7 de 7 y `expo lint` sin errores. En la web (Chromium a 390 × 844, claro, "Probar sin cuenta", lección de prueba): clasificar de 2 cajas (un fallo con "Uy, casi." y la tarjeta al fondo del mazo, un arrastre real, toques en las cajas, stickers en la caja), estimar normal y con predicción, la calculadora de neto (deslizador cruzando el tope y "Tu neto"), clasificar de 3 cajas apiladas tocando las cajas, voltear, emparejar, ubicar y Caza el error, cada uno con un fallo; consola sin errores. Capturas fuera del repo.

`Nota` baja la pantalla al final (`useAlFinal`); en `tocar_zona`, donde la nota va arriba del documento, se pinta con `bajar={false}` para que no quede fuera de la vista. No verificado: oscuro, simulador y lectores de pantalla después de la fusión.

## Módulo 1: calculadora de neto (11 de diciembre de 2026, issue #6)

Rama `claude/project-thread-57f5e2`, cortada de `v1`. Toca `apps/mobile` (componente nuevo y una línea de `pasos.tsx`) y, por el modo "Tu neto", un campo opcional en `esquemas.ts` y dos funciones en `cuentas.ts`.

- **`components/calculadora-neto.tsx`**: lo pinta todo paso `simular` con `calculo: "neto"`. `Simular` de `pasos.tsx` solo decide a cuál ir (`CalculadoraNeto` o `SimularAños`, el de años de siempre). Muestra bruto, salud, pensión, solidaridad (si hay), auxilio y neto con cifras que ruedan, y un gráfico SVG del neto según el bruto con la línea punteada del tope, el escalón resaltado (tramo grueso, punto hueco y "−$249.095") y el punto de la persona con resorte. Ninguna cifra se calcula en la app: `simular`, `curvaDeSimular` y `netoConAuxilio` de core.
- **Mensaje de Luca al cruzar el tope**: aparece cuando el bruto pasa de `topeAuxilioDeTransporte` ($3.501.810). Las cifras salen de core: los dos valores redondos de a $10.000 a cada lado del tope ($3.500.000 → $3.469.095 y $3.510.000 → $3.229.200). Al cruzar hay háptica firme y se anuncia al lector de pantalla.
- **Retención**: tarjeta informativa (sin rol de alerta) desde `puedeTenerRetencion` ($7.201.425), con el texto "Cerca de $7.200.000".
- **Modo "Tu neto"**: `entrada: "campo"` en el paso (nuevo, opcional; por defecto `"deslizador"`). Campo numérico que empieza en `variable.inicial` ($4.000.000 en la lección 5). Solo calcula desde `variable.min` y por debajo de `limiteDelNeto` (16 SMMLV, donde core lanza); mientras se escribe o fuera de eso no pinta cifras, y explica por qué. Si el salario queda fuera del rango del gráfico, el punto se esconde y lo dice. Con el ejemplo ya calculado, el paso deja seguir.
- **Core**: `topeAuxilioDeTransporte(fecha)` (2 SMMLV, ahora lo usa `tieneAuxilioDeTransporte`) y `limiteDelNeto(fecha)` (16 SMMLV), con prueba. No hay normas nuevas.
- **Sin normas del año** (desde el 1 de enero de 2027 hasta cargar las de 2027): la calculadora muestra "Todavía no tengo las cifras de este año" y deja seguir, en vez de tumbar la lección.
- La lección de prueba de desarrollo trae los dos modos, justo después del `simular` de años.

Para el contenido de las lecciones 3 y 5 (issues del Módulo 1): el paso es `{ tipo: "simular", calculo: "neto", parametros: {}, variable: { min: 1_500_000, max: 8_000_000, paso: 50_000, inicial }, etiquetas, entrada? }`. En `contenido.test.ts` la prueba de simular todavía trata el valor como años: separarla por `calculo` cuando entre el primer "neto".

Verificado: `pnpm typecheck` limpio, `pnpm test` 104 de 104, `pnpm eval` y `expo lint` sin errores. Recorrido en la web (Chromium, 402 px de ancho, "Probar sin cuenta"), claro y oscuro: $3.000.000, $3.500.000 ($3.469.095), cruce a $3.550.000 con el mensaje, $8.000.000 con solidaridad y retención, "Tu neto" con $4.000.000, $3.510.000 ($3.229.200), "35" a medio escribir y $30.000.000. Capturas en `docs/arquitectura/capturas/issue-6`. Para entrar a la lección de prueba se puentearon a mano, sin subirlos, la bienvenida y el orden de los pasos.

No verificado:
- Simulador de iOS y Android: no había simulador en la sesión. Falta ver el deslizador con el dedo, la háptica y el teclado numérico.
- VoiceOver y TalkBack (el anuncio al cruzar el tope).
- El escalón se ve pequeño: la caída ($249.095) es cerca del 4 % del alto del gráfico. Por eso va resaltado y con la cifra; si en el demo se quiere más drama, se puede acortar el rango del deslizador.
- El segundo quiebre, en 4 SMMLV ($7.003.620, entra la solidaridad), se ve como una rampa corta y no se explica.

## Módulo 0: backend (9 de diciembre de 2026)

Rama `claude/m0-backend-0abc06`, cortada de `v1`. Contrato para la sesión de app:

- **`Modulo.orden`** acepta 0. `modulosPara` y `MODULOS` devuelven 13; el primero es `loBasico(hoy)` (`id: "lo-basico"`, `capacidad: "G"`, portada y medalla `00-lo-basico`, `publicado: false` hasta que Juan David revise el texto).
- **`Leccion.escena?: string`**, nombre del asset. Las 6 lecciones (ids definitivos, ya se guardan en `lesson_progress`): `m0-flujo`, `m0-necesidad-gusto`, `m0-crece`, `m0-cobra`, `m0-precios`, `m0-tus-numeros`, con escena `escenas/<id>`.
- **Paso `clasificar`**: `{ pregunta, grupos: [Opcion, Opcion], tarjetas: { id, texto, grupo }[] }`. `grupo` es el id de la caja correcta; zod exige que cada tarjeta vaya a uno de los dos grupos y que cada grupo reciba al menos una.
- **Paso `simular`**: `{ pregunta, calculo: "ahorro_compuesto" | "poder_de_compra", parametros, variable: { etiqueta, min, max, paso, inicial }, etiquetas: { base, resultado } }`. El deslizador va en años (enteros). La app no calcula: `simular(paso, años)` de `@makers/core` devuelve `{ base, resultado }` en pesos, y pinta las dos cifras con `etiquetas.base` y `etiquetas.resultado`.
- **`estimar`** del Módulo 0: las respuestas de interés compuesto e inflación ($19.986.386, $22.973) no caen sobre la grilla del deslizador, así que nadie "le pega exacto"; el texto de la app ("es $X más de lo que pensabas") ya lo cubre.
- **`comparar`** de los domicilios usa `cuotaMensual` como gasto del mes: la app hoy dice "Cuota de $300.000", que ahí suena raro.
- **La lección 6** empieza con tres `opcion_multiple` (situación y regla que aplica), porque un paso solo tiene una respuesta correcta. Termina con la única `accion` del módulo ("Ya sé dónde está"), que da la medalla `lo-basico`.
- **Crecimiento de Luca**: la propuesta dice que el Módulo 0 no cuenta. `etapaDeCrecimiento` (`contexto.tsx`) recibe cuántos módulos van terminados: quien la llama debe dejar fuera `lo-basico`.
- **Bienvenida**: columna `profiles.onboarded_at` (migración `20261209000000_bienvenida.sql`). `GET /bienvenida` y `POST /bienvenida` devuelven `Bienvenida = { terminadaEn: string ISO | null }`. El POST marca solo la primera vez y es idempotente. `DELETE /yo` la vuelve a null, para que quien borra todo empiece por la bienvenida. El backfill marca como terminada la de quien ya tiene salario. Desde la app, el dueño puede leer su fila y actualizar solo esa columna (RLS más permiso por columna), pero el camino previsto es la API.
- **Eventos**: la app los inserta directo en `events` (`registrarEvento`); la tabla acepta cualquier `name`. El contrato está en core como `EventoDeUso`: `modulo0_terminado` `{}`, `modulo0_saltado` `{ leccion }` (id de la lección donde tocó "Saltar") y `transicion_camino` `{ camino: "subir" | "contar" | "despues" }`.
- **`apps/mobile` no se tocó**: compila con los tipos nuevos porque el `switch` de `pasos.tsx` no pinta nada para `clasificar` ni `simular`, pero esos pasos tampoco llaman `alListo`. Hasta que la app los pinte, una lección del Módulo 0 se queda trabada en ellos.

Cuentas nuevas en core, con prueba: `ahorroMensual(aporte, tasaEA, meses)` (aporte al final del mes, capitalización mensual con `tasaMensual`), `valorFuturo(monto, tasaAnual, años)` (precio con inflación o plata que rinde), `poderDeCompra(monto, inflacion, años)` y `simular`. Los supuestos del contenido (10 %, 28 %, 5 %, los gastos de Valentina) son constantes con nombre en `00-lo-basico.ts`, y el texto dice que son de ejemplo.

Verificado: `pnpm typecheck` limpio (los 6 paquetes), `pnpm test` con 76 de 77 (la falla es la norma de usura vencida, que no se toca sin verificación humana), `pnpm eval` 7 de 7 y `expo lint` sin errores. **Migración aplicada en `makers-dev` el 9 de diciembre**, después de que Juan David aprobara reactivar el proyecto, que estaba en pausa. Se comprobó con SQL: la columna existe (`timestamptz`) y el backfill marcó 1 de los 2 perfiles, el único con salario. `authenticated` solo tiene `UPDATE(onboarded_at)` y las políticas de `profiles` son "leer mi perfil" y "marcar mi bienvenida". Los avisos de seguridad no reportan nada de la migración. Queda uno de Auth: la protección contra contraseñas filtradas está apagada (se activa en Authentication de Supabase). **Falta desplegar la API**, porque la publicada todavía no tiene `/bienvenida`.

## Módulo 0: app (10 de diciembre de 2026)

Rama `claude/m0-app-a4a6ef`, cortada de `v1` en `f2a039f` (incluye el backend). Solo toca `apps/mobile` menos `assets`.

- **Pasos nuevos** (`components/pasos.tsx`). `clasificar`: una pila de tarjetas que se arrastran a una de dos cajas (RNGH 3 + Reanimated). Si cae en la caja equivocada, la tarjeta tiembla y vuelve. Cada tarjeta trae dos botones con el nombre de cada caja, para quien no arrastra (VoiceOver o motricidad). Un segundo toque mientras la tarjeta sale no la cuenta dos veces. `simular`: un deslizador en años y dos barras con las cifras de `simular()` de core; la app no calcula. Los dos están en `leccionDePrueba` (Aprender, interruptor de desarrollo, "ver los diez tipos de paso").
- **Escena de fondo** en la lección (`Pantalla` con `fondo`; nombres en `lib/assets.ts`). El texto siempre va sobre un panel de papel. Mientras no existan las 6 escenas, la portada ni la medalla `00-lo-basico`, se ve el marco grabado vacío de `MarcoGrabado`.
- **Primer uso**: login → autorización → `hola` → las 6 lecciones → `transicion` → `preguntas` → `listo`. `conocerte.tsx` se borró. "Saltar" queda visible en toda lección de la bienvenida y registra `modulo0_saltado { leccion }`. Terminar la lección 6 registra `modulo0_terminado` y lleva a la transición. Ahí hay tres caminos que registran `transicion_camino { camino }`: subir (hoja de subir → leyendo → confirmar), contar (`confirmar?contar=1`, el formulario de cuatro datos) y después. Los tres siguen a preguntas → listo. `listo` hace `POST /bienvenida`.
- **Quién ve la bienvenida**: `_layout.tsx` decide con `GET /bienvenida` (`terminadaEn`). Mientras sea null, la persona solo puede estar en la bienvenida. Si sale a mitad del Módulo 0, vuelve a la primera lección sin terminar (según `lesson_progress`).
- **Inicio**: a quien eligió "después" (no tiene salario) le aparece una vez la tarjeta "Cuando quieras, tus números", con subir, contar o "Ahora no". "Ahora no" la esconde y registra `inicio_numeros_descartado {}`. **Ese evento no está en `EventoDeUso` de core**: backend debe agregarlo al contrato o decidir quitarlo.
- **Aprender**: "Lo básico" va primero, sin "Módulo X de 12". El conteo de 12 y el crecimiento de Luca dejan fuera `lo-basico`. Con `publicado: false`, el módulo sale bloqueado como los demás no publicados; el interruptor de desarrollo lo abre.

Antes de que este build o una actualización OTA llegue a personas reales, **la API con `/bienvenida` tiene que estar desplegada**. La migración ya está en `makers-dev`. Si `GET /bienvenida` da 404, la carga inicial falla y la persona se queda en la pantalla de error, porque no hay un camino alterno. Si falla el POST, la persona entra igual y la próxima vez repite la bienvenida.

Verificado el 10 de diciembre: `pnpm typecheck` limpio, `pnpm test` 76 de 77 (la norma de usura de siempre), `pnpm eval` 7 de 7 y `expo lint` sin errores. En el simulador de iOS (iPhone 17 Pro, Expo Go, "Probar sin cuenta"), en claro y en oscuro: autorización, hola, lecciones con escena, clasificar arrastrando y con los botones, simular, salir a mitad del módulo y volver, Saltar, los tres caminos hasta preguntas y listo, la tarjeta de Inicio con "Ahora no", el orden de Aprender y la pantalla del módulo. Capturas en la carpeta de notas de la sesión (`m0-app-capturas`).

No verificado:
- `/bienvenida` y la tabla `events` reales: la API nueva no estaba desplegada, así que todo se probó contra la fuente de muestra, que solo escribe los eventos en la consola.
- Volver a mitad del módulo con datos guardados: en modo de prueba el estado se pierde al cerrar la app.
- VoiceOver en un teléfono.
- Las ilustraciones reales.
- La web.

Límites conocidos:
- Al volver a una lección se empieza en su primer paso, porque el avance dentro de la lección no se guarda.
- En Expo Go, el botón flotante del menú de desarrollo tapa la mitad de "Saltar". En un build no aparece.

## Módulo 0: UX de las lecciones (11 de diciembre de 2026)

En `v1`, sin commit. Toca `apps/mobile` (pasos, pantalla, lección), `packages/core/src/esquemas.ts` y `packages/contenido` (módulo 0 y su prueba).

- **Contrato**: la tarjeta de `clasificar` tiene `monto?` opcional. Si alguna lo trae, cada caja muestra la suma de lo que tiene. Lo usa la lección 1 (gastos de Valentina).
- **Escena**: grande en `idea` y `regla`, y se encoge (0,42 de su tamaño) en los ejercicios para que quepan en una pantalla. En `regla` sale una sola vez Luca (la escena), con un sello que se estampa.
- **Pasos**: las cifras de plata y los porcentajes van en negrilla en las burbujas (`conCifras`, sin partir "10 %"). Cada paso nuevo empieza arriba y la pantalla baja sola hasta la respuesta de Luca (`useAlFinal`).
  - `clasificar`: se toca la caja o se arrastra la tarjeta; la tarjeta vuela a su caja, con puntos de avance y el aviso arriba de la tarjeta. Las cajas son botones con etiqueta para VoiceOver (reemplazan los botones de la tarjeta).
  - `estimar`: el deslizador arranca en la mitad; la respuesta muestra una pista con "Tú" y "Real" y dice por cuánto te pasaste o te faltó.
  - `comparar`: primero apuestas cuál sale más caro (solo se ven cuota y plazo); al tocar se revelan las barras una tras otra, el total, lo que cuesta de más y "Tu apuesta".
  - `simular`: gráfica de columnas año a año (lo que puso y lo que ganó o perdió), que se toca o se recorre con el dedo; el deslizador sigue para accesibilidad.
- **Final de lección**: "Lección N de 6, lista" y, si no hay medalla nueva, el camino de las 6 lecciones con la medalla del módulo al final.
- **Contenido**: las preguntas de `simular` ya no dicen el resultado (la prueba ahora exige que no lo digan); `AÑOS_QUIETA` es 5 y es el punto de partida de la lección 5.

Verificado el 11 de diciembre: typecheck limpio en los 6 paquetes, `vitest` 77 de 78 (la norma de usura), evals 7 de 7 y `expo lint` sin errores en los tres archivos. En el simulador (iPhone 17 Pro, Expo Go, claro): lección 1 completa, estimar y simular de la lección 3, opción múltiple y comparar de la lección 4, y el final de lección; simular también en oscuro. Capturas en `docs/entregas/modulo-0/capturas/v2` (sin seguimiento en git).

No verificado: simular de la lección 5 (mismo componente), movimiento reducido, VoiceOver en un teléfono y la web.

### Stickers y fuente de acento (11 de diciembre)

- **Stickers**: 9 en `apps/mobile/assets/stickers/<id>.webp` (256 px), uno por tarjeta de `clasificar` de las lecciones 1 y 2. Se generaron con `modulo0.py` (Codex, 9 generaciones, todas al primer intento) con `objetos/tarro` y `objetos/sobre-prima` como referencia de trazo. `sticker(id)` en `lib/assets.ts` los busca por id; una tarjeta sin archivo va sin dibujo. Van en la tarjeta (52 pt) y pegados en la caja al acertar (34 pt, un poco torcidos). En oscuro van sobre el sello de papel claro que usa Luca pequeño.
- **Fraunces** (`@expo-google-fonts/fraunces`, 700 y 600 itálica) solo en el sello de la regla, "Lección N de 6, lista", "Ganaste la medalla…" y "Tu apuesta". `Fuente.acento` y `acento` en `constants/tema.ts`. Anotado en `DESIGN.md` y `decisiones.md`.
- **Contenido**: el segundo camino del comparar de la lección 2 se llama "Uno a la semana, y el resto para un viaje"; antes decía la cifra del viaje y chocaba con el total de $1.200.000 que muestra la barra.

Verificado: typecheck, `vitest` 77 de 78 (la usura), evals 7 de 7 y lint. En el simulador: las clasificaciones completas de las lecciones 1 y 2, la regla, el final de la lección y el comparar de la lección 2 en claro; los stickers en oscuro. Falta ver el comparar de la lección 2 con el título nuevo y "Ganaste la medalla" (sale solo al cumplir la acción de la lección 6).

## Luca 1.0: en qué paso va

Plan de siete pasos. La rama `v1` ya tiene la base técnica, el prototipo y el currículo.

| Paso | Qué | Estado |
|---|---|---|
| 0 | Rama `v1`, contratos en `packages/core/src/esquemas.ts` | Hecho |
| 1 | Dirección visual y personaje | Hecho: Semilla · Grabado, ver `DESIGN.md` |
| 2 | Biblioteca de assets en `apps/mobile/assets` | Hecho: 12 poses, 5 etapas de crecimiento, 12 portadas, 12 medallas, 7 objetos, 4 escenas, 20 íconos SVG, ícono y arranque |
| 3 | App con datos de muestra | Dos tandas hechas en `claude/app-v1-020a11`: bienvenida, inicio, Aprender con lecciones, prima, documentos, decisión y Sobre mí. Falta conectar la API (paso 5) |
| 4 | Backend: cuentas, tablas, agentes y rutas | Hecho y fusionado en `v1`. Migración `20261115000000_luca.sql` aplicada en `makers-dev` el 15 de noviembre: avisos de seguridad en cero y prueba de aislamiento entre dos usuarios (revertida) |
| 5 | Conectar app y API | Hecho en `claude/app-v1-020a11`: fuente real contra la API, subida al bucket, modo demostración y web lista para Vercel (sin desplegar) |
| 6 | Contenido de los 12 módulos | 1 de 12 (prima y cesantías). Los otros 11 los escriben Ariel y Juan José |
| 7 | Pulido y verificación | Hecho el 20 de noviembre en `v1`, salvo Android y VoiceOver real |

## Qué funciona y cómo se comprobó

| Pieza | Estado | Cómo se comprobó |
|---|---|---|
| Monorepo, tipos | Listo | `pnpm typecheck` limpio en los cinco paquetes |
| `packages/core`, `conocimiento`, `ai` | Listo | `pnpm test`: 47 pruebas en todo el repo. Las cuentas cuadran con el prototipo (neto 3.312.000, prima y cesantías 900.000, intereses 27.000) |
| API | Rutas de Luca 1.0 probadas contra `makers-dev` | Pruebas de cada ruta con dobles en memoria, y el 15 de noviembre un recorrido por HTTP con `index.ts` real y el proveedor simulado: perfil, eventos, subir y leer un PDF, explicarlo, progreso, decisión completa, aislamiento entre dos usuarios y `DELETE /yo`. Todo pasó sin cambios de código; los usuarios de prueba se borraron |
| Evals | Arnés listo | `pnpm eval`: 7 casos contra el proveedor simulado, uno o más por agente |
| App | Primera tanda de Luca 1.0 con datos de muestra | Recorrida en el simulador de iOS (iPhone 17 Pro, Expo Go) de login a inicio, en claro y oscuro y con letra grande; login también en web a 375 px. Capturas en `apps/mobile/capturas/`. Nunca con una sesión real ni en un celular físico |
| Base de datos | Aplicada en `makers-dev` | Migración aplicada, avisos de seguridad de Supabase en cero, y prueba con dos usuarios: ninguno lee ni escribe filas del otro, y la app no puede insertar en `ai_runs` |
| Login | Pantalla lista con Google, Apple y correo, **sin probar un ingreso real** | La pantalla se vio en web. El correo está activo en Supabase; Google y Apple responden "provider is not enabled" porque faltan sus credenciales |

## App de Luca 1.0 (primera tanda)

**Cimientos** (`apps/mobile/src`): tokens de `DESIGN.md` en `constants/tema.ts` (color claro y oscuro, tipo, forma, movimiento); Bricolage Grotesque con `@expo-google-fonts/bricolage-grotesque` y cifras tabulares; `lib/assets.ts` indexa la biblioteca por los nombres de `DESIGN.md` con `require.context`, así una imagen nueva entra sin tocar pantallas (mientras falta, pinta la pieza de `grabado/` que le toca); `lib/datos/` tiene la interfaz `FuenteDeDatos` y la de muestra (Valentina), con toda cifra calculada por `packages/core`. Para conectar la API (paso 5) se cambia la fuente en `lib/datos/contexto.tsx`.

**Componentes:** botón impreso (principal, secundario, tinta, texto), chip, tarjeta, burbuja de Luca que habla palabra por palabra, renglón de documento, fila editable en línea, "Lo que viene", tajadas de progreso, hoja inferior con arrastre, campo, wordmark (SVG de diseño), cifra que rueda, celebración con confeti de grabado, grano de papel, barra de pestañas con ficha deslizante. Reanimated respeta "Reducir movimiento"; háptica en avanzar, elegir y celebrar.

**Pantallas:** login (misma lógica de Supabase), autorización, conocerte, leyendo, confirmar con edición, tres preguntas, listo, inicio y pestañas Aprender, Documentos y Sobre mí con pantallas mínimas honestas. Se quitó la prueba interna de IA del flujo.

**Modo de muestra:** solo en desarrollo, mantener presionado el nombre `luca` en el login entra sin cuenta con los datos de muestra. No existe en un build de producción (`__DEV__`).

**Navegación:** `_layout.tsx` calcula la primera pantalla de cada estado (sin sesión, sin autorización, conociéndote, adentro) y reemplaza la pila al cambiar. `Stack.Protected` de Expo Router 58 lanzaba `ROUTE_NAMES_CHANGED` sin manejar al proteger un grupo con Stack propio o pantallas sueltas; revisar al subir de versión.

**Contraste medido** (script WCAG sobre los tokens, también con el píxel más oscuro del grano): todo texto pasa 4,5:1 en ambos modos; el peor es `sobreVerde` sobre verde en claro, 5,17:1 (4,60:1 bajo el grano). El nombre en el login mide 13,56:1 en claro y 15,26:1 en oscuro.

**Falta:** segunda tanda; selector de archivos real y subida al bucket; inicio no se vio a 375 px (solo el login); no se probó con VoiceOver; ícono de app sigue siendo el de Expo.

## App de Luca 1.0 (segunda tanda)

**Ajustes de la primera:** en oscuro, Luca de 160 pt o menos se apoya en un sello redondo de papel claro con borde maíz (el halo no alcanzaba para brazos y piernas); login reequilibrado, sin hueco abajo; el contenido termina con aire sobre el botón fijo; botones de Google (blanco en claro, #131314 en oscuro) y Apple (negro en claro, blanco en oscuro) con su logo; poses nuevas donde dicen algo (`lee`, `piensa`, `atento`, `sorprendido`, `pulgar`, `muestra`, `espera`).

**Pantallas nuevas:** Aprender con los 12 módulos como camino (portada, medalla, candado si `publicado: false`, Luca creciendo con `crecimiento/`), ficha de módulo, reproductor de lección que pinta los ocho tipos de `Paso` con respuesta inmediata, háptica, celebración y medalla al cumplir la acción; lección de la prima (apuesta, cuenta, orden, reparto, plan) con los números de la persona; Documentos (lista, subir otro, documento explicado con renglones que se abren); decisión (chat, dos papeles, lectura, adivinar, comparador con plazos que recalculan con `costoTarjeta`, `costoPagoMinimo` y `costoPrestamo`, elegir y justificar, cierre); Sobre mí editable y "borrar todo" con confirmación.

**Contenido:** el único punto de carga es `fuente.modulos()`, que hoy llama a `modulosPara(perfil, hoy)` de `@makers/contenido`. Todos los módulos vienen con `publicado: false`; **en desarrollo hay un interruptor en Aprender ("abrir los módulos sin publicar") que viene encendido** y deja recorrer el módulo 2. No existe en producción. También en desarrollo, "ver los ocho tipos de paso" abre una lección de prueba con todos los tipos, porque el contenido real aún no usa `comparar`.

**Verificado en el simulador de iOS (iPhone 17 Pro):** recorrido completo en oscuro (login a decisión, lecciones, medalla, borrar todo) y las pantallas principales en claro; 51 capturas en `apps/mobile/capturas/tanda-2/`. Contraste: los colores nuevos salen de los mismos tokens ya medidos (peor texto 5,17:1).

**No verificado:** VoiceOver; Android; pantallas de 375 pt; letra grande en las pantallas nuevas; un botón dentro de una hoja con el campo enfocado a veces pide dos toques en el simulador.

## App de Luca 1.0: fase 4 (datos reales y web)

**Fuente de datos.** `lib/datos/api.ts` implementa `FuenteDeDatos` con el cliente tipado `hc<AppType>`: perfil, eventos, progreso, decisiones (crear, conversar con NDJSON, cerrar), `DELETE /yo` y documentos. Subir un documento: selector (`expo-document-picker`) o cámara (`expo-image-picker`), archivo al bucket privado `documentos` en `<user_id>/...`, fila en `documents`, `POST /documentos/:id/leer`, y `/explicar` al abrirlo. La lista de documentos sale de `documents` y `GET /documentos/:id`. El contenido de Aprender sigue saliendo de `@makers/contenido` en la app. `lib/datos/contexto.tsx` elige la fuente por sesión y se monta de cero al cambiar de persona o de modo.

**Modo demostración.** `EXPO_PUBLIC_MODO_DEMO=si` muestra "Probar sin cuenta" en el login (en desarrollo siempre está): sesión local con los datos ficticios de Valentina, sin tocar Supabase ni la API, y empieza de cero cada vez. Con cuenta real no hay datos ficticios: una cuenta nueva empieza vacía y pasa por conocerte; quien ya tiene salario guardado entra directo al inicio.

**Errores.** `lib/datos/errores.ts` traduce cada falla a `sin-conexion`, `tope` (429, mensaje propio), `sesion`, `archivo` o `servidor`, con texto llano. `components/problema.tsx` los muestra con `escenas/sin-conexion` o Luca atento, y "Intentar de nuevo". Carga inicial, lectura, explicación, subida, decisión, cierre y borrar todo tienen su estado de error.

**Confirmar lo leído** muestra los renglones tal como los leyó la API, con aviso cuando la confianza es media o baja, y se corrigen en el mismo lugar. Empresa, día de pago y fecha de ingreso se piden aparte (el desprendible real no los trae en renglones) porque sin ellos no hay fechas. En la decisión, si la lectura no trae saldo o tasas, la persona los escribe.

**Navegación.** `_layout.tsx` es una guarda: cada estado tiene sus rutas y, si la actual no es del estado, reemplaza la pila. Usa `setTimeout` y espera a `useRootNavigationState().key`, porque en web con la pestaña en segundo plano `requestAnimationFrame` no corre y el router procesaba la URL inicial después del primer reemplazo.

**Web.** `app.json` con `web.output: "single"` (SPA) y `apps/mobile/vercel.json` con install desde la raíz, `expo export -p web`, salida `dist` y reescritura de todas las rutas a `/`. En pantallas de 640 px o más, la app es una columna de teléfono centrada sobre el papel de la marca. `npx expo export -p web` sale sin errores (7 MB) y el paquete no lleva secretos.

**Recorrido con datos reales** (API local con `AI_PROVIDER=mock`, Supabase `makers-dev`, usuario `.test` creado y borrado al final, web a 375 px y a 1440 px): autorización, subida del PDF de `evals/fixtures` al bucket, lectura, confirmación con aviso de confianza y corrección, preguntas, inicio con prima de $900.000 calculada por la API, una lección (progreso guardado), decisión con conversación en streaming, dos papeles, datos faltantes escritos a mano, cierre guardado en `decisions`, y borrar todo: tablas y bucket en cero. Sin conexión: pantalla de problema y recuperación al volver la API. Capturas en `apps/mobile/capturas/fase-4/`.

**No verificado:** ingreso real con Google y con código al correo en el navegador (Google no está activo en Supabase; el código depende de la plantilla de correo), el tope 429 en vivo, la app nativa con la API (solo web), el modelo real (solo el simulado). Con la ventana de Claude sin mostrar, algunas transiciones de pantalla no terminaban en el navegador de pruebas; el contenido sí estaba y en pantalla visible funcionaron.

**Para publicar la web** (quien tenga la cuenta de Vercel): proyecto nuevo con Root Directory `apps/mobile` (toma `vercel.json`), `ENABLE_EXPERIMENTAL_COREPACK=1`, y las variables de `.env.example`: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_API_URL` (dominio de la API) y `EXPO_PUBLIC_MODO_DEMO`. En la API, `ORIGENES_PERMITIDOS` con el dominio de la web. En Supabase, Authentication > URL Configuration: el dominio de la web en Site URL y Redirect URLs (`https://<dominio>/**`), y activar Google si se va a usar.

**Falta:** el plan de la prima vive solo en el teléfono (la API no tiene dónde guardarlo); un enlace directo a una ruta interna funciona, pero si los datos todavía cargan, la persona ve el problema o el inicio primero.

## App de Luca 1.0: pasada final (20 de noviembre de 2026)

**Ícono y arranque.** iOS usa `assets/images/icon.png` (antes el `expo.icon` de la plantilla), Android el ícono adaptable sobre maíz `#D99A2B`, la web su favicon, y el arranque las piezas de `assets/marca/splash-*`.

**Accesibilidad.** En esta versión de RN-web `accessibilityState` no llega al DOM, así que la app usa props `aria-*` (`aria-selected`, `aria-checked`, `aria-expanded`, `aria-disabled`, `aria-busy`), que también sirven en iOS y Android. Además:
- Las opciones dicen "Correcta", "No es esta" o "Elegido", y el ordenar dice el puesto.
- El deslizador funciona con flechas, PageUp/PageDown e Inicio/Fin, y anuncia su valor.
- El reparto dice cuánto tiene cada destino.
- La hoja inferior tiene nombre, el velo no es un segundo "Cerrar" y el foco no sale de ella.
- Las imágenes decorativas están ocultas al lector y el foco visible es de 3 px.
- Las pantallas de fondo quedan fuera del orden del teclado.

Revisado en web con el árbol de accesibilidad: no hay controles sin nombre ni objetivos de menos de 44 px.

**Pantallas chicas.** De login al cierre de la decisión, incluidas las 4 lecciones de prima y los 8 tipos de paso, sin texto cortado ni scroll horizontal a 320 y 375 px. A menos de 360 px de ancho las etiquetas de las pestañas bajan a 12 pt. En web ancha la app va en una columna centrada.

**Contraste**, medido en el DOM con el color real sobre el fondo real:
- Mínimo en texto: 5,17:1 en claro y 6,42:1 en oscuro.
- La opción descartada subió de opacidad 0,55 a 0,7, porque en claro quedaba en 3,7:1 y ahora queda en 5,9:1.
- El maíz sobre fondo claro (2,1:1) solo se usa con contorno oscuro.
- `lineaSuave` solo se usa en bordes que no llevan información.

**Movimiento.** Revisado con los estándares de review-animations:
- La medalla entra desde 0,6 y no desde 0.
- La hoja sale con curva de cajón y no con ease-in.
- Lo demás cumple (pulsación de 160 ms o resorte, sacudida de 50 a 70 ms, resortes interrumpibles) y respeta "Reducir movimiento". No se agregaron animaciones nuevas.

**Anti plantilla.** Cero rayas largas, cero mayúsculas espaciadas, cero textos genéricos. Los errores hablan en la voz de Luca y dicen qué hacer, y el estado vacío de documentos tiene su escena. Se cambió "Irme a vivir sola" por "Vivir por mi cuenta". En el contenido del módulo de prima no hubo nada que reportar.

**Producción.** https://luca-demo-delta.vercel.app recorrida con "Probar sin cuenta" a 375 px, de login al cierre de la decisión: todo responde 200/304, sin errores de consola y sin llamadas a la API ni al modelo. En escritorio la columna está centrada. Esta versión todavía no tiene los arreglos de esta pasada.

**Letra del sistema al máximo** (iPhone 16e, accesibilidad XXXL, claro): recorrido completo en el simulador, del login al cierre de la decisión, pasando por una lección, documentos, Sobre mí y la prima. `useLetraGrande()` (`fontScale` de 1,6 o más) en `constants/tema.ts` reacomoda las filas que partían palabras ("desprendi/ble", "présta/mo", "$300.00/0"):
- La burbuja de Luca, la tarjeta de crecimiento y los módulos de Aprender ponen la imagen encima.
- En los renglones del documento, las filas editables, los caminos de la decisión y la comparación, el monto baja debajo de la etiqueta.
- "Nuevo" en Documentos baja debajo del título.
- La ilustración de "Subir mi desprendible" se oculta.
- Las fichas de tamaño fijo (PDF, números de orden, fecha de "Lo que viene", fecha en Listo) topan su texto, porque el dato también va en la etiqueta accesible.
- El encabezado "Lo que viene" envuelve y el estado de cada papel en la decisión usa dos líneas.

**No verificado:**
- Android: no hay SDK ni emulador en este Mac.
- VoiceOver real. Se revisó el árbol de accesibilidad en web.

## App: Configuración (para el build 3)

**Dónde:** "Configuración" es la última fila de Sobre mí y abre su propia pantalla (`app/configuracion.tsx`). Sobre mí es "lo que Luca sabe de ti"; la apariencia y la cuenta son de la app, no de la persona, y así esa pestaña queda con un solo trabajo. Cerrar sesión, borrar todo y borrar mi cuenta se mudaron tal cual (misma lógica y mismas hojas de confirmación).

**Apariencia** ("Cómo me ves"): Automático, Clara u Oscura.
- `lib/apariencia.ts` guarda la elección en `expo-secure-store` y la aplica con `Appearance.setColorScheme`. En RN 0.88, `'auto'` quita la elección y vuelve a seguir al sistema (verificado en `Libraries/Utilities/Appearance.js`).
- Se aplica al importar el módulo desde `_layout`, antes del primer render: al abrir no parpadea.
- Para lectores de pantalla, el selector es un `radiogroup` con `radio` y `aria-checked`.
- En web, RN-web no trae `setColorScheme`, así que la sección no se muestra y la web sigue al navegador.

**Al pie:** versión (`expo-constants`), build nativo (`Constants.platform.ios.buildNumber` o `android.versionCode`) e id corto de la actualización (`expo-updates`). El id solo aparece fuera de desarrollo y si la app no está corriendo el paquete embebido. No hay dependencias nuevas.

**Verificado** en iPhone 16e con Expo Go (capturas en `apps/mobile/capturas/configuracion/`, fuera de git):
- La pantalla en claro y en oscuro.
- Cambiar a Oscura en vivo.
- Cerrar Expo Go y reabrir: queda oscura desde el primer cuadro con el sistema en claro.
- Automático siguiendo al simulador: claro, oscuro y de nuevo claro.
- En web, la sección se esconde, la cuenta y la versión salen, y no hay errores en la consola.

**No verificado:**
- El número de build y el id de actualización en un build real. Expo Go no los trae, así que se ven en el build 3.
- VoiceOver real.
- Android.

**Falta un ícono de engranaje** en `assets/iconos` para la fila (hoy usa la flecha). Es trabajo de diseño.

## Backend de Luca 1.0

**Cuentas** (`packages/core/src/cuentas.ts`): neto del mes, prima, cesantías e intereses en año de 360 días, tarjeta diferida, pago mínimo (supuesto: 36 cuotas), préstamo de cuota fija con seguro, porcentaje del sueldo y `eventosDePlata(perfil, hoy)`. Leen las cifras legales de `conocimiento` en la fecha de la cuenta.

**Normas** (`packages/conocimiento`): aportes del empleado a salud y pensión, Fondo de Solidaridad Pensional, fechas de pago de prima, cesantías e intereses, tasa de intereses de cesantías y tasa de usura de noviembre de 2026. Todas con fuente oficial y **pendientes de verificación de una persona**. La usura vence el 30 de noviembre: el 1 de diciembre el CI se pone en rojo hasta cargar la nueva.

**Rutas** (`apps/api/src/app.ts`, todas con sesión):

| Ruta | Qué hace |
|---|---|
| `GET /perfil`, `PUT /perfil` | Lee y guarda el `PerfilFinanciero` (las deudas se reemplazan completas) |
| `POST /documentos/:id/leer` | Lee con IA un documento ya subido al bucket y registrado en `documents`; devuelve `DocumentoLeido` |
| `GET /documentos/:id` | La lectura guardada |
| `POST /documentos/:id/explicar` | Llena `explicacion` en cada renglón |
| `GET /eventos` | `EventoDePlata[]` de "Lo que viene" |
| `GET /progreso`, `POST /progreso` | Lee y suma lecciones y medallas |
| `GET /gotas`, `POST /lecciones/:id/terminar` | Gotas, agua y racha (issue #7, ver su sección) |
| `POST /decisiones` | Crea una decisión con la pregunta |
| `POST /decisiones/:id/conversar` | Conversación con `acompanar_decision` (NDJSON como `/ai/run`); la app manda el historial y los documentos sumados |
| `POST /decisiones/:id/cerrar` | La persona registra su camino, motivos y nota |
| `DELETE /yo` | Borra todo lo que Luca sabe de la persona (conserva la cuenta y las autorizaciones) |
| `DELETE /cuenta` | Lo mismo y además borra el usuario de Supabase Auth. Es la que llama el botón "Borrar mi cuenta" que pide Apple (204; después, cerrar la sesión en la app) |

Las rutas con IA respetan el tope diario.

**Falta para el backend:**

3. Correr los evals contra el modelo real cuando haya llave (`AI_PROVIDER=bedrock pnpm eval`, con las variables de Bedrock en el entorno).
4. Auxilio de transporte: con salario hasta 2 SMMLV, `eventosDePlata` devuelve los montos en null porque la norma de 2026 no se confirmó. Es justo el rango de mucha gente de la persona foco.
5. Que una persona verifique las normas y cambie `verificadoPor`.

## Producción (16 de noviembre de 2026)

Espacio de Vercel `juan-david-torres-casas-projects` (Hobby). Ningún dominio propio ni recurso de pago.

| Proyecto | URL | Root Directory | Variables de producción (solo nombres) |
|---|---|---|---|
| `luca-api` | https://luca-api-flax.vercel.app | `apps/api` | `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (secreta), `ANTHROPIC_API_KEY` (secreta), `AI_PROVIDER=anthropic`, `TOPE_DIARIO_USD`, `ORIGENES_PERMITIDOS` (la web y `http://localhost:8081`), `ENABLE_EXPERIMENTAL_COREPACK=1` |
| `luca-demo` | https://luca-demo-delta.vercel.app | `apps/mobile` | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_API_URL` (la API), `EXPO_PUBLIC_MODO_DEMO=si`, `ENABLE_EXPERIMENTAL_COREPACK=1` |

Sin `AI_MODELO`: todos los agentes usan el predeterminado, Haiku 5.5. Node 24 en ambos. Las dos construyen en Vercel desde el código (no se sube una carpeta ya exportada).

**Cómo volver a publicar** (no hay integración con GitHub, a propósito: ver `decisiones.md`). Desde una copia limpia del commit, para que no suba nada fuera de git:

```bash
D=$(mktemp -d) && git archive HEAD | tar -x -C "$D" && cd "$D"
vercel link --yes --scope juan-david-torres-casas-projects --project luca-api && vercel deploy --prod --yes
# para la web, en otra copia: --project luca-demo
```

`vercel link` crea un `.env.local` con un token temporal de Vercel en esa carpeta; se borra con la carpeta.

**Verificado:**

- API: `GET /health` da 200 con `{"ok":true,"proveedor":"anthropic"}`; `GET /perfil` sin token da 401; la consulta previa de CORS devuelve `access-control-allow-origin` para la web y para `http://localhost:8081`, y no lo devuelve para otro origen.
- Web: el paquete trae la URL de la API y la de Supabase, y ninguna llave secreta (lo que coincide con `sb_secret` es código de supabase-js). En el navegador a 375 px: carga el login, "Probar sin cuenta" recorre autorización, conocerte, confirmar, preguntas y listo hasta inicio con "Lo que viene"; consola sin errores. Una ruta interna (`/inicio`) responde 200.
- Primera llamada real (local, `pnpm --filter @makers/api humo` con `AI_PROVIDER=anthropic`): estado `ok`, `claude-haiku-5-5`, 3.491 tokens de entrada y 544 de salida, US$0,0006, 4,2 s. Los cuatro renglones coinciden con el PDF ficticio (salario 3.600.000, salud 144.000, pensión 144.000, neto 3.312.000), todos con confianza alta. `humo` ahora imprime la salida.
- Punta a punta contra producción, con un usuario `@luca.test` creado por la API de administración: autorización, perfil, subida del PDF al bucket con el token de la persona, lectura real (200, mismos cuatro renglones), confirmación, `GET /eventos` con sueldo 30 nov, prima 20 dic $900.000, intereses 31 ene $27.000 y cesantías 14 feb, una fila en `ai_runs` (`leer_documento`, `claude-haiku-5-5`, `anthropic`, `ok`, 3.491/592 tokens, US$0,000645), `DELETE /yo` 204 con tablas y bucket en cero, y usuario borrado sin archivos restantes.

**20 de noviembre de 2026:** web (`luca-demo`) publicada de nuevo desde `4e179c3` con la pasada final; la API no cambió. Verificado en https://luca-demo-delta.vercel.app a 375 px: favicon de Luca (no el de Expo), estilo de foco visible (`#luca-foco`) cargado, recorrido con "Probar sin cuenta" de login a inicio con "Lo que viene", consola sin errores y ninguna petición a la API ni a Supabase. Sin llamadas al modelo ni cuentas nuevas.

**20 de noviembre de 2026, más tarde:** API (`luca-api`) publicada de nuevo desde `d11cf34`, que trae `DELETE /cuenta`. Juan David la autorizó en la sesión de despliegue, porque el clasificador de permisos la había bloqueado. El despliegue quedó en Ready, el alias `luca-api-flax.vercel.app` apunta a él y `/health` da 200. La ruta está en el `app.ts` de la copia que se subió. No se probó con un token real: sin sesión, cualquier ruta responde 401, así que esa prueba queda para el build 4. La web no se volvió a publicar y no tiene la pantalla de Configuración.

**13 de diciembre de 2026:** web (`luca-demo`) y API (`luca-api`) publicadas de nuevo desde `d0ae8bd` (`v1` con las PR #23 a #28 de Juan José). Antes: 188 pruebas y 7 evals en verde, y las 6 migraciones del repo aplicadas en `makers-dev`. Verificado: `/health` da 200 con `anthropic`, `/perfil` sin token da 401, y en la web Aprender muestra el Módulo 1 "Tu desprendible" con 5 lecciones e Inicio las gotas y la racha, sin errores de consola. El Módulo 0 sigue sin publicar. No se recorrieron las lecciones del Módulo 1 en producción ni el ingreso con cuenta real. Las PR de quien no es dueño del espacio de Vercel solo generan vistas previas: producción la publica Juan David.

**Gasto real en modelo:** dos llamadas, unos US$0,0013 en total.

**Sin probar en producción:** ingreso real con Google o con código al correo (falta la URL en Supabase), la explicación de renglones y la decisión con el modelo real, el tope 429 en vivo, los evals contra el modelo real.

**Para Juan David** (Supabase > Authentication > URL Configuration): agregar en Redirect URLs `https://luca-demo-delta.vercel.app/**`. Si se quiere que sea la dirección principal, poner `https://luca-demo-delta.vercel.app` en Site URL. Para probar: abrir la web, "Seguir con correo", escribir un correo de un miembro del proyecto y entrar con el código (la plantilla Magic Link debe incluir `{{ .Token }}`). Google necesita además activarse en Providers.

## Builds para teléfonos (20 de noviembre de 2026)

Todo vive en `apps/mobile` y los comandos de EAS se corren desde ahí. Identificador `co.makers.luca` en iOS y Android; `ios.config.usesNonExemptEncryption: false`. Si Apple rechaza el identificador por tomado, se cambia a `com.jdtorres59.luca` en `app.json`.

| Perfil de `eas.json` | Para qué | Qué sale |
|---|---|---|
| `preview` | Android para el equipo y quienes dan feedback | APK de distribución interna, se instala desde el enlace de EAS |
| `production` | iPhone por TestFlight | Build de tienda. El número de compilación lo lleva EAS (`appVersionSource: remote`) y sube solo (`autoIncrement`) |

Los dos perfiles fijan Node 24.22.3 y pnpm 12.21.0, porque la imagen `sdk-58` de EAS trae Node 22 y pnpm 11 y el repo pide 24 y 12. Cada perfil lee las variables del entorno de EAS con su mismo nombre (`environment`).

**Variables** (en EAS, entornos `preview` y `production`; nunca en el repo): `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (visibilidad sensible), `EXPO_PUBLIC_API_URL=https://luca-api-flax.vercel.app` y `EXPO_PUBLIC_MODO_DEMO=si`. Se cargan con `eas env:set` (`env:create` está obsoleto). Cargadas el 20 de noviembre en el proyecto de EAS `@jdtorres59/makers` (cuenta personal de Juan David; `projectId` y `owner` en `app.json`). El entorno `development` está vacío.

**Cómo lanzar cada build:**

```bash
cd apps/mobile
npx eas-cli@latest build -p android --profile preview
npx eas-cli@latest build -p ios --profile production --auto-submit
```

- Android no pide credenciales: EAS genera y guarda la llave de firma.
- iPhone: la primera vez lo corrió Juan David porque pidió su Apple ID y el código de dos pasos. Ya quedó todo guardado en EAS, así que los siguientes builds con `--auto-submit` no deberían pedir nada:
  - Certificado de distribución y perfil de aprovisionamiento (equipo B5PBFJ579Z, individual), los dos vencen el 20 de noviembre de 2027.
  - App en App Store Connect con ASC App ID `6837405983` (en `submit.production.ios.ascAppId` de `eas.json`). "Luca" estaba tomado y quedó como "Luca (eec821)"; el nombre se cambia en App Store Connect.
  - Llave de la API de App Store Connect con rol `APP_MANAGER` (el de menos permisos), guardada en EAS.
  - Grupo interno de TestFlight "Team (Expo)", con Juan David adentro.
- Para mandar a TestFlight un build que ya existe: `npx eas-cli@latest submit -p ios --id <id del build>`. Apple tarda unos 10 a 15 minutos en procesarlo.
- Si Apple publica un acuerdo nuevo del programa de desarrolladores, los builds fallan con "agreement updates that must be resolved" hasta que Juan David lo acepte en https://developer.apple.com/account. Pasó el 20 de noviembre.
- Los comandos se corren desde una copia que tenga esta configuración. La primera vez se corrió desde la copia principal en `v1`, que todavía no la tenía, y EAS generó un `eas.json` por defecto; se descartó.
- Plan gratis de EAS: 15 builds de iOS y 15 de Android al mes. Usados el 20 de noviembre: 2 de iOS y 2 de Android.

**Límite de este Mac:** SDK 58 pide Xcode 26.4 o más nuevo y el Mac tiene 26.1.1. Por eso `npx expo run:ios --configuration Release` falla (un error de concurrencia de Swift en `expo-modules-jsi`), y el respaldo `eas build --local` también fallaría. Los builds van por la nube de EAS, que usa Xcode 27.1. Para compilar en local hay que actualizar Xcode a 26.4 o más. Tampoco hay SDK de Android en el Mac.

**Primeros builds (20 de noviembre, desde `eabe8c1`):**

- Android `preview`, versión 1.0.0 (versionCode 1): página de instalación https://expo.dev/accounts/jdtorres59/projects/makers/builds/83a3ae20-7e05-43b0-9ec7-c3cb72890e8b y APK directo https://expo.dev/artifacts/eas/LVOAUunvRWLh1nZIInVZQsRTwuGiS7JInyaffldSYeo.apk. Para instalarlo, el teléfono tiene que permitir apps de fuentes desconocidas. Tardó 30 minutos, casi todo en la cola del plan gratis.
- iPhone `production`, versión 1.0.0 (build 2): compiló en EAS en 6 minutos y se subió a App Store Connect (https://appstoreconnect.apple.com/apps/6837405983/testflight/ios). Para que el equipo lo instale: en TestFlight, agregar testers internos (tienen que ser usuarios de la cuenta de App Store Connect) o un grupo externo con enlace público. El primer build externo pasa por una revisión corta de Apple.

**Verificado el 20 de noviembre:**

- `expo-doctor` 20/20, después de alinear `expo`, `expo-router`, `expo-web-browser` y `@expo/ui` con `npx expo install --fix`.
- Los pods de iOS se instalan completos. Prebuild de iOS y de Android con `co.makers.luca`. `expo export` de Android compila.
- En Expo Go en modo producción (`--no-dev --minify`, con las 4 variables): aparece "Probar sin cuenta" y el recorrido llega al inicio sin errores.
- typecheck, test, eval y lint.

**No verificado:**

- La compilación nativa en local (ver el límite).
- El ingreso real en el teléfono. Con Google, la app nativa regresa por el esquema `makers://` (`Linking.createURL`), que hay que permitir en Redirect URLs de Supabase. El código al correo no lo necesita.

### Fase B (20 de noviembre; va en la tercera tanda)

En la rama `claude/builds-9b928c`, encima de `v1` (`2cee698`). No se lanzó ningún build: primero Juan David prueba el build 2 en su iPhone y lo que salga entra en el build 3.

**Ingreso con Apple nativo en iOS** (`src/app/login.tsx`): `expo-apple-authentication` con `signInAsync` y `supabase.auth.signInWithIdToken({ provider: 'apple', token })`, como dice la guía vigente de Supabase para Expo (sin nonce; el nombre se guarda en la cuenta solo la primera vez, que es cuando Apple lo manda). `ios.usesAppleSignIn: true` y el plugin en `app.json`. Cancelar la hoja de Apple no muestra nada; cualquier otro error de Apple sale en la voz de Luca. En Android y web, Apple sigue por OAuth.

**Botones solo para proveedores activos:** `EXPO_PUBLIC_INGRESO_GOOGLE` y `EXPO_PUBLIC_INGRESO_APPLE`, en `.env.example` y en EAS. Con `si` el botón aparece en todas partes. Apple acepta además `ios`: solo el ingreso nativo del iPhone. En EAS cada una es una sola variable compartida entre `preview` y `production`: al cambiarla, cambia en los dos. Desde el 20 de noviembre Apple está en `ios`, lo que en Android no tiene efecto, y Google sigue en `no`, porque su app en Google Cloud está en modo de prueba y solo deja entrar a un usuario. La web en Vercel también lee estas variables: hay que agregarlas allá cuando se active un proveedor.

**Apple en el iPhone, activado el 20 de noviembre** (detalle en "Tercera tanda"):

1. Supabase > Authentication > Sign In / Providers > Apple: activo, con `co.makers.luca` en Client IDs y sin llave secreta. Para probar en Expo Go habría que agregar también `host.exp.Exponent`.
2. EAS: `EXPO_PUBLIC_INGRESO_APPLE` en `ios`.
3. Sign in with Apple quedó activo en el App ID con el build 4 de iPhone, y la actualización `01a1fb9b` prende el botón sin build nuevo.
4. Apple en Android y web (valor `si`) necesita además la configuración OAuth web de Apple (Services ID y una llave secreta que se renueva cada 6 meses).

**Google, revisado el 20 de noviembre:** en Supabase el proveedor está activo, con Client ID y secreto. En Google Cloud (proyecto `luca-514914`, Google Auth Platform) la app está en estado "Prueba": solo entran los usuarios de prueba, que hoy son 1. "Publicar app" está deshabilitado hasta completar la información de marca. Los campos vacíos son la página principal y el vínculo a la política de privacidad; nombre, correo de asistencia y contacto ya están. Con solo los alcances básicos (correo y perfil) no hace falta la verificación de Google, siempre que no se suba un logo. Mientras tanto, `EXPO_PUBLIC_INGRESO_GOOGLE` sigue en `no`. Para el equipo basta con agregarlos como usuarios de prueba (hasta 100).

**Borrar mi cuenta** (desde `5e75007` está en Configuración > Tu cuenta, a la que se entra desde Sobre mí): confirmación, `DELETE /cuenta` y cierre de sesión. En la demostración solo sale. **Dependencia:** la API publicada tiene que tener `DELETE /cuenta`, o el botón falla. Según la sesión de infraestructura, ya está desplegada (ver "Tercera tanda").

**Actualizaciones sin build nuevo:** `expo-updates` con `updates.url` de EAS, un canal por perfil (`preview` y `production` en `eas.json`) y `runtimeVersion` con la política `fingerprint`, que la doc recomienda para que una actualización no llegue a un binario con otro código nativo: cualquier cambio nativo (un módulo nuevo, un plugin, el SDK) cambia el fingerprint y exige build nuevo. Los builds 1 y 2 no tienen `expo-updates`, así que no reciben actualizaciones; empiezan a recibirlas desde el build 3. En la Fase B no se publicó ninguna; la primera es la de Apple, en la tercera tanda. Para publicar después de que alguien tenga el build 3:

```bash
cd apps/mobile
npx eas-cli@latest update --channel preview --environment preview --message "qué cambió"
```

**Verificado el 20 de noviembre:** typecheck, 63 pruebas, 7 evals, lint y `expo-doctor` 20/20. `expo export` de iOS y Android compila. Prebuild: entitlement de Sign in with Apple en iOS y URL de actualizaciones con `runtimeVersion` fingerprint en iOS y Android. En Expo Go en modo producción: sin variables de ingreso solo aparecen el correo y "Probar sin cuenta"; con `EXPO_PUBLIC_INGRESO_APPLE=ios` aparece Apple (y Google no), abre la hoja nativa de Apple y, al cerrarla sin cuenta en el simulador, muestra el aviso en español; "Borrar mi cuenta" en la demostración muestra su confirmación y vuelve al login.

**No verificado:** un ingreso real con Apple (el simulador no tiene cuenta de Apple y Supabase no tiene Apple activo), `DELETE /cuenta` contra una API con la ruta, y que una actualización llegue a un build (no hay build con `expo-updates`). Apple pide que el botón diga "Continuar con Apple" o "Iniciar sesión con Apple"; hoy dice "Seguir con Apple", lo que puede importar en la revisión de la App Store, no en TestFlight.

### Tercera tanda (20 de noviembre, desde `v1` en `5e75007`)

Trae la Fase B y la pantalla de Configuración. Los builds salieron con las dos variables de ingreso en `no`. Después, una actualización prendió Apple en el iPhone (ver abajo).

- **Android `preview`**, versión 1.0.0 (versionCode 1), canal `preview`, fingerprint `966f739`. Build `722be335-055f-4e3c-84d7-7d6f7f08d19d`, terminado en 24 minutos. Página de instalación: https://expo.dev/accounts/jdtorres59/projects/makers/builds/722be335-055f-4e3c-84d7-7d6f7f08d19d. APK directo: https://expo.dev/artifacts/eas/DEf9Ajbk7g5nsOqzniPkEdqNzPZm7LIDqZeDoV-LULM.apk. Tiene el mismo versionCode que el primer APK; si el teléfono no deja instalarlo encima, hay que desinstalar el anterior.
- **iPhone `production`**, versión 1.0.0 (build 4), canal `production`, fingerprint `fc875ff`. Build `72866502-ec7c-4821-ad8c-14be0b869be6`, terminado en 6 minutos. Envío `d61527f3-40f5-41fc-bafe-252e2b414df5` en estado Succeeded: subido a App Store Connect y metadatos de TestFlight actualizados. Sale como build 4 y no 3 porque un primer intento subió el número y se canceló en la pregunta de la cuenta de Apple, sin crear build. Juan David lo lanzó desde su terminal: entró a Apple y EAS activó Sign in with Apple en el App ID y regeneró el perfil.

**Verificado antes de lanzar:** typecheck, 63 pruebas, 7 evals, lint, `expo-doctor` 20/20 y `expo export` de iOS y Android. Para que pase typecheck hay que regenerar los tipos de rutas, que no están en git: basta con correr `expo start` una vez. Después de lanzar: los dos builds en FINISHED (`eas build:view`) y el envío en Succeeded (página del envío en expo.dev).

**Actualización "Ingreso con Apple en iPhone" (20 de noviembre):** cambia solo `EXPO_PUBLIC_INGRESO_APPLE` a `ios`; el código es el del build 4 (commit `1f0215e`, que frente a `5e75007` solo toca este archivo). Juan David la publicó desde su terminal, porque el clasificador de permisos bloqueó a la sesión de builds:

```bash
cd apps/mobile
npx eas-cli@latest update --channel production --platform ios --environment production --message "Ingreso con Apple en iPhone"
```

- Grupo `8fb5b290-ea30-49fc-acab-18f899ba140f`, id de iOS `01a1fb9b-6df8-7bae-9837-db219a6845f5`, rama y canal `production`.
- Runtime `fc875ff0bc73899b6f38a8528b7a77a860ed39cf`, la misma del build 4. Antes de publicar coincidió con `npx expo-updates runtimeversion:resolve --platform ios`; después, `eas channel:view production` mostró el canal apuntando a ese grupo.
- Un export de iOS con las variables de `production` (`eas env:exec production`) trae `{google:"no",apple:"ios"}` en el bundle.
- Llega así: la app la baja en la primera apertura y la aplica en la segunda.

**Por verificar en el teléfono:**

- Que Apple termine de procesar el build 4 y aparezca en TestFlight.
- Abrir la app, cerrarla y abrirla de nuevo: al pie de Configuración debería decir "Versión 1.0.0 · build 4 · actualización 01a1fb9b". En Android, "build 1" y sin actualización.
- Que aparezca "Seguir con Apple" y que un ingreso real con Apple funcione.
- Cambiar la apariencia (Automático, Clara, Oscura) y que se mantenga al cerrar y abrir la app.
- "Borrar mi cuenta" con una cuenta de prueba. Según la sesión de infraestructura, la API publicada ya tiene `DELETE /cuenta`. No lo comprobé: la API pide sesión antes de buscar la ruta, así que sin sesión cualquier ruta responde 401.

## Despliegue de la API en Vercel (instrucciones originales)

La API sale como una sola función de Vercel. `pnpm build` en `apps/api` empaqueta `src/index.ts` con esbuild en `dist/server.js`: los paquetes `@makers/*` son TypeScript sin compilar y Vercel no los ejecutaría tal cual. `hono` queda por fuera del paquete porque Vercel busca el archivo de entrada por la línea `from "hono"`. `apps/api/vercel.json` fija el preset Hono, el build y la carpeta `dist`. `pnpm dev:api` no cambia.

Comprobado en local: el `dist/server.js` empaquetado, servido con Node 24, pasó el recorrido completo contra `makers-dev` con el proveedor simulado. Incluye NDJSON de `/ai/run` y de `conversar`, la consulta previa de CORS y la limpieza en cero. No se ha desplegado.

**Pasos para desplegar** (quien tenga la cuenta de Vercel):

1. En Vercel: Add New > Project > importar el repo de GitHub.
2. **Root Directory: `apps/api`**. Framework: Hono (lo toma de `vercel.json`). Build, Output e Install: dejar lo que trae `vercel.json` y lo que detecta Vercel (pnpm, por el `pnpm-lock.yaml` de la raíz).
3. Rama de producción: la que se vaya a publicar (hoy `v1`).
4. Variables de entorno (Settings > Environment Variables), solo en el panel y nunca en el repo:
   - `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (marcar como Sensitive)
   - `AI_PROVIDER=bedrock`, `BEDROCK_REGION`
   - `BEDROCK_AWS_ACCESS_KEY_ID` y `BEDROCK_AWS_SECRET_ACCESS_KEY` (Sensitive), o `AWS_BEARER_TOKEN_BEDROCK`
   - Opcionales: `BEDROCK_MODELO_PRINCIPAL` y `BEDROCK_MODELO_ECONOMICO` (si la cuenta usa otro ID), y `AI_MODELO=economico` mientras se prueba barato
   - `TOPE_DIARIO_USD` (por ejemplo `0.5`)
   - `ORIGENES_PERMITIDOS`: la URL pública de la app web, separadas por comas si son varias
   - `ENABLE_EXPERIMENTAL_COREPACK=1`, para que Vercel use la versión de pnpm de `packageManager`
5. Deploy. Revisar `https://<dominio>/health`: debe responder `{"ok":true,"proveedor":"bedrock"}`.
6. En la app web, `EXPO_PUBLIC_API_URL` apunta a ese dominio.

**Límites de Vercel que importan:**
- Una función dura máximo 300 s en Hobby (Pro: 300 s por defecto, configurable hasta 800 s). El streaming cuenta dentro de ese tiempo. Una conversación larga con varias rondas de herramientas en Opus podría acercarse; si pasa, se sube `maxDuration` en Pro o se baja el esfuerzo.
- El cuerpo de una petición no puede pasar de 4,5 MB. No afecta a los documentos, porque la app los sube directo a Supabase y la API los descarga.
- La función corre en `iad1` (us-east-1) por defecto, la misma región de Supabase.

**Prueba de humo del modelo real** (una sola llamada, cuesta unos centavos):

```bash
pnpm --filter @makers/api humo
```

Lee `apps/api/.env`. Llama una vez a `leer_documento` con `evals/fixtures/desprendible-ficticio.pdf` e imprime proveedor, modelo, estado, tokens y costo; si falla, también el error. No escribe en la base.

## Proyecto de Supabase

`makers-dev`, referencia `wktftxvnflgelkgrdkfy`, región us-east-1, en la organización personal de Juan David. La URL y la llave publicable van en `apps/mobile/.env`; la llave secreta, en `apps/api/.env`.

## Qué falta para que corra de punta a punta

1. **Activar Google y Apple en Supabase** (Authentication > Sign In / Providers). Google pide un cliente OAuth creado en Google Cloud; Apple pide un Services ID y una llave de la cuenta de Apple Developer. En ambos, la URL de retorno es `https://wktftxvnflgelkgrdkfy.supabase.co/auth/v1/callback`.
2. **Agregar las URL de regreso** en Authentication > URL Configuration: `makers://**`, `http://localhost:8081/**` y, mientras se use Expo Go, `exp://**`.
3. **Correo de login.** La plantilla "Magic Link" de Supabase (Authentication > Emails) debe incluir el código `{{ .Token }}`; por defecto solo manda un enlace. Además, el correo por defecto de Supabase solo entrega a miembros del proyecto y tiene límite por hora: para personas externas hay que configurar un proveedor de correo (SMTP).
4. **Llave secreta de Supabase** en `apps/api/.env` (Project Settings > API Keys). Ya está puesta en la copia principal y la API arrancó con ella.
5. **Probar el flujo completo en un celular.** Login, autorización, streaming en el teléfono y valoración nunca se han ejecutado con una sesión real.
6. **Llave del modelo.** Será Amazon Bedrock (endpoint `bedrock-mantle`, IDs `anthropic.claude-*`). La rama de Bedrock en `proveedor.ts` está revisada contra la documentación vigente y probada solo en la construcción del cliente: ninguna llamada real se ha hecho. Primer paso con credenciales: `pnpm --filter @makers/api humo`. Los evals solo han corrido contra el proveedor simulado.
7. **Despliegue.** API lista para Vercel (ver "Despliegue de la API en Vercel"), sin desplegar. Builds de la app con EAS, sin hacer.
8. **Texto de autorización de datos.** Es un borrador de trabajo, no un texto legal.
9. **CI.** El flujo de GitHub Actions está escrito y no ha corrido todavía.

## Preguntas abiertas para el equipo

La base las deja abiertas a propósito. Cada una indica qué toca cuando se responda.

1. ¿Qué tiene que saber el producto de una persona para servirle, y de dónde lo saca? (tablas nuevas, `packages/core`)
2. ¿Qué hace el producto cuando la persona no lo está mirando? (ejecución durable, notificaciones, canal)
3. ¿Qué respuesta de la IA sería inaceptable? Cada una se vuelve un caso en `evals/casos.json`.
4. ¿Quién responde por que una norma esté al día? (`packages/conocimiento`)
5. ¿Qué evento de uso les diría que la persona aprendió o decidió algo? (tabla `events`)
6. ¿Cuánto están dispuestos a gastar por usuario al mes en modelo? (`TOPE_DIARIO_USD`, `modelos.ts`)
7. ¿Cuánto tiempo se conserva lo que la gente escribe y sube? (`ai_runs`, bucket `documentos`)
