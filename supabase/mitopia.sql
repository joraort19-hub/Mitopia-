-- ============================================================
--  Mitopía en línea · base de datos para Supabase (v21.1)
--  Pégalo completo en Supabase → SQL Editor → New query → Run.
--  Se puede volver a ejecutar sin perder datos.
-- ============================================================

-- ---------- Perfiles públicos ----------
create table if not exists public.perfiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nick       text not null,
  nivel      int  not null default 1  check (nivel between 1 and 999),
  criatura   jsonb,
  criaturas  int  not null default 0 check (criaturas between 0 and 999),
  lema       text not null default '' check (char_length(lema) <= 80),
  pagina     text not null default '' check (char_length(pagina) <= 60),
  creado     timestamptz not null default now(),
  visto      timestamptz not null default now(),
  constraint perfiles_nick_forma check (char_length(nick) between 2 and 20 and nick !~ '[<>&"''`\x00-\x1f]'),
  constraint perfiles_criatura_tam check (criatura is null or pg_column_size(criatura) <= 4000)
);
create unique index if not exists perfiles_nick_unico on public.perfiles (lower(nick));
create index if not exists perfiles_visto on public.perfiles (visto desc);

-- ---------- Muro de cada jugador (libro de visitas) ----------
create table if not exists public.muro (
  id      bigint generated always as identity primary key,
  para    uuid not null references public.perfiles(id) on delete cascade,
  de      uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  texto   text not null check (char_length(texto) between 1 and 160),
  creado  timestamptz not null default now()
);
create index if not exists muro_para on public.muro (para, creado desc);

-- ---------- Regalos entre jugadores ----------
create table if not exists public.regalos (
  id         bigint generated always as identity primary key,
  de         uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  para       uuid not null references public.perfiles(id) on delete cascade,
  objeto     text not null check (objeto ~ '^[a-z0-9_-]{1,40}$'),
  cantidad   int  not null default 1 check (cantidad between 1 and 5),
  nota       text not null default '' check (char_length(nota) <= 80),
  creado     timestamptz not null default now(),
  reclamado  timestamptz,
  constraint regalos_no_a_si_mismo check (de <> para)
);
create index if not exists regalos_para on public.regalos (para) where reclamado is null;

-- ---------- Salón de la fama mundial ----------
create table if not exists public.records (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  juego    text not null check (juego ~ '^[a-z0-9_-]{1,30}$'),
  puntos   int  not null check (puntos between 0 and 1000000),
  fecha    timestamptz not null default now(),
  primary key (jugador, juego)
);
create index if not exists records_juego on public.records (juego, puntos desc);

-- ---------- Reportes (los revisa la administración en el panel de Supabase) ----------
create table if not exists public.reportes (
  id      bigint generated always as identity primary key,
  de      uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  sobre   uuid not null references public.perfiles(id) on delete cascade,
  motivo  text not null check (motivo in ('groserias','datos_personales','acoso','spam','otro')),
  texto   text not null default '' check (char_length(texto) <= 300),
  creado  timestamptz not null default now()
);

-- ============================================================
--  Seguridad: cada quien solo escribe lo suyo
-- ============================================================
alter table public.perfiles enable row level security;
alter table public.muro     enable row level security;
alter table public.regalos  enable row level security;
alter table public.records  enable row level security;
alter table public.reportes enable row level security;

drop policy if exists "perfiles: todos leen"        on public.perfiles;
drop policy if exists "perfiles: crear el propio"   on public.perfiles;
drop policy if exists "perfiles: editar el propio"  on public.perfiles;
create policy "perfiles: todos leen"       on public.perfiles for select using (true);
create policy "perfiles: crear el propio"  on public.perfiles for insert to authenticated with check (id = auth.uid());
create policy "perfiles: editar el propio" on public.perfiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "muro: todos leen"            on public.muro;
drop policy if exists "muro: escribir como uno"     on public.muro;
drop policy if exists "muro: borrar lo propio"      on public.muro;
create policy "muro: todos leen"        on public.muro for select using (true);
create policy "muro: escribir como uno" on public.muro for insert to authenticated with check (de = auth.uid());
create policy "muro: borrar lo propio"  on public.muro for delete to authenticated using (de = auth.uid() or para = auth.uid());

