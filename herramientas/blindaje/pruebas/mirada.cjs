// Mira cada página como la mira una persona: que nada salga roto, estirado, encimado, cortado o con una letra que no es de Mitopía.
//   node mirada.cjs [--pantalla celular|laptop] [--noche] [--visita] [--piel cine] [--parte 1/3] [--solo mapa,banco] [--dice fallas.json]
const fs = require('node:fs'), path = require('node:path');
const arnes = require('../../juegos3d/prueba/arnes.cjs');
const { conDeTodo } = require('./cuenta_con_de_todo.cjs');

const PANTALLAS = { celular: { ancho: 390, alto: 844, celular: true }, laptop: { ancho: 1366, alto: 768 } };
const A_LA_VEZ = 3, SE_ACOMODA = 900;
const REGLAS = {
  letras: ['fredoka', 'nunito', 'righteous', 'bagel fat one', 'oxanium', 'grandstander'],      // las dos de Mitopía y las de los temas
  tamanos: [14, 16, 19, 24], grande: [30, 40.1],         // los cinco de --tam-1 a --tam-5
  contraste: 4.5, contrasteGrande: 3, dedo: 24,          // WCAG 2.2 AA
  seAcorta: '.migas *, .nombre-v',                       // con puntos suspensivos, a propósito
  deUnDibujo: '.copa-cartel, .co-tablero, .emblema, .contador, .esc247, svg, canvas',      // letra que es parte de un dibujo y crece con él
};

const opciones = {};
process.argv.slice(2).forEach((una, i, todas) => { if (una.startsWith('--')) opciones[una.slice(2)] = todas[i + 1] && !todas[i + 1].startsWith('--') ? todas[i + 1] : true; });

