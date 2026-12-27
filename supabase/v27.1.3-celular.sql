-- ============================================================
--  Mitopía v27.1 · Avisos en el celular de JROV
--  (opción 29 del Centro de mando, aprobada por JROV el 27 de diciembre de 2026)
--
--  Cada mañana a las 8, un resumen; y al momento, un aviso si alguien reporta algo grave (acoso o datos personales).
--
--  Cómo viaja un aviso: aquí se anota en celular_envios con un pase de un solo uso, y pg_net despierta con ese pase a la
--  función «avisa-celular» (supabase/functions/avisa-celular). Ella canjea el pase por el aviso y los dispositivos, lo cifra,
--  lo entrega al servicio de avisos de cada navegador y regresa a decir cómo le fue. Así no hay ninguna clave que copiar a
--  mano entre la base y la función, y quien la llame sin un pase no consigue nada.
--
--  Los avisos no llevan nombres: se leen en la pantalla bloqueada.
--
--  Va después de v27.1.2-centro.sql. Se puede repetir sin perder datos.
-- ============================================================

-- pg_net hace llamadas desde la base y pg_cron trabaja a su hora. Supabase las trae apagadas; un Postgres de pruebas no las
-- tiene (ahí las simula herramientas/prueba-nube/stub.sql).
do $$ declare e record; begin
  for e in select name from pg_available_extensions where name in ('pg_net', 'pg_cron') and installed_version is null loop
    execute format('create extension %I with schema %I', e.name, case e.name when 'pg_net' then 'extensions' else 'pg_catalog' end);
  end loop;
end $$;

-- ---------- 1) Dónde avisar ----------
create table if not exists public.celulares (
  id        bigint generated always as identity primary key,
  endpoint  text not null unique,                      -- la dirección que dio el servicio de avisos de ese navegador
  p256dh    text not null,                             -- con esto se cifra: solo ese dispositivo puede leer el aviso
  auth      text not null,
  nombre    text not null check (char_length(nombre) between 1 and 60),
  centro    text not null,                             -- la dirección del Centro de mando, para abrirlo al tocar el aviso
  creado    timestamptz not null default now(),
  entregado timestamptz,                               -- el último aviso que aceptó su servicio
  fallo     int                                        -- con qué código rechazó el último, si lo rechazó
);
alter table public.celulares enable row level security;
revoke all on public.celulares from anon, authenticated;

create table if not exists public.celular_envios (
  pase      uuid primary key default gen_random_uuid(),
  tipo      text not null check (tipo in ('resumen', 'grave', 'prueba')),
  titulo    text not null,
  cuerpo    text not null,
  pestana   text not null,
  creado    timestamptz not null default now(),
  recogido  timestamptz,
  entregado timestamptz
);
alter table public.celular_envios enable row level security;
revoke all on public.celular_envios from anon, authenticated;

-- La llave con la que se firman los avisos. La crea el navegador de JROV la primera vez que los activa y se guarda cifrada
-- en Vault: { publica, privada }.
create or replace function public.mitopia_llave_de_avisos() returns json
language sql stable security definer set search_path = public as $$
  select decrypted_secret::json from vault.decrypted_secrets where name = 'mitopia_avisos';
$$;

create or replace function public.adm_celular() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return json_build_object(
    'llave',    mitopia_llave_de_avisos()->>'publica',
    'aparatos', (select coalesce(json_agg(json_build_object('id', id, 'endpoint', endpoint, 'nombre', nombre, 'creado', creado, 'entregado', entregado, 'fallo', fallo) order by creado), '[]'::json) from celulares),
    'ultimo',   (select json_build_object('tipo', tipo, 'creado', creado, 'entregado', entregado) from celular_envios order by creado desc limit 1));
end $$;

-- Guarda la llave si todavía no hay; si ya hay, vale la primera (cambiarla dejaría mudos a los dispositivos ya activados).
create or replace function public.adm_celular_llave(p_publica text, p_privada jsonb) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  if p_publica !~ '^[A-Za-z0-9_-]{87}$' or p_privada->>'crv' is distinct from 'P-256' or p_privada->>'d' is null then
    raise exception 'La llave de los avisos llegó incompleta. Vuelve a intentarlo.' using errcode = 'P0001';
  end if;
  if mitopia_llave_de_avisos() is null then
    perform vault.create_secret(json_build_object('publica', p_publica, 'privada', p_privada)::text, 'mitopia_avisos', 'Firma los avisos que llegan al celular de JROV');
  end if;
  return adm_celular();
