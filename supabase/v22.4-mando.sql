-- ============================================================
--  Mitopía v22.4 · Centro de mando de JROV
--  La administración se valida EN EL SERVIDOR: el sitio público no guarda
--  ninguna contraseña ni hash de JROV. Solo las cuentas que estén en la tabla
--  `admins` pueden usar las funciones adm_*.
--
--  Pégalo en Supabase → SQL Editor → New query → Run (se puede repetir sin
--  perder datos; no borra tablas, políticas ni disparadores).
--
--  Después, una sola vez, agrega la cuenta de JROV a `admins` desde el
--  SQL Editor (ese paso NO va en este archivo público):
--    insert into public.admins(id) values ('<id de la cuenta de JROV>') on conflict do nothing;
-- ============================================================

-- ---------- Quién administra ----------
create table if not exists public.admins (
  id      uuid primary key references auth.users(id) on delete cascade,
  creado  timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (select 1 from public.admins where id = auth.uid());
$$;
revoke all on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated;

create or replace function public.mitopia_exige_admin() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.es_admin() then raise exception 'Solo la administración de Mitopía puede hacer esto' using errcode = '42501'; end if;
end $$;
revoke all on function public.mitopia_exige_admin() from public, anon, authenticated;

-- ---------- Marcas de revisión ----------
alter table public.alertas  add column if not exists revisada boolean not null default false;
alter table public.reportes add column if not exists atendido boolean not null default false;

-- ---------- Suspensiones: la cuenta no puede escribir en lo compartido ----------
create table if not exists public.suspensiones (
  jugador  uuid primary key references public.perfiles(id) on delete cascade,
  hasta    timestamptz not null,
  motivo   text not null default '' check (char_length(motivo) <= 160),
  creado   timestamptz not null default now()
);
alter table public.suspensiones enable row level security;
revoke all on public.suspensiones from anon, authenticated;

create or replace function public.mitopia_suspension() returns trigger
language plpgsql security definer set search_path = public as $$
declare quien uuid; s public.suspensiones;
begin
  quien := coalesce(to_jsonb(new)->>'de', to_jsonb(new)->>'jugador')::uuid;
  select * into s from suspensiones where jugador = quien and hasta > now();
  if found then
    raise exception 'Tu cuenta está en pausa hasta el %.%', to_char(s.hasta at time zone 'America/Mexico_City', 'DD/MM/YYYY HH24:MI'),
      case when s.motivo <> '' then ' Motivo: ' || s.motivo else '' end using errcode = 'P0001';
  end if;
  return new;
end $$;
create or replace trigger zz_suspension before insert on public.muro     for each row execute function public.mitopia_suspension();
create or replace trigger zz_suspension before insert on public.regalos  for each row execute function public.mitopia_suspension();
create or replace trigger zz_suspension before insert on public.plaza    for each row execute function public.mitopia_suspension();
create or replace trigger zz_suspension before insert on public.reportes for each row execute function public.mitopia_suspension();
create or replace trigger zz_suspension before insert or update on public.records for each row execute function public.mitopia_suspension();

-- ---------- Aviso para todo el mundo ----------
create table if not exists public.avisos (
  id      bigint generated always as identity primary key,
  texto   text not null check (char_length(texto) between 1 and 200),
  tono    text not null default 'info' check (tono in ('info', 'fiesta', 'alerta')),
  desde   timestamptz not null default now(),
  hasta   timestamptz,
  creado  timestamptz not null default now()
);
alter table public.avisos enable row level security;
revoke all on public.avisos from anon, authenticated;

create or replace function public.aviso_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'texto', texto, 'tono', tono, 'hasta', hasta)
  from avisos where desde <= now() and (hasta is null or hasta > now()) order by creado desc limit 1;
$$;
revoke all on function public.aviso_vigente() from public;
grant execute on function public.aviso_vigente() to anon, authenticated;

-- ---------- Premios de JROV (Mitopuntos y objetos que llegan al jugador) ----------
create table if not exists public.premios (
  id          bigint generated always as identity primary key,
  para        uuid not null references public.perfiles(id) on delete cascade,
  mitopuntos  int  not null default 0 check (mitopuntos between 0 and 10000000),
  tipo        text check (tipo is null or tipo in ('com', 'pin', 'acc')),
  objeto      text check (objeto is null or objeto ~ '^[a-z0-9_-]{1,40}$'),
  cantidad    int  not null default 0 check (cantidad between 0 and 99),
  nota        text not null default '' check (char_length(nota) <= 120),
  creado      timestamptz not null default now(),
  reclamado   timestamptz,
  constraint premios_algo check (mitopuntos > 0 or (objeto is not null and tipo is not null and cantidad > 0))
);
create index if not exists premios_para on public.premios (para) where reclamado is null;
alter table public.premios enable row level security;
revoke all on public.premios from anon, authenticated;

