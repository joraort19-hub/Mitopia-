-- Mitopía v29.0 · Las pociones que tocan el Mundo en línea, y los títulos que faltaban.
--
-- La fama y la hora dorada de quien juega con cuenta las lleva el servidor. Dos tónicos de viaje las cambian, así que tiene que
-- saber de ellos:
--
--   · Capa al Viento: durante un día, la fama que se gana cuenta doble.
--   · Eclipse Dorado: una tierra entra en su hora dorada durante una hora.
--
--  1) `mundo_jugador.pociones` guarda qué tónico hace efecto, hasta cuándo, y qué día se anotó cada uno. El sitio avisa con la
--     acción «pocion» (`capa` o `eclipse:<tierra>`); el servidor lo comprueba en la partida guardada, no le da más tiempo del que
--     dura, y anota uno de cada uno al día. Como en el sitio, tomar uno quita el otro.
--  2) `mundo_accion` toma en cuenta el tónico en las visitas, los juegos, los viajeros y los hallazgos.
--  3) Los títulos del Álbum de secretos (v27.3) y los de la Botica se ganan en la partida, y el servidor no los conocía: con
--     cuenta contestaba «Ese título todavía no es tuyo». Ahora los busca en la partida guardada.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v28.4.2-taller.sql y antes que la v29.0 del sitio: el sitio
-- anterior sigue funcionando igual con esto puesto. En lugar de repetir `mundo_accion` completa, cambia solo las líneas que hacen
-- falta: si no encuentra una, se detiene y no toca nada.

-- ============================================================
--  1) El tónico que hace efecto
-- ============================================================
alter table public.mundo_jugador add column if not exists pociones jsonb not null default '{}'::jsonb;
comment on column public.mundo_jugador.pociones is '{tonico: {p: poción, t: tierra, hasta: cuándo se acaba}, dias: {poción: último día que se anotó}}';

create or replace function public.mitopia_con_tonico(m public.mundo_jugador, p_cual text) returns boolean
language sql stable set search_path = public as $$
  select coalesce(m.pociones->'tonico'->>'p' = p_cual and (m.pociones->'tonico'->>'hasta')::timestamptz > now(), false)
$$;

-- ¿Es la hora dorada de esa tierra para este jugador? Por el reloj o por su eclipse.
create or replace function public.mitopia_es_dorada(m public.mundo_jugador, p_fecha date, p_hora int, p_k text) returns boolean
language sql stable set search_path = public as $$
  select p_hora = mitopia_hora_dorada(p_fecha, p_k) or (mitopia_con_tonico(m, 'eclipse') and m.pociones->'tonico'->>'t' = p_k)
$$;

-- Lo que queda en `pociones` al anotar un tónico (p_arg: «capa» o «eclipse:<tierra>»). Si ya se anotó ese día, no cambia nada: el
-- sitio puede volver a avisar si se le cortó la conexión antes de oír la respuesta.
create or replace function public.mitopia_anota_tonico(m public.mundo_jugador, p_arg text, p_hoy text) returns jsonb
language plpgsql stable set search_path = public as $$
declare cual text := split_part(p_arg, ':', 1); t text := split_part(p_arg, ':', 2); suyo jsonb; hasta timestamptz;
        dura jsonb := '{"capa":24,"eclipse":1}'; con_buena_medida constant numeric := 1.35;   -- lo más que alarga una poción un utensilio
begin
  if not dura ? cual or (case when cual = 'eclipse' then not t = any(mitopia_tierras()) else t <> '' end) then
    raise exception 'Esa poción no existe' using errcode = '22023';
  end if;
  if m.pociones->'dias'->>cual = p_hoy then return m.pociones; end if;
  select datos->'clasico'->'pociones'->'activas'->'tonico' into suyo from partidas where id = m.jugador;
  if suyo->>'p' is distinct from cual or coalesce(suyo->>'t', '') <> t or coalesce(suyo->>'hasta', '') !~ '^[0-9]{13}$' then
    raise exception 'Esa poción no está haciendo efecto en tu partida guardada.' using errcode = 'P0001';
  end if;
  hasta := least(to_timestamp((suyo->>'hasta')::numeric / 1000), now() + make_interval(mins => ((dura->>cual)::int * 60 * con_buena_medida)::int));
  return jsonb_build_object('tonico', jsonb_build_object('p', cual, 't', t, 'hasta', hasta),
                            'dias', coalesce(m.pociones->'dias', '{}'::jsonb) || jsonb_build_object(cual, p_hoy));