drop policy if exists "regalos: ver los míos"       on public.regalos;
drop policy if exists "regalos: enviar como uno"    on public.regalos;
create policy "regalos: ver los míos"    on public.regalos for select to authenticated using (de = auth.uid() or para = auth.uid());
create policy "regalos: enviar como uno" on public.regalos for insert to authenticated with check (de = auth.uid() and reclamado is null);

drop policy if exists "records: todos leen"         on public.records;
drop policy if exists "records: subir el propio"    on public.records;
drop policy if exists "records: mejorar el propio"  on public.records;
create policy "records: todos leen"        on public.records for select using (true);
create policy "records: subir el propio"   on public.records for insert to authenticated with check (jugador = auth.uid());
create policy "records: mejorar el propio" on public.records for update to authenticated using (jugador = auth.uid()) with check (jugador = auth.uid());

drop policy if exists "reportes: enviar"            on public.reportes;
create policy "reportes: enviar" on public.reportes for insert to authenticated with check (de = auth.uid());

revoke all on public.perfiles, public.muro, public.regalos, public.records, public.reportes from anon, authenticated;
grant select on public.perfiles, public.muro, public.records to anon, authenticated;
grant insert (id, nick, nivel, criatura, criaturas, lema, pagina), update (id, nick, nivel, criatura, criaturas, lema, pagina, visto) on public.perfiles to authenticated;
grant insert (para, texto), delete on public.muro to authenticated;
grant select, insert (para, objeto, cantidad, nota) on public.regalos to authenticated;
grant insert (jugador, juego, puntos), update (jugador, juego, puntos, fecha) on public.records to authenticated;
grant insert (sobre, motivo, texto) on public.reportes to authenticated;

-- ============================================================
--  Reglas automáticas (límites contra abusos)
-- ============================================================
create or replace function public.mitopia_limites() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if tg_table_name = 'muro' then
    select count(*) into n from public.muro where de = new.de and creado > now() - interval '30 seconds';
    if n >= 2 then raise exception 'Espera un poquito antes de escribir otra vez.' using errcode = 'P0001'; end if;
    select count(*) into n from public.muro where de = new.de and creado > now() - interval '1 day';
    if n >= 60 then raise exception 'Ya escribiste mucho hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
    new.creado := now();
  elsif tg_table_name = 'regalos' then
    select count(*) into n from public.regalos where de = new.de and creado > now() - interval '1 day';
    if n >= 15 then raise exception 'Ya enviaste 15 regalos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
    new.creado := now(); new.reclamado := null;
  elsif tg_table_name = 'reportes' then
    select count(*) into n from public.reportes where de = new.de and creado > now() - interval '1 hour';
    if n >= 10 then raise exception 'Demasiados reportes seguidos.' using errcode = 'P0001'; end if;
    new.creado := now();
  elsif tg_table_name = 'records' then
    if tg_op = 'UPDATE' and new.puntos <= old.puntos then return null; end if;  -- solo se guarda si mejora
    new.fecha := now();
  elsif tg_table_name = 'perfiles' then
    if tg_op = 'UPDATE' then new.creado := old.creado; end if;
    new.visto := now();
  end if;
  return new;
end $$;

drop trigger if exists muro_limites     on public.muro;
drop trigger if exists regalos_limites  on public.regalos;
drop trigger if exists reportes_limites on public.reportes;
drop trigger if exists records_limites  on public.records;
drop trigger if exists perfiles_limites on public.perfiles;
create trigger muro_limites     before insert on public.muro     for each row execute function public.mitopia_limites();
create trigger regalos_limites  before insert on public.regalos  for each row execute function public.mitopia_limites();
create trigger reportes_limites before insert on public.reportes for each row execute function public.mitopia_limites();
create trigger records_limites  before insert or update on public.records for each row execute function public.mitopia_limites();
create trigger perfiles_limites before insert or update on public.perfiles for each row execute function public.mitopia_limites();

