/* Los retratos ya dibujados se guardan en IndexedDB para no repetirlos; los más viejos salen cuando son muchos. */
import { almacen } from '../nucleo/almacen.js';

export const enMemoria = {};
export const pendientes = {};
let laBase = null;

export function borraElAlmacenDeAntes() {
  try {
    for (let indice = localStorage.length - 1; indice >= 0; indice--) {
      const clave = localStorage.key(indice);
      if (clave && (clave.indexOf('mitopia_arte:') === 0 || clave === 'mitopia_arte_idx')) {
        localStorage.removeItem(clave);
      }
    }
  } catch (error) {}
}

function abreLaBase() {
  return (
    laBase ||
    ((laBase = new Promise(listo => {
      try {
        const puerta =
          (function () {
            try {
              indexedDB.deleteDatabase('mitopia_arte');
            } catch (error) {}
          })() || indexedDB.open('mitopia_arte2', 1);
        puerta.onupgradeneeded = () => {
          puerta.result.createObjectStore('r');
        };
        puerta.onsuccess = () => {
          listo(puerta.result);
        };
        puerta.onerror = () => {
          listo(null);
        };
      } catch (error) {
        listo(null);
      }
    })),
    laBase)
  );
}

export function leeRetrato(clave) {
  return abreLaBase().then(respuesta => {
    if (respuesta) {
      return new Promise(listo => {
        try {
          const pedido = respuesta.transaction('r').objectStore('r').get(clave);
          pedido.onsuccess = () => {
            listo(pedido.result || null);
          };
          pedido.onerror = () => {
            listo(null);
          };
        } catch (error) {
          listo(null);
        }
      });
    } else {
      return null;
    }
  });
}

export function guardaRetrato(clave, imagen) {
  return abreLaBase().then(respuesta => {
    if (respuesta) {
      try {
        respuesta.transaction('r', 'readwrite').objectStore('r').put(imagen, clave);
      } catch (error) {}
    }
  });
}

function borraRetrato(clave) {
  abreLaBase().then(respuesta => {
    if (respuesta) {
      try {
        respuesta.transaction('r', 'readwrite').objectStore('r').delete(clave);
      } catch (error) {}
    }
  });
}

export function svgAImagen(svg, lado) {
  return new Promise(listo => {
    const imagen = new Image();
    imagen.onload = () => {
      try {
        const lienzo = document.createElement('canvas');
        lienzo.width = lienzo.height = lado;
        lienzo.getContext('2d').drawImage(imagen, 0, 0, lado, lado);
        lienzo.toBlob(
          clave => {
            listo(clave);
          },
          'image/webp',
          0.9,
        );
      } catch (error) {
        listo(null);
      }
    };
    imagen.onerror = () => {
      listo(null);
    };
    imagen.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

export function aDireccion(imagen) {
  if (typeof imagen === 'string') {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(imagen)}`;
  } else {
    return URL.createObjectURL(imagen);
  }
}

const INDICE_DE_RETRATOS = 'mitopia_arte_idx3';

export function anotaElUso(clave) {
  const tabla = almacen.get(INDICE_DE_RETRATOS, {}) || {};
  const entero = Math.floor(Date.now() / 86400000);
  if (tabla[clave] !== entero) {
    tabla[clave] = entero;
    let claves = Object.keys(tabla);
    claves.forEach(clave => {
      if (entero - tabla[clave] > 30) {
        borraRetrato(clave);
        borraRetrato(`${clave}:s`);
        delete tabla[clave];
      }
    });
    claves = Object.keys(tabla).sort((una, otra) => tabla[una] - tabla[otra]);
    while (claves.length > 90) {
      const masVieja = claves.shift();
      borraRetrato(masVieja);
      borraRetrato(`${masVieja}:s`);
      delete tabla[masVieja];
    }
    almacen.set(INDICE_DE_RETRATOS, tabla);
  }
}
