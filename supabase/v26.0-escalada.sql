-- Mitopía v26.0 · La Escalada del Gran Árbol: el reto del día, con su tabla diaria.
-- No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores (necesita v25.9).
--
-- La Escalada es una partida larga hecha de pisos de segundos: cada piso es uno de los juegos en versión relámpago
-- con una meta, cada 3 pisos se elige una mejora y termina al tercer fallo. Todos reciben la misma cada día.
--
-- Al terminar, el sitio no manda un puntaje: manda el registro de la escalada (cómo salió cada piso y qué mejora
-- se eligió en cada tramo). El servidor la repite con las mismas reglas del juego y saca él los puntos. Las reglas
-- del juego están en herramientas/juegos3d/src/escalada/reglas.js: si allá cambia un número, aquí también.
--
--  1) `mitopia_anota_marca`: lo que pasa al aceptar una marca (récord de siempre, de la semana y retos) sale de
--     `registrar_record` a una función aparte, para que la Escalada anote igual que los demás juegos.
--  2) `escaladas`: la mejor escalada de cada jugador en cada día.
--  3) `escalada_repite`: repite un registro y da sus puntos, o nada si ese registro no puede salir de una escalada.
--  4) `escalada_registrar`: revisa la sesión, el registro y el tiempo; guarda la mejor del día y la marca de siempre.
--  5) `escalada_tabla`: la tabla de un día.
--  6) Centro de mando: quitar la marca de la Escalada quita también sus días.

-- ============================================================
--  1) Anotar una marca aceptada, igual para todos los juegos
-- ============================================================
-- Guarda la marca si mejora la de siempre o la de la semana, cierra los retos que gana y cuenta la partida para la
-- comunidad. Quien la llama ya revisó que la marca es posible.
create or replace function public.mitopia_anota_marca(p_jugador uuid, p_juego text, p_talento text, p_puntos int) returns json
language plpgsql security definer set search_path = public as $$
declare antes int; antes_sem int; retos_ok int := 0; sem date := mitopia_semana();
begin
  select puntos into antes from records where jugador = p_jugador and juego = p_juego and talento = p_talento;
  if antes is null then insert into records(jugador, juego, talento, puntos) values (p_jugador, p_juego, p_talento, p_puntos);
  elsif p_puntos > antes then update records set puntos = p_puntos, fecha = now() where jugador = p_jugador and juego = p_juego and talento = p_talento;
  end if;
  select puntos into antes_sem from records_semana where jugador = p_jugador and juego = p_juego and semana = sem and talento = p_talento;
  if antes_sem is null then insert into records_semana(jugador, juego, semana, talento, puntos) values (p_jugador, p_juego, sem, p_talento, p_puntos);
  elsif p_puntos > antes_sem then update records_semana set puntos = p_puntos, fecha = now() where jugador = p_jugador and juego = p_juego and semana = sem and talento = p_talento;
  end if;
  if p_talento = '' then  -- un reto solo se gana sin talento
    update retos set estado = 'ganado', logrado = p_puntos, cerrado = now()
     where para = p_jugador and juego = p_juego and estado = 'abierto' and vence > now() and p_puntos > meta;
    get diagnostics retos_ok = row_count;
  end if;
  perform mitopia_aporta(p_jugador, 'partidas');
  return json_build_object('nuevo', antes is null or p_puntos > antes, 'semana', antes_sem is null or p_puntos > antes_sem,
                           'retos', retos_ok, 'talento', p_talento);
end $$;
revoke all on function public.mitopia_anota_marca(uuid, text, text, int) from public, anon, authenticated;

-- La misma de v25.9, ahora apoyada en `mitopia_anota_marca`: responde lo mismo.
create or replace function public.registrar_record(p_sesion uuid, p_puntos int, p_talento text default '') returns json
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; tope numeric; categoria text := coalesce(p_talento, '');
begin
  if not mitopia_es_talento(categoria) then raise exception 'Talento inválido' using errcode = '22023'; end if;
  select * into s from juegos_sesiones where id = p_sesion and jugador = yo for update;
  if not found or s.usada then return json_build_object('ok', false, 'motivo', 'sesion'); end if;
  update juegos_sesiones set usada = true where id = p_sesion;
  seg := extract(epoch from now() - s.inicio);
  tope := least(1000000, 150 * seg + 2000);  -- (v22.2) juegos 3D y Gran Tablero
  -- La Escalada no entra por aquí: su marca sale de repetir el registro (escalada_registrar).
  if seg < 3 or seg > 3600 or p_puntos < 0 or p_puntos > tope or s.juego = 'escalada' then
    insert into alertas(jugador, tipo, detalle) values (yo, 'record', json_build_object('juego', s.juego, 'puntos', p_puntos, 'segundos', round(seg))::jsonb);
    return json_build_object('ok', false, 'motivo', 'imposible');
  end if;
  return (jsonb_build_object('ok', true) || mitopia_anota_marca(yo, s.juego, categoria, p_puntos)::jsonb)::json;
