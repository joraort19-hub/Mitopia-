-- Mitopía v24.5 · Centro de mando: bloquear temporalmente y eliminar jugadores; comidas especiales fuera de ruedas y viajeros.
-- Sin DROP. Se puede volver a correr.

-- 1) Bloqueo temporal: una suspensión con bloqueo = true además deja la cuenta sin poder jugar (pantalla de bloqueo).
alter table public.suspensiones add column if not exists bloqueo boolean not null default false;

-- una pausa normal (adm_suspender) deja de ser bloqueo; adm_bloquear la marca después
create or replace function public.adm_suspender(p_id uuid, p_dias integer, p_motivo text default ''::text)
returns json language plpgsql security definer set search_path to 'public' as $function$
begin
  perform mitopia_exige_admin();
  if p_id = auth.uid() then raise exception 'No puedes pausar tu propia cuenta' using errcode = 'P0001'; end if;
  if not exists (select 1 from perfiles where id = p_id) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if coalesce(p_dias, 0) <= 0 then
    delete from suspensiones where jugador = p_id;
    return json_build_object('ok', true, 'suspendido', false);
  end if;
  insert into suspensiones(jugador, hasta, motivo, bloqueo) values (p_id, now() + make_interval(days => least(p_dias, 3650)), left(coalesce(p_motivo, ''), 160), false)
  on conflict (jugador) do update set hasta = excluded.hasta, motivo = excluded.motivo, creado = now(), bloqueo = false;
  delete from plaza where de = p_id;
  return json_build_object('ok', true, 'suspendido', true, 'hasta', now() + make_interval(days => least(p_dias, 3650)));
end $function$;

create or replace function public.adm_bloquear(p_id uuid, p_dias integer, p_motivo text default '')
returns json language plpgsql security definer set search_path to 'public' as $$
declare r json;
begin
  perform mitopia_exige_admin();
  if exists (select 1 from admins where id = p_id) then raise exception 'No se puede bloquear una cuenta de administración' using errcode = 'P0001'; end if;
  r := adm_suspender(p_id, p_dias, p_motivo);
  if coalesce(p_dias, 0) > 0 then update suspensiones set bloqueo = true where jugador = p_id; end if;
  return json_build_object('ok', true, 'bloqueado', coalesce(p_dias, 0) > 0, 'hasta', r->'hasta');
end $$;

-- el propio jugador consulta si está bloqueado (para mostrar la pantalla de bloqueo)
create or replace function public.mi_bloqueo()
returns json language sql stable security definer set search_path to 'public' as $$
  select coalesce((select json_build_object('bloqueado', true, 'hasta', s.hasta, 'motivo', s.motivo)
                   from suspensiones s where s.jugador = auth.uid() and s.bloqueo and s.hasta > now()),
                  json_build_object('bloqueado', false));
$$;

-- 2) Eliminar jugador: borra la cuenta y, en cascada, todo lo suyo. Queda constancia en eliminados.
create table if not exists public.eliminados (
  id uuid primary key, nick text, por uuid, motivo text, cuando timestamptz not null default now());
alter table public.eliminados enable row level security;

create or replace function public.adm_eliminar_jugador(p_id uuid, p_confirma text, p_motivo text default '')
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_nick text;
begin
  perform mitopia_exige_admin();
  if p_id = auth.uid() then raise exception 'No puedes eliminar tu propia cuenta' using errcode = 'P0001'; end if;
  if exists (select 1 from admins where id = p_id) then raise exception 'No se puede eliminar una cuenta de administración' using errcode = 'P0001'; end if;
  select nick into v_nick from perfiles where id = p_id;
  if v_nick is null then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if coalesce(p_confirma, '') <> v_nick then raise exception 'Para eliminar escribe el nombre exacto del jugador' using errcode = 'P0001'; end if;
  insert into eliminados(id, nick, por, motivo) values (p_id, v_nick, auth.uid(), left(coalesce(p_motivo, ''), 160))
  on conflict (id) do update set cuando = now(), por = excluded.por, motivo = excluded.motivo;
  delete from auth.users where id = p_id;
  return json_build_object('ok', true, 'nick', v_nick);
end $$;

revoke all on function public.adm_bloquear(uuid, integer, text) from public, anon;
revoke all on function public.adm_eliminar_jugador(uuid, text, text) from public, anon;
revoke all on function public.mi_bloqueo() from public, anon;
grant execute on function public.adm_bloquear(uuid, integer, text) to authenticated;
grant execute on function public.adm_eliminar_jugador(uuid, text, text) to authenticated;
grant execute on function public.mi_bloqueo() to authenticated;

-- la lista de jugadores dice si la pausa es un bloqueo
create or replace function public.adm_jugadores(p_busca text default ''::text, p_orden text default 'visto'::text, p_limite integer default 60)
returns json language plpgsql stable security definer set search_path to 'public' as $function$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x), '[]'::json) from (
    select p.id, p.nick, p.nivel, p.criaturas, p.creado, p.visto, p.criatura,
           (x.datos->>'coins')::numeric as mitopuntos, x.version, x.actualizado, x.dispositivo,
           s.hasta as suspendido, s.motivo, coalesce(s.bloqueo, false) as bloqueado,
           (select count(*) from alertas a where a.jugador = p.id and not a.revisada) as alertas,
           (select count(*) from reportes r where r.sobre = p.id and not r.atendido) as reportes,
           exists (select 1 from admins ad where ad.id = p.id) as admin
    from perfiles p
    left join partidas x on x.id = p.id
    left join suspensiones s on s.jugador = p.id and s.hasta > now()
    where coalesce(p_busca, '') = '' or p.nick ilike '%' || replace(replace(p_busca, '%', ''), '_', '') || '%'
    order by case when p_orden = 'mitopuntos' then (x.datos->>'coins')::numeric end desc nulls last,
             case when p_orden = 'nivel' then p.nivel end desc,
             case when p_orden = 'nuevos' then p.creado end desc,
             p.visto desc
    limit greatest(1, least(coalesce(p_limite, 60), 200))) x);
end $function$;

-- 3) Comidas especiales (Ambrosía y Néctar estelar): ya no salen en las ruedas ni con los viajeros.
do $$
declare f text; n text;
begin
  foreach n in array array['rueda_girar', 'mundo_accion'] loop
    select pg_get_functiondef(p.oid) into f from pg_proc p where p.proname = n and p.pronamespace = 'public'::regnamespace;
    if f is not null and (position('''ambrosia'', ' in f) > 0 or position('''nectar'', ' in f) > 0 or position('''ambrosia'',' in f) > 0 or position('''nectar'',' in f) > 0) then
      f := replace(replace(f, '''ambrosia'', ', ''), '''nectar'', ', '');
      f := replace(replace(f, '''ambrosia'',', ''), '''nectar'',', '');
      f := replace(f, 'obj := ''ambrosia''; cant := 3;', 'obj := ''ambrosia''; cant := 1;');
      execute f;
    end if;
  end loop;
end $$;
