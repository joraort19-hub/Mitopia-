-- ============================================================
--  Mitopía v23.9 · En línea
--  Ruedas sorteadas en el servidor, tablas semanales y torneo por tierra,
--  trueques con depósito, retos entre jugadores, meta de la comunidad
--  y cuenta familiar con PIN.
--  Se puede volver a ejecutar sin perder datos. No borra tablas ni políticas.
--  (Generado por herramientas/mejoras/v239_sql.py: no editar a mano.)
-- ============================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- Utilidades ----------
create or replace function public.mitopia_hoy() returns date
language sql stable as $$ select (now() at time zone 'America/Mexico_City')::date $$;
create or replace function public.mitopia_semana(t timestamptz default now()) returns date
language sql stable as $$ select date_trunc('week', t at time zone 'America/Mexico_City')::date $$;

-- Acredita Mitopuntos u objetos en la partida en la nube (solo la usan otras funciones del servidor)
create or replace function public.mitopia_acredita(p_yo uuid, p_mp bigint, p_tipo text, p_obj text, p_n int)
returns json language plpgsql security definer set search_path = public as $$
declare fila public.partidas; d jsonb; k text;
begin
  select * into fila from partidas where id = p_yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  if jsonb_typeof(d->'brushes') is distinct from 'object' then d := jsonb_set(d, '{brushes}', '{}'::jsonb); end if;
  if p_obj is not null and coalesce(p_n, 0) > 0 then
    k := case p_tipo when 'pin' then 'brushes' else 'inv' end;
    d := jsonb_set(d, array[k, p_obj], to_jsonb(coalesce((d->k->>p_obj)::int, 0) + p_n));
  end if;
  if coalesce(p_mp, 0) <> 0 then d := jsonb_set(d, '{coins}', to_jsonb(coalesce((d->>'coins')::numeric, 0) + p_mp)); end if;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = p_yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'coins', d->'coins', 'inv', d->'inv', 'brushes', d->'brushes');
end $$;
revoke all on function public.mitopia_acredita(uuid, bigint, text, text, int) from public, anon, authenticated;

-- Quita objetos de la partida (falla si no alcanzan). p_cosas = [{"o":"manzana","n":2}, …]
create or replace function public.mitopia_quita(p_yo uuid, p_cosas jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare fila public.partidas; d jsonb; x jsonb; tiene int;
begin
  select * into fila from partidas where id = p_yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos;
  for x in select * from jsonb_array_elements(p_cosas) loop
    tiene := coalesce((d->'inv'->>(x->>'o'))::int, 0);
    if tiene < (x->>'n')::int then raise exception 'No tienes suficientes en tu partida guardada' using errcode = 'P0001'; end if;
    d := case when tiene - (x->>'n')::int > 0 then jsonb_set(d, array['inv', x->>'o'], to_jsonb(tiene - (x->>'n')::int)) else d #- array['inv', x->>'o'] end;
  end loop;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = p_yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'coins', d->'coins', 'inv', coalesce(d->'inv', '{}'::jsonb), 'brushes', d->'brushes');
end $$;
revoke all on function public.mitopia_quita(uuid, jsonb) from public, anon, authenticated;

-- Pone objetos en la partida (sin límite de tipo: solo comida y pedazos de la mochila)
create or replace function public.mitopia_pon(p_yo uuid, p_cosas jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare fila public.partidas; d jsonb; x jsonb;
begin
  select * into fila from partidas where id = p_yo for update;
  if not found then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  d := fila.datos; if jsonb_typeof(d->'inv') is distinct from 'object' then d := jsonb_set(d, '{inv}', '{}'::jsonb); end if;
  for x in select * from jsonb_array_elements(p_cosas) loop
    d := jsonb_set(d, array['inv', x->>'o'], to_jsonb(coalesce((d->'inv'->>(x->>'o'))::int, 0) + (x->>'n')::int));
  end loop;
  update partidas set datos = d, version = version + 1, actualizado = now() where id = p_yo;
  return json_build_object('ok', true, 'version', fila.version + 1, 'coins', d->'coins', 'inv', d->'inv', 'brushes', d->'brushes');
end $$;
revoke all on function public.mitopia_pon(uuid, jsonb) from public, anon, authenticated;

-- Lista de cosas válida: de 1 a 3 objetos distintos, de 1 a 5 de cada uno
create or replace function public.mitopia_cosas_ok(p jsonb) returns boolean
language sql immutable as $$
  select jsonb_typeof(p) = 'array' and jsonb_array_length(p) between 1 and 3
    and not exists (select 1 from jsonb_array_elements(p) x where jsonb_typeof(x) <> 'object' or coalesce(x->>'o', '') !~ '^[a-z0-9_-]{1,40}$'
                    or coalesce(x->>'n', '') !~ '^[1-5]$')
    and (select count(distinct x->>'o') from jsonb_array_elements(p) x) = jsonb_array_length(p)
$$;

-- ============================================================
--  1) Ruedas: el premio lo sortea el servidor (3 vueltas al día por rueda)
--     Gran Árbol: 5k 22 · 10k 18 · comida 18 · 25k 10 · nada 14 · pincel 10 · 50k 6 · 100k 2
--     Torre Dona (dulce): 5k 18 · 10k 12 · comida 34 · 25k 8 · nada 12 · pincel 8 · 50k 6 · 100k 2
--     Carrito (aurora): 5k 20 · 10k 14 · comida 12 · 25k 10 · nada 12 · pincel 24 · 50k 6 · 100k 2
-- ============================================================
create table if not exists public.ruedas_giros (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  dia      date not null,
  rueda    text not null check (rueda in ('arbol', 'dulce', 'aurora')),
  n        int  not null default 0 check (n between 0 and 3),
  ultimo   jsonb,
  primary key (jugador, dia, rueda)
);
alter table public.ruedas_giros enable row level security;
revoke all on public.ruedas_giros from anon, authenticated;

