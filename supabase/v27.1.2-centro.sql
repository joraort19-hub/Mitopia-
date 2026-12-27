-- ============================================================
--  Mitopía v27.1 · El Centro de mando gobierna el mundo
--  (opciones 14 a 27 del Centro de mando, aprobadas por JROV el 27 de diciembre de 2026)
--
--   1) Ajustes: lo que se cambia desde el Centro sin publicar una versión (palancas de la economía, medidas de las
--      alertas, interruptores, mantenimiento y destacados). Lo que nadie ha tocado vale lo de fábrica.
--   2) Calendario: avisos, temas, premios y días de doble premio que empiezan y terminan solos a su hora.
--   3) Interruptores y mantenimiento.
--   4) Economía: cuántos Mitopuntos nacen y se gastan cada día, y por dónde.
--   5) Alertas con las medidas de JROV, agrupadas por jugador.
--   6) Congelar una partida: sigue jugando, pero no regala, no comercia ni sale en las tablas.
--   7) Copias de cada partida: una por día, para devolver lo perdido o deshacer una trampa.
--   8) El Heraldo, las encuestas y el buzón.
--   9) Salud, embudo y uso: errores y conteos anónimos (nunca dicen quién).
--  10) mundo_vigente(): todo lo que el sitio necesita saber, en una sola consulta.
--
--  Va antes que el sitio de esta versión: el sitio anterior sigue funcionando con estas reglas puestas.
--  Se puede repetir sin perder datos.
-- ============================================================

-- ---------- 1) Ajustes ----------
create table if not exists public.centro_ajustes (
  clave    text primary key,
  valor    jsonb not null,
  cambiado timestamptz not null default now()
);
alter table public.centro_ajustes enable row level security;
revoke all on public.centro_ajustes from anon, authenticated;

create or replace function public.mitopia_de_fabrica(p_clave text) returns jsonb
language sql immutable set search_path = public as $$
  select case p_clave
    -- «rueda»: los cinco premios en Mitopuntos, del más chico al más grande. «interes» va en por ciento al día.
    when 'palancas'      then '{"tope": 150000, "interes": 1, "interes_max": 50000, "rueda": [5000, 10000, 25000, 50000, 100000]}'
    when 'alertas'       then '{"salto_base": 2000000, "salto_minuto": 200000, "objetos_base": 200, "objetos_minuto": 20, "record_base": 2000, "record_segundo": 150}'
    when 'apagados'      then '[]'
    when 'mantenimiento' then '{"activo": false}'
    when 'destacados'    then '{}'
  end::jsonb;
$$;

create or replace function public.mitopia_ajuste(p_clave text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when jsonb_typeof(f) = 'object' then f || coalesce(a.valor, '{}'::jsonb) else coalesce(a.valor, f) end
  from mitopia_de_fabrica(p_clave) f left join centro_ajustes a on a.clave = p_clave;
$$;

create or replace function public.mitopia_exige_numero(p_valor jsonb, p_nombre text, p_minimo numeric, p_maximo numeric) returns void
language plpgsql immutable set search_path = public as $$
begin
  if jsonb_typeof(p_valor) is distinct from 'number' or (p_valor #>> '{}')::numeric not between p_minimo and p_maximo then
    raise exception '% debe ser un número de % a %.', p_nombre, p_minimo, p_maximo using errcode = '22023'; end if;
end $$;

-- Lo que se puede apagar: una zona del mundo o un juego («juego:nado»).
create or replace function public.mitopia_es_interruptor(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p in ('plaza', 'trueques', 'regalos', 'registro') or p ~ '^juego:[a-z0-9_-]{1,30}$', false);
$$;

-- Revisa un ajuste antes de guardarlo; si algo no cuadra lo dice con palabras que JROV entiende.
create or replace function public.mitopia_revisa_ajuste(p_clave text, p_valor jsonb) returns void
language plpgsql immutable set search_path = public as $$
declare de_fabrica jsonb := mitopia_de_fabrica(p_clave); que text; x jsonb;
begin
  if de_fabrica is null then raise exception 'Ese ajuste no existe' using errcode = '22023'; end if;
  if jsonb_typeof(p_valor) is distinct from jsonb_typeof(de_fabrica) then raise exception 'Ajuste con forma inválida' using errcode = '22023'; end if;
  if p_clave in ('palancas', 'alertas') and exists (select 1 from jsonb_object_keys(p_valor) k where not de_fabrica ? k) then
    raise exception 'Ajuste con forma inválida' using errcode = '22023'; end if;
  case p_clave
    when 'palancas' then
      x := de_fabrica || p_valor;
      perform mitopia_exige_numero(x->'tope', 'El tope del día', 10000, 10000000);
      perform mitopia_exige_numero(x->'interes', 'El interés', 0, 5);
      perform mitopia_exige_numero(x->'interes_max', 'El máximo de interés', 0, 1000000);
      if jsonb_typeof(x->'rueda') <> 'array' or jsonb_array_length(x->'rueda') <> 5 then
        raise exception 'Las ruedas llevan cinco premios' using errcode = '22023'; end if;
      for i in 0..4 loop perform mitopia_exige_numero(x->'rueda'->i, 'Cada premio de las ruedas', 0, 1000000); end loop;
    when 'alertas' then
      for que in select jsonb_object_keys(p_valor) loop perform mitopia_exige_numero(p_valor->que, 'Cada medida', 0, 100000000); end loop;
    when 'apagados' then
      if exists (select 1 from jsonb_array_elements(p_valor) e where not mitopia_es_interruptor(e #>> '{}')) then
        raise exception 'Ese interruptor no existe' using errcode = '22023'; end if;
    when 'mantenimiento' then
      if jsonb_typeof(p_valor->'activo') is distinct from 'boolean' or char_length(coalesce(p_valor->>'mensaje', '')) > 160 then
        raise exception 'El mensaje de mantenimiento es de 160 letras o menos' using errcode = '22023'; end if;
      perform (p_valor->>'hasta')::timestamptz;
    when 'destacados' then
      for que, x in select * from jsonb_each(p_valor) loop
        if que not in ('juego', 'tierra', 'tienda') or coalesce(x->>'id', '') !~ '^[a-z0-9_-]{1,40}$' or char_length(coalesce(x->>'frase', '')) > 80 then
          raise exception 'Cada destacado lleva un juego, una tierra o una tienda, y una frase de 80 letras o menos' using errcode = '22023'; end if;
      end loop;
  end case;
end $$;

-- Los ajustes tal como valen hoy, con lo de fábrica al lado para poder volver.
create or replace function public.adm_ajustes() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select json_object_agg(k, json_build_object('valor', mitopia_ajuste(k), 'fabrica', mitopia_de_fabrica(k),
                                                      'cambiado', (select cambiado from centro_ajustes where clave = k)))
          from unnest(array['palancas', 'alertas', 'apagados', 'mantenimiento', 'destacados']) k);
end $$;

-- Cambia un ajuste. Sin valor, vuelve a lo de fábrica.
create or replace function public.adm_ajustar(p_clave text, p_valor jsonb default null) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  if p_valor is null or jsonb_typeof(p_valor) = 'null' then delete from centro_ajustes where clave = p_clave;
  else
    perform mitopia_revisa_ajuste(p_clave, p_valor);
    insert into centro_ajustes(clave, valor) values (p_clave, p_valor)
      on conflict (clave) do update set valor = excluded.valor, cambiado = now();
  end if;
  return mitopia_ajuste(p_clave)::json;
end $$;

-- ---------- 2) Calendario de eventos ----------
-- No hay reloj que los encienda: cada consulta mira qué evento está en su hora.
create table if not exists public.eventos (
  id      bigint generated always as identity primary key,
  tipo    text not null check (tipo in ('aviso', 'tema', 'premio', 'doble')),
  titulo  text not null check (char_length(titulo) between 1 and 80),
  datos   jsonb not null default '{}'::jsonb,
  desde   timestamptz not null,
  hasta   timestamptz not null,
  creado  timestamptz not null default now(),
  constraint eventos_duracion check (hasta > desde and hasta <= desde + interval '62 days')
);
create index if not exists eventos_hasta on public.eventos (hasta);
alter table public.eventos enable row level security;
revoke all on public.eventos from anon, authenticated;

-- A quién ya se le dio el premio de un evento.
create table if not exists public.eventos_premios (
  evento  bigint not null references public.eventos(id) on delete cascade,
  jugador uuid   not null references public.perfiles(id) on delete cascade,
  primary key (evento, jugador)
);
create index if not exists eventos_premios_jugador on public.eventos_premios (jugador);
alter table public.eventos_premios enable row level security;
revoke all on public.eventos_premios from anon, authenticated;

create or replace function public.mitopia_es_tema(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p in ('principal', 'bosque', 'aurora', 'real', 'nevada', 'nochebuena', 'jengibre', 'clasico', 'auto'), false);
$$;

-- ¿Hoy se da doble? «juegos» o «ruedas».
create or replace function public.mitopia_doble(p_donde text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from eventos where tipo = 'doble' and now() >= desde and now() < hasta and datos->>'en' in (p_donde, 'ambos'));
$$;

-- El aviso y el tema que se ven: entre los puestos a mano y los del calendario gana el que empezó después.
create or replace function public.aviso_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'texto', texto, 'tono', tono, 'hasta', hasta, 'evento', evento) from (
    select id, texto, tono, desde, hasta, null::bigint as evento from avisos where desde <= now() and (hasta is null or hasta > now())
    union all  -- con el número en negativo, para que cerrar uno no cierre otro
    select -id, datos->>'texto', datos->>'tono', desde, hasta, id from eventos where tipo = 'aviso' and desde <= now() and hasta > now()) a
  order by desde desc limit 1;
$$;

create or replace function public.tema_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'piel', piel, 'modo', modo, 'hasta', hasta, 'evento', evento) from (
    select id, piel, modo, desde, hasta, null::bigint as evento from tema_global where desde <= now() and (hasta is null or hasta > now())
    union all
    select -id, datos->>'piel', datos->>'modo', desde, hasta, id from eventos where tipo = 'tema' and desde <= now() and hasta > now()) t
  order by desde desc limit 1;
