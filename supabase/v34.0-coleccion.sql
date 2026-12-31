-- Mitopía v34.0 · Gran Colección del servidor con cuatro objetos más que ilustró JROV: de 959 accesorios pasan a 963.
--
-- El sitio ya los cuenta en la Gran Colección (0 a 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v30.4-coleccion.sql. En lugar de repetir la función
-- completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'n340_estampilla_de_la_estrella', 'n340_mesa_de_raiz_viva', 'n340_gramofono_de_campana_dorada', 'n340_frasco_del_astrolabio'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 963 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 959 then
    raise exception 'se esperaban los 959 accesorios de la v30.4 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
