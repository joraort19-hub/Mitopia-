/* Qué página es esta y de qué tierra, los datos del sitio (MDAT) y los nombres de los lugares. */
export const cuerpo = document.body;
export const PAGINA = cuerpo.dataset.pagina || '';
export const CUAL = cuerpo.dataset.id || '';
export let consulta = new URLSearchParams(location.search);

export function cambiaLaConsulta(valor) {
  consulta = valor;
}

/* Los edificios cuya página lleva otro nombre. La Casa de Subastas abría en «tiendas», y con esa clave se guardaron su secreto
   y los objetos que despiertan ahí; desde la v28.3 tiene página propia. */
const EDIFICIO_DE_LA_PAGINA = { subastas: 'tiendas', tiendas: '' };

/* El lugar que se está viendo: el que vistió lugares.js («?en=…») o, si no hay, el edificio de esta página. */
export function lugarDeHoy() {
  return document.documentElement.getAttribute('data-lugar') || (EDIFICIO_DE_LA_PAGINA[PAGINA] ?? PAGINA);
}

export const DATOS = window.MDAT || {};
export const TIERRAS = DATOS.tierras || {};
export const TIERRA = PAGINA === 'isla' ? 'isla' : PAGINA === 'ciudad' && (DATOS.tierras || {})[CUAL] ? CUAL : '';
export let estampaNueva = 0;

export function anotaLaEstampaNueva(valor) {
  estampaNueva = valor;
}

export function paginaDeTierra(tierra) {
  if (tierra === 'isla') {
    return 'isla.html';
  } else {
    return `ciudad-${tierra}.html`;
  }
}

export function dibujoDeTierra(tierra) {
  if (tierra === 'isla') {
    return 'img/isla-480.webp';
  } else {
    return `img/ciudad-${tierra}-480.webp`;
  }
}

/* El mapa en 3:2, para los marcos que comparten todas las tierras. El del Centro mide 4:3 y el de Ciudad Coralina 16:9:
   de esos dos hay una copia entera a esa medida. */
const CON_COPIA_EN_3_2 = ['isla', 'coralina'];

export function vistaDeTierra(tierra) {
  const dibujo = dibujoDeTierra(tierra);
  return CON_COPIA_EN_3_2.includes(tierra) ? dibujo.replace('-480', '-3x2-480') : dibujo;
}

export function cuantasTierras(visitas) {
  return Object.keys(TIERRAS).filter(clave => visitas && visitas[clave]).length;
}

export function nombresDeTierras() {
  const lista = [];
  for (const clave in DATOS.reg) {
    lista.push(DATOS.reg[clave][1]);
  }
  if (lista.length) {
    return lista;
  } else {
    return ['Una visita'];
  }
}

export function nombreDeRango(clave) {
  const rango = (DATOS.ran || []).filter(cada => cada[0] === clave)[0];
  if (rango) {
    return rango[1];
  } else {
    return clave;
  }
}

export const raiz = document.documentElement;
export const QUIETO = raiz.classList.contains('quieto');
export const DE_NOCHE = raiz.classList.contains('noche');

export function sinMovimiento() {
  return QUIETO || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* La dirección de esta página, con su hoja si la tiene: «comedor.html?hoja=sopa». */
export function estaPagina() {
  return MITOPIA_HOJA.direccion;
}

/* La misma con algo más: enEstaPagina('accion=agua') */
export function enEstaPagina(consulta) {
  return MITOPIA_HOJA.con(consulta);
}

export function clavesDeTierras() {
  return Object.keys(TIERRAS);
}

/* El nombre de una tierra (o del mapa del mundo, «central») dentro de una frase, por su clave:
     conLugar("Fama en", "caldera")   «Fama en la Caldera de Engranes»
     conLugar("de", "isla")           «del Centro de Mitopía» */
export function conLugar(frase, tierra) {
  return MITOPIA_VOZ.lugar(frase, tierra === 'central' ? 'Mapa del mundo' : TIERRAS[tierra] || tierra || 'Mitopía');
}

/* «el mapa del mundo», «el mapa de la Caldera de Engranes» */
export function elMapaDe(tierra) {
  return `el mapa ${tierra === 'central' ? 'del mundo' : conLugar('de', tierra)}`;
}
