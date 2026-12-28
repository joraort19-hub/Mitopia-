/* Comidas, pinceles y accesorios: qué son, cuánto valen, darlos y quitarlos. */
import { COMIDAS_ESPECIALES } from '../mitpet/cuidados.js';
import { dibujoNuevo } from '../nucleo/dibujos.js';
import { escapa } from '../nucleo/dom.js';
import { DATOS } from '../nucleo/pagina.js';
import { partida } from './partida.js';
import { tesorosEjemplares, tesorosHistoria } from '../tesoros/tesoros.js';
import CON_DIBUJO_PROPIO from '../datos/dibujo-propio.json' with { type: 'json' };
import RESPLANDORES from '../datos/resplandores.json' with { type: 'json' };

export function queEs(cosa) {
  const parte = cosa.slice(0, 3);
  let id = cosa.slice(4);
  if (parte === 'pin' && DATOS.pinM && DATOS.pinM[id]) {
    id = DATOS.pinM[id];
  }
  return {
    t: parte,
    id: id,
    r: (parte === 'acc' ? DATOS.acc || {} : parte === 'com' ? DATOS.com : DATOS.pin)[id],
  };
}

export function nombreDe(cosa) {
  const objeto = queEs(cosa);
  if (objeto.r) {
    return objeto.r[0];
  } else {
    return 'objeto';
  }
}

/* Lo que vale una cosa, en Mitopuntos. Un accesorio con marcas (añejado, con bitácora) vale más por lo que ha vivido. Las
   marcas son de un solo ejemplar: con dos iguales no se sabe cuál es cuál, y los dos valen lo de catálogo. */
export function valorDe(clave) {
  const cosa = queEs(clave);
  const valor = cosa.r ? Math.max(1000, cosa.t === 'acc' ? cosa.r[2] : cosa.t === 'com' ? cosa.r[5] : cosa.r[1]) : 1000;
  if (clave.slice(0, 4) !== 'acc:' || !partida) {
    return valor;
  }
  const id = clave.slice(4);
  const mas = tesorosHistoria(id).masValor;
  return mas && tesorosEjemplares(id) === 1 ? Math.round((valor * (100 + mas)) / 10000) * 100 : valor;
}

/* El dibujo grande de un objeto de colección. */
const archivoDe = id => `img/objetos/arte/${id}.webp`;

/* Un objeto en chico: su casilla en la hoja de dibujos o, si JROV aprobó uno nuevo, ese. */
export function icono(tipo, id, ancho = 48) {
  return casilla(tipo, id, veces => `${veces * ancho}px`);
}

/* La casilla de un objeto, al tamaño que diga ``por``: recibe cuántas casillas y contesta la medida para la hoja de estilos. */
function casilla(tipo, id, por) {
  const hoja = DATOS.hojas && DATOS.hojas[tipo];
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : DATOS[tipo] || {})[id];
  const medida = `width:${por(1)};height:${por(1)}`;
  if (!hoja || !objeto) {
    return `<span class="ico" style="${medida}"></span>`;
  }
  const caja = `<span class="ico" role="img" aria-label="${escapa(objeto[0])}" data-de="${tipo}:${escapa(id)}" style="${medida};`;
  const nuevo = tipo === 'acc' && dibujoNuevo(archivoDe(id));
  if (nuevo) {
    return `${caja}background:url(${nuevo}) center/contain no-repeat"></span>`;
  }
  const cuantos = objeto.length;
  const suHoja = objeto[cuantos - 3];
  const columna = objeto[cuantos - 2];
  const fila = objeto[cuantos - 1];
  return `${caja}background-image:url(img/objetos/${hoja.pre}-${suHoja}.webp);background-size:${por(hoja.cols)} auto;background-position:${por(-columna)} ${por(-fila)}"></span>`;
}

/* Un objeto sin marco, con la luz de su rareza detrás: así se ve en las tarjetas. Mide lo que diga --lado en la hoja de estilos,
   de modo que cada pantalla y cada densidad lo acomoda sin volver a pintarlo. */
export function pieza(tipo, id) {
  return conSuLuz(tipo, id, casilla(tipo, id, porLado));
}

/* El mismo objeto para las ventanas: si tiene dibujo propio, ese, que es el que aguanta verse en grande. */
export function piezaEnGrande(tipo, id) {
  return tipo === 'acc' ? conSuLuz(tipo, id, dibujoDeCerca(id)) : pieza(tipo, id);
}

export function piezaDe(cosa) {
  const objeto = queEs(cosa);
  return pieza(objeto.t, objeto.id);
}

