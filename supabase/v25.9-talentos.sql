-- Mitopía v25.9 · Talentos de especie: las marcas se separan en «con talento» y «sin talento».
-- No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores.
--
-- Desde esta versión una criatura puede entrar a un juego con su talento activo (planear, romper un obstáculo,
-- segundos extra…). Para que las tablas sigan siendo justas, cada marca guarda con qué talento se hizo:
--
--  1) `records` y `records_semana` ganan la columna `talento`: '' si la partida fue sin talento, o el nombre del
--     talento que contó. Cada jugador tiene hasta dos marcas por juego: una sin talento y una con talento. Las
--     marcas que ya existían quedan como «sin talento», que es lo que eran.
--  2) `registrar_record` recibe el talento de la partida (por omisión, ninguno: las páginas viejas siguen sirviendo).
--  3) `tabla_semanal` da la tabla de una de las dos categorías.
--  4) Torneo por tierra: una marca sin talento se compara con la mejor marca sin talento de la semana; una marca
--     con talento, con la mejor de la semana a secas. A cada jugador le cuenta la que mejor le quedó, así que
--     entrar con talento nunca regala puntos y entrar sin talento nunca compite contra quien lo llevó.
--  5) Retos entre jugadores: la marca a superar es sin talento y solo se gana con una partida sin talento.
--  6) Centro de mando: la lista de récords y la ficha de cada jugador dicen la categoría, se puede quitar una
--     sola marca y el resumen sigue contando jugadores por juego.

-- ============================================================
--  1) La categoría de cada marca
-- ============================================================
create or replace function public.mitopia_es_talento(p_talento text) returns boolean
language sql immutable set search_path = public as $$
  select p_talento in ('', 'alas', 'aletas', 'zancada', 'fuerza', 'suerte', 'memoria')
$$;
revoke all on function public.mitopia_es_talento(text) from public, anon, authenticated;

alter table public.records        add column if not exists talento text not null default '';
alter table public.records_semana add column if not exists talento text not null default '';

alter table public.records        drop constraint if exists records_talento_valido;
alter table public.records        add constraint records_talento_valido check (public.mitopia_es_talento(talento));
alter table public.records_semana drop constraint if exists records_semana_talento_valido;
alter table public.records_semana add constraint records_semana_talento_valido check (public.mitopia_es_talento(talento));

-- La llave: una marca por jugador, juego y categoría (y semana, en la tabla semanal).
alter table public.records        drop constraint if exists records_pkey;
alter table public.records        add primary key (jugador, juego, talento);
alter table public.records_semana drop constraint if exists records_semana_pkey;
alter table public.records_semana add primary key (jugador, juego, semana, talento);

drop index if exists public.records_juego;
create index if not exists records_tabla on public.records (juego, talento, puntos desc);
drop index if exists public.records_semana_tabla;
create index if not exists records_semana_categoria on public.records_semana (semana, juego, talento, puntos desc);

-- ============================================================
--  2) Registrar una marca, en su categoría
-- ============================================================
drop function if exists public.registrar_record(uuid, int);
create or replace function public.registrar_record(p_sesion uuid, p_puntos int, p_talento text default '') returns json
language plpgsql security definer set search_path = public as $$
declare
  yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; tope numeric; antes int; antes_sem int; retos_ok int := 0;
  sem date := mitopia_semana(); categoria text := coalesce(p_talento, '');
