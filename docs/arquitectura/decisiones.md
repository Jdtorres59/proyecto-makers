# Decisiones

Una entrada corta por decisión: qué, por qué y qué la haría cambiar. Las nuevas van arriba.

## 2026-12-13 · Preguntas sin memoria en las lecciones

**Una pregunta de estimar trae en su texto todas las cifras que necesita; una cuenta que es solo sumar o restar lo ya mostrado se revela, no se pregunta.** Juan David revisó el Módulo 0 y vio que "¿cuánto le queda?" (lección 1) y "¿cuánto suman sus domicilios en un año?" (lección 2) pedían recordar montos de pantallas anteriores. La lección 1 ahora muestra la cuenta (entra, se va en lo fijo y en lo que cambia, queda) después de clasificar. La pregunta de la lección 2 dice cuántos domicilios y cuánto cuesta cada uno, y va antes de clasificar. La de la lección 5 repite el precio de hoy. El modelo es la lección 3 (interés compuesto): la pregunta tiene sus datos y lo que se predice es una intuición. `contenido.test.ts` exige que cada estimar del Módulo 0 lleve una cifra en la pregunta. Lo haría cambiar que las pruebas con personas muestren que recordar sí ayuda.

## 2026-12-13 · Enero sin salario mínimo cargado

**Si falta el salario mínimo del año, la app no se cae: las cifras de ejemplo usan el último año cargado y las cifras de la persona salen sin monto.** El 1 de enero de 2027 `modulosPara` lanzaba al importar, porque las cifras de Valentina leen el salario mínimo y el de 2027 sale por decreto a fin de diciembre. `fechaConNormas` (conocimiento) da la última fecha con salario mínimo, y solo la usan los ejemplos de los módulos 0 y 1. `eventosDePlata` da las fechas sin montos y el aviso de auxilio del módulo 2 no aparece. Ningún cálculo de la persona usa una norma de otro año (regla 4). La prueba de `normas.test.ts` sigue rompiendo el CI cuando una norma vence, así que el equipo se entera igual; esto solo evita que la app publicada se caiga mientras alguien verifica el decreto. Lo haría cambiar tener un proceso que cargue las normas antes del 1 de enero.

**El Módulo 0 se publicó el 13 de diciembre.** Lo pidió Juan David después de revisarlo en el simulador (las 6 lecciones, clasificar con movimiento reducido y el simulador de la lección 5). Falta probar el tono con personas del perfil.

## 2026-12-12 · Validación del Módulo 1 (#13)

**La lección 1 dice "a tu cuenta" y no "a Nequi".** El documento usaba la marca como palabra local, pero la app no nombra entidades ni da por hecho a dónde llega la nómina (regla de IA 8, en espíritu). Lo decidió el equipo el 12 de diciembre.

**El 16 % de cotización a pensión y el umbral de retención de 95 UVT son normas de `conocimiento`.** Los verificó Juan José Gil el 12 de diciembre y ya no son constantes de core. Para el umbral, `Norma.unidad` acepta `"uvt"`: el valor se multiplica por la norma `uvt` del año.

**El Módulo 1 se publicó el 12 de diciembre a pedido de Juan José, con verificaciones pendientes.** Faltan los porcentajes de recargos (la tarjeta sale sin ellos), el aviso de retención con un liquidador y la revisión legal ligera de los textos de descuentos. Si alguna de esas revisiones encuentra un error, se corrige el texto o se vuelve a `publicado: false`.

## 2026-12-12 · Reto final y cierre del Módulo 1 (issue #9)

