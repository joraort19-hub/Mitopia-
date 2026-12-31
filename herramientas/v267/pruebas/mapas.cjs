// Prueba de punta a punta de los mapas con profundidad, con el sitio tal como se publica.
// Cada mapa:
//   · enciende su lienzo justo encima de la ilustración, sin estorbar los toques;
//   · con el ratón quieto, lo vivo se mueve (un río, una bandera) y un letrero no; al mover el ratón, lo lejano se desplaza;
//   · tocar un edificio sigue llevando a su página.
// El del Centro de Mitopía, además, porque el guion es el mismo en todos:
//   · con «Acercar», el lienzo crece con la ilustración y la sigue cubriendo;
//   · al cambiar de tamaño, el lienzo no se queda en negro ni un cuadro;
//   · con «menos movimiento», o si el aparato ya se vio lento, no hay lienzo: queda la imagen de siempre.
//
//   NODE_PATH=<donde esté playwright> node mapas.cjs [mapa…]        (sin nombres, los diez)
const fs = require('fs');
const path = require('path');
const { ORIGEN, abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

// De cada mapa, en las medidas de su ilustración base (las de los <area>), trozos [x0, y0, x1, y1]:
//   vivo      algo que se mueve solo;
//   lejos     algo con dibujo en el plano del fondo, que se desplaza al mover el ratón;
//   edificio  el que se toca para probar que los toques pasan: su letrero es el que no debe moverse.
const MAPAS = {
  isla: { vivo: [603, 500, 643, 524], lejos: [176, 14, 230, 80], edificio: 'banco.html' },
  mundo: { vivo: [640, 95, 716, 148], lejos: [560, 40, 620, 84], edificio: 'ciudad-draco.html' },
  aurora: { vivo: [832, 295, 872, 385], lejos: [180, 14, 240, 60], edificio: 'cielo.html?en=aurora-mirador-de-auroras' },
  caldera: { vivo: [700, 470, 742, 520], lejos: [430, 40, 478, 90], edificio: 'comedor.html?en=caldera-cafe-de-lava' },
  cempasuchil: { vivo: [420, 130, 540, 210], lejos: [560, 24, 618, 82], edificio: 'comedor.html?hoja=pan&en=cempasuchil-panaderia-calabaza' },
  coralina: { vivo: [202, 556, 254, 632], lejos: [490, 60, 560, 106], edificio: 'comedor.html?hoja=sopa&en=coralina-fonda-de-las-algas' },
  draco: { vivo: [452, 330, 486, 396], lejos: [220, 50, 345, 172], edificio: 'puesto.html?en=draco-forja-de-cristales' },
  dulce: { vivo: [400, 440, 470, 500], lejos: [555, 24, 680, 70], edificio: 'comedor.html?hoja=gelatina&en=dulce-museo-de-gelatina' },
  heroes: { vivo: [185, 155, 240, 195], lejos: [250, 24, 300, 90], edificio: 'biblioteca.html?en=heroes-templo-de-las-musas' },
  oasis: { vivo: [860, 430, 940, 490], lejos: [150, 20, 246, 90], edificio: 'puesto.html?en=oasis-bazar-del-oasis' },
};
const CENTRO = [240, 180, 720, 540];               // un trozo grande de la isla: ahí un pixel de desplazamiento casi no pesa
const ACERCAR = '#isla-zoom';                      // el botón que agranda el mapa dentro de su cuadro
const SE_NOTA = 3;                                 // diferencia media por color (de 0 a 255) que ya es movimiento
const MOMENTOS = 4;                                // veces que se mira si lo vivo se movió, cada medio segundo
const QUIETO = 1;                                  // por debajo de esto, la imagen no cambió
const PARECIDO = 25;                               // por debajo de esto, el lienzo muestra la ilustración (en negro pasaría de 100)
const LENTO = 'mapa-vivo:lento';                   // lo que mapa-vivo.js anota en sessionStorage cuando el aparato no puede
// El 3D por software de las pruebas va lento, y un mapa que va lento se apaga solo: aquí se le sube el límite.
const SIN_PRISA = { 'mapa-vivo.js': (codigo) => {
  if (!codigo.includes('lento: 0.07')) throw new Error('mapa-vivo.js ya no trae el límite de lentitud que esta prueba cambia');
  return codigo.replace('lento: 0.07', 'lento: 9');
} };
// Sobre el mapa solo va la luz de la zona que se toca; se oculta para medir nada más el lienzo.
const SOLO_EL_LIENZO = '.mapa>:not(.lienzo),.lienzo>:not(img,map,.mapa-vivo){display:none!important}';

const RECETAS = path.join(__dirname, '..', '..', 'mapa-vivo');
const recetaDe = (mapa) => JSON.parse(fs.readFileSync(path.join(RECETAS, mapa + '.json'), 'utf8'));
const ANCHO_BASE = 960;                            // todas las ilustraciones base miden lo mismo de ancho

const fallas = [];
let revisando = '';                                // el mapa que se está revisando, para decir en cuál falló
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(`${revisando}: ${queSeEsperaba}`); };