begin
  if not mitopia_es_talento(categoria) then raise exception 'Talento inválido' using errcode = '22023'; end if;
  select * into s from juegos_sesiones where id = p_sesion and jugador = yo for update;
  if not found or s.usada then return json_build_object('ok', false, 'motivo', 'sesion'); end if;
  update juegos_sesiones set usada = true where id = p_sesion;
  seg := extract(epoch from now() - s.inicio);
  tope := least(1000000, 150 * seg + 2000);  -- (v22.2) juegos 3D y Gran Tablero
  if seg < 3 or seg > 3600 or p_puntos < 0 or p_puntos > tope then
    insert into alertas(jugador, tipo, detalle) values (yo, 'record', json_build_object('juego', s.juego, 'puntos', p_puntos, 'segundos', round(seg))::jsonb);
    return json_build_object('ok', false, 'motivo', 'imposible');
  end if;
  select puntos into antes from records where jugador = yo and juego = s.juego and talento = categoria;
  if antes is null then insert into records(jugador, juego, talento, puntos) values (yo, s.juego, categoria, p_puntos);
  elsif p_puntos > antes then update records set puntos = p_puntos, fecha = now() where jugador = yo and juego = s.juego and talento = categoria;
  end if;
  select puntos into antes_sem from records_semana where jugador = yo and juego = s.juego and semana = sem and talento = categoria;
  if antes_sem is null then insert into records_semana(jugador, juego, semana, talento, puntos) values (yo, s.juego, sem, categoria, p_puntos);
  elsif p_puntos > antes_sem then update records_semana set puntos = p_puntos, fecha = now() where jugador = yo and juego = s.juego and semana = sem and talento = categoria;
  end if;
  if categoria = '' then  -- un reto solo se gana sin talento
    update retos set estado = 'ganado', logrado = p_puntos, cerrado = now()
     where para = yo and juego = s.juego and estado = 'abierto' and vence > now() and p_puntos > meta;
    get diagnostics retos_ok = row_count;
  end if;
  perform mitopia_aporta(yo, 'partidas');
  return json_build_object('ok', true, 'nuevo', antes is null or p_puntos > antes, 'semana', antes_sem is null or p_puntos > antes_sem,
                           'retos', retos_ok, 'talento', categoria);
end $$;
revoke all on function public.registrar_record(uuid, int, text) from public, anon;
grant execute on function public.registrar_record(uuid, int, text) to authenticated;

-- ============================================================
--  3) Tabla de la semana de un juego, por categoría
-- ============================================================
drop function if exists public.tabla_semanal(text);
create or replace function public.tabla_semanal(p_juego text, p_con_talento boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
declare sem date := mitopia_semana(); yo uuid := auth.uid(); t json; mio json; con_talento boolean := coalesce(p_con_talento, false);
begin
  if p_juego !~ '^[a-z0-9_-]{1,30}$' then raise exception 'Juego inválido' using errcode = '22023'; end if;
  select coalesce(json_agg(x order by x.lugar), '[]'::json) into t from (
    select row_number() over (order by r.puntos desc, r.fecha) as lugar, p.nick, p.nivel, r.puntos, r.jugador = yo as yo
    from records_semana r join perfiles p on p.id = r.jugador
    where r.semana = sem and r.juego = p_juego and (r.talento <> '') = con_talento
      and not exists (select 1 from suspensiones s where s.jugador = r.jugador and s.hasta > now())
    order by r.puntos desc, r.fecha limit 20) x;
  if yo is not null then
    select json_build_object('lugar', x.lugar, 'puntos', x.puntos) into mio from (
      select r.jugador, row_number() over (order by r.puntos desc, r.fecha) as lugar, r.puntos
      from records_semana r where r.semana = sem and r.juego = p_juego and (r.talento <> '') = con_talento) x
    where x.jugador = yo;
  end if;
  return json_build_object('semana', sem, 'juego', p_juego, 'con_talento', con_talento, 'tabla', t, 'yo', mio);
end $$;
revoke all on function public.tabla_semanal(text, boolean) from public;
grant execute on function public.tabla_semanal(text, boolean) to anon, authenticated;

-- ============================================================
--  4) Torneo por tierra: cada marca se mide contra las de su categoría
-- ============================================================
-- Por juego, 1000 × tus puntos / la mejor marca de la semana con la que te toca compararte:
--   sin talento → la mejor sin talento · con talento → la mejor de todas.
-- De las dos categorías de un jugador en un juego cuenta la que le dio más.
create or replace function public.mitopia_torneo_tabla(p_semana date)
returns table(jugador uuid, puntos int, juegos int, ultima timestamptz)
language sql stable security definer set search_path = public as $$
  with j as (select json_array_elements_text(torneo_tierra(p_semana)->'juegos') as juego),
  marcas as (
    select r.jugador, r.juego, r.puntos, r.fecha, r.talento <> '' as con_talento,
           max(r.puntos) filter (where r.talento = '') over (partition by r.juego) as mejor_sin_talento,
           max(r.puntos) over (partition by r.juego) as mejor
    from records_semana r join j on j.juego = r.juego
    where r.semana = p_semana),
  por_juego as (
    select m.jugador, m.juego, max(m.fecha) as fecha,
           max(case when m.con_talento and m.mejor > 0 then round(1000.0 * m.puntos / m.mejor)
                    when not m.con_talento and m.mejor_sin_talento > 0 then round(1000.0 * m.puntos / m.mejor_sin_talento)
                    else 0 end) as puntos
    from marcas m group by m.jugador, m.juego)
  select p.jugador, sum(p.puntos)::int, count(*)::int, max(p.fecha)
  from por_juego p
  where not exists (select 1 from suspensiones s where s.jugador = p.jugador and s.hasta > now())
  group by p.jugador