create or replace function public.mis_premios() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', id, 'mitopuntos', mitopuntos, 'tipo', tipo, 'objeto', objeto, 'cantidad', cantidad, 'nota', nota, 'creado', creado) order by creado), '[]'::json)
  from premios where para = auth.uid() and reclamado is null;
$$;
revoke all on function public.mis_premios() from public, anon;
grant execute on function public.mis_premios() to authenticated;

-- Recibir: entra a la partida en la nube y se devuelve al dispositivo (igual que los regalos)
create or replace function public.reclamar_premios() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; r record; d jsonb; lista jsonb := '[]'::jsonb; mp bigint := 0; k text;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  if jsonb_typeof(d->'brushes') is distinct from 'object' then d := jsonb_set(d, '{brushes}', '{}'::jsonb); end if;
  if jsonb_typeof(d->'owned') is distinct from 'array' then d := jsonb_set(d, '{owned}', '[]'::jsonb); end if;
  for r in update premios set reclamado = now() where para = yo and reclamado is null returning mitopuntos, tipo, objeto, cantidad, nota loop
    mp := mp + r.mitopuntos;
    if r.objeto is not null and r.cantidad > 0 then
      k := case r.tipo when 'pin' then 'brushes' else 'inv' end;
      if r.tipo = 'acc' then
        if not (d->'owned') ? r.objeto then d := jsonb_set(d, '{owned}', (d->'owned') || to_jsonb(r.objeto)); end if;
      else
        d := jsonb_set(d, array[k, r.objeto], to_jsonb(coalesce((d->k->>r.objeto)::int, 0) + r.cantidad));
      end if;
    end if;
    lista := lista || jsonb_build_object('mitopuntos', r.mitopuntos, 'tipo', r.tipo, 'objeto', r.objeto, 'cantidad', r.cantidad, 'nota', r.nota);
  end loop;
  if jsonb_array_length(lista) = 0 then return json_build_object('ok', true, 'version', fila.version, 'premios', lista); end if;
  d := jsonb_set(d, '{coins}', to_jsonb(coalesce((d->>'coins')::numeric, 0) + mp));
  update partidas set datos = d, version = version + 1, actualizado = now() where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'premios', lista,
    'coins', d->'coins', 'inv', d->'inv', 'brushes', d->'brushes', 'owned', d->'owned');
end $$;
revoke all on function public.reclamar_premios() from public, anon;
grant execute on function public.reclamar_premios() to authenticated;

-- ============================================================
--  Funciones del Centro de mando (todas revisan es_admin() primero)
-- ============================================================
create or replace function public.adm_resumen() returns json
language plpgsql stable security definer set search_path = public as $$
declare hoy date := (now() at time zone 'America/Mexico_City')::date;
begin
  perform mitopia_exige_admin();
  return json_build_object(
    'jugadores',   (select count(*) from perfiles),
    'ahora',       (select count(*) from perfiles where visto > now() - interval '10 minutes'),
    'hoy',         (select count(*) from perfiles where visto > now() - interval '1 day'),
    'semana',      (select count(*) from perfiles where visto > now() - interval '7 days'),
    'nuevos_hoy',  (select count(*) from perfiles where creado > now() - interval '1 day'),
    'partidas',    (select count(*) from partidas),
    'mitopuntos',  (select coalesce(sum((datos->>'coins')::numeric), 0) from partidas),
    'regalos_hoy', (select count(*) from regalos where creado > now() - interval '1 day'),
    'mensajes_hoy',(select count(*) from muro where creado > now() - interval '1 day'),
    'records',     (select count(*) from records),
    'alertas',     (select count(*) from alertas where not revisada),
    'reportes',    (select count(*) from reportes where not atendido),
    'suspendidos', (select count(*) from suspensiones where hasta > now()),
    'premios',     (select count(*) from premios where reclamado is null),
    'tablero',     (select json_build_object('partidas', count(*), 'mitopuntos', coalesce(sum(premio), 0)) from tablero_premios where dia = hoy),
    'aviso',       aviso_vigente(),
    'serie',       (select json_agg(json_build_object('dia', g::date,
                      'nuevos', (select count(*) from perfiles where (creado at time zone 'America/Mexico_City')::date = g::date)) order by g)
                    from generate_series(hoy - 13, hoy, interval '1 day') g),
    'juegos',      (select coalesce(json_agg(x), '[]'::json) from (select juego, count(*) jugadores, max(puntos) mejor from records group by juego order by count(*) desc, juego limit 8) x));
