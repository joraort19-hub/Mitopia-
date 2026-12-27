// Prueba de punta a punta de los mapas con profundidad (v25.8), con el sitio tal como se publica:
//   · el mapa del Centro de Mitopía enciende su lienzo justo encima de la ilustración, sin estorbar los toques;
//   · con el ratón quieto, el río corre y un letrero no se mueve; al mover el ratón, el cielo se desplaza;
//   · con «Acercar», el lienzo crece con la ilustración y la sigue cubriendo;
//   · tocar un edificio sigue llevando a su página;
//   · al cambiar de tamaño, el lienzo no se queda en negro ni un cuadro;
//   · con «menos movimiento», o si el aparato ya se vio lento, no hay lienzo: queda la imagen de siempre.
//
//   NODE_PATH=<donde esté playwright> node mapas.cjs
const { ORIGEN, abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const PAGINA = 'isla.html';
const BASE = { ancho: 960, alto: 720 };           // las medidas de la ilustración base: las de los <area>
// Trozos del mapa, en esas medidas: [x0, y0, x1, y1].
const RIO = [603, 500, 643, 524];
const GLOBO = [176, 14, 230, 80];
const CENTRO = [240, 180, 720, 540];               // un trozo grande: ahí un pixel de desplazamiento casi no pesa
const EDIFICIO = 'banco.html';                     // el que se toca para probar que los toques pasan
const ACERCAR = '#isla-zoom';                      // el botón que agranda el mapa dentro de su cuadro
const SE_NOTA = 3;                                 // diferencia media por color (de 0 a 255) que ya es movimiento
const QUIETO = 1;                                  // por debajo de esto, la imagen no cambió
const PARECIDO = 25;                               // por debajo de esto, el lienzo muestra la ilustración (en negro pasaría de 100)
const LENTO = 'mapa-vivo:lento';                   // lo que mapa-vivo.js anota en sessionStorage cuando el aparato no puede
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

/** Deja el mapa a la vista: las fotos y los toques van por coordenadas de la pantalla. */
const centraElMapa = (pagina) => pagina.evaluate(() => document.querySelector('.mapa').scrollIntoView({ block: 'center' }));

/**
 * Deja el ratón en ese punto como recién llegado. Tras 2.5 s sin moverse (VAIVEN.espera en mapa-vivo.js) el mapa
 * vuelve a su vaivén, y una foto lenta puede caer después: antes de cada medida «con el ratón quieto» se renueva.
 */
async function posaElRaton(pagina, punto) {
  await pagina.mouse.move(punto.x + 1, punto.y);
  await pagina.mouse.move(punto.x, punto.y);
}

/** El interior del letrero de un edificio, en medidas de la base: lo dice su zona en la página. */
function letreroDe(pagina, destino) {
  return pagina.evaluate((href) => {
    const [x, y, ancho, alto] = document.querySelector(`area[href="${href}"]`).dataset.etq.split('|').map(Number);
    return [x + 8, y + 5, x + ancho - 8, y + alto - 5];
  }, destino);
}

/** Dónde quedó el lienzo respecto a la ilustración, y cuántos puntos tiene de ancho. */
function comoQuedaElLienzo(pagina) {
  return pagina.evaluate(() => {
    const ilustracion = document.querySelector('.mapa img[usemap]'), lienzo = document.querySelector('.mapa-vivo');
    if (!lienzo) return { pegado: false };
    const a = ilustracion.getBoundingClientRect(), b = lienzo.getBoundingClientRect();
    return {
      pegado: ilustracion.nextElementSibling === lienzo,
      desfase: Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.width - b.width), Math.abs(a.height - b.height)),
      toques: getComputedStyle(lienzo).pointerEvents, oculto: lienzo.getAttribute('aria-hidden'), puntos: lienzo.width,
    };
  });
}