end $$;
revoke all on function public.registrar_record(uuid, int, text) from public, anon;
grant execute on function public.registrar_record(uuid, int, text) to authenticated;

-- ============================================================
--  2) La mejor escalada de cada jugador, por día
-- ============================================================
create table if not exists public.escaladas (
  jugador  uuid not null references public.perfiles(id) on delete cascade,
  dia      date not null,                       -- el día de Mitopía (hora del centro de México) en que empezó
  puntos   int  not null check (puntos between 0 and 1000000),
  pisos    int  not null check (pisos between 0 and 200),   -- pisos superados
  fecha    timestamptz not null default now(),
  primary key (jugador, dia)
);
create index if not exists escaladas_tabla on public.escaladas (dia, puntos desc, fecha);
alter table public.escaladas enable row level security;
revoke all on public.escaladas from anon, authenticated;   -- se lee con escalada_tabla y se escribe con escalada_registrar

-- ============================================================
--  3) Repetir una escalada a partir de su registro
-- ============================================================
-- El registro: {"pisos": [[logrado (1 o 0), segundos que sobraron], …], "mejoras": ["escudo" | "tiempo" | "doble", …]}.
-- Devuelve `puntos` nulo si el registro no puede salir de una escalada jugada hasta el final con estas reglas:
--   · cada piso logrado vale 100 puntos más 10 por segundo que sobró (hasta 15), y el doble con «Doble premio»;
--   · antes de los pisos 4, 7, 10… se elige una mejora: ni una de más ni una de menos;
--   · «Escudo» para el próximo fallo (se guardan hasta 2) y «Doble premio» dura 3 pisos;
--   · la escalada termina justo en su tercer fallo (o en el piso 200).
-- `segundos_minimos` es lo menos que pudo durar: 3 segundos de letreros por piso, más lo jugado en cada piso
-- logrado (el piso más corto dura 10 segundos y el juego nunca corre a más de 1.8 veces su ritmo).
create or replace function public.escalada_repite(p_registro jsonb, out puntos int, out pisos int, out segundos_minimos numeric)
language plpgsql immutable set search_path = public as $$
declare
  c_fallos constant int := 3;  c_tramo constant int := 3;  c_pisos_maximos constant int := 200;
  c_por_piso constant int := 100;  c_por_segundo constant int := 10;  c_tope_de_sobra constant int := 15;
  c_escudos constant int := 2;  c_pisos_de_doble constant int := 3;
  c_piso_mas_corto constant numeric := 10;  c_ritmo_maximo constant numeric := 1.8;  c_letreros constant numeric := 3;
  lista jsonb := p_registro->'pisos';  mejoras jsonb := p_registro->'mejoras';
  n int;  piso jsonb;  logrado boolean;  sobra int;  mejora text;
  total int := 0;  logrados int := 0;  jugado numeric := 0;  fallos int := 0;  escudos int := 0;  con_doble int := 0;
begin
  if jsonb_typeof(lista) is distinct from 'array' or jsonb_typeof(mejoras) is distinct from 'array' then return; end if;
  n := jsonb_array_length(lista);
  if n < 1 or n > c_pisos_maximos or jsonb_array_length(mejoras) <> (n - 1) / c_tramo then return; end if;
  for i in 0 .. n - 1 loop
    if fallos >= c_fallos then return; end if;                      -- siguió después del final
    if i > 0 and i % c_tramo = 0 then
      mejora := mejoras->>(i / c_tramo - 1);
      if mejora = 'escudo' then escudos := least(c_escudos, escudos + 1);
      elsif mejora = 'doble' then con_doble := c_pisos_de_doble;
      elsif mejora = 'tiempo' then null;                             -- da segundos, no puntos
      else return;
      end if;
    end if;
    piso := lista->i;
    if jsonb_typeof(piso) is distinct from 'array' or jsonb_array_length(piso) <> 2
       or (piso->>0) !~ '^[01]$' or (piso->>1) !~ '^[0-9]{1,2}$' then return; end if;
    logrado := (piso->>0) = '1';
    sobra := (piso->>1)::int;
    if sobra > c_tope_de_sobra or (not logrado and sobra <> 0) then return; end if;
    if logrado then
      total := total + (c_por_piso + c_por_segundo * sobra) * (case when con_doble > 0 then 2 else 1 end);
      logrados := logrados + 1;
      jugado := jugado + greatest(0, c_piso_mas_corto - 1 - sobra) / c_ritmo_maximo;   -- −1: los segundos que sobran se redondean hacia abajo
    elsif escudos > 0 then escudos := escudos - 1;
    else fallos := fallos + 1;
    end if;
    if con_doble > 0 then con_doble := con_doble - 1; end if;
  end loop;
  if fallos < c_fallos and n < c_pisos_maximos then return; end if;  -- no llegó al final
  puntos := total;
  pisos := logrados;
  segundos_minimos := jugado + c_letreros * n;
end $$;
revoke all on function public.escalada_repite(jsonb) from public, anon, authenticated;