end $$;

create or replace function public.adm_jugadores(p_busca text default '', p_orden text default 'visto', p_limite int default 60)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x), '[]'::json) from (
    select p.id, p.nick, p.nivel, p.criaturas, p.creado, p.visto, p.criatura,
           (x.datos->>'coins')::numeric as mitopuntos, x.version, x.actualizado, x.dispositivo,
           s.hasta as suspendido, s.motivo,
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
end $$;

create or replace function public.adm_jugador(p_id uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare d jsonb;
begin
  perform mitopia_exige_admin();
  select datos into d from partidas where id = p_id;
  return json_build_object(
    'perfil', (select row_to_json(p) from perfiles p where p.id = p_id),
    'partida', case when d is null then null else json_build_object(
        'mitopuntos', d->'coins', 'nivel', d->'level', 'boveda', d->'banco'->'boveda',
        'criaturas', (select coalesce(json_agg(json_build_object('nombre', e->>'name', 'especie', e->>'species')), '[]'::json) from jsonb_array_elements(coalesce(d->'pets', '[]'::jsonb)) e),
        'comida', mitopia_total_inv(d),
        'accesorios', jsonb_array_length(case when jsonb_typeof(d->'owned') = 'array' then d->'owned' else '[]'::jsonb end),
        'version', (select version from partidas where id = p_id),
        'actualizado', (select actualizado from partidas where id = p_id),
        'dispositivo', (select dispositivo from partidas where id = p_id)) end,
    'suspension', (select row_to_json(s) from suspensiones s where s.jugador = p_id and s.hasta > now()),
    'alertas', (select coalesce(json_agg(a order by a.creado desc), '[]'::json) from (select id, tipo, detalle, creado, revisada from alertas where jugador = p_id order by creado desc limit 15) a),
    'reportes', (select coalesce(json_agg(r order by r.creado desc), '[]'::json) from (select r.id, r.motivo, r.texto, r.creado, r.atendido, (select nick from perfiles where id = r.de) as de from reportes r where r.sobre = p_id order by r.creado desc limit 15) r),
    'records', (select coalesce(json_agg(x order by x.puntos desc), '[]'::json) from (select juego, puntos, fecha from records where jugador = p_id) x),
    'regalos', (select coalesce(json_agg(g order by g.creado desc), '[]'::json) from (
        select g.creado, g.objeto, g.cantidad, (select nick from perfiles where id = g.de) as de, (select nick from perfiles where id = g.para) as para
        from regalos g where g.de = p_id or g.para = p_id order by g.creado desc limit 12) g),
    'premios', (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (select mitopuntos, tipo, objeto, cantidad, nota, creado, reclamado from premios where para = p_id order by creado desc limit 12) x));
end $$;

create or replace function public.adm_suspender(p_id uuid, p_dias int, p_motivo text default '') returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  if p_id = auth.uid() then raise exception 'No puedes pausar tu propia cuenta' using errcode = 'P0001'; end if;
  if not exists (select 1 from perfiles where id = p_id) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if coalesce(p_dias, 0) <= 0 then
    delete from suspensiones where jugador = p_id;
    return json_build_object('ok', true, 'suspendido', false);
  end if;
  insert into suspensiones(jugador, hasta, motivo) values (p_id, now() + make_interval(days => least(p_dias, 3650)), left(coalesce(p_motivo, ''), 160))
  on conflict (jugador) do update set hasta = excluded.hasta, motivo = excluded.motivo, creado = now();
  delete from plaza where de = p_id;
  return json_build_object('ok', true, 'suspendido', true, 'hasta', now() + make_interval(days => least(p_dias, 3650)));
end $$;

create or replace function public.adm_premiar(p_id uuid, p_mitopuntos int, p_tipo text default null, p_objeto text default null, p_cantidad int default 0, p_nota text default '', p_todos boolean default false)
returns json language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  if coalesce(p_objeto, '') = '' then p_objeto := null; p_tipo := null; p_cantidad := 0; end if;
  if p_todos then
    insert into premios(para, mitopuntos, tipo, objeto, cantidad, nota)
    select id, greatest(0, coalesce(p_mitopuntos, 0)), p_tipo, p_objeto, greatest(0, coalesce(p_cantidad, 0)), left(coalesce(p_nota, ''), 120) from perfiles;
    get diagnostics n = row_count;
  else
    if not exists (select 1 from perfiles where id = p_id) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
    insert into premios(para, mitopuntos, tipo, objeto, cantidad, nota)
    values (p_id, greatest(0, coalesce(p_mitopuntos, 0)), p_tipo, p_objeto, greatest(0, coalesce(p_cantidad, 0)), left(coalesce(p_nota, ''), 120));
    n := 1;
  end if;
  return json_build_object('ok', true, 'enviados', n);
end $$;

create or replace function public.adm_alertas(p_todas boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (
    select a.id, a.tipo, a.detalle, a.creado, a.revisada, a.jugador, p.nick
    from alertas a left join perfiles p on p.id = a.jugador
    where p_todas or not a.revisada order by a.creado desc limit 100) x);
end $$;

create or replace function public.adm_revisar_alerta(p_id bigint default null) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  update alertas set revisada = true where (p_id is null or id = p_id) and not revisada;
  get diagnostics n = row_count;
  return json_build_object('ok', true, 'revisadas', n);
end $$;

create or replace function public.adm_reportes(p_todos boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (
    select r.id, r.motivo, r.texto, r.creado, r.atendido, r.sobre, s.nick as sobre_nick, d.nick as de_nick
    from reportes r left join perfiles s on s.id = r.sobre left join perfiles d on d.id = r.de
    where p_todos or not r.atendido order by r.creado desc limit 100) x);
end $$;

create or replace function public.adm_atender_reporte(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  update reportes set atendido = true where id = p_id;
  return json_build_object('ok', true);
end $$;

-- Mensajes recientes de la Plaza (últimos 10 min) y de los muros (últimos 3 días)
create or replace function public.adm_mensajes() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (
    select 'plaza' as donde, z.id, z.texto, z.creado, z.sala as lugar, z.de, p.nick as de_nick
      from plaza z left join perfiles p on p.id = z.de where z.tipo = 'msg'
    union all
    select 'muro', m.id, m.texto, m.creado, coalesce(q.nick, ''), m.de, p.nick
      from muro m left join perfiles p on p.id = m.de left join perfiles q on q.id = m.para
      where m.creado > now() - interval '3 days'
    order by creado desc limit 120) x);
end $$;

create or replace function public.adm_borrar_mensaje(p_donde text, p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  if p_donde = 'plaza' then delete from plaza where id = p_id;
  elsif p_donde = 'muro' then delete from muro where id = p_id;
  else raise exception 'Lugar inválido' using errcode = '22023'; end if;
  get diagnostics n = row_count;
  return json_build_object('ok', n = 1);
end $$;

create or replace function public.adm_records(p_juego text default '') returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x), '[]'::json) from (
    select r.juego, r.puntos, r.fecha, r.jugador, p.nick,
           rank() over (partition by r.juego order by r.puntos desc) as lugar
    from records r left join perfiles p on p.id = r.jugador
    where coalesce(p_juego, '') = '' or r.juego = p_juego
    order by r.juego, r.puntos desc limit 400) x where coalesce(p_juego, '') <> '' or x.lugar <= 3);
