// Recorta de las ilustraciones de JROV el paisaje de cada carta.
//
//   node herramientas/copa/dibujos/pinta.cjs
//
// El paisaje es el campo de su tierra, entero y en chico, algo desenfocado para que el objeto se lea encima.
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador } = require('../../juegos3d/prueba/arnes.cjs');

const RAIZ = path.resolve(__dirname, '../../..'), SALIDA = path.join(__dirname, '../recursos/img');

/** Los campos del Duelo, leídos de su módulo (tesoros/campos.js). */
function losCampos() {
  const ventana = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '../../tesoros/recursos/tesoros/campos.js'), 'utf8'))(ventana);
  return ventana.MITOPIA_TESOROS.campos().CAMPOS;
}

const PAISAJE = { ancho: 320, alto: 180, calidad: 0.8, filtro: 'blur(1.4px) saturate(1.05) brightness(1.08)' };

const enDatos = (archivo) => `data:image/webp;base64,${fs.readFileSync(archivo).toString('base64')}`;

/** Dibuja esa imagen en un lienzo de ese tamaño y la devuelve en webp. */
async function enWebp(pagina, fuente, { ancho, alto, calidad, filtro }) {
  const datos = await pagina.evaluate(async ([src, w, h, q, filter]) => {
    const imagen = new Image();
    imagen.src = src;
    await imagen.decode();
    const lienzo = Object.assign(document.createElement('canvas'), { width: w, height: h }), pincel = lienzo.getContext('2d');
    pincel.filter = filter;
    pincel.imageSmoothingQuality = 'high';
    pincel.drawImage(imagen, 0, 0, w, h);
    return lienzo.toDataURL('image/webp', q);
  }, [fuente, ancho, alto, calidad, filtro]);
  return Buffer.from(datos.split(',')[1], 'base64');
}

(async () => {
  const navegador = await abreNavegador(), pagina = await navegador.newPage();
  for (const { clave, escena } of losCampos().filter((campo) => campo.clave)) {
    const datos = await enWebp(pagina, enDatos(path.join(RAIZ, 'img/interiores', `${escena}-640.webp`)), PAISAJE);
    fs.writeFileSync(path.join(SALIDA, `tierra-${clave}.webp`), datos);
    console.log(`tierra-${clave}.webp · ${Math.round(datos.length / 1024)} KB`);
  }
  await navegador.close();
})();
