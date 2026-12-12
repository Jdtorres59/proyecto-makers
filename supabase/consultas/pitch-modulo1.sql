-- Evidencia de uso de un módulo para el pitch (issue #10). Una fila.
--
-- Cómo correrla: en el editor SQL de Supabase (rol postgres, que ve a todas las personas) o con psql. No es una vista
-- ni se aplica como migración: así no queda nada que `authenticated` pueda leer de otras personas.
--
-- Parámetros (CTE `parametros`):
-- - modulo: id del módulo. Por defecto `desprendible`.
-- - desde: solo eventos desde esa fecha (null = todos).
-- - excluir: user_id a dejar fuera, p. ej. las cuentas del equipo ('{}' = nadie).
-- - leccion_prediccion: la lección cuya predicción se resume (null = todas). Si `lecciones_con_prediccion` sale
--   mayor que 1, el módulo tiene varias preguntas de predicción y conviene fijar una para no mezclarlas.
--
-- Qué significa cada cifra (eventos de `events`; contrato en `EventoDeUso` de packages/core):
-- - empezaron: personas con al menos un `leccion_terminada` válido del módulo. No hay evento de "abrió la lección" y
--   `lesson_progress` no guarda el módulo, así que empezar = terminar al menos una lección.
-- - terminaron: personas con `modulo_terminado` del módulo (todas sus lecciones terminadas, la primera vez).
-- - aciertos: solo la primera vez que cada persona termina cada lección. Se toma el primer `leccion_terminada` con
--   `repetida` = false por persona y lección (dos teléfonos, o un fallo de red y volver a abrir, pueden mandar dos).
--   `aciertos_por_leccion` es el promedio de respuestas acertadas por lección y `pct_aciertos` = suma de aciertos ÷
--   suma de intentos (respuestas a pasos calificados; ver core/medicion.ts).
-- - minutos: mediana por lección (una lección abierta y olvidada no la mueve) y promedio de las que duran 1 hora o menos.
-- - predicción: la primera `prediccion_neto` de cada persona en cada lección. `real` es la respuesta del paso: el neto
--   del EJEMPLO de la lección, no el neto de la persona. diferencia = predicho − real, en pesos y en % del real.
--   Negativa: creían que el neto era menor. `desfase_*` es la distancia sin signo (qué tan lejos).
--
-- Las propiedades llegan del teléfono y cualquiera puede escribir lo que quiera en sus filas: un valor de otro tipo,
-- negativo o incoherente (más aciertos que intentos) se ignora en vez de tumbar la consulta. Los `case` garantizan que
-- se revise el tipo antes de convertir.
with parametros as (
  select 'desprendible'::text as modulo,
         null::timestamptz as desde,
         '{}'::uuid[] as excluir,
         null::text as leccion_prediccion
),
eventos as (
  select e.user_id, e.name, e.properties, e.created_at
  from public.events e, parametros p
  where e.properties ->> 'modulo' = p.modulo
    and (p.desde is null or e.created_at >= p.desde)
    and not (e.user_id = any (p.excluir))
),
-- Cada propiedad como número (o booleano) solo si es de ese tipo en el JSON; si no, null.
leidos as (
  select user_id, name, created_at,
         case when jsonb_typeof(properties -> 'leccion') = 'string' then properties ->> 'leccion' end as leccion,
         case when jsonb_typeof(properties -> 'aciertos') = 'number' then (properties ->> 'aciertos')::numeric end as aciertos,
         case when jsonb_typeof(properties -> 'intentos') = 'number' then (properties ->> 'intentos')::numeric end as intentos,
         case when jsonb_typeof(properties -> 'segundos') = 'number' then (properties ->> 'segundos')::numeric end as segundos,
         case when jsonb_typeof(properties -> 'repetida') = 'boolean' then (properties ->> 'repetida')::boolean end as repetida,
         case when jsonb_typeof(properties -> 'predicho') = 'number' then (properties ->> 'predicho')::numeric end as predicho,
         case when jsonb_typeof(properties -> 'real') = 'number' then (properties ->> 'real')::numeric end as real
  from eventos
),
terminadas as (
  select * from leidos
  where name = 'leccion_terminada' and leccion is not null
    and aciertos >= 0 and intentos >= aciertos and segundos >= 0 and repetida is not null
),
lecciones as (
  select distinct on (user_id, leccion) user_id, leccion, aciertos, intentos, segundos
  from terminadas
  where repetida = false
  order by user_id, leccion, created_at
),
predicciones as (
  select distinct on (l.user_id, l.leccion) l.user_id, l.leccion, l.predicho, l.real
  from leidos l, parametros p
  where l.name = 'prediccion_neto' and l.leccion is not null and l.predicho >= 0 and l.real > 0
    and (p.leccion_prediccion is null or l.leccion = p.leccion_prediccion)
  order by l.user_id, l.leccion, l.created_at
),
personas as (
  select (select count(distinct user_id) from terminadas) as empezaron,
         (select count(distinct t.user_id) from terminadas t
            where exists (select 1 from eventos m where m.name = 'modulo_terminado' and m.user_id = t.user_id)) as terminaron_de_los_que_empezaron,
         (select count(distinct user_id) from eventos where name = 'modulo_terminado') as terminaron
)
select
  (select modulo from parametros) as modulo,
  personas.empezaron,
  personas.terminaron,
  round(100.0 * personas.terminaron_de_los_que_empezaron / nullif(personas.empezaron, 0), 1) as pct_terminaron,
  (select count(*) from lecciones) as lecciones_primera_vez,
  (select round(avg(aciertos), 1) from lecciones) as aciertos_por_leccion,
  (select round(100.0 * sum(aciertos) / nullif(sum(intentos), 0), 1) from lecciones) as pct_aciertos,
  (select round((percentile_cont(0.5) within group (order by segundos) / 60.0)::numeric, 1) from lecciones) as minutos_mediana,
  (select round(avg(segundos) / 60.0, 1) from lecciones where segundos <= 3600) as minutos_promedio_hasta_1h,
  (select count(distinct leccion) from predicciones) as lecciones_con_prediccion,
  (select count(*) from predicciones) as predicciones,
  (select round(avg(predicho - real)) from predicciones) as diferencia_pesos,
  (select round(avg(100.0 * (predicho - real) / real), 1) from predicciones) as diferencia_pct,
  (select round(avg(abs(predicho - real))) from predicciones) as desfase_pesos,
  (select round(avg(100.0 * abs(predicho - real) / real), 1) from predicciones) as desfase_pct,
  (select count(*) from predicciones where predicho < real) as predijeron_menos
from personas;
