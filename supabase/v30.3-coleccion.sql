-- Mitopía v30.3 · Gran Colección del servidor con los 34 objetos nuevos que ilustró JROV: de 913 accesorios pasan a 947.
--
-- El sitio ya los cuenta en la Gran Colección (0 a 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v30.1-coleccion.sql. En lugar de repetir la función
-- completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'n303_mortero_de_la_botica', 'n303_olla_de_miel_silvestre', 'n303_criaturas_del_cielo', 'n303_el_puente_del_sauce',
    'n303_el_barco_y_la_luz', 'n303_el_arbol_de_las_hojas_de_oro', 'n303_escarapela_de_cempasuchil',
    'n303_farol_de_la_fortuna', 'n303_globos_de_la_gran_fiesta', 'n303_camioneta_de_los_postres',
    'n303_casita_de_jengibre', 'n303_taza_de_chocolate', 'n303_papalote_de_la_estrella',
    'n303_maceta_de_cempasuchiles', 'n303_brote_de_brasas', 'n303_pastel_de_la_gran_merienda',
    'n303_estrella_de_la_primera_vez', 'n303_arbol_de_los_deseos', 'n303_cerezo_de_las_ventanitas',
    'n303_quiosco_de_la_plaza', 'n303_ofrenda_de_la_luz', 'n303_calabaza_hechicera', 'n303_luna_de_los_faroles',
    'n303_tambor_de_carnaval', 'n303_estandarte_del_bosque', 'n303_estandarte_del_sol', 'n303_estandarte_de_la_noche',
    'n303_papel_para_felicitar', 'n303_osito_remendado', 'n303_bisonte_de_las_nubes', 'n303_casita_de_tela',
    'n303_puesto_de_costura', 'n303_corazon_alfiletero', 'n303_bastidor_del_gran_arbol'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 947 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 913 then
    raise exception 'se esperaban los 913 accesorios de la v30.1 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
