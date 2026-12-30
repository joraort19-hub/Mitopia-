-- Mitopía v30.4 · Gran Colección del servidor con doce objetos más que ilustró JROV: de 947 accesorios pasan a 959.
--
-- El sitio ya los cuenta en la Gran Colección (0 a 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v30.3-coleccion.sql. En lugar de repetir la función
-- completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'n304_trineo_del_farolito', 'n304_caracola_de_la_perla', 'n304_llave_de_raiz_de_oro', 'n304_alas_de_vitral',
    'n304_amuleto_del_ojo_solar', 'n304_cempasuchil_de_barro', 'n304_veladora_de_platito',
    'n304_escalinata_de_petalos', 'n304_cuatro_estrellas_fugaces', 'n304_copo_de_los_cascabeles',
    'n304_alas_del_taller_de_vapor', 'n304_estadio_en_miniatura'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 959 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 947 then
    raise exception 'se esperaban los 947 accesorios de la v30.3 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
