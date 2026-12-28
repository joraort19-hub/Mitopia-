-- ============================================================
--  Mitopía · La Copa del Gran Árbol
--  (torneo del Duelo de tesoros del 29 al 31 de diciembre de 2026, pedido por JROV el 28 de diciembre de 2026)
--
--  1) `copa_placas`: el Muro de Campeones, una placa numerada por cada copa que gana alguien.
--  2) `copa_aficion`: a qué tierra apoya cada quien en la Fronda, la grada del Estadio.
--  3) `copa_gana`: pone la placa de una copa. Solo mientras esa copa está abierta y media hora después de que cierra.
--  4) `copa_apoya`: elige o cambia tu lado de la Fronda.
--  5) `copa_muro`: lo que ve cualquiera, con o sin cuenta: las placas, cuántas son y cuánta gente apoya a cada tierra.
--  6) El Mundo en línea acepta los dos títulos de la Copa a quien los ganó.
--
--  Los duelos se juegan en el dispositivo, como las Aventuras: el servidor no los repite, solo guarda quién dijo que ganó y cuándo.
--  Por eso la placa es un recuerdo y no paga nada.
--
--  Va antes que el sitio de esta versión: el sitio anterior no usa nada de esto, y el nuevo, mientras no esté puesto, funciona
--  completo y dice que el Muro no se puede leer. No borra datos. Se puede correr varias veces. Córrelo después de todos los
--  archivos anteriores.
-- ============================================================

-- ---------- 1) El Muro de Campeones ----------
create table if not exists public.copa_placas (
  numero  int generated always as identity primary key,
  jugador uuid not null references public.perfiles(id) on delete cascade,
  torneo  text not null check (torneo in ('raiz', 'rama', 'estrella')),
  cuando  timestamptz not null default now(),
  constraint copa_placas_una_por_copa unique (jugador, torneo)
);
alter table public.copa_placas enable row level security;
-- Nadie la lee ni la escribe directamente: todo pasa por las funciones de abajo.
revoke all on public.copa_placas from anon, authenticated;

-- ---------- 2) La Fronda ----------
create table if not exists public.copa_aficion (
  jugador uuid primary key references public.perfiles(id) on delete cascade,
  tierra  text not null check (tierra ~ '^[a-z]{2,20}$'),
  desde   timestamptz not null default now()
);
create index if not exists copa_aficion_tierra on public.copa_aficion (tierra);
alter table public.copa_aficion enable row level security;
revoke all on public.copa_aficion from anon, authenticated;

-- ---------- 3) Poner una placa ----------
-- Cuándo se puede: cada copa abre en su día, a la medianoche de México, y las tres cierran juntas al terminar el 31. La media
-- hora de más es para quien ganó en el último minuto con mala conexión. Las mismas fechas están en herramientas/copa/datos/copa.json.
create or replace function public.copa_abierta(p_torneo text, p_cuando timestamptz default now()) returns boolean
language sql stable set search_path = public as $$
  select coalesce(p_cuando >= timestamptz '2026-12-29 06:00:00+00' + make_interval(hours => 24 * (array_position(array['raiz', 'rama', 'estrella'], p_torneo) - 1))
              and p_cuando <  timestamptz '2027-01-01 06:30:00+00', false);
$$;
revoke all on function public.copa_abierta(text, timestamptz) from public, anon, authenticated;

-- Contesta el número de la placa. Si ya la tenías, el de siempre, aunque la Copa ya haya cerrado.
create or replace function public.copa_gana(p_torneo text) returns int
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); mia int;
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_torneo is null or p_torneo not in ('raiz', 'rama', 'estrella') then
    raise exception 'Esa copa no existe' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('copa_placas'));         -- de una en una, para que la numeración no se salte lugares
  select numero into mia from copa_placas where jugador = yo and torneo = p_torneo;
  if found then return mia; end if;
  if not copa_abierta(p_torneo) then raise exception 'Esa copa no está abierta' using errcode = 'P0001'; end if;
  if mitopia_fuera_de_tablas(yo) then raise exception 'Mientras tu cuenta está en pausa o en revisión no puedes poner placas' using errcode = 'P0001'; end if;
  if not exists (select 1 from perfiles where id = yo) then raise exception 'Primero crea tu perfil' using errcode = 'P0001'; end if;
  insert into copa_placas(jugador, torneo) values (yo, p_torneo) returning numero into mia;
  return mia;
end $$;
revoke all on function public.copa_gana(text) from public, anon;
grant execute on function public.copa_gana(text) to authenticated;