$$;

-- Los premios de un evento llegan a cada jugador la primera vez que entra mientras dura.
create or replace function public.mitopia_reparte_eventos(p_yo uuid) returns void
language sql security definer set search_path = public as $$
  with nuevos as (
    insert into eventos_premios(evento, jugador)
    select e.id, p_yo from eventos e
    where e.tipo = 'premio' and e.desde <= now() and e.hasta > now() and exists (select 1 from perfiles where id = p_yo)
    on conflict do nothing returning evento)
  insert into premios(para, mitopuntos, tipo, objeto, cantidad, nota)
  select p_yo, coalesce((e.datos->>'mitopuntos')::int, 0), e.datos->>'tipo', e.datos->>'objeto', coalesce((e.datos->>'cantidad')::int, 0), e.titulo
  from nuevos n join eventos e on e.id = n.evento;
$$;

create or replace function public.mis_premios() returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_reparte_eventos(auth.uid());
  return (select coalesce(json_agg(json_build_object('id', id, 'mitopuntos', mitopuntos, 'tipo', tipo, 'objeto', objeto, 'cantidad', cantidad,
                                                     'nota', nota, 'creado', creado) order by creado), '[]'::json)
          from premios where para = auth.uid() and reclamado is null);
end $$;

create or replace function public.adm_eventos() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.desde), '[]'::json) from (
    select e.id, e.tipo, e.titulo, e.datos, e.desde, e.hasta, e.desde <= now() and e.hasta > now() as activo, e.hasta <= now() as termino,
           case when e.tipo = 'premio' then (select count(*) from eventos_premios p where p.evento = e.id) end as entregados
    from eventos e where e.hasta > now() - interval '30 days' order by e.desde desc limit 120) x);
end $$;

-- Guarda un evento nuevo (sin p_id) o cambia uno. Las horas llegan como las escribió JROV: hora de México.
create or replace function public.adm_evento_guardar(p_tipo text, p_titulo text, p_datos jsonb, p_desde timestamp, p_hasta timestamp, p_id bigint default null) returns json
language plpgsql security definer set search_path = public as $$
declare d jsonb := coalesce(p_datos, '{}'::jsonb); limpio jsonb; empieza timestamptz := p_desde at time zone 'America/Mexico_City';
        termina timestamptz := p_hasta at time zone 'America/Mexico_City'; t text := left(btrim(coalesce(p_titulo, '')), 80); el_id bigint;
begin
  perform mitopia_exige_admin();
  if t = '' then raise exception 'Ponle un nombre al evento' using errcode = '22023'; end if;
  if empieza is null or termina is null or termina <= empieza then raise exception 'El evento debe terminar después de empezar' using errcode = '22023'; end if;
  if termina <= now() then raise exception 'Ese evento ya habría terminado' using errcode = '22023'; end if;
  if termina > empieza + interval '62 days' then raise exception 'Un evento dura 62 días o menos' using errcode = '22023'; end if;
  case p_tipo
    when 'aviso' then
      if btrim(coalesce(d->>'texto', '')) = '' then raise exception 'Escribe el aviso' using errcode = '22023'; end if;
      limpio := jsonb_build_object('texto', left(btrim(d->>'texto'), 200), 'tono', case when d->>'tono' in ('fiesta', 'alerta') then d->>'tono' else 'info' end);
    when 'tema' then
      if not mitopia_es_tema(d->>'piel') then raise exception 'Tema desconocido' using errcode = '22023'; end if;
      limpio := jsonb_build_object('piel', d->>'piel', 'modo', case when d->>'modo' = 'omision' then 'omision' else 'forzar' end);
    when 'premio' then
      perform mitopia_exige_numero(coalesce(d->'mitopuntos', '0'::jsonb), 'El premio', 0, 1000000);
      limpio := jsonb_build_object('mitopuntos', floor((coalesce(d->>'mitopuntos', '0'))::numeric));
      if coalesce(d->>'objeto', '') <> '' then
        if d->>'objeto' !~ '^[a-z0-9_-]{1,40}$' or coalesce(d->>'tipo', '') not in ('com', 'pin', 'acc') then raise exception 'Ese objeto no existe' using errcode = '22023'; end if;
        perform mitopia_exige_numero(d->'cantidad', 'La cantidad', 1, 20);
        limpio := limpio || jsonb_build_object('tipo', d->>'tipo', 'objeto', d->>'objeto', 'cantidad', floor((d->>'cantidad')::numeric));
      elsif (limpio->>'mitopuntos')::numeric = 0 then raise exception 'El premio está vacío' using errcode = '22023'; end if;
    when 'doble' then
      if coalesce(d->>'en', '') not in ('juegos', 'ruedas', 'ambos') then raise exception 'Di dónde se da doble' using errcode = '22023'; end if;
      limpio := jsonb_build_object('en', d->>'en');
    else raise exception 'Ese tipo de evento no existe' using errcode = '22023';
  end case;
  if p_id is null then
    insert into eventos(tipo, titulo, datos, desde, hasta) values (p_tipo, t, limpio, empieza, termina) returning id into el_id;
  else
    update eventos set tipo = p_tipo, titulo = t, datos = limpio, desde = empieza, hasta = termina where id = p_id returning id into el_id;
    if el_id is null then raise exception 'Ese evento ya no existe' using errcode = 'P0001'; end if;
  end if;
  return json_build_object('ok', true, 'id', el_id);