end $$;

create or replace function public.adm_borrar_record(p_jugador uuid, p_juego text) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  delete from records where jugador = p_jugador and juego = p_juego;
  get diagnostics n = row_count;
  return json_build_object('ok', n = 1);
end $$;

create or replace function public.adm_aviso(p_texto text, p_tono text default 'info', p_horas int default 0) returns json
language plpgsql security definer set search_path = public as $$
declare t text := btrim(coalesce(p_texto, ''));
begin
  perform mitopia_exige_admin();
  update avisos set hasta = now() where hasta is null or hasta > now();
  if t = '' then return json_build_object('ok', true, 'aviso', null); end if;
  insert into avisos(texto, tono, hasta) values (left(t, 200), case when p_tono in ('info', 'fiesta', 'alerta') then p_tono else 'info' end,
    case when coalesce(p_horas, 0) > 0 then now() + make_interval(hours => least(p_horas, 24 * 60)) end);
  return json_build_object('ok', true, 'aviso', aviso_vigente());
end $$;

create or replace function public.adm_avisos() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (select id, texto, tono, desde, hasta, creado from avisos order by creado desc limit 10) x);
end $$;

do $$ declare f text; begin
  foreach f in array array['adm_resumen()', 'adm_jugadores(text, text, int)', 'adm_jugador(uuid)', 'adm_suspender(uuid, int, text)',
    'adm_premiar(uuid, int, text, text, int, text, boolean)', 'adm_alertas(boolean)', 'adm_revisar_alerta(bigint)', 'adm_reportes(boolean)',
    'adm_atender_reporte(bigint)', 'adm_mensajes()', 'adm_borrar_mensaje(text, bigint)', 'adm_records(text)', 'adm_borrar_record(uuid, text)',
    'adm_aviso(text, text, int)', 'adm_avisos()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
