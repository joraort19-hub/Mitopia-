/* La Gran Colección: los álbumes, sus premios y los títulos que se ganan. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { titulosDeLaCopa } from '../copa/regalos.js';
import { capitulosResueltos } from './misterio.js';
import { mundoVivo } from './vivo.js';
import { estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, caja, escapa, pideCuenta, signo } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { clavesDeTierras, DATOS, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { comidasDePremio } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { titulosDeLaBotica } from '../pociones/en-el-mundo.js';
import { titulosDeSecretos } from '../tesoros/secretos.js';
import { titulosDeLaTrenza } from './trenza.js';

/* ---------- Gran Colección ---------- */
export function albumesDeLaColeccion() {
  const m237 = partida.clasico.m237 || {};
  const sab = (partida.clasico.m236 || {}).sab || {};
  const lista = comidasDePremio();
  const pins = Object.keys(DATOS.pin || {});
  const acc = DATOS.acc ? Object.keys(DATOS.acc) : null;
  const esp = Object.keys(DATOS.esp || {});
  const tabla = {};
  (partida.pets || []).forEach(mitpet => {
    if (mitpet && mitpet.species) {
      tabla[mitpet.species] = 1;
    }
  });
  const mundo = mundoVivo();
  const famaPts = clavesDeTierras().reduce((suma, clave) => suma + (mundo.famaN[clave] | 0), 0);
  return [
    ['Libro de sabores', 'comida', lista.filter(uno => sab[uno] > 0).length, lista.length, 'album.html?hoja=sabores'],
    [
      'Pinceles',
      'pincel',
      pins.filter(clave => (partida.brushes || {})[clave] > 0).length,
      pins.length,
      'tiendas.html?hoja=pinceles',
    ],
    [
      'Accesorios',
      'percha',
      acc ? (partida.owned || []).filter(accesorio => DATOS.acc[accesorio]).length : null,
      acc ? acc.length : 0,
      'mochila.html',
    ],
    ['Especies adoptadas', 'huella', esp.filter(clave => tabla[clave]).length, esp.length, 'adoptar.html'],
    ['Secretos de los mapas', 'lupa', Object.keys(m237.hz || {}).length, 30, 'cuaderno.html?hoja=hallazgos'],
    ['Fama en las tierras', 'estrella', famaPts, clavesDeTierras().length * 4, 'mundo.html'],
    [
      'Misterio del Gran Árbol',
      'arbol',
      capitulosResueltos() + (mundo.mis.fin ? 1 : 0),
      5,
      'cuaderno.html?hoja=misterio',
    ],
  ];
}

const NIVELES_DE_COLECCION = [
  [15, 'bronce', 5000],
  [35, 'plata', 15000],
  [60, 'oro', 40000],
  [90, 'diamante', 100000],
];

export function porCientoDe(lista) {
  let cuenta = 0;
  lista.forEach(uno => {
    cuenta += uno[3] ? Math.min(1, (uno[2] || 0) / uno[3]) : 0;
  });
  return Math.round((cuenta / lista.length) * 100);
}

function nivelDeColeccion(porCiento) {
  let nivel = -1;
  NIVELES_DE_COLECCION.forEach((nivele, indice) => {
    if (porCiento >= nivele[0]) {
      nivel = indice;
    }
  });
  return nivel;
}

export function cobraLaColeccion(datos, mensajes) {
  const numero = +datos.get('n');
  const nivele = NIVELES_DE_COLECCION[numero];
  const mundo = mundoVivo();
  if (!nivele) {
    return ['Ese premio no existe.', 1];
  }
  if (!DATOS.acc) {
    return ['Espera a que cargue tu colección e intenta otra vez.', 1];
  }
  if (mundo.col[numero]) {
    return ['Ya cobraste ese premio.', 1];
  }
  const porCiento = porCientoDe(albumesDeLaColeccion());
  if (porCiento < nivele[0]) {
    return [`Te falta llegar al ${nivele[0]} % de la Gran Colección.`, 1];
  }
  mundo.col[numero] = claveDelDia();
  partida.coins += nivele[2];
  daExperiencia(3, mensajes);
  return [
    `¡Gran Colección nivel ${nivele[1]}! Ganaste ${miles(nivele[2])} MP${numero === 0 ? ' y tu estatua ya está en la Plaza.' : '.'}`,
  ];
}

function estatua(porCiento) {
  const clave = nivelDeColeccion(porCiento);
  const mitpet = partida.pets && partida.pets[partida.active | 0];
  if (clave < 0 || !mitpet) {
    return '';
  }
  const mundo = mundoVivo();
  return `<figure class="estatua240 t-${NIVELES_DE_COLECCION[clave][1]}"><div class="est-fig"><img src="img/especies/${escapa(mitpet.species)}.webp" alt="Estatua de ${escapa(mitpet.name)}" width="160" height="160" loading="lazy"></div><div class="est-base"></div><figcaption><b>${escapa(mitpet.name)}</b>${enSuCinta(mundo.tit || `Coleccionista de ${NIVELES_DE_COLECCION[clave][1]}`)}</figcaption></figure>`;
}