const porLado = veces => `calc(var(--lado)*${veces})`;

function conSuLuz(tipo, id, dibujo) {
  return piezaCon(dibujo, nivelDeRareza(tipo, id));
}

/* La misma luz detrás de un dibujo que no está en el catálogo, como los cofres del Baúl de las mareas. */
export function piezaCon(dibujo, rareza = 0) {
  return `<div class="pieza" data-rz="${rareza}"><span class="pieza-luz" aria-hidden="true"></span>${dibujo}</div>`;
}

/* Un objeto de colección mirado de cerca: su dibujo grande y, detrás, la luz que lo rodea si la tiene. Sin ``lado`` mide lo que
   diga --lado donde se ponga. */
export function dibujoDeCerca(id, lado) {
  const nuevo = dibujoNuevo(archivoDe(id));
  if (!CON_DIBUJO_PROPIO[id] && !nuevo) {
    return casilla('acc', id, lado ? veces => `${veces * lado}px` : porLado);
  }
  /* la luz se pintó con la silueta del dibujo de antes: con uno nuevo no coincide */
  const [izquierda, arriba, ancho, alto] = (!nuevo && RESPLANDORES[id]) || [];
  const luz = ancho
    ? `<img class="luz" src="img/objetos/fx/${id}.webp" alt="" style="left:${izquierda}%;top:${arriba}%;width:${ancho}%;height:${alto}%">`
    : '';
  return `<span class="de-cerca${luz ? ' con-luz' : ''}"${lado ? ` style="--lado:${lado}px"` : ''}><span>${luz}<img src="${archivoDe(id)}" alt="${escapa(DATOS.acc[id][0])}"></span></span>`;
}

export function iconoDe(cosa, ancho) {
  const objeto = queEs(cosa);
  return icono(objeto.t, objeto.id, ancho);
}

export function tiene(suPartida, cosa) {
  const objeto = queEs(cosa);
  if (objeto.t === 'acc') {
    return suPartida.owned.indexOf(objeto.id) >= 0;
  } else if (objeto.t === 'com') {
    return (suPartida.inv[objeto.id] | 0) > 0;
  } else {
    return (suPartida.brushes[objeto.id] | 0) > 0;
  }
}

export function quita(suPartida, cosa) {
  const objeto = queEs(cosa);
  if (objeto.t === 'acc') {
    const lugar = suPartida.owned.indexOf(objeto.id);
    if (lugar < 0) {
      return false;
    } else {
      suPartida.owned.splice(lugar, 1);
      suPartida.galeria = suPartida.galeria.filter(cada => cada !== objeto.id);
      return true;
    }
  }
  const mochila = objeto.t === 'com' ? suPartida.inv : suPartida.brushes;
  if (mochila[objeto.id] > 0) {
    mochila[objeto.id]--;
    if (mochila[objeto.id] <= 0) {
      delete mochila[objeto.id];
    }
    return true;
  } else {
    return false;
  }
}

export function da(suPartida, cosa) {
  const objeto = queEs(cosa);
  if (objeto.t === 'acc') {
    if (suPartida.owned.indexOf(objeto.id) >= 0) {
      return false;
    } else {
      suPartida.owned.push(objeto.id);
      return true;
    }
  }
  const mochila = objeto.t === 'com' ? suPartida.inv : suPartida.brushes;
  mochila[objeto.id] = (mochila[objeto.id] | 0) + 1;
  return true;
}

export function todoLoQueTiene(suPartida) {
  const lista = [];
  suPartida.owned.forEach(accesorio => {
    if (DATOS.acc && DATOS.acc[accesorio]) {
      lista.push([`acc:${accesorio}`, 1]);
    }
  });
  for (const clave in suPartida.inv) {
    if (suPartida.inv[clave] > 0 && DATOS.com[clave]) {
      lista.push([`com:${clave}`, suPartida.inv[clave]]);
    }
  }
  for (const brushe in suPartida.brushes) {
    if (suPartida.brushes[brushe] > 0 && DATOS.pin[brushe]) {
      lista.push([`pin:${brushe}`, suPartida.brushes[brushe]]);
    }
  }
  return lista;
}

export const RAREZAS = ['Normal', 'Poco común', 'Raro', 'Muy raro', 'Legendario'];

export function pedazoDe(clave) {
  const plato = DATOS.platoDe && DATOS.platoDe[clave];
  if (!plato) {
    return null;
  }
  for (let premios = DATOS.platos[plato][1], cuenta = 0; cuenta < premios.length; cuenta++) {
    if (premios[cuenta][0] === clave) {
      return {
        plato: plato,
        tier: premios[cuenta][1],
      };
    }
  }
  return null;
}

