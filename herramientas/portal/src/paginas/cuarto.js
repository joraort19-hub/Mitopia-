import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { busca, caja, escapa, signo } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { revisaLasReliquias } from './reliquias.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import CON_DIBUJO_PROPIO from '../datos/dibujo-propio.json' with { type: 'json' };
import MUEBLES from '../datos/muebles.json' with { type: 'json' };
import RESPLANDORES from '../datos/resplandores.json' with { type: 'json' };
import RAREZA_DE_MUEBLE from '../datos/rareza-de-muebles.json' with { type: 'json' };

const MUEBLES_SENCILLOS = [
  ['cama', 'Camita', 12000],
  ['alfombra', 'Alfombra', 6000],
  ['lampara', 'Lámpara', 8000],
  ['planta', 'Planta', 4000],
  ['cuadro', 'Cuadro', 7000],
  ['estante', 'Estante', 11000],
  ['baul', 'Baúl de juguetes', 9000],
  ['ventana', 'Cortinas', 5000],
];
const PIEZAS_CON_DIBUJO = [
  'o24_reloj_del_fin_de_los_tiempos',
  'o24_corona_de_dragon_ancestral',
  'o24_huevo_de_fenix_dorado',
  'o24_corazon_mecanico_celestial',
  'o24_brujula_de_realidades',
  'o24_llave_cosmica_runica',
  'o24_orbe_de_estrellas_cautivas',
  'o24_caliz_de_la_eternidad',
  'o24_espejo_de_almas_astrales',
  'o24_libro_de_hechizos_primordiales',
  'o24_cetro_del_soberano_solar',
  'o24_candado_del_destino_eterno',
  'o24_astrolabio_del_vacio',
  'o24_amuleto_de_ojo_celestial',
  'o24_linterna_de_fuego_espiritual',
  'o24_cofre_del_tesoro_abisal',
  'o24_hoz_de_luz_estelar',
  'o24_espada_de_cristal_sagrado',
  'o24_escudo_de_la_aurora_dorada',
  'o24_reloj_de_arena_del_tiempo',
  'o24_anillo_de_fuego_celestial',
  'o24_corona_de_espinas_doradas',
  'o24_craneo_de_cristal_mistico',
  'o24_faro_del_navegante_estelar',
  'o24_pluma_del_fenix_eterno',
  'o24_cubo_de_runas_ancestrales',
  'o24_rosa_de_cristal_eterno',
  'o24_arpa_de_hilos_de_luz',
  'o24_frasco_de_esencia_divina',
  'o24_elixir_de_inmortalidad',
  'o24_cuerno_de_dragon_dorado',
  'o24_diadema_de_estrellas',
  'o24_guantelete_runico_de_poder',
  'o24_campanilla_de_los_susurros',
  'o24_brujula_del_buscador_de_mitos',
  'o24_esfera_del_eclipse_eterno',
  'o24_atrapasuenos_del_crepusculo',
  'o24_caja_de_musica_celestial',
  'o24_talisman_del_sol_y_luna',
  'o24_daga_de_cristal_sombrio',
  'o24_cetro_de_escarcha_eterna',
  'o24_copa_de_ambrosia_divina',
  'o24_amuleto_del_corazon_sagrado',
  'o24_gafas_del_visionario_astral',
  'o24_huevo_de_grifo_enjoyado',
  'o24_sello_de_oro_del_emperador',
  'o24_tambor_de_tormentas_runicas',
  'o24_corona_de_coral_abisal',
  'o24_navaja_celestial_dorada',
  'o24_baul_de_secretos_cosmicos',
  'o24_linterna_de_laton',
  'o24_brujula_dorada',
  'o24_llave_antigua',
  'o24_pocion_magica',
  'o24_mochila_de_viaje',
  'o24_catalejo',
  'o24_reloj_de_bolsillo',
  'mago',
  'o24_escudo_de_madera',
  'o24_cantimplora',
  'o24_espejo_de_mano',
  'flores',
  'o24_tintero_y_pluma',
  'libro',
  'o24_botas_de_viajero',
  'varita',
  'paraguas',
  'o24_cristal_flotante',
  'o24_regadera',
  'o24_candado_de_corazon',
  'o24_caja_de_musica',
  'o24_regalo_con_mono',
  'o24_reloj_de_arena',
  'o24_gafas_de_aviador',
  'o24_pipa_de_burbujas',
  'o24_martillo_de_herrero',
  'o24_atrapasuenos',
  'o24_campanilla',
  'o24_binoculares',
  'o24_guantes_de_trabajo',
  'o24_hoz_de_hierbas',
  'o24_farol_de_luciernaga',
  'o24_amuleto_de_concha',
  'o24_monedero',
  'o24_silbato_de_madera',
  'o24_cesta_de_picnic',
  'o24_caracola_marina',
  'o24_navaja_multiusos',
  'o24_escoba_de_paja',
  'o24_trofeo_dorado',
  'o24_candelabro',
  'o24_dados_de_la_suerte',
  'o24_sello_de_cera',
  'o24_alfiletero',
  'o24_cantarito',
  'o24_mascara_festiva',
  'o24_laud_de_madera',
  'o24_pergamino_sellado',
  'o24_bola_de_cristal',
  'o24_corona_real',
  'o24_flauta_de_bambu',
  'o24_anillo_de_rubi',
  'o24_tambor_festivo',
  'o24_herradura_dorada',
  'o24_peineta_floral',
  'o24_pala_de_jardin',
  'o24_paleta_de_pintor',
  'o24_tijeras_doradas',
  'o24_ovillo_de_lana',
  'o24_astrolabio',
  'o24_lupa_de_laton',
  'o24_cana_de_pescar',
  'o24_red_de_mariposas',
  'o24_mortero_de_piedra',
  'o24_tetera_de_porcelana',
  'o24_lampara_magica',
  'o24_bote_de_pintura',
  'o24_cometa_de_papel',
  'o24_mapa_del_tesoro',
  'o24_trompo_de_madera',
  'o24_rehilete',
  'o24_canicas_de_vidrio',
  'o24_balon_de_tela',
  'o24_abanico_pintado',
  'o24_maracas_festivas',
  'o24_medallon_solar',
  'o24_huevo_de_dragon',
  'o24_bola_de_nieve',
  'o24_sombrero_de_paja',
  'o24_corona_de_aurora_boreal',
  'o24_capa_de_plumas_de_fenix_pastel',
  'o24_monoculo_de_cuarzo_rosa',
  'o24_bufanda_de_nube_con_arcoiris',
  'o24_alas_de_vitral_de_catedral',
  'o24_sombrero_de_copa_jardin_secret',
  'o24_collar_constelacion_de_la_espe',
  'o24_botas_de_charco_saltarin',
  'o24_abanico_de_petalos_de_cerezo',
  'o24_mochila_caracol_viajero',
  'o24_relicario_de_la_semilla_dorada',
  'o24_fragmento_del_estandarte_parti',
  'o24_farol_de_la_estrella_aurora',
  'o24_reloj_de_arena_del_oasis',
  'o24_mapa_de_corteza_que_se_revela',
  'o24_llave_de_raiz',
  'o24_pluma_y_sello_del_juez',
  'o24_brujula_de_savia',
  'o24_caliz_de_rocio_lunar',
  'o24_corazon_de_ambar_con_hoja_fosi',
];