end $$;

-- ============================================================
--  2) Los títulos que se ganan en la partida
-- ============================================================
create or replace function public.mitopia_titulos_de_la_partida(p_yo uuid) returns text[]
language plpgsql stable set search_path = public as $$
declare suyo jsonb; secretos jsonb; reputacion int; ganados text[];
        del_album jsonb := '{"isla":"Alma de los Primeros Días","aurora":"Amistad de la Aurora","caldera":"Décima Pieza de la Gran Máquina","cempasuchil":"Manos de Cempasúchil","coralina":"Familia de la Abuela","draco":"Confianza de Brasita","dulce":"Ingrediente Secreto de Villa Dulce","heroes":"Cualquiera lo Habría Hecho","oasis":"Vecindad del Espejismo"}';
        de_la_botica jsonb := '{"30":"Alquimista de la Botica","90":"Gran alquimista de la Botica","200":"Leyenda del caldero"}';
begin
  select datos->'clasico' into suyo from partidas where id = p_yo;
  secretos := case when jsonb_typeof(suyo->'secretos'->'tesoros') = 'object' then suyo->'secretos'->'tesoros' else '{}'::jsonb end;
  reputacion := case when suyo->'pociones'->>'rep' ~ '^[0-9]{1,6}$' then (suyo->'pociones'->>'rep')::int else 0 end;
  select coalesce(array_agg(titulo), '{}') into ganados from (
    select value as titulo from jsonb_each_text(del_album) where coalesce(secretos->>key, '') not in ('', '0', 'false')
    union all select 'Cronista de Mitopía' where coalesce(suyo->'secretos'->>'fin', '') not in ('', '0', 'false')
    union all select value from jsonb_each_text(de_la_botica) where reputacion >= key::int) de_todos;
  return ganados;
end $$;

-- Solo las usa mundo_accion.
revoke all on function public.mitopia_con_tonico(public.mundo_jugador, text) from public, anon, authenticated;
revoke all on function public.mitopia_es_dorada(public.mundo_jugador, date, int, text) from public, anon, authenticated;
revoke all on function public.mitopia_anota_tonico(public.mundo_jugador, text, text) from public, anon, authenticated;
revoke all on function public.mitopia_titulos_de_la_partida(uuid) from public, anon, authenticated;

-- ============================================================
--  3) mundo_accion los toma en cuenta
-- ============================================================
do $$
declare
  definicion text := pg_get_functiondef('public.mundo_accion(text,text,integer)'::regprocedure);
  cambio text[];
  cambios text[][] := array[
    -- una visita vale el doble en la hora dorada, y ahí se da la propina
    array['n := case when hh = mitopia_hora_dorada(hoy, k) then 20 else 10 end;',
          'n := case when mitopia_es_dorada(m, hoy, hh, k) then 20 else 10 end;'],
    array['if hh = mitopia_hora_dorada(hoy, k) and m.prop_d->>k',
          'if mitopia_es_dorada(m, hoy, hh, k) and m.prop_d->>k'],
    -- la fama, al doble con la capa (y al cuádruple si además es fiesta, como en el sitio)
    array['n := n * (case when doble then 2 else 1 end);',
          'n := n * (case when doble then 2 else 1 end) * (case when mitopia_con_tonico(m, ''capa'') then 2 else 1 end);'],
    array['if p_arg <> '''' and not p_arg = any(mitopia_titulos(m)) then',
          'if p_arg <> '''' and not p_arg = any(mitopia_titulos(m) || mitopia_titulos_de_la_partida(yo)) then'],
    array['  elsif p_accion = ''estatua'' then',
          '  elsif p_accion = ''pocion'' then' || chr(10) || '    m.pociones := mitopia_anota_tonico(m, p_arg, hs);' || chr(10) || chr(10) ||
          '  elsif p_accion = ''estatua'' then'],
    array['titulo = m.titulo, estatua = m.estatua, actualizado = now()',
          'titulo = m.titulo, estatua = m.estatua, pociones = m.pociones, actualizado = now()']];
begin
  foreach cambio slice 1 in array cambios loop
    continue when position(cambio[2] in definicion) > 0;      -- ya estaba aplicado
    if position(cambio[1] in definicion) = 0 then
      raise exception 'mundo_accion no tiene la línea que se esperaba: %', cambio[1];
    end if;
    definicion := replace(definicion, cambio[1], cambio[2]);
  end loop;
  execute definicion;
end $$;