-- Contadores para la portada del mundo en línea
create or replace function public.mitopia_resumen() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'jugadores', (select count(*) from public.perfiles),
    'hoy',       (select count(*) from public.perfiles where visto > now() - interval '1 day'),
    'mensajes',  (select count(*) from public.muro where creado > now() - interval '1 day'));
$$;
grant execute on function public.mitopia_resumen() to anon, authenticated;

-- ============================================================
--  v21.1 · Partida en la nube, récords y regalos verificados, Plaza verificada
-- ============================================================

-- ---------- Partida completa de cada jugador ----------
create table if not exists public.partidas (
  id           uuid primary key references public.perfiles(id) on delete cascade,
  datos        jsonb not null,
  cuenta       jsonb not null,
  version      int  not null default 1,
  actualizado  timestamptz not null default now(),
  dispositivo  text not null default '' check (char_length(dispositivo) <= 60),
  constraint partidas_tam check (pg_column_size(datos) <= 3000000)
);
alter table public.partidas enable row level security;
drop policy if exists "partidas: solo la propia" on public.partidas;
create policy "partidas: solo la propia" on public.partidas for select to authenticated using (id = auth.uid());
revoke all on public.partidas from anon, authenticated;
grant select on public.partidas to authenticated;

-- Alertas para la administración (saltos raros de Mitopuntos u objetos, récords imposibles)
create table if not exists public.alertas (
  id       bigint generated always as identity primary key,
  jugador  uuid references public.perfiles(id) on delete cascade,
  tipo     text not null,
  detalle  jsonb,
  creado   timestamptz not null default now()
);
alter table public.alertas enable row level security;
revoke all on public.alertas from anon, authenticated;

create or replace function public.mitopia_total_inv(d jsonb) returns bigint
language sql immutable as $$
  select coalesce(sum(case when jsonb_typeof(v) = 'number' then (v)::text::numeric else 0 end), 0)::bigint
  from jsonb_each(coalesce(d->'inv', '{}'::jsonb)) as t(k, v);
$$;

-- Guardar la partida: solo si nadie más la cambió desde la versión que tiene el dispositivo
create or replace function public.guardar_partida(p_datos jsonb, p_cuenta jsonb, p_version int, p_dispositivo text default '')
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; minutos numeric; dm numeric; di numeric;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if jsonb_typeof(p_datos) <> 'object' or jsonb_typeof(p_datos->'pets') <> 'array' or jsonb_typeof(p_datos->'coins') <> 'number' then
    raise exception 'Partida con forma inválida' using errcode = '22023'; end if;
  if (p_cuenta->>'nick') is null or lower(p_cuenta->>'nick') <> (select lower(nick) from perfiles where id = yo) then
    raise exception 'La cuenta no coincide con el perfil' using errcode = '22023'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then
    if p_version <> 0 then return json_build_object('ok', false, 'version', 0); end if;
    insert into partidas(id, datos, cuenta, version, dispositivo) values (yo, p_datos, p_cuenta, 1, left(coalesce(p_dispositivo,''), 60));
    return json_build_object('ok', true, 'version', 1);
  end if;
  if fila.version <> p_version then return json_build_object('ok', false, 'version', fila.version, 'actualizado', fila.actualizado); end if;
  -- saltos raros: se guardan, pero quedan anotados para revisión
  minutos := greatest(1, extract(epoch from now() - fila.actualizado) / 60);
  dm := (p_datos->>'coins')::numeric - coalesce((fila.datos->>'coins')::numeric, 0);
  di := mitopia_total_inv(p_datos) - mitopia_total_inv(fila.datos);
  -- (v22.2) Mitopuntos: la economía se multiplicó ×100; el primer guardado tras la migración no cuenta como salto
  if coalesce(fila.datos->>'eco', '') <> '100' and coalesce(p_datos->>'eco', '') = '100' then dm := 0; end if;
  if dm > 2000000 + 200000 * minutos or di > 200 + 20 * minutos then
    insert into alertas(jugador, tipo, detalle) values (yo, 'salto', json_build_object('monedas', dm, 'objetos', di, 'minutos', round(minutos))::jsonb);
  end if;
  update partidas set datos = p_datos, cuenta = p_cuenta, version = fila.version + 1, actualizado = now(), dispositivo = left(coalesce(p_dispositivo,''), 60) where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1);