export function preparaLosMuebles() {
  PIEZAS_CON_DIBUJO.forEach(pieza => {
    CON_DIBUJO_PROPIO[pieza] = 1;
  });
  MUEBLES.forEach(mueble => {
    MUEBLE_POR_ID[mueble[0]] = mueble;
  });
  MUEBLES.forEach(mueble => {
    if (PROPORCIONES[mueble[0]]) {
      mueble[7] = PROPORCIONES[mueble[0]];
    }
  });
}

const MUEBLE_POR_ID = {};

/* ---------- Cuarto ---------- */
/* lugares: [izq %, abajo %, alto %, tipo, capa]; techo cuelga desde arriba */
const LUGARES_DEL_CUARTO = [
  [19, 0, 30, 'techo', 3],
  [50, 0, 22, 'techo', 3],
  [81, 0, 30, 'techo', 3],
  [40.5, 56, 15, 'repisa', 3],
  [50, 56, 15, 'repisa', 3],
  [59.5, 56, 15, 'repisa', 3],
  [9, 31, 38, 'piso', 2],
  [25, 31, 38, 'piso', 2],
  [75, 31, 38, 'piso', 2],
  [91, 31, 38, 'piso', 2],
  [10, 2, 44, 'piso', 6],
  [28, 2, 44, 'piso', 6],
  [72, 2, 44, 'piso', 6],
  [90, 2, 44, 'piso', 6],
  [50, 4, 0, 'tapete', 1],
];