create or replace function public.rueda_girar(p_rueda text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := mitopia_hoy(); n int; r numeric; o int := 0; i int;
        -- (v24.0) cada rueda con su tabla: la Torre Dona da más comida y el Carrito más pinceles
        w int[] := case p_rueda when 'dulce' then array[18, 12, 34, 8, 12, 8, 6, 2]
                                when 'aurora' then array[20, 14, 12, 10, 12, 24, 6, 2]
                                else array[22, 18, 18, 10, 14, 10, 6, 2] end;
        mp int[] := array[5000, 10000, 0, 25000, 0, 0, 50000, 100000];
        coms text[] := array['manzana', 'pescado', 'galleta', 'taco', 'sushi', 'pastel', 'baya', 'ramen', 'coco', 'chocolate', 'ambrosia', 'pan', 'algodon', 'sopa', 'te', 'mango', 'huevo', 'caramelo', 'tomate', 'fresa', 'maiz', 'zanahoria', 'calabaza', 'florluna', 'ensalada', 'elote', 'pastelfresa', 'jugo', 'tartamoras', 'algadulce', 'panvolcan', 'chocolatecumbre', 'fideosneon', 'datilesmiel', 'heladoastro', 'coctelselva', 'ambrosiauvas', 'pandemuerto', 'malvaviscos', 'sopapantano', 'galletatuerca', 'galletabarco', 'bollovapor', 'geodadulce', 'jugobaobab', 'gomitasbloque', 'huevodino', 'galletasletras', 'sopacampamento', 'manzanacaramelo', 'tartalavanda', 'pandatil', 'tementa', 'bollobruma', 'pescadococo', 'aguacoco', 'empanadamar', 'paletalago', 'perlasazucar', 'gelatinamar', 'panferia', 'jugouva', 'chocohumo', 'panhorno', 'castanas', 'galletajengibre', 'gelatinalimon', 'hamburguesaveg', 'heladoarcoiris', 'nectarflor', 'panpetalo', 'tebrumadorada', 'mielsilvestre', 'aceitunasdulces', 'panhigo', 'capsulacomida', 'ensaladaflotante', 'dulcecometa', 'jengibre', 'ponche', 'baston', 'rosca', 'galletaluna', 'nectar', 'colacion', 'tejocote', 'cana', 'frijol', 'calabaza_dulce', 'fantasma_dulce', 'manzana_luna'];
        pins text[] := array['marmol', 'dulce', 'juguete', 'bosque', 'pantano'];
        tipo text := null; obj text := null; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_rueda not in ('arbol', 'dulce', 'aurora') then raise exception 'Esa rueda no existe' using errcode = '22023'; end if;
  if not exists (select 1 from partidas where id = yo) then raise exception 'Primero guarda tu partida en la nube' using errcode = 'P0001'; end if;
  insert into ruedas_giros(jugador, dia, rueda, n) values (yo, hoy, p_rueda, 1)
    on conflict (jugador, dia, rueda) do update set n = ruedas_giros.n + 1 where ruedas_giros.n < 3
    returning ruedas_giros.n into n;
  if n is null then raise exception 'Ya diste tus 3 vueltas de hoy en esta rueda. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  r := random() * 100;
  for i in 1..8 loop
    if r < w[i] then o := i - 1; exit; end if;
    r := r - w[i];
  end loop;
  if o = 2 then tipo := 'com'; obj := coms[1 + floor(random() * array_length(coms, 1))::int]; end if;
  if o = 5 then tipo := 'pin'; obj := pins[1 + floor(random() * array_length(pins, 1))::int]; end if;
  res := mitopia_acredita(yo, mp[o + 1], tipo, obj, case when obj is null then 0 else 1 end);
  update ruedas_giros set ultimo = jsonb_build_object('o', o, 'objeto', obj) where jugador = yo and dia = hoy and rueda = p_rueda;
  return (res::jsonb || jsonb_build_object('o', o, 'tipo', tipo, 'objeto', obj, 'mp', mp[o + 1], 'n', n, 'quedan', 3 - n))::json;
end $$;
revoke all on function public.rueda_girar(text) from public, anon;
grant execute on function public.rueda_girar(text) to authenticated;

create or replace function public.ruedas_hoy() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_object_agg(rueda, n), '{}'::json) from ruedas_giros where jugador = auth.uid() and dia = mitopia_hoy();
$$;
revoke all on function public.ruedas_hoy() from public, anon;
grant execute on function public.ruedas_hoy() to authenticated;

-- ============================================================
--  2) Tablas de la semana y torneo por tierra
-- ============================================================
create table if not exists public.records_semana (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  juego    text not null check (juego ~ '^[a-z0-9_-]{1,30}$'),
  semana   date not null,
  puntos   int  not null check (puntos between 0 and 1000000),
  fecha    timestamptz not null default now(),
  primary key (jugador, juego, semana)
);
create index if not exists records_semana_tabla on public.records_semana (semana, juego, puntos desc);
alter table public.records_semana enable row level security;
revoke all on public.records_semana from anon, authenticated;
create or replace trigger zz_suspension before insert or update on public.records_semana for each row execute function public.mitopia_suspension();

