/* Compresión LZW para que las partes grandes de una partida quepan en localStorage: códigos de 16 bits, empaquetados de
   15 en 15 dentro de cada letra (con 32 de más, para no caer en las letras de control). */
const PRIMER_CODIGO = 256;
const CODIGOS = 65536;
const POR_LETRA = 15;
const DESDE_LA_LETRA = 32;

/* Junta números de 16 bits en letras de 15. */
function empaquetador() {
  let letras = '';
  let resto = 0;
  let bits = 0;
  return {
    mete(valor) {
      resto = resto * CODIGOS + valor;
      for (bits += 16; bits >= POR_LETRA; bits -= POR_LETRA) {
        const peso = 2 ** (bits - POR_LETRA);
        const letra = Math.floor(resto / peso);
        letras += String.fromCharCode(letra + DESDE_LA_LETRA);
        resto -= letra * peso;
      }
    },
    acaba() {
      return bits ? letras + String.fromCharCode(resto * 2 ** (POR_LETRA - bits) + DESDE_LA_LETRA) : letras;
    },
  };
}

function desempaquetador(letras) {
  let lugar = 0;
  let resto = 0;
  let bits = 0;
  return function saca() {
    for (; bits < 16; bits += POR_LETRA) {
      resto = resto * 2 ** POR_LETRA + (letras.charCodeAt(lugar++) - DESDE_LA_LETRA);
    }
    bits -= 16;
    const peso = 2 ** bits;
    const valor = Math.floor(resto / peso);
    resto -= valor * peso;
    return valor;
  };
}

export function comprime(texto) {
  const letras = unescape(encodeURIComponent(texto));
  const diccionario = new Map();
  const codigos = [];
  const codigoDe = trozo => (trozo.length === 1 ? trozo.charCodeAt(0) : diccionario.get(trozo));
  let trozo = '';
  for (const letra of letras) {
    const masLargo = trozo + letra;
    if (masLargo.length === 1 || diccionario.has(masLargo)) {
      trozo = masLargo;
      continue;
    }
    codigos.push(codigoDe(trozo));
    const nuevo = PRIMER_CODIGO + diccionario.size;
    if (nuevo < CODIGOS) diccionario.set(masLargo, nuevo);
    trozo = letra;
  }
  if (trozo) codigos.push(codigoDe(trozo));

  const paquete = empaquetador();
  paquete.mete(Math.floor(codigos.length / CODIGOS));
  paquete.mete(codigos.length % CODIGOS);
  codigos.forEach(paquete.mete);
  return paquete.acaba();
}

export function descomprime(comprimido) {
  const saca = desempaquetador(comprimido);
  const cuantos = saca() * CODIGOS + saca();
  const diccionario = [];
  const salida = [];
  let anterior = '';
  for (let vez = 0; vez < cuantos; vez++) {
    const codigo = saca();
    const nuevo = PRIMER_CODIGO + diccionario.length;
    let trozo = codigo < PRIMER_CODIGO ? String.fromCharCode(codigo) : diccionario[codigo - PRIMER_CODIGO];
    if (trozo === undefined && codigo === nuevo) trozo = anterior + anterior[0];
    if (trozo === undefined) throw new Error('La partida guardada no se pudo descomprimir.');
    salida.push(trozo);
    if (anterior && nuevo < CODIGOS) diccionario.push(anterior + trozo[0]);
    anterior = trozo;
  }
  return decodeURIComponent(escape(salida.join('')));
}