export function miCuarto() {
  const avance = partida.clasico;
  return (avance.cuarto = avance.cuarto || {});
}

function estaOcupado(lugar, menos) {
  const cuarto = miCuarto();
  for (const clave in cuarto) {
    if (MUEBLE_POR_ID[clave] && clave !== menos && cuarto[clave] === lugar + 1) {
      return true;
    }
  }
  return false;
}

function lugarLibre(tipo, desde, menos) {
  for (let lugar = desde; lugar < LUGARES_DEL_CUARTO.length; lugar++) {
    if (
      (LUGARES_DEL_CUARTO[lugar][3] === tipo || (tipo === 'repisa' && LUGARES_DEL_CUARTO[lugar][3] === 'piso')) &&
      !estaOcupado(lugar, menos)
    ) {
      return lugar;
    }
  }
  return -1;
}

export function mueblesDeHoy() {
  let lista = MUEBLES.filter(mueble => mueble[5] === 'au');
  const azar = azarDe(`autor${claveDelDia()}`);
  const maestra = azar() < 0.25;
  const otroLista = [];
  lista = lista.filter(uno => maestra || uno[2] < 600000);
  for (let lugar = 0; lugar < 6 && lista.length; lugar++) {
    otroLista.push(lista.splice(Math.floor(azar() * lista.length), 1)[0][0]);
  }
  return otroLista;
}

function dibujoDe(id) {
  return `img/objetos/arte/${id}.webp`;
}

function piezaPuesta(mueble, lugar) {
  const lugare = LUGARES_DEL_CUARTO[lugar - 1];
  if (!lugare) {
    return '';
  }
  const proporcion = mueble[4];
  const asp = mueble[7];
  let alto;
  let texto;
  if (lugare[3] === 'repisa') {
    alto = lugare[2] * Math.min(1.1, Math.max(0.85, proporcion / 0.62));
  } else if (lugare[3] === 'techo') {
    alto = lugare[2] * Math.min(1.1, proporcion / 0.8);
  } else {
    alto = lugare[2] * Math.max(0.55, proporcion);
  }
  if (lugare[3] === 'tapete') {
    texto = `left:50%;bottom:${lugare[1]}%;width:44%`;
  } else {
    const ancho = alto * asp * 0.5;
    const cuenta = lugare[3] === 'repisa' ? 8.6 : lugare[3] === 'techo' ? 16 : lugare[4] > 5 ? 17 : 15;
    if (ancho > cuenta) {
      alto = (alto * cuenta) / ancho;
    }
    texto = `left:${lugare[0]}%;${lugare[3] === 'techo' ? 'top:0' : `bottom:${lugare[1]}%`};height:${alto.toFixed(1)}%`;
  }
  return `<a class="mb24 t-${lugare[3]}" style="${texto};z-index:${lugare[4]}" href="cuarto.html?accion=mover&id=${mueble[0]}" title="${escapa(mueble[1])}: tócalo para moverlo">${RESPLANDORES[mueble[0]] ? `<img class="fx244" src="img/objetos/fx/${mueble[0]}.webp" alt="" aria-hidden="true" style="left:${RESPLANDORES[mueble[0]][0]}%;top:${RESPLANDORES[mueble[0]][1]}%;width:${RESPLANDORES[mueble[0]][2]}%;height:${RESPLANDORES[mueble[0]][3]}%">` : ''}<img src="${dibujoDe(mueble[0])}" alt="${escapa(mueble[1])}" loading="lazy" decoding="async"></a>`;
}

function tarjetaDeMueble(mueble, cuarto, hoy) {
  const puesto = cuarto[mueble[0]];
  const tiene = puesto !== undefined;
  const dis = mueble[5] === 'au' && !tiene && hoy.indexOf(mueble[0]) < 0;
  return `<div class="tarjeta mb24c${mueble[5] === 'au' ? ' autor' : ''}"><div class="marco-obj"><img src="${dibujoDe(mueble[0])}" alt="" loading="lazy" decoding="async"></div><b>${escapa(mueble[1])}</b><small>${escapa(mueble[6])}</small>${tiene ? `<small>${puesto ? 'En el cuarto' : 'Guardado'}</small><a class="btn chico" href="cuarto.html?accion=mover&id=${mueble[0]}">${puesto ? 'Mover' : 'Sacar'}</a>${puesto ? `<a class="btn chico" href="cuarto.html?accion=guardar243&id=${mueble[0]}">Guardar</a>` : ''}` : `<span class="precio">${miles(mueble[2])} MP</span>${dis ? '<small class="nota">Hoy no está</small>' : `<a class="btn chico verde-b" href="cuarto.html?accion=mueble&id=${mueble[0]}">Comprar</a>`}`}</div>`;
}

