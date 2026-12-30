-- Mitopía v29.9 · Gran Colección del servidor con los 133 objetos de las nueve tierras que pintó el Ilustrador: de 761
-- accesorios pasan a 894.
--
-- El sitio ya los cuenta en la Gran Colección (0 a 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v29.4-coleccion.sql. En lugar de repetir la función
-- completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'n25_biombo_de_celosia', 'n25_dragon_nube_gigante', 'n25_castillo_flotante_draco', 'n25_tocado_de_cempasuchil',
    'n25_cojin_pan_de_muerto', 'n25_papel_picado_calaveritas', 'n25_aretes_de_calaverita',
    'n25_veladora_de_la_luna', 'n25_rebozo_de_la_ofrenda', 'n25_linterna_valiente', 'n25_sombrerito_de_mariachi',
    'n25_alebrije_mini_mitpet', 'n25_botiquin_de_la_botica', 'n25_mecedora_de_palma', 'n25_alfombra_de_petalos',
    'n25_gorro_de_merengue', 'n25_taza_de_chispitas', 'n25_paleta_remolino', 'n25_lentes_de_dona',
    'n25_collar_de_ositos', 'n25_zapatos_de_gelatina', 'n25_tiara_de_crema', 'n25_dispensador_de_chispitas',
    'n25_lampara_casa_barquillo', 'n25_papalote_de_gomitas', 'n25_batidora_de_nubes', 'n25_autobus_de_galleta',
    'n25_candelabro_de_paletas', 'n25_capa_de_picnic', 'n25_cetro_de_algodon', 'n25_ropero_de_jengibre',
    'n25_corona_de_gelatina', 'n25_noria_de_cupcakes', 'n25_fabrica_de_dulces', 'n25_panoleta_marinera',
    'n25_laurel_de_campeon', 'n25_anfora_del_huerto', 'n25_busto_de_marmol', 'n25_lira_de_las_musas',
    'n25_olivo_bonsai', 'n25_cuadriga_de_juguete', 'n25_telar_de_historias', 'n25_manto_de_olas',
    'n25_pegaso_mecedor', 'n25_copa_de_la_fama', 'n25_armadura_de_heroe', 'n25_esfera_de_los_heroes',
    'n25_coliseo_vivo', 'n25_lentes_de_don_sabio', 'n25_estetoscopio_de_corazon', 'n25_pecera_del_rio',
    'n25_cubeta_de_conchas', 'n25_diadema_de_confeti', 'n25_bicicleta_de_pipo', 'n25_llavero_carrusel',
    'n25_movil_de_semillas', 'n25_alfombra_mapa', 'n25_martillo_de_barnaby', 'n25_florero_regadera',
    'n25_goggles_de_aria', 'n25_cochinito_de_don_oro', 'n25_boina_de_pincelito', 'n25_teatrino_de_pogu',
    'n25_grimorio_de_pelusi', 'n25_cama_nido_de_celeste', 'n25_farol_del_guardian', 'n25_hamaca_de_la_copa',
    'n25_puerta_de_las_raices', 'n25_orejeras_de_copo', 'n25_tazon_alpino', 'n25_lanzabolas_de_nieve',
    'n25_patines_de_cristal', 'n25_collar_de_cascabeles', 'n25_lampara_raspado', 'n25_pinata_reno_polar',
    'n25_gorro_de_aprendiz', 'n25_casita_de_adviento', 'n25_chal_de_aurora', 'n25_iglu_para_mitpets',
    'n25_esfera_nevada', 'n25_envolvedora_de_regalos', 'n25_chimenea_portatil', 'n25_varita_de_copo',
    'n25_lampara_de_estalactita', 'n25_casco_del_trineo', 'n25_carillon_de_hielo', 'n25_abrigo_de_lana',
    'n25_ventana_de_escarcha', 'n25_palacio_de_hielo', 'n25_gafas_de_soldar', 'n25_lonchera_de_lata',
    'n25_broche_de_tuerca', 'n25_vela_de_cuarzo', 'n25_taza_volcan', 'n25_palanca_de_vagoneta',
    'n25_chistera_de_vapor', 'n25_guirnalda_de_faroles', 'n25_robotito_tetera', 'n25_cinturon_de_herramientas',
    'n25_maceta_mecanica', 'n25_mini_caldera', 'n25_casco_minero', 'n25_vagoneta_cama', 'n25_barometro_de_lava',
    'n25_brazo_mecanico', 'n25_organillo_de_vapor', 'n25_ventilador_de_engranes', 'n25_colgante_linterna',
    'n25_botas_de_magma', 'n25_geoda_gigante', 'n25_maquina_de_suenos', 'n25_snorkel_de_burbujas',
    'n25_cuenco_de_sopa', 'n25_tocado_de_estrellas', 'n25_pulpito_portalapices', 'n25_collar_de_las_mareas',
    'n25_caballito_de_mar', 'n25_farolillo_pez_linterna', 'n25_tiara_de_coral', 'n25_aletas_de_sirenito',
    'n25_casita_de_concha', 'n25_sillon_anemona', 'n25_lampara_pez_globo', 'n25_libro_de_escamas',
    'n25_vitrina_de_caracoles', 'n25_tortuga_cofre', 'n25_manto_mantarraya', 'n25_columna_sumergida',
    'n25_orca_de_peluche', 'n25_candelabro_de_coral', 'n25_trono_almeja', 'n25_ballena_de_burbujas',
    'n25_palacio_de_coralina'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 894 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 761 then
    raise exception 'se esperaban los 761 accesorios de la v29.4 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
