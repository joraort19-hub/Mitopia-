// Mitopía · la Copa del Gran Árbol: quienes compiten.
//
// Quiénes son, de dónde vienen y lo que dicen está en diez.js. Aquí va lo que comparten todas las páginas de la Copa y
// el Duelo de tesoros: su mazo para cada peso, su jugada con firma y su retrato.
//
// Un mazo no se escribe a mano: se reparte su peso entre las seis cartas según la `forma` de cada quien. Lo que pesa está
// en `pesa` (diez.js), por tope y por ronda de la llave: en la Copa los rivales llegan cada vez más preparados. Unas
// firmas valen más que otras, y esas cifras las emparejan: salieron de jugar miles de duelos (ver «Cómo se midió la
// dificultad» en el LEEME de herramientas/copa).
//
// Usa de `portal`: datos, escapa. De `publicado`: diez, cartas y firmas.
(function (tesoros) {
  'use strict';

  const NIVEL_MAS_ALTO = 11;
  // Cómo reparte cada quien su fuerza: lo que le toca a cada carta, comparado con el promedio.
  const FORMAS = {
    pareja: [0.7, 0.85, 1, 1, 1.15, 1.3],
    suave: [0.85, 0.9, 1, 1, 1.05, 1.2],
    picuda: [0.45, 0.6, 0.9, 1.15, 1.35, 1.55],
  };
  const RONDAS = ['cuartos', 'semifinal', 'final'];
  // Los objetos que llegaron con la Copa ya empezada (v29.4, v29.9, v30.1, v30.3 y v30.4) no entran a estos mazos: cambiarían duelos que ya se contaron.
  const LLEGARON_DESPUES = new Set([
    'o25_carcaj_de_laurel o25_casco_de_penacho o25_mascaras_de_teatro n25_perchero_ancla n25_repisa_jonica n25_barco_en_botella',
    'n25_biombo_de_celosia n25_dragon_nube_gigante n25_castillo_flotante_draco n25_tocado_de_cempasuchil n25_cojin_pan_de_muerto',
    'n25_papel_picado_calaveritas n25_aretes_de_calaverita n25_veladora_de_la_luna n25_rebozo_de_la_ofrenda n25_linterna_valiente',
    'n25_sombrerito_de_mariachi n25_alebrije_mini_mitpet n25_botiquin_de_la_botica n25_mecedora_de_palma n25_alfombra_de_petalos',
    'n25_gorro_de_merengue n25_taza_de_chispitas n25_paleta_remolino n25_lentes_de_dona n25_collar_de_ositos n25_zapatos_de_gelatina',
    'n25_tiara_de_crema n25_dispensador_de_chispitas n25_lampara_casa_barquillo n25_papalote_de_gomitas n25_batidora_de_nubes',
    'n25_autobus_de_galleta n25_candelabro_de_paletas n25_capa_de_picnic n25_cetro_de_algodon n25_ropero_de_jengibre',
    'n25_corona_de_gelatina n25_noria_de_cupcakes n25_fabrica_de_dulces n25_panoleta_marinera n25_laurel_de_campeon',
    'n25_anfora_del_huerto n25_busto_de_marmol n25_lira_de_las_musas n25_olivo_bonsai n25_cuadriga_de_juguete n25_telar_de_historias',
    'n25_manto_de_olas n25_pegaso_mecedor n25_copa_de_la_fama n25_armadura_de_heroe n25_esfera_de_los_heroes n25_coliseo_vivo',
    'n25_lentes_de_don_sabio n25_estetoscopio_de_corazon n25_pecera_del_rio n25_cubeta_de_conchas n25_diadema_de_confeti',
    'n25_bicicleta_de_pipo n25_llavero_carrusel n25_movil_de_semillas n25_alfombra_mapa n25_martillo_de_barnaby n25_florero_regadera',
    'n25_goggles_de_aria n25_cochinito_de_don_oro n25_boina_de_pincelito n25_teatrino_de_pogu n25_grimorio_de_pelusi',
    'n25_cama_nido_de_celeste n25_farol_del_guardian n25_hamaca_de_la_copa n25_puerta_de_las_raices n25_orejeras_de_copo',
    'n25_tazon_alpino n25_lanzabolas_de_nieve n25_patines_de_cristal n25_collar_de_cascabeles n25_lampara_raspado n25_pinata_reno_polar',
    'n25_gorro_de_aprendiz n25_casita_de_adviento n25_chal_de_aurora n25_iglu_para_mitpets n25_esfera_nevada n25_envolvedora_de_regalos',
    'n25_chimenea_portatil n25_varita_de_copo n25_lampara_de_estalactita n25_casco_del_trineo n25_carillon_de_hielo n25_abrigo_de_lana',
    'n25_ventana_de_escarcha n25_palacio_de_hielo n25_gafas_de_soldar n25_lonchera_de_lata n25_broche_de_tuerca n25_vela_de_cuarzo',
    'n25_taza_volcan n25_palanca_de_vagoneta n25_chistera_de_vapor n25_guirnalda_de_faroles n25_robotito_tetera',
    'n25_cinturon_de_herramientas n25_maceta_mecanica n25_mini_caldera n25_casco_minero n25_vagoneta_cama n25_barometro_de_lava',
    'n25_brazo_mecanico n25_organillo_de_vapor n25_ventilador_de_engranes n25_colgante_linterna n25_botas_de_magma n25_geoda_gigante',
    'n25_maquina_de_suenos n25_snorkel_de_burbujas n25_cuenco_de_sopa n25_tocado_de_estrellas n25_pulpito_portalapices',
    'n25_collar_de_las_mareas n25_caballito_de_mar n25_farolillo_pez_linterna n25_tiara_de_coral n25_aletas_de_sirenito',
    'n25_casita_de_concha n25_sillon_anemona n25_lampara_pez_globo n25_libro_de_escamas n25_vitrina_de_caracoles n25_tortuga_cofre',
    'n25_manto_mantarraya n25_columna_sumergida n25_orca_de_peluche n25_candelabro_de_coral n25_trono_almeja n25_ballena_de_burbujas',
    'n25_palacio_de_coralina n301_pelota_de_colores n301_cuerda_de_saltar n301_sonaja_de_semillas n301_las_raices_que_sostienen',
    'n301_el_faro_que_no_dormia n301_adonde_va_el_riachuelo n301_nombres_para_las_estrellas n301_unguento_de_miel',
    'n301_cataplasma_de_hojas n301_vainilla n301_chile_seco n301_barquito_de_vela n301_globos_de_colores n301_patineta_voladora',
    'n301_cana_fina n301_farolito_de_fiesta n301_estrella_de_pinata n301_flor_de_papel n301_copo_de_fiesta',
    'n303_mortero_de_la_botica n303_olla_de_miel_silvestre n303_figuras_del_cielo n303_el_puente_del_sauce',
    'n303_el_barco_y_la_luz n303_el_arbol_de_las_hojas_de_oro n303_escarapela_de_cempasuchil n303_farol_de_la_fortuna',
    'n303_globos_de_la_gran_fiesta n303_camioneta_de_los_postres n303_casita_de_jengibre n303_taza_de_chocolate',
    'n303_papalote_de_la_estrella n303_maceta_de_cempasuchiles n303_brote_de_brasas n303_pastel_de_la_gran_merienda',
    'n303_estrella_de_la_primera_vez n303_arbol_de_los_deseos n303_cerezo_de_las_ventanitas n303_quiosco_de_la_plaza',
    'n303_ofrenda_de_la_luz n303_calabaza_hechicera n303_luna_de_los_faroles n303_tambor_de_carnaval n303_estandarte_del_bosque',
    'n303_estandarte_del_sol n303_estandarte_de_la_noche n303_papel_para_felicitar n303_osito_remendado n303_bisonte_de_las_nubes',
    'n303_casita_de_tela n303_puesto_de_costura n303_corazon_alfiletero n303_bastidor_del_gran_arbol',
    'n304_trineo_del_farolito n304_caracola_de_la_perla n304_llave_de_raiz_de_oro n304_alas_de_vitral n304_amuleto_del_ojo_solar',
    'n304_cempasuchil_de_barro n304_veladora_de_platito n304_escalinata_de_petalos n304_cuatro_estrellas_fugaces',
    'n304_copo_de_los_cascabeles n304_alas_del_taller_de_vapor n304_estadio_en_miniatura',
    'n340_estampilla_de_la_estrella n340_mesa_de_raiz_viva n340_gramofono_de_campana_dorada',
    'n340_frasco_del_astrolabio',
  ].join(' ').split(' '));

  /** Los niveles de seis cartas que suman `total`, repartidos según esa forma. */
  function reparte(total, forma) {
    const partes = FORMAS[forma], enCadaUna = total / partes.length;
    const niveles = partes.map((parte) => Math.min(NIVEL_MAS_ALTO, Math.max(1, Math.round(enCadaUna * parte))));
    let falta = total - niveles.reduce((suma, nivel) => suma + nivel, 0);
    // Lo que el redondeo dejó de más o de menos se corrige de una en una, empezando por las cartas de en medio.
    for (let vuelta = 0; falta && vuelta < total * partes.length; vuelta++) {
      const lugar = [3, 2, 4, 1, 5, 0][vuelta % partes.length], paso = Math.sign(falta), nuevo = niveles[lugar] + paso;
      if (nuevo < 1 || nuevo > NIVEL_MAS_ALTO) continue;
      niveles[lugar] = nuevo;
      falta -= paso;
    }
    return niveles.sort((uno, otro) => uno - otro);
  }

  /** Lo que pesa el mazo de alguien con ese tope, en esa ronda de la llave; con «vivo», el de los duelos entre ellos. */
  const pesoDeSuMazo = ({ pesa }, tope, ronda = 'final') => (tope === 'vivo' ? pesa.vivo : pesa[tope][RONDAS.indexOf(ronda)]);

  tesoros.combatientes = function (portal, base, publicado) {
    const { reglas } = publicado.cartas, FIRMAS = publicado.firmas;
    let fichas = null;             // el catálogo como fichas: se lee la primera vez que alguien pide un mazo
    const armados = {};            // los mazos que ya se pidieron: escoger cartas de todo el catálogo tarda

    const DIEZ = publicado.diez.map((uno) => ({ ...uno, firma: FIRMAS[uno.firma], figura: `img/duelo/pose-${uno.clave}.webp`, cara: `img/personajes/r-${uno.clave}-c.webp` }));
    const porClave = Object.fromEntries(DIEZ.map((uno) => [uno.clave, uno]));

    /** Sus seis cartas para un tope de peso. Siempre salen las mismas. */
    function mazo(clave, tope, ronda) {
      const quien = porClave[clave], cual = `${clave}·${pesoDeSuMazo(quien, tope, ronda)}`;
      if (!armados[cual]) {
        fichas = fichas || Object.keys(portal.datos.acc).filter((id) => !LLEGARON_DESPUES.has(id)).map(base.pieza);
        armados[cual] = reglas.mazoDe({ ...quien, niveles: reparte(pesoDeSuMazo(quien, tope, ronda), quien.forma) }, fichas, base.numeroDe);
      }
      return armados[cual];
    }

    /** Su cabeza, en un círculo con sus colores. */
    const cara = (quien, lado, clase = '') => `<img class="ts-retrato co-cara ${clase}" style="--suyo:${quien.colores[0]};--suyo2:${quien.colores[1]}" src="${quien.cara}" width="${lado}" height="${lado}" alt="${portal.escapa(quien.nombre)}" loading="lazy" decoding="async">`;

    return { DIEZ, por: (clave) => porClave[clave], mazo, cara };
  };

  tesoros.combatientes.reglas = { FORMAS, RONDAS, reparte, pesoDeSuMazo };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
