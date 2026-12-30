/* Pinta los dibujos sueltos de la Trenza (recursos/dibujos/) con los mismos hilos de su página: el icono y lo que llevan dos de
   sus medallas. Solo hace falta si cambian aquí o en recursos/trenza/dibujo.js; después, el paso «dibujos» los lleva al sitio.

     NODE_PATH=$(npm root -g) node herramientas/trenza/pinta-dibujos.mjs */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORES, GRUESO, LISTON, elCordon, elMono, enSvg, laPunta, unTramo } from './recursos/trenza/dibujo.js';
import { HILOS } from './recursos/trenza/reglas.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const CALIDAD = 0.94, GIRO = 24;

/** Un pedazo de trenza atado en las dos orillas, con las puntas sueltas. `amarra` va encima, en el centro. */
function unPedazoAtado(lado, amarra = '') {
  const medio = lado / 2, ancho = lado * 0.66, alto = lado * 0.6, arriba = lado * 0.2, abajo = arriba + alto, girado = `transform="rotate(${GIRO} ${medio} ${medio})"`;
  const puntas = (y, hacia) => HILOS.map((hilo, lugar) => {
    const lleva = [0, 1, -1][lugar], largo = lado * 0.1 * hacia;
    return elCordon(`M${medio + lleva * ancho * 0.1} ${y}q${lleva * lado * 0.02} ${largo * 0.6} ${lleva * lado * 0.1} ${largo}`, ancho * GRUESO, COLORES[hilo]);
  }).join('');
  const lazo = (y) => `<rect x="${medio - ancho * 0.28}" y="${y - lado * 0.045}" width="${ancho * 0.56}" height="${lado * 0.085}" rx="${lado * 0.035}" fill="${LISTON.hilo}" stroke="${LISTON.orilla}" stroke-width="3"/>`;
  return enSvg(lado, lado, `<g ${girado} stroke-linecap="round">${puntas(arriba, -1)}${puntas(abajo, 1)}</g><g ${girado}><svg x="${medio - ancho / 2}" y="${arriba}" width="${ancho}" height="${alto}">${unTramo({ ancho, alto, junta: 0.16 })}</svg>${lazo(arriba)}${lazo(abajo)}</g>${amarra}`);
}

const DIBUJOS = {
  'ic/trenza': [160, 160, unPedazoAtado(160)],
  'ui/log-nudos': [176, 176, unPedazoAtado(176, elMono(88, 84, 1.5))],
  'ui/log-cabos': [160, 176, laPunta({ ancho: 160, alto: 176 })],
};

const navegador = await chromium.launch(), pagina = await navegador.newPage();
for (const [nombre, [ancho, alto, svg]] of Object.entries(DIBUJOS)) {
  const enBase64 = await pagina.evaluate(async ([dibujo, anchoDelLienzo, altoDelLienzo, calidad]) => {
    const imagen = new Image();
    imagen.src = `data:image/svg+xml,${encodeURIComponent(dibujo)}`;
    await imagen.decode();
    const lienzo = Object.assign(document.createElement('canvas'), { width: anchoDelLienzo, height: altoDelLienzo });
    lienzo.getContext('2d').drawImage(imagen, 0, 0, anchoDelLienzo, altoDelLienzo);
    return lienzo.toDataURL('image/webp', calidad).split(',')[1];
  }, [svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), ancho, alto, CALIDAD]);
  const archivo = fileURLToPath(new URL(`./recursos/dibujos/${nombre}.webp`, import.meta.url));
  mkdirSync(dirname(archivo), { recursive: true });
  writeFileSync(archivo, Buffer.from(enBase64, 'base64'));
}
await navegador.close();
