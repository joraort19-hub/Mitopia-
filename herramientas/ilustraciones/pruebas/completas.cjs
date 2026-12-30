// Ninguna ilustración recortada: visita todas las páginas y lugares y mide cuánto de cada dibujo queda fuera de la vista.
//
//   node completas.cjs [--modo compu|celular] [--parte 0/4] [--raiz <carpeta del sitio>] [--salida <archivo.json>] [página…]
//
// Cuenta cuatro formas de perder un pedazo de dibujo: el recorte del marco (`overflow`), el de `object-fit: cover`,
// el de un SVG cuyo contenido se sale de su lienzo y lo que otro elemento le pone encima. Termina con error si alguna
// pasa de la tolerancia y no está en `PERMITIDAS`.
const fs = require('fs');
const path = require('path');

const opciones = { modo: 'compu', parte: '0/1', raiz: path.join(__dirname, '../../..'), salida: '' };
const pedidas = [];
for (let i = 2; i < process.argv.length; i++) {
  const nombre = process.argv[i].replace(/^--/, '');
  if (process.argv[i].startsWith('--') && nombre in opciones) opciones[nombre] = process.argv[++i];
  else pedidas.push(process.argv[i]);
}
const { abreNavegador, abrePagina, cuentaDePrueba, soloGuardaLaPrueba, apartaLosAvisos } = require(
  path.join(opciones.raiz, 'herramientas/juegos3d/prueba/arnes.cjs')
);

/** Parte del dibujo que puede faltar sin que se note (redondeos y esquinas del marco). */
const TOLERANCIA = 0.03;

/** Dibujos que sí van cortados a propósito, con su porqué. */
const PERMITIDAS = [
  { donde: /logo-svg/, porque: 'el letrero viejo va escondido detrás de la cabecera pintada; queda para los lectores de pantalla' },
  { donde: /div\.lienzo>img/, porque: 'encima va el mismo mapa, con profundidad (mapa-vivo)' },
  { donde: /av-sendero/, porque: 'el camino y sus paradas van dibujados sobre el mapa' },
  { donde: /an-sube/, porque: 'son hojas que cruzan el tronco de abajo arriba: entran y salen por sus orillas' },
  { donde: /puesto282-tierra/, porque: 'el mapa desenfocado es el fondo del puesto, que va encima y entero' },
  { donde: /fx244|capa247|img\.luz/, porque: 'son capas de un mismo dibujo: su brillo o su placa, y encima la pieza' },
  { donde: /img\.patio/, porque: 'la piñata cuelga delante del patio' },
  { donde: /img\.cerrada/, porque: 'cada puerta lleva pintado su número' },
  { donde: /pj282\.maceta282/, porque: 'las macetas se acomodan en hileras y la de adelante roza a la de atrás' },
  { donde: /av-tierra-mapa/, porque: 'el guardián se asoma por la esquina del mapa de su tierra' },
  { donde: /\.mir-(tierra|vista|baranda)/, porque: 'son las capas del Mirador: el barandal va delante y es transparente donde no hay madera' },
  { donde: /div\.modelo>img/, pagina: /^estilo/, porque: 'en celular, las otras cinco poses van en el renglón de abajo' },
  { donde: /span\.juntas/, porque: 'los dos Mitpets que se llevan bien van muy juntos' },
  { donde: /svg\.olla-/, porque: 'el caldero de la Botica son dos capas: por en medio caen los ingredientes y se mueve el cucharón' },
  { donde: /span\.tz-cuerda/, porque: 'es la trenza que recorre toda la página: cada tramo sigue en el de abajo' },
];

/** Los lugares que se abren con `?en=`, leídos de `lugares.js`. */
function lugares(raiz) {
  const js = fs.readFileSync(path.join(raiz, 'lugares.js'), 'utf8');
  const tabla = JSON.parse(/LUGARES = (\{.*?\});\s/.exec(js)[1]);
  return Object.keys(tabla)
    .filter(clave => tabla[clave][0])
    .map(clave => tabla[clave][0].split('?')[0] + '?en=' + clave);
}

