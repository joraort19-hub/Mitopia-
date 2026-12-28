-- Mitopía v28.3 · Gran Colección del servidor con las 245 piezas que se hicieron para el Cuarto: de 510 accesorios pasan a 755.
--
-- El Cuarto se retiró y sus piezas son objetos de colección como los demás. El sitio ya las cuenta en la Gran Colección (0 a
-- 100); sin este cambio no contarían en la tabla de mejores coleccionistas.
--
-- No borra datos. Se puede correr varias veces. Córrelo después de v28.2-coleccion.sql, junto con la v28.3 del sitio. En lugar
-- de repetir la función completa, solo agrega los nuevos a su lista de accesorios: si no encuentra la que espera, se detiene y
-- no toca nada.
do $$
declare
  definicion text := pg_get_functiondef('public.mitopia_coleccion_pc(uuid)'::regprocedure);
  lista text := substring(definicion from 'accs text\[\] := array\[[^\]]*\]');
  hay text[];
  nuevos text[] := array[
    'n24_reloj_de_pared_aurora_estelar', 'n24_reloj_de_bolsillo_del_tiempo_a', 'n24_reloj_de_sol_de_laton_del_aman',
    'n24_gran_reloj_del_zodiaco_y_la_et', 'n246_reloj_de_arena_de_savia_dorada', 'n246_reloj_holo_de_pulsera',
    'n246_reloj_de_medianoche_de_ano_nue', 'm24_reloj_cucu', 'm24_reloj_de_sol', 'm24_reloj_cucu_de_las_estaciones',
    'n25_reloj_de_agua', 'n24_teleferico_de_cristal_flotante', 'n246_patineta_flotante_cometa',
    'n246_scooter_burbuja', 'n246_carroza_de_petalos_de_primaver', 'n246_velero_volador_de_nubes',
    'm24_globo_aerostatico', 'm24_trineo_de_madera', 'm24_bote_de_remos', 'n25_trajinera_florida',
    'n25_tapete_volador', 'n24_buzon_postal_mensajero_de_luz', 'n24_nido_de_pajaro_en_caja_de_made',
    'n24_canasta_de_cosecha_de_bayas', 'n24_cofre_de_joyas_del_dragon_dora', 'n246_cofre_de_raices_del_gran_arbol',
    'n246_frasco_de_conservas_de_estrell', 'n246_casita_para_pajaros_castillo', 'm24_cofre_del_tesoro',
    'm24_joyero_tallado', 'm24_jaula_ornamental', 'm24_buzon_de_cartas', 'm24_baul_de_viaje',
    'n25_joyero_castillo_de_azucar', 'n25_cofre_del_mercader', 'n25_armario_escudo', 'n282_pajarera',
    'n24_farol_de_neon_gato_lunar', 'n24_arbol_bonsai_de_neon_cosmico', 'n24_acuario_de_medusas_de_luz',
    'n24_farol_de_jardin_con_enredadera', 'n24_lampara_planetario_de_cristal', 'n246_farol_de_luciernagas_ancestral',
    'n246_holo_acuario_de_peces_de_luz', 'n246_lampara_de_lava_cosmica', 'n246_farolitos_diente_de_leon',
    'n246_altar_de_cempasuchil_y_velas', 'n246_arbol_de_navidad_de_cristal_co', 'n246_linterna_dragon_de_ano_nuevo_l',
    'n246_esfera_de_aurora_cautiva', 'm24_lampara_medusa_de_cristal', 'n25_lampara_vitral', 'n25_lampara_cupula',
    'n25_lampara_torre', 'n25_candelabro_flotante', 'n25_orbe_de_la_forja', 'n25_lampara_casa_chueca',
    'n25_farol_de_espiritus', 'n25_gran_ofrenda', 'n25_farol_de_mosaico', 'n282_farol_de_vela', 'n282_lampara_zen',
    'n24_proyector_de_constelaciones_os', 'n24_veleta_de_viento_gallo_dorado', 'n24_telescopio_de_bronce_y_constel',
    'n24_esfera_armilar_del_gran_cosmos', 'n24_astrolabio_de_la_orden_estelar', 'n24_globo_celeste_de_cristal_y_oro',
    'n24_brujula_celestial_del_navegant', 'n24_oraculo_estelar_de_cartas_de_o', 'n246_compas_de_raices_del_bosque',
    'n246_camara_instantanea_estrellada', 'n246_ventana_a_otros_mundos', 'n246_carta_grulla_de_san_valentin',
    'n246_astrolabio_de_la_estrella_prim', 'n246_planetario_de_bolsillo', 'm24_abaco_de_madera', 'm24_timon_de_barco',
    'n25_esfera_de_meteoritos', 'n282_camino_de_roca', 'n282_viento_mensajero', 'n246_campana_de_resonancia_natural',
    'n246_arpa_de_hojas_y_cuerdas_de_sed', 'n246_gramofono_de_caracola_marina', 'n246_flauta_de_cana_de_cristal',
    'n246_tambor_de_setas_del_bosque', 'n246_violin_de_madera_de_arce_encan', 'n246_acordeon_de_fuelles_de_arcoiri',
    'n246_caja_de_musica_mecanica_de_bai', 'n246_campanas_de_viento_de_cristal_',
    'n246_pandereta_de_cascabeles_de_oro', 'n246_organo_de_tubos_de_madera_anti', 'n246_audifonos_orejitas_neon',
    'n246_organo_de_burbujas', 'm24_arpa_arcoiris_de_cuerdas_de_lu', 'm24_gramofono_flor_campanilla',
    'm24_piano_de_cola_teclas_de_nube', 'm24_xilofono_escalera_de_hongos', 'm24_caracola_que_guarda_el_mar',
    'm24_violin_de_hoja_de_arce', 'm24_tambor_luna_de_la_sabana', 'm24_campanas_de_viento_de_cristal_',
    'm24_tocadiscos_vinilo_galaxia', 'm24_flauta_de_bambu_luciernaga', 'n25_ocarina_del_bosque',
    'n25_laud_del_trovador', 'n25_marimba_de_coral', 'n25_kalimba_de_la_luna', 'n25_trompeta_de_la_victoria',
    'n25_acordeon_de_burbujas', 'n25_pandereta_de_estrellas', 'n25_lira_en_flor', 'n25_xilofono_de_hielo',
    'n25_campana_del_alba', 'n25_carillon_de_caracolas', 'n25_tambor_de_nube', 'n25_flauta_de_rocio',
    'n25_caja_de_la_estrella_fugaz', 'n25_violin_de_ambar', 'n24_espantapajaros_de_paja_feliz',
    'n246_estatua_de_marmol_viva', 'n246_biombo_de_laca_de_las_nueve_ti', 'm24_ancla_marina', 'n25_gargola_guardiana',
    'n282_cerca_del_huerto', 'n282_muneco_espantapajaros', 'n246_gabinete_arcade_neon_mitopia',
    'n246_mayordomo_esfera_bip', 'n246_columpio_luna_creciente', 'n246_globo_de_nieve_aldea_de_cabana',
    'm24_pinata_de_estrella', 'm24_automata_pajarito_de_cuerda_ca', 'm24_carrusel_de_criaturas_en_caja_',
    'm24_robotito_jardinero_brote', 'm24_teatro_de_sombras_kamishibai', 'm24_trompo_galaxia',
    'm24_dragoncito_de_engranes_chispa', 'm24_casa_de_munecas_torre_dona', 'm24_peluche_nube_dormilona',
    'm24_tren_de_juguete_expreso_isla', 'm24_gran_automata_mago_de_las_estr', 'n25_dirigible_de_cuerda',
    'n25_caravana_mecanica', 'n25_camellito_de_caravana', 'n282_columpio_de_flores', 'n246_hamaca_hoja_de_platano',
    'n246_sombrilla_de_playa_concha', 'm24_cojin_bordado', 'm24_casa_de_campana', 'm24_sofa_nube_de_algodon_lunar',
    'm24_cama_concha_de_perla', 'm24_chimenea_dragon_dormido', 'm24_tapete_constelacion_viva',
    'm24_banera_petalo_de_loto', 'm24_trono_gran_arbol_en_miniatura', 'n25_puf_macaron', 'n25_nido_de_dragoncito',
    'n25_sillon_de_gargola', 'n282_banca_de_jardin', 'n24_set_de_pociones_cristal_aurora',
    'n24_invernadero_de_cristal_miniatu', 'n24_carretilla_floreada_del_huerto', 'n24_regadera_de_hada_y_brotes',
    'n24_colmena_de_abejas_de_porcelana', 'n24_mesa_de_trasplante_de_botanica', 'n246_baston_de_sabio_de_corteza_sag',
    'n246_libro_de_secretos_de_la_savia', 'n246_tetera_de_porcelana_de_petalos',
    'n246_tostadora_mecanica_de_galletas', 'n246_balanza_de_especias_de_laton', 'n246_sopera_de_calabaza_dorada',
    'n246_molinillo_de_cafe_de_engranaje', 'n246_batidora_de_reposteria_de_fant',
    'n246_horno_de_piedra_de_pan_de_hada', 'n246_juego_de_tazas_de_te_flotantes', 'n246_carro_de_postres_de_cristal',
    'n246_invernadero_huevo_de_cristal', 'n246_regadera_elefantito_de_cobre', 'n246_caldero_de_calabaza_burbujeant',
    'n246_pastel_del_aniversario_de_mito', 'm24_carretilla_rustica', 'm24_caldero_magico', 'm24_yunque_de_hierro',
    'm24_balanza_dorada', 'm24_biblioteca_arbol_de_paginas', 'm24_pastel_catedral_de_siete_pisos',
    'm24_servicio_de_te_dragon_de_jade', 'm24_bento_jardin_zen', 'm24_helado_nebulosa_en_copa_de_cri',
    'm24_caja_de_macarons_gemas_del_tes', 'm24_ramen_luna_llena', 'm24_fuente_de_chocolate_cascada',
    'm24_gelatina_acuario', 'm24_croissant_media_luna_en_campan', 'm24_boveda_de_bombones_de_don_oro',
    'n25_bestiario_de_dragones', 'n25_taza_gargola', 'n25_sello_saltarin', 'n25_taza_latte_de_misha',
    'n25_servicio_de_te', 'n282_regadera_de_cobre', 'n282_manzano_en_maceta', 'n282_ciruelo_en_maceta',
    'n282_naranjo_en_maceta', 'n282_miel_de_azahar', 'n282_te_de_hierbas', 'n282_receta_de_nutro', 'n282_cacao',
    'n282_pocion_de_brillo', 'n282_pocion_de_la_buena_pesca', 'n282_pocion_de_la_fortuna',
    'n24_fuente_de_agua_fluorescente', 'n24_cetro_del_oraculo_de_la_aurora', 'n24_corona_de_filigrana_del_rey_de',
    'n24_broche_de_mariposa_de_opalo_mi', 'n24_cetro_de_cristal_de_los_deseos', 'n24_relicario_del_corazon_de_rubi',
    'n24_tiara_lunar_de_perlas_y_zafiro', 'n24_anillo_del_fenix_de_oro_rosa', 'n24_caliz_de_oro_con_gemas_del_rei',
    'n24_espejo_de_mano_de_cristal_y_fi', 'n24_amuleto_de_la_rosa_eterna_de_o', 'n246_relicario_de_semilla_de_luz',
    'n246_espejo_de_agua_del_gran_arbol', 'n246_amuleto_de_hoja_de_ambar', 'n246_fuente_de_los_deseos_tortuga_a',
    'n246_bonsai_de_cristal_estelar', 'n246_estanque_koi_nube', 'n246_arco_de_glicinas_encantado',
    'n246_espejo_del_eclipse', 'n246_cetro_de_la_llama_eterna', 'n246_huevo_del_ave_del_alba',
    'm24_maceta_con_cactus', 'm24_tocador_espejo_de_luna_llena', 'n25_marco_de_ofrenda', 'n25_tocador_de_la_catrina',
    'n25_arbol_de_la_vida', 'n25_cuadro_de_arena', 'n25_fuente_de_mosaico', 'n25_botella_de_arena',
    'n282_maceta_de_flores', 'n282_gnomo_de_piedra', 'n282_arco_de_rosas', 'n282_fuente_de_piedra',
    'n282_fuente_de_pajaritos'];
begin
  select array_agg(hallado[1] order by lugar) into hay
    from regexp_matches(lista, '''([^'']+)''', 'g') with ordinality as accesorio(hallado, lugar);
  if hay is null then
    raise exception 'mitopia_coleccion_pc no tiene la lista de accesorios que se esperaba';
  end if;
  if hay @> nuevos and array_length(hay, 1) = 755 then
    return;                                                   -- ya estaba aplicado
  end if;
  if hay && nuevos or array_length(hay, 1) <> 510 then
    raise exception 'se esperaban los 510 accesorios de la v28.2 y hay %', array_length(hay, 1);
  end if;
  execute replace(definicion, lista,
                  'accs text[] := array[' || (select string_agg(quote_literal(id), ',' order by lugar)
                                                from unnest(hay || nuevos) with ordinality as queda(id, lugar)) || ']');
end $$;

-- Igual que siempre: solo la usan otras funciones del servidor.
revoke all on function public.mitopia_coleccion_pc(uuid) from public, anon, authenticated;
