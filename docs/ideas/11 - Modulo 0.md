# 11 - Módulo 0: Lo básico

> **Propuesta para el equipo.** Juan David pidió el Módulo 0 y aprobó el plan el 9 de diciembre de 2026. Este documento espera su visto bueno y la revisión de Juanjo, que arma el Módulo 1. Hasta entonces nada de esto está construido.

Fecha de corte: 9 de diciembre de 2026.

## 1. Por qué existe

Hoy lo primero que hace Luca después de la autorización de datos es pedir el desprendible (`(bienvenida)/conocerte.tsx`). Buscarlo toma tiempo y entregarlo se siente como regalar la información financiera a una app que la persona acaba de conocer. El equipo ya lo había marcado como el supuesto más riesgoso: "La persona no quiere subir un documento" (`04 - Propuesta AI First.md`), y la investigación dice que la gente desconfía cuando le piden claves o le venden algo (`02 - Dolores y necesidades.md`, C5).

El Módulo 0 da valor antes de pedir nada:

- No usa IA y no pide datos. Todo pasa con un personaje ficticio, y las cuentas son deterministas, hechas en `packages/core`.
- Es muy visual e interactivo. Cada lección tiene su propia escena de fondo y al menos un ejercicio para tocar.
- Termina en una invitación, no en un muro: "tus números son otros; si me los muestras, las próximas lecciones son sobre ti".

## 2. Qué no es

El currículo dice "no propongo un módulo cero de teoría al inicio" (`10 - Curriculo completo.md`, sección 2), con la evidencia de Kaiser y Menkhoff (2017) y Drexler y otros (2014): un bloque de conceptos al principio no funciona. El mismo documento lo presenta como inferencia propia, no como decisión del equipo. Esta propuesta lo respeta de tres formas:

1. **No hay definiciones para memorizar.** Cada concepto aparece como una decisión de Valentina que la persona predice antes de ver la respuesta.
2. **Lo "justo a tiempo" sigue igual.** Los módulos marcados con ★ en el currículo presentan el concepto otra vez, con los números de la persona. El Módulo 0 es un primer contacto, no la lección oficial.
3. **El motivo es la confianza, no la teoría.** El Módulo 0 existe para que la persona vea qué hace Luca antes de entregarle un documento.

## 3. El personaje

**Valentina**, la persona foco de la investigación: 24 años, primer empleo formal, sin deudas. Gana **$4.200.000**, el mismo salario de ejemplo del Módulo 2 (`SALARIO_EJEMPLO`), y a su cuenta le llegan **$3.864.000**. La diferencia queda abierta a propósito: explicarla es el trabajo del Módulo 1.

Las escenas no dibujan a Valentina. Muestran sus cosas y sus lugares (el sobre del pago, la nevera, el celular), con Luca acompañando. Así no hace falta crear un segundo personaje.

## 4. Cómo es cada lección

Sigue la anatomía de `docs/investigacion/08` §2, adaptada a que todavía no hay datos de la persona:

| Momento | En el Módulo 0 |
|---|---|
| Gancho | Un número de Valentina y una pregunta |
| Predicción | La persona apuesta antes de ver la respuesta (deslizar, escoger u ordenar) |
| Revelación | Ve el resultado y puede mover las piezas |
| Regla | Una frase para llevarse |
| Decisión y compromiso | Solo en la lección 6, y es de la persona: ubicar su desprendible |

Cada lección dura entre 2 y 3 minutos, de 5 a 7 pasos. Son 6 lecciones, entre 15 y 20 minutos en total. Se pueden hacer en varias sesiones y saltar en cualquier momento.

**Dos tipos de paso nuevos** se suman a los ocho que ya existen (`packages/core/src/esquemas.ts`):

- **`clasificar`:** la persona arrastra tarjetas a una de dos cajas y cada tarjeta tiene su caja correcta. Para VoiceOver, cada tarjeta tiene dos botones.
- **`simular`:** la persona mueve un deslizador y ve el resultado cambiar en vivo, con cifras que ruedan y barras que crecen. El cálculo vive en `core` y el paso lo nombra por un id, así que el contenido no hace cuentas.

Juanjo puede usar los dos en el Módulo 1.

## 5. Las seis lecciones

Las cifras de abajo salen de las funciones de `core` (`costoPrestamo`, `netoDelMes`) o de la fórmula de interés compuesto que se va a agregar ahí. Al construir, el contenido las calcula en vez de escribirlas a mano, como pasa en el Módulo 2. **Las tasas de las lecciones 3, 4 y 5 son supuestos redondos, y la pantalla dice que son de ejemplo**: 10 % efectivo anual para el ahorro, 28 % efectivo anual para el préstamo y 5 % anual de inflación. No son cifras oficiales ni una promesa de rentabilidad.

