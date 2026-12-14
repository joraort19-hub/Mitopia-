-- ============================================================
--  Mitopía v24.0 · Mundo vivo: clubes del barrio, nombre del Oasis en el torneo y una tabla de premios para cada rueda
--  Un club es un grupo de hasta 20 jugadores con una misión semanal en equipo.
--  Sin texto libre: el nombre, el lema, la insignia y el color se eligen de listas
--  fijas (seguro para niños, no hace falta moderar). No hay chat dentro del club.
--  Respeta la cuenta familiar: si un adulto apagó la Plaza, también se apagan los clubes.
--  Necesita v23.9 (comunidad_aportes, mitopia_acredita, mitopia_semana, mitopia_familiar).
--  Se puede volver a ejecutar sin perder datos. No borra tablas ni políticas.
-- ============================================================

create or replace function public.club_palabras() returns json
language sql immutable as $$
  select json_build_object(
    'nombres', array['Estrellas','Cometas','Burbujas','Luciérnagas','Nubes','Galletas','Brújulas','Semillas','Linternas','Caracolas','Chispas','Auroras','Plumas','Campanas','Lunas','Hojas'],
    'apellidos', array['del Gran Árbol','de Villa Dulce','de la Aurora','del Oasis','de Coralina','de la Caldera','de Cempasúchil','de Draco','de los Héroes','Viajeras','Valientes','Soñadoras','Brillantes','Dormilonas','Curiosas','Risueñas'],
    'lemas', array['¡Juntos llegamos más lejos!','Una partida más y a dormir','Compartir es lo nuestro','Ninguna criatura se queda atrás','¡A explorar todas las tierras!','Pequeños pasos, grandes aventuras','Con calma y con cariño','¡Que brille el Gran Árbol!'],
    'insignias', array['estrella','corazon','hoja','luna','sol','trofeo','arbol','nube','rayo','huella','campana','pastel'],
    'colores', array['#e0567a','#f28a1c','#d9a640','#3fae5a','#22a9c0','#3a6fd8','#7b5cd6','#c25bc4'])
$$;
grant execute on function public.club_palabras() to anon, authenticated;

create table if not exists public.clubes (
  id        bigint generated always as identity primary key,
  nombre    text not null unique,
  lema      int  not null check (lema between 1 and 8),
  insignia  int  not null check (insignia between 1 and 12),
  color     int  not null check (color between 1 and 8),
  creador   uuid references public.perfiles(id) on delete set null,
  creado    timestamptz not null default now()
);
alter table public.clubes enable row level security;
revoke all on public.clubes from anon, authenticated;

create table if not exists public.club_miembros (
  jugador  uuid primary key references public.perfiles(id) on delete cascade,
  club     bigint not null references public.clubes(id) on delete cascade,
  desde    timestamptz not null default now()
);
create index if not exists club_miembros_club on public.club_miembros (club);
alter table public.club_miembros enable row level security;
revoke all on public.club_miembros from anon, authenticated;
create or replace trigger zz_suspension before insert on public.club_miembros for each row execute function public.mitopia_suspension();

-- Cuántos clubes creó cada quien (los clubes vacíos se quitan, así que se cuenta aparte)
create table if not exists public.club_creados (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  creado   timestamptz not null default now()
);
create index if not exists club_creados_jugador on public.club_creados (jugador, creado desc);
alter table public.club_creados enable row level security;
revoke all on public.club_creados from anon, authenticated;

create table if not exists public.club_premios (
  semana   date not null,
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  club     bigint,
  creado   timestamptz not null default now(),
  primary key (semana, jugador)
);
alter table public.club_premios enable row level security;
revoke all on public.club_premios from anon, authenticated;

-- Misión del club: entre todos, N partidas en la semana (N crece con los miembros)
create or replace function public.mitopia_club_meta(p_club bigint) returns int
language sql stable security definer set search_path = public as $$
  select greatest(20, 15 * (select count(*) from club_miembros where club = p_club))::int
$$;
revoke all on function public.mitopia_club_meta(bigint) from public, anon, authenticated;

create or replace function public.mitopia_club_avance(p_club bigint, p_semana date) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(a.partidas), 0)::int from comunidad_aportes a join club_miembros m on m.jugador = a.jugador
  where m.club = p_club and a.semana = p_semana
$$;
revoke all on function public.mitopia_club_avance(bigint, date) from public, anon, authenticated;

create or replace function public.mitopia_club_json(p_club bigint) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', c.id, 'nombre', c.nombre, 'lema', c.lema, 'insignia', c.insignia, 'color', c.color, 'creado', c.creado,
    'miembros', (select count(*) from club_miembros where club = c.id),
    'meta', mitopia_club_meta(c.id), 'avance', mitopia_club_avance(c.id, mitopia_semana()))
  from clubes c where c.id = p_club
$$;
revoke all on function public.mitopia_club_json(bigint) from public, anon, authenticated;

create or replace function public.clubes_lista() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(mitopia_club_json(x.id) order by x.n desc, x.id), '[]'::json)
  from (select c.id, (select count(*) from club_miembros m where m.club = c.id) as n from clubes c) x
  where x.n > 0
  limit 40
$$;
revoke all on function public.clubes_lista() from public;
grant execute on function public.clubes_lista() to anon, authenticated;

create or replace function public.mi_club() returns json
language plpgsql stable security definer set search_path = public as $$
declare yo uuid := auth.uid(); cl bigint; sem date := mitopia_semana();
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select club into cl from club_miembros where jugador = yo;
  if cl is null then return json_build_object('club', null); end if;
  return json_build_object('club', mitopia_club_json(cl),
    'cobrado', exists (select 1 from club_premios where semana = sem and jugador = yo),
    'miembros', (select coalesce(json_agg(json_build_object('nick', p.nick, 'nivel', p.nivel, 'visto', p.visto, 'yo', p.id = yo,
                   'partidas', coalesce((select a.partidas from comunidad_aportes a where a.jugador = m.jugador and a.semana = sem), 0))
                   order by p.nick), '[]'::json)
                 from club_miembros m join perfiles p on p.id = m.jugador where m.club = cl));
