-- Reto final y checklist del Módulo 1 (issue #9). Solo la API escribe aquí (con la llave secreta, que salta RLS):
-- las rondas deciden las gotas del reto y si la app pudiera insertarlas, cualquiera se inventaría un "5 de 5 a la
-- primera". Desde la app cada persona solo lee lo suyo.

-- Rondas del reto final de un módulo. La API abre una al tocar "Empezar el reto" (POST /retos/:id/empezar), con
-- correct, passed y finished_at en null, y la cierra al calificarla (POST /retos/:id/aprobar). Una ronda empezada
-- cuenta aunque nunca se cierre: el extra de "5 de 5 a la primera" (gotasDelReto en core) solo vale en la ronda 1.
-- total y required (preguntas y umbral para aprobar) se copian del contenido al empezar. Las gotas van en drop_movements.
create table public.challenge_rounds (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  module_id text not null check (length(module_id) between 1 and 100),
  round integer not null check (round >= 1),
  total integer not null check (total >= 1),
  required integer not null check (required between 1 and total),
  correct integer,
  passed boolean,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  -- Un número por ronda: dos rondas empezadas a la vez no pueden ser las dos la primera.
  unique (user_id, module_id, round),
  -- Abierta: todo en null. Cerrada: todo lleno, y passed es exactamente "correct llega al umbral".
  check (
    (correct is null and passed is null and finished_at is null)
    or (correct between 0 and total and passed = (correct >= required) and finished_at is not null)
  )
);

-- Listas para revisar cada mes (paso checklist) que la persona guardó en su perfil ("Guardar en mi perfil").
-- Se guarda que la guardó, no el estado de cada ítem: los ítems viven en packages/contenido.
create table public.saved_checklists (
  user_id uuid not null references auth.users (id) on delete cascade,
  checklist_id text not null check (checklist_id ~ '^[a-z0-9-]{1,100}$'),
  saved_at timestamptz not null default now(),
  primary key (user_id, checklist_id)
);

alter table public.challenge_rounds enable row level security;
alter table public.saved_checklists enable row level security;

-- Sin políticas de escritura y sin permisos: desde la app no se puede crear, cambiar ni borrar nada de esto.
revoke insert, update, delete, truncate, references, trigger on public.challenge_rounds, public.saved_checklists from anon, authenticated;

-- (select auth.uid()) se evalúa una vez por consulta y no una vez por fila.
create policy "leer mis rondas del reto" on public.challenge_rounds
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "leer mis listas guardadas" on public.saved_checklists
  for select to authenticated using ((select auth.uid()) = user_id);

-- Las medallas de los módulos con reto las da solo la API al aprobarlo. La app nunca insertó en medals directo
-- (todo pasa por POST /progreso y /retos/:id/aprobar, con la llave secreta), así que se quita ese permiso: con él,
-- cualquiera con sesión podía darse "Desprendible desbloqueado" sin el reto. Leer y borrar las suyas sigue igual.
drop policy "registrar mis medallas" on public.medals;
-- TRUNCATE salta RLS: tampoco se deja (lo mismo vale para las demás tablas de antes; queda anotado en estado.md).
revoke insert, update, truncate, references, trigger on public.medals from anon, authenticated;