### Lección 1. Lo que entra y lo que sale

- **Escena:** el día de pago, con el sobre abierto sobre la mesa.
- **Concepto:** flujo de plata: lo que entra, lo que sale y lo que queda.

| Paso | Tipo | Contenido |
|---|---|---|
| 1 | idea | "Es el primer día de pago de Valentina: le llegan $3.864.000. ¿A dónde se va?" |
| 2 | clasificar | Sus gastos del mes en dos cajas, **fijo** o **cambia**: arriendo $1.200.000, celular e internet $150.000 y transporte $250.000 son fijos; mercado $600.000, salidas $400.000 y domicilios $300.000 cambian |
| 3 | estimar | "¿Cuánto le queda al final del mes?" La respuesta es $964.000 |
| 4 | idea | Lo que cambia es donde está la decisión: casi todo lo que le queda depende de los gastos que cambian |
| 5 | regla | "Lo que queda no es lo que sobra: es lo que decides." |

### Lección 2. Cada peso sirve una vez

- **Escena:** el celular con notificaciones de domicilios y una vitrina.
- **Concepto:** necesidad y gusto, y costo de oportunidad.

| Paso | Tipo | Contenido |
|---|---|---|
| 1 | idea | "Valentina pide doce domicilios al mes, unos tres por semana. Cada uno le cuesta $25.000." |
| 2 | clasificar | **Lo necesito** o **lo quiero**: mercado, arriendo, el tercer domicilio de la semana, zapatos para el trabajo, una suscripción que no usa |
| 3 | estimar | "¿Cuánto suman los domicilios en un año?" La respuesta es $3.600.000 |
| 4 | comparar | Dos caminos para el mismo año: seguir igual, o un domicilio a la semana y lo demás a un viaje |
| 5 | regla | "Escoger algo es dejar de escoger otra cosa." |

La lección no regaña: los gustos están bien. El punto es verlos antes de decidir.

### Lección 3. La plata que crece

- **Escena:** un tarro con una matica que crece, la misma metáfora de Luca de semilla a árbol.
- **Concepto:** interés compuesto, en su versión de ahorro.

| Paso | Tipo | Contenido |
|---|---|---|
| 1 | idea | "Valentina decide guardar $100.000 al mes." |
| 2 | estimar | "¿Cuánto tendrá en 10 años?" Ella pone $12.000.000; con el supuesto del 10 % llega a $19.986.386 |
| 3 | simular | Desliza los años, de 1 a 20: a los 20 años ha puesto $24.000.000 y tiene $71.825.923 |
| 4 | opcion_multiple | Valentina guarda de los 25 a los 35 y para. Su prima Laura guarda lo mismo de los 35 a los 45. A los 45, ¿quién tiene más? Valentina: $51.839.538 contra $19.986.386, con la misma plata puesta ($12.000.000) |
| 5 | regla | "Empezar temprano pesa más que guardar mucho." |

### Lección 4. La plata que cobra

- **Escena:** un celular nuevo en su caja, con la etiqueta de "cuotas desde…".
- **Concepto:** el mismo interés compuesto, en contra, y el costo total.

| Paso | Tipo | Contenido |
|---|---|---|
| 1 | idea | "Valentina quiere un celular de $1.800.000. La tienda le ofrece cuotas." |
| 2 | opcion_multiple | "¿Qué miras primero para decidir?" (la cuota, el total, el número de cuotas). Si escoge la cuota, la lección le muestra por qué no basta |
| 3 | comparar | De contado: $1.800.000. A 12 cuotas de $171.029: $2.052.348. A 36 cuotas de $71.512: $2.574.432 |
| 4 | idea | La cuota más pequeña es el celular más caro: a 36 cuotas paga $774.432 de intereses |
| 5 | regla | "Mira el total, no la cuota." |

Esta lección no explica la tasa efectiva anual ni la usura: eso es del módulo 5, el costo de la deuda.

### Lección 5. Los precios suben

- **Escena:** un corrientazo servido y la caja registradora.
- **Concepto:** inflación y poder de compra.

| Paso | Tipo | Contenido |
|---|---|---|
| 1 | idea | "El almuerzo de Valentina cuesta $18.000." |
| 2 | estimar | "¿Cuánto costará en 5 años?" Con el supuesto del 5 %: $22.973 |
| 3 | simular | Desliza los años: un $1.000.000 guardado debajo del colchón compra en 5 años lo que hoy compran $783.526, y en 10 años lo que compran $613.913 |
| 4 | idea | Por eso guardar sin más no basta: la plata quieta pierde. Qué hacer con ella es tema de los módulos de colchón e inversión |
| 5 | regla | "Guardar no es lo mismo que proteger." |

No se nombra ningún producto ni entidad (regla 8 de IA, que aquí también aplica).

