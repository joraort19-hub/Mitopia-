-- ============================================================
--  Mitopía · La Trenza de Mitopía
--  (la historia que une objetos, lugares y personajes, pedida por JROV el 30 de diciembre de 2026)
--
--  El Mundo en línea acepta los tres títulos de la Trenza a quien los ganó:
--    «Manos de trenza»           con 9 nudos apretados
--    «Quien sostiene la punta»   con el último nudo amarrado
--    «Memoria de Mitopía»        con los 36 secretos leídos
--
--  Es la misma función de `v29.1-copa.sql`, con esos tres más: los otros títulos se ganan igual que antes.
--
--  Va antes que el sitio de esta versión: el sitio anterior no usa nada de esto, y el nuevo, mientras no esté puesto, funciona
--  completo y solo avisa que esos títulos todavía no se pueden mostrar. No borra datos. Se puede correr varias veces. Córrelo
--  después de todos los archivos anteriores.
-- ============================================================

-- ---------- Los títulos que gana una partida ----------
create or replace function public.mitopia_titulos_de_la_partida(p_yo uuid) returns text[]
language plpgsql stable set search_path = public as $$
declare suyo jsonb; secretos jsonb; reputacion int; copas int; apretados jsonb; dobles jsonb; ganados text[];
        del_album jsonb := '{"isla":"Alma de los Primeros Días","aurora":"Amistad de la Aurora","caldera":"Décima Pieza de la Gran Máquina","cempasuchil":"Manos de Cempasúchil","coralina":"Familia de la Abuela","draco":"Confianza de Brasita","dulce":"Ingrediente Secreto de Villa Dulce","heroes":"Cualquiera lo Habría Hecho","oasis":"Vecindad del Espejismo"}';
        de_la_botica jsonb := '{"30":"Alquimista de la Botica","90":"Gran alquimista de la Botica","200":"Leyenda del caldero"}';
        de_la_copa jsonb := '{"1":"Orgullo de la Primera Copa","3":"Leyenda de la Primera Copa"}';       -- con cuántas copas
        para_manos_de_trenza constant int := 9;      -- nudos apretados
        nudos_de_la_trenza constant int := 36;       -- todos, con la punta
begin
  select datos->'clasico' into suyo from partidas where id = p_yo;
  secretos := case when jsonb_typeof(suyo->'secretos'->'tesoros') = 'object' then suyo->'secretos'->'tesoros' else '{}'::jsonb end;
  reputacion := case when suyo->'pociones'->>'rep' ~ '^[0-9]{1,6}$' then (suyo->'pociones'->>'rep')::int else 0 end;
  apretados := case when jsonb_typeof(suyo->'trenza'->'nudos') = 'object' then suyo->'trenza'->'nudos' else '{}'::jsonb end;
  dobles := case when jsonb_typeof(suyo->'trenza'->'secretos') = 'object' then suyo->'trenza'->'secretos' else '{}'::jsonb end;
  select count(*) into copas from unnest(array['raiz', 'rama', 'estrella']) torneo
    where coalesce(suyo->'copa'->'torneos'->torneo->>'ganada', '') ~ '^[1-9][0-9]*$';
  select coalesce(array_agg(titulo), '{}') into ganados from (
    select value as titulo from jsonb_each_text(del_album) where coalesce(secretos->>key, '') not in ('', '0', 'false')
    union all select 'Cronista de Mitopía' where coalesce(suyo->'secretos'->>'fin', '') not in ('', '0', 'false')
    union all select value from jsonb_each_text(de_la_botica) where reputacion >= key::int
    union all select value from jsonb_each_text(de_la_copa) where copas >= key::int
    union all select 'Manos de trenza' where (select count(*) from jsonb_object_keys(apretados)) >= para_manos_de_trenza
    union all select 'Quien sostiene la punta' where coalesce(apretados->>'la-punta', '') <> ''
    union all select 'Memoria de Mitopía' where (select count(*) from jsonb_object_keys(dobles)) >= nudos_de_la_trenza) de_todos;
  return ganados;
end $$;
revoke all on function public.mitopia_titulos_de_la_partida(uuid) from public, anon, authenticated;