end $$;
revoke all on function public.guardar_partida(jsonb, jsonb, int, text) from public, anon;
grant execute on function public.guardar_partida(jsonb, jsonb, int, text) to authenticated;

-- ---------- (v22.2) Gran Tablero: el premio del cofre se sortea en el servidor, una vez al día por cuenta ----------
create table if not exists public.tablero_premios (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  dia      date not null,
  premio   int  not null check (premio in (10000, 20000, 50000, 80000, 100000)),
  lugar    int  not null check (lugar between 1 and 4),
  cobrado  boolean not null default false,
  creado   timestamptz not null default now(),
  primary key (jugador, dia)
);
alter table public.tablero_premios enable row level security;
revoke all on public.tablero_premios from anon, authenticated;

create or replace function public.tablero_premio(p_lugar int) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := (now() at time zone 'America/Mexico_City')::date; f public.tablero_premios;
        w int[]; n numeric; i int := 1; premios int[] := array[10000, 20000, 50000, 80000, 100000];
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into f from tablero_premios where jugador = yo and dia = hoy;
  if found then return json_build_object('premio', f.premio, 'cobrado', f.cobrado, 'nuevo', false); end if;
  p_lugar := greatest(1, least(4, coalesce(p_lugar, 4)));
  w := case p_lugar when 1 then array[30, 30, 22, 12, 6] when 2 then array[42, 30, 16, 8, 4] when 3 then array[48, 30, 13, 6, 3] else array[52, 30, 11, 5, 2] end;
  n := random() * 100;
  while i < 5 and n >= w[i] loop n := n - w[i]; i := i + 1; end loop;
  insert into tablero_premios(jugador, dia, premio, lugar) values (yo, hoy, premios[i], p_lugar);
  return json_build_object('premio', premios[i], 'cobrado', false, 'nuevo', true);
end $$;

create or replace function public.tablero_cobrar() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := (now() at time zone 'America/Mexico_City')::date; n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  update tablero_premios set cobrado = true where jugador = yo and dia = hoy and not cobrado;
  get diagnostics n = row_count;
  if n = 0 then insert into alertas(jugador, tipo, detalle) values (yo, 'tablero', json_build_object('dia', hoy)::jsonb); end if;
  return json_build_object('ok', n = 1);
end $$;
revoke all on function public.tablero_premio(int) from public, anon;
revoke all on function public.tablero_cobrar() from public, anon;
grant execute on function public.tablero_premio(int) to authenticated;
grant execute on function public.tablero_cobrar() to authenticated;

-- ---------- Regalos verificados contra la partida en la nube ----------
revoke insert on public.regalos from authenticated;
drop policy if exists "regalos: enviar como uno" on public.regalos;