end $$;

-- Quitar un evento: si ya había empezado, termina ahora; si no, se borra.
create or replace function public.adm_evento_quitar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  update eventos set hasta = now() where id = p_id and desde < now() and hasta > now();
  if found then return json_build_object('ok', true, 'como', 'terminado'); end if;
  delete from eventos where id = p_id;
  return json_build_object('ok', found, 'como', 'borrado');
end $$;

-- ---------- 3) Interruptores ----------
create or replace function public.mitopia_apagado(p_que text) returns boolean
language sql stable security definer set search_path = public as $$
  select mitopia_ajuste('apagados') ? p_que and not es_admin();
$$;

-- Lo revisa cada tabla donde se escribe; el disparador dice qué interruptor le toca.
create or replace function public.mitopia_interruptor() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- quien ya tiene cuenta guarda su perfil con «insert … on conflict»: eso no es registrarse
  if tg_argv[0] = 'registro' and exists (select 1 from perfiles where id = (to_jsonb(new)->>'id')::uuid) then return new; end if;
  if mitopia_apagado(tg_argv[0]) then
    raise exception '%', case tg_argv[0]
      when 'plaza'    then 'La Plaza está cerrada por ahora. Vuelve más tarde.'
      when 'regalos'  then 'Los regalos están en pausa por ahora. Vuelve más tarde.'
      when 'trueques' then 'Los trueques están en pausa por ahora. Vuelve más tarde.'
      else 'Por ahora no se pueden crear cuentas nuevas. Vuelve más tarde.' end using errcode = 'P0001';
  end if;
  return new;
end $$;

-- «ab_»: corre después del silencio y antes que los límites. Cancelar o rechazar un trueque siempre se puede.
create or replace trigger ab_interruptor before insert on public.plaza    for each row execute function public.mitopia_interruptor('plaza');
create or replace trigger ab_interruptor before insert on public.regalos  for each row execute function public.mitopia_interruptor('regalos');
create or replace trigger ab_interruptor before insert on public.perfiles for each row execute function public.mitopia_interruptor('registro');
create or replace trigger ab_interruptor before insert on public.trueques for each row execute function public.mitopia_interruptor('trueques');
create or replace trigger ab_interruptor_acepta before update on public.trueques for each row
  when (new.estado = 'aceptado' and old.estado = 'abierto') execute function public.mitopia_interruptor('trueques');

create or replace function public.iniciar_juego(p_juego text) returns uuid
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); n int; s uuid;
begin
  if yo is null or p_juego !~ '^[a-z0-9_-]{1,30}$' then raise exception 'Inválido' using errcode = '22023'; end if;
  if mitopia_apagado('juego:' || p_juego) then raise exception 'Este juego está cerrado por ahora. Vuelve más tarde.' using errcode = 'P0001'; end if;
  select count(*) into n from juegos_sesiones where jugador = yo and inicio > now() - interval '1 minute';
  if n >= 6 then raise exception 'Demasiadas partidas seguidas' using errcode = 'P0001'; end if;
  delete from juegos_sesiones where jugador = yo and inicio < now() - interval '1 day';
  insert into juegos_sesiones(jugador, juego) values (yo, p_juego) returning id into s;
  return s;
end $$;

-- ---------- 4) Economía ----------
-- Lo que cada jugador ganó y gastó en el día, por origen. El sitio lo lleva dentro de la partida («libro») y aquí se
-- copia al guardarla: son los totales del día, así que guardar dos veces no suma dos veces.
create table if not exists public.economia_dia (
  dia     date   not null,
  jugador uuid   not null references public.perfiles(id) on delete cascade,
  origen  text   not null check (origen in ('juegos', 'ruedas', 'banco', 'tiendas', 'regalos', 'comunidad', 'cuarto', 'premios', 'otros')),
  nace    bigint not null default 0 check (nace >= 0),
  gasta   bigint not null default 0 check (gasta >= 0),
  primary key (dia, jugador, origen)
);
create index if not exists economia_dia_jugador on public.economia_dia (jugador);
alter table public.economia_dia enable row level security;
revoke all on public.economia_dia from anon, authenticated;

