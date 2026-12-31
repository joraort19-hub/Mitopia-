// Lo que se prometió en medidas: la cabecera cabe en dos renglones con los seis temas, ninguna letra mide menos de 14 px y una
// primera visita pesa la mitad que antes. Y en el celular más angosto ninguna página se desliza de lado.
//   node medidas.cjs [cabecera|letra|ancho|peso] [--parte 1/3]      sin decir cuál, las cuatro; con --parte se reparten páginas y anchos
const zlib = require('node:zlib');
const { abreNavegador, abrePagina, cuentaDePrueba, lasPaginas, ORIGEN } = require('../../juegos3d/prueba/arnes.cjs');

const TEMAS = ['bosque', 'nevada', 'cine', 'globos', 'maquinitas', 'retazos'];
const ANCHOS = [822, 900, 960, 1024, 1100, 1280, 1440, 1920];
const ALTO_MAXIMO = 180;                               // antes medía 460 px
const LETRA_MINIMA = 14;
const DE_UN_DIBUJO = '.copa-cartel';                   // el nombre pintado en el cartel, que crece con él; al lado se lee en su tamaño
// Lo que baja, en KB y como llega por la red, quien abre esa página por primera vez en un celular. Antes, la portada pesaba unos 6 MB.
const PESO_MAXIMO = { 'index.html': 1700, 'adoptar.html': 2100, 'mapa.html': 3400 };
const CELULAR = { ancho: 390, alto: 780, celular: true }, ANGOSTO = { ancho: 320, alto: 640, celular: true }, LAPTOP = { ancho: 1280, alto: 800 };
const A_LA_VEZ = 3;

const cual = ['cabecera', 'letra', 'ancho', 'peso'].filter((una) => !process.argv.slice(2).some((dicha) => /^[a-z]+$/.test(dicha)) || process.argv.includes(una));
const [parte, partes] = (process.argv[process.argv.indexOf('--parte') + 1 || Infinity] || '1/1').split('/').map(Number);
const deEstaParte = (lista) => lista.filter((_, lugar) => lugar % partes === parte - 1);
const sinDibujos = (contexto) => contexto.route(/\.(webp|png|avif|jpg)$/, (peticion) => peticion.abort());

/** Corre en la página: en qué falla la cabecera. */
function laCabecera(altoMaximo) {
  const caja = (selector) => document.querySelector(selector).getBoundingClientRect(), fallas = [];
  const partes = [...document.querySelectorAll('.jugador > *')].filter((una) => una.offsetParent && !una.matches('.necesidad')).map((una) => una.getBoundingClientRect());
  const nivel = document.querySelector('.jugador .quien > small'), menus = document.querySelector('#tira');
  if (caja('.estandarte').height > altoMaximo) fallas.push(`mide ${Math.round(caja('.estandarte').height)} px`);
  if (Math.max(...partes.map(({ top }) => top)) > Math.min(...partes.map(({ bottom }) => bottom))) fallas.push('quien juega ocupa dos renglones');
  if (caja('.logo').right > caja('.jugador').left + 1) fallas.push('el estandarte tapa a quien juega');
  if (menus.lastElementChild.getBoundingClientRect().right > menus.getBoundingClientRect().right) fallas.push('los menús se salen');
  if (document.documentElement.scrollWidth > innerWidth) fallas.push('la página se desliza de lado');
  if (nivel && nivel.offsetParent) {
    const letras = document.createRange();
    letras.selectNodeContents(nivel.firstChild);
    if (letras.getBoundingClientRect().right > nivel.getBoundingClientRect().right + 1) fallas.push('el nivel sale cortado');
  }
  return fallas;
}

/** Corre en la página: los textos a la vista con letra más chica que la mínima. */
function lasLetrasChicas([minima, deUnDibujo]) {
  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), chicas = new Set();
  while (textos.nextNode()) {
    const elemento = textos.currentNode.parentElement, dice = textos.currentNode.nodeValue.trim();
    if (!/[\p{L}\p{N}]/u.test(dice) || elemento.closest(`script, style, noscript, template, option, svg, ${deUnDibujo}`)) continue;
    if (!elemento.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const mide = parseFloat(getComputedStyle(elemento).fontSize);
    if (mide > 1 && mide < minima - 0.05) chicas.add(`${elemento.localName}.${[...(elemento.closest('[class]')?.classList || [])].join('.')} «${dice.slice(0, 30)}» (${mide.toFixed(1)} px)`);
  }
  return [...chicas];
}