**La medalla del Módulo 1 llega al aprobar el reto final, no al terminar las lecciones.** `medallaAlTerminarLecciones` se quitó; `medallaConReto(modulo)` dice que un módulo con `reto` da su medalla al aprobarlo. Los módulos sin reto la siguen dando con su paso `accion`. Reemplaza a "Solo los módulos de `INSIGNIAS` dan su medalla al terminar sus lecciones" y a "Cómo convive con el reto" (#7).

**El servidor califica el reto.** La app manda las respuestas de la ronda (`RondaDeReto`), no `aciertos`. La API busca el reto en el contenido, califica con `calificarReto` de core y exige todas las lecciones terminadas. Aprueba con `aprobarCon` (4 de 5 en el Módulo 1).

**"A la primera" es la ronda 1 que abre el servidor.** "Empezar el reto" llama `POST /retos/:id/empezar`, que crea la ronda en `challenge_rounds`; desde ahí cuenta, aunque la persona salga a la mitad (si no, bastaba salir antes de "Ver mi resultado" y volver para repetir la ronda 1). `aprobar` califica la última ronda abierta y la cierra antes de sumar; el +20 de perfecto va solo con 5 de 5 en la ronda 1. Un reintento tras una suma fallida encuentra la ronda cerrada y aprobada y completa lo que faltó. Equivocarse no quita gotas. (Revisión de #9; reemplaza "la ronda se guarda después de las gotas".)

**Las lecciones del reto se cuentan con las gotas, no con `lesson_progress`.** `lesson_progress` se puede llenar con `POST /progreso`; `drop_movements` de tipo `leccion` solo lo escribe la API al terminar la lección.

**Las medallas de módulos con reto solo las da `aprobar`.** `POST /progreso` las ignora y `medals` ya no acepta insert desde la app (la API escribe con la llave secreta; la app nunca insertó directo).

**"Tu neto" pregunta antes de cambiar un salario que ya existe.** Si hay salario y la persona escribe otro, "¿Cambio tu salario de $X a $Y?"; solo con "Sí, cámbialo" se guarda. Sin salario, se guarda al seguir como antes. Se eligió preguntar en vez de "guardar solo si no había" para que quien cambió de trabajo pueda actualizarlo ahí mismo.

**El reto sigue en el bundle con sus respuestas.** Servirlo sin respuestas desde la API queda para después (anotado en `estado.md`).

**La segunda ronda repite las preguntas en otro orden, primero las falladas.** Rondas con otros números quedan para después.

**La lista "5 cosas que reviso cada mes" es un paso nuevo `checklist`, no `accion`.** Guarda solo que la persona la guardó, en `saved_checklists`, que escribe solo la API (RLS de solo lectura para el dueño). No bloquea la lección ni da medalla.

**El salario bruto vive en `financial_profiles.salary`; el neto no se guarda.** Se calcula con `netoDelPerfil` de core cuando se necesita, así no se desactualiza cuando cambian las normas.

**El bonus premium es un paso `premium`**: tarjeta con candado y "Pronto", sin función detrás y sin bloquear la lección. `idea.opcional` marca las tarjetas opcionales (recargos) y `ordenar` puede mostrar la cuenta de cada tarjeta (`detalle`).

**La tarjeta de recargos va sin porcentajes** hasta que estén en `packages/conocimiento` con fuente y verificación (regla 4 de IA). El texto con cifras quedó en `estado.md` para #13.

**`modulo_terminado` sigue saliendo al terminar las lecciones.** Aprobar se mide con `reto_terminado` y la medalla. Cambiarlo es decisión del equipo.

## 2026-12-12 · Lecciones 1 a 3 del Módulo 1 (issue #8)

**"Mito o realidad", "¿Pueden descontarme esto?" y "¿Y si ganaras…?" son `clasificar` de dos cajas con `explicacion` por tarjeta.** No hay paso nuevo: `clasificar` ya hacía que lo fallado volviera al final del mazo y ya daba gotas por pieza. El campo es opcional y sirve para cualquier quiz de verdadero o falso de otros módulos (el reto de #9 incluido). Con explicación, la app dice "Bien: Mito. [porqué]" al acertar y "Uy, casi. Fíjate: [porqué] Intenta con otra; esta vuelve al final." al fallar; la explicación de la última tarjeta se queda en la nota final. El cuarto escenario del quiz ("¿Cuál te deja más neto?", $3.500.000 o $3.600.000) no cabe en las cajas Sí/No de los otros tres, así que va como `opcion_multiple` justo después. Cambiaría si un quiz necesita cajas distintas por tarjeta.

**La predicción trae sus textos por cercanía (`estimar.cercania`) y los elige core (`textoDePrediccion`).** "A menos de $100.000" es estricto: $100.000 justos ya es "lejos". La app no compara plata. Solo vale con `prediccion: true`.

**La revelación con gotas es un campo de `estimar` (`caida`), no un paso nuevo.** `{ desde, gotas: [{ texto, monto }] }`, y zod exige que `desde` menos las gotas sea `respuesta`. La app pinta el bruto y las gotas que caen con `gota-cae-1..3` una tras otra; la nota de Luca (que baja la pantalla) espera a que caigan. Con "Reducir movimiento", todo aparece quieto y de una vez.

**En emparejar, dos elementos con el mismo texto son la misma respuesta.** El documento pone "Tu fondo de pensión" como destino de las dos pensiones, y el esquema exige un elemento por pareja. La app ofrece un solo botón por texto y lo acepta para cualquiera de las dos parejas. No cambió el esquema.

**El 12 % de pensión de la empresa y el umbral de 95 UVT se calculan en core, sin normas nuevas.** `COTIZACION_PENSION_TOTAL` (16 %, Decreto 4982 de 2007) menos `aporte_pension_empleado` da el 12 %, y `umbralRetencion` es 95 × la UVT vigente (art. 383 del Estatuto Tributario). Los dos llevan un comentario de que falta verificación humana: un agente no agrega normas a `conocimiento`. Se verifican en #13 antes de publicar.

**La fuente es `docs/ideas/12 - Modulo 1.md`, copiada tal cual del documento de Juan José** (v1, 19 de noviembre de 2026, convertido de .docx). No se edita: si el contenido cambia, se cambia el módulo en `packages/contenido` y se anota aquí la diferencia. **Esta tarea tocó core, app y contenido a la vez**, contra la regla de sesiones por carpeta de la 1.0, porque los huecos del esquema (explicación por tarjeta, cercanía, caída de gotas) no se podían cerrar por separado sin dejar lecciones trabadas. Lo pidió el coordinador del issue.

**Las cifras que core usa sin norma verificada se listan en `CIFRAS_SIN_VERIFICAR`, y una prueba impide publicar el módulo que las usa.** Hoy son el 16 % de pensión y las 95 UVT. Es un candado, no una verificación: lo quita una persona cargando las normas en #13.

**Los cierres de lección son un paso `idea` sin cantidades de gotas ni "raíz".** Las gotas reales las pone la pantalla de cierre de la app (#7) y las raíces no están en el demo. Los cierres dicen 🌱 y la siguiente pregunta.

## 2026-12-12 · Eventos de uso (issue #10)

**La consulta del pitch es un archivo `.sql`, no una vista.** `supabase/consultas/pitch-modulo1.sql` se corre en el editor SQL de Supabase (rol postgres). Una vista en `public` salta RLS si no es `security_invoker` y, con `security_invoker`, a cada persona solo le mostraría sus filas: no sirve para la cifra agregada y sí abre una superficie que no hace falta. Cambiaría si se arma un tablero que la lea con la llave secreta.

**Los eventos de medición llevan `modulo` en sus propiedades.** `lesson_progress` no guarda el módulo y los ids de las lecciones del Módulo 1 no existen todavía, así que la consulta filtra por `properties.modulo` y no por ids de lección. "Empezó un módulo" = terminó al menos una lección de él: no hay evento de abrir.

**`aciertos` e `intentos` cuentan respuestas, no pasos.** En clasificar, emparejar y tocar zona cada pieza es una respuesta, igual que para las gotas. La cifra del pitch usa solo la primera vez que cada persona termina cada lección (`repetida: false`), porque al repasar ya sabe las respuestas.

**`prediccion_neto` vale para cualquier `estimar` de predicción**, no solo para la lección 1 del Módulo 1. La consulta toma la primera predicción de cada persona en cada lección. Hoy `real` es la respuesta del paso, el neto del ejemplo de la lección, y `predicho` es una opinión sobre ese ejemplo. **Si un `estimar` se personaliza con el salario de la persona, `predicho` y `real` pasan a ser datos personales**: habrá que tratarlos como tales en `events` (borrado, retención) y revisar quién corre la consulta.

**La consulta no confía en las propiedades.** `events` acepta cualquier JSON de su dueño, así que la consulta revisa el tipo de cada valor antes de convertirlo y descarta lo incoherente, y toma el primer evento por persona y lección. Validar el contrato en la base (un `check` o un trigger) quedó fuera: exigiría una migración y repetir el contrato de core en SQL.

## 2026-12-12 · Gotas y racha (issue #7)

**Hay racha diaria.** Cambia la decisión del 15 de noviembre ("Sin racha diaria"): la pidió el issue #7 del Módulo 1. Cuenta un día con al menos una lección terminada, en hora de Colombia, y no castiga: un día sin lección la deja en 0, sin mensajes ni vidas. Lo haría cambiar que la medición muestre que presiona en vez de traer de vuelta.

**Repetir una lección no da gotas, ni por aciertos; sí cuenta para la racha.** Cada lección da sus gotas una vez, la primera vez que se termina. Así nadie junta gotas repitiendo y la suma es idempotente con una clave por lección (`drop_movements`, única por persona, tipo y referencia). Repasar sirve para aprender y para la racha.

**Las gotas de un paso dependen de sus fallos, no de sus piezas.** Un paso da 10 sin fallos, 5 con uno y 0 con más, también si tiene varias tarjetas o parejas. Así una lección de clasificar no vale seis veces más que una de opción múltiple. La apuesta de comparar y el estimar de predicción no se califican.

**Solo la API escribe las gotas, y calcula con el contenido.** La app manda las respuestas por paso; la API busca la lección en `@makers/contenido` y suma con `gotasDeLeccion` de core, que ignora pasos inexistentes o sin calificar. Las respuestas siguen viniendo del teléfono, así que alguien podría marcarlas todas bien, pero no pasar de 10 por paso calificado más 20 por lección. Las tablas no tienen permisos de escritura desde la app. La API importa el contenido de forma perezosa para que una norma vencida no la tumbe entera.

**El saldo es una columna mantenida por trigger, la historia son los movimientos.** `wallets.drops_balance` sube en la misma transacción que el movimiento. `wallets.water_balance` queda en 0 para el freemium futuro.

**Solo los módulos de `INSIGNIAS` dan su medalla al terminar sus lecciones.** (Reemplazado en #9: ahora llega al aprobar el reto.) Es una lista explícita en core (`medallaAlTerminarLecciones`), no "cualquier módulo sin paso `accion`": un módulo a medio escribir no regala su medalla. Hoy está solo el Módulo 1, que da "Desprendible desbloqueado" al terminar sus lecciones, sin una acción fuera de la app. Los demás la siguen dando con su paso `accion`. El nombre de la insignia vive ahí mientras `Modulo` no tenga un campo para eso. Al terminar un módulo del núcleo, Luca gana una hoja; la primera se celebra aparte.

**Cómo convive con el reto (#9).** (Resuelto en #9: la medalla llega al aprobar el reto.) Hoy la medalla del Módulo 1 llega al terminar las lecciones. Si #9 agrega la lista "Guardar en mi perfil", no puede ser un paso `accion` mientras siga esta regla: con un `accion` la medalla llegaría por las dos vías y el módulo dejaría de ser "sin acción". Propuesta para cuando exista el reto: la medalla llega al aprobarlo (validado en el servidor), y el módulo sale de la lista de terminar lecciones. Lo decide #9 con el equipo.

**El reto no tenía ruta hasta #9** (ya la tiene, ver arriba). La que hubo confiaba en `aciertos` y `de` del teléfono. #9 la crea validando en el servidor el reto del contenido, el número de preguntas, las lecciones terminadas y el umbral.

## 2026-12-11 · Fuente de acento y stickers del Módulo 0

**Fraunces como fuente de acento, solo en momentos de "estampa".** La pidió Juan David el 11 de diciembre para que las lecciones se sientan más vivas. Va en el sello de la regla, el título de cierre de la lección, el de la medalla y el sello "Tu apuesta" (700 y 600 itálica). Todo lo demás, cifras incluidas, sigue en Bricolage Grotesque. Se descartaron Alfa Slab One (un solo peso) y Caveat (manuscrita).

**Stickers por id de tarjeta, sin tocar el esquema.** `clasificar` busca `assets/stickers/<id>.webp`; si no existe, la tarjeta va sin dibujo. Son 9, del mismo trazo que `objetos/`, generados con `modulo0.py`. Valentina dibujada quedó fuera: abriría personas en la biblioteca y es una decisión de marca aparte.

## 2026-12-11 · Arte del Módulo 1

**Las 5 escenas del Módulo 1 son provisionales: se arman con piezas ya aprobadas (poses de Luca, objetos) más vectores, no se generan con IA.** La sesión que hizo el issue #4 no tenía Codex ni otro generador de imágenes. Armarlas así deja el trazo idéntico al de la biblioteca y no gasta cupo. Los prompts para generarlas como las del Módulo 0 quedan en `modulo1.py`; quien tenga Codex corre `generar` y `procesar` y los archivos se reemplazan con el mismo nombre, sin tocar la app. Lo haría cambiar que el equipo prefiera escenas nuevas para el demo day.

**El desprendible de ejemplo es un componente de la app, no una imagen.** Lo pide el issue: las zonas se tocan y las cifras cambian en "Caza el error". Lo pinta `documento-zonas.tsx` (issue #5) con los colores de zona de `DESIGN.md`; diseño solo deja la guía y una maqueta.

**Las gotas y la primera hoja son SVG por cuadros.** Así la app las anima con Reanimated (secuencia o escala y giro desde un punto fijo) sin Lottie, que sería una dependencia nueva.

## 2026-12-09 · Módulo 0 antes de pedir documentos

**La primera experiencia deja de pedir el desprendible. Antes va un Módulo 0 ("Lo básico"): seis lecciones deterministas, sin IA y sin datos de la persona, con un personaje ficticio (Valentina).** Lo decidió Juan David. Pedir documentos desde el primer minuto genera fricción y desconfianza, y el equipo ya lo marcaba como el supuesto más riesgoso (`docs/ideas/04`). Al final, una transición invita a subir el desprendible, a contar los números o a seguir sin ellos. Se aparta de la recomendación de `docs/ideas/10` §2 ("no propongo un módulo cero de teoría al inicio") porque no es teoría: es práctica con predicción y revelación, y los conceptos se siguen presentando justo a tiempo en sus módulos. El contenido y el límite con el Módulo 1 están en `docs/ideas/11 - Modulo 0.md`, que espera el visto bueno de Juan David y la revisión de Juanjo antes de construirse. Lo haría cambiar que la medición (terminar, saltar, camino escogido) muestre que menos gente llega a dar sus números.

## 2026-11-20 · Borrar la cuenta

**Borrar la cuenta es una ruta aparte, `DELETE /cuenta`, no un parámetro de `DELETE /yo`.** Hace lo mismo que `DELETE /yo` (archivos y filas) y después borra el usuario de Supabase Auth con la llave secreta, lo que arrastra las autorizaciones (`consents`). Ruta aparte porque es irreversible y se distingue a simple vista en el código y en los registros: un parámetro olvidado o mal puesto no debe borrar una cuenta. Lo pide Apple para publicar en la App Store. `DELETE /yo` sigue igual: borra lo que Luca sabe y conserva la cuenta.

## 2026-11-16 · Primer despliegue

**Todo se despliega en el espacio personal de Vercel `juan-david-torres-casas-projects` (plan Hobby).** Lo decidió Juan David. Nunca en los equipos `topwdown` ni `nicolas-abril`. Proyectos: `luca-api` y `luca-demo`.

**Producción usa la API de Anthropic directa (`AI_PROVIDER=anthropic`), no Bedrock.** Es la llave que hay hoy, con tope de 10 dólares. Bedrock sigue en el código; cambiar es mover variables en Vercel.

**Se despliega desde la CLI con una copia limpia del commit (`git archive HEAD`), no conectando el repo a Vercel.** Así solo sube lo versionado (nunca un `.env` ni `docs/entregas/`) y no hace falta dar a Vercel acceso al repo de GitHub. Costo: cada publicación es manual (ver "Cómo volver a publicar" en `estado.md`). Cambia si el equipo quiere publicar en cada push: se conecta el repo y se deja la rama de producción.

**La web pública lleva `EXPO_PUBLIC_MODO_DEMO=si`.** Muestra "Probar sin cuenta" junto al ingreso real, para que el enlace siga sirviendo de demo.


**La API va a Vercel empaquetada con esbuild.** Los paquetes del monorepo son TypeScript sin compilar, con imports sin extensión: Node no los corre tal cual y el compilador de Vercel tampoco los resuelve. Un solo `dist/server.js` evita depender de cómo Vercel trate el monorepo. Cambia si los paquetes pasan a compilarse por su cuenta.

**Bedrock por el endpoint `bedrock-mantle` con variables propias** (`BEDROCK_REGION`, `BEDROCK_AWS_ACCESS_KEY_ID`, `BEDROCK_AWS_SECRET_ACCESS_KEY`), no `AWS_REGION` ni `AWS_ACCESS_KEY_ID`. Vercel puede poner esas en la función con valores que no sirven como credenciales, y el SDK las tomaría sin avisar. Si falta algo, la API no arranca.

**Los IDs de modelo de Bedrock se pueden fijar por variable** (`BEDROCK_MODELO_PRINCIPAL`, `BEDROCK_MODELO_ECONOMICO`), porque dependen de lo que tenga habilitado la cuenta. Por defecto, `anthropic.` más el ID de `modelos.ts`.

**Opus 5.5 sigue de predeterminado; Haiku 5.5 queda como `economico` para pruebas** (`AI_MODELO=economico`). Pasar un agente o el predeterminado a Haiku se decide con `pnpm eval` contra el modelo real, comparando los dos. No se decide por precio: leer un desprendible mal cuesta más que la diferencia. Los casos de `evals/casos.json` corren con cualquier modelo (`AI_MODELO=economico AI_PROVIDER=bedrock pnpm eval`), así que no hizo falta un caso nuevo.

**CORS por lista de orígenes** (`ORIGENES_PERMITIDOS`; por defecto `http://localhost:8081`). Va antes de la sesión, porque la consulta previa del navegador no lleva token.

## 2026-11-16 · Modelo predeterminado

**Todos los agentes usan Haiku 5.5 (`economico`) por ahora.** Lo pidió Juan David el 16 de noviembre: la llave de pruebas tiene un tope de 10 dólares y Opus 5.5 cuesta unas 40 veces más por token. Es una decisión de presupuesto, no de calidad: ningún eval ha corrido contra un modelo real. Se revisa corriendo `AI_MODELO=principal pnpm eval` contra `AI_MODELO=economico` cuando haya presupuesto, sobre todo en `leer_documento`.

## 2026-11-15 · Backend de Luca 1.0

**Las cuentas leen sus cifras legales de `conocimiento` en la fecha de la cuenta y fallan si no hay norma vigente.** `core` depende de `conocimiento`. Mejor un error que una cifra vieja.

**`Deuda` gana `diaDePago` opcional.** Sin él no hay fecha para la cuota en "Lo que viene". Es opcional para no romper datos de muestra; una deuda sin día no genera evento.

**Prima y cesantías se proyectan al final del periodo** suponiendo que la persona sigue en el mismo trabajo, como en el prototipo. Las cesantías se muestran el 14 de febrero (la ley dice "antes del 15"), no el 15 como el prototipo.

**Sin auxilio de transporte por ahora.** Su valor de 2026 quedó enredado con la suspensión del decreto del salario mínimo y no se confirmó en fuente oficial. Con salario hasta 2 SMMLV los montos van en null en vez de salir mal. Cambia cuando una persona cargue la norma.

**Auxilio de transporte en el neto (11 de diciembre de 2026, issue #2).** Se cargan `auxilio_transporte` 2026 ($249.095, Decreto 1470 de 2025) y `uvt` 2026 ($52.374, Resolución DIAN 000238 de 2025) con la cifra del documento del Módulo 1 que trajo Juan José. Juan José Gil verificó las dos cifras el 11 de diciembre de 2026. `netoConAuxilio` las usa para el neto del Módulo 1. Prima, cesantías y "Lo que viene" (`eventosDePlata`) todavía no suman el auxilio y siguen en null hasta 2 SMMLV: eso queda para otra tarea, porque cambia herramientas, textos de contenido y evals. El aviso de retención es una aproximación en UVT (`UMBRAL_AVISO_RETENCION_UVT`, 137,5 UVT ≈ $7.200.000), no un cálculo.

**Pagar el mínimo se modela como diferir a 36 cuotas**, el supuesto del prototipo. El mínimo real lo da el extracto.

**Salida estructurada para leer y explicar documentos** (`output_config.format`, disponible también en Bedrock), validada otra vez con zod. Si no cumple, la ejecución queda en error y la ruta responde 502.

**La conversación de una decisión no se guarda en el servidor.** La app manda el historial en cada turno; el servidor arma el contexto con el perfil y las lecturas. Cambia si hace falta retomar una conversación en otro dispositivo.

**"Borrar todo" borra también `ai_runs` y `events`**, porque guardan lo que la persona escribió. Conserva la cuenta y `consents` como prueba de la autorización. Efecto: borrar reinicia el tope diario de gasto.

## 2026-11-15 · Luca 1.0

**El producto es Luca y la 1.0 sale del prototipo cálido.** El equipo eligió el tono cálido (maíz y tinta, Bricolage Grotesque). El prototipo es la base de flujos, no el techo del diseño: la 1.0 debe verse bastante mejor. "Luca" es nombre de trabajo.

**Luca lleva un personaje propio y una biblioteca de ilustraciones.** La moneda con tajada no puede ser el único recurso gráfico. Se toma de EZ (app anterior de Juan David) la mascota con poses, la portada ilustrada por tema y las medallas; estas últimas se ganan con la acción de cada módulo, no con un quiz.

**Sin racha diaria ni registro de gastos.** (La racha cambió el 12 de diciembre de 2026: ver "Gotas y racha".) Luca gira alrededor de las fechas de la plata de la persona ("Lo que viene"), no de entrar todos los días, y no es una central bancaria. Cambiaría si el equipo ve que hace falta un motivo de regreso diario.

**"Aprender" muestra el núcleo de 12 módulos**, no los 28 del prototipo. Un módulo con cifras sin verificar por una persona va con `publicado: false` y la app lo muestra bloqueado.

**Primero lo visual, después el contenido.** Los 12 módulos se escriben cuando el diseño de la app esté aprobado.

**Los contratos entre app y API viven en `packages/core/src/esquemas.ts`.** La app arma sus datos de muestra con esos tipos y la API responde con ellos, para que las dos se construyan en paralelo.

**La regla 8 (la IA no recomienda productos) sigue vigente.** La opción de nombrar productos de inversión como hechos espera al equipo y a un abogado.

**Proveedor de modelo sin confirmar.** Se construye contra el proveedor simulado; la propuesta es Amazon Bedrock con créditos.

## 2026-11-14 · Base técnica

**App móvil multiplataforma con Expo.** El equipo quiere una app de teléfono para iOS y Android y probarla en sus propios celulares. Expo da un solo código en TypeScript. Cambiaría si el producto termina siendo sobre todo WhatsApp o web.

**Servidor aparte (`apps/api`) en vez de rutas dentro de la app o funciones de Supabase.** La llave del modelo no puede ir en el celular y el ciclo de agente necesita Node y ejecuciones largas. Costo: una pieza más que desplegar. La opción más simple (todo dentro de Expo) se descartó a conciencia.

**SDK oficial de Anthropic, sin frameworks de agentes.** El ciclo de herramientas son unas 100 líneas propias en `ejecutar.ts`. Se usan solo funciones disponibles también en Amazon Bedrock (mensajes, streaming, herramientas), porque el proveedor de créditos no está definido. Se evita Files API, Batches, Managed Agents y búsqueda web, que Bedrock no ofrece.

**Modelo por defecto `claude-opus-5-5` con esfuerzo `medium`.** Vive en `modelos.ts`. Bajar a un modelo más barato o cambiar el esfuerzo se decide corriendo los evals contra el modelo real, no a ojo.

**Sin modo estricto en las herramientas.** No se pudo probar contra la API qué acepta el modo estricto del esquema. Cada entrada se valida con zod antes de ejecutar. Revisar cuando haya llave.

**Sin respaldo automático ante rechazos del modelo.** La API de Anthropic permite reintentar en otro modelo cuando un filtro de seguridad rechaza una solicitud, pero Bedrock no lo ofrece del lado del servidor. Por ahora un rechazo queda registrado con estado `rechazo` y la app muestra un aviso. Revisar cuando se escoja proveedor.

**Registro propio en `ai_runs` en vez de una plataforma de trazas.** Una tabla basta para costo, auditoría y evals, y los datos quedan en nuestra base. Cambiaría cuando se necesite ver trazas paso a paso o comparar prompts en una interfaz.

**`ai_runs` guarda el texto de entrada y de salida.** Hace falta para evals y para entender el uso. Es información sensible: la protege RLS y solo la escribe el servidor. Queda pendiente decidir cuánto tiempo se conserva.

**Tope de gasto por usuario y por día** (`TOPE_DIARIO_USD`, 0,50 por defecto). Evita que un error o un abuso consuma los créditos.

**Tres formas de entrar: Google, Apple o código al correo. Ninguna usa contraseña.** Lo pidió Juan David el 14 de noviembre como punto de partida. Google y Apple abren el navegador seguro del sistema y la app canjea un código de un solo uso (PKCE), así que funcionan en iOS, Android y web sin módulos nativos. Sumar otro proveedor de Supabase es una línea en `login.tsx`. Si se publica en la App Store con Google, Apple exige ofrecer también el ingreso con Apple, que ya está.

**Plata como entero en pesos.** Sin decimales, para no arrastrar errores de punto flotante.

**Una norma vencida rompe el CI a propósito.** Mostrar una cifra legal vieja es peor que un CI en rojo. Cada enero habrá que cargar el salario mínimo nuevo.

**Sin ejecución durable, memoria de usuario, búsqueda semántica, notificaciones ni panel de administración.** Dependen de decisiones de producto que no se han tomado.