-- ============================================================
--  4) Registrar una escalada terminada
-- ============================================================
-- La sesión es la de `iniciar_juego('escalada')`. Cuenta para el día en que empezó, aunque termine pasada la medianoche.
create or replace function public.escalada_registrar(p_sesion uuid, p_registro jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare
  yo uuid := auth.uid(); s public.juegos_sesiones; seg numeric; el_dia date; antes int;
  puntos_de_la_escalada int; pisos_superados int; minimo numeric;
  c_registro_mas_largo constant int := 4000;   -- letras: 200 pisos y sus mejoras caben de sobra
  c_escalada_mas_larga constant int := 7200;   -- segundos
begin
  select * into s from juegos_sesiones where id = p_sesion and jugador = yo and juego = 'escalada' for update;
  if not found or s.usada then return json_build_object('ok', false, 'motivo', 'sesion'); end if;
  update juegos_sesiones set usada = true where id = p_sesion;
  seg := extract(epoch from now() - s.inicio);
  if p_registro is not null and length(p_registro::text) <= c_registro_mas_largo then
    select e.puntos, e.pisos, e.segundos_minimos into puntos_de_la_escalada, pisos_superados, minimo from escalada_repite(p_registro) e;
  end if;
  if puntos_de_la_escalada is null or seg < minimo or seg > c_escalada_mas_larga then
    insert into alertas(jugador, tipo, detalle)
    values (yo, 'record', json_build_object('juego', 'escalada', 'puntos', puntos_de_la_escalada, 'pisos', pisos_superados, 'segundos', round(seg))::jsonb);
    return json_build_object('ok', false, 'motivo', 'imposible');
  end if;
  el_dia := (s.inicio at time zone 'America/Mexico_City')::date;
  select puntos into antes from escaladas where jugador = yo and dia = el_dia;
  if antes is null then insert into escaladas(jugador, dia, puntos, pisos) values (yo, el_dia, puntos_de_la_escalada, pisos_superados);
  elsif puntos_de_la_escalada > antes then
    update escaladas set puntos = puntos_de_la_escalada, pisos = pisos_superados, fecha = now() where jugador = yo and dia = el_dia;
  end if;
  return (jsonb_build_object('ok', true, 'dia', el_dia, 'puntos', puntos_de_la_escalada, 'pisos', pisos_superados,
                             'mejor_del_dia', antes is null or puntos_de_la_escalada > antes)
          || mitopia_anota_marca(yo, 'escalada', '', puntos_de_la_escalada)::jsonb)::json;
end $$;
revoke all on function public.escalada_registrar(uuid, jsonb) from public, anon;
grant execute on function public.escalada_registrar(uuid, jsonb) to authenticated;

-- ============================================================
--  5) La tabla de un día
-- ============================================================
-- Sin `p_dia`, la de hoy. Da los 20 primeros, cuántos jugaron y, con sesión, el lugar de quien pregunta.
create or replace function public.escalada_tabla(p_dia date default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare el_dia date := coalesce(p_dia, mitopia_hoy()); yo uuid := auth.uid(); t json; mio json; cuantos int;
begin
  with en_orden as (
    select row_number() over (order by e.puntos desc, e.fecha) as lugar, e.jugador, e.puntos, e.pisos
    from escaladas e
    where e.dia = el_dia and not exists (select 1 from suspensiones s where s.jugador = e.jugador and s.hasta > now()))
  select (select coalesce(json_agg(x order by x.lugar), '[]'::json) from (
            select o.lugar, p.nick, p.nivel, o.puntos, o.pisos, o.jugador = yo as yo
            from en_orden o join perfiles p on p.id = o.jugador where o.lugar <= 20) x),
         (select json_build_object('lugar', o.lugar, 'puntos', o.puntos, 'pisos', o.pisos) from en_orden o where o.jugador = yo),
         (select count(*) from en_orden)
    into t, mio, cuantos;
  return json_build_object('dia', el_dia, 'tabla', t, 'yo', mio, 'jugadores', cuantos);
end $$;
revoke all on function public.escalada_tabla(date) from public;
grant execute on function public.escalada_tabla(date) to anon, authenticated;

-- ============================================================
--  6) Centro de mando: quitar la marca de la Escalada quita también sus días
-- ============================================================
-- Quita la marca de una categoría; sin `p_talento`, las dos. En la Escalada se van además sus escaladas de cada día.
create or replace function public.adm_borrar_record(p_jugador uuid, p_juego text, p_talento text default null) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform mitopia_exige_admin();
  delete from records where jugador = p_jugador and juego = p_juego and (p_talento is null or talento = p_talento);
  get diagnostics n = row_count;
  if p_juego = 'escalada' then delete from escaladas where jugador = p_jugador; end if;
  return json_build_object('ok', n >= 1, 'quitados', n);
end $$;
revoke all on function public.adm_borrar_record(uuid, text, text) from public, anon;
grant execute on function public.adm_borrar_record(uuid, text, text) to authenticated;
