const z = document;
export const cuerpo = document.body;
export const PAGINA = cuerpo.dataset.pagina || '';
export const CUAL = cuerpo.dataset.id || '';
export let consulta = new URLSearchParams(location.search);

export function cambiaLaConsulta(valor) {
  consulta = valor;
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

export const dibujoDelTema = (function () {
  const datos = {
    clasica: ['Clásica Mitopía', 'img/isla-480.webp'],
    marea: ['Ciudad Coralina', 'img/ciudad-coralina-480.webp'],
    corsaria: ['Valle de la Sopa', 'img/aldeas/sopa-480.webp'],
    sombras: ['Colina del Omurice', 'img/aldeas/omelette-480.webp'],
    peluche: ['Villa Dulce', 'img/ciudad-dulce-480.webp'],
    faroles: ['Pueblo Cempasúchil', 'img/ciudad-cempasuchil-480.webp'],
    sierpe: ['Aldea Aurora', 'img/ciudad-aurora-480.webp'],
    embrujado: ['Isla Draco', 'img/ciudad-draco-480.webp'],
    hadas: ['Reino de Gelatina', 'img/aldeas/gelatina-480.webp'],
    ciudadela: ['Caldera de Engranes', 'img/ciudad-caldera-480.webp'],
    escudos: ['Ciudad de los Héroes', 'img/ciudad-heroes-480.webp'],
    desierto: ['Oasis Espejismo', 'img/ciudad-oasis-480.webp'],
    nevada: ['Villa del Pan', 'img/aldeas/pan-480.webp'],
  };
  for (const dato in datos) {
    if (DATOS.temas && DATOS.temas[`d-${dato}`]) {
      DATOS.temas[`d-${dato}`].n = datos[dato][0];
    }
  }
  return function (clave) {
    return (datos[clave] || datos.clasica)[1];
  };
})();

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

/* v23.8 · Imagen: mapas con vida (sin clima ni noche desde la v25.6), zoom al entrar a cada tierra, tenderos y criatura
   con movimiento, carta de objeto nuevo con brillo por rareza, ambiente sonoro por tierra (con botón), identidad
   de cada tierra, botones que se sienten y mochila en cuadrícula para el celular. */
export function sinMovimiento() {
  return QUIETO || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function archivoDeLaPagina() {
  return location.pathname.split('/').pop() || 'index.html';
}

export function clavesDeTierras() {
  return Object.keys(TIERRAS);
}

/* El nombre de una tierra (o del mapa del mundo, «central») dentro de una frase, por su clave:
     $conLugar("Fama en", "caldera")   «Fama en la Caldera de Engranes»      $conLugar("de", "isla")   «del Centro de Mitopía»*/
export function conLugar(frase, tierra) {
  return MITOPIA_VOZ.lugar(frase, tierra === 'central' ? 'Mapa del mundo' : TIERRAS[tierra] || tierra || 'Mitopía');
}

/* «el mapa del mundo», «el mapa de la Caldera de Engranes» */
export function elMapaDe(tierra) {
  return `el mapa ${tierra === 'central' ? 'del mundo' : conLugar('de', tierra)}`;
}