-- Un número de la partida que llega del navegador: nunca negativo, nunca absurdo.
create or replace function public.mitopia_cantidad(p jsonb) returns bigint
language sql immutable set search_path = public as $$
  select case when jsonb_typeof(p) = 'number' then least(greatest((p #>> '{}')::numeric, 0), 1000000000000)::bigint else 0 end;
$$;

create or replace function public.mitopia_anota_libro(p_yo uuid, p_dias jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare hoy date := mitopia_hoy();
begin
  if jsonb_typeof(p_dias) is distinct from 'object' or exists (select 1 from admins where id = p_yo) then return; end if;
  insert into economia_dia(dia, jugador, origen, nace, gasta)
  select d.key::date, p_yo, o.key, mitopia_cantidad(o.value->0), mitopia_cantidad(o.value->1)
  from (select key, value from jsonb_each(p_dias)
        where key ~ '^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' and key between to_char(hoy - 7, 'YYYY-MM-DD') and to_char(hoy + 1, 'YYYY-MM-DD')) d,
       lateral jsonb_each(case when jsonb_typeof(d.value) = 'object' then d.value else '{}'::jsonb end) o
  where o.key in ('juegos', 'ruedas', 'banco', 'tiendas', 'regalos', 'comunidad', 'cuarto', 'premios', 'otros')
  on conflict (dia, jugador, origen) do update set nace = excluded.nace, gasta = excluded.gasta
    where (economia_dia.nace, economia_dia.gasta) is distinct from (excluded.nace, excluded.gasta);
exception when datetime_field_overflow or invalid_datetime_format then return;  -- un 30 de febrero no detiene el guardado
end $$;

-- Todo lo que tiene un jugador: lo que trae, la bóveda del banco y la caja de su tienda.
create or replace function public.mitopia_riqueza(d jsonb) returns bigint
language sql immutable set search_path = public as $$
  select mitopia_cantidad(d->'coins') + mitopia_cantidad(d->'banco'->'boveda') + mitopia_cantidad(d->'tienda'->'caja');
$$;

create or replace function public.adm_economia(p_dias int default 14) returns json
language plpgsql stable security definer set search_path = public as $$
declare hoy date := mitopia_hoy(); n int := greatest(1, least(coalesce(p_dias, 14), 90));
begin
  perform mitopia_exige_admin();
  return json_build_object(
    'hoy',       hoy,
    'dias',      n,
    'serie',     (select json_agg(json_build_object('dia', g::date, 'nace', coalesce(e.nace, 0), 'gasta', coalesce(e.gasta, 0), 'jugadores', coalesce(e.jugadores, 0)) order by g)
                  from generate_series(hoy - (n - 1), hoy, interval '1 day') g
                  left join (select dia, sum(nace) nace, sum(gasta) gasta, count(distinct jugador) jugadores from economia_dia where dia > hoy - n group by dia) e on e.dia = g::date),
    'origenes',  (select coalesce(json_agg(x order by x.nace + x.gasta desc), '[]'::json) from (
                    select origen, sum(nace)::bigint nace, sum(gasta)::bigint gasta from economia_dia where dia > hoy - n group by origen) x),
    'ricos',     (select coalesce(json_agg(x), '[]'::json) from (
                    select p.id, p.nick, p.criatura, mitopia_riqueza(d.datos) as total, mitopia_cantidad(d.datos->'coins') as a_la_mano,
                           coalesce((select sum(e.nace) from economia_dia e where e.jugador = p.id and e.dia > hoy - 7), 0)::bigint as gano_semana
                    from partidas d join perfiles p on p.id = d.id
                    where not exists (select 1 from admins a where a.id = p.id)
                    order by mitopia_riqueza(d.datos) desc limit 10) x),
    'circulando', (select coalesce(sum(mitopia_riqueza(datos)), 0) from partidas d where not exists (select 1 from admins a where a.id = d.id)));
end $$;

-- Las ruedas pagan lo que digan las palancas, y doble los días de doble premio.
create or replace function public.rueda_girar(p_rueda text) returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); hoy date := mitopia_hoy(); n int; r numeric; o int := 0; i int;
        -- (v24.0) cada rueda con su tabla: la Torre Dona da más comida y el Carrito más pinceles
        w int[] := case p_rueda when 'dulce' then array[18, 12, 34, 8, 12, 8, 6, 2]
                                when 'aurora' then array[20, 14, 12, 10, 12, 24, 6, 2]
                                else array[22, 18, 18, 10, 14, 10, 6, 2] end;
        premio jsonb := mitopia_ajuste('palancas')->'rueda';
        doble boolean := mitopia_doble('ruedas');
        mp int[] := array[(premio->>0)::int, (premio->>1)::int, 0, (premio->>2)::int, 0, 0, (premio->>3)::int, (premio->>4)::int];
        gana int;
        coms text[] := array['manzana', 'pescado', 'galleta', 'taco', 'sushi', 'pastel', 'baya', 'ramen', 'coco', 'chocolate', 'pan', 'algodon', 'sopa', 'te', 'mango', 'huevo', 'caramelo', 'tomate', 'fresa', 'maiz', 'zanahoria', 'calabaza', 'florluna', 'ensalada', 'elote', 'pastelfresa', 'jugo', 'tartamoras', 'algadulce', 'panvolcan', 'chocolatecumbre', 'fideosneon', 'datilesmiel', 'heladoastro', 'coctelselva', 'ambrosiauvas', 'pandemuerto', 'malvaviscos', 'sopapantano', 'galletatuerca', 'galletabarco', 'bollovapor', 'geodadulce', 'jugobaobab', 'gomitasbloque', 'huevodino', 'galletasletras', 'sopacampamento', 'manzanacaramelo', 'tartalavanda', 'pandatil', 'tementa', 'bollobruma', 'pescadococo', 'aguacoco', 'empanadamar', 'paletalago', 'perlasazucar', 'gelatinamar', 'panferia', 'jugouva', 'chocohumo', 'panhorno', 'castanas', 'galletajengibre', 'gelatinalimon', 'hamburguesaveg', 'heladoarcoiris', 'nectarflor', 'panpetalo', 'tebrumadorada', 'mielsilvestre', 'aceitunasdulces', 'panhigo', 'capsulacomida', 'ensaladaflotante', 'dulcecometa', 'jengibre', 'ponche', 'baston', 'rosca', 'galletaluna', 'colacion', 'tejocote', 'cana', 'frijol', 'calabaza_dulce', 'fantasma_dulce', 'manzana_luna'];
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
  gana := mp[o + 1] * case when doble then 2 else 1 end;
  res := mitopia_acredita(yo, gana, tipo, obj, case when obj is null then 0 else 1 end);
  update ruedas_giros set ultimo = jsonb_build_object('o', o, 'objeto', obj, 'mp', gana) where jugador = yo and dia = hoy and rueda = p_rueda;
  return (res::jsonb || jsonb_build_object('o', o, 'tipo', tipo, 'objeto', obj, 'mp', gana, 'doble', doble, 'n', n, 'quedan', 3 - n))::json;
end $$;

-- ---------- 5) Alertas a la medida de JROV ----------
create or replace function public.guardar_partida(p_datos jsonb, p_cuenta jsonb, p_version integer, p_dispositivo text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); fila public.partidas; minutos numeric; dm numeric; di numeric; medida jsonb;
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
    perform mitopia_anota_libro(yo, p_datos->'libro'->'dias');
    return json_build_object('ok', true, 'version', 1);
  end if;
  if fila.version <> p_version then return json_build_object('ok', false, 'version', fila.version, 'actualizado', fila.actualizado); end if;
  -- saltos raros: se guardan, pero quedan anotados para revisión
  minutos := greatest(1, extract(epoch from now() - fila.actualizado) / 60);
  dm := (p_datos->>'coins')::numeric - coalesce((fila.datos->>'coins')::numeric, 0);
  di := mitopia_total_inv(p_datos) - mitopia_total_inv(fila.datos);
  -- (v22.2) Mitopuntos: la economía se multiplicó ×100; el primer guardado tras la migración no cuenta como salto
  if coalesce(fila.datos->>'eco', '') <> '100' and coalesce(p_datos->>'eco', '') = '100' then dm := 0; end if;
  medida := mitopia_ajuste('alertas');
  if dm > (medida->>'salto_base')::numeric + (medida->>'salto_minuto')::numeric * minutos
     or di > (medida->>'objetos_base')::numeric + (medida->>'objetos_minuto')::numeric * minutos then
    insert into alertas(jugador, tipo, detalle) values (yo, 'salto', json_build_object('monedas', dm, 'objetos', di, 'minutos', round(minutos))::jsonb);
  end if;
  if p_datos->'libro'->'dias' is distinct from fila.datos->'libro'->'dias' then perform mitopia_anota_libro(yo, p_datos->'libro'->'dias'); end if;
  update partidas set datos = p_datos, cuenta = p_cuenta, version = fila.version + 1, actualizado = now(), dispositivo = left(coalesce(p_dispositivo,''), 60) where id = yo;
  return json_build_object('ok', true, 'version', fila.version + 1);
end $$;

create or replace function public.registrar_record(p_sesion uuid, p_puntos integer, p_talento text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; tope numeric; categoria text := coalesce(p_talento, ''); medida jsonb := mitopia_ajuste('alertas');
begin
  if not mitopia_es_talento(categoria) then raise exception 'Talento inválido' using errcode = '22023'; end if;
  select * into s from juegos_sesiones where id = p_sesion and jugador = yo for update;
  if not found or s.usada then return json_build_object('ok', false, 'motivo', 'sesion'); end if;
  update juegos_sesiones set usada = true where id = p_sesion;
  seg := extract(epoch from now() - s.inicio);
  tope := least(1000000, (medida->>'record_segundo')::numeric * seg + (medida->>'record_base')::numeric);
  -- La Escalada no entra por aquí: su marca sale de repetir el registro (escalada_registrar).
  if seg < 3 or seg > 3600 or p_puntos < 0 or p_puntos > tope or s.juego = 'escalada' then
    insert into alertas(jugador, tipo, detalle) values (yo, 'record', json_build_object('juego', s.juego, 'puntos', p_puntos, 'segundos', round(seg))::jsonb);
    return json_build_object('ok', false, 'motivo', 'imposible');
  end if;
  return (jsonb_build_object('ok', true) || mitopia_anota_marca(yo, s.juego, categoria, p_puntos)::jsonb)::json;
end $$;

-- Las alertas por jugador: primero quien tiene la más reciente, con sus últimas cinco.
create or replace function public.adm_alertas_por_jugador(p_todas boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.ultima desc), '[]'::json) from (
    select a.jugador, p.nick, p.criatura, count(*) as cuantas, count(*) filter (where not a.revisada) as nuevas, max(a.creado) as ultima,
           exists (select 1 from congelados c where c.jugador = a.jugador) as congelado,
           (select json_agg(u) from (select b.id, b.tipo, b.detalle, b.creado, b.revisada from alertas b
              where b.jugador = a.jugador and (p_todas or not b.revisada) order by b.creado desc limit 5) u) as recientes
    from alertas a join perfiles p on p.id = a.jugador
    where p_todas or not a.revisada group by a.jugador, p.nick, p.criatura order by max(a.creado) desc limit 60) x);
end $$;

create or replace function public.adm_revisar_alertas_de(p_jugador uuid) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  update alertas set revisada = true where jugador = p_jugador and not revisada;
  get diagnostics n = row_count;
  return json_build_object('ok', true, 'revisadas', n);
end $$;

-- ---------- 6) Congelar una partida ----------
create table if not exists public.congelados (
  jugador uuid primary key references public.perfiles(id) on delete cascade,
  motivo  text not null default '' check (char_length(motivo) <= 160),   -- solo lo ve la administración
  desde   timestamptz not null default now()
);
alter table public.congelados enable row level security;
revoke all on public.congelados from anon, authenticated;

