/* SHA-256 (FIPS 180-4) escrito aquí porque se repite decenas de miles de veces seguidas para derivar una clave, y con
   crypto.subtle cada vuelta sería una promesa. La prueba lo compara con el de Node. */
const BLOQUE = 64;

/* Los primeros bits de las raíces cúbicas y cuadradas de los primeros números primos. */
const RONDAS = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
  0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
  0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
  0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
]);
const INICIO = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

const palabras = new Uint32Array(BLOQUE);

function gira(valor, bits) {
  return (valor >>> bits) | (valor << (32 - bits));
}

/* El mensaje, un bit encendido, ceros hasta completar bloques y, al final, cuántos bits medía. */
function enBloques(octetos) {
  const relleno = new Uint8Array(Math.ceil((octetos.length + 9) / BLOQUE) * BLOQUE);
  relleno.set(octetos);
  relleno[octetos.length] = 0x80;
  const bits = octetos.length * 8;
  for (let lugar = 1, resto = bits; resto > 0; lugar++, resto = Math.floor(resto / 256)) {
    relleno[relleno.length - lugar] = resto % 256;
  }
  return relleno;
}

function preparaLasPalabras(relleno, bloque) {
  for (let i = 0, de = bloque; i < 16; i++, de += 4) {
    palabras[i] = (relleno[de] << 24) | (relleno[de + 1] << 16) | (relleno[de + 2] << 8) | relleno[de + 3];
  }
  for (let i = 16; i < BLOQUE; i++) {
    const antes = palabras[i - 15];
    const luego = palabras[i - 2];
    palabras[i] =
      (gira(antes, 7) ^ gira(antes, 18) ^ (antes >>> 3)) +
      palabras[i - 7] +
      (gira(luego, 17) ^ gira(luego, 19) ^ (luego >>> 10)) +
      palabras[i - 16];
  }
}

export function sha256(octetos) {
  const relleno = enBloques(octetos);
  const estado = Int32Array.from(INICIO);
  for (let bloque = 0; bloque < relleno.length; bloque += BLOQUE) {
    preparaLasPalabras(relleno, bloque);
    let a = estado[0];
    let b = estado[1];
    let c = estado[2];
    let d = estado[3];
    let e = estado[4];
    let f = estado[5];
    let g = estado[6];
    let h = estado[7];
    for (let i = 0; i < BLOQUE; i++) {
      const uno = (h + (gira(e, 6) ^ gira(e, 11) ^ gira(e, 25)) + ((e & f) ^ (~e & g)) + RONDAS[i] + palabras[i]) | 0;
      const dos = ((gira(a, 2) ^ gira(a, 13) ^ gira(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + uno) | 0;
      d = c;
      c = b;
      b = a;
      a = (uno + dos) | 0;
    }
    estado[0] += a;
    estado[1] += b;
    estado[2] += c;
    estado[3] += d;
    estado[4] += e;
    estado[5] += f;
    estado[6] += g;
    estado[7] += h;
  }
  const huella = new Uint8Array(32);
  for (let i = 0; i < 32; i++) huella[i] = estado[i >> 2] >>> (24 - 8 * (i & 3));
  return huella;
}

/* La clave derivada de una contraseña, en hexadecimal: la primera huella se vuelve a pasar, con la pimienta detrás,
   tantas vueltas como se pidan. Cambiar esto dejaría sin entrar a las cuentas que ya existen. */
export function derivaLaClave(contrasena, sal, pimienta, vueltas) {
  const enOctetos = texto => new TextEncoder().encode(texto);
  const cola = enOctetos(pimienta);
  const mezcla = new Uint8Array(32 + cola.length);
  mezcla.set(cola, 32);
  let huella = sha256(enOctetos(`${pimienta}|${contrasena}|${sal}`));
  for (let vuelta = 0; vuelta < vueltas; vuelta++) {
    mezcla.set(huella);
    huella = sha256(mezcla);
  }
  return Array.from(huella, octeto => octeto.toString(16).padStart(2, '0')).join('');
}
