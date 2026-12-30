-- Mitopía v30.1 · Gran Colección del servidor con las 19 curiosidades que pintó el Ilustrador: de 894 accesorios pasan a 913.
--
-- El sitio ya los cuenta en la Gran Colección (0 a 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v29.9-coleccion.sql. En lugar de repetir la función
-- completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'n301_pelota_de_colores', 'n301_cuerda_de_saltar', 'n301_sonaja_de_semillas', 'n301_las_raices_que_sostienen',
    'n301_el_faro_que_no_dormia', 'n301_adonde_va_el_riachuelo', 'n301_nombres_para_las_estrellas',
    'n301_unguento_de_miel', 'n301_cataplasma_de_hojas', 'n301_vainilla', 'n301_chile_seco', 'n301_barquito_de_vela',
    'n301_globos_de_colores', 'n301_patineta_voladora', 'n301_cana_fina', 'n301_farolito_de_fiesta',
    'n301_estrella_de_pinata', 'n301_flor_de_papel', 'n301_copo_de_fiesta'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 913 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 894 then
    raise exception 'se esperaban los 894 accesorios de la v29.9 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