-- Comunidad: lo que aporta cada quien en la semana (lo cuenta el servidor, no el dispositivo)
create table if not exists public.comunidad_aportes (
  semana    date not null,
  jugador   uuid not null references public.perfiles(id) on delete cascade,
  partidas  int not null default 0,
  regalos   int not null default 0,
  trueques  int not null default 0,
  primary key (semana, jugador)
);
alter table public.comunidad_aportes enable row level security;
revoke all on public.comunidad_aportes from anon, authenticated;

create or replace function public.mitopia_aporta(p_yo uuid, p_tipo text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into comunidad_aportes(semana, jugador, partidas, regalos, trueques)
  values (mitopia_semana(), p_yo, (p_tipo = 'partidas')::int, (p_tipo = 'regalos')::int, (p_tipo = 'trueques')::int)
  on conflict (semana, jugador) do update set
    partidas = comunidad_aportes.partidas + (p_tipo = 'partidas')::int,
    regalos  = comunidad_aportes.regalos  + (p_tipo = 'regalos')::int,
    trueques = comunidad_aportes.trueques + (p_tipo = 'trueques')::int;
end $$;
revoke all on function public.mitopia_aporta(uuid, text) from public, anon, authenticated;

-- Torneo: cada semana le toca a una tierra (sus 3 juegos). Empieza el lunes 14 de diciembre de 2026 con la Isla.
create or replace function public.torneo_tierra(p_semana date) returns json
language sql immutable as $$
  select (array[
    '{"id":"isla","nombre":"Isla del Gran Árbol","juegos":["vuelohada","memoplaza","rebotecoco"]}',
    '{"id":"aurora","nombre":"Aldea Aurora","juegos":["trineo","patinaje","juguetes"]}',
    '{"id":"caldera","nombre":"Caldera de Engranes","juegos":["lava","vagoneta","meteoritos"]}',
    '{"id":"coralina","nombre":"Ciudad Coralina","juegos":["nado","coro","rebotelago"]}',
    '{"id":"cempasuchil","nombre":"Pueblo Cempasúchil","juegos":["calaveritas","fantasmas","espiritus"]}',
    '{"id":"draco","nombre":"Isla Draco","juegos":["guardianes","ascenso","luciernagas"]}',
    '{"id":"dulce","nombre":"Villa Dulce","juegos":["petalos","ritmo","torre"]}',
    '{"id":"heroes","nombre":"Ciudad de los Héroes","juegos":["pelota","saltos","coco"]}',
    '{"id":"oasis","nombre":"Oasis Espejismo","juegos":["memorama","asteroides","dunas"]}'
  ]::json[])[1 + (((p_semana - date '2026-12-14') / 7) % 9 + 9) % 9]
$$;

-- Clasificación del torneo de una semana: por juego, 1000 × tus puntos / los mejores puntos de la semana
create or replace function public.mitopia_torneo_tabla(p_semana date)
returns table(jugador uuid, puntos int, juegos int, ultima timestamptz)
language sql stable security definer set search_path = public as $$
  with j as (select json_array_elements_text(torneo_tierra(p_semana)->'juegos') as juego),
  mx as (select r.juego, max(r.puntos) as m from records_semana r join j on j.juego = r.juego where r.semana = p_semana group by r.juego)
  select r.jugador, sum(case when mx.m > 0 then round(1000.0 * r.puntos / mx.m) else 0 end)::int, count(*)::int, max(r.fecha)
  from records_semana r join mx on mx.juego = r.juego
  where r.semana = p_semana and not exists (select 1 from suspensiones s where s.jugador = r.jugador and s.hasta > now())
  group by r.jugador
$$;
revoke all on function public.mitopia_torneo_tabla(date) from public, anon, authenticated;

create or replace function public.torneo_semana() returns json
language plpgsql stable security definer set search_path = public as $$
declare sem date := mitopia_semana(); yo uuid := auth.uid(); t json; mio json;
begin
  select coalesce(json_agg(x order by x.lugar), '[]'::json) into t from (
    select row_number() over (order by tb.puntos desc, tb.ultima) as lugar, p.nick, p.nivel, tb.puntos, tb.juegos, tb.jugador = yo as yo
    from mitopia_torneo_tabla(sem) tb join perfiles p on p.id = tb.jugador
    order by tb.puntos desc, tb.ultima limit 20) x;
  if yo is not null then
    select json_build_object('lugar', x.lugar, 'puntos', x.puntos, 'juegos', x.juegos) into mio from (
      select tb.jugador, row_number() over (order by tb.puntos desc, tb.ultima) as lugar, tb.puntos, tb.juegos from mitopia_torneo_tabla(sem) tb) x
    where x.jugador = yo;
  end if;
  return json_build_object('semana', sem, 'termina', sem + 7, 'tierra', torneo_tierra(sem), 'siguiente', torneo_tierra(sem + 7),
    'tabla', t, 'yo', mio, 'jugadores', (select count(*) from mitopia_torneo_tabla(sem)));
end $$;
revoke all on function public.torneo_semana() from public;
grant execute on function public.torneo_semana() to anon, authenticated;

create or replace function public.tabla_semanal(p_juego text) returns json
language plpgsql stable security definer set search_path = public as $$
declare sem date := mitopia_semana(); yo uuid := auth.uid(); t json; mio json;
begin
  if p_juego !~ '^[a-z0-9_-]{1,30}$' then raise exception 'Juego inválido' using errcode = '22023'; end if;
  select coalesce(json_agg(x order by x.lugar), '[]'::json) into t from (
    select row_number() over (order by r.puntos desc, r.fecha) as lugar, p.nick, p.nivel, r.puntos, r.jugador = yo as yo
    from records_semana r join perfiles p on p.id = r.jugador
    where r.semana = sem and r.juego = p_juego and not exists (select 1 from suspensiones s where s.jugador = r.jugador and s.hasta > now())
    order by r.puntos desc, r.fecha limit 20) x;
  if yo is not null then
    select json_build_object('lugar', x.lugar, 'puntos', x.puntos) into mio from (
      select r.jugador, row_number() over (order by r.puntos desc, r.fecha) as lugar, r.puntos from records_semana r where r.semana = sem and r.juego = p_juego) x
    where x.jugador = yo;
  end if;
  return json_build_object('semana', sem, 'juego', p_juego, 'tabla', t, 'yo', mio);
end $$;
revoke all on function public.tabla_semanal(text) from public;
grant execute on function public.tabla_semanal(text) to anon, authenticated;

-- Premios del torneo (se cobran después de que termina la semana; las últimas 4 semanas)
--   todos los que jugaron: 5,000 · 4º a 10º: +15,000 · 3º: +40,000 · 2º: +60,000 · 1º: +100,000
create table if not exists public.torneo_premios (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  semana   date not null,
  lugar    int  not null,
  premio   int  not null,
  creado   timestamptz not null default now(),
  primary key (jugador, semana)
);
alter table public.torneo_premios enable row level security;
revoke all on public.torneo_premios from anon, authenticated;

create or replace function public.torneo_reclamar() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); sem date; lug int; tot bigint := 0; lista jsonb := '[]'::jsonb; pr int; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  for sem in select generate_series(mitopia_semana() - 28, mitopia_semana() - 7, interval '7 days')::date loop
    if exists (select 1 from torneo_premios where jugador = yo and semana = sem) then continue; end if;
    select x.lugar into lug from (select tb.jugador, row_number() over (order by tb.puntos desc, tb.ultima) as lugar from mitopia_torneo_tabla(sem) tb) x where x.jugador = yo;
    if lug is null then continue; end if;
    pr := 5000 + case when lug = 1 then 100000 when lug = 2 then 60000 when lug = 3 then 40000 when lug <= 10 then 15000 else 0 end;
    insert into torneo_premios(jugador, semana, lugar, premio) values (yo, sem, lug, pr);
    tot := tot + pr; lista := lista || jsonb_build_object('semana', sem, 'lugar', lug, 'premio', pr, 'tierra', torneo_tierra(sem)->>'nombre');
  end loop;
  if tot = 0 then return json_build_object('ok', true, 'premios', lista, 'mp', 0); end if;
  res := mitopia_acredita(yo, tot, null, null, 0);
  return (res::jsonb || jsonb_build_object('premios', lista, 'mp', tot))::json;
