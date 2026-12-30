// Mitopía · tesoros: para qué sirve cada pieza.
//
// La familia, la rareza y la tierra de una pieza alcanzan para la maleta o el duelo, pero no para saber que un farol da
// luz sin fuego o que en un velero se llega a una isla. Eso está aquí, en un solo lugar, y lo leen los usos que llegaron
// con la v28.3, cuando el Cuarto cerró:
//   · Se presta (prestamos.js): lo que cada pieza sabe hacer (SIRVE), para acertar qué necesita un tendero;
//   · la Orquesta (orquesta.js): con qué timbre suena cada instrumento y en qué silla luce;
//   · los Ayudantes de cuerda (ayudantes.js), la Flota (flota.js) y los Amuletos (amuletos.js): qué piezas lo son;
//   · los Utensilios de pociones: cuánto mejoran una poción (los usa el caldero de la Botica, pociones/alacena.js).
//
// Este archivo no pinta nada ni guarda nada: son datos y reglas. `ficha` es siempre la que da base.js (`base.pieza(id)`).
(function (tesoros) {
  'use strict';

  // Lo que se puede hacer con una pieza y cómo se dice a media frase («sirve para dar luz»).
  const SABERES = {
    abriga: 'abrigar', agua: 'jugar con agua', apoya: 'apoyarse', asiento: 'sentarse', aves: 'recibir aves', brilla: 'lucir',
    calor: 'dar calor', carga: 'cargar cosas', carta: 'mandar cartas', cielo: 'mirar el cielo', cocina: 'cocinar', cuenta: 'sacar cuentas',
    cuento: 'contar cuentos', dormir: 'descansar', fiesta: 'hacer una fiesta', forja: 'forjar', frio: 'refrescar', fuego: 'encender fuego',
    fuerte: 'que se oiga lejos', guarda: 'guardar cosas', hora: 'saber la hora', jardin: 'cuidar un jardín', juega: 'jugar',
    lee: 'leer', luz: 'dar luz', magia: 'hacer magia', mar: 'acordarse del mar', muele: 'moler', musica: 'hacer música',
    navega: 'navegar', pesa: 'pesar', pesado: 'que nada se mueva', planta: 'tener una planta cerca', postre: 'servir un postre',
    protege: 'proteger', realeza: 'sentirse de la realeza', recuerda: 'recordar', refleja: 'verse', riega: 'regar', rueda: 'rodar',
    rumbo: 'hallar el rumbo', sirve: 'servir la mesa', solo: 'moverse por su cuenta', sombra: 'dar sombra', suave: 'arrullar',
    viento: 'sentir el viento', vuela: 'volar', arte: 'pintar', corta: 'cortar', pesca: 'pescar', limpia: 'limpiar', disfraz: 'disfrazarse', lejos: 'ver de lejos',
    abre: 'abrir cerraduras', suerte: 'atraer la suerte',
  };

  // Las piezas que traen su familia escrita, una por una: su nombre no siempre dice para qué sirven.
  const SIRVE = {
    n24_farol_de_neon_gato_lunar: 'luz',
    n24_set_de_pociones_cristal_aurora: 'magia',
    n24_teleferico_de_cristal_flotante: 'vuela carga',
    n24_arbol_bonsai_de_neon_cosmico: 'planta luz',
    n24_buzon_postal_mensajero_de_luz: 'carta guarda luz',
    n24_reloj_de_pared_aurora_estelar: 'hora luz',
    n24_fuente_de_agua_fluorescente: 'agua luz',
    n24_proyector_de_constelaciones_os: 'cielo luz dormir',
    n24_acuario_de_medusas_de_luz: 'agua luz mar',
    n24_cetro_del_oraculo_de_la_aurora: 'magia realeza',
    n24_invernadero_de_cristal_miniatu: 'jardin planta abriga',
    n24_carretilla_floreada_del_huerto: 'jardin carga rueda planta',
    n24_regadera_de_hada_y_brotes: 'riega jardin agua',
    n24_colmena_de_abejas_de_porcelana: 'jardin postre',
    n24_nido_de_pajaro_en_caja_de_made: 'aves',
    n24_espantapajaros_de_paja_feliz: 'protege jardin',
    n24_mesa_de_trasplante_de_botanica: 'jardin planta',
    n24_farol_de_jardin_con_enredadera: 'luz jardin planta',
    n24_canasta_de_cosecha_de_bayas: 'carga postre',
    n24_veleta_de_viento_gallo_dorado: 'viento rumbo aves',
    n24_corona_de_filigrana_del_rey_de: 'brilla realeza',
    n24_broche_de_mariposa_de_opalo_mi: 'brilla',
    n24_cetro_de_cristal_de_los_deseos: 'magia realeza',
    n24_cofre_de_joyas_del_dragon_dora: 'guarda brilla',
    n24_relicario_del_corazon_de_rubi: 'brilla recuerda guarda',
    n24_tiara_lunar_de_perlas_y_zafiro: 'brilla realeza',
    n24_anillo_del_fenix_de_oro_rosa: 'brilla',
    n24_caliz_de_oro_con_gemas_del_rei: 'brilla sirve realeza',
    n24_espejo_de_mano_de_cristal_y_fi: 'refleja',
    n24_amuleto_de_la_rosa_eterna_de_o: 'magia brilla',
    n24_telescopio_de_bronce_y_constel: 'cielo',
    n24_esfera_armilar_del_gran_cosmos: 'cielo rumbo',
    n24_reloj_de_bolsillo_del_tiempo_a: 'hora',
    n24_astrolabio_de_la_orden_estelar: 'rumbo cielo',
    n24_globo_celeste_de_cristal_y_oro: 'cielo',
    n24_reloj_de_sol_de_laton_del_aman: 'hora jardin',
    n24_brujula_celestial_del_navegant: 'rumbo navega',
    n24_lampara_planetario_de_cristal: 'luz cielo',
    n24_oraculo_estelar_de_cartas_de_o: 'magia juega',
    n24_gran_reloj_del_zodiaco_y_la_et: 'hora cielo fuerte',
    n246_relicario_de_semilla_de_luz: 'luz planta guarda',
    n246_farol_de_luciernagas_ancestral: 'luz jardin',
    n246_compas_de_raices_del_bosque: 'rumbo',
    n246_reloj_de_arena_de_savia_dorada: 'hora',
    n246_baston_de_sabio_de_corteza_sag: 'magia apoya',
    n246_espejo_de_agua_del_gran_arbol: 'agua refleja',
    n246_amuleto_de_hoja_de_ambar: 'magia brilla',
    n246_libro_de_secretos_de_la_savia: 'lee magia',
    n246_campana_de_resonancia_natural: 'musica fuerte',
    n246_cofre_de_raices_del_gran_arbol: 'guarda',
    n246_tetera_de_porcelana_de_petalos: 'sirve calor cocina',
    n246_tostadora_mecanica_de_galletas: 'cocina calor',
    n246_balanza_de_especias_de_laton: 'pesa cocina',
    n246_sopera_de_calabaza_dorada: 'sirve calor',
    n246_molinillo_de_cafe_de_engranaje: 'cocina muele',
    n246_batidora_de_reposteria_de_fant: 'cocina',
    n246_frasco_de_conservas_de_estrell: 'guarda luz postre',
    n246_horno_de_piedra_de_pan_de_hada: 'cocina calor fuego',
    n246_juego_de_tazas_de_te_flotantes: 'sirve vuela',
    n246_carro_de_postres_de_cristal: 'postre rueda carga sirve',
    n246_arpa_de_hojas_y_cuerdas_de_sed: 'musica suave',
    n246_gramofono_de_caracola_marina: 'musica solo mar',
    n246_flauta_de_cana_de_cristal: 'musica',
    n246_tambor_de_setas_del_bosque: 'musica fuerte',
    n246_violin_de_madera_de_arce_encan: 'musica',
    n246_acordeon_de_fuelles_de_arcoiri: 'musica fiesta',
    n246_caja_de_musica_mecanica_de_bai: 'musica solo dormir suave',
    n246_campanas_de_viento_de_cristal_: 'musica viento suave',
    n246_pandereta_de_cascabeles_de_oro: 'musica fiesta fuerte',
    n246_organo_de_tubos_de_madera_anti: 'musica fuerte',
    n246_gabinete_arcade_neon_mitopia: 'juega luz',
    n246_holo_acuario_de_peces_de_luz: 'luz mar',
    n246_audifonos_orejitas_neon: 'musica',
    n246_patineta_flotante_cometa: 'vuela rueda juega',
    n246_camara_instantanea_estrellada: 'recuerda',
    n246_lampara_de_lava_cosmica: 'luz calor',
    n246_mayordomo_esfera_bip: 'solo sirve',
    n246_ventana_a_otros_mundos: 'magia cielo',
    n246_reloj_holo_de_pulsera: 'hora luz',
    n246_scooter_burbuja: 'rueda juega',
    n246_invernadero_huevo_de_cristal: 'jardin planta abriga',
    n246_fuente_de_los_deseos_tortuga_a: 'agua magia',
    n246_hamaca_hoja_de_platano: 'dormir asiento planta',
    n246_columpio_luna_creciente: 'juega asiento',
    n246_regadera_elefantito_de_cobre: 'riega jardin agua',
    n246_bonsai_de_cristal_estelar: 'brilla',
    n246_farolitos_diente_de_leon: 'luz viento',
    n246_estanque_koi_nube: 'agua vuela',
    n246_casita_para_pajaros_castillo: 'aves jardin',
    n246_arco_de_glicinas_encantado: 'planta sombra jardin',
    n246_altar_de_cempasuchil_y_velas: 'recuerda fuego luz fiesta',
    n246_arbol_de_navidad_de_cristal_co: 'fiesta luz',
    n246_linterna_dragon_de_ano_nuevo_l: 'luz fiesta',
    n246_caldero_de_calabaza_burbujeant: 'cocina magia calor fiesta',
    n246_globo_de_nieve_aldea_de_cabana: 'frio juega recuerda',
    n246_carta_grulla_de_san_valentin: 'carta vuela',
    n246_sombrilla_de_playa_concha: 'sombra mar',
    n246_carroza_de_petalos_de_primaver: 'rueda carga fiesta planta',
    n246_pastel_del_aniversario_de_mito: 'postre fiesta',
    n246_reloj_de_medianoche_de_ano_nue: 'hora fiesta fuerte',
    n246_espejo_del_eclipse: 'refleja cielo magia',
    n246_cetro_de_la_llama_eterna: 'fuego luz calor realeza',
    n246_esfera_de_aurora_cautiva: 'luz magia',
    n246_astrolabio_de_la_estrella_prim: 'rumbo cielo',
    n246_huevo_del_ave_del_alba: 'calor aves brilla',
    n246_velero_volador_de_nubes: 'vuela navega viento carga',
    n246_organo_de_burbujas: 'musica fiesta',
    n246_estatua_de_marmol_viva: 'solo protege',
    n246_biombo_de_laca_de_las_nueve_ti: 'sombra cuento',
    n246_planetario_de_bolsillo: 'cielo',
    m24_cofre_del_tesoro: 'guarda carga brilla',
    m24_carretilla_rustica: 'carga rueda jardin',
    m24_joyero_tallado: 'guarda brilla',
    m24_globo_aerostatico: 'vuela carga fuego viento',
    m24_caldero_magico: 'cocina magia calor',
    m24_yunque_de_hierro: 'forja pesado',
    m24_cojin_bordado: 'asiento dormir suave',
    m24_reloj_cucu: 'hora fuerte aves',
    m24_maceta_con_cactus: 'planta',
    m24_jaula_ornamental: 'guarda aves',
    m24_balanza_dorada: 'pesa',
    m24_buzon_de_cartas: 'carta guarda',
    m24_abaco_de_madera: 'cuenta juega',
    m24_timon_de_barco: 'navega rumbo rueda',
    m24_ancla_marina: 'navega pesado',
    m24_casa_de_campana: 'sombra dormir abriga',
    m24_trineo_de_madera: 'rueda carga frio',
    m24_pinata_de_estrella: 'fiesta juega postre',
    m24_reloj_de_sol: 'hora jardin',
    m24_bote_de_remos: 'navega carga',
    m24_baul_de_viaje: 'guarda carga',
    m24_sofa_nube_de_algodon_lunar: 'asiento dormir suave',
    m24_biblioteca_arbol_de_paginas: 'lee guarda planta',
    m24_lampara_medusa_de_cristal: 'luz',
    m24_cama_concha_de_perla: 'dormir asiento',
    m24_reloj_cucu_de_las_estaciones: 'hora fuerte aves',
    m24_chimenea_dragon_dormido: 'calor fuego luz',
    m24_tocador_espejo_de_luna_llena: 'refleja guarda',
    m24_tapete_constelacion_viva: 'cielo suave',
    m24_banera_petalo_de_loto: 'agua planta',
    m24_trono_gran_arbol_en_miniatura: 'asiento realeza planta',
    m24_automata_pajarito_de_cuerda_ca: 'solo musica aves juega',
    m24_carrusel_de_criaturas_en_caja_: 'solo musica juega',
    m24_robotito_jardinero_brote: 'solo jardin riega',
    m24_teatro_de_sombras_kamishibai: 'juega cuento luz',
    m24_trompo_galaxia: 'juega cielo',
    m24_dragoncito_de_engranes_chispa: 'solo juega fuego',
    m24_casa_de_munecas_torre_dona: 'juega',
    m24_peluche_nube_dormilona: 'juega dormir suave',
    m24_tren_de_juguete_expreso_isla: 'juega rueda carga solo',
    m24_gran_automata_mago_de_las_estr: 'solo magia cielo',
    m24_pastel_catedral_de_siete_pisos: 'postre fiesta',
    m24_servicio_de_te_dragon_de_jade: 'sirve calor',
    m24_bento_jardin_zen: 'postre jardin',
    m24_helado_nebulosa_en_copa_de_cri: 'postre frio cielo',
    m24_caja_de_macarons_gemas_del_tes: 'postre brilla',
    m24_ramen_luna_llena: 'calor sirve',
    m24_fuente_de_chocolate_cascada: 'postre fiesta sirve',
    m24_gelatina_acuario: 'postre agua',
    m24_croissant_media_luna_en_campan: 'postre',
    m24_boveda_de_bombones_de_don_oro: 'postre guarda',
    m24_arpa_arcoiris_de_cuerdas_de_lu: 'musica suave luz',
    m24_gramofono_flor_campanilla: 'musica solo',
    m24_piano_de_cola_teclas_de_nube: 'musica suave',
    m24_xilofono_escalera_de_hongos: 'musica juega',
    m24_caracola_que_guarda_el_mar: 'musica mar',
    m24_violin_de_hoja_de_arce: 'musica',
    m24_tambor_luna_de_la_sabana: 'musica fuerte',
    m24_campanas_de_viento_de_cristal_: 'musica viento suave',
    m24_tocadiscos_vinilo_galaxia: 'musica solo cielo',
    m24_flauta_de_bambu_luciernaga: 'musica luz',
    n25_bestiario_de_dragones: 'lee cuento',
    n25_dirigible_de_cuerda: 'juega vuela solo',
    n25_gargola_guardiana: 'protege',
    n25_lampara_vitral: 'luz',
    n25_taza_gargola: 'sirve calor',
    n25_joyero_castillo_de_azucar: 'guarda brilla',
    n25_puf_macaron: 'asiento suave',
    n25_sello_saltarin: 'carta solo',
    n25_taza_latte_de_misha: 'sirve calor',
    n25_caravana_mecanica: 'solo musica rueda juega',
    n25_cofre_del_mercader: 'guarda carga',
    n25_esfera_de_meteoritos: 'cielo',
    n25_lampara_cupula: 'luz cielo',
    n25_reloj_de_agua: 'hora agua',
    n25_armario_escudo: 'guarda protege',
    n25_lampara_torre: 'luz',
    n25_nido_de_dragoncito: 'dormir abriga suave',
    n25_candelabro_flotante: 'luz fuego vuela',
    n25_orbe_de_la_forja: 'magia brilla luz',
    n25_sillon_de_gargola: 'asiento',
    n25_lampara_casa_chueca: 'luz',
    n25_marco_de_ofrenda: 'recuerda',
    n25_farol_de_espiritus: 'luz recuerda',
    n25_tocador_de_la_catrina: 'refleja guarda',
    n25_trajinera_florida: 'navega carga fiesta planta',
    n25_arbol_de_la_vida: 'recuerda cuento',
    n25_gran_ofrenda: 'recuerda fuego luz fiesta',
    n25_farol_de_mosaico: 'luz',
    n25_camellito_de_caravana: 'juega carga',
    n25_cuadro_de_arena: 'cuento',
    n25_tapete_volador: 'vuela suave dormir',
    n25_servicio_de_te: 'sirve calor',
    n25_fuente_de_mosaico: 'agua',
    n25_botella_de_arena: 'magia',
    n25_perchero_ancla: 'guarda mar pesado',
    n25_repisa_jonica: 'guarda realeza pesado',
    n25_barco_en_botella: 'mar cuento recuerda',
    n25_ocarina_del_bosque: 'musica',
    n25_laud_del_trovador: 'musica cuento',
    n25_marimba_de_coral: 'musica fiesta mar',
    n25_kalimba_de_la_luna: 'musica suave',
    n25_trompeta_de_la_victoria: 'musica fuerte realeza',
    n25_acordeon_de_burbujas: 'musica fiesta',
    n25_pandereta_de_estrellas: 'musica fiesta fuerte',
    n25_lira_en_flor: 'musica suave planta',
    n25_xilofono_de_hielo: 'musica frio',
    n25_campana_del_alba: 'musica fuerte',
    n25_carillon_de_caracolas: 'musica viento mar suave',
    n25_tambor_de_nube: 'musica fuerte',
    n25_flauta_de_rocio: 'musica',
    n25_caja_de_la_estrella_fugaz: 'musica suave dormir solo',
    n25_violin_de_ambar: 'musica',
    n282_regadera_de_cobre: 'riega jardin agua',
    n282_maceta_de_flores: 'planta jardin',
    n282_cerca_del_huerto: 'protege jardin',
    n282_muneco_espantapajaros: 'protege jardin',
    n282_gnomo_de_piedra: 'jardin pesado suerte',
    n282_arco_de_rosas: 'planta sombra jardin',
    n282_camino_de_roca: 'rumbo jardin pesado',
    n282_banca_de_jardin: 'asiento dormir jardin',
    n282_columpio_de_flores: 'juega asiento planta',
    n282_farol_de_vela: 'luz fuego jardin',
    n282_fuente_de_piedra: 'agua jardin',
    n282_fuente_de_pajaritos: 'agua aves jardin',
    n282_lampara_zen: 'luz suave',
    n282_pajarera: 'aves jardin',
    n282_manzano_en_maceta: 'planta postre',
    n282_ciruelo_en_maceta: 'planta postre',
    n282_naranjo_en_maceta: 'planta postre',
    n282_miel_de_azahar: 'postre cocina',
    n282_te_de_hierbas: 'calor sirve suave',
    n282_receta_de_nutro: 'lee cocina',
    n282_viento_mensajero: 'lee cuento viento',
    n282_cacao: 'postre cocina',
    n282_pocion_de_brillo: 'magia brilla',
    n282_pocion_de_la_buena_pesca: 'magia pesca mar',
    n282_pocion_de_la_fortuna: 'magia suerte',
    n25_biombo_de_celosia: 'sombra arte',
    n25_dragon_nube_gigante: 'vuela viento suave',
    n25_castillo_flotante_draco: 'vuela realeza luz',
    n25_tocado_de_cempasuchil: 'planta fiesta brilla',
    n25_cojin_pan_de_muerto: 'asiento suave dormir',
    n25_papel_picado_calaveritas: 'fiesta viento',
    n25_aretes_de_calaverita: 'brilla fiesta postre',
    n25_veladora_de_la_luna: 'luz fuego recuerda',
    n25_rebozo_de_la_ofrenda: 'abriga carga suave',
    n25_linterna_valiente: 'luz fuego protege',
    n25_sombrerito_de_mariachi: 'fiesta sombra musica',
    n25_alebrije_mini_mitpet: 'arte juega suerte',
    n25_botiquin_de_la_botica: 'guarda magia',
    n25_mecedora_de_palma: 'asiento dormir cuento',
    n25_alfombra_de_petalos: 'rumbo planta fiesta',
    n25_gorro_de_merengue: 'cocina postre disfraz',
    n25_taza_de_chispitas: 'sirve postre',
    n25_paleta_remolino: 'postre fiesta',
    n25_lentes_de_dona: 'disfraz fiesta postre',
    n25_collar_de_ositos: 'brilla postre',
    n25_zapatos_de_gelatina: 'juega vuela',
    n25_tiara_de_crema: 'realeza postre brilla',
    n25_dispensador_de_chispitas: 'cocina postre guarda',
    n25_lampara_casa_barquillo: 'luz postre',
    n25_papalote_de_gomitas: 'vuela viento juega',
    n25_batidora_de_nubes: 'cocina frio postre',
    n25_autobus_de_galleta: 'rueda carga juega',
    n25_candelabro_de_paletas: 'luz fiesta postre',
    n25_capa_de_picnic: 'abriga guarda sirve',
    n25_cetro_de_algodon: 'magia realeza postre',
    n25_ropero_de_jengibre: 'guarda postre',
    n25_corona_de_gelatina: 'brilla realeza postre',
    n25_noria_de_cupcakes: 'juega rueda fiesta',
    n25_fabrica_de_dulces: 'cocina solo magia postre',
    n25_panoleta_marinera: 'abriga mar rumbo',
    n25_laurel_de_campeon: 'realeza planta brilla',
    n25_anfora_del_huerto: 'guarda cocina arte',
    n25_busto_de_marmol: 'arte pesado recuerda',
    n25_lira_de_las_musas: 'musica suave',
    n25_olivo_bonsai: 'planta jardin suave',
    n25_cuadriga_de_juguete: 'rueda juega',
    n25_telar_de_historias: 'cuento arte recuerda',
    n25_manto_de_olas: 'abriga mar viento',
    n25_pegaso_mecedor: 'juega suave vuela',
    n25_copa_de_la_fama: 'brilla realeza recuerda',
    n25_armadura_de_heroe: 'protege realeza pesado',
    n25_esfera_de_los_heroes: 'cielo rumbo luz',
    n25_coliseo_vivo: 'juega solo fiesta',
    n25_lentes_de_don_sabio: 'lee lejos',
    n25_estetoscopio_de_corazon: 'suave recuerda',
    n25_pecera_del_rio: 'agua pesca suave',
    n25_cubeta_de_conchas: 'carga mar juega',
    n25_diadema_de_confeti: 'fiesta disfraz',
    n25_bicicleta_de_pipo: 'rueda carta carga',
    n25_llavero_carrusel: 'abre recuerda juega',
    n25_movil_de_semillas: 'viento suave planta',
    n25_alfombra_mapa: 'rumbo suave recuerda',
    n25_martillo_de_barnaby: 'fuerte recuerda',
    n25_florero_regadera: 'riega planta jardin',
    n25_goggles_de_aria: 'agua lejos',
    n25_cochinito_de_don_oro: 'guarda cuenta suerte',
    n25_boina_de_pincelito: 'arte disfraz',
    n25_teatrino_de_pogu: 'cuento juega fiesta',
    n25_grimorio_de_pelusi: 'magia lee vuela',
    n25_cama_nido_de_celeste: 'dormir suave aves',
    n25_farol_del_guardian: 'luz protege recuerda',
    n25_hamaca_de_la_copa: 'dormir viento sombra',
    n25_puerta_de_las_raices: 'abre magia recuerda',
    n25_orejeras_de_copo: 'abriga suave',
    n25_tazon_alpino: 'calor sirve postre',
    n25_lanzabolas_de_nieve: 'juega frio',
    n25_patines_de_cristal: 'frio rueda brilla',
    n25_collar_de_cascabeles: 'musica fiesta frio',
    n25_lampara_raspado: 'luz frio postre',
    n25_pinata_reno_polar: 'fiesta juega postre',
    n25_gorro_de_aprendiz: 'abriga juega disfraz',
    n25_casita_de_adviento: 'guarda fiesta cuenta',
    n25_chal_de_aurora: 'abriga luz suave',
    n25_iglu_para_mitpets: 'dormir frio protege',
    n25_esfera_nevada: 'recuerda frio suave',
    n25_envolvedora_de_regalos: 'solo fiesta guarda',
    n25_chimenea_portatil: 'calor fuego suave',
    n25_varita_de_copo: 'magia frio brilla',
    n25_lampara_de_estalactita: 'luz frio',
    n25_casco_del_trineo: 'protege frio juega',
    n25_carillon_de_hielo: 'musica frio suave',
    n25_abrigo_de_lana: 'abriga suave',
    n25_ventana_de_escarcha: 'cielo frio lejos',
    n25_palacio_de_hielo: 'musica frio realeza solo',
    n25_gafas_de_soldar: 'forja protege',
    n25_lonchera_de_lata: 'guarda calor cocina',
    n25_broche_de_tuerca: 'brilla forja',
    n25_vela_de_cuarzo: 'luz fuego brilla',
    n25_taza_volcan: 'calor sirve postre',
    n25_palanca_de_vagoneta: 'rueda forja',
    n25_chistera_de_vapor: 'sombra calor realeza',
    n25_guirnalda_de_faroles: 'luz fiesta',
    n25_robotito_tetera: 'solo sirve calor',
    n25_cinturon_de_herramientas: 'carga forja',
    n25_maceta_mecanica: 'planta solo forja',
    n25_mini_caldera: 'calor fuego fuerte',
    n25_casco_minero: 'protege luz',
    n25_vagoneta_cama: 'dormir rueda suave',
    n25_barometro_de_lava: 'calor cielo',
    n25_brazo_mecanico: 'carga solo forja',
    n25_organillo_de_vapor: 'musica fuerte rueda',
    n25_ventilador_de_engranes: 'viento frio luz',
    n25_colgante_linterna: 'luz brilla protege',
    n25_botas_de_magma: 'calor protege',
    n25_geoda_gigante: 'brilla luz pesado',
    n25_maquina_de_suenos: 'magia dormir solo',
    n25_snorkel_de_burbujas: 'agua lejos juega',
    n25_cuenco_de_sopa: 'cocina sirve mar',
    n25_tocado_de_estrellas: 'brilla mar',
    n25_pulpito_portalapices: 'guarda arte',
    n25_collar_de_las_mareas: 'brilla mar recuerda',
    n25_caballito_de_mar: 'juega suave mar',
    n25_farolillo_pez_linterna: 'luz mar',
    n25_tiara_de_coral: 'brilla realeza mar',
    n25_aletas_de_sirenito: 'agua juega',
    n25_casita_de_concha: 'luz mar suave',
    n25_sillon_anemona: 'asiento suave mar',
    n25_lampara_pez_globo: 'luz mar',
    n25_libro_de_escamas: 'lee cuento mar',
    n25_vitrina_de_caracoles: 'brilla mar recuerda',
    n25_tortuga_cofre: 'guarda mar pesado',
    n25_manto_mantarraya: 'abriga agua vuela',
    n25_columna_sumergida: 'pesado mar recuerda',
    n25_orca_de_peluche: 'suave dormir mar',
    n25_candelabro_de_coral: 'luz mar realeza',
    n25_trono_almeja: 'asiento realeza mar',
    n25_ballena_de_burbujas: 'vuela mar suave',
    n25_palacio_de_coralina: 'mar realeza luz',
    n301_pelota_de_colores: 'juega suave rueda',
    n301_cuerda_de_saltar: 'juega',
    n301_sonaja_de_semillas: 'musica fiesta juega',
    n301_las_raices_que_sostienen: 'lee cuento planta',
    n301_el_faro_que_no_dormia: 'lee cuento luz mar',
    n301_adonde_va_el_riachuelo: 'lee cuento agua rumbo',
    n301_nombres_para_las_estrellas: 'lee cuento cielo',
    n301_unguento_de_miel: 'suave guarda',
    n301_cataplasma_de_hojas: 'calor suave',
    n301_vainilla: 'postre cocina',
    n301_chile_seco: 'cocina calor',
    n301_barquito_de_vela: 'navega viento mar juega',
    n301_globos_de_colores: 'vuela viento asiento',
    n301_patineta_voladora: 'vuela viento juega',
    n301_cana_fina: 'pesca',
    n301_farolito_de_fiesta: 'luz fiesta',
    n301_estrella_de_pinata: 'fiesta juega postre',
    n301_flor_de_papel: 'fiesta brilla arte',
    n301_copo_de_fiesta: 'brilla fiesta frio',
  };

  // Las demás piezas del catálogo se reconocen por cómo empieza su nombre. El orden importa: gana la primera que encaja.
  const SIRVE_LO_QUE_EMPIEZA_CON = [
    ['reloj', 'hora'],
    ['alas|hoja planeadora|cometa', 'vuela viento'],
    ['jetpack|h[eé]lice', 'vuela'],
    ['mochila|cesta', 'guarda carga'],
    ['cofre|ba[uú]l|monedero|regalo|aljaba|carcaj|funda', 'guarda'],
    ['porta-pergaminos', 'guarda carta'],
    ['cantimplora|cantarito', 'agua guarda'],
    ['candelabro', 'luz fuego'],
    ['farol|linterna|l[aá]mpara|halo|cristal', 'luz'],
    ['faro', 'luz rumbo mar'],
    ['orbe|esfera|bola de cristal', 'luz magia'],
    ['br[uú]jula', 'rumbo'],
    ['astrolabio', 'rumbo cielo'],
    ['mapa', 'rumbo lee'],
    ['catalejo|binoculares', 'lejos cielo'],
    ['pergamino', 'lee cuento'],
    ['lupa|gafas|lentes|anteojos|mon[oó]culo', 'lee lejos'],
    ['llave', 'abre'],
    ['caja de m[uú]sica', 'musica solo dormir suave'],
    ['arpa|la[uú]d|flauta', 'musica suave'],
    ['caracola', 'musica mar'],
    ['cuerno|tambor|silbato', 'musica fuerte'],
    ['campanilla', 'musica'],
    ['maracas|pandero|guitarr[oó]n', 'musica fiesta'],
    ['escudo|yelmo|casco|guantelete', 'protege'],
    ['estandarte|bander[ií]n', 'realeza viento'],
    ['espada|daga|hoz|navaja|tijeras', 'corta'],
    ['arco|fragmento', 'protege'],
    ['peluche', 'juega dormir suave'],
    ['globos', 'fiesta vuela'],
    ['bola de nieve', 'juega frio recuerda'],
    ['trompo|rehilete|canicas|bal[oó]n|ovillo|dados|pipa de burbujas', 'juega'],
    ['m[aá]scaras?|antifaz|cuernitos', 'disfraz fiesta'],
    ['capa|bufanda|guantes|bata|botas', 'abriga'],
    ['paraguas', 'sombra agua'],
    ['sombrero|turbante|velo', 'sombra'],
    ['abanico', 'viento frio'],
    ['caparaz[oó]n', 'protege'],
    ['concha', 'mar'],
    ['regadera', 'riega jardin agua'],
    ['pala', 'jardin'],
    ['red', 'carga jardin'],
    ['ca[nñ]a', 'pesca'],
    ['mortero', 'muele cocina'],
    ['escoba', 'limpia'],
    ['paleta|bote de pintura', 'arte'],
    ['alfiletero', 'guarda'],
    ['tintero|pluma y sello|sello', 'carta'],
    ['libro', 'lee magia'],
    ['varita|poci[oó]n|elixir|frasco', 'magia'],
    ['tetera', 'sirve calor cocina'],
    ['cuchar[oó]n', 'cocina sirve'],
    ['martillo|tenazas', 'forja'],
    ['amuleto|talism[aá]n|herradura', 'suerte magia'],
    ['atrapasue[nñ]os', 'dormir magia'],
    ['corona|diadema', 'brilla realeza'],
    ['cetro', 'magia realeza'],
    ['relicario', 'recuerda guarda'],
    ['espejo', 'refleja'],
    ['c[aá]liz|copa', 'sirve brilla'],
    ['candado', 'guarda protege'],
    ['rosa', 'planta brilla'],
    ['trofeo', 'fiesta brilla'],
    ['pluma del f[eé]nix', 'fuego luz'],
    ['saquito|cr[aá]neo|cubo', 'magia'],
    ['', 'brilla'],
  ].map(([empieza, saberes]) => [empieza ? new RegExp(`^(?:${empieza})(?![a-záéíóúñ])`, 'i') : /^/, saberes]);

  /** Todo lo que esa pieza sabe hacer: una lista de claves de SABERES. */
  function sirvePara(ficha) {
    const saberes = Object.hasOwn(SIRVE, ficha.id) ? SIRVE[ficha.id] : SIRVE_LO_QUE_EMPIEZA_CON.find(([reconoce]) => reconoce.test(ficha.nombre))[1];
    return saberes.split(' ');
  }

  // ------------------------------------------------------------ la Orquesta

  // Con qué timbre suena cada instrumento, por cómo empieza su nombre (los timbres son los de herramientas/paisaje-sonoro,
  // orquesta.js; una prueba cuida que todos existan). El orden importa: el tambor de setas no suena como los demás.
  const TIMBRES = [
    ['tambor de setas', 'setas'], ['tambor de nube', 'nube'], ['tambor', 'tambor'],
    ['pandereta|pandero', 'pandereta'], ['maracas|sonaja', 'maracas'],
    ['arpa', 'arpa'], ['lira', 'lira'], ['la[uú]d', 'laud'], ['viol[ií]n', 'violin'], ['guitarr[oó]n', 'guitarron'],
    ['flauta', 'flauta'], ['ocarina', 'ocarina'], ['silbato', 'silbato'], ['caracola', 'caracola'], ['cuerno', 'cuerno'], ['trompeta', 'trompeta'],
    ['acorde[oó]n de burbujas|[oó]rgano de burbujas', 'burbujas'], ['acorde[oó]n', 'acordeon'], ['[oó]rgano|organillo', 'organo'],
    ['piano', 'piano'], ['xil[oó]fono', 'xilofono'], ['marimba', 'marimba'], ['kalimba', 'kalimba'],
    ['campanas de viento|carill[oó]n|campanilla|collar de cascabeles', 'cascabeles'], ['campana', 'campana'], ['caja|palacio', 'cajita'],
    ['gram[oó]fono|tocadiscos|aud[ií]fonos', 'fonografo'],
  ].map(([empieza, timbre]) => [new RegExp(`^(?:${empieza})(?![a-záéíóúñ])`, 'i'), timbre]);

  /** El timbre con el que suena esa pieza, o '' si no es un instrumento. */
  function timbreDe(ficha) {
    if (ficha.familia !== 'instrumentos') return '';
    const hallado = TIMBRES.find(([reconoce]) => reconoce.test(ficha.nombre));
    return hallado ? hallado[1] : '';
  }

  // Las cinco sillas, en el orden en que el tema las lee, y los timbres que mejor lucen en cada una. En la del ritmo solo
  // se sienta lo que se golpea o se sacude; en las otras cuatro, cualquiera que dé notas.
  const SILLAS = [
    { clave: 'melodia', nombre: 'Melodía', hace: 'canta la tonada', lucen: ['flauta', 'violin', 'ocarina', 'trompeta', 'acordeon', 'silbato', 'fonografo', 'cajita'] },
    { clave: 'acompana', nombre: 'Acordes', hace: 'arropa la tonada', lucen: ['arpa', 'lira', 'laud', 'piano', 'kalimba', 'acordeon', 'guitarron'] },
    { clave: 'bajo', nombre: 'Bajo', hace: 'sostiene a los demás', lucen: ['guitarron', 'cuerno', 'organo', 'caracola', 'marimba', 'piano', 'laud'] },
    { clave: 'ritmo', nombre: 'Ritmo', hace: 'lleva el paso', lucen: ['tambor', 'nube', 'setas', 'pandereta', 'maracas'] },
    { clave: 'adornos', nombre: 'Adornos', hace: 'contesta con brillos', lucen: ['campana', 'cascabeles', 'cajita', 'xilofono', 'burbujas', 'kalimba', 'marimba', 'silbato'] },
  ];
  const DE_RITMO = SILLAS.find((silla) => silla.clave === 'ritmo').lucen;

  /** ¿Ese timbre puede sentarse en esa silla? */
  const cabe = (silla, timbre) => Boolean(timbre) && (silla === 'ritmo') === DE_RITMO.includes(timbre);
  /** ¿Ese timbre luce en esa silla? */
  const luce = (silla, timbre) => SILLAS.find((una) => una.clave === silla).lucen.includes(timbre);

  // ------------------------------------------------------------ los Ayudantes de cuerda

  // Las piezas que se mueven por su cuenta y pueden trabajar, con lo que se les oye decir al terminar.
  const AYUDANTES = {
    m24_automata_pajarito_de_cuerda_ca: '¡Pío, pío! Todo en orden por aquí.',
    m24_carrusel_de_criaturas_en_caja_: 'Di cuarenta vueltas y en cada una hice algo útil.',
    m24_robotito_jardinero_brote: 'Bip. Brotes contentos. Bip.',
    m24_dragoncito_de_engranes_chispa: 'Solo eché chispas dos veces. Lo prometo.',
    m24_tren_de_juguete_expreso_isla: '¡Chu, chu! Llegué puntual a cada estación.',
    m24_gran_automata_mago_de_las_estr: 'Usé magia solo en lo más pesado.',
    n246_mayordomo_esfera_bip: 'Todo servido y todo en su lugar.',
    n246_estatua_de_marmol_viva: 'Lo hice despacio, como se hace el mármol.',
    n25_dirigible_de_cuerda: 'Desde arriba se ve mejor lo que falta.',
    n25_sello_saltarin: '¡Hecho, hecho y sellado!',
    n25_caravana_mecanica: 'Trabajamos en fila y con música.',
    n25_robotito_tetera: 'Todo listo. ¿Más té?',
    n25_envolvedora_de_regalos: 'Terminé, y a todo le puse moño.',
    n25_brazo_mecanico: 'Hecho. ¡Chócala!',
  };
  const HORAS_DE_CUERDA = [12, 16, 20, 24];      // de la pieza más sencilla a la más rara

  const esAyudante = (ficha) => Object.hasOwn(AYUDANTES, ficha.id);
  /** Cuántas horas trabaja con una vuelta de cuerda: más mientras más rara es la pieza. */
  const cuerdaDe = (ficha) => HORAS_DE_CUERDA[Math.min(HORAS_DE_CUERDA.length - 1, Math.floor((ficha.nivel - 1) / 3))];

  // ------------------------------------------------------------ la Flota

  // Los vehículos y por dónde andan. El velero vuela y navega: va a los dos.
  const VEHICULOS = {
    m24_globo_aerostatico: ['aire'],
    n24_teleferico_de_cristal_flotante: ['aire'],
    n25_tapete_volador: ['aire'],
    n246_velero_volador_de_nubes: ['aire', 'agua'],
    m24_bote_de_remos: ['agua'],
    n25_trajinera_florida: ['agua'],
    m24_trineo_de_madera: ['tierra'],
    n246_patineta_flotante_cometa: ['tierra'],
    n246_scooter_burbuja: ['tierra'],
    n246_carroza_de_petalos_de_primaver: ['tierra'],
    n25_dragon_nube_gigante: ['aire'],
    n25_ballena_de_burbujas: ['aire', 'agua'],
    n25_aletas_de_sirenito: ['agua'],
    n25_bicicleta_de_pipo: ['tierra'],
    n25_autobus_de_galleta: ['tierra'],
    n25_patines_de_cristal: ['tierra'],
    n301_barquito_de_vela: ['agua'],
    n301_globos_de_colores: ['aire'],
    n301_patineta_voladora: ['aire', 'tierra'],
  };
  const CAMINOS = { aire: 'por aire', agua: 'por agua', tierra: 'sobre ruedas o patines' };

  /** Los caminos por los que anda esa pieza: [] si no es un vehículo. */
  const caminosDe = (ficha) => (Object.hasOwn(VEHICULOS, ficha.id) ? VEHICULOS[ficha.id] : []);

  // ------------------------------------------------------------ los Amuletos

  // Lo que se lleva encima y cuida. Las demás joyas (copas, espejos, cuadros) son obras: se admiran, no cuidan.
  const SON_AMULETO = /^(?:amuleto|talism[aá]n|medall[oó]n|collar|colgante|broche|relicario|anillo|corona|tiara|diadema|tocado|laurel|peineta|aretes|herradura|atrapasue[nñ]os)(?![a-záéíóúñ])/i;
  const CUIDAN_LAS_DOS = 9;                      // desde Legendario, cuida la energía y la felicidad a la vez

  const esAmuleto = (ficha) => ficha.familia === 'joyas' && SON_AMULETO.test(ficha.nombre);
  /** Las necesidades que ese amuleto cuida si su dueño elige `cual` ('e' energía, 'f' felicidad). */
  const loQueCuida = (ficha, cual) => (ficha.nivel >= CUIDAN_LAS_DOS ? ['e', 'f'] : [cual === 'f' ? 'f' : 'e']);

  // ------------------------------------------------------------ las piezas del Jardín

  // Las que tienen su lugar en la escena del Jardín y lo que hacen ahí, con las palabras de su página
  // (herramientas/portal/src/datos/jardin.json; una prueba cuida que digan lo mismo).
  const DEL_JARDIN = {
    n282_pajarera: 'El pajarito te trae algo de comer una vez al día.',
    n282_cerca_del_huerto: 'Le hace lugar a una maceta más.',
    n282_arco_de_rosas: 'Detrás cabe una maceta más.',
    n282_fuente_de_piedra: 'Regar rinde el doble.',
    n282_columpio_de_flores: 'Tu Mitpet se columpia una vez al día: 20 puntos más de felicidad.',
    n282_manzano_en_maceta: 'Da tres manzanas cada cuatro días.',
    n282_fuente_de_pajaritos: 'La primera semilla del día sale gratis.',
    n282_camino_de_roca: 'Siembras o cosechas todas tus macetas de una vez.',
    n282_farol_de_vela: 'Tus plantas tardan 6 horas menos.',
    n282_banca_de_jardin: 'Tu Mitpet descansa una vez al día: 20 puntos más de energía.',
    n282_ciruelo_en_maceta: 'Da tres ponches de frutas cada cuatro días.',
    n282_maceta_de_flores: 'Suma una maceta más.',
    n282_lampara_zen: 'Tus plantas tardan 6 horas menos.',
    n282_naranjo_en_maceta: 'Da tres néctares de flores cada cuatro días.',
    n282_gnomo_de_piedra: 'La semilla te cuesta 2,000 MP en vez de 2,500 MP.',
    n282_muneco_espantapajaros: 'Cada planta da una comida más.',
    n282_regadera_de_cobre: 'Riega una vez al día: tus plantas adelantan 6 horas.',
  };
  const loQueHaceEnElJardin = (ficha) => (Object.hasOwn(DEL_JARDIN, ficha.id) ? DEL_JARDIN[ficha.id] : '');

  // ------------------------------------------------------------ los Utensilios de pociones

  // Lo que cada utensilio le hace a una poción, según su clase. Va uno de cada clase; de dos iguales trabaja el más raro.
  //   caldero  da dosis de más: una, o dos si es Mega raro o más;
  //   medida   hace durar más el efecto: 20 o 35 por ciento (balanzas y molinillos, que miden y muelen el fruto);
  //   vidrio   guarda el tesoro prestado: a la primera, no descansa después de usarse.
  const UTENSILIOS = {
    m24_caldero_magico: 'caldero',
    n246_caldero_de_calabaza_burbujeant: 'caldero',
    m24_balanza_dorada: 'medida',
    n246_balanza_de_especias_de_laton: 'medida',
    n246_molinillo_de_cafe_de_engranaje: 'medida',
    n24_set_de_pociones_cristal_aurora: 'vidrio',
    n246_frasco_de_conservas_de_estrell: 'vidrio',
    n25_botiquin_de_la_botica: 'vidrio',
  };
  const DESDE_MEGA_RARO = 6;

  const utensilioDe = (ficha) => (Object.hasOwn(UTENSILIOS, ficha.id) ? UTENSILIOS[ficha.id] : '');
  const loQueMejora = {
    caldero: (fino) => `Es un caldero: cada poción que hagas en él da ${fino ? 'dos dosis' : 'una dosis'} más.`,
    medida: (fino) => `Sirve para medir bien: el efecto de una poción dura un ${fino ? 35 : 20} % más.`,
    vidrio: () => 'Guarda el tesoro que le prestas al caldero: ese día no necesita descansar.',
  };

  /** Una poción ({ dosis, dura: milisegundos, descansa: ¿descansa el tesoro prestado? }) hecha con esos utensilios. */
  function mejoraLaPocion(pocion, fichas) {
    const mejores = new Map();
    for (const ficha of fichas) {
      const clase = utensilioDe(ficha), anterior = mejores.get(clase);
      if (clase && (!anterior || ficha.nivel > anterior.nivel)) mejores.set(clase, ficha);
    }
    const fino = (clase) => mejores.has(clase) && mejores.get(clase).nivel >= DESDE_MEGA_RARO;
    return {
      ...pocion,
      dosis: pocion.dosis + (mejores.has('caldero') ? 1 : 0) + (fino('caldero') ? 1 : 0),
      dura: Math.round(pocion.dura * (100 + (fino('medida') ? 35 : mejores.has('medida') ? 20 : 0)) / 100),
      descansa: pocion.descansa && !mejores.has('vidrio'),
    };
  }

  // ------------------------------------------------------------ lo que el Códice cuenta de cada pieza

  const enSerie = (partes) => (partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`);

  /** Los usos de una pieza, para su ficha del Códice: [{ ic, titulo, texto, enlace, ir }]. */
  function usosDe(ficha) {
    const usos = [], timbre = timbreDe(ficha), caminos = caminosDe(ficha);
    if (timbre) {
      const lucen = SILLAS.filter((silla) => cabe(silla.clave, timbre) && silla.lucen.includes(timbre)).map((silla) => silla.nombre.toLowerCase());
      usos.push({ ic: 'campana', titulo: 'En la Orquesta', texto: `Tiene su propio sonido. Luce en la silla de ${enSerie(lucen)}.`, enlace: 'orquesta.html', ir: 'Ir a la Orquesta' });
    }
    if (esAyudante(ficha)) usos.push({ ic: 'engrane', titulo: 'Ayudante de cuerda', texto: `Con una vuelta de cuerda trabaja ${cuerdaDe(ficha)} horas: riega tu jardín o le da de comer a tus Mitpets.`, enlace: 'jardin.html#ayudantes', ir: 'Darle cuerda' });
    if (caminos.length) usos.push({ ic: 'mapa', titulo: 'En la Flota', texto: `Lleva a tu Mitpet ${enSerie(caminos.map((camino) => CAMINOS[camino]))} a lugares a los que no se llega a pie.`, enlace: 'flota.html', ir: 'Ir a la Flota' });
    if (esAmuleto(ficha)) usos.push({ ic: 'corazon', titulo: 'Amuleto de la semana', texto: `Durante siete días, tu Mitpet no pierde ${ficha.nivel >= CUIDAN_LAS_DOS ? 'energía ni felicidad' : 'energía o felicidad, lo que elijas'}.`, enlace: 'criatura.html#amuleto', ir: 'Ponerlo a cuidar' });
    if (loQueHaceEnElJardin(ficha)) usos.push({ ic: 'hoja', titulo: 'En tu jardín', texto: loQueHaceEnElJardin(ficha), enlace: 'jardin.html', ir: 'Ir al jardín' });
    if (utensilioDe(ficha)) usos.push({ ic: 'gota', titulo: 'Utensilio de pociones', texto: loQueMejora[utensilioDe(ficha)](ficha.nivel >= DESDE_MEGA_RARO), enlace: 'pociones.html', ir: 'Ir al caldero' });
    usos.push({ ic: 'regalo', titulo: 'Se presta', texto: `Un tendero te la puede pedir. Sirve para ${enSerie(sirvePara(ficha).map((saber) => SABERES[saber]))}.`, enlace: 'prestamos.html', ir: 'Ver quién necesita algo' });
    return usos;
  }

  const reglas = {
    SABERES, SIRVE, sirvePara, TIMBRES, timbreDe, SILLAS, cabe, luce, AYUDANTES, HORAS_DE_CUERDA, esAyudante, cuerdaDe,
    VEHICULOS, CAMINOS, caminosDe, esAmuleto, loQueCuida, DEL_JARDIN, loQueHaceEnElJardin, UTENSILIOS, utensilioDe, mejoraLaPocion, usosDe,
  };
  tesoros.papeles = () => reglas;
  tesoros.papeles.reglas = reglas;
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