export function pintaColeccion() {
  const coleccionDyn = busca('#coleccion-dyn');
  if (!coleccionDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(coleccionDyn, 'tu Gran Colección');
  }
  const mundo = mundoVivo();
  let intentos = 0;
  function pinta() {
    const lista = albumesDeLaColeccion();
    if (!DATOS.acc && intentos++ < 40) {
      setTimeout(pinta, 250);
    }
    const porCiento = porCientoDe(lista);
    const nivel = nivelDeColeccion(porCiento);
    coleccionDyn.innerHTML = `<p class="centro">Todo lo que juntas en Mitopía cuenta para tu Gran Colección. Llevas el <b>${porCiento} %</b>.</p>${barraDeAvance(porCiento, 100)}<div class="col240">${lista
      .map(uno => {
        const tope = uno[2] == null ? null : Math.min(100, Math.round((uno[2] / uno[3]) * 100));
        return `<a class="col240-f" href="${uno[4]}">${signo(uno[1])}<b>${escapa(uno[0])}</b><span>${uno[2] == null ? 'cargando…' : `${miles(uno[2])} de ${miles(uno[3])}`}</span>${tope == null ? '' : barraDeAvance(uno[2], uno[3])}</a>`;
      })
      .join('')}</div>${caja('Premios de la colección', 'trofeo')}<ul class="cp240">${NIVELES_DE_COLECCION.map(
      (nivele, indice) => {
        const cobrado = mundo.col[indice];
        const puede = porCiento >= nivele[0];
        return `<li class="${cobrado ? 'ok' : puede ? 'listo' : ''}">${estampa(`premios/pedestal-${nivele[1]}`, 56)}<b>Nivel ${nivele[1]}</b> · ${nivele[0]} % · ${miles(nivele[2])} MP${indice === 0 ? ' y tu estatua en la Plaza' : ''} ${cobrado ? '<span class="ok240">Cobrado</span>' : puede ? `<a class="btn verde-b" href="album.html?hoja=coleccion&accion=coleccion240&n=${indice}">Cobrar</a>` : ''}</li>`;
      },
    ).join(
      '',
    )}</ul></div></div>${caja('Tu estatua en la Plaza', 'feliz')}${nivel >= 0 && mundo.col[0] ? `${estatua(porCiento)}<p class="centro mini">Tu Mitpet activo posa en la <a href="plaza.html">Plaza</a>. Cambia de Mitpet activo y la estatua también cambia.</p>` : `<p>Llega al nivel bronce (${NIVELES_DE_COLECCION[0][0]} %) y cobra su premio para tener una estatua de tu Mitpet en la Plaza.</p>`}</div></div>`;
  }
  pinta();
}

export function estatuaEnLaPlaza() {
  if (PAGINA !== 'plaza' || !cuentaId) {
    return;
  }
  const mundo = mundoVivo();
  if (!mundo.col[0]) {
    return;
  }
  const interior = busca('main .interior') || busca('main .titulo-pag');
  if (!interior) {
    return;
  }
  const laEstatua = estatua(porCientoDe(albumesDeLaColeccion()));
  if (laEstatua) {
    interior.insertAdjacentHTML(
      'afterend',
      `${caja('Tu estatua', 'trofeo', 'plaza240') + laEstatua}<p class="centro mini">Por tu Gran Colección. <a href="album.html?hoja=coleccion">Ver mi colección</a></p></div></div>`,
    );
  }
}

/* ---------- títulos ---------- */

/* Los títulos que llevan cinta: cómo empiezan y cuál es la suya. */
const CINTAS = [
  ['Leyenda de ', 'leyenda'],
  ['Guardián del Gran Árbol', 'guardian'],
  ['Coleccionista de ', 'coleccionista'],
];

/** Un título escrito en su cinta; los que no tienen cinta van solos. */
export function enSuCinta(titulo) {
  const cinta = CINTAS.find(([empieza]) => titulo.startsWith(empieza));
  return `<span class="titulo-cinta${cinta ? ` cinta-${cinta[1]}` : ''}">${escapa(MITOPIA_VOZ.conArticulos(titulo))}</span>`;
}

export function titulosGanados() {
  const mundo = mundoVivo();
  let lista = [];
  clavesDeTierras().forEach(clave => {
    if ((mundo.famaN[clave] | 0) >= 4) {
      lista.push(`Leyenda de ${TIERRAS[clave]}`);
    }
  });
  if (mundo.mis.fin) {
    lista.push('Guardián del Gran Árbol');
  }
  lista = lista.concat(titulosDeSecretos(), titulosDeLaBotica(), titulosDeLaCopa(), titulosDeLaTrenza());
  NIVELES_DE_COLECCION.forEach((nivele, indice) => {
    if (mundo.col[indice]) {
      lista.push(`Coleccionista de ${nivele[1]}`);
    }
  });
  return lista;
}

export function usaElTitulo(datos) {
  const texto = String(datos.get('t') || '');
  const mundo = mundoVivo();
  if (texto && titulosGanados().indexOf(texto) < 0) {
    return ['Ese título todavía no es tuyo.', 1];
  }
  mundo.tit = texto || '';
  return [texto ? `Ahora tu título es «${MITOPIA_VOZ.conArticulos(texto)}».` : 'Quitaste tu título.'];
}
