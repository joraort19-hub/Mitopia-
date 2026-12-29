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

  // Las piezas que venían del Cuarto, una por una: su nombre no siempre dice para qué sirven.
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
    ['pandereta|pandero', 'pandereta'], ['maracas', 'maracas'],
    ['arpa', 'arpa'], ['lira', 'lira'], ['la[uú]d', 'laud'], ['viol[ií]n', 'violin'], ['guitarr[oó]n', 'guitarron'],
    ['flauta', 'flauta'], ['ocarina', 'ocarina'], ['silbato', 'silbato'], ['caracola', 'caracola'], ['cuerno', 'cuerno'], ['trompeta', 'trompeta'],
    ['acorde[oó]n de burbujas|[oó]rgano de burbujas', 'burbujas'], ['acorde[oó]n', 'acordeon'], ['[oó]rgano', 'organo'],
    ['piano', 'piano'], ['xil[oó]fono', 'xilofono'], ['marimba', 'marimba'], ['kalimba', 'kalimba'],
    ['campanas de viento|carill[oó]n|campanilla', 'cascabeles'], ['campana', 'campana'], ['caja', 'cajita'],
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
  };
  const CAMINOS = { aire: 'por aire', agua: 'por agua', tierra: 'sobre ruedas o patines' };

  /** Los caminos por los que anda esa pieza: [] si no es un vehículo. */
  const caminosDe = (ficha) => (Object.hasOwn(VEHICULOS, ficha.id) ? VEHICULOS[ficha.id] : []);

  // ------------------------------------------------------------ los Amuletos

  // Lo que se lleva encima y cuida. Las demás joyas (copas, espejos, cuadros) son obras: se admiran, no cuidan.
  const SON_AMULETO = /^(?:amuleto|talism[aá]n|medall[oó]n|collar|colgante|broche|relicario|anillo|corona|tiara|diadema|peineta|aretes|herradura|atrapasue[nñ]os)(?![a-záéíóúñ])/i;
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
