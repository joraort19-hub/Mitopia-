const sha256 = (() => {
  const a = new Uint32Array([
    1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080,
    310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078,
    604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671,
    3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051,
    2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909,
    275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222,
    2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298,
  ]);
  const e = new Uint32Array(64);
  return t => {
    const cuantos = t.length;
    const r = ((cuantos + 9 + 63) >> 6) << 6;
    const octetos = new Uint8Array(r);
    octetos.set(t);
    octetos[cuantos] = 128;
    const i = cuantos * 8;
    octetos[r - 4] = i >>> 24;
    octetos[r - 3] = i >>> 16;
    octetos[r - 2] = i >>> 8;
    octetos[r - 1] = i;
    octetos[r - 5] = Math.floor(i / 4294967296);
    let cuenta = 1779033703;
    let otroCuenta = 3144134277;
    let esteCuenta = 1013904242;
    let cuentaDeAqui = 2773480762;
    let cuenta2 = 1359893119;
    let cuenta3 = 2600822924;
    let cuenta4 = 528734635;
    let m = 1541459225;
    for (let j = 0; j < r; j += 64) {
      for (let cuenta = 0; cuenta < 16; cuenta++) {
        e[cuenta] =
          (octetos[j + cuenta * 4] << 24) |
          (octetos[j + cuenta * 4 + 1] << 16) |
          (octetos[j + cuenta * 4 + 2] << 8) |
          octetos[j + cuenta * 4 + 3];
      }
      for (let cuenta = 16; cuenta < 64; cuenta++) {
        const V = e[cuenta - 15];
        const P = e[cuenta - 2];
        e[cuenta] =
          ((((V >>> 7) | (V << 25)) ^ ((V >>> 18) | (V << 14)) ^ (V >>> 3)) +
            e[cuenta - 7] +
            (((P >>> 17) | (P << 15)) ^ ((P >>> 19) | (P << 13)) ^ (P >>> 10)) +
            e[cuenta - 16]) |
          0;
      }
      let suma = cuenta;
      let E = otroCuenta;
      let w = esteCuenta;
      let k = cuentaDeAqui;
      let otroSuma = cuenta2;
      let H = cuenta3;
      let B = cuenta4;
      let J = m;
      for (let cuenta = 0; cuenta < 64; cuenta++) {
        const esteSuma =
          (J +
            (((otroSuma >>> 6) | (otroSuma << 26)) ^
              ((otroSuma >>> 11) | (otroSuma << 21)) ^
              ((otroSuma >>> 25) | (otroSuma << 7))) +
            ((otroSuma & H) ^ (~otroSuma & B)) +
            a[cuenta] +
            e[cuenta]) |
          0;
        const sumaDeAqui =
          ((((suma >>> 2) | (suma << 30)) ^ ((suma >>> 13) | (suma << 19)) ^ ((suma >>> 22) | (suma << 10))) +
            ((suma & E) ^ (suma & w) ^ (E & w))) |
          0;
        J = B;
        B = H;
        H = otroSuma;
        otroSuma = (k + esteSuma) | 0;
        k = w;
        w = E;
        E = suma;
        suma = (esteSuma + sumaDeAqui) | 0;
      }
      cuenta = (cuenta + suma) | 0;
      otroCuenta = (otroCuenta + E) | 0;
      esteCuenta = (esteCuenta + w) | 0;
      cuentaDeAqui = (cuentaDeAqui + k) | 0;
      cuenta2 = (cuenta2 + otroSuma) | 0;
      cuenta3 = (cuenta3 + H) | 0;
      cuenta4 = (cuenta4 + B) | 0;
      m = (m + J) | 0;
    }
    const otroOctetos = new Uint8Array(32);
    [cuenta, otroCuenta, esteCuenta, cuentaDeAqui, cuenta2, cuenta3, cuenta4, m].forEach((cada, indice) => {
      otroOctetos[indice * 4] = cada >>> 24;
      otroOctetos[indice * 4 + 1] = cada >>> 16;
      otroOctetos[indice * 4 + 2] = cada >>> 8;
      otroOctetos[indice * 4 + 3] = cada;
    });
    return otroOctetos;
  };
})();

const aBytes = a => new TextEncoder().encode(a);
const aHex = a => [...a].map(cada => cada.toString(16).padStart(2, '0')).join('');

export function derivaLaClave(clave, sal, pimienta, vueltas) {
  let r = sha256(aBytes(`${pimienta}|${clave}|${sal}`));
  const o = aBytes(pimienta);
  const octetos = new Uint8Array(32 + o.length);
  octetos.set(o, 32);
  for (let cuenta = 0; cuenta < vueltas; cuenta++) {
    octetos.set(r, 0);
    r = sha256(octetos);
  }
  return aHex(r);
}