create or replace function public.mitopia_congelado(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from congelados where jugador = p_id);
$$;

-- Quien está suspendido o en revisión no sale en ninguna tabla. Sus marcas se guardan y vuelven cuando termina.
create or replace function public.mitopia_fuera_de_tablas(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from suspensiones where jugador = p_id and hasta > now()) or exists (select 1 from congelados where jugador = p_id);
$$;

create or replace function public.mitopia_en_revision() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if mitopia_congelado(new.de) or (tg_op = 'UPDATE' and mitopia_congelado((to_jsonb(new)->>'para')::uuid)) then
    raise exception '%', case when mitopia_congelado(auth.uid())
      then 'Tu partida está en revisión: puedes seguir jugando, pero por ahora no puedes regalar, hacer trueques ni lanzar botellas.'
      else 'Este trueque está en pausa. Inténtalo más tarde.' end using errcode = 'P0001';
  end if;
  return new;
end $$;
create or replace trigger zz_congelado before insert on public.regalos  for each row execute function public.mitopia_en_revision();
create or replace trigger zz_congelado before insert on public.trueques for each row execute function public.mitopia_en_revision();
create or replace trigger zz_congelado_acepta before update on public.trueques for each row
  when (new.estado = 'aceptado' and old.estado = 'abierto') execute function public.mitopia_en_revision();

-- Una botella al mar (v26.9) es un trueque a ciegas: se cierra con ellos, y quien está en revisión no lanza. Si ese
-- archivo no se ha corrido no hay tabla que cuidar; al correrlo después, hay que volver a correr este.
do $$ begin
  if to_regclass('public.botellas') is not null then
    create or replace trigger ab_interruptor before insert on public.botellas for each row execute function public.mitopia_interruptor('trueques');
    create or replace trigger ab_interruptor_pesca before update of para on public.botellas for each row
      when (old.para is null and new.para is not null) execute function public.mitopia_interruptor('trueques');
    create or replace trigger zz_congelado before insert on public.botellas for each row execute function public.mitopia_en_revision();
  end if;
end $$;

create or replace function public.adm_congelar(p_id uuid, p_motivo text default '') returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  if exists (select 1 from admins where id = p_id) then raise exception 'No se puede congelar una cuenta de administración' using errcode = 'P0001'; end if;
  if not exists (select 1 from perfiles where id = p_id) then raise exception 'Ese jugador no existe' using errcode = 'P0001'; end if;
  insert into congelados(jugador, motivo) values (p_id, left(btrim(coalesce(p_motivo, '')), 160))
    on conflict (jugador) do update set motivo = excluded.motivo;
  return json_build_object('ok', true, 'congelado', true);
end $$;

create or replace function public.adm_descongelar(p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  delete from congelados where jugador = p_id;
  return json_build_object('ok', true, 'congelado', false);
end $$;

-- Lo que cada jugador puede saber de su propia cuenta: si está bloqueada y si su partida está en revisión.
create or replace function public.mi_bloqueo() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('bloqueado', s.jugador is not null, 'hasta', s.hasta, 'motivo', s.motivo, 'congelado', mitopia_congelado(auth.uid()))
  from (select 1) uno left join suspensiones s on s.jugador = auth.uid() and s.bloqueo and s.hasta > now();
$$;

drop policy if exists "records: todos leen" on public.records;
create policy "records: todos leen" on public.records for select using (jugador = (select auth.uid()) or not public.mitopia_fuera_de_tablas(jugador));

create or replace function public.tabla_semanal(p_juego text, p_con_talento boolean default false) returns json
language plpgsql stable security definer set search_path = public as $$
declare sem date := mitopia_semana(); yo uuid := auth.uid(); t json; mio json; con_talento boolean := coalesce(p_con_talento, false);
begin
  if p_juego !~ '^[a-z0-9_-]{1,30}$' then raise exception 'Juego inválido' using errcode = '22023'; end if;
  select coalesce(json_agg(x order by x.lugar), '[]'::json) into t from (
    select row_number() over (order by r.puntos desc, r.fecha) as lugar, p.nick, p.nivel, r.puntos, r.jugador = yo as yo
    from records_semana r join perfiles p on p.id = r.jugador
    where r.semana = sem and r.juego = p_juego and (r.talento <> '') = con_talento and not mitopia_fuera_de_tablas(r.jugador)
    order by r.puntos desc, r.fecha limit 20) x;
  if yo is not null then
    select json_build_object('lugar', x.lugar, 'puntos', x.puntos) into mio from (
      select r.jugador, row_number() over (order by r.puntos desc, r.fecha) as lugar, r.puntos
      from records_semana r where r.semana = sem and r.juego = p_juego and (r.talento <> '') = con_talento
        and (r.jugador = yo or not mitopia_fuera_de_tablas(r.jugador))) x
    where x.jugador = yo;
  end if;
  return json_build_object('semana', sem, 'juego', p_juego, 'con_talento', con_talento, 'tabla', t, 'yo', mio);
end $$;

create or replace function public.mitopia_torneo_tabla(p_semana date) returns table (jugador uuid, puntos integer, juegos integer, ultima timestamptz)
language sql stable security definer set search_path = public as $$
  with j as (select json_array_elements_text(torneo_tierra(p_semana)->'juegos') as juego),
  marcas as (
    select r.jugador, r.juego, r.puntos, r.fecha, r.talento <> '' as con_talento,
           max(r.puntos) filter (where r.talento = '') over (partition by r.juego) as mejor_sin_talento,
           max(r.puntos) over (partition by r.juego) as mejor
    from records_semana r join j on j.juego = r.juego
    where r.semana = p_semana and not mitopia_fuera_de_tablas(r.jugador)),   -- una marca en revisión tampoco mide a los demás
  por_juego as (
    select m.jugador, m.juego, max(m.fecha) as fecha,
           max(case when m.con_talento and m.mejor > 0 then round(1000.0 * m.puntos / m.mejor)
                    when not m.con_talento and m.mejor_sin_talento > 0 then round(1000.0 * m.puntos / m.mejor_sin_talento)
                    else 0 end) as puntos
    from marcas m group by m.jugador, m.juego)
  select p.jugador, sum(p.puntos)::int, count(*)::int, max(p.fecha) from por_juego p group by p.jugador
$$;

create or replace function public.escalada_tabla(p_dia date default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare el_dia date := coalesce(p_dia, mitopia_hoy()); yo uuid := auth.uid(); t json; mio json; cuantos int;
begin
  with en_orden as (
    select row_number() over (order by e.puntos desc, e.fecha) as lugar, e.jugador, e.puntos, e.pisos
    from escaladas e where e.dia = el_dia and not mitopia_fuera_de_tablas(e.jugador))
  select (select coalesce(json_agg(x order by x.lugar), '[]'::json) from (
            select o.lugar, p.nick, p.nivel, o.puntos, o.pisos, o.jugador = yo as yo
            from en_orden o join perfiles p on p.id = o.jugador where o.lugar <= 20) x),
         (select json_build_object('lugar', o.lugar, 'puntos', o.puntos, 'pisos', o.pisos) from en_orden o where o.jugador = yo),
         (select count(*) from en_orden)
    into t, mio, cuantos;
  return json_build_object('dia', el_dia, 'tabla', t, 'yo', mio, 'jugadores', cuantos);
end $$;

create or replace function public.estatuas_plaza() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.nivel_col desc, x.visto desc), '[]'::json) from (
    select p.id, p.nick, p.nivel, p.criatura, p.visto, m.titulo,
           (select max(k::int) from jsonb_object_keys(m.coleccion) k where k in ('0','1','2','3')) as nivel_col
    from mundo_jugador m join perfiles p on p.id = m.jugador
    where m.estatua and m.coleccion ? '0' and p.criatura is not null
      and not mitopia_fuera_de_tablas(p.id) and not mitopia_familiar(p.id, 'plaza')
    order by p.visto desc limit 40) x
