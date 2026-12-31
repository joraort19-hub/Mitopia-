/* La portada del Álbum: la Gran Colección con sus premios, las demás colecciones y los títulos que se ganan. */
import { cuantosAvatares } from '../cuenta/avatares.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { titulosDeLaCopa } from '../copa/regalos.js';
import { capitulosResueltos } from './misterio.js';
import { mundoVivo } from './vivo.js';
import { fichasDeAvance } from '../nucleo/avances.js';
import { estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, caja, escapa, pideCuenta } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { clavesDeTierras, cuantasTierras, DATOS, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { cuantasMedallas } from '../paginas/misiones.js';
import { comidasDePremio } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { POCIONES_QUE_HAY, pocionesDescubiertas, titulosDeLaBotica } from '../pociones/en-el-mundo.js';
import { titulosDeSecretos } from '../tesoros/secretos.js';
import { titulosDeLaTrenza } from './trenza.js';

/* ---------- Gran Colección ---------- */

/* Los siete álbumes que cuentan para los premios. El servidor hace la misma cuenta (mitopia_coleccion_pc) para la estatua de la
   Plaza: si aquí entra o sale uno, allá también. `van` es nulo mientras no llega el catálogo de objetos. */
export function albumesDeLaColeccion() {
  const m237 = partida.clasico.m237 || {};
  const sabores = (partida.clasico.m236 || {}).sab || {};
  const comidas = comidasDePremio();
  const pinceles = Object.keys(DATOS.pin || {});
  const especies = Object.keys(DATOS.esp || {});
  const suyas = new Set((partida.pets || []).map(mitpet => mitpet && mitpet.species));
  const mundo = mundoVivo();
  const fama = clavesDeTierras().reduce((suma, tierra) => suma + (mundo.famaN[tierra] | 0), 0);
  return [
    {
      nombre: 'Libro de sabores',
      icono: 'comida',
      van: comidas.filter(comida => sabores[comida] > 0).length,
      total: comidas.length,
      pagina: 'album.html?hoja=sabores',
    },
    {
      nombre: 'Pinceles',
      icono: 'pincel',
      van: pinceles.filter(pincel => (partida.brushes || {})[pincel] > 0).length,
      total: pinceles.length,
      pagina: 'tiendas.html?hoja=pinceles',
    },
    {
      nombre: 'Accesorios',
      icono: 'percha',
      van: DATOS.acc ? (partida.owned || []).filter(accesorio => DATOS.acc[accesorio]).length : null,
      total: DATOS.acc ? Object.keys(DATOS.acc).length : 0,
      pagina: 'tesoros.html',
    },
    {
      nombre: 'Especies adoptadas',
      icono: 'huella',
      van: especies.filter(especie => suyas.has(especie)).length,
      total: especies.length,
      pagina: 'adoptar.html',
    },
    {
      nombre: 'Hallazgos de los mapas',
      icono: 'lupa',
      van: Object.keys(m237.hz || {}).length,
      total: 30,
      pagina: 'cuaderno.html?hoja=hallazgos',
    },
    {
      nombre: 'Fama en las tierras',
      icono: 'estrella',
      van: fama,
      total: clavesDeTierras().length * 4,
      pagina: 'mundo.html',
    },
    {
      nombre: 'Misterio del Gran Árbol',
      icono: 'arbol',
      van: capitulosResueltos() + (mundo.mis.fin ? 1 : 0),
      total: 5,
      pagina: 'cuaderno.html?hoja=misterio',
    },
  ];
}

/* Lo demás que se colecciona: tiene su avance, pero no cuenta para los premios. */
function lasOtrasColecciones() {
  const { tesoros = {}, visTie = {}, estampas = {} } = partida.clasico;
  const [avatares, todosLosAvatares] = cuantosAvatares();
  const [medallas, todasLasMedallas] = cuantasMedallas();
  return [
    {
      nombre: 'Estampas de las tierras',
      icono: 'cuadro',
      van: Object.values(estampas).reduce((suma, lista) => suma + lista.length, 0),
      total: Object.keys(TIERRAS).length * 4,
      pagina: 'album.html?hoja=estampas',
    },
    {
      nombre: 'Sellos del pasaporte',
      icono: 'mapa',
      van: cuantasTierras(visTie),
      total: Object.keys(TIERRAS).length,
      pagina: 'album.html?hoja=pasaporte',
    },
    {
      nombre: 'Medallas de logros',
      icono: 'trofeo',
      van: medallas,
      total: todasLasMedallas,
      pagina: 'album.html?hoja=logros',
    },
    {
      nombre: 'Pocionario',
      icono: 'gota',
      van: pocionesDescubiertas(),
      total: POCIONES_QUE_HAY,
      pagina: 'album.html?hoja=pocionario',
    },
    {
      nombre: 'Resonancias',
      icono: 'campana',
      van: Object.keys(tesoros.ecos || {}).length,
      total: DATOS.acc ? Object.keys(DATOS.acc).length : 0,
      pagina: 'album.html?hoja=resonancias',
    },
    { nombre: 'Avatares', icono: 'feliz', van: avatares, total: todosLosAvatares, pagina: 'album.html?hoja=avatares' },
    {
      nombre: 'Galería de tu tienda',
      icono: 'tienda',
      van: (partida.galeria || []).length,
      total: 30,
      pagina: 'album.html?hoja=galeria',
    },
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
  lista.forEach(({ van, total }) => {
    cuenta += total ? Math.min(1, (van || 0) / total) : 0;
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

/* La portada del Álbum: lo que llevas de cada colección, los premios de la Gran Colección y tu estatua. */
export function pintaAlbum() {
  const hueco = busca('#album-dyn');
  if (!hueco) return;
  if (!cuentaId) {
    pideCuenta(hueco, 'tu Álbum');
    return;
  }
  const mundo = mundoVivo();
  let intentos = 0;
  function premio([pide, nivel, monto], indice) {
    const cobrado = mundo.col[indice];
    const puede = porCientoDe(albumesDeLaColeccion()) >= pide;
    const boton = `<a class="btn verde-b" href="album.html?accion=coleccion240&n=${indice}">Cobrar</a>`;
    return `<li class="${cobrado ? 'ok' : puede ? 'listo' : ''}">${estampa(`premios/pedestal-${nivel}`, 56)}<span><b>Nivel ${nivel}</b> · ${pide} % · ${miles(monto)} MP${indice === 0 ? ' y tu estatua en la Plaza' : ''}</span> ${cobrado ? '<span class="ok240">Cobrado</span>' : puede ? boton : ''}</li>`;
  }
  function pinta() {
    if (!DATOS.acc && intentos++ < 40) setTimeout(pinta, 250);
    const albumes = albumesDeLaColeccion();
    const porCiento = porCientoDe(albumes);
    const conEstatua = nivelDeColeccion(porCiento) >= 0 && mundo.col[0];
    hueco.innerHTML = `${caja('La Gran Colección', 'estrella')}<p>Estos siete álbumes cuentan para los premios. Llevas el <b>${porCiento} %</b>.</p>${barraDeAvance(porCiento, 100)}${fichasDeAvance(albumes)}<ul class="cp240">${NIVELES_DE_COLECCION.map(premio).join('')}</ul></div></div>
<h2 class="centro">Tus otras colecciones</h2>${fichasDeAvance(lasOtrasColecciones())}
${caja('Tu estatua en la Plaza', 'feliz')}${conEstatua ? `${estatua(porCiento)}<p class="centro mini">Tu Mitpet activo posa en la <a href="plaza.html">Plaza</a>. Cambia de Mitpet activo y la estatua también cambia.</p>` : `<p>Llega al nivel bronce (${NIVELES_DE_COLECCION[0][0]} %) y cobra su premio para tener una estatua de tu Mitpet en la Plaza.</p>`}</div></div>`;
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
      `${caja('Tu estatua', 'trofeo', 'plaza240') + laEstatua}<p class="centro mini">Por tu Gran Colección. <a href="album.html">Ver tu Álbum</a></p></div></div>`,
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
