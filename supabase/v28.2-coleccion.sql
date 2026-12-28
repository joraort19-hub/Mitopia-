-- Mitopía v28.2 · Gran Colección del servidor con los 29 accesorios nuevos de las tierras: de 481 pasan a 510.
--
-- La Gran Colección (0 a 100) compara lo que cada quien ha juntado con todo lo que existe. Sin este cambio los accesorios
-- nuevos no contarían en la tabla de mejores coleccionistas, aunque el sitio sí los cuenta.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de todos los archivos anteriores, junto con la v28.2 del
-- sitio. En lugar de repetir la función completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que
-- espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'o25_lentes_de_escarcha', 'o25_anteojos_de_luciernaga', 'o25_colgante_de_escama', 'o25_cuernitos_de_dragoncito',
    'o25_saquito_de_polvo', 'o25_tenazas_de_la_forja', 'o25_cucharon_de_caramelo', 'o25_pergamino_de_las_musas',
    'o25_aretes_de_moneditas', 'o25_hoja_planeadora', 'o25_abanico_de_pavo_real', 'o25_diadema_del_sol',
    'o25_pandero_del_eco', 'o25_sandalias_aladas', 'o25_bata_del_pintor', 'o25_banderin_de_torneo',
    'o25_yelmo_de_guardian', 'o25_helice_de_dirigible', 'o25_antifaz_de_polilla', 'o25_guitarron_de_calaverita',
    'o25_capa_de_monarcas', 'o25_turbante_de_seda', 'o25_cantimplora_del_manantial', 'o25_velo_de_espejismo',
    'o25_sandalias_saltarinas', 'o25_catalejo_del_astronomo', 'o25_broche_de_escarabajo', 'o25_brujula_estrellada', 'o25_relicario_de_la_memoria'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 510 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 481 then
    raise exception 'se esperaban los 481 accesorios de la v24.4 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
