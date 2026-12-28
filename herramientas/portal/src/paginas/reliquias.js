/* Las reliquias del misterio del Gran Árbol. */
import { cuentaId } from '../cuenta/sesion.js';
import { albumesDeLaColeccion, porCientoDe } from '../mundo/coleccion.js';
import { mundoVivo } from '../mundo/vivo.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { DATOS } from '../nucleo/pagina.js';
import { icono } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

const RELIQUIAS = {
  o24_relicario_de_la_semilla_dorada: 'fin',
  o24_fragmento_del_estandarte_parti: 'c1',
  o24_farol_de_la_estrella_aurora: 'c2',
  o24_reloj_de_arena_del_oasis: 'c2',
  o24_mapa_de_corteza_que_se_revela: 'c3',
  o24_llave_de_raiz: 'c0',
  o24_pluma_y_sello_del_juez: 'c1',
  o24_brujula_de_savia: 'c3',
  o24_caliz_de_rocio_lunar: 'hz',
  o24_corazon_de_ambar_con_hoja_fosi: 'col',
};

/* ---------- Reliquias del Gran Árbol ---------- */
function estaGanada(clave) {
  try {
    const mundo = mundoVivo();
    const tabla = (partida.clasico.m237 || {}).hz || {};
    if (clave === 'fin') {
      return !!mundo.mis.fin;
    }
    if (clave === 'hz') {
      return Object.keys(tabla).length >= 30;
    }
    if (clave === 'col') {
      return porCientoDe(albumesDeLaColeccion()) >= 60;
    }
    return !!mundo.mis[+clave.slice(1)];
  } catch (error) {
    return false;
  }
}

const COMO_SE_GANAN = {
  c0: 'resolver el capítulo 1',
  c1: 'resolver el capítulo 2',
  c2: 'resolver el capítulo 3',
  c3: 'resolver el capítulo 4',
  fin: 'plantar la semilla dorada',
  hz: 'encontrar los 30 secretos',
  col: 'llegar al 60 % de la Gran Colección',
};

export function revisaLasReliquias() {
  if (!cuentaId || !partida || !partida.owned || !DATOS.acc) {
    return;
  }
  const nuevos = [];
  for (const id in RELIQUIAS) {
    if (DATOS.acc[id] && partida.owned.indexOf(id) < 0 && estaGanada(RELIQUIAS[id])) {
      partida.owned.push(id);
      nuevos.push(id);
    }
  }
  if (nuevos.length) {
    guardaLaPartida();
    nuevos.forEach(id => {
      avisaJunto(
        signo('arbol'),
        'Reliquia del Gran Árbol',
        `${DATOS.acc[id][0]}: la ganaste por ${COMO_SE_GANAN[RELIQUIAS[id]]}. Ya está en tu mochila.`,
        '',
      );
    });
  }
}

export function pintaLasReliquias() {
  const misterioDyn = busca('#misterio-dyn');
  if (misterioDyn && !busca('.rel243', misterioDyn)) {
    let tiene = 0;
    const ORD = ['c0', 'c1', 'c2', 'c3', 'fin', 'hz', 'col'];
    const texto = Object.keys(RELIQUIAS)
      .sort((una, otra) => ORD.indexOf(RELIQUIAS[una]) - ORD.indexOf(RELIQUIAS[otra]))
      .map(id => {
        const accesorio = DATOS.acc && DATOS.acc[id];
        if (!accesorio) {
          return '';
        }
        const si = partida && partida.owned && partida.owned.indexOf(id) >= 0;
        if (si) {
          tiene++;
        }
        return `<div class="tarjeta${si ? '' : ' bloq243'}"><div class="marco-obj">${icono('acc', id, 76)}</div><b>${escapa(accesorio[0])}</b><small>${si ? '¡Es tuya!' : `Se gana al ${COMO_SE_GANAN[RELIQUIAS[id]]}`}</small></div>`;
      })
      .join('');
    misterioDyn.insertAdjacentHTML(
      'beforeend',
      `<div class="caja rel243"><h2>${signo('arbol')} Reliquias del Gran Árbol (${tiene} de 10)</h2><div class="in"><p>Diez objetos únicos que no se venden en ninguna tienda: cada uno llega cuando avanzas en el misterio.</p><div class="tarjetas">${texto}</div></div></div>`,
    );
  }
}