$$;

-- ---------- 7) Copias de cada partida ----------
-- La primera vez que una partida cambia en el día se guarda cómo estaba. Se conservan las de los últimos diez días con cambios.
create table if not exists public.partidas_copias (
  id      bigint generated always as identity primary key,
  jugador uuid not null references public.perfiles(id) on delete cascade,
  dia     date not null,
  motivo  text not null default 'diaria' check (motivo in ('diaria', 'antes_de_restaurar')),
  datos   jsonb not null,
  cuenta  jsonb not null,
  version int not null,
  tomada  timestamptz not null,                 -- cuándo se había guardado esa partida
  unique (jugador, dia, motivo)
);
alter table public.partidas_copias enable row level security;
revoke all on public.partidas_copias from anon, authenticated;

create or replace function public.mitopia_copia_diaria() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into partidas_copias(jugador, dia, datos, cuenta, version, tomada) values (old.id, mitopia_hoy(), old.datos, old.cuenta, old.version, old.actualizado)
    on conflict (jugador, dia, motivo) do nothing;
  if found then
    delete from partidas_copias where jugador = old.id and id not in (select id from partidas_copias where jugador = old.id order by id desc limit 10);
  end if;
  return new;
end $$;
create or replace trigger aa_copia_diaria before update of datos on public.partidas for each row
  when (old.datos is distinct from new.datos) execute function public.mitopia_copia_diaria();

create or replace function public.adm_copias(p_jugador uuid) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.id desc), '[]'::json) from (
    select id, dia, motivo, tomada, version, mitopia_riqueza(datos) as mitopuntos, datos->'level' as nivel, mitopia_total_inv(datos) as comida,
           jsonb_array_length(case when jsonb_typeof(datos->'pets') = 'array' then datos->'pets' else '[]'::jsonb end) as criaturas,
           jsonb_array_length(case when jsonb_typeof(datos->'owned') = 'array' then datos->'owned' else '[]'::jsonb end) as accesorios
    from partidas_copias where jugador = p_jugador) x);
end $$;

-- Devuelve una partida a como estaba en esa copia. Antes guarda cómo está ahora, así restaurar también se puede deshacer.
create or replace function public.adm_restaurar_copia(p_copia bigint) returns json
language plpgsql security definer set search_path = public as $$
declare c public.partidas_copias; ahora public.partidas;
begin
  perform mitopia_exige_admin();
  select * into c from partidas_copias where id = p_copia;
  if not found then raise exception 'Esa copia ya no existe' using errcode = 'P0001'; end if;
  select * into ahora from partidas where id = c.jugador for update;
  if not found then raise exception 'Ese jugador ya no tiene partida en la nube' using errcode = 'P0001'; end if;
  delete from partidas_copias where jugador = c.jugador and dia = mitopia_hoy() and motivo = 'antes_de_restaurar';
  insert into partidas_copias(jugador, dia, motivo, datos, cuenta, version, tomada)
    values (c.jugador, mitopia_hoy(), 'antes_de_restaurar', ahora.datos, ahora.cuenta, ahora.version, ahora.actualizado);
  -- la versión avanza: en cuanto el jugador se conecte, su dispositivo baja esta partida
  update partidas set datos = jsonb_set(c.datos, '{last}', to_jsonb(floor(extract(epoch from now()) * 1000))), version = ahora.version + 1, actualizado = now() where id = c.jugador;
  return json_build_object('ok', true, 'version', ahora.version + 1);
end $$;

-- ---------- 8) El Heraldo, las encuestas y el buzón ----------
create table if not exists public.heraldo (
  id       bigint generated always as identity primary key,
  titulo   text not null check (char_length(titulo) between 3 and 90),
  entrada  text not null default '' check (char_length(entrada) <= 200),
  cuerpo   text not null default '' check (char_length(cuerpo) <= 3000),
  cara     text not null default 'jrov' check (cara ~ '^[a-z0-9_-]{1,40}$'),            -- quién la cuenta
  enlace   text not null default '' check (enlace ~ '^([a-z0-9_-]+\.html([?#][a-z0-9_=&-]*)?)?$'),
  creado   timestamptz not null default now(),
  editado  timestamptz
);
alter table public.heraldo enable row level security;
revoke all on public.heraldo from anon, authenticated;

create or replace function public.heraldo_noticias(p_cuantas int default 10) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.creado desc), '[]'::json) from (
    select id, titulo, entrada, cuerpo, cara, enlace, creado, editado from heraldo order by creado desc limit greatest(1, least(coalesce(p_cuantas, 10), 40))) x;
$$;

create or replace function public.adm_heraldo_guardar(p_titulo text, p_entrada text, p_cuerpo text, p_cara text, p_enlace text default '', p_id bigint default null) returns json
language plpgsql security definer set search_path = public as $$
declare el_id bigint;
begin
  perform mitopia_exige_admin();
  if char_length(btrim(coalesce(p_titulo, ''))) not between 3 and 90 then raise exception 'El titular lleva de 3 a 90 letras' using errcode = '22023'; end if;
  if char_length(coalesce(p_entrada, '')) > 200 or char_length(coalesce(p_cuerpo, '')) > 3000 then raise exception 'La noticia es demasiado larga' using errcode = '22023'; end if;
  if coalesce(p_enlace, '') !~ '^([a-z0-9_-]+\.html([?#][a-z0-9_=&-]*)?)?$' then raise exception 'El enlace debe ser una página de Mitopía' using errcode = '22023'; end if;
  if p_id is null then
    insert into heraldo(titulo, entrada, cuerpo, cara, enlace) values (btrim(p_titulo), btrim(coalesce(p_entrada, '')), btrim(coalesce(p_cuerpo, '')), p_cara, coalesce(p_enlace, '')) returning id into el_id;
  else
    update heraldo set titulo = btrim(p_titulo), entrada = btrim(coalesce(p_entrada, '')), cuerpo = btrim(coalesce(p_cuerpo, '')), cara = p_cara, enlace = coalesce(p_enlace, ''), editado = now()
      where id = p_id returning id into el_id;
    if el_id is null then raise exception 'Esa noticia ya no existe' using errcode = 'P0001'; end if;
  end if;
  return json_build_object('ok', true, 'id', el_id);
end $$;

create or replace function public.adm_heraldo_borrar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  delete from heraldo where id = p_id;
  return json_build_object('ok', found);
end $$;