end $$;
revoke all on function public.torneo_reclamar() from public, anon;
grant execute on function public.torneo_reclamar() to authenticated;

-- ============================================================
--  3) Cuenta familiar: un adulto pone un PIN y decide qué se puede hacer en línea
-- ============================================================
create table if not exists public.familiar (
  jugador        uuid primary key references public.perfiles(id) on delete cascade,
  pin            text not null,
  sin_trueques   boolean not null default true,
  sin_retos      boolean not null default false,
  sin_muro       boolean not null default false,
  sin_plaza      boolean not null default false,
  minutos        int not null default 0 check (minutos between 0 and 600),
  intentos       int not null default 0,
  bloqueado      timestamptz,
  actualizado    timestamptz not null default now()
);
alter table public.familiar enable row level security;
revoke all on public.familiar from anon, authenticated;

create or replace function public.mitopia_familiar(p_id uuid, p_que text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select case p_que when 'trueques' then sin_trueques when 'retos' then sin_retos when 'muro' then sin_muro when 'plaza' then sin_plaza end
                   from familiar where jugador = p_id), false)
$$;
revoke all on function public.mitopia_familiar(uuid, text) from public, anon, authenticated;

create or replace function public.familiar_estado() returns json
language sql stable security definer set search_path = public as $$
  select coalesce((select json_build_object('activo', true, 'sin_trueques', sin_trueques, 'sin_retos', sin_retos, 'sin_muro', sin_muro,
                    'sin_plaza', sin_plaza, 'minutos', minutos) from familiar where jugador = auth.uid()), json_build_object('activo', false))
$$;
revoke all on function public.familiar_estado() from public, anon;
grant execute on function public.familiar_estado() to authenticated;