export function compraElMueble(datos, mensajes) {
  const id = datos.get('id');
  const mueble = MUEBLE_POR_ID[id];
  if (!mueble) {
    if (MUEBLES_SENCILLOS.some(mueble => mueble[0] === id)) {
      return ['Ese mueble ya no se vende: ahora la mueblería tiene muebles de autor.', 1];
    } else {
      return ['Ese mueble no existe.', 1];
    }
  }
  const cuarto = miCuarto();
  if (cuarto[id] !== undefined) {
    return [`Ya tienes ${mueble[1].toLowerCase()}.`, 1];
  }
  if (mueble[5] === 'au' && mueblesDeHoy().indexOf(id) < 0) {
    return ['Esa pieza de autor no está hoy en la mueblería. Las piezas cambian cada día.', 1];
  }
  if (partida.coins < mueble[2]) {
    return [`Te faltan ${miles(mueble[2] - partida.coins)} Mitopuntos para ${mueble[1].toLowerCase()}.`, 1];
  }
  partida.coins -= mueble[2];
  const lugar = lugarLibre(mueble[3], 0, id);
  cuarto[id] = lugar + 1;
  daExperiencia(mueble[5] === 'au' ? 6 : 3, mensajes);
  if (mueble[5] === 'au') {
    avisaJunto(signo('casa'), '¡Pieza de autor!', `${mueble[1]} ya es tuya.`, '');
  }
  return [
    `Compraste ${mueble[1].toLowerCase()}. ${lugar < 0 ? 'No había lugar libre: quedó guardado.' : 'Ya está en el cuarto: tócalo para cambiarlo de lugar.'}`,
  ];
}

export function mueveElMueble(datos, mensajes) {
  const id = datos.get('id');
  const mueble = MUEBLE_POR_ID[id];
  if (!mueble) {
    return ['Ese mueble ya no existe.', 1];
  }
  const cuarto = miCuarto();
  if (cuarto[id] === undefined) {
    return ['Primero compra ese mueble.', 1];
  }
  let lugar = lugarLibre(mueble[3], cuarto[id] | 0, id);
  if (lugar < 0 && !cuarto[id]) {
    lugar = lugarLibre(mueble[3], 0, id);
    if (lugar < 0) {
      return ['No queda lugar para ese mueble: guarda otro primero.', 1];
    }
  }
  cuarto[id] = lugar + 1;
  return [lugar < 0 ? `Guardaste ${mueble[1].toLowerCase()}.` : 'Lo cambiaste de lugar.'];
}

export function guardaElMueble(datos) {
  const id = datos.get('id');
  const cuarto = miCuarto();
  if (!MUEBLE_POR_ID[id] || cuarto[id] === undefined) {
    return ['Ese mueble no es tuyo.', 1];
  }
  cuarto[id] = 0;
  return [`Guardaste ${MUEBLE_POR_ID[id][1].toLowerCase()}.`];
}

function retiraLosSencillos() {
  if (!cuentaId || !partida || !partida.clasico) {
    return;
  }
  const cuarto = miCuarto();
  let dev = 0;
  let cuenta = 0;
  MUEBLES_SENCILLOS.forEach(mueble => {
    if (cuarto[mueble[0]] !== undefined) {
      dev += mueble[2];
      cuenta++;
      delete cuarto[mueble[0]];
    }
  });
  if (cuenta) {
    partida.coins += dev;
    guardaLaPartida();
    avisaJunto(
      signo('casa'),
      'Muebles nuevos de autor',
      `Retiramos los ${cuenta} muebles del diseño anterior y te devolvimos lo que costaron.`,
      `+${miles(dev)} MP`,
    );
  }
}

