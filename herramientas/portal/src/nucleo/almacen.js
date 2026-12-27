/* localStorage y sessionStorage sin sustos: si el navegador no deja guardar, el portal sigue. */
import {
  borraEnCrudo,
  escribeEnCrudo,
  escribePartidaDe,
  firmasDePartes,
  leePartidaDe,
  PARTES,
} from '../partida/almacen.js';
import { descomprime } from '../partida/compresion.js';

const ES_PARTIDA = /^mitopia_v1:[^:]+$/;
export const ES_PARTE = /^mitopia_v1:[^:]+:[a-z]+$/;
export const MARCA_DE_COMPRIMIDO = '\x01Z';

export const almacen = {
  get: function (clave, siNoHay) {
    if (ES_PARTIDA.test(clave)) {
      const suPartida = leePartidaDe(clave.slice(11));
      return suPartida == null ? siNoHay : suPartida;
    }
    try {
      const guardado = localStorage.getItem(clave);
      return guardado == null ? siNoHay : JSON.parse(guardado);
    } catch (error) {
      return siNoHay;
    }
  },
  set: function (clave, suPartida) {
    if (ES_PARTIDA.test(clave) && suPartida && typeof suPartida === 'object') {
      return escribePartidaDe(clave.slice(11), suPartida);
    }
    return escribeEnCrudo(clave, suPartida);
  },
  raw: function (clave) {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado && guardado.indexOf(MARCA_DE_COMPRIMIDO) === 0
        ? descomprime(guardado.slice(MARCA_DE_COMPRIMIDO.length))
        : guardado;
    } catch (error) {
      return null;
    }
  },
  del: function (clave) {
    if (ES_PARTIDA.test(clave)) {
      for (const parte in PARTES) {
        borraEnCrudo(`${clave}:${parte}`);
      }
      delete firmasDePartes[clave.slice(11)];
    }
    borraEnCrudo(clave);
  },
};

export const almacenDePestana = {
  get: function (clave) {
    try {
      return sessionStorage.getItem(clave);
    } catch (error) {
      return null;
    }
  },
  set: function (clave, valor) {
    try {
      sessionStorage.setItem(clave, valor);
    } catch (error) {}
  },
  del: function (clave) {
    try {
      sessionStorage.removeItem(clave);
    } catch (error) {}
  },
};