create or replace function public.enviar_regalo(p_para uuid, p_objeto text, p_cantidad int, p_nota text default '')
returns json language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; tiene int; n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_para = yo then raise exception 'No puedes regalarte a ti' using errcode = 'P0001'; end if;
  if p_cantidad not between 1 and 5 or p_objeto !~ '^[a-z0-9_-]{1,40}$' then raise exception 'Regalo inválido' using errcode = '22023'; end if;
  if not exists (select 1 from perfiles where id = p_para) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  tiene := coalesce((fila.datos->'inv'->>p_objeto)::int, 0);
  if tiene < p_cantidad then raise exception 'No tienes suficientes en tu partida guardada' using errcode = 'P0001'; end if;
  select count(*) into n from regalos where de = yo and creado > now() - interval '1 day';
  if n >= 15 then raise exception 'Ya enviaste 15 regalos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  update partidas set
    datos = case when tiene - p_cantidad > 0 then jsonb_set(datos, array['inv', p_objeto], to_jsonb(tiene - p_cantidad)) else datos #- array['inv', p_objeto] end,
    version = version + 1, actualizado = now()
  where id = yo;
  insert into regalos(de, para, objeto, cantidad, nota) values (yo, p_para, p_objeto, p_cantidad, left(coalesce(p_nota,''), 80));
  return json_build_object('ok', true, 'version', fila.version + 1, 'quedan', tiene - p_cantidad);
end $$;
revoke all on function public.enviar_regalo(uuid, text, int, text) from public, anon;
grant execute on function public.enviar_regalo(uuid, text, int, text) to authenticated;

-- Recibir: los objetos entran a la partida en la nube y se devuelven al dispositivo
drop function if exists public.reclamar_regalos();
create or replace function public.reclamar_regalos() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; r record; d jsonb; lista jsonb := '[]'::jsonb;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into fila from partidas where id = yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos; if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  for r in update regalos set reclamado = now() where para = yo and reclamado is null returning objeto, cantidad loop
    d := jsonb_set(d, array['inv', r.objeto], to_jsonb(coalesce((d->'inv'->>r.objeto)::int, 0) + r.cantidad));
    lista := lista || jsonb_build_object('objeto', r.objeto, 'cantidad', r.cantidad);
  end loop;
  if jsonb_array_length(lista) = 0 then return json_build_object('ok', true, 'version', fila.version, 'regalos', lista); end if;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'regalos', lista, 'inv', d->'inv');
end $$;
revoke all on function public.reclamar_regalos() from public, anon;
grant execute on function public.reclamar_regalos() to authenticated;

-- ---------- Récords verificados: cada partida de minijuego se cronometra en el servidor ----------
create table if not exists public.juegos_sesiones (
  id       uuid primary key default gen_random_uuid(),
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  juego    text not null check (juego ~ '^[a-z0-9_-]{1,30}$'),
  inicio   timestamptz not null default now(),
  usada    boolean not null default false
);
create index if not exists juegos_sesiones_jugador on public.juegos_sesiones (jugador, inicio desc);
alter table public.juegos_sesiones enable row level security;
revoke all on public.juegos_sesiones from anon, authenticated;
revoke insert, update on public.records from authenticated;
drop policy if exists "records: subir el propio" on public.records;
drop policy if exists "records: mejorar el propio" on public.records;

create or replace function public.iniciar_juego(p_juego text) returns uuid
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int; s uuid;
begin
  if yo is null or p_juego !~ '^[a-z0-9_-]{1,30}$' then raise exception 'Inválido' using errcode = '22023'; end if;
  select count(*) into n from juegos_sesiones where jugador = yo and inicio > now() - interval '1 minute';
  if n >= 6 then raise exception 'Demasiadas partidas seguidas' using errcode = 'P0001'; end if;
  delete from juegos_sesiones where jugador = yo and inicio < now() - interval '1 day';
  insert into juegos_sesiones(jugador, juego) values (yo, p_juego) returning id into s;
  return s;
end $$;

