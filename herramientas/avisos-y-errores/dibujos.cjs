/* Convierte los dibujos de los estados (dibujos/*.svg) en las imágenes que usa el sitio (img/estados/*.webp).

   Uso:  NODE_PATH=/opt/node-tools/node_modules node dibujos.cjs

   Cada .svg pone al lado de un Mitpet de JROV, sin tocar su dibujo, lo que explica qué está pasando. Se dibujan al
   doble de su tamaño (240 × 180 en la página) para que se vean nítidos en pantallas finas. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ORIGEN = path.join(__dirname, 'dibujos');
const SITIO = path.resolve(__dirname, '../..');
const DESTINO = path.join(SITIO, 'img', 'estados');
const ANCHO = 480, ALTO = 360, CALIDAD = 0.86;

/* El .svg con sus imágenes dentro: así el lienzo lo puede exportar. */
function conSusImagenes(archivo) {
  return fs.readFileSync(path.join(ORIGEN, archivo), 'utf8').replace(/href="(\.\.[^"]+)"/g, (todo, ruta) =>
    `href="data:image/webp;base64,${fs.readFileSync(path.resolve(ORIGEN, ruta)).toString('base64')}"`);
}

async function dibuja(pagina, svg) {
  const datos = await pagina.evaluate(async ({ svg, ancho, alto, calidad }) => {
    const imagen = new Image();
    imagen.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await imagen.decode();
    const lienzo = Object.assign(document.createElement('canvas'), { width: ancho, height: alto });
    lienzo.getContext('2d').drawImage(imagen, 0, 0, ancho, alto);
    return lienzo.toDataURL('image/webp', calidad);
  }, { svg, ancho: ANCHO, alto: ALTO, calidad: CALIDAD });
  return Buffer.from(datos.split(',')[1], 'base64');
}

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  fs.mkdirSync(DESTINO, { recursive: true });
  for (const archivo of fs.readdirSync(ORIGEN).filter((nombre) => nombre.endsWith('.svg')).sort()) {
    const imagen = await dibuja(pagina, conSusImagenes(archivo));
    fs.writeFileSync(path.join(DESTINO, archivo.replace(/\.svg$/, '.webp')), imagen);
    console.log(`${archivo}: ${Math.round(imagen.length / 1024)} KB`);
  }
  await navegador.close();
})();
