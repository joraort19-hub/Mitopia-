import { escapa } from '../nucleo/dom.js';
import { DATOS } from '../nucleo/pagina.js';
import { partida } from './partida.js';
import { tesorosEjemplares, tesorosHistoria } from '../tesoros/tesoros.js';

export function queEs(cosa) {
  const parte = cosa.slice(0, 3);
  let otroParte = cosa.slice(4);
  if (parte === 'pin' && DATOS.pinM && DATOS.pinM[otroParte]) {
    otroParte = DATOS.pinM[otroParte];
  }
  return {
    t: parte,
    id: otroParte,
    r: (parte === 'acc' ? DATOS.acc || {} : parte === 'com' ? DATOS.com : DATOS.pin)[otroParte],
  };
}

export function nombreDe(cosa) {
  const otroCosa = queEs(cosa);
  if (otroCosa.r) {
    return otroCosa.r[0];
  } else {
    return 'objeto';
  }
}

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

export function icono(tipo, id, ancho) {
  const hoja = DATOS.hojas && DATOS.hojas[tipo];
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : DATOS[tipo] || {})[id];
  if (!hoja || !objeto) {
    return `<span class="ico" style="width:${ancho || 48}px;height:${ancho || 48}px"></span>`;
  }
  ancho = ancho || 48;
  const cuantos = objeto.length;
  const suHoja = objeto[cuantos - 3];
  const columna = objeto[cuantos - 2];
  const fila = objeto[cuantos - 1];
  return `<span class="ico" role="img" aria-label="${escapa(objeto[0])}" style="width:${ancho}px;height:${ancho}px;background-image:url(img/objetos/${hoja.pre}-${suHoja}.webp);background-size:${hoja.cols * ancho}px auto;background-position:-${columna * ancho}px -${fila * ancho}px"></span>`;
}

export function iconoDe(cosa, ancho) {
  const otroCosa = queEs(cosa);
  return icono(otroCosa.t, otroCosa.id, ancho);
}

export function tiene(suPartida, cosa) {
  const otroCosa = queEs(cosa);
  if (otroCosa.t === 'acc') {
    return suPartida.owned.indexOf(otroCosa.id) >= 0;
  } else if (otroCosa.t === 'com') {
    return (suPartida.inv[otroCosa.id] | 0) > 0;
  } else {
    return (suPartida.brushes[otroCosa.id] | 0) > 0;
  }
}

export function quita(suPartida, cosa) {
  const otroCosa = queEs(cosa);
  if (otroCosa.t === 'acc') {
    const lugar = suPartida.owned.indexOf(otroCosa.id);
    if (lugar < 0) {
      return false;
    } else {
      suPartida.owned.splice(lugar, 1);
      suPartida.galeria = suPartida.galeria.filter(cada => cada !== otroCosa.id);
      return true;
    }
  }
  const mochila = otroCosa.t === 'com' ? suPartida.inv : suPartida.brushes;
  if (mochila[otroCosa.id] > 0) {
    mochila[otroCosa.id]--;
    if (mochila[otroCosa.id] <= 0) {
      delete mochila[otroCosa.id];
    }
    return true;
  } else {
    return false;
  }
}

export function da(suPartida, cosa) {
  const otroCosa = queEs(cosa);
  if (otroCosa.t === 'acc') {
    if (suPartida.owned.indexOf(otroCosa.id) >= 0) {
      return false;
    } else {
      suPartida.owned.push(otroCosa.id);
      return true;
    }
  }
  const mochila = otroCosa.t === 'com' ? suPartida.inv : suPartida.brushes;
  mochila[otroCosa.id] = (mochila[otroCosa.id] | 0) + 1;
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
  const otroClave = DATOS.platoDe && DATOS.platoDe[clave];
  if (!otroClave) {
    return null;
  }
  for (let premios = DATOS.platos[otroClave][1], cuenta = 0; cuenta < premios.length; cuenta++) {
    if (premios[cuenta][0] === clave) {
      return {
        plato: otroClave,
        tier: premios[cuenta][1],
      };
    }
  }
  return null;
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