create or replace function public.registrar_record(p_sesion uuid, p_puntos int) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; tope numeric; antes int;
begin
  select * into s from juegos_sesiones where id = p_sesion and jugador = yo for update;
  if not found or s.usada then return json_build_object('ok', false, 'motivo', 'sesion'); end if;
  update juegos_sesiones set usada = true where id = p_sesion;
  seg := extract(epoch from now() - s.inicio);
  tope := least(1000000, 150 * seg + 2000);  -- (v22.2) juegos 3D y Gran Tablero
  if seg < 3 or seg > 3600 or p_puntos < 0 or p_puntos > tope then
    insert into alertas(jugador, tipo, detalle) values (yo, 'record', json_build_object('juego', s.juego, 'puntos', p_puntos, 'segundos', round(seg))::jsonb);
    return json_build_object('ok', false, 'motivo', 'imposible');
  end if;
  select puntos into antes from records where jugador = yo and juego = s.juego;
  if antes is null then insert into records(jugador, juego, puntos) values (yo, s.juego, p_puntos);
  elsif p_puntos > antes then update records set puntos = p_puntos, fecha = now() where jugador = yo and juego = s.juego;
  end if;
  return json_build_object('ok', true, 'nuevo', antes is null or p_puntos > antes);
end $$;
revoke all on function public.iniciar_juego(text) from public, anon;
revoke all on function public.registrar_record(uuid, int) from public, anon;
grant execute on function public.iniciar_juego(text) to authenticated;
grant execute on function public.registrar_record(uuid, int) to authenticated;

-- ---------- Plaza en vivo: cada evento lo firma el servidor con la cuenta real ----------
create table if not exists public.plaza (
  id      bigint generated always as identity primary key,
  sala    text not null check (sala in ('plaza','mercado','juegos','nuevos')),
  de      uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  tipo    text not null check (tipo in ('hola','aqui','adios','msg','gesto')),
  texto   text not null default '' check (char_length(texto) <= 160),
  a       uuid,
  creado  timestamptz not null default now()
);
create index if not exists plaza_sala on public.plaza (sala, creado desc);
alter table public.plaza enable row level security;
drop policy if exists "plaza: leer con cuenta" on public.plaza;
drop policy if exists "plaza: escribir como uno" on public.plaza;
create policy "plaza: leer con cuenta"   on public.plaza for select to authenticated using (true);
create policy "plaza: escribir como uno" on public.plaza for insert to authenticated with check (de = auth.uid());
revoke all on public.plaza from anon, authenticated;
grant select on public.plaza to authenticated;
grant insert (sala, tipo, texto, a) on public.plaza to authenticated;

create or replace function public.plaza_reglas() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  new.creado := now();
  if new.tipo in ('msg','gesto') then
    select count(*) into n from plaza where de = new.de and tipo in ('msg','gesto') and creado > now() - interval '20 seconds';
    if n >= 6 then raise exception 'Un momentito: respira y vuelve a intentarlo.' using errcode = 'P0001'; end if;
  else
    select count(*) into n from plaza where de = new.de and creado > now() - interval '5 seconds' and tipo in ('hola','aqui');
    if n >= 3 then return null; end if;
  end if;
  delete from plaza where creado < now() - interval '10 minutes';
  return new;
end $$;
drop trigger if exists plaza_reglas on public.plaza;
create trigger plaza_reglas before insert on public.plaza for each row execute function public.plaza_reglas();

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'plaza') then
    alter publication supabase_realtime add table public.plaza;
  end if;
end $$;

-- Resumen liviano de la partida en la nube (para saber si hay que subir o bajar sin descargarla entera)
create or replace function public.estado_partida() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('version', version, 'actualizado', actualizado, 'dispositivo', dispositivo,
    'last', datos->'last', 'coins', datos->'coins', 'level', datos->'level',
    'criaturas', jsonb_array_length(coalesce(datos->'pets', '[]'::jsonb)))
  from partidas where id = auth.uid();
$$;
revoke all on function public.estado_partida() from public, anon;
grant execute on function public.estado_partida() to authenticated;

-- ============================================================
--  v22.4 · Centro de mando: está en el archivo aparte supabase/v22.4-mando.sql
--  (córrelo después de este; también se puede repetir sin perder datos).
-- ============================================================