### Lección 6. Tus números son otros

- **Escena:** Luca sostiene una lupa frente a un desprendible genérico, sin datos.
- **Concepto:** juntar todo y el puente al Módulo 1.

| Paso | Tipo | Contenido |
|---|---|---|
| 1 | opcion_multiple | Tres situaciones nuevas, cada una con la regla que aplica (por ejemplo, "un televisor a 48 cuotas sin cuota inicial" corresponde a "mira el total, no la cuota") |
| 2 | idea | "Valentina gana $4.200.000 y le llegan $3.864.000. ¿Y a ti? Tu contrato, tu sueldo y tus descuentos son otros." |
| 3 | idea | Qué hace Luca con tu desprendible: lee cada línea, te explica en palabras simples a dónde va tu plata y calcula tus fechas (prima, cesantías). Qué promete: nunca te pide claves del banco, no vende tus datos y lo borras cuando quieras |
| 4 | accion | "Ubica tu último desprendible: el correo de nómina, el portal de tu empresa o una foto. Solo ubícalo, no tienes que subirlo." Se comprueba con "Ya sé dónde está" |

La medalla del módulo se gana con esta acción, como en los demás módulos.

## 6. La transición

Aparece al terminar la lección 6 y también cuando la persona toca "Saltar" en cualquier lección:

> Cada contrato, cada sueldo y cada deuda es distinto. Con tus números, lo que sigue es sobre ti: tu prima, tus fechas, tus decisiones.

Debajo va la promesa de datos en tres líneas: qué guarda Luca, que nunca pide claves y que todo se borra desde Configuración. Luego hay tres caminos:

1. **Subir mi desprendible.** Sigue el camino de hoy: `leyendo` y `confirmar`.
2. **Contarte mis números.** Salario, día de pago, fecha de ingreso y empresa, con los mismos campos que ya usa `confirmar`.
3. **Después.** Entra a la app. Luca vuelve a ofrecerlo desde Inicio, sin insistir.

Los tres terminan en `preguntas` y `listo`, que ya existen, y dejan guardado que la bienvenida terminó. Hoy eso se deduce de que exista un salario, y por eso quien escoge "Prefiero contarte yo" vuelve a la pantalla de inicio cada vez que abre la app.

## 7. El límite con el Módulo 1

Para que Juanjo diseñe el Módulo 1 sin repetir:

| | Módulo 0 (esta propuesta) | Módulo 1, Mi desprendible (Juanjo) |
|---|---|---|
| Datos | De Valentina, ficticios | Los de la persona, de su documento |
| IA | No | Sí, el primer módulo AI-first |
| Conceptos | Flujo (T8), necesidad y gusto, costo de oportunidad (T4), interés compuesto (T1), costo total (T7) e inflación (T2), todos a nivel de intuición | Bruto y neto, salud y pensión, auxilio de transporte, otros descuentos, comisiones y horas extra, lo que no se ve (prima, cesantías, vacaciones) |
| Cierra con | "Ubica tu último desprendible" | "Explica cada línea de tu desprendible y anota tu neto fijo mensual" |

**Lo que el Módulo 0 no toca:** nada del desprendible. Ni bruto y neto, ni aportes, ni auxilio, ni prestaciones. La única mención es la diferencia entre $4.200.000 y $3.864.000, y queda sin explicar a propósito.

**Lo que el Módulo 1 puede dar por sabido:**

- Que la persona conoce a Valentina. Puede abrir con "¿recuerdas que a Valentina le llegaban $3.864.000 de $4.200.000? Veamos el tuyo".
- Las palabras flujo, fijo y variable, y costo total.
- Que la persona ya ubicó su desprendible, o decidió no hacerlo todavía. El Módulo 1 necesita un camino para quien no lo subió (con Valentina, o con los números que contó).
- Los pasos `clasificar` y `simular`.

**Lo que se mantiene:** los ★ del currículo. Interés compuesto e inflación se presentan formalmente en I1, costo de oportunidad en G1, costo total en S1, y patrimonio y flujo en G2, cada uno con los números de la persona.

## 8. Lo que falta decidir

1. **El nombre en la app.** La propuesta es "Lo básico".
2. **Las escenas.** Son 6 ilustraciones nuevas, más la portada y la medalla `00-lo-basico`, en el estilo grabado de `DESIGN.md`. Se generan con el flujo de la biblioteca (`docs/marca/direccion-1.0/fuente`) después de confirmar el cupo de Codex.
3. **Si cuenta para el crecimiento de Luca.** La propuesta es que no: el crecimiento sigue contando los módulos del 1 al 12.
4. **Cómo medirlo.** Se registran tres eventos: terminar el Módulo 0, saltarlo y el camino escogido en la transición. La pregunta es si sube la proporción de personas que llegan a dar sus números.
