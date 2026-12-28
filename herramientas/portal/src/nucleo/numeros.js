/* Cifras, azar que se repite (el mismo texto da siempre la misma suerte) y huellas cortas. */
export function acota(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

export function miles(numero) {
  return Number(numero || 0).toLocaleString('es-MX');
}

export function enteroAlAzar(minimo, maximo) {
  return minimo + Math.floor(Math.random() * (maximo - minimo + 1));
}

export function azarDe(texto) {
  let cuenta = 2166136261;
  for (let lugar = 0; lugar < texto.length; lugar++) {
    cuenta ^= texto.charCodeAt(lugar);
    cuenta = Math.imul(cuenta, 16777619);
  }
  return function () {
    cuenta = Math.imul(cuenta ^ (cuenta >>> 15), 2246822507);
    cuenta = Math.imul(cuenta ^ (cuenta >>> 13), 3266489909);
    cuenta ^= cuenta >>> 16;
    return (cuenta >>> 0) / 4294967296;
  };
}

export function huellaDe(texto) {
  let cuenta = 2166136261;
  let segunda = -1623754710;
  for (let lugar = 0; lugar < texto.length; lugar++) {
    const codigo = texto.charCodeAt(lugar);
    cuenta = Math.imul(cuenta ^ codigo, 16777619);
    segunda = Math.imul(segunda ^ codigo, 2246822519);
  }
  return `0000000${(cuenta >>> 0).toString(16)}`.slice(-8) + `0000000${(segunda >>> 0).toString(16)}`.slice(-8);
}

export function unoDe(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

export function masMitopuntos(monto) {
  return `+${miles(monto)} MP`;
}

export function dosCifras(numero) {
  return `0${numero}`.slice(-2);
}

/* El mismo hash FNV-1a que usa el servidor: la hora dorada y los viajeros coinciden en los dos lados */
export function huellaFnv(texto) {
  let cuenta = 2166136261;
  for (let lugar = 0; lugar < texto.length; lugar++) {
    cuenta = Math.imul(cuenta ^ texto.charCodeAt(lugar), 16777619) >>> 0;
  }
  return cuenta;
}