/* { nombre, nivel (0 a 4), clase } de lo que tiene rareza: todos los accesorios, los pedazos de platillo gigante y los
   manjares de leyenda. Las demás comidas y los pinceles no tienen: null. */
export function rarezaDe(tipo, id) {
  const pedazo = tipo === 'com' ? pedazoDe(id) : null;
  const nombre = tipo === 'acc' ? DATOS.acc[id][3] : COMIDAS_ESPECIALES[id] ? 'Ultra legendario' : '';
  if (!pedazo && !nombre) return null;
  const nivel = pedazo ? pedazo.tier : nivelPorNombre(nombre);
  return { nombre: pedazo ? RAREZAS[nivel] : nombre, nivel, clase: `rz${nivel}` };
}

/* Qué tan raro es algo, de 0 a 4. Las comidas de siempre y los pinceles no llevan rareza escrita: la da su precio. */
const PRECIO_POR_NIVEL = { com: [3000, 4000], pin: [20000, 60000, 150000, 300000] };

export function nivelDeRareza(tipo, id) {
  const pedazo = tipo === 'com' ? pedazoDe(id) : null;
  if (pedazo) {
    return Math.min(4, pedazo.tier);
  }
  if (tipo === 'acc') {
    return nivelPorNombre(((DATOS.acc || {})[id] || [])[3]);
  }
  const objeto = (DATOS[tipo] || {})[id] || [];
  const precio = objeto[tipo === 'com' ? 5 : 1] | 0;
  return (PRECIO_POR_NIVEL[tipo] || []).filter(desde => precio >= desde).length;
}

export function nivelPorNombre(nombre) {
  nombre = String(nombre || '');
  if (/Legend|nico/.test(nombre)) {
    return 4;
  } else if (/Muy raro|Súper|Mega|Ultra|Mágico/.test(nombre)) {
    return 3;
  } else if (/Raro/.test(nombre)) {
    return 2;
  } else if (/Poco/.test(nombre)) {
    return 1;
  } else {
    return 0;
  }
}

export function regalaObjetoDeColeccion() {
  const lista = (DATOS.mision || []).filter(cada => partida.owned.indexOf(cada) < 0);
  if (!lista.length) {
    return null;
  }
  const uno = lista[Math.floor(Math.random() * lista.length)];
  partida.owned.push(uno);
  if (DATOS.acc && DATOS.acc[uno]) {
    return DATOS.acc[uno][0];
  } else {
    return 'un objeto de colección';
  }
}

export function comidaAlAzar(azar, sirve) {
  const claves = Object.keys(DATOS.com).filter(
    clave =>
      (!sirve || sirve(clave)) &&
      (!DATOS.platoDe || !DATOS.platoDe[clave]) &&
      !{
        ambrosia: 1,
        nectar: 1,
        pz_omelette_oro: 1,
        pz_gelatina_oro: 1,
        pz_sopa_luna: 1,
        pz_pan_oro: 1,
      }[clave],
  );
  return claves[Math.floor((azar || Math.random)() * claves.length)];
}

export function comidasDeTienda() {
  return Object.keys(DATOS.com).filter(clave => !DATOS.platoDe || !DATOS.platoDe[clave]);
}

export function nombreDeComida(clave) {
  return (DATOS.com[clave] || [clave])[0];
}

export function cosasEnFrase(lista) {
  return (lista || []).map(uno => `${uno.n} × ${nombreDeComida(uno.o)}`).join(', ');
}

export function comidasDePremio() {
  return Object.keys(DATOS.com).filter(
    clave =>
      (!DATOS.platoDe || !DATOS.platoDe[clave]) && !/^pz_/.test(clave) && clave !== 'ambrosia' && clave !== 'nectar',
  );
}

export function comidaODePremio(id, azar) {
  if (DATOS.com[id]) {
    return id;
  } else {
    return comidasDePremio()[Math.floor((azar || Math.random)() * comidasDePremio().length)];
  }
}

export function guardaEnLaMochila(comida, cuantas = 1) {
  partida.inv[comida] = (partida.inv[comida] | 0) + cuantas;
}

/* Una comida cualquiera, ya en la mochila. Contesta cuál fue. */
export function ganaUnaComida(azar) {
  const comida = comidaAlAzar(azar);
  guardaEnLaMochila(comida);
  return comida;
}
