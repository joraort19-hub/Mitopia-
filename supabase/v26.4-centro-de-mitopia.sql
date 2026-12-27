-- Mitopía v26.4 · La tierra del centro se llama «Centro de Mitopía» (antes, «Isla del Gran Árbol»).
-- No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores.
--
-- El nombre de cada tierra vive en el sitio (`tierras`, en datos.*.js). En el servidor lo repiten dos funciones,
-- que arman textos con él:
--
--  1) `mitopia_titulos`: el título «Leyenda de <tierra>». El sitio manda el título elegido como texto y el servidor
--     lo acepta solo si está en esta lista, así que los dos deben escribir el nombre igual.
--  2) `torneo_tierra`: la tierra del torneo de cada semana, con el nombre que muestra la página del torneo.
--  3) Los títulos que ya estén guardados con el nombre anterior pasan al nuevo.
--
-- Se aplica junto con la v26.4 del sitio. Entre una cosa y la otra solo falla elegir el título «Leyenda de…» de
-- esta tierra (el servidor contesta «Ese título todavía no es tuyo»); lo demás sigue igual.
-- El identificador de la tierra no cambia: sigue siendo `isla`.

-- ============================================================
--  1) Títulos que el jugador ya se ganó
-- ============================================================
create or replace function public.mitopia_titulos(m public.mundo_jugador) returns text[]
language plpgsql immutable set search_path = public as $$
declare r text[] := '{}'; nom jsonb := '{"isla":"Centro de Mitopía","aurora":"Aldea Aurora","caldera":"Caldera de Engranes","coralina":"Ciudad Coralina","cempasuchil":"Pueblo Cempasúchil","draco":"Isla Draco","dulce":"Villa Dulce","heroes":"Ciudad de los Héroes","oasis":"Oasis Espejismo"}';
        k text; t text[] := array['bronce','plata','oro','diamante']; i int;
begin
  foreach k in array mitopia_tierras() loop
    if coalesce((m.fama_n->>k)::int, 0) >= 4 then r := r || ('Leyenda de ' || (nom->>k)); end if;
  end loop;
  if m.misterio ? 'fin' then r := r || 'Guardián del Gran Árbol'::text; end if;
  for i in 0..3 loop if m.coleccion ? i::text then r := r || ('Coleccionista de ' || t[i + 1]); end if; end loop;
  return r;
end $$;

-- ============================================================
--  2) La tierra del torneo de cada semana
-- ============================================================
create or replace function public.torneo_tierra(p_semana date) returns json
language sql immutable set search_path = public as $$
  select (array[
    '{"id":"isla","nombre":"Centro de Mitopía","juegos":["vuelohada","memoplaza","rebotecoco"]}',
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

-- ============================================================
--  3) Los títulos guardados con el nombre anterior
-- ============================================================
update public.mundo_jugador set titulo = 'Leyenda de Centro de Mitopía' where titulo = 'Leyenda de Isla del Gran Árbol';