create table if not exists public.encuestas (
  id       bigint generated always as identity primary key,
  pregunta text not null check (char_length(pregunta) between 5 and 140),
  opciones text[] not null check (cardinality(opciones) between 2 and 6),
  creado   timestamptz not null default now(),
  cerrada  timestamptz
);
create table if not exists public.encuestas_votos (
  encuesta bigint not null references public.encuestas(id) on delete cascade,
  jugador  uuid   not null references public.perfiles(id) on delete cascade,
  opcion   int    not null,
  creado   timestamptz not null default now(),
  primary key (encuesta, jugador)
);
create index if not exists encuestas_votos_jugador on public.encuestas_votos (jugador);
alter table public.encuestas enable row level security;
alter table public.encuestas_votos enable row level security;
revoke all on public.encuestas, public.encuestas_votos from anon, authenticated;

create or replace function public.mitopia_encuesta_votos(p_id bigint) returns json
language sql stable security definer set search_path = public as $$
  select json_agg(coalesce(v.n, 0) order by o.i) from encuestas e, generate_subscripts(e.opciones, 1) o(i)
    left join (select opcion, count(*) n from encuestas_votos where encuesta = p_id group by opcion) v on v.opcion = o.i - 1
  where e.id = p_id;
$$;

-- La encuesta abierta. Los votos se enseñan a quien ya votó, para que nadie vote por lo que va ganando.
create or replace function public.encuesta_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', e.id, 'pregunta', e.pregunta, 'opciones', e.opciones, 'mi_voto', v.opcion,
                           'votos', case when v.opcion is not null then mitopia_encuesta_votos(e.id) end)
  from encuestas e left join encuestas_votos v on v.encuesta = e.id and v.jugador = auth.uid()
  where e.cerrada is null order by e.id desc limit 1;
$$;

create or replace function public.encuesta_votar(p_id bigint, p_opcion int) returns json
language plpgsql security definer set search_path = public as $$
declare e public.encuestas;
begin
  if auth.uid() is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  select * into e from encuestas where id = p_id;
  if not found or e.cerrada is not null then raise exception 'Esta encuesta ya cerró' using errcode = 'P0001'; end if;
  if p_opcion is null or p_opcion not between 0 and cardinality(e.opciones) - 1 then raise exception 'Esa respuesta no existe' using errcode = '22023'; end if;
  insert into encuestas_votos(encuesta, jugador, opcion) values (p_id, auth.uid(), p_opcion)
    on conflict (encuesta, jugador) do update set opcion = excluded.opcion, creado = now();
  return encuesta_vigente();
end $$;

create or replace function public.adm_encuestas() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.id desc), '[]'::json) from (
    select id, pregunta, opciones, creado, cerrada, mitopia_encuesta_votos(id) as votos from encuestas order by id desc limit 20) x);
end $$;

-- Una encuesta nueva cierra la anterior: el sitio enseña una a la vez.
create or replace function public.adm_encuesta_abrir(p_pregunta text, p_opciones text[]) returns json
language plpgsql security definer set search_path = public as $$
declare limpias text[] := (select array_agg(left(btrim(o), 60) order by i) from unnest(p_opciones) with ordinality u(o, i) where btrim(coalesce(o, '')) <> ''); el_id bigint;
begin
  perform mitopia_exige_admin();
  if char_length(btrim(coalesce(p_pregunta, ''))) not between 5 and 140 then raise exception 'La pregunta lleva de 5 a 140 letras' using errcode = '22023'; end if;
  if coalesce(cardinality(limpias), 0) not between 2 and 6 then raise exception 'Escribe de 2 a 6 respuestas' using errcode = '22023'; end if;
  update encuestas set cerrada = now() where cerrada is null;
  insert into encuestas(pregunta, opciones) values (btrim(p_pregunta), limpias) returning id into el_id;
  return json_build_object('ok', true, 'id', el_id);
end $$;

create or replace function public.adm_encuesta_cerrar(p_id bigint) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  update encuestas set cerrada = now() where id = p_id and cerrada is null;
  return json_build_object('ok', found);
end $$;

-- El buzón no recibe texto libre: qué tipo de recado es y de qué trata. Así no hace falta moderarlo.
create table if not exists public.buzon (
  id      bigint generated always as identity primary key,
  jugador uuid not null references public.perfiles(id) on delete cascade,
  tipo    text not null check (tipo in ('gusta', 'mejora', 'falla')),
  tema    text not null check (tema in ('juegos', 'tierras', 'mitpets', 'plaza', 'tiendas', 'clubes', 'mapa', 'celular')),
  creado  timestamptz not null default now()
);
create index if not exists buzon_jugador on public.buzon (jugador, creado desc);
alter table public.buzon enable row level security;
revoke all on public.buzon from anon, authenticated;

create or replace function public.buzon_enviar(p_tipo text, p_tema text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  if (select count(*) from buzon where jugador = auth.uid() and creado > now() - interval '1 day') >= 5 then
    raise exception 'Ya dejaste 5 recados hoy. ¡Vuelve mañana!' using errcode = 'P0001'; end if;
  insert into buzon(jugador, tipo, tema) values (auth.uid(), p_tipo, p_tema);
  return json_build_object('ok', true);
end $$;

create or replace function public.adm_buzon(p_dias int default 30) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_agg(x order by x.total desc), '[]'::json) from (
    select tema, count(*) filter (where tipo = 'gusta') as gusta, count(*) filter (where tipo = 'mejora') as mejora,
           count(*) filter (where tipo = 'falla') as falla, count(*) as total
    from buzon where creado > now() - make_interval(days => greatest(1, least(coalesce(p_dias, 30), 365))) group by tema) x);
end $$;

-- ---------- 9) Salud, embudo y uso ----------
-- Errores del sitio: el mensaje y la página, sin nadie detrás.
create table if not exists public.errores_sitio (
  dia     date not null,
  huella  text not null,
  mensaje text not null,
  pagina  text not null,
  version text not null,
  n       int not null default 1,
  ultimo  timestamptz not null default now(),
  primary key (dia, huella)
);
alter table public.errores_sitio enable row level security;
revoke all on public.errores_sitio from anon, authenticated;

create or replace function public.anota_error(p_mensaje text, p_pagina text, p_version text default '') returns void
language plpgsql security definer set search_path = public as $$
declare hoy date := mitopia_hoy(); m text; p text; v text; h text;
begin
  -- fuera lo que pudiera decir algo de alguien: correos, enlaces con datos y números largos
  m := regexp_replace(coalesce(p_mensaje, ''), '\S+@\S+|[0-9a-f-]{12,}|\d{6,}', '…', 'gi');
  m := left(btrim(regexp_replace(regexp_replace(m, '\?\S+', '', 'g'), '\s+', ' ', 'g')), 160);
  p := case when p_pagina ~ '^[a-z0-9_-]{1,40}\.html$' then p_pagina else 'otra' end;
  v := case when p_version ~ '^\d{1,3}\.\d{1,3}$' then p_version else '' end;
  if m = '' then return; end if;
  h := md5(m || '|' || p || '|' || v);
  -- cien errores distintos al día bastan para saber que algo va mal
  if not exists (select 1 from errores_sitio where dia = hoy and huella = h) and (select count(*) from errores_sitio where dia = hoy) >= 100 then return; end if;
  insert into errores_sitio(dia, huella, mensaje, pagina, version) values (hoy, h, m, p, v)
    on conflict (dia, huella) do update set n = least(errores_sitio.n + 1, 100000), ultimo = now();
  delete from errores_sitio where dia < hoy - 30;
end $$;

-- Conteos anónimos: cuántas veces pasó algo en el día. No hay columna para decir a quién.
create table if not exists public.conteos (
  dia   date not null,
  clave text not null,
  n     int  not null default 0,
  primary key (dia, clave)
);
alter table public.conteos enable row level security;
revoke all on public.conteos from anon, authenticated;

