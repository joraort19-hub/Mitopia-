// Prueba de punta a punta de los mapas con profundidad (v25.8), con el sitio tal como se publica:
//   · el mapa de la Isla enciende su lienzo justo encima de la ilustración, sin estorbar los toques;
//   · con el ratón quieto, el río corre y un letrero no se mueve; al mover el ratón, el cielo se desplaza;
//   · tocar un edificio sigue llevando a su página;
//   · con «menos movimiento» no hay lienzo: queda la imagen de siempre.
//
//   NODE_PATH=<donde esté playwright> node mapas.cjs
const { ORIGEN, abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const PAGINA = 'isla.html';
const BASE = { ancho: 960, alto: 720 };           // las medidas de la ilustración base: las de los <area>
// Trozos del mapa, en esas medidas: [x0, y0, x1, y1].
const RIO = [603, 500, 643, 524];
const GLOBO = [176, 14, 230, 80];
const EDIFICIO = 'banco.html';                     // el que se toca para probar que los toques pasan
const SE_NOTA = 3;                                 // diferencia media por color (de 0 a 255) que ya es movimiento
const QUIETO = 1;                                  // por debajo de esto, la imagen no cambió
// Lo demás que se mueve sobre el mapa (nubes, hojas, vecinos, humo, resalte de zonas) se oculta para medir solo el lienzo.
const SOLO_EL_LIENZO = '.vida238,.nube-i,.hojas-pp,.habitante,.humo,.luz,.animalito,.mi-cria{display:none!important}';

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

/** La caja en pantalla de un trozo del mapa dado en medidas de la base. */
function enPantalla(marco, [x0, y0, x1, y1]) {
  const escala = marco.width / BASE.ancho;
  return { x: marco.x + x0 * escala, y: marco.y + y0 * escala, width: (x1 - x0) * escala, height: (y1 - y0) * escala };
}

const foto = async (pagina, caja) => (await pagina.screenshot({ clip: caja, type: 'png' })).toString('base64');

/** Diferencia media por color, de 0 a 255, entre dos fotos del mismo tamaño. */
function diferencia(pagina, una, otra) {
  return pagina.evaluate(async ([a, b]) => {
    const puntos = async (png) => {
      const octetos = Uint8Array.from(atob(png), (letra) => letra.charCodeAt(0));
      const imagen = await createImageBitmap(new Blob([octetos], { type: 'image/png' }));
      const lienzo = new OffscreenCanvas(imagen.width, imagen.height), pincel = lienzo.getContext('2d');
      pincel.drawImage(imagen, 0, 0);
      return pincel.getImageData(0, 0, imagen.width, imagen.height).data;
    };
    const [de, a_] = [await puntos(a), await puntos(b)];
    let suma = 0;
    for (let i = 0; i < de.length; i += 4) suma += Math.abs(de[i] - a_[i]) + Math.abs(de[i + 1] - a_[i + 1]) + Math.abs(de[i + 2] - a_[i + 2]);
    return suma / (de.length / 4 * 3);
  }, [una, otra]);
}

async function conProfundidad(navegador) {
  const isla = await abrePagina(navegador, PAGINA, { ancho: 1300, alto: 950, estado: cuentaDePrueba() });
  const { pagina } = isla;
  await pagina.waitForSelector('.mapa[data-vivo-listo]', { timeout: 30000 });
  await apartaLosAvisos(pagina);
  await pagina.addStyleTag({ content: SOLO_EL_LIENZO });
  await pagina.evaluate(() => document.querySelector('.mapa').scrollIntoView({ block: 'center' }));

  const puesto = await pagina.evaluate(() => {
    const ilustracion = document.querySelector('.mapa img[usemap]'), lienzo = document.querySelector('.mapa-vivo');
    const a = ilustracion.getBoundingClientRect(), b = lienzo.getBoundingClientRect();
    return {
      pegado: ilustracion.nextElementSibling === lienzo,
      desfase: Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.width - b.width), Math.abs(a.height - b.height)),
      toques: getComputedStyle(lienzo).pointerEvents, oculto: lienzo.getAttribute('aria-hidden'), puntos: lienzo.width,
    };
  });
  revisa(puesto.pegado && puesto.desfase < 1, 'el lienzo va justo encima de la ilustración: ' + JSON.stringify(puesto));
  revisa(puesto.toques === 'none' && puesto.oculto === 'true', 'el lienzo no recibe toques ni lo anuncia el lector de pantalla');
  revisa(puesto.puntos > 300, 'el lienzo tiene tamaño');

  const marco = await pagina.locator('.mapa img[usemap]').boundingBox();
  const letrero = await pagina.evaluate((destino) => {
    const [x, y, ancho, alto] = document.querySelector(`area[href="${destino}"]`).dataset.etq.split('|').map(Number);
    return [x + 8, y + 5, x + ancho - 8, y + alto - 5];
  }, EDIFICIO);
  const centro = { x: marco.x + marco.width / 2, y: marco.y + marco.height / 2 };

  // Con el ratón quieto en el centro: el río corre y el letrero no se mueve.
  await pagina.mouse.move(centro.x, centro.y);
  await pagina.waitForTimeout(1200);
  const antes = { rio: await foto(pagina, enPantalla(marco, RIO)), letrero: await foto(pagina, enPantalla(marco, letrero)) };
  await pagina.waitForTimeout(500);
  const despues = { rio: await foto(pagina, enPantalla(marco, RIO)), letrero: await foto(pagina, enPantalla(marco, letrero)) };
  const corre = await diferencia(pagina, antes.rio, despues.rio), firme = await diferencia(pagina, antes.letrero, despues.letrero);
  revisa(corre > SE_NOTA, `el río corre (cambió ${corre.toFixed(1)})`);
  revisa(firme < QUIETO, `un letrero no se mueve con el ratón quieto (cambió ${firme.toFixed(1)})`);

  // Al llevar el ratón de un lado al otro, el cielo se desplaza.
  await pagina.mouse.move(marco.x + marco.width * 0.04, centro.y);
  await pagina.waitForTimeout(1200);
  const aLaIzquierda = await foto(pagina, enPantalla(marco, GLOBO));
  await pagina.mouse.move(marco.x + marco.width * 0.96, centro.y);
  await pagina.waitForTimeout(1200);
  const desplazado = await diferencia(pagina, aLaIzquierda, await foto(pagina, enPantalla(marco, GLOBO)));
  revisa(desplazado > SE_NOTA, `el cielo se desplaza al mover el ratón (cambió ${desplazado.toFixed(1)})`);

  // Tocar un edificio sigue llevando a su página.
  const zona = await pagina.evaluate((destino) => document.querySelector(`area[href="${destino}"]`).coords.split(',').map(Number), EDIFICIO);
  const puerta = enPantalla(marco, zona);
  await pagina.mouse.click(puerta.x + puerta.width / 2, puerta.y + puerta.height / 2);
  await pagina.waitForURL(`${ORIGEN}/${EDIFICIO}`, { timeout: 10000 }).catch(() => { /* lo dice la revisión de abajo */ });
  revisa(pagina.url() === `${ORIGEN}/${EDIFICIO}`, 'tocar un edificio lleva a su página: ' + pagina.url());
  revisa(isla.errores.length === 0, 'mapa con profundidad sin errores: ' + isla.errores.join(' | '));
  await isla.cierra();
}

async function conMenosMovimiento(navegador) {
  const isla = await abrePagina(navegador, PAGINA, { estado: cuentaDePrueba() });
  const { pagina } = isla;
  await pagina.emulateMedia({ reducedMotion: 'reduce' });
  await pagina.reload();
  await pagina.waitForSelector('.mapa img[usemap]');
  await pagina.waitForTimeout(1500);
  const estado = await pagina.evaluate(() => ({ lienzo: !!document.querySelector('.mapa-vivo'), ilustracion: document.querySelector('.mapa img[usemap]').naturalWidth > 0 }));
  revisa(!estado.lienzo && estado.ilustracion, 'con «menos movimiento» queda la imagen de siempre, sin lienzo');
  revisa(isla.errores.length === 0, 'con «menos movimiento», sin errores: ' + isla.errores.join(' | '));
  await isla.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    await conProfundidad(navegador);
    await conMenosMovimiento(navegador);
  } catch (error) {
    fallas.push(String(error).slice(0, 400));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: el mapa de la Isla con profundidad y con «menos movimiento»');
  process.exit(fallas.length ? 1 : 0);
})();