-- Revisa el PIN; 5 intentos fallidos = 15 minutos de espera
create or replace function public.mitopia_pin_ok(p_yo uuid, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare f public.familiar;
begin
  select * into f from familiar where jugador = p_yo for update;
  if not found then return false; end if;
  if f.bloqueado is not null and f.bloqueado > now() then
    raise exception 'Demasiados intentos. Espera unos minutos.' using errcode = 'P0001'; end if;
  if crypt(coalesce(p_pin, ''), f.pin) = f.pin then
    update familiar set intentos = 0, bloqueado = null where jugador = p_yo; return true;
  end if;
  update familiar set intentos = intentos + 1, bloqueado = case when intentos + 1 >= 5 then now() + interval '15 minutes' else null end,
                      actualizado = now() where jugador = p_yo;
  return false;
end $$;
revoke all on function public.mitopia_pin_ok(uuid, text) from public, anon, authenticated;

create or replace function public.familiar_guardar(p_pin text, p_ajustes jsonb, p_nuevo_pin text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare yo uuid := auth.uid(); ok boolean;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if jsonb_typeof(p_ajustes) is distinct from 'object' then raise exception 'Ajustes inválidos' using errcode = '22023'; end if;
  if not exists (select 1 from familiar where jugador = yo) then
    if coalesce(p_pin, '') !~ '^[0-9]{4,6}$' then raise exception 'El PIN debe tener de 4 a 6 números' using errcode = 'P0001'; end if;
    insert into familiar(jugador, pin) values (yo, crypt(p_pin, gen_salt('bf')));
  else
    ok := mitopia_pin_ok(yo, p_pin);
    if not ok then return json_build_object('ok', false, 'motivo', 'pin'); end if;
    if p_nuevo_pin is not null then
      if p_nuevo_pin !~ '^[0-9]{4,6}$' then raise exception 'El PIN debe tener de 4 a 6 números' using errcode = 'P0001'; end if;
      update familiar set pin = crypt(p_nuevo_pin, gen_salt('bf')) where jugador = yo;
    end if;
  end if;
  update familiar set
    sin_trueques = coalesce((p_ajustes->>'sin_trueques')::boolean, sin_trueques),
    sin_retos    = coalesce((p_ajustes->>'sin_retos')::boolean, sin_retos),
    sin_muro     = coalesce((p_ajustes->>'sin_muro')::boolean, sin_muro),
    sin_plaza    = coalesce((p_ajustes->>'sin_plaza')::boolean, sin_plaza),
    minutos      = greatest(0, least(600, coalesce((p_ajustes->>'minutos')::int, minutos))),
    actualizado  = now()
  where jugador = yo;
  return json_build_object('ok', true, 'estado', familiar_estado());
end $$;
revoke all on function public.familiar_guardar(text, jsonb, text) from public, anon;
grant execute on function public.familiar_guardar(text, jsonb, text) to authenticated;

create or replace function public.familiar_pin(p_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  return json_build_object('ok', mitopia_pin_ok(yo, p_pin));
end $$;
revoke all on function public.familiar_pin(text) from public, anon;
grant execute on function public.familiar_pin(text) to authenticated;

create or replace function public.familiar_quitar(p_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not mitopia_pin_ok(yo, p_pin) then return json_build_object('ok', false, 'motivo', 'pin'); end if;
  delete from familiar where jugador = yo;
  return json_build_object('ok', true);
end $$;
revoke all on function public.familiar_quitar(text) from public, anon;
grant execute on function public.familiar_quitar(text) to authenticated;

-- El muro y la Plaza respetan la cuenta familiar (de quien escribe y de a quién le escriben)
create or replace function public.mitopia_familiar_reglas() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'muro' then
    if mitopia_familiar(new.de, 'muro') or mitopia_familiar(new.para, 'muro') then
      raise exception 'Este muro está cerrado por la cuenta familiar.' using errcode = 'P0001'; end if;
  elsif mitopia_familiar(new.de, 'plaza') then
    raise exception 'La Plaza está apagada por la cuenta familiar.' using errcode = 'P0001';
  end if;
  return new;
end $$;
create or replace trigger zz_familiar before insert on public.muro  for each row execute function public.mitopia_familiar_reglas();
create or replace trigger zz_familiar before insert on public.plaza for each row execute function public.mitopia_familiar_reglas();

-- ============================================================
--  4) Trueques: lo que ofreces queda guardado en el servidor hasta que el otro responde (48 h)
-- ============================================================
create table if not exists public.trueques (
  id        bigint generated always as identity primary key,
  de        uuid not null references public.perfiles(id) on delete cascade,
  para      uuid not null references public.perfiles(id) on delete cascade,
  da        jsonb not null,
  pide      jsonb not null,
  nota      text not null default '' check (char_length(nota) <= 80),
  estado    text not null default 'abierto' check (estado in ('abierto', 'aceptado', 'rechazado', 'cancelado', 'vencido')),
  creado    timestamptz not null default now(),
  cerrado   timestamptz,
  cobrado   boolean not null default false,
  constraint trueques_no_a_si_mismo check (de <> para),
  constraint trueques_cosas check (mitopia_cosas_ok(da) and mitopia_cosas_ok(pide))
);
create index if not exists trueques_de on public.trueques (de, creado desc);
create index if not exists trueques_para on public.trueques (para, creado desc);
alter table public.trueques enable row level security;
revoke all on public.trueques from anon, authenticated;
create or replace trigger zz_suspension before insert on public.trueques for each row execute function public.mitopia_suspension();

create or replace function public.mitopia_vence_trueques() returns void
language sql security definer set search_path = public as $$
  update trueques set estado = 'vencido', cerrado = now() where estado = 'abierto' and creado < now() - interval '48 hours';
$$;
revoke all on function public.mitopia_vence_trueques() from public, anon, authenticated;

create or replace function public.trueque_proponer(p_para uuid, p_da jsonb, p_pide jsonb, p_nota text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_para = yo then raise exception 'No puedes hacer un trueque contigo' using errcode = 'P0001'; end if;
  if not mitopia_cosas_ok(p_da) or not mitopia_cosas_ok(p_pide) then raise exception 'Elige de 1 a 3 cosas de cada lado (de 1 a 5 de cada una)' using errcode = '22023'; end if;
  if not exists (select 1 from perfiles where id = p_para) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'trueques') then raise exception 'Los trueques están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if mitopia_familiar(p_para, 'trueques') then raise exception 'Ese jugador no recibe trueques.' using errcode = 'P0001'; end if;
  perform mitopia_vence_trueques();
  select count(*) into n from trueques where de = yo and estado = 'abierto';
  if n >= 5 then raise exception 'Ya tienes 5 trueques esperando respuesta.' using errcode = 'P0001'; end if;
  select count(*) into n from trueques where de = yo and creado > now() - interval '1 day';
  if n >= 10 then raise exception 'Ya propusiste 10 trueques hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  res := mitopia_quita(yo, p_da);   -- lo que ofreces sale de tu partida y queda en depósito
  insert into trueques(de, para, da, pide, nota) values (yo, p_para, p_da, p_pide, left(coalesce(p_nota, ''), 80));
  return res;
end $$;
revoke all on function public.trueque_proponer(uuid, jsonb, jsonb, text) from public, anon;
grant execute on function public.trueque_proponer(uuid, jsonb, jsonb, text) to authenticated;

create or replace function public.trueque_responder(p_id bigint, p_acepta boolean) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); t public.trueques; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  perform mitopia_vence_trueques();
  select * into t from trueques where id = p_id and para = yo for update;
  if not found then raise exception 'Ese trueque no existe' using errcode = 'P0001'; end if;
  if t.estado <> 'abierto' then raise exception 'Ese trueque ya se cerró' using errcode = 'P0001'; end if;
  if not p_acepta then
    update trueques set estado = 'rechazado', cerrado = now() where id = p_id;
    return json_build_object('ok', true, 'estado', 'rechazado');
  end if;
  if mitopia_familiar(yo, 'trueques') then raise exception 'Los trueques están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  perform mitopia_quita(yo, t.pide);
  res := mitopia_pon(yo, t.da);
  update trueques set estado = 'aceptado', cerrado = now() where id = p_id;
  perform mitopia_aporta(yo, 'trueques'); perform mitopia_aporta(t.de, 'trueques');
  return (res::jsonb || jsonb_build_object('estado', 'aceptado'))::json;
end $$;
revoke all on function public.trueque_responder(bigint, boolean) from public, anon;
grant execute on function public.trueque_responder(bigint, boolean) to authenticated;

create or replace function public.trueque_cancelar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  update trueques set estado = 'cancelado', cerrado = now() where id = p_id and de = yo and estado = 'abierto';
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Ese trueque ya se cerró' using errcode = 'P0001'; end if;
  return trueque_cobrar();
end $$;

-- Quien propuso recibe lo que pidió (si aceptaron) o le regresa lo que ofreció (si no)
create or replace function public.trueque_cobrar() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); t record; cosas jsonb := '[]'::jsonb; lista jsonb := '[]'::jsonb; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from partidas where id = yo) then return json_build_object('ok', true, 'lista', lista); end if;
  perform mitopia_vence_trueques();
  for t in update trueques set cobrado = true where de = yo and estado <> 'abierto' and not cobrado returning id, estado, da, pide loop
    cosas := cosas || case when t.estado = 'aceptado' then t.pide else t.da end;
    lista := lista || jsonb_build_object('id', t.id, 'estado', t.estado, 'cosas', case when t.estado = 'aceptado' then t.pide else t.da end);
  end loop;
  if jsonb_array_length(cosas) = 0 then return json_build_object('ok', true, 'lista', lista); end if;
  res := mitopia_pon(yo, cosas);
  return (res::jsonb || jsonb_build_object('lista', lista))::json;
