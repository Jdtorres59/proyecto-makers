-- Gamificación del Módulo 1 (issue #7): gotas, racha y el saldo de agua del freemium futuro.
-- Las cuentas viven en packages/core/src/gamificacion.ts. Solo la API escribe aquí (con la llave secreta, que salta RLS):
-- si la app pudiera insertar, cualquiera se inventaría gotas. Desde la app cada persona solo lee lo suyo.

-- Movimientos de gotas. Solo suman (amount > 0): equivocarse no cuesta gotas.
-- La clave única (user_id, kind, ref) hace idempotente la suma: repetir una lección o reintentar la llamada no suma dos veces.
--   kind 'leccion': ref es el id de la lección; amount = pasos acertados + la de la lección (detail guarda el desglose).
--   kind 'reto' y 'reto_perfecto': ref es el id del módulo (reto final, issue #9).
create table public.drop_movements (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('leccion', 'reto', 'reto_perfecto')),
  ref text not null check (length(ref) between 1 and 200),
  amount integer not null check (amount > 0),
  detail jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, kind, ref)
);
create index drop_movements_user_created_idx on public.drop_movements (user_id, created_at desc);

-- Días con al menos una lección terminada, en hora de Colombia (America/Bogota). La racha se calcula con ellos en core.
-- Una fila por día: terminar varias lecciones el mismo día cuenta una vez.
create table public.activity_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- Saldos por persona. drops_balance lo mantiene el trigger de drop_movements, en la misma transacción del movimiento.
-- water_balance es el agua del freemium futuro: empieza y se queda en 0 mientras la monetización esté apagada.
create table public.wallets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  drops_balance integer not null default 0 check (drops_balance >= 0),
  water_balance integer not null default 0 check (water_balance >= 0),
  updated_at timestamptz not null default now()
);

create function public.sumar_gotas() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.wallets (user_id, drops_balance) values (new.user_id, new.amount)
  on conflict (user_id) do update
    set drops_balance = public.wallets.drops_balance + excluded.drops_balance, updated_at = now();
  return new;
end;
$$;

-- Solo como trigger, no desde la API.
revoke execute on function public.sumar_gotas() from public, anon, authenticated;

create trigger drop_movements_sumar
  after insert on public.drop_movements
  for each row execute function public.sumar_gotas();

alter table public.drop_movements enable row level security;
alter table public.activity_days enable row level security;
alter table public.wallets enable row level security;

-- Sin políticas de escritura y sin permisos: desde la app no se puede crear, cambiar ni borrar nada de esto.
revoke insert, update, delete, truncate on public.drop_movements, public.activity_days, public.wallets from anon, authenticated;

-- (select auth.uid()) se evalúa una vez por consulta y no una vez por fila.
create policy "leer mis gotas" on public.drop_movements
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "leer mis días" on public.activity_days
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "leer mis saldos" on public.wallets
  for select to authenticated using ((select auth.uid()) = user_id);