/** Corre en la página: lo que se sale por la derecha y la ensancha. Lo que va dentro de una caja que se desliza sola no cuenta. */
function loQueSeSale() {
  const ancho = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= ancho) return [];
  const cabe = (elemento) => elemento.getBoundingClientRect().right <= ancho + 1;
  const suelto = (elemento) => { for (let caja = elemento.parentElement; caja && caja !== document.body; caja = caja.parentElement) if (getComputedStyle(caja).overflowX !== 'visible') return false; return true; };
  const salidos = [...document.querySelectorAll('body *')].filter((elemento) => elemento.checkVisibility() && !cabe(elemento) && suelto(elemento) && [...elemento.children].every(cabe));
  return salidos.slice(0, 3).map((elemento) => `${elemento.localName}.${[...(elemento.closest('[class]')?.classList || [])].join('.')} «${elemento.textContent.trim().slice(0, 30)}»`).concat(`mide ${document.documentElement.scrollWidth} px`);
}

const REVISA = {
  cabecera: (navegador) => deEstaParte(TEMAS.flatMap((tema) => ANCHOS.map((ancho) => [tema, ancho]))).flatMap(([tema, ancho]) => [true, false].map((visita) => async () => {
    const { pagina, cierra } = await abrePagina(navegador, 'criatura.html', {
      ancho, alto: 300, estado: visita ? undefined : cuentaDePrueba(), prepara: sinDibujos,
      antes: `localStorage.setItem('mitopia_pref', JSON.stringify({ noche: 'no', piel: '${tema}' }))`,
    });
    await pagina.waitForTimeout(500);
    const fallas = await pagina.evaluate(laCabecera, ALTO_MAXIMO);
    await cierra();
    return fallas.map((falla) => `cabecera, tema ${tema}, ${ancho} px${visita ? ', de visita' : ''}: ${falla}`);
  })),
  letra: (navegador) => deEstaParte(lasPaginas().filter((pagina) => pagina !== 'mando.html')).flatMap((ruta) => [CELULAR, LAPTOP].map((pantalla) => async () => {
    const { pagina, cierra } = await abrePagina(navegador, ruta, { ...pantalla, estado: cuentaDePrueba(), prepara: sinDibujos });
    await pagina.waitForTimeout(700);
    const chicas = await pagina.evaluate(lasLetrasChicas, [LETRA_MINIMA, DE_UN_DIBUJO]);
    await cierra();
    return chicas.map((una) => `letra, ${ruta}, ${pantalla.ancho} px: ${una}`);
  })),
  ancho: (navegador) => deEstaParte(lasPaginas().filter((pagina) => pagina !== 'mando.html')).map((ruta) => async () => {
    const { pagina, cierra } = await abrePagina(navegador, ruta, { ...ANGOSTO, estado: cuentaDePrueba() });
    await pagina.waitForTimeout(700);
    const salidos = await pagina.evaluate(loQueSeSale);
    await cierra();
    return salidos.length ? [`ancho, ${ruta}, ${ANGOSTO.ancho} px: ${salidos.join(', ')}`] : [];
  }),
  peso: (navegador) => deEstaParte(Object.keys(PESO_MAXIMO)).map((ruta) => async () => {
    let bajo = 0;
    const suma = async (respuesta) => {
      const cuerpo = await respuesta.body().catch(() => Buffer.alloc(0));      // lo que se quedó a medias no cuenta
      bajo += /\.(html|js|css|json|svg)$/.test(new URL(respuesta.url()).pathname) ? zlib.gzipSync(cuerpo).length : cuerpo.length;
    };
    const { pagina, cierra } = await abrePagina(navegador, ruta, { ...CELULAR, densidad: 3, prepara: (contexto) => contexto.on('response', (respuesta) => respuesta.url().startsWith(ORIGEN) && suma(respuesta)) });
    await pagina.waitForTimeout(5000);
    await cierra();
    console.log(`  ${ruta}: ${Math.round(bajo / 1024)} KB`);
    return bajo / 1024 > PESO_MAXIMO[ruta] ? [`peso, ${ruta}: baja ${Math.round(bajo / 1024)} KB y el tope son ${PESO_MAXIMO[ruta]}`] : [];
  }),
};

(async () => {
  const navegador = await abreNavegador();
  const pendientes = cual.flatMap((una) => REVISA[una](navegador)), cuantas = pendientes.length, fallas = [];
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (pendientes.length) fallas.push(...await pendientes.shift()()); }));
  await navegador.close();
  for (const falla of fallas) console.error(`✗ ${falla}`);
  console.log(`${fallas.length ? '✗' : '✓'} medidas (${cual.join(', ')}) · ${cuantas} revisiones`);
  process.exitCode = fallas.length ? 1 : 0;
})();
