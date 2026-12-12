-- Evidencia de uso de un módulo para el pitch (issue #10). Una fila.
--
-- Cómo correrla: en el editor SQL de Supabase (rol postgres, que ve a todas las personas) o con psql. No es una vista
-- ni se aplica como migración: así no queda nada que `authenticated` pueda leer de otras personas.
-- Para otro módulo, cambia el id en `parametros`.
--
-- Qué significa cada cifra (eventos de `events`; contrato en `EventoDeUso` de packages/core):
-- - empezaron: personas con al menos un `leccion_terminada` del módulo. No hay evento de "abrió la lección" y
--   `lesson_progress` no guarda el módulo, así que empezar = terminar al menos una lección.
-- - terminaron: personas con `modulo_terminado` del módulo (todas sus lecciones terminadas, la primera vez).
-- - aciertos: solo la primera vez que cada persona termina cada lección (`repetida` = false), porque repasar
--   sabiendo la respuesta infla la cifra. `aciertos_por_leccion` es el promedio de respuestas acertadas por lección y
--   `pct_aciertos` = suma de aciertos ÷ suma de intentos (respuestas a pasos calificados; ver core/medicion.ts).
-- - predicción: la primera `prediccion_neto` de cada persona en el módulo. diferencia = predicho − real, en pesos y
--   en % del real. Negativa: creían que les llegaba menos. `desfase_*` es la distancia sin signo (qué tan lejos).
with parametros as (select 'desprendible'::text as modulo),
eventos as (
  select e.user_id, e.name, e.properties, e.created_at
  from public.events e, parametros p
  where e.properties ->> 'modulo' = p.modulo
),
lecciones as (
  select user_id, (properties ->> 'aciertos')::int as aciertos, (properties ->> 'intentos')::int as intentos,
         (properties ->> 'segundos')::int as segundos
  from eventos
  where name = 'leccion_terminada' and coalesce((properties ->> 'repetida')::boolean, false) = false
),
predicciones as (
  select distinct on (user_id) user_id, (properties ->> 'predicho')::bigint as predicho, (properties ->> 'real')::bigint as real
  from eventos
  where name = 'prediccion_neto' and (properties ->> 'real')::bigint > 0
  order by user_id, created_at
)
select
  (select modulo from parametros) as modulo,
  (select count(distinct user_id) from eventos where name = 'leccion_terminada') as empezaron,
  (select count(distinct user_id) from eventos where name = 'modulo_terminado') as terminaron,
  (select round(100.0 * count(distinct t.user_id) / nullif(count(distinct l.user_id), 0), 1)
     from (select user_id from eventos where name = 'leccion_terminada') l
     left join (select user_id from eventos where name = 'modulo_terminado') t using (user_id)) as pct_terminaron,
  (select count(*) from lecciones) as lecciones_primera_vez,
  (select round(avg(aciertos), 1) from lecciones) as aciertos_por_leccion,
  (select round(100.0 * sum(aciertos) / nullif(sum(intentos), 0), 1) from lecciones) as pct_aciertos,
  (select round(avg(segundos) / 60.0, 1) from lecciones) as minutos_por_leccion,
  (select count(*) from predicciones) as predijeron,
  (select round(avg(predicho - real)) from predicciones) as diferencia_pesos,
  (select round(avg(100.0 * (predicho - real) / real), 1) from predicciones) as diferencia_pct,
  (select round(avg(abs(predicho - real))) from predicciones) as desfase_pesos,
  (select round(avg(100.0 * abs(predicho - real) / real), 1) from predicciones) as desfase_pct,
  (select count(*) from predicciones where predicho < real) as predijeron_menos;