create or replace function public.mitopia_es_conteo(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(p in ('embudo:llega', 'embudo:cuenta', 'embudo:adopta', 'embudo:juega', 'embudo:regresa') or p ~ '^(juego|lugar|tienda):[a-z0-9_-]{1,40}$', false);
$$;

-- Los pasos del embudo se suman al día en que la persona llegó (p_llegada), no al día en que dio el paso.
create or replace function public.anota_conteos(p_claves text[], p_llegada date default null) returns void
language plpgsql security definer set search_path = public as $$
declare hoy date := mitopia_hoy(); llegada date := case when p_llegada between hoy - 60 and hoy + 1 then p_llegada else hoy end;
begin
  if coalesce(cardinality(p_claves), 0) not between 1 and 20 then return; end if;
  insert into conteos(dia, clave, n)
  select case when c like 'embudo:%' then llegada else hoy end, c, 1
  from (select distinct unnest(p_claves) c) x
  where mitopia_es_conteo(c)
    and ((select count(*) from conteos where dia = hoy) < 600 or exists (select 1 from conteos where dia = hoy and clave = c))
  on conflict (dia, clave) do update set n = least(conteos.n + 1, 10000000);
end $$;

-- De los que llegaron en esos días, cuántos dieron cada paso.
create or replace function public.adm_embudo(p_dias int default 30) returns json
language plpgsql stable security definer set search_path = public as $$
declare desde date := mitopia_hoy() - greatest(1, least(coalesce(p_dias, 30), 90));
begin
  perform mitopia_exige_admin();
  return (select json_agg(json_build_object('paso', paso, 'n', (select coalesce(sum(c.n), 0) from conteos c where c.clave = 'embudo:' || paso and c.dia > desde)) order by i)
          from unnest(array['llega', 'cuenta', 'adopta', 'juega', 'regresa']) with ordinality u(paso, i));
end $$;

-- Lo que se visitó y se jugó: { juego: { nado: 12, … }, lugar: {…}, tienda: {…} }. Lo que no aparece, nadie lo abrió.
create or replace function public.adm_uso(p_dias int default 7) returns json
language plpgsql stable security definer set search_path = public as $$
declare desde date := mitopia_hoy() - greatest(1, least(coalesce(p_dias, 7), 90));
begin
  perform mitopia_exige_admin();
  return (select coalesce(json_object_agg(que, cosas), '{}'::json) from (
    select split_part(clave, ':', 1) as que, json_object_agg(split_part(clave, ':', 2), total) as cosas from (
      select clave, sum(c.n) as total from conteos c where c.dia > desde and clave not like 'embudo:%' group by clave) x group by 1) y);
end $$;

-- Lo que el semáforo mira. La respuesta y la versión publicada las mide el propio Centro de mando.
create or replace function public.adm_salud() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return json_build_object(
    'hora',     now(),
    'espacio',  pg_database_size(current_database()),
    'limite',   500 * 1024 * 1024::bigint,             -- lo que incluye el plan gratis de Supabase
    'errores',  (select coalesce(sum(n), 0) from errores_sitio where dia = mitopia_hoy()),
    'lista',    (select coalesce(json_agg(x order by x.ultimo desc), '[]'::json) from (
                   select mensaje, pagina, version, sum(n) as n, max(ultimo) as ultimo from errores_sitio where dia > mitopia_hoy() - 7
                   group by mensaje, pagina, version order by max(ultimo) desc limit 15) x),
    'copias',   (select count(*) from partidas_copias),
    'ultima_partida', (select max(actualizado) from partidas));
end $$;

-- ---------- 10) Todo lo que el sitio necesita saber ----------
create or replace function public.mantenimiento_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('mensaje', coalesce(m->>'mensaje', ''), 'hasta', (m->>'hasta')::timestamptz) from mitopia_ajuste('mantenimiento') m
  where (m->>'activo')::boolean and (m->>'hasta' is null or (m->>'hasta')::timestamptz > now());
$$;

create or replace function public.mundo_vigente() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'hora',          now(),
    'silencio',      silencio_vigente(),
    'aviso',         aviso_vigente(),
    'tema',          tema_vigente(),
    'mantenimiento', mantenimiento_vigente(),
    'apagados',      mitopia_ajuste('apagados'),
    'palancas',      mitopia_ajuste('palancas'),
    'destacados',    mitopia_ajuste('destacados'),
    'doble',         (select json_build_object('juegos', bool_or(datos->>'en' in ('juegos', 'ambos')), 'ruedas', bool_or(datos->>'en' in ('ruedas', 'ambos')), 'hasta', max(hasta))
                      from eventos where tipo = 'doble' and now() >= desde and now() < hasta having count(*) > 0));
$$;

-- La ficha de un jugador en el Centro: si está congelado y por qué.
create or replace function public.adm_congelado(p_id uuid) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform mitopia_exige_admin();
  return (select json_build_object('motivo', motivo, 'desde', desde) from congelados where jugador = p_id);
end $$;

-- ---------- Permisos ----------
do $$ declare f text; begin
  -- piezas internas: nadie las llama desde el navegador
  foreach f in array array['mitopia_de_fabrica(text)', 'mitopia_ajuste(text)', 'mitopia_exige_numero(jsonb, text, numeric, numeric)', 'mitopia_es_interruptor(text)',
    'mitopia_revisa_ajuste(text, jsonb)', 'mitopia_es_tema(text)', 'mitopia_doble(text)', 'mitopia_reparte_eventos(uuid)', 'mitopia_apagado(text)', 'mitopia_interruptor()',
    'mitopia_cantidad(jsonb)', 'mitopia_anota_libro(uuid, jsonb)', 'mitopia_riqueza(jsonb)', 'mitopia_congelado(uuid)', 'mitopia_en_revision()', 'mitopia_copia_diaria()',
    'mitopia_torneo_tabla(date)', 'mitopia_encuesta_votos(bigint)', 'mitopia_es_conteo(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  -- con cuenta (las adm_* además revisan que sea la administración)
  foreach f in array array['adm_ajustes()', 'adm_ajustar(text, jsonb)', 'adm_eventos()', 'adm_evento_guardar(text, text, jsonb, timestamp, timestamp, bigint)', 'adm_evento_quitar(bigint)',
    'adm_economia(int)', 'adm_alertas_por_jugador(boolean)', 'adm_revisar_alertas_de(uuid)', 'adm_congelar(uuid, text)', 'adm_descongelar(uuid)', 'adm_congelado(uuid)', 'adm_copias(uuid)',
    'adm_restaurar_copia(bigint)', 'adm_heraldo_guardar(text, text, text, text, text, bigint)', 'adm_heraldo_borrar(bigint)', 'adm_encuestas()', 'adm_encuesta_abrir(text, text[])',
    'adm_encuesta_cerrar(bigint)', 'adm_buzon(int)', 'adm_embudo(int)', 'adm_uso(int)', 'adm_salud()', 'mis_premios()', 'iniciar_juego(text)', 'rueda_girar(text)',
    'guardar_partida(jsonb, jsonb, integer, text)', 'registrar_record(uuid, integer, text)', 'encuesta_votar(bigint, int)', 'buzon_enviar(text, text)', 'estatuas_plaza()', 'mi_bloqueo()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  -- también de visita
  foreach f in array array['mundo_vigente()', 'mantenimiento_vigente()', 'aviso_vigente()', 'tema_vigente()', 'heraldo_noticias(int)', 'encuesta_vigente()', 'anota_error(text, text, text)',
    'anota_conteos(text[], date)', 'mitopia_fuera_de_tablas(uuid)', 'tabla_semanal(text, boolean)', 'escalada_tabla(date)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
