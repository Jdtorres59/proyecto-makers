-- Fin de la bienvenida (Módulo 0, docs/ideas/11 §6). Antes se deducía de que hubiera salario guardado,
-- y quien escogía contar sus números o seguir sin ellos volvía a la bienvenida cada vez.

alter table public.profiles add column onboarded_at timestamptz;

-- Quien ya tiene salario guardado ya pasó la bienvenida: los testers actuales no vuelven a verla.
update public.profiles p
set onboarded_at = f.updated_at
from public.financial_profiles f
where f.user_id = p.id and f.salary is not null;

-- La API la escribe con la llave secreta. Desde la app, el dueño solo puede cambiar esta columna de su fila.
revoke update on public.profiles from anon, authenticated;
grant update (onboarded_at) on public.profiles to authenticated;

create policy "marcar mi bienvenida" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