/** Corre en la página: todo lo que se ve mal, como «qué: dónde». */
function loQueSeVeMal({ letras, tamanos, grande, contraste, contrasteGrande, dedo, seAcorta, deUnDibujo }, esCelular) {
  const fallas = new Map();
  const quien = (uno) => {
    const con = uno.closest('[id]'), clases = [...uno.classList].slice(0, 2).join('.');
    return `${con && con !== uno ? `#${con.id} ` : ''}${uno.localName}${uno.id ? `#${uno.id}` : ''}${clases ? `.${clases}` : ''}`;
  };
  const anota = (que, uno, detalle = '') => {
    const falla = `${que}: ${quien(uno)}${detalle ? ` ${detalle}` : ''}`;
    if (![...fallas.keys()].some((otra) => otra.split(' «')[0] === falla.split(' «')[0])) fallas.set(falla, 1);
  };
  const seVe = (uno) => uno.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const caja = (uno) => uno.getBoundingClientRect();
  const color = (texto) => { const n = (texto.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); return texto.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : [n[0], n[1], n[2], n[3] ?? 1]; };
  const luz = ([r, g, b]) => { const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const encima = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  /** El color que hay detrás, o nada si es un dibujo o un degradado. */
  const fondo = (uno) => {
    const capas = [];
    for (let caja = uno; caja; caja = caja.parentElement) {
      const estilo = getComputedStyle(caja);
      if (estilo.backgroundImage !== 'none' || estilo.borderImageSource !== 'none' || (caja !== uno && estilo.position === 'absolute' && color(estilo.backgroundColor)[3] === 0)) return null;
      const suyo = color(estilo.backgroundColor);
      if (suyo[3] > 0) { capas.push(suyo); if (suyo[3] === 1) break; }
    }
    return capas.length && capas.at(-1)[3] === 1 ? capas.reduceRight((abajo, arriba) => encima(arriba, abajo)) : null;
  };

  /** La letra con orilla de otro color se lee por su orilla. */
  const conContorno = ({ textShadow }) => (textShadow.match(/rgb/g) || []).length >= 4;

  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (textos.nextNode()) {
    const nodo = textos.currentNode, uno = nodo.parentElement, dice = nodo.nodeValue.trim();
    if (!dice || uno.closest(`script, style, noscript, template, option, ${deUnDibujo}`) || !seVe(uno)) continue;
    const estilo = getComputedStyle(uno), mide = parseFloat(estilo.fontSize), donde = `«${dice.slice(0, 40)}»`;
    if (/\b(undefined|NaN|null|\[object)\b/.test(dice)) anota('dice algo roto', uno, donde);
    if (!/[\p{L}\p{N}]/u.test(dice) || mide < 2) continue;
    const letra = estilo.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
    if (!letras.includes(letra)) anota(`letra ajena (${letra})`, uno, donde);
    if (!tamanos.some((t) => Math.abs(t - mide) < 0.6) && !(mide >= grande[0] - 0.1 && mide <= grande[1])) anota(`tamaño fuera de la escala (${mide.toFixed(1)})`, uno, donde);
    const atras = fondo(uno);
    if (atras && !conContorno(estilo) && !uno.closest('[disabled], [aria-disabled=true]')) {
      const a = luz(encima(color(estilo.color), atras)), b = luz(atras), tiene = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const pide = mide >= 24 || (mide >= 18.6 && parseInt(estilo.fontWeight, 10) >= 700) ? contrasteGrande : contraste;
      if (tiene < pide - 0.05) anota(`poco contraste (${tiene.toFixed(1)})`, uno, donde);
    }
    for (let caja_ = uno; caja_ && caja_ !== document.body; caja_ = caja_.parentElement) {
      const suyo = getComputedStyle(caja_);
      if (suyo.overflowX === 'visible' && suyo.overflowY === 'visible') continue;
      if (/auto|scroll/.test(suyo.overflowX + suyo.overflowY) || (suyo.textOverflow === 'ellipsis' && caja_.matches(seAcorta))) break;
      const rango = document.createRange(); rango.selectNodeContents(nodo);
      const t = rango.getBoundingClientRect(), c = caja(caja_);
      if (t.width && (t.right > c.right + 2 || t.left < c.left - 2 || t.bottom > c.bottom + 4) && c.width > 4 && c.height > 4) anota('texto cortado', uno, donde);
      break;
    }
  }

  for (const imagen of document.querySelectorAll('img')) {
    if (!seVe(imagen)) continue;
    const { width, height } = caja(imagen);
    if (!imagen.hasAttribute('alt')) anota('imagen sin alt', imagen, imagen.getAttribute('src'));
    if (!width || !height || (imagen.loading === 'lazy' && !imagen.complete)) continue;
    if (!imagen.complete || !imagen.naturalWidth) { anota('imagen que no carga', imagen, imagen.currentSrc || imagen.getAttribute('src')); continue; }
    if (getComputedStyle(imagen).objectFit !== 'fill' || getComputedStyle(imagen).transform !== 'none') continue;
    const estilo = getComputedStyle(imagen), dentro = (lado) => parseFloat(estilo[lado]) || 0;
    const ancho = imagen.clientWidth - dentro('paddingLeft') - dentro('paddingRight'), alto = imagen.clientHeight - dentro('paddingTop') - dentro('paddingBottom');
    const sale = ancho / alto / (imagen.naturalWidth / imagen.naturalHeight);
    if (ancho > 20 && (sale > 1.04 || sale < 0.96)) anota('imagen estirada', imagen, `${imagen.getAttribute('src')} ${Math.round(ancho)}×${Math.round(alto)} de ${imagen.naturalWidth}×${imagen.naturalHeight}`);
  }

  for (const uno of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary')) {
    if (!seVe(uno) || uno.matches('.salto')) continue;
    const suya = caja(uno);
    if (!suya.width || !suya.height) continue;
    const nombre = uno.getAttribute('aria-label') || uno.getAttribute('title') || uno.textContent.trim() || uno.value || [...uno.querySelectorAll('img')].map((i) => i.alt).join('') || uno.labels?.[0]?.textContent || uno.getAttribute('aria-labelledby') || uno.getAttribute('placeholder');
    if (!nombre) anota('sin nombre para quien no ve', uno, uno.outerHTML.slice(0, 90));
    if (uno.matches('button, .btn') && !uno.matches(seAcorta) && uno.scrollWidth > uno.clientWidth + 2 && getComputedStyle(uno).overflowX !== 'visible') anota('el texto no cabe en el botón', uno, `«${uno.textContent.trim().slice(0, 30)}»`);
    const enLinea = getComputedStyle(uno).display === 'inline';
    if (esCelular && !enLinea && !uno.matches('input') && (suya.width < dedo || suya.height < dedo)) anota(`chico para el dedo (${Math.round(suya.width)}×${Math.round(suya.height)})`, uno, `«${uno.textContent.trim().slice(0, 30)}»`);
  }

  const vistos = new Set();
  for (const uno of document.querySelectorAll('[id]')) { if (vistos.has(uno.id)) anota('dos con el mismo id', uno); vistos.add(uno.id); }
  const titulos = [...document.querySelectorAll('h1, h2, h3, h4')].filter(seVe);
  if (titulos.filter((uno) => uno.localName === 'h1').length !== 1) anota(`hay ${titulos.filter((uno) => uno.localName === 'h1').length} títulos principales`, document.body);
  for (const titulo of titulos) if (!titulo.textContent.trim() && !titulo.querySelector('img[alt]:not([alt=""])')) anota('título vacío', titulo);
  if (document.documentElement.scrollWidth > innerWidth) anota('la página se desliza de lado', document.body, `${document.documentElement.scrollWidth} px`);
  return [...fallas.keys()];
}

/** Corre en la página, ya a la vista cada cosa: los botones que otra cosa tapa. */
async function losTapados() {
  const tapados = new Set();
  for (const uno of document.querySelectorAll('#contenido a[href], #contenido button, #lateral a[href], #pie a[href], .estandarte a[href], .estandarte button, #tira a[href], #tira button')) {
    if (!uno.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || uno.matches('.salto') || uno.disabled) continue;
    uno.scrollIntoView({ block: 'center', behavior: 'instant' });
    const una = [...uno.getClientRects()][0];
    if (!una || !una.width || una.right < 0 || una.left > innerWidth) continue;
    const arriba = document.elementFromPoint(una.left + una.width / 2, una.top + una.height / 2);
    if (!arriba || uno.contains(arriba) || arriba.contains(uno)) continue;
    tapados.add(`tapado: ${uno.localName}.${[...uno.classList].join('.')} «${uno.textContent.trim().slice(0, 30)}» por ${arriba.localName}#${arriba.id}.${[...arriba.classList].join('.')}`);
  }
  scrollTo(0, 0);
  return [...tapados].slice(0, 6);
}

async function mira(navegador, ruta, pantalla) {
  const { pagina, errores, cierra } = await arnes.abrePagina(navegador, ruta, {
    ...PANTALLAS[pantalla], estado: opciones.visita ? undefined : conDeTodo(),
    antes: `localStorage.setItem('mitopia_pref', JSON.stringify({ noche: '${opciones.noche ? 'si' : 'no'}', piel: '${opciones.piel || 'bosque'}' }))`,
  });
  await pagina.waitForTimeout(SE_ACOMODA);
  const quietas = () => pagina.waitForFunction(() => [...document.images].every((una) => (una.complete || una.loading === 'lazy') && (!una.dataset.criatura || una.dataset.listo2 || !una.checkVisibility())), null, { timeout: 9000 }).catch(() => {});
  await quietas();
  const tapados = await pagina.evaluate(losTapados);
  await quietas();
  const fallas = await pagina.evaluate(`(${loQueSeVeMal})(${JSON.stringify(REGLAS)}, ${pantalla === 'celular'})`);
  await cierra();
  return [...errores.map((error) => `error: ${error}`), ...fallas, ...tapados];
}

(async () => {
  const navegador = await arnes.abreNavegador(), dichas = {};
  const [parte, partes] = (opciones.parte || '1/1').split('/').map(Number), pantalla = opciones.pantalla || 'laptop';
  const pendientes = [...arnes.lasPaginas(), ...arnes.losLugares()].filter((ruta) => ruta !== 'mando.html')
    .filter((ruta) => !opciones.solo || opciones.solo.split(',').some((una) => ruta.startsWith(una))).filter((_, i) => i % partes === parte - 1);
  const cuantas = pendientes.length;
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    while (pendientes.length) {
      const ruta = pendientes.shift();
      for (const falla of await mira(navegador, ruta, pantalla).catch((error) => [`no se pudo mirar: ${error.message.split('\n')[0]}`])) (dichas[falla] ||= []).push(ruta);
    }
  }));
  await navegador.close();
  if (opciones.dice) fs.writeFileSync(path.resolve(opciones.dice), JSON.stringify(dichas, null, 1));
  const fallas = Object.entries(dichas).sort((a, b) => b[1].length - a[1].length);
  for (const [falla, rutas] of fallas.slice(0, 200)) console.error(`✗ ${rutas.length}× ${falla} — ${rutas.slice(0, 3).join(', ')}`);
  console.log(`${fallas.length ? '✗' : '✓'} mirada (${pantalla}${opciones.noche ? ', de noche' : ''}) · ${cuantas} páginas · ${fallas.length} cosas`);
  process.exitCode = fallas.length ? 1 : 0;
})();