async function conProfundidad(navegador) {
  const isla = await abrePagina(navegador, PAGINA, { ancho: 1300, alto: 950, estado: cuentaDePrueba() });
  const { pagina } = isla;
  await pagina.waitForSelector('.mapa[data-vivo-listo]', { timeout: 30000 });
  await apartaLosAvisos(pagina);
  await pagina.addStyleTag({ content: SOLO_EL_LIENZO });
  await centraElMapa(pagina);

  const puesto = await comoQuedaElLienzo(pagina);
  revisa(puesto.pegado && puesto.desfase < 1, 'el lienzo va justo encima de la ilustración: ' + JSON.stringify(puesto));
  revisa(puesto.toques === 'none' && puesto.oculto === 'true', 'el lienzo no recibe toques ni lo anuncia el lector de pantalla');
  revisa(puesto.puntos > 300, 'el lienzo tiene tamaño');

  let marco = await pagina.locator('.mapa img[usemap]').boundingBox();
  const letrero = await letreroDe(pagina, EDIFICIO);
  const centro = { x: marco.x + marco.width / 2, y: marco.y + marco.height / 2 };

  // Con el ratón quieto en el centro: el río corre y el letrero no se mueve.
  await posaElRaton(pagina, centro);
  await pagina.waitForTimeout(1200);
  await posaElRaton(pagina, centro);
  const antes = { rio: await foto(pagina, enPantalla(marco, RIO)), letrero: await foto(pagina, enPantalla(marco, letrero)) };
  await pagina.waitForTimeout(500);
  await posaElRaton(pagina, centro);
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

  // «Acercar» agranda la ilustración dentro de su cuadro: el lienzo crece con ella. «Alejar» lo deja como estaba.
  await pagina.click(ACERCAR);
  await pagina.waitForTimeout(1200);
  const acercado = await comoQuedaElLienzo(pagina);
  revisa(acercado.pegado && acercado.desfase < 1 && acercado.puntos > puesto.puntos, 'con «Acercar», el lienzo crece con la ilustración: ' + JSON.stringify(acercado));
  await pagina.click(ACERCAR);
  await pagina.waitForTimeout(1200);
  const alejado = await comoQuedaElLienzo(pagina);
  revisa(alejado.pegado && alejado.desfase < 1 && alejado.puntos === puesto.puntos, 'con «Alejar», el lienzo vuelve a su tamaño: ' + JSON.stringify(alejado));

  // Tocar un edificio sigue llevando a su página.
  await centraElMapa(pagina);
  marco = await pagina.locator('.mapa img[usemap]').boundingBox();
  const zona = await pagina.evaluate((destino) => document.querySelector(`area[href="${destino}"]`).coords.split(',').map(Number), EDIFICIO);
  const puerta = enPantalla(marco, zona);
  await pagina.mouse.click(puerta.x + puerta.width / 2, puerta.y + puerta.height / 2);
  await pagina.waitForURL(`${ORIGEN}/${EDIFICIO}`, { timeout: 10000 }).catch(() => { /* lo dice la revisión de abajo */ });
  revisa(pagina.url() === `${ORIGEN}/${EDIFICIO}`, 'tocar un edificio lleva a su página: ' + pagina.url());
  revisa(isla.errores.length === 0, 'mapa con profundidad sin errores: ' + isla.errores.join(' | '));
  await isla.cierra();
}

/** Cambiar de tamaño borra un lienzo: mapa-vivo.js lo pinta en el acto, sin esperar al cuadro que sigue. */
async function alCambiarDeTamano(navegador) {
  const isla = await abrePagina(navegador, PAGINA, { ancho: 1300, alto: 950, estado: cuentaDePrueba() });
  const { pagina } = isla;
  await pagina.clock.install();                    // el reloj de la página queda en manos de la prueba…
  await pagina.reload();
  await pagina.clock.runFor(1500);
  await pagina.waitForSelector('.mapa[data-vivo-listo]', { timeout: 30000 });
  await pagina.clock.pauseAt(await pagina.evaluate(() => Date.now() + 1000)); // …y aquí se detiene: no corre ni un cuadro más
  await apartaLosAvisos(pagina);
  await pagina.addStyleTag({ content: SOLO_EL_LIENZO });
  const antes = await comoQuedaElLienzo(pagina);

  await pagina.evaluate(() => { document.querySelector('.mapa').style.width = '80%'; });
  await centraElMapa(pagina);
  const marco = await pagina.locator('.mapa img[usemap]').boundingBox();
  const centro = enPantalla(marco, CENTRO);
  const conLienzo = await foto(pagina, centro);
  const despues = await comoQuedaElLienzo(pagina);
  await pagina.addStyleTag({ content: '.mapa-vivo{visibility:hidden}' });
  const cambio = await diferencia(pagina, conLienzo, await foto(pagina, centro));
  revisa(despues.puntos < antes.puntos, 'al angostar el mapa, el lienzo cambia de tamaño: ' + JSON.stringify([antes.puntos, despues.puntos]));
  revisa(cambio < PARECIDO, `recién cambiado de tamaño, el lienzo sigue pintado (se aparta ${cambio.toFixed(1)} de la ilustración)`);
  revisa(isla.errores.length === 0, 'al cambiar de tamaño, sin errores: ' + isla.errores.join(' | '));
  await isla.cierra();
}

/** Tras `prepara` y volver a cargar la página no debe haber lienzo: queda la imagen de siempre. */
async function quedaLaImagen(navegador, caso, prepara) {
  const isla = await abrePagina(navegador, PAGINA, { estado: cuentaDePrueba() });
  const { pagina } = isla;
  await prepara(pagina);
  await pagina.reload();
  await pagina.waitForSelector('.mapa img[usemap]');
  await pagina.waitForTimeout(1500);
  const estado = await pagina.evaluate(() => ({ lienzo: !!document.querySelector('.mapa-vivo'), ilustracion: document.querySelector('.mapa img[usemap]').naturalWidth > 0 }));
  revisa(!estado.lienzo && estado.ilustracion, caso + ' queda la imagen de siempre, sin lienzo');
  revisa(isla.errores.length === 0, caso + ', sin errores: ' + isla.errores.join(' | '));
  await isla.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    await conProfundidad(navegador);
    await alCambiarDeTamano(navegador);
    await quedaLaImagen(navegador, 'con «menos movimiento»', (pagina) => pagina.emulateMedia({ reducedMotion: 'reduce' }));
    await quedaLaImagen(navegador, 'en un aparato que ya se vio lento', (pagina) => pagina.evaluate((aviso) => sessionStorage.setItem(aviso, '1'), LENTO));
  } catch (error) {
    fallas.push(String(error).slice(0, 400));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: el mapa del Centro de Mitopía con profundidad, al cambiar de tamaño y cuando debe quedar la imagen');
  process.exit(fallas.length ? 1 : 0);
})();
