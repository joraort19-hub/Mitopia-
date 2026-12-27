-- Mitopía v28.0 · Gran Colección del servidor con 34 especies: salen pelusa, brotin y rino.
--
-- La Gran Colección (0 a 100) compara lo que cada quien ha juntado con todo lo que existe. Sin este cambio nadie podría
-- completarla: seguiría pidiendo tres especies que ya no se pueden adoptar. Quien tenía una conserva su Mitpet, que ahora
-- es de otra especie (lo hace el sitio), y con esta lista vuelve a contar.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores, junto con la v28.0 del
-- sitio. En lugar de repetir la función completa (trae la lista de los 481 accesorios), cambia solo su lista de especies:
-- si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'esp text\[\] := array\[[^\]]*\]');
  especies text[];
  retiradas text[] := array['pelusa', 'brotin', 'rino'];
begin
  select array_agg(especie[1] order by lugar) into especies
    from regexp_matches(lista, '''([a-z]+)''', 'g') with ordinality as hallada(especie, lugar);
  if especies is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de especies que se esperaba';
  end if;
  if not especies && retiradas then
    if array_length(especies, 1) <> 34 then
      raise exception 'se esperaban 34 especies y hay %', array_length(especies, 1);
    end if;
    return;                                                   -- ya estaba aplicado
  end if;
  if array_length(especies, 1) <> 37 or not especies @> retiradas then
    raise exception 'se esperaban las 37 especies de la v25.0 y hay %', array_length(especies, 1);
  end if;
  select array_agg(especie order by lugar) into especies
    from unnest(especies) with ordinality as queda(especie, lugar) where especie <> all (retiradas);
  execute replace(definicion, lista,
                  'esp text[] := array[' || (select string_agg(quote_literal(especie), ',' order by lugar)
                                               from unnest(especies) with ordinality as queda(especie, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
