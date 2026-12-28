/* La partida en localStorage: se guarda en partes, cada una firmada para notar si se editó fuera del juego. */
import { almacen, ES_PARTE, MARCA_DE_COMPRIMIDO } from '../nucleo/almacen.js';
import { huellaDe } from '../nucleo/numeros.js';
import { comprime, descomprime } from './compresion.js';

export function firmaDe(suPartida, id) {
  const firma = suPartida.firma;
  delete suPartida.firma;
  const huella = huellaDe(`mitopia-firma|${id}|${JSON.stringify(suPartida)}`);
  if (firma !== undefined) {
    suPartida.firma = firma;
  }
  return huella;
}

export const PARTES = {
  pets: ['pets', 'active'],
  inv: ['owned', 'inv', 'brushes', 'cajaFuerte', 'galeria'],
  tienda: ['tienda'],
};

export const firmasDePartes = {};
const PARTE_DE = Object.fromEntries(
  Object.entries(PARTES).flatMap(([parte, campos]) => campos.map(campo => [campo, parte])),
);

export function leePartidaDe(id) {
  const texto = `mitopia_v1:${id}`;
  const crudo = almacen.raw(texto);
  if (crudo == null) {
    return null;
  }
  let datos;
  try {
    datos = JSON.parse(crudo);
  } catch (error) {
    return null;
  }
  if (!datos || typeof datos !== 'object') {
    return null;
  }
  let cambio = false;
  const firmas = (firmasDePartes[id] = {});
  if (!datos.partes) {
    if (datos.firma && datos.firma !== firmaDe(datos, id)) {
      cambio = true;
    }
    firmas.viejo = 1;
  } else {
    const firmasPuestas = datos._f;
    delete datos._f;
    const principal = JSON.stringify(datos);
    if (firmasPuestas !== huellaDe(`p|${id}|core|${principal}`)) {
      cambio = true;
    }
    firmas.core = principal;
    for (const parte in PARTES) {
      const suCrudo = almacen.raw(`${texto}:${parte}`);
      if (suCrudo != null) {
        let deLaParte;
        try {
          deLaParte = JSON.parse(suCrudo);
        } catch (error) {
          cambio = true;
          continue;
        }
        const firmaPuesta = deLaParte._f;
        delete deLaParte._f;
        const suTexto = JSON.stringify(deLaParte);
        if (firmaPuesta !== huellaDe(`p|${id}|${parte}|${suTexto}`)) {
          cambio = true;
        }
        firmas[parte] = suTexto;
        for (const clave in deLaParte) {
          datos[clave] = deLaParte[clave];
        }
      }
    }
  }
  delete datos.firma;
  if (cambio) {
    datos.__alt = 1;
  }
  return datos;
}

export function escribePartidaDe(id, suPartida) {
  const texto = `mitopia_v1:${id}`;
  const firmas = (firmasDePartes[id] ||= {});
  const datos = {
    partes: 1,
  };
  const tabla = {};
  let todoBien = true;
  for (const clave in suPartida) {
    if (clave !== '__alt' && clave !== 'firma' && clave !== '_f') {
      if (PARTE_DE[clave]) {
        (tabla[PARTE_DE[clave]] = tabla[PARTE_DE[clave]] || {})[clave] = suPartida[clave];
      } else {
        datos[clave] = suPartida[clave];
      }
    }
  }
  for (const parte in PARTES) {
    const datosDeLaParte = tabla[parte];
    if (!datosDeLaParte) {
      if (firmas[parte] != null) {
        borraEnCrudo(`${texto}:${parte}`);
        delete firmas[parte];
      }
      continue;
    }
    const suTexto = JSON.stringify(datosDeLaParte);
    if (suTexto !== firmas[parte]) {
      const valor = JSON.parse(suTexto);
      valor._f = huellaDe(`p|${id}|${parte}|${suTexto}`);
      todoBien = escribeEnCrudo(`${texto}:${parte}`, valor) && todoBien;
      firmas[parte] = suTexto;
    }
  }
  const principal = JSON.stringify(datos);
  if (principal !== firmas.core || firmas.viejo) {
    const firmada = JSON.parse(principal);
    firmada._f = huellaDe(`p|${id}|core|${principal}`);
    todoBien = escribeEnCrudo(texto, firmada) && todoBien;
    firmas.core = principal;
    delete firmas.viejo;
  }
  return todoBien;
}

export function escribeEnCrudo(clave, valor) {
  try {
    let texto = JSON.stringify(valor);
    if (ES_PARTE.test(clave) && valor && typeof valor === 'object' && texto.length > 1200) {
      const comprimido = comprime(texto);
      if (comprimido.length < texto.length * 0.85 && descomprime(comprimido) === texto) {
        texto = MARCA_DE_COMPRIMIDO + comprimido;
      }
    }
    localStorage.setItem(clave, texto);
    return true;
  } catch (error) {
    return false;
  }
}

export function borraEnCrudo(clave) {
  try {
    localStorage.removeItem(clave);
  } catch (error) {}
}

export function escribePartidaAjena(id, suPartida) {
  if (!firmasDePartes[id]) {
    leePartidaDe(id);
  }
  return escribePartidaDe(id, suPartida);
}
