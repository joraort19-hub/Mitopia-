// Revisión en navegador · cada pieza con página propia se ve en ella dentro de la vista previa del Centro de mando.
//
// Pone un dibujo inventado en el lugar de todos los archivos de una página y la abre en un marco, como hace mando-arte.js;
// después busca cuáles salieron. Con una partida nueva: lo que solo se gana jugando también tiene que verse.
//
// Uso:  NODE_PATH=<node_modules con playwright> node muestras.cjs [compu|celular] [carpeta para las capturas]
const fs = require('fs');
const path = require('path');
const { abreNavegador, abrePagina, cuentaDePrueba } = require('../../juegos3d/prueba/arnes.cjs');

const MODO = process.argv[2] || 'compu', CAPTURAS = process.argv[3];
const [ANCHO, ALTO] = { compu: [1280, 800], celular: [390, 780] }[MODO];
const DE_OTRA_PANTALLA = { compu: ['img/mirador/cielo-alto.svg', 'img/arbol-dentro-2x.webp'], celular: ['img/mirador/cielo-ancho.svg', 'img/arbol-dentro-2x.webp'] }[MODO];

function porPagina() {
  const grupos = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'datos', 'pendientes.json'), 'utf8')), paginas = {};
  for (const grupo of grupos) {
    for (const pieza of grupo.piezas) {
      const pagina = pieza.pagina || grupo.pagina;
      if (pagina && pieza.archivos) (paginas[pagina] = paginas[pagina] || []).push(...Object.keys(pieza.archivos));
    }
  }
  return paginas;
}

/* en la página de afuera: abre el marco con un dibujo distinto para cada archivo y dice cuáles se ven */
async function mira([ruta, archivos, ancho, alto]) {
  document.querySelectorAll('iframe.prueba').forEach(marco => marco.remove());
  const deCual = {}, tabla = {};
  for (const [cual, archivo] of archivos.entries()) {
    const hoja = document.createElement('canvas');
    hoja.width = hoja.height = 200;
    const pincel = hoja.getContext('2d');
    pincel.fillStyle = `hsl(${cual * 47} 80% 55%)`;
    pincel.beginPath(); pincel.arc(100, 100, 98, 0, 7); pincel.fill();
    tabla[archivo] = hoja.toDataURL('image/webp');
    deCual[tabla[archivo]] = archivo;
  }
  sessionStorage.setItem('mitopia_muestra', JSON.stringify(tabla));
  const marco = Object.assign(document.createElement('iframe'), { className: 'prueba', src: ruta });
  marco.style.cssText = `position:fixed;inset:0;z-index:99999;width:${ancho}px;height:${alto}px;border:0`;
  document.body.append(marco);
  await new Promise(listo => marco.addEventListener('load', listo));
  sessionStorage.removeItem('mitopia_muestra');
  const vistos = new Set();
  for (let van = 0; van < 25 && vistos.size < archivos.length; van++) {
    for (const imagen of marco.contentDocument.images) if (deCual[imagen.currentSrc] && imagen.offsetWidth > 8) vistos.add(deCual[imagen.currentSrc]);
    marco.contentWindow.scrollBy(0, 700);                        // lo perezoso carga al acercarse
    await new Promise(sigue => setTimeout(sigue, 200));
  }
  const una = [...marco.contentDocument.images].find(imagen => deCual[imagen.currentSrc] && imagen.offsetWidth > 8);
  if (una) una.scrollIntoView({ block: 'center' });
  return [...vistos];
}

/* un dibujo que no llega: vuelve el del sitio y no se pide otra vez */
async function unoQueFalta(pagina) {
  let pedidos = 0;
  await pagina.route('**/no-existe.webp', peticion => { pedidos++; return peticion.fulfill({ status: 404 }); });
  const queda = await pagina.evaluate(async () => {
    document.querySelectorAll('iframe.prueba').forEach(marco => marco.remove());
    sessionStorage.setItem('mitopia_muestra', JSON.stringify({ 'img/arbol-dentro.webp': 'no-existe.webp', 'img/arbol-dentro-2x.webp': 'no-existe.webp' }));
    const marco = Object.assign(document.createElement('iframe'), { className: 'prueba', src: 'arbol.html' });
    document.body.append(marco);
    await new Promise(listo => marco.addEventListener('load', listo));
    sessionStorage.removeItem('mitopia_muestra');
    await new Promise(sigue => setTimeout(sigue, 1500));
    const imagen = marco.contentDocument.querySelector('.arbol-m img');
    return imagen.naturalWidth > 0 && imagen.currentSrc;
  });
  return { queda, pedidos };
}

(async () => {
  const navegador = await abreNavegador();
  const { pagina, errores, cierra } = await abrePagina(navegador, 'ayuda.html', { ancho: ANCHO, alto: ALTO, celular: MODO === 'celular', estado: cuentaDePrueba() });
  let mal = 0;
  const revisa = (que, cumple, detalle = '') => { if (!cumple) mal++; console.log((cumple ? 'OK  ' : 'MAL ') + que + (cumple ? '' : ' · ' + detalle)); };
  for (const [ruta, archivos] of Object.entries(porPagina())) {
    const suyos = [...new Set(archivos)].filter(archivo => !DE_OTRA_PANTALLA.includes(archivo));
    const vistos = await pagina.evaluate(mira, [ruta, suyos, ANCHO, ALTO]);
    revisa(`${ruta}: ${suyos.length} ${suyos.length === 1 ? 'dibujo' : 'dibujos'} en su lugar`, vistos.length === suyos.length, 'no salieron ' + suyos.filter(archivo => !vistos.includes(archivo)).join(', '));
    if (CAPTURAS) { await pagina.waitForTimeout(300); await pagina.screenshot({ path: path.join(CAPTURAS, `muestra-${ruta.replace(/\W+/g, '-')}-${MODO}.png`) }); }
  }
  const { queda, pedidos } = await unoQueFalta(pagina);
  revisa('si un dibujo no llega, vuelve el del sitio', /img\/arbol-dentro(-2x)?\.webp$/.test(queda), queda);
  revisa('y no se pide sin parar', pedidos > 0 && pedidos <= 2, pedidos + ' veces');
  const deVerdad = errores.filter(error => !/404/.test(error));
  revisa('sin errores de JavaScript', !deVerdad.length, deVerdad.join(' | '));
  await cierra(); await navegador.close();
  process.exit(mal ? 1 : 0);
})();
