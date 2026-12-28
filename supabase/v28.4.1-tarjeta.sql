-- Mitopía v28.4 · Tarjeta de viajero: al tocar un nombre se ve su avatar, su marco, sus medallas y su tierra favorita.
--
-- Agrega a `perfiles` la columna `tarjeta`, que cada quien llena con lo suyo al conectarse. Nada de lo que trae es texto
-- libre: son claves de un catálogo, cifras y el nombre de una tierra, y lo que no tenga esa forma no se guarda.
--
-- No borra datos. Se puede correr varias veces. Córrelo ANTES de publicar la v28.4 del sitio: el sitio nuevo escribe en
-- esa columna al conectar una cuenta. El sitio anterior sigue funcionando igual.

create or replace function public.mitopia_tarjeta_valida(p jsonb) returns boolean
language sql immutable set search_path = public as $$
  select p is null or (
    jsonb_typeof(p) = 'object'
    and p - array['avatar', 'marco', 'medallas', 'tierra', 'fama'] = '{}'::jsonb
    and coalesce(p ->> 'avatar', '') ~ '^[a-z0-9_-]{0,40}$'
    and coalesce(p ->> 'marco', '') ~ '^[a-z0-9_-]{0,40}$'
    and coalesce(p ->> 'medallas', '') ~ '^[0-3]{0,40}$'
    and coalesce(p ->> 'tierra', '') ~ '^[a-z]{0,20}$'
    and coalesce(p ->> 'fama', '0') ~ '^[0-4]$'
  );
$$;
-- la usa la revisión de la tabla, así que quien escribe su perfil tiene que poder llamarla
revoke all on function public.mitopia_tarjeta_valida(jsonb) from public;
grant execute on function public.mitopia_tarjeta_valida(jsonb) to authenticated;

alter table public.perfiles add column if not exists tarjeta jsonb;
alter table public.perfiles drop constraint if exists perfiles_tarjeta_valida;
alter table public.perfiles add constraint perfiles_tarjeta_valida check (public.mitopia_tarjeta_valida(tarjeta));

grant insert (tarjeta), update (tarjeta) on public.perfiles to authenticated;
