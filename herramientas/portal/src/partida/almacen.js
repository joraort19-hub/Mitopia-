import { almacen, ES_PARTE, MARCA_DE_COMPRIMIDO } from '../nucleo/almacen.js';
import { huellaDe } from '../nucleo/numeros.js';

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
    const otroTexto = JSON.stringify(datos);
    if (firmasPuestas !== huellaDe(`p|${id}|core|${otroTexto}`)) {
      cambio = true;
    }
    firmas.core = otroTexto;
    for (const parte in PARTES) {
      const suCrudo = almacen.raw(`${texto}:${parte}`);
      if (suCrudo != null) {
        let otroDatos;
        try {
          otroDatos = JSON.parse(suCrudo);
        } catch (error) {
          cambio = true;
          continue;
        }
        const firmaPuesta = otroDatos._f;
        delete otroDatos._f;
        const esteTexto = JSON.stringify(otroDatos);
        if (firmaPuesta !== huellaDe(`p|${id}|${parte}|${esteTexto}`)) {
          cambio = true;
        }
        firmas[parte] = esteTexto;
        for (const clave in otroDatos) {
          datos[clave] = otroDatos[clave];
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
    const otroTexto = JSON.stringify(datosDeLaParte);
    if (otroTexto !== firmas[parte]) {
      const valor = JSON.parse(otroTexto);
      valor._f = huellaDe(`p|${id}|${parte}|${otroTexto}`);
      todoBien = escribeEnCrudo(`${texto}:${parte}`, valor) && todoBien;
      firmas[parte] = otroTexto;
    }
  }
  const esteTexto = JSON.stringify(datos);
  if (esteTexto !== firmas.core || firmas.viejo) {
    const otroValor = JSON.parse(esteTexto);
    otroValor._f = huellaDe(`p|${id}|core|${esteTexto}`);
    todoBien = escribeEnCrudo(texto, otroValor) && todoBien;
    firmas.core = esteTexto;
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

export function comprime(texto) {
  const octetos = unescape(encodeURIComponent(texto));
  const mapa = new Map();
  let cuenta = 256;
  let html = '';
  const lista = [];
  let otroCuenta;
  let codigo;
  for (otroCuenta = 0; otroCuenta < octetos.length; otroCuenta++) {
    codigo = octetos.charAt(otroCuenta);
    const suma = html + codigo;
    if (suma.length === 1 || mapa.has(suma)) {
      html = suma;
    } else {
      lista.push(html.length === 1 ? html.charCodeAt(0) : mapa.get(html));
      if (cuenta < 65536) {
        mapa.set(suma, cuenta++);
      }
      html = codigo;
    }
  }
  if (html !== '') {
    lista.push(html.length === 1 ? html.charCodeAt(0) : mapa.get(html));
  }
  let trozo = '';
  let esteCuenta = 0;
  let cuentaDeAqui = 0;
  function escribe(valor) {
    esteCuenta = esteCuenta * 65536 + valor;
    cuentaDeAqui += 16;
    while (cuentaDeAqui >= 15) {
      const bit = Math.pow(2, cuentaDeAqui - 15);
      const entero = Math.floor(esteCuenta / bit);
      trozo += String.fromCharCode(entero + 32);
      esteCuenta -= entero * bit;
      cuentaDeAqui -= 15;
    }
  }
  escribe(Math.floor(lista.length / 65536));
  escribe(lista.length % 65536);
  otroCuenta = 0;
  for (; otroCuenta < lista.length; otroCuenta++) {
    escribe(lista[otroCuenta]);
  }
  if (cuentaDeAqui > 0) {
    trozo += String.fromCharCode(Math.floor(esteCuenta * Math.pow(2, 15 - cuentaDeAqui)) + 32);
  }
  return trozo;
}

export function descomprime(texto) {
  let cuenta = 0;
  let otroCuenta = 0;
  let esteCuenta = 0;
  function lee() {
    while (otroCuenta < 16) {
      cuenta = cuenta * 32768 + (texto.charCodeAt(esteCuenta++) - 32);
      otroCuenta += 15;
    }
    const bit = Math.pow(2, otroCuenta - 16);
    const entero = Math.floor(cuenta / bit);
    cuenta -= entero * bit;
    otroCuenta -= 16;
    return entero;
  }
  const suma = lee() * 65536 + lee();
  const lista = [];
  let cuentaDeAqui = 256;
  let cuenta2;
  const otroLista = [];
  let entrada;
  let salida;
  let clave;
  if (!suma) {
    return '';
  }
  clave = lee();
  entrada = String.fromCharCode(clave);
  otroLista.push(entrada);
  cuenta2 = 1;
  for (; cuenta2 < suma; cuenta2++) {
    clave = lee();
    if (clave < 256) {
      salida = String.fromCharCode(clave);
    } else if (lista[clave] !== undefined) {
      salida = lista[clave];
    } else if (clave === cuentaDeAqui) {
      salida = entrada + entrada.charAt(0);
    } else {
      throw new Error('lz');
    }
    otroLista.push(salida);
    if (cuentaDeAqui < 65536) {
      lista[cuentaDeAqui++] = entrada + salida.charAt(0);
    }
    entrada = salida;
  }
  return decodeURIComponent(escape(otroLista.join('')));
}