end $$;
revoke all on function public.trueque_cobrar() from public, anon;
revoke all on function public.trueque_cancelar(bigint) from public, anon;
grant execute on function public.trueque_cobrar() to authenticated;
grant execute on function public.trueque_cancelar(bigint) to authenticated;

create or replace function public.mis_trueques() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', t.id, 'yo_propuse', t.de = auth.uid(),
           'otro', case when t.de = auth.uid() then pp.nick else pd.nick end,
           'otro_id', case when t.de = auth.uid() then t.para else t.de end,
           'da', t.da, 'pide', t.pide, 'nota', t.nota,
           'estado', case when t.estado = 'abierto' and t.creado < now() - interval '48 hours' then 'vencido' else t.estado end,
           'creado', t.creado, 'vence', t.creado + interval '48 hours') order by t.creado desc), '[]'::json)
  from trueques t join perfiles pd on pd.id = t.de join perfiles pp on pp.id = t.para
  where (t.de = auth.uid() or t.para = auth.uid()) and t.creado > now() - interval '14 days'
$$;
revoke all on function public.mis_trueques() from public, anon;
grant execute on function public.mis_trueques() to authenticated;

-- ============================================================
--  5) Retos: «supera mi marca en este juego» (48 h). El récord lo valida el servidor.
--     Quien lo supera: 5,000 · si nadie lo supera, quien retó: 2,000
-- ============================================================
create table if not exists public.retos (
  id        bigint generated always as identity primary key,
  de        uuid not null references public.perfiles(id) on delete cascade,
  para      uuid not null references public.perfiles(id) on delete cascade,
  juego     text not null check (juego ~ '^[a-z0-9_-]{1,30}$'),
  meta      int  not null check (meta > 0),
  creado    timestamptz not null default now(),
  vence     timestamptz not null default now() + interval '48 hours',
  estado    text not null default 'abierto' check (estado in ('abierto', 'ganado', 'resistio')),
  logrado   int,
  cerrado   timestamptz,
  de_cobro  boolean not null default false,
  para_cobro boolean not null default false,
  constraint retos_no_a_si_mismo check (de <> para)
);
create index if not exists retos_de on public.retos (de, creado desc);
create index if not exists retos_para on public.retos (para, estado);
alter table public.retos enable row level security;
revoke all on public.retos from anon, authenticated;
create or replace trigger zz_suspension before insert on public.retos for each row execute function public.mitopia_suspension();

