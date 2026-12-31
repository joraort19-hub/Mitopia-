-- Mitopía 33.0 · Mitopía de puertas abiertas
-- 1) Saber, antes de crear la cuenta, si el nombre ya es de alguien en el Mundo en línea.
-- 2) La prueba con personas: quien entra por el enlace de la prueba cuenta cómo le fue. Sin cuenta y sin nombre.
-- Se puede correr de nuevo: no borra nada. Va después de v27.1.3-celular.sql, que enciende pg_cron.

create or replace function public.nombre_libre(p_nick text) returns boolean
language sql stable security definer set search_path = public as $$
  select not mitopia_nick_reservado(p_nick) and not exists (select 1 from perfiles where lower(nick) = lower(btrim(p_nick)));
$$;

create table if not exists public.opiniones (
  id         bigint generated always as identity primary key,
  creada     timestamptz not null default now(),
  version    text not null default '',
  aparato    text not null check (aparato in ('iphone', 'ipad', 'android', 'compu', 'otro')),
  ancho      int  not null check (ancho between 0 and 10000),                 -- de la pantalla, en px
  hizo       text[] not null default '{}',                                    -- hasta dónde llegó: adopta, come, tierra, juega, cuenta
  entendio   text not null check (entendio in ('si', 'mas-o-menos', 'no')),
  facil      text not null check (facil in ('si', 'mas-o-menos', 'no')),
  volveria   text not null check (volveria in ('si', 'tal-vez', 'no')),
  gusto      text not null default '' check (char_length(gusto) <= 600),
  confundio  text not null default '' check (char_length(confundio) <= 600)
);
alter table public.opiniones enable row level security;
revoke all on public.opiniones from anon, authenticated;

-- Fuera lo que pudiera decir quién es alguien: correos, enlaces y números largos.
create or replace function public.mitopia_sin_senas(p text) returns text
language sql immutable set search_path = public as $$
  select left(btrim(regexp_replace(coalesce(p, ''), '\S+@\S+|https?://\S+|\d[\d ()-]{6,}\d', '…', 'gi')), 600);
$$;

create or replace function public.deja_opinion(p_entendio text, p_facil text, p_volveria text, p_gusto text default '', p_confundio text default '',
  p_aparato text default 'otro', p_ancho int default 0, p_hizo text[] default '{}', p_version text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  -- es una prueba con pocas personas: cien al día sobran, y así nadie llena la tabla
  if (select count(*) from opiniones where creada > now() - interval '1 day') >= 100 then
    raise exception 'Hoy ya llegaron muchas opiniones. Vuelve mañana.' using errcode = 'P0001'; end if;
  insert into opiniones(entendio, facil, volveria, gusto, confundio, aparato, ancho, hizo, version)
  values (p_entendio, p_facil, p_volveria, mitopia_sin_senas(p_gusto), mitopia_sin_senas(p_confundio), p_aparato, greatest(0, least(coalesce(p_ancho, 0), 10000)),
          (select coalesce(array_agg(paso), '{}') from unnest(array['adopta', 'come', 'tierra', 'juega', 'cuenta']) paso where paso = any(p_hizo)),
          coalesce(substring(p_version from '^\d{1,3}\.\d{1,3}'), ''));
end $$;

create or replace function public.adm_opiniones() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(o order by o.creada desc), '[]'::json) from (select * from opiniones order by creada desc limit 200) o);
end $$;

create or replace function public.adm_opinion_quitar(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  delete from opiniones where id = p_id;
end $$;

-- Las opiniones se borran a los 180 días, como dice el Aviso de privacidad. A las 9:00 de la universal (3:00 en el Centro de México).
select cron.schedule('mitopia-opiniones', '0 9 * * *', $$delete from public.opiniones where creada < now() - interval '180 days'$$);

do $$ declare f text; begin
  execute 'revoke all on function public.mitopia_sin_senas(text) from public, anon, authenticated';
  foreach f in array array['adm_opiniones()', 'adm_opinion_quitar(bigint)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['nombre_libre(text)', 'deja_opinion(text, text, text, text, text, text, int, text[], text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