function direcciones() {
  if (pedidas.length) return pedidas;
  const paginas = fs.readdirSync(opciones.raiz).filter(f => f.endsWith('.html') && !/^(offline|sin-conexion)/.test(f));
  const [parte, total] = opciones.parte.split('/').map(Number);
  return [...paginas, ...lugares(opciones.raiz)].filter((_, i) => i % total === parte);
}

/** Corre dentro de la página. Devuelve lo que le falta a cada dibujo visible, como fracción de su tamaño. */
async function mide() {
  const espera = ms => new Promise(listo => setTimeout(listo, ms));
  /* En reposo: un dibujo que se mece no se cuenta como deforme, y lo que no recibe toques también puede tapar. */
  document.head.insertAdjacentHTML('beforeend', '<style>*,*::before,*::after{animation:none!important;transition:none!important;pointer-events:auto!important}</style>');
  document.querySelectorAll('img[loading=lazy]').forEach(img => (img.loading = 'eager'));
  await espera(350);
  await Promise.race([Promise.all([...document.images].map(img => img.decode().catch(() => {}))), espera(1500)]);

  const firma = nodo => {
    const clases = typeof nodo.className === 'string' ? nodo.className : nodo.getAttribute('class') || '';
    return nodo.tagName.toLowerCase() + (nodo.id ? '#' + nodo.id : '') + clases.split(/\s+/).filter(Boolean).slice(0, 3).map(c => '.' + c).join('');
  };
  const redondea = n => Math.round(Math.max(0, n) * 1000) / 1000;

  /** Dónde queda el dibujo entero, aunque el marco no lo enseñe todo. */
  const dibujoDeImagen = (caja, ancho, alto, ajuste, posicion) => {
    if (!/cover|contain|none|scale-down/.test(ajuste)) return caja;
    const escalas = [caja.width / ancho, caja.height / alto];
    const escala = ajuste === 'cover' ? Math.max(...escalas) : ajuste === 'none' ? 1 : Math.min(...escalas);
    const [x, y] = posicion.split(' ').map(v => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
    const w = ancho * escala, h = alto * escala;
    return { left: caja.left + (caja.width - w) * x, top: caja.top + (caja.height - h) * y, width: w, height: h };
  };

  /** El hueco por el que se ve el nodo: su caja menos lo que tapan los marcos que recortan. */
  const ventana = (nodo, caja) => {
    const hueco = { x0: caja.left, y0: caja.top, x1: caja.left + caja.width, y1: caja.top + caja.height };
    for (let padre = nodo.parentElement; padre && padre !== document.body; padre = padre.parentElement) {
      const estilo = getComputedStyle(padre), marco = padre.getBoundingClientRect();
      if (/hidden|clip/.test(estilo.overflowX)) { hueco.x0 = Math.max(hueco.x0, marco.left); hueco.x1 = Math.min(hueco.x1, marco.right); }
      if (/hidden|clip/.test(estilo.overflowY)) { hueco.y0 = Math.max(hueco.y0, marco.top); hueco.y1 = Math.min(hueco.y1, marco.bottom); }
      if (/auto|scroll/.test(estilo.overflowX) || estilo.position === 'fixed') break;
    }
    return hueco;
  };

  /** Qué parte de la franja de abajo queda debajo de otro elemento. */
  const tapado = nodo => {
    nodo.scrollIntoView({ block: 'center', behavior: 'instant' });
    const caja = nodo.getBoundingClientRect(), quienes = {};
    let vistos = 0, total = 0;
    for (let fila = 0.62; fila < 1; fila += 0.12) for (let col = 0.06; col < 1; col += 0.11) {
      const x = caja.left + caja.width * col, y = caja.top + caja.height * fila;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      total++;
      const encima = document.elementsFromPoint(x, y);
      const hasta = encima.indexOf(nodo);
      const estorbo = encima.slice(0, hasta < 0 ? 0 : hasta).find(e => {
        if (e.contains(nodo) || nodo.contains(e)) return false;
        for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return false;
        const s = getComputedStyle(e);
        return +s.opacity > 0.3 && (/^(IMG|CANVAS|svg)$/i.test(e.tagName) || s.backgroundImage !== 'none' || !/rgba\(.*, 0\)|transparent/.test(s.backgroundColor));
      });
      if (estorbo) quienes[firma(estorbo)] = (quienes[firma(estorbo)] || 0) + 1; else vistos++;
    }
    const quien = Object.entries(quienes).sort((a, b) => b[1] - a[1])[0];
    return total && vistos < total ? { parte: redondea(1 - vistos / total), quien: quien[0] } : null;
  };

  const faltas = [];
  const anota = (nodo, dibujo, caja, fuente, deforma = 1) => {
    const estilo = getComputedStyle(nodo);
    if (caja.width < 18 || caja.height < 18 || estilo.visibility === 'hidden' || +estilo.opacity === 0) return;
    if (!nodo.checkVisibility()) return;                   // lo guardado en un «Ver los anteriores» cerrado tiene caja, pero no se ve
    const hueco = ventana(nodo, caja);
    if (hueco.y1 - hueco.y0 < 4 || hueco.x1 - hueco.x0 < 4) return;
    const falta = {
      abajo: redondea((dibujo.top + dibujo.height - hueco.y1) / dibujo.height),
      arriba: redondea((hueco.y0 - dibujo.top) / dibujo.height),
      lados: redondea(Math.max(0, hueco.x0 - dibujo.left) / dibujo.width + Math.max(0, dibujo.left + dibujo.width - hueco.x1) / dibujo.width),
      deforma: Math.round(deforma * 1000) / 1000,
      tapado: caja.width > 60 ? tapado(nodo) : null,
    };
    if (falta.abajo || falta.arriba || falta.lados || falta.tapado || Math.abs(falta.deforma - 1) > 0.02)
      faltas.push({ donde: firma(nodo.parentElement) + '>' + firma(nodo), fuente: fuente.replace(/^.*\/(img|motor)\//, '$1/').slice(0, 90), ancho: Math.round(caja.width), alto: Math.round(caja.height), ...falta });
  };

  for (const img of document.images) {
    if (!img.offsetParent || !img.naturalWidth) continue;
    const caja = img.getBoundingClientRect(), estilo = getComputedStyle(img);
    const deforma = estilo.objectFit === 'fill' ? caja.width / caja.height / (img.naturalWidth / img.naturalHeight) : 1;
    anota(img, dibujoDeImagen(caja, img.naturalWidth, img.naturalHeight, estilo.objectFit, estilo.objectPosition), caja, img.currentSrc || img.src, deforma);
  }
  for (const svg of document.querySelectorAll('svg')) {
    if (svg.parentElement.closest('svg') || !svg.getClientRects().length || !svg.viewBox.baseVal || !svg.viewBox.baseVal.width) continue;
    let contenido; try { contenido = svg.getBBox(); } catch { continue; }
    const caja = svg.getBoundingClientRect(), lienzo = svg.viewBox.baseVal;
    if (!contenido.width || !contenido.height || caja.width < 18) continue;
    const abierto = getComputedStyle(svg).overflow === 'visible';
    const cover = /slice/.test(svg.getAttribute('preserveAspectRatio') || '');
    const escala = Math[cover ? 'max' : 'min'](caja.width / lienzo.width, caja.height / lienzo.height);
    const x = caja.left + (caja.width - lienzo.width * escala) / 2 + (contenido.x - lienzo.x) * escala;
    const y = caja.top + (caja.height - lienzo.height * escala) / 2 + (contenido.y - lienzo.y) * escala;
    const dibujo = { left: x, top: y, width: contenido.width * escala, height: contenido.height * escala };
    anota(svg, dibujo, abierto ? dibujo : caja, 'svg ' + (svg.querySelector('image') ? svg.querySelector('image').href.baseVal.slice(-50) : ''));
  }
  const conFondo = [...document.querySelectorAll('body *')].filter(nodo => nodo.getClientRects().length && /url\(/.test(getComputedStyle(nodo).backgroundImage));
  await Promise.all(conFondo.map(async nodo => {
    const estilo = getComputedStyle(nodo), fondos = estilo.backgroundImage.split(/,(?=\s*(?:url|linear|radial|conic|repeating))/);
    const i = fondos.findIndex(f => /url\("?(?!data:)/.test(f));
    if (i < 0) return;
    const lista = v => { const p = v.split(','); return p[i % p.length].trim(); };
    const tamano = lista(estilo.backgroundSize);
    if (!/cover|contain/.test(tamano)) return;
    const img = new Image(); img.src = /url\("?([^")]+)/.exec(fondos[i])[1];
    try { await img.decode(); } catch { return; }
    const caja = nodo.getBoundingClientRect();
    anota(nodo, dibujoDeImagen(caja, img.naturalWidth, img.naturalHeight, tamano, lista(estilo.backgroundPosition)), caja, 'fondo ' + img.src);
  }));
  return faltas;
}

const esFalta = f => Math.max(f.abajo, f.arriba, f.lados, f.tapado ? f.tapado.parte : 0) > TOLERANCIA || Math.abs(f.deforma - 1) > 0.02;
const estaPermitida = (url, f) => PERMITIDAS.some(p => p.donde.test(f.donde) && (!p.pagina || p.pagina.test(url)));

(async () => {
  const celular = opciones.modo === 'celular';
  const navegador = await abreNavegador();
  const { pagina } = await abrePagina(navegador, 'ayuda.html', { ancho: celular ? 390 : 1366, alto: celular ? 780 : 860, celular, estado: cuentaDePrueba() });
  await soloGuardaLaPrueba(pagina);
  const base = pagina.url(), todo = {}, resumen = new Map();
  for (const url of direcciones()) {
    try {
      await pagina.goto(new URL(url, base).href, { waitUntil: 'load', timeout: 15000 });
      await apartaLosAvisos(pagina).catch(() => {});
      todo[url] = await pagina.evaluate(mide);
    } catch (e) { todo[url] = []; resumen.set('ERROR ' + url, { veces: 1, ejemplo: String(e).slice(0, 140) }); }
    for (const falta of todo[url]) {
      if (!esFalta(falta) || estaPermitida(url, falta)) continue;
      const clave = falta.donde.replace(/#[\w-]*\d[\w-]*/g, '');
      const dato = resumen.get(clave) || { veces: 0, peor: 0 };
      const peso = Math.max(falta.abajo, falta.arriba, falta.lados, falta.tapado ? falta.tapado.parte : 0, Math.abs(falta.deforma - 1));
      dato.veces++;
      if (peso >= dato.peor) Object.assign(dato, { peor: peso, url, falta });
      resumen.set(clave, dato);
    }
  }
  await navegador.close();
  if (opciones.salida) fs.writeFileSync(opciones.salida, JSON.stringify(todo));
  for (const [clave, d] of [...resumen].sort((a, b) => b[1].peor - a[1].peor))
    console.log(d.falta ? `${clave} ×${d.veces} ${d.url} ${d.falta.ancho}×${d.falta.alto} abajo ${d.falta.abajo} arriba ${d.falta.arriba} lados ${d.falta.lados} deforma ${d.falta.deforma}${d.falta.tapado ? ` tapado ${d.falta.tapado.parte} por ${d.falta.tapado.quien}` : ''} ${d.falta.fuente}` : `${clave} ${d.ejemplo}`);
  console.log(`${Object.keys(todo).length} páginas en ${opciones.modo}: ${resumen.size ? resumen.size + ' tipos de ilustración recortada' : 'todas las ilustraciones completas'}`);
  process.exitCode = resumen.size ? 1 : 0;
})();