end $$;

create or replace function public.adm_celular_guardar(p_endpoint text, p_llave text, p_secreto text, p_nombre text, p_centro text) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  -- solo los servicios de avisos de los navegadores: la función no debe llamar a ninguna otra dirección
  if p_endpoint !~ '^https://([a-z0-9-]+\.)+(googleapis|google|mozilla|windows|apple)\.com/' or char_length(p_endpoint) > 1000 then
    raise exception 'Este navegador usa un servicio de avisos que Mitopía no conoce.' using errcode = 'P0001';
  end if;
  if p_llave !~ '^[A-Za-z0-9_-]{87}$' or p_secreto !~ '^[A-Za-z0-9_-]{22}$' or p_centro !~ '^https://[^\s#]+/mando\.html$' then
    raise exception 'El navegador no dio todo lo que hace falta para avisarte. Vuelve a intentarlo.' using errcode = 'P0001';
  end if;
  if (select count(*) from celulares where endpoint <> p_endpoint) >= 10 then
    raise exception 'Ya hay 10 dispositivos con avisos. Quita uno antes de agregar otro.' using errcode = 'P0001';
  end if;
  insert into celulares(endpoint, p256dh, auth, nombre, centro) values (p_endpoint, p_llave, p_secreto, left(p_nombre, 60), p_centro)
    on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, nombre = excluded.nombre, centro = excluded.centro;
  return adm_celular();
end $$;

create or replace function public.adm_celular_quitar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  delete from celulares where id = p_id;
  return adm_celular();
end $$;

-- ---------- 2) Mandar un aviso ----------
create or replace function public.mitopia_avisa_al_celular(p_tipo text, p_titulo text, p_cuerpo text, p_pestana text) returns void
language plpgsql security definer set search_path = public as $$
declare el_pase uuid;
begin
  if not exists (select 1 from celulares) then return; end if;
  delete from celular_envios where creado < now() - interval '30 days';
  insert into celular_envios(tipo, titulo, cuerpo, pestana) values (p_tipo, p_titulo, p_cuerpo, p_pestana) returning pase into el_pase;
  perform net.http_post(url := 'https://ntzaoynxuwxyavcnwwal.supabase.co/functions/v1/avisa-celular',
                        body := jsonb_build_object('pase', el_pase), timeout_milliseconds := 15000);
end $$;

create or replace function public.adm_celular_prueba() returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  if not exists (select 1 from celulares) then raise exception 'Todavía no hay ningún dispositivo con avisos.' using errcode = 'P0001'; end if;
  perform mitopia_avisa_al_celular('prueba', 'Aviso de prueba', 'Así te van a llegar los avisos de Mitopía.', 'salud');
  return adm_celular();
end $$;

-- La función canjea el pase: una vez y en los primeros diez minutos.
create or replace function public.celular_recoge(p_pase uuid) returns json
language plpgsql security definer set search_path = public as $$
declare e public.celular_envios;
begin
  update celular_envios set recogido = now() where pase = p_pase and recogido is null and creado > now() - interval '10 minutes' returning * into e;
  if e.pase is null then return null; end if;
  return json_build_object('tipo', e.tipo, 'titulo', e.titulo, 'cuerpo', e.cuerpo, 'pestana', e.pestana, 'llave', mitopia_llave_de_avisos(),
    'aparatos', (select coalesce(json_agg(json_build_object('id', id, 'endpoint', endpoint, 'p256dh', p256dh, 'auth', auth, 'centro', centro)), '[]'::json) from celulares));
end $$;

-- Y regresa a decir qué contestó cada servicio: [{ id, estado }]. 404 y 410 quieren decir que ese dispositivo ya no existe.
create or replace function public.celular_entrega(p_pase uuid, p_resultados jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  update celular_envios set entregado = now() where pase = p_pase and entregado is null and recogido > now() - interval '10 minutes';
  if not found then return; end if;
  delete from celulares c using jsonb_to_recordset(p_resultados) as r(id bigint, estado int) where c.id = r.id and r.estado in (404, 410);
  update celulares c set entregado = case when r.estado between 200 and 299 then now() else c.entregado end,
                         fallo     = case when r.estado between 200 and 299 then null else r.estado end
    from jsonb_to_recordset(p_resultados) as r(id bigint, estado int) where c.id = r.id;
end $$;

-- ---------- 3) El resumen de cada mañana ----------
create or replace function public.mitopia_cuantos(p_n bigint, p_uno text, p_varios text) returns text
language sql immutable set search_path = public as $$ select to_char(p_n, 'FM999,999,990') || ' ' || case when p_n = 1 then p_uno else p_varios end $$;

