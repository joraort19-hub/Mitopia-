-- Mitopía v29.4 · Gran Colección del servidor con los seis objetos de la Ciudad de los Héroes que ilustró JROV: de 755
-- accesorios pasan a 761.
--
-- El sitio ya los cuenta en la Gran Colección (0 a 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v28.3-coleccion.sql. En lugar de repetir la función
-- completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'o25_carcaj_de_laurel', 'o25_casco_de_penacho', 'o25_mascaras_de_teatro', 'n25_perchero_ancla', 'n25_repisa_jonica',
    'n25_barco_en_botella'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 761 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 755 then
    raise exception 'se esperaban los 755 accesorios de la v28.3 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