-- ---------- 4) Elegir tu lado de la Fronda ----------
create or replace function public.copa_apoya(p_tierra text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if p_tierra is null or not p_tierra = any(mitopia_tierras()) then
    raise exception 'Esa tierra no existe' using errcode = '22023';
  end if;
  if not exists (select 1 from perfiles where id = yo) then raise exception 'Primero crea tu perfil' using errcode = 'P0001'; end if;
  insert into copa_aficion(jugador, tierra) values (yo, p_tierra)
    on conflict (jugador) do update set tierra = excluded.tierra, desde = now() where copa_aficion.tierra <> excluded.tierra;
end $$;
revoke all on function public.copa_apoya(text) from public, anon;
grant execute on function public.copa_apoya(text) to authenticated;

-- ---------- 5) Lo que ve cualquiera ----------
-- { placas: [{ numero, nombre, copa, cuando, corona }], total, fronda: { isla: 12, … } }. Las placas van en orden; si son
-- muchas, las primeras y las más nuevas. Quien está fuera de las tablas públicas tampoco sale aquí. `corona`: ya tiene las tres.
create or replace function public.copa_muro() returns json
language sql stable security definer set search_path = public as $$
  with a_la_vista as (
    select c.numero, p.nick, c.torneo, c.cuando, count(*) over (partition by c.jugador) = 3 as corona,
           row_number() over (order by c.numero) as desde_el_inicio, row_number() over (order by c.numero desc) as desde_el_final
    from copa_placas c join perfiles p on p.id = c.jugador where not mitopia_fuera_de_tablas(c.jugador))
  select json_build_object(
    'placas', (select coalesce(json_agg(json_build_object('numero', numero, 'nombre', nick, 'copa', torneo, 'cuando', cuando, 'corona', corona) order by numero), '[]'::json)
               from a_la_vista where desde_el_inicio <= 30 or desde_el_final <= 90),
    'total', (select count(*) from a_la_vista),
    'fronda', (select coalesce(json_object_agg(tierra, cuantas), '{}'::json) from (select tierra, count(*) as cuantas from copa_aficion group by tierra) f));
$$;
revoke all on function public.copa_muro() from public;
grant execute on function public.copa_muro() to anon, authenticated;

-- ---------- 6) Los títulos que se ganan en la partida ----------
-- La misma función de la v29.0, con los dos de la Copa.
create or replace function public.mitopia_titulos_de_la_partida(p_yo uuid) returns text[]
language plpgsql stable set search_path = public as $$
declare suyo jsonb; secretos jsonb; reputacion int; copas int; ganados text[];
        del_album jsonb := '{"isla":"Alma de los Primeros Días","aurora":"Amistad de la Aurora","caldera":"Décima Pieza de la Gran Máquina","cempasuchil":"Manos de Cempasúchil","coralina":"Familia de la Abuela","draco":"Confianza de Brasita","dulce":"Ingrediente Secreto de Villa Dulce","heroes":"Cualquiera lo Habría Hecho","oasis":"Vecindad del Espejismo"}';
        de_la_botica jsonb := '{"30":"Alquimista de la Botica","90":"Gran alquimista de la Botica","200":"Leyenda del caldero"}';
        de_la_copa jsonb := '{"1":"Orgullo de la Primera Copa","3":"Leyenda de la Primera Copa"}';       -- con cuántas copas
begin
  select datos->'clasico' into suyo from partidas where id = p_yo;
  secretos := case when jsonb_typeof(suyo->'secretos'->'tesoros') = 'object' then suyo->'secretos'->'tesoros' else '{}'::jsonb end;
  reputacion := case when suyo->'pociones'->>'rep' ~ '^[0-9]{1,6}$' then (suyo->'pociones'->>'rep')::int else 0 end;
  select count(*) into copas from unnest(array['raiz', 'rama', 'estrella']) torneo
    where coalesce(suyo->'copa'->'torneos'->torneo->>'ganada', '') ~ '^[1-9][0-9]*$';
  select coalesce(array_agg(titulo), '{}') into ganados from (
    select value as titulo from jsonb_each_text(del_album) where coalesce(secretos->>key, '') not in ('', '0', 'false')
    union all select 'Cronista de Mitopía' where coalesce(suyo->'secretos'->>'fin', '') not in ('', '0', 'false')
    union all select value from jsonb_each_text(de_la_botica) where reputacion >= key::int
    union all select value from jsonb_each_text(de_la_copa) where copas >= key::int) de_todos;
  return ganados;
end $$;
revoke all on function public.mitopia_titulos_de_la_partida(uuid) from public, anon, authenticated;