/** La caja en pantalla de un trozo del mapa dado en medidas de la base. */
function enPantalla(marco, [x0, y0, x1, y1]) {
  const escala = marco.width / ANCHO_BASE;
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

/** Abre la página de un mapa con cuenta y espera a que su lienzo esté encendido, sin nada más moviéndose encima. */
async function abreElMapa(navegador, mapa) {
  const abierta = await abrePagina(navegador, recetaDe(mapa).pagina, { ancho: 1300, alto: 950, estado: cuentaDePrueba(), retoca: SIN_PRISA });
  await abierta.pagina.waitForSelector('.mapa[data-vivo-listo]', { timeout: 30000 });
  await apartaLosAvisos(abierta.pagina);
  await abierta.pagina.addStyleTag({ content: SOLO_EL_LIENZO });
  await centraElMapa(abierta.pagina);
  return abierta;
}

const marcoDelMapa = (pagina) => pagina.locator('.mapa img[usemap]').boundingBox();

/** Un mapa cualquiera: el lienzo en su lugar, lo vivo se mueve, el letrero no, lo lejano se desplaza y los toques pasan. */
async function cobraVida(navegador, mapa) {
  const { vivo, lejos, edificio } = MAPAS[mapa];
  const abierta = await abreElMapa(navegador, mapa), { pagina } = abierta;

  const puesto = await comoQuedaElLienzo(pagina);
  revisa(puesto.pegado && puesto.desfase < 1, 'el lienzo va justo encima de la ilustración: ' + JSON.stringify(puesto));
  revisa(puesto.toques === 'none' && puesto.oculto === 'true', 'el lienzo no recibe toques ni lo anuncia el lector de pantalla');
  revisa(puesto.puntos > 300, 'el lienzo tiene tamaño');

  const marco = await marcoDelMapa(pagina), letrero = await letreroDe(pagina, edificio);
  const centro = { x: marco.x + marco.width / 2, y: marco.y + marco.height / 2 };

  // Con el ratón quieto en el centro: lo vivo se mueve y el letrero no.
  await posaElRaton(pagina, centro);
  await pagina.waitForTimeout(1200);
  await posaElRaton(pagina, centro);
  // Lo vivo va y viene: se compara con varios momentos, por si en uno de ellos pasa cerca de donde empezó.
  const antes = { vivo: await foto(pagina, enPantalla(marco, vivo)), letrero: await foto(pagina, enPantalla(marco, letrero)) };
  let seMueve = 0, firme = 0;
  for (let vez = 0; vez < MOMENTOS && seMueve <= SE_NOTA; vez++) {
    await pagina.waitForTimeout(500);
    await posaElRaton(pagina, centro);
    seMueve = Math.max(seMueve, await diferencia(pagina, antes.vivo, await foto(pagina, enPantalla(marco, vivo))));
    firme = Math.max(firme, await diferencia(pagina, antes.letrero, await foto(pagina, enPantalla(marco, letrero))));
  }
  revisa(seMueve > SE_NOTA, `lo vivo se mueve solo (cambió ${seMueve.toFixed(1)})`);
  revisa(firme < QUIETO, `un letrero no se mueve con el ratón quieto (cambió ${firme.toFixed(1)})`);

  // Al llevar el ratón de un lado al otro, lo lejano se desplaza.
  await pagina.mouse.move(marco.x + marco.width * 0.04, centro.y);
  await pagina.waitForTimeout(1200);
  const aLaIzquierda = await foto(pagina, enPantalla(marco, lejos));
  await pagina.mouse.move(marco.x + marco.width * 0.96, centro.y);
  await pagina.waitForTimeout(1200);
  const desplazado = await diferencia(pagina, aLaIzquierda, await foto(pagina, enPantalla(marco, lejos)));
  revisa(desplazado > SE_NOTA, `lo lejano se desplaza al mover el ratón (cambió ${desplazado.toFixed(1)})`);

  revisa(await pagina.$('.mapa-vivo'), 'el lienzo sigue encendido');
  await llevaA(pagina, edificio);
  revisa(abierta.errores.length === 0, 'mapa con profundidad sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
  return { seMueve, firme, desplazado };
}

/** Tocar un edificio en el mapa lleva a su página. */
async function llevaA(pagina, edificio) {
  await centraElMapa(pagina);
  const marco = await marcoDelMapa(pagina);
  const zona = await pagina.evaluate((destino) => {
    const rectas = Array.from(document.querySelectorAll(`area[href="${destino}"]`)).filter((area) => area.shape === 'rect');
    return rectas[rectas.length - 1].coords.split(',').map(Number);
  }, edificio);
  const puerta = enPantalla(marco, zona);
  await pagina.mouse.click(puerta.x + puerta.width / 2, puerta.y + puerta.height / 2);
  await pagina.waitForURL(`${ORIGEN}/${edificio}`, { timeout: 10000 }).catch(() => { /* lo dice la revisión de abajo */ });
  revisa(pagina.url() === `${ORIGEN}/${edificio}`, 'tocar un edificio lleva a su página: ' + pagina.url());
}

/** «Acercar» agranda la ilustración dentro de su cuadro y el lienzo crece con ella; «Alejar» lo deja como estaba. */
async function alAcercar(navegador) {
  const abierta = await abreElMapa(navegador, 'isla'), { pagina } = abierta;
  const puesto = await comoQuedaElLienzo(pagina);
  await pagina.click(ACERCAR);
  await pagina.waitForTimeout(1200);
  const acercado = await comoQuedaElLienzo(pagina);
  revisa(acercado.pegado && acercado.desfase < 1 && acercado.puntos > puesto.puntos, 'con «Acercar», el lienzo crece con la ilustración: ' + JSON.stringify(acercado));
  await pagina.click(ACERCAR);
  await pagina.waitForTimeout(1200);
  const alejado = await comoQuedaElLienzo(pagina);
  revisa(alejado.pegado && alejado.desfase < 1 && alejado.puntos === puesto.puntos, 'con «Alejar», el lienzo vuelve a su tamaño: ' + JSON.stringify(alejado));
  revisa(abierta.errores.length === 0, 'al acercar, sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

/** Cambiar de tamaño borra un lienzo: mapa-vivo.js lo pinta en el acto, sin esperar al cuadro que sigue. */
async function alCambiarDeTamano(navegador) {
  const isla = await abrePagina(navegador, recetaDe('isla').pagina, { ancho: 1300, alto: 950, estado: cuentaDePrueba(), retoca: SIN_PRISA });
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
  const isla = await abrePagina(navegador, recetaDe('isla').pagina, { estado: cuentaDePrueba() });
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
  const pedidos = process.argv.slice(2), mapas = pedidos.length ? pedidos : Object.keys(MAPAS);
  const navegador = await abreNavegador();
  try {
    for (const mapa of mapas) {
      revisando = mapa;
      const medido = await cobraVida(navegador, mapa);
      console.log(`${mapa}: lo vivo ${medido.seMueve.toFixed(1)} · el letrero ${medido.firme.toFixed(1)} · lo lejano ${medido.desplazado.toFixed(1)}`);
    }
    if (mapas.includes('isla')) {
      revisando = 'isla';
      await alAcercar(navegador);
      await alCambiarDeTamano(navegador);
      await quedaLaImagen(navegador, 'con «menos movimiento»', (pagina) => pagina.emulateMedia({ reducedMotion: 'reduce' }));
      await quedaLaImagen(navegador, 'en un aparato que ya se vio lento', (pagina) => pagina.evaluate((aviso) => sessionStorage.setItem(aviso, '1'), LENTO));
    }
  } catch (error) {
    fallas.push(`${revisando}: ${String(error).slice(0, 400)}`);
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : `OK: ${mapas.length} mapas con profundidad`);
  process.exit(fallas.length ? 1 : 0);
})();