create or replace function public.reto_lanzar(p_para uuid, p_juego text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); m int; n int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_para = yo then raise exception 'No puedes retarte a ti' using errcode = 'P0001'; end if;
  if p_juego !~ '^[a-z0-9_-]{1,30}$' or p_juego = 'tablero' then raise exception 'Juego inválido' using errcode = '22023'; end if;
  if not exists (select 1 from perfiles where id = p_para) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'retos') then raise exception 'Los retos están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if mitopia_familiar(p_para, 'retos') then raise exception 'Ese jugador no recibe retos.' using errcode = 'P0001'; end if;
  select greatest(coalesce((select puntos from records_semana where jugador = yo and juego = p_juego and semana = mitopia_semana()), 0),
                  coalesce((select puntos from records where jugador = yo and juego = p_juego), 0)) into m;
  if m <= 0 then raise exception 'Primero juega ese juego para tener una marca que superar.' using errcode = 'P0001'; end if;
  if exists (select 1 from retos where de = yo and para = p_para and juego = p_juego and estado = 'abierto' and vence > now()) then
    raise exception 'Ya le mandaste ese reto. Espera su respuesta.' using errcode = 'P0001'; end if;
  select count(*) into n from retos where de = yo and creado > now() - interval '1 day';
  if n >= 5 then raise exception 'Ya mandaste 5 retos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  insert into retos(de, para, juego, meta) values (yo, p_para, p_juego, m);
  return json_build_object('ok', true, 'meta', m);
end $$;
revoke all on function public.reto_lanzar(uuid, text) from public, anon;
grant execute on function public.reto_lanzar(uuid, text) to authenticated;

create or replace function public.retos_cobrar() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); a int; b int; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from partidas where id = yo) then return json_build_object('ok', true, 'mp', 0); end if;
  update retos set estado = 'resistio', cerrado = now() where estado = 'abierto' and vence < now() and (de = yo or para = yo);
  update retos set para_cobro = true where para = yo and estado = 'ganado' and not para_cobro; get diagnostics a = row_count;
  update retos set de_cobro = true where de = yo and estado = 'resistio' and not de_cobro; get diagnostics b = row_count;
  if a + b = 0 then return json_build_object('ok', true, 'mp', 0); end if;
  res := mitopia_acredita(yo, 5000 * a + 2000 * b, null, null, 0);
  return (res::jsonb || jsonb_build_object('mp', 5000 * a + 2000 * b, 'ganados', a, 'resistieron', b))::json;
end $$;
revoke all on function public.retos_cobrar() from public, anon;
grant execute on function public.retos_cobrar() to authenticated;

create or replace function public.mis_retos() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', r.id, 'yo_rete', r.de = auth.uid(),
           'otro', case when r.de = auth.uid() then pp.nick else pd.nick end, 'juego', r.juego, 'meta', r.meta, 'logrado', r.logrado,
           'estado', case when r.estado = 'abierto' and r.vence < now() then 'resistio' else r.estado end,
           'creado', r.creado, 'vence', r.vence) order by r.creado desc), '[]'::json)
  from retos r join perfiles pd on pd.id = r.de join perfiles pp on pp.id = r.para
  where (r.de = auth.uid() or r.para = auth.uid()) and r.creado > now() - interval '14 days'
$$;
revoke all on function public.mis_retos() from public, anon;
grant execute on function public.mis_retos() to authenticated;

-- ============================================================
--  6) Meta de la comunidad: una meta por semana, entre todos. Premio para quien aportó: 20,000
--     La meta se calcula con la gente activa de la semana anterior, para que siempre sea alcanzable.
-- ============================================================
create table if not exists public.comunidad_metas (
  semana  date primary key,
  tipo    text not null check (tipo in ('partidas', 'regalos', 'trueques')),
  meta    int  not null check (meta > 0)
);
alter table public.comunidad_metas enable row level security;
revoke all on public.comunidad_metas from anon, authenticated;
create table if not exists public.comunidad_premios (
  semana   date not null,
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  creado   timestamptz not null default now(),
  primary key (semana, jugador)
);
alter table public.comunidad_premios enable row level security;
revoke all on public.comunidad_premios from anon, authenticated;

create or replace function public.mitopia_meta(p_semana date) returns public.comunidad_metas
language plpgsql security definer set search_path = public as $$
declare m public.comunidad_metas; tipo text; act int;
begin
  select * into m from comunidad_metas where semana = p_semana;
  if found then return m; end if;
  tipo := (array['partidas', 'regalos', 'partidas', 'trueques'])[1 + (((p_semana - date '2026-12-14') / 7) % 4 + 4) % 4];
  select greatest(count(*), (select count(*) from perfiles where visto > now() - interval '7 days'))
    into act from comunidad_aportes where semana = p_semana - 7;
  insert into comunidad_metas(semana, tipo, meta)
  values (p_semana, tipo, case tipo when 'partidas' then greatest(150, act * 25) when 'regalos' then greatest(30, act * 3) else greatest(10, act) end)
  on conflict (semana) do nothing;
  select * into m from comunidad_metas where semana = p_semana;
  return m;