end $$;
revoke all on function public.mi_club() from public, anon;
grant execute on function public.mi_club() to authenticated;

create or replace function public.club_crear(p_nombre int, p_apellido int, p_lema int, p_insignia int, p_color int) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); w json := club_palabras(); nom text; nuevo bigint;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from perfiles where id = yo) then raise exception 'Primero entra al Mundo en línea' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'plaza') then raise exception 'Los clubes están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if exists (select 1 from club_miembros where jugador = yo) then raise exception 'Ya estás en un club. Sal de él para crear otro.' using errcode = 'P0001'; end if;
  if p_nombre not between 1 and 16 or p_apellido not between 1 and 16 or p_lema not between 1 and 8 or p_insignia not between 1 and 12 or p_color not between 1 and 8 then
    raise exception 'Elige el nombre, el lema, la insignia y el color de las listas' using errcode = '22023'; end if;
  if (select count(*) from club_creados where jugador = yo and creado > now() - interval '1 day') >= 2 then
    raise exception 'Ya creaste 2 clubes hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  nom := 'Las ' || (w->'nombres'->>(p_nombre - 1)) || ' ' || (w->'apellidos'->>(p_apellido - 1));
  if exists (select 1 from clubes where nombre = nom) then raise exception 'Ya existe un club con ese nombre. Elige otra combinación.' using errcode = 'P0001'; end if;
  insert into clubes(nombre, lema, insignia, color, creador) values (nom, p_lema, p_insignia, p_color, yo) returning id into nuevo;
  insert into club_miembros(jugador, club) values (yo, nuevo);
  insert into club_creados(jugador) values (yo);
  return json_build_object('ok', true, 'club', mitopia_club_json(nuevo));
end $$;
revoke all on function public.club_crear(int, int, int, int, int) from public, anon;
grant execute on function public.club_crear(int, int, int, int, int) to authenticated;

create or replace function public.club_unirse(p_club bigint) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if not exists (select 1 from perfiles where id = yo) then raise exception 'Primero entra al Mundo en línea' using errcode = 'P0001'; end if;
  if mitopia_familiar(yo, 'plaza') then raise exception 'Los clubes están apagados por la cuenta familiar.' using errcode = 'P0001'; end if;
  if exists (select 1 from club_miembros where jugador = yo) then raise exception 'Ya estás en un club. Sal de él para unirte a otro.' using errcode = 'P0001'; end if;
  perform 1 from clubes where id = p_club for update;
  if not found then raise exception 'Ese club no existe' using errcode = 'P0001'; end if;
  if (select count(*) from club_miembros where club = p_club) >= 20 then raise exception 'Ese club ya está lleno (20 de 20).' using errcode = 'P0001'; end if;
  insert into club_miembros(jugador, club) values (yo, p_club);
  return json_build_object('ok', true, 'club', mitopia_club_json(p_club));
end $$;
revoke all on function public.club_unirse(bigint) from public, anon;
grant execute on function public.club_unirse(bigint) to authenticated;

-- Al salir, si el club se queda vacío se quita de la lista (el nombre queda libre)
create or replace function public.club_salir() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); cl bigint;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  delete from club_miembros where jugador = yo returning club into cl;
  if cl is null then raise exception 'No estás en ningún club' using errcode = 'P0001'; end if;
  delete from clubes where id = cl and not exists (select 1 from club_miembros where club = cl);
  return json_build_object('ok', true);
end $$;
revoke all on function public.club_salir() from public, anon;
grant execute on function public.club_salir() to authenticated;

-- Premio de la misión: 10,000 MP para cada miembro que aportó al menos una partida (esta semana y las 2 anteriores)
create or replace function public.club_reclamar() returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); cl bigint; sem date; mio int; tot int := 0; lista jsonb := '[]'::jsonb; res json;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select club into cl from club_miembros where jugador = yo;
  if cl is null then raise exception 'No estás en ningún club' using errcode = 'P0001'; end if;
  if not exists (select 1 from partidas where id = yo) then return json_build_object('ok', true, 'mp', 0); end if;
  for sem in select generate_series(mitopia_semana() - 14, mitopia_semana(), interval '7 days')::date loop
    if exists (select 1 from club_premios where semana = sem and jugador = yo) then continue; end if;
    select coalesce(partidas, 0) into mio from comunidad_aportes where jugador = yo and semana = sem;
    if coalesce(mio, 0) <= 0 or mitopia_club_avance(cl, sem) < mitopia_club_meta(cl) then continue; end if;
    insert into club_premios(semana, jugador, club) values (sem, yo, cl);
    tot := tot + 10000; lista := lista || jsonb_build_object('semana', sem);
  end loop;
  if tot = 0 then return json_build_object('ok', true, 'mp', 0, 'semanas', lista); end if;
  res := mitopia_acredita(yo, tot, null, null, 0);
  return (res::jsonb || jsonb_build_object('mp', tot, 'semanas', lista))::json;
end $$;
revoke all on function public.club_reclamar() from public, anon;
grant execute on function public.club_reclamar() to authenticated;

-- (v24.0) El Oasis se llama «Oasis Espejismo» en todo el sitio: el torneo usa el mismo nombre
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

-- (v24.0) Cada rueda con su propia tabla de premios (decisión de JROV): la Torre Dona da más comida y el Carrito más pinceles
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