$$;
revoke all on function public.mitopia_torneo_tabla(date) from public, anon, authenticated;

-- ============================================================
--  5) Retos: la marca a superar es sin talento
-- ============================================================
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
  select greatest(coalesce((select puntos from records_semana where jugador = yo and juego = p_juego and semana = mitopia_semana() and talento = ''), 0),
                  coalesce((select puntos from records where jugador = yo and juego = p_juego and talento = ''), 0)) into m;
  if m <= 0 then raise exception 'Primero juega ese juego sin talento para tener una marca que superar.' using errcode = 'P0001'; end if;
  if exists (select 1 from retos where de = yo and para = p_para and juego = p_juego and estado = 'abierto' and vence > now()) then
    raise exception 'Ya le mandaste ese reto. Espera su respuesta.' using errcode = 'P0001'; end if;
  select count(*) into n from retos where de = yo and creado > now() - interval '1 day';
  if n >= 5 then raise exception 'Ya mandaste 5 retos hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  insert into retos(de, para, juego, meta) values (yo, p_para, p_juego, m);
  return json_build_object('ok', true, 'meta', m);
end $$;
revoke all on function public.reto_lanzar(uuid, text) from public, anon;
grant execute on function public.reto_lanzar(uuid, text) to authenticated;

-- ============================================================
--  6) Centro de mando: récords con su categoría
-- ============================================================
create or replace function public.adm_records(p_juego text default '') returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x), '[]'::json) from (
    select r.juego, r.talento, r.puntos, r.fecha, r.jugador, p.nick,
           rank() over (partition by r.juego, r.talento <> '' order by r.puntos desc) as lugar
    from records r left join perfiles p on p.id = r.jugador
    where coalesce(p_juego, '') = '' or r.juego = p_juego
    order by r.juego, r.talento <> '', r.puntos desc limit 400) x where coalesce(p_juego, '') <> '' or x.lugar <= 3);
end $$;

-- Quita la marca de una categoría; sin `p_talento`, las dos.
drop function if exists public.adm_borrar_record(uuid, text);
create or replace function public.adm_borrar_record(p_jugador uuid, p_juego text, p_talento text default null) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  delete from records where jugador = p_jugador and juego = p_juego and (p_talento is null or talento = p_talento);
  get diagnostics n = row_count;
  return json_build_object('ok', n >= 1, 'quitados', n);
end $$;

-- El resumen cuenta jugadores por juego (antes contaba marcas, que era lo mismo: había una por jugador).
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
    'juegos',      (select coalesce(json_agg(x), '[]'::json) from (select juego, count(distinct jugador) jugadores, max(puntos) mejor from records group by juego order by count(distinct jugador) desc, juego limit 8) x));
end $$;

-- La ficha de un jugador dice la categoría de cada marca.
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
    'records', (select coalesce(json_agg(x order by x.puntos desc), '[]'::json) from (select juego, talento, puntos, fecha from records where jugador = p_id) x),
    'regalos', (select coalesce(json_agg(g order by g.creado desc), '[]'::json) from (
        select g.creado, g.objeto, g.cantidad, (select nick from perfiles where id = g.de) as de, (select nick from perfiles where id = g.para) as para
        from regalos g where g.de = p_id or g.para = p_id order by g.creado desc limit 12) g),
    'premios', (select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (select mitopuntos, tipo, objeto, cantidad, nota, creado, reclamado from premios where para = p_id order by creado desc limit 12) x));
end $$;

do $$ declare f text; begin
  foreach f in array array['adm_records(text)', 'adm_borrar_record(uuid, text, text)', 'adm_resumen()', 'adm_jugador(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