export function pintaCuarto() {
  const cuartoDyn = busca('#cuarto-dyn');
  if (!cuartoDyn) {
    return;
  }
  retiraLosSencillos();
  if (!cuentaId || !partida.pets.length) {
    cuartoDyn.innerHTML = `<p>${cuentaId ? '<a href="adoptar.html">Adopta un Mitpet</a>' : '<a href="entrar.html">Entra</a>'} para decorar su cuarto.</p>`;
    return;
  }
  const otroCuarto = miCuarto();
  const mitpet = cualMitpet();
  const otroMitpet = partida.pets[mitpet];
  const hoy = mueblesDeHoy();
  const tuyos = MUEBLES.filter(mueble => otroCuarto[mueble[0]] !== undefined);
  const cuarto = `<div class="cuarto cuarto243" role="img" aria-label="Cuarto de ${escapa(otroMitpet.name)}"><i class="repisa243" aria-hidden="true"></i>${tuyos
    .map(tuyo => {
      if (otroCuarto[tuyo[0]]) {
        return piezaPuesta(tuyo, otroCuarto[tuyo[0]]);
      } else {
        return '';
      }
    })
    .join('')}<span class="hab">${imagenDe(mitpet, 150, otroMitpet.name)}</span></div>`;
  const lista = MUEBLES.filter(mueble => mueble[5] === 'mb');
  const otroLista = MUEBLES.filter(mueble => mueble[5] === 'au');
  const hoyL = otroLista.filter(cada => hoy.indexOf(cada[0]) >= 0);
  const autTuyas = otroLista.filter(cada => otroCuarto[cada[0]] !== undefined && hoy.indexOf(cada[0]) < 0);
  cuartoDyn.innerHTML = `${cuarto}<p class="nota centro">Toca un mueble para cambiarlo de lugar: las lámparas cuelgan del techo, lo pequeño va en la repisa y el tapete bajo tu Mitpet.</p>${caja('Muebles de autor · hoy', 'estrella', 'autor243')}<p>Piezas únicas dibujadas por JROV: casa de autor, autómatas, alta cocina e instrumentos. <b>Cambian cada día</b> y las tres piezas maestras casi nunca salen.</p><div class="tarjetas">${hoyL.map(mueble => tarjetaDeMueble(mueble, otroCuarto, hoy)).join('')}</div>${autTuyas.length ? `<h3 class="sub243">Tus piezas de autor</h3><div class="tarjetas">${autTuyas.map(mueble => tarjetaDeMueble(mueble, otroCuarto, hoy)).join('')}</div>` : ''}</div></div>${caja('Mueblería', 'casa')}<div class="tarjetas">${lista.map(uno => tarjetaDeMueble(uno, otroCuarto, hoy)).join('')}</div></div></div>`;
  pintaLosRetratos();
}

export function cuartoDibujado(cuarto, habitante) {
  return `<div class="cuarto cuarto243"><i class="repisa243" aria-hidden="true"></i>${MUEBLES.map(mueble => {
    if (cuarto[mueble[0]]) {
      return piezaPuesta(mueble, cuarto[mueble[0]])
        .replace('<a ', '<span ')
        .replace(/ href="[^"]*"/, '')
        .replace(/ title="[^"]*"/, '')
        .replace('</a>', '</span>');
    } else {
      return '';
    }
  }).join('')}<span class="hab">${habitante}</span></div>`;
}

export function revisaElCuarto() {
  try {
    revisaLasReliquias();
    retiraLosSencillos();
  } catch (error) {}
}

/* ---------- v24.6 · piezas de autor por capas: 70 nuevas en 6 tierras + familias 1 y 3 redibujadas (herramientas/mejoras/v246.js) ---------- */

/* las piezas redibujadas cambian de proporción: se actualiza su ancho/alto */
const PROPORCIONES = {
  m24_sofa_nube_de_algodon_lunar: 0.937,
  m24_biblioteca_arbol_de_paginas: 0.814,
  m24_lampara_medusa_de_cristal: 0.484,
  m24_cama_concha_de_perla: 0.987,
  m24_reloj_cucu_de_las_estaciones: 0.733,
  m24_banera_petalo_de_loto: 1.218,
  m24_trono_gran_arbol_en_miniatura: 0.73,
  m24_automata_pajarito_de_cuerda_ca: 0.737,
  m24_robotito_jardinero_brote: 0.783,
  m24_trompo_galaxia: 0.678,
  m24_dragoncito_de_engranes_chispa: 0.855,
  m24_casa_de_munecas_torre_dona: 0.759,
  m24_gran_automata_mago_de_las_estr: 0.788,
};

export { CON_DIBUJO_PROPIO, MUEBLES, RESPLANDORES, RAREZA_DE_MUEBLE };
