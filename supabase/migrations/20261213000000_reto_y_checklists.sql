-- Reto final y checklist del Módulo 1 (issue #9). Solo la API escribe aquí (con la llave secreta, que salta RLS):
-- las rondas deciden las gotas del reto y si la app pudiera insertarlas, cualquiera se inventaría un "5 de 5 a la
-- primera". Desde la app cada persona solo lee lo suyo.

-- Rondas del reto final de un módulo, apruebe o no. La ronda 1 es la primera que la persona manda de ese reto:
-- de ahí sale el extra de "5 de 5 a la primera" (gotasDelReto en core). Las gotas van en drop_movements.
create table public.challenge_rounds (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  module_id text not null check (length(module_id) between 1 and 100),
  round integer not null check (round >= 1),
  correct integer not null check (correct >= 0),
  total integer not null check (total >= 1 and correct <= total),
  passed boolean not null,
  created_at timestamptz not null default now()
);
create index challenge_rounds_user_module_idx on public.challenge_rounds (user_id, module_id);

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
revoke insert, update, delete, truncate on public.challenge_rounds, public.saved_checklists from anon, authenticated;

-- (select auth.uid()) se evalúa una vez por consulta y no una vez por fila.
create policy "leer mis rondas del reto" on public.challenge_rounds
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "leer mis listas guardadas" on public.saved_checklists
  for select to authenticated using ((select auth.uid()) = user_id);