end $$;
revoke all on function public.mitopia_meta(date) from public, anon, authenticated;

create or replace function public.meta_comunidad() returns json
language plpgsql security definer set search_path = public as $$
declare sem date := mitopia_semana(); m public.comunidad_metas; av int; gente int; mio int := 0; yo uuid := auth.uid(); ant public.comunidad_metas; ava int;
begin
  m := mitopia_meta(sem);
  execute format('select coalesce(sum(%I), 0), count(*) filter (where %I > 0) from comunidad_aportes where semana = $1', m.tipo, m.tipo) into av, gente using sem;
  if yo is not null then execute format('select coalesce(sum(%I), 0) from comunidad_aportes where semana = $1 and jugador = $2', m.tipo) into mio using sem, yo; end if;
  select * into ant from comunidad_metas where semana = sem - 7;
  if found then execute format('select coalesce(sum(%I), 0) from comunidad_aportes where semana = $1', ant.tipo) into ava using sem - 7; end if;
  return json_build_object('semana', sem, 'termina', sem + 7, 'tipo', m.tipo, 'meta', m.meta, 'avance', av, 'gente', gente, 'mio', mio,
    'premio', 20000, 'cobrado', yo is not null and exists (select 1 from comunidad_premios where semana = sem and jugador = yo),
    'anterior', case when ant.semana is null then null else json_build_object('tipo', ant.tipo, 'meta', ant.meta, 'avance', ava) end);
end $$;
revoke all on function public.meta_comunidad() from public;
grant execute on function public.meta_comunidad() to anon, authenticated;

create or replace function public.meta_reclamar() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); sem date; m public.comunidad_metas; av int; mio int; tot int := 0; lista jsonb := '[]'::jsonb; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from partidas where id = yo) then return json_build_object('ok', true, 'mp', 0); end if;
  for sem in select generate_series(mitopia_semana() - 14, mitopia_semana(), interval '7 days')::date loop
    select * into m from comunidad_metas where semana = sem; if not found then continue; end if;
    if exists (select 1 from comunidad_premios where semana = sem and jugador = yo) then continue; end if;
    execute format('select coalesce(sum(%I), 0), coalesce(sum(%I) filter (where jugador = $2), 0) from comunidad_aportes where semana = $1', m.tipo, m.tipo) into av, mio using sem, yo;
    if av < m.meta or mio <= 0 then continue; end if;
    insert into comunidad_premios(semana, jugador) values (sem, yo);
    tot := tot + 20000; lista := lista || jsonb_build_object('semana', sem, 'tipo', m.tipo);
  end loop;
  if tot = 0 then return json_build_object('ok', true, 'mp', 0, 'metas', lista); end if;
  res := mitopia_acredita(yo, tot, null, null, 0);
  return (res::jsonb || jsonb_build_object('mp', tot, 'metas', lista))::json;
end $$;
revoke all on function public.meta_reclamar() from public, anon;
grant execute on function public.meta_reclamar() to authenticated;

-- ============================================================
--  Récords (igual que antes) + tabla de la semana, retos y aporte a la comunidad
-- ============================================================
create or replace function public.registrar_record(p_sesion uuid, p_puntos int) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; tope numeric; antes int; sem date := mitopia_semana(); antes_sem int; retos_ok int;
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
  -- (v23.9) mejor marca de la semana, retos y comunidad
  select puntos into antes_sem from records_semana where jugador = yo and juego = s.juego and semana = sem;
  if antes_sem is null then insert into records_semana(jugador, juego, semana, puntos) values (yo, s.juego, sem, p_puntos);
  elsif p_puntos > antes_sem then update records_semana set puntos = p_puntos, fecha = now() where jugador = yo and juego = s.juego and semana = sem;
  end if;
  update retos set estado = 'ganado', logrado = p_puntos, cerrado = now()
   where para = yo and juego = s.juego and estado = 'abierto' and vence > now() and p_puntos > meta;
  get diagnostics retos_ok = row_count;
  perform mitopia_aporta(yo, 'partidas');
  return json_build_object('ok', true, 'nuevo', antes is null or p_puntos > antes, 'semana', antes_sem is null or p_puntos > antes_sem, 'retos', retos_ok);
end $$;
revoke all on function public.registrar_record(uuid, int) from public, anon;
grant execute on function public.registrar_record(uuid, int) to authenticated;

-- Regalos (igual que antes) + aporte a la comunidad + cuenta familiar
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
  perform mitopia_aporta(yo, 'regalos');
  return json_build_object('ok', true, 'version', fila.version + 1, 'quedan', tiene - p_cantidad);
end $$;
revoke all on function public.enviar_regalo(uuid, text, int, text) from public, anon;
grant execute on function public.enviar_regalo(uuid, text, int, text) to authenticated;

-- Centro de mando: si una familia olvida su PIN, JROV puede quitar la cuenta familiar
create or replace function public.adm_familiar_quitar(p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  delete from familiar where jugador = p_id; get diagnostics n = row_count;
  return json_build_object('ok', true, 'habia', n > 0);
end $$;
revoke all on function public.adm_familiar_quitar(uuid) from public, anon;
grant execute on function public.adm_familiar_quitar(uuid) to authenticated;