create or replace function public.mitopia_avisa_el_resumen() returns void
language plpgsql security definer set search_path = public as $$
declare
  desde     timestamptz := now() - interval '1 day';
  activos   bigint := (select count(*) from perfiles where visto  > desde and id not in (select id from admins));
  nuevos    bigint := (select count(*) from perfiles where creado > desde and id not in (select id from admins));
  reportes  bigint := (select count(*) from public.reportes where not atendido);
  alertas   bigint := (select count(*) from public.alertas where not revisada);
  recados   bigint := (select count(*) from buzon where creado > desde);
  errores   bigint := (select coalesce(sum(n), 0) from errores_sitio where dia = mitopia_hoy() - 1);
begin
  perform mitopia_avisa_al_celular('resumen', 'Mitopía esta mañana', concat_ws(E'\n',
    'En 24 horas: ' || mitopia_cuantos(activos, 'jugador', 'jugadores') || ' y ' || mitopia_cuantos(nuevos, 'cuenta nueva', 'cuentas nuevas') || '.',
    'Por revisar: ' || coalesce(nullif(concat_ws(' y ', case when reportes > 0 then mitopia_cuantos(reportes, 'reporte', 'reportes') end,
                                                        case when alertas  > 0 then mitopia_cuantos(alertas,  'alerta',  'alertas')  end), ''), 'nada') || '.',
    case when recados > 0 then 'En el buzón: ' || mitopia_cuantos(recados, 'recado nuevo', 'recados nuevos') || '.' end,
    case when errores > 0 then 'Ayer: '        || mitopia_cuantos(errores, 'error en las páginas', 'errores en las páginas') || '.' end),
    case when reportes + alertas > 0 then 'moderacion' else 'resumen' end);
end $$;

-- pg_cron usa la hora universal: las 14:00 son las 8:00 en la Ciudad de México, todo el año (desde 2022 no cambia de horario).
select cron.schedule('mitopia-resumen', '0 14 * * *', 'select public.mitopia_avisa_el_resumen()');

-- ---------- 4) El aviso inmediato de un reporte grave ----------
-- Seis por hora como mucho: si alguien reporta sin parar, el celular no suena sin parar. Los demás esperan en la cola.
create or replace function public.mitopia_reporte_grave() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from celular_envios where tipo = 'grave' and creado > now() - interval '1 hour') < 6 then
    perform mitopia_avisa_al_celular('grave', 'Reporte grave en Mitopía',
      case new.motivo when 'acoso' then 'Alguien avisó de acoso o burlas.' else 'Alguien avisó que se piden o se comparten datos personales.' end || ' Te espera en Moderación.', 'moderacion');
  end if;
  return null;
exception when others then
  raise warning 'No salió el aviso de un reporte grave: %', sqlerrm;          -- el reporte entra aunque el aviso falle
  return null;
end $$;
create or replace trigger zz_reporte_grave after insert on public.reportes for each row
  when (new.motivo in ('acoso', 'datos_personales')) execute function public.mitopia_reporte_grave();

-- ---------- Permisos ----------
do $$ declare f text; begin
  -- piezas internas: nadie las llama desde el navegador
  foreach f in array array['mitopia_llave_de_avisos()', 'mitopia_avisa_al_celular(text, text, text, text)', 'mitopia_cuantos(bigint, text, text)', 'mitopia_avisa_el_resumen()', 'mitopia_reporte_grave()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['adm_celular()', 'adm_celular_llave(text, jsonb)', 'adm_celular_guardar(text, text, text, text, text)', 'adm_celular_quitar(bigint)', 'adm_celular_prueba()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  -- las llama la función «avisa-celular», que no tiene cuenta: el pase es su permiso
  foreach f in array array['celular_recoge(uuid)', 'celular_entrega(uuid, jsonb)'] loop
    execute format('revoke all on function public.%s from public, authenticated', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;
