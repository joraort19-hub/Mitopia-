// Toca cada botón, enlace con acción, casilla, lista y formulario de cada página, uno por uno y cada vez desde cero, y después de cada
// toque revisa que nada truene, que no quede un hueco escrito en la página y que la partida siga sana.
//   node toca_todo.cjs [--quien cuenta|visita|nuevo] [--parte 1/6] [--solo <trozo de la dirección>] [--dice <archivo.json>]
//     cuenta   alguien con sesión, tres Mitpets, dinero, comida, tienda y jardín (con_de_todo.json)
//     visita   lo mismo, sin cuenta
//     nuevo    quien llega por primera vez
//     --hondo 1   sin entrar a las ventanas que se abren: la mitad del tiempo
// Lo que sale igual en todas las páginas (los menús, el pie) se toca una sola vez, y de una lista de cosas parecidas (las comidas de una
// repisa), las primeras PARECIDOS: que cada acción aguante cualquier dato lo prueba ../../portal/prueba/al-azar.test.mjs.
const fs = require('node:fs');
const arnes = require('../../juegos3d/prueba/arnes.cjs');
const { estadoDe } = require('./cuenta_con_de_todo.cjs');

const A_LA_VEZ = 4, TARDA_EN_CONTESTAR = 220, PARECIDOS = 3, LO_QUE_ESPERA = 9000;
const MANDO = /^mando/;
const SIN_RED = /Failed to load resource|ERR_|status of 404/;     // la nube no existe aquí: cómo se ve sin ella es otra prueba

const SE_FUE = new Error('un aviso que dura un momento, o algo que depende de la hora: ya no estaba');

const opciones = { hondo: 2, quien: 'cuenta', parte: '1/1', solo: '', dice: '' };
for (let i = 2; i < process.argv.length; i += 2) opciones[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];

/* ------------------------------------------------------------ corre en la página */

/** Lo que se puede tocar ahora, con una firma que dice cuál es aunque la página se vuelva a abrir. */
function loQueSeToca(parecidos) {
  const limpia = (texto) => (texto || '').trim().replace(/\s+/g, ' ').replace(/\d+/g, '#').slice(0, 40);
  const seVe = (uno) => uno.getClientRects().length && uno.checkVisibility({ visibilityProperty: true }) && !uno.disabled && !uno.closest('[inert]');
  const haceAlgo = (uno) => !uno.matches('.salto') && (uno.tagName !== 'A' || /accion=/.test(uno.getAttribute('href') || '') || /^(#|$)/.test(uno.getAttribute('href') || ''));
  const donde = (uno) => (uno.closest('.dlg, .mn-modal, #tira, #menu-total, #abajo, #lateral, #pie, #jugador, form, [id]') || document.body);
  const veces = {}, iguales = {};
  document.querySelectorAll('#contenido details').forEach((uno) => { uno.open = true; });      // lo doblado también se toca
  return [...document.querySelectorAll('button, a, select, summary, input:not([type=hidden]):not([type=text]):not([type=search]), [role=button]')]
    .filter((uno) => seVe(uno) && haceAlgo(uno))
    .map((uno) => {
      const lugar = donde(uno), href = (uno.getAttribute('href') || '').replace(/^[^?]*\?/, '?').replace(/\d+/g, '#');
      const firma = [lugar.id || String(lugar.className).split(' ')[0] || lugar.tagName, uno.tagName, String(uno.className.baseVal ?? uno.className).split(' ')[0],
        uno.name || uno.type || '', limpia(uno.getAttribute('aria-label') || uno.textContent), href].join('|');
      veces[firma] = (veces[firma] || 0) + 1;
      uno.dataset.firma = `${firma}|${veces[firma]}`;
      const clase = [uno.tagName, uno.className, uno.name, String(lugar.className).split(' ')[0], href.replace(/=[^&]*/g, '=')].join('|');
      iguales[clase] = (iguales[clase] || 0) + 1;
      return { firma: uno.dataset.firma, sobra: veces[firma] > 1 || iguales[clase] > parecidos, enVentana: !!uno.closest('.dlg, .mn-modal, [role=dialog]') };
    });
}

/** Llena lo que un formulario pide, para que al mandarlo haga algo. */
function llenaLosFormularios() {
  for (const campo of document.querySelectorAll('form input, form textarea')) {
    if (campo.type === 'hidden' || campo.value || ['radio', 'checkbox', 'submit', 'button', 'file'].includes(campo.type)) continue;
    campo.value = campo.type === 'number' ? campo.min || '1' : campo.type === 'email' ? 'prueba@mitopia.test' : 'Prueba uno';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/** Qué quedó mal después de un toque. */
function queQuedoMal() {
  const HUECO = /(^|[\s«(:>])(undefined|NaN|null|Infinity)(?=$|[\s».,)<:])|\[object \w+\]/;
  const mal = [], texto = (document.querySelector('#contenido') || document.body).innerText + [...document.querySelectorAll('.dlg, .avisos236, .mn-modal')].map((uno) => uno.innerText);
  const hueco = HUECO.exec(texto);
  if (hueco) mal.push(`dice «${texto.slice(Math.max(0, hueco.index - 40), hueco.index + 40).replace(/\s+/g, ' ')}»`);
  if (document.querySelector('#contenido') && document.querySelector('#contenido').innerText.trim().length < 20 && !document.querySelector('iframe, canvas')) mal.push('la página quedó vacía');
  const portal = window.MITOPIA_CLASICA;
  for (const clave of Object.keys(localStorage).filter((una) => /^mitopia_v1:[^:]+$/.test(una))) {
    const partida = portal && portal.lee(clave.slice(11));
    if (!partida) { mal.push('la partida no se puede leer'); continue; }
    const entero = (numero) => Number.isSafeInteger(numero) && numero >= 0;
    if (!entero(partida.coins)) mal.push(`coins vale ${partida.coins}`);
    if (partida.banco && !entero(partida.banco.boveda)) mal.push(`la bóveda vale ${partida.banco.boveda}`);
    for (const cajon of ['inv', 'brushes', 'cajaFuerte']) for (const id in partida[cajon]) if (!entero(partida[cajon][id])) mal.push(`${cajon}.${id} vale ${partida[cajon][id]}`);
    if (new Set(partida.owned).size !== (partida.owned || []).length) mal.push('tiene un accesorio repetido');
    if (partida.__alt) mal.push('la partida parece editada');
    if (/:null[,}]/.test(JSON.stringify({ coins: partida.coins, banco: partida.banco, inv: partida.inv, tienda: partida.tienda }))) mal.push('guardó un hueco');
  }
  return mal;
}

/* ------------------------------------------------------------ el recorrido */

const sinImagenes = (contexto) => contexto.route(/\.(webp|avif|png|jpe?g|woff2|mp3|ogg)(\?|$)/, (ruta) => ruta.fulfill({ status: 200, contentType: 'image/webp', body: '' }));
const yaSeVe = (pagina) => pagina.waitForFunction(() => window.MITOPIA_CLASICA && !document.documentElement.classList.contains('cargando245'), null, { timeout: LO_QUE_ESPERA });
const corta = (texto) => String(texto).split('\n')[0].slice(0, 220);

async function recorre(navegador, direccion, estado, tocados, fallas) {
  const { pagina, errores, cierra } = await arnes.abrePagina(navegador, direccion, { ancho: 1100, alto: 800, estado, hasta: 'domcontentloaded', prepara: sinImagenes });
  const origen = new URL(pagina.url()).origin, alPrincipio = estado.origins.length ? estado.origins[0].localStorage : [];
  pagina.on('dialog', (ventana) => ventana.accept().catch(() => {}));
  const deNuevo = async () => {
    await pagina.evaluate((guardado) => { localStorage.clear(); sessionStorage.clear(); guardado.forEach(({ name, value }) => localStorage.setItem(name, value)); }, alPrincipio);
    await pagina.goto(`${origen}/${direccion}`, { waitUntil: 'domcontentloaded' });
    await yaSeVe(pagina);
    return pagina.evaluate(loQueSeToca, PARECIDOS);
  };
  const anota = (donde, que) => fallas.push(`${direccion} › ${donde}: ${corta(que)}`);
  let toques = 0;
  const pendientes = [[]], seFueron = [];
  while (pendientes.length) {
    const camino = pendientes.shift();
    try {
      errores.length = 0;
      let aLaVista = await deNuevo();
      for (const firma of camino) {
        await pagina.evaluate(llenaLosFormularios);
        const elemento = await pagina.$(`[data-firma="${firma.replace(/["\\]/g, '\\$&')}"]`);
        if (!elemento) throw SE_FUE;
        if ((await elemento.evaluate((uno) => uno.tagName)) === 'SELECT') await elemento.evaluate((uno) => { uno.selectedIndex = Math.min(1, uno.options.length - 1); uno.dispatchEvent(new Event('change', { bubbles: true })); });
        else {
          const noSeQuedaQuieto = await elemento.evaluate((uno) => getComputedStyle(uno).animationIterationCount === 'infinite');      // brilla sin parar
          await elemento.click({ timeout: 2500, force: noSeQuedaQuieto });
        }
        await pagina.waitForTimeout(TARDA_EN_CONTESTAR);
        if (pagina.url().startsWith(origen)) await yaSeVe(pagina).catch(() => { if (!/juego|motor|sin-conexion/.test(pagina.url())) throw new Error(`no abre ${pagina.url().slice(origen.length)}`); });
        aLaVista = await pagina.evaluate(loQueSeToca, PARECIDOS);
      }
      toques += camino.length ? 1 : 0;
      (await pagina.evaluate(queQuedoMal)).forEach((que) => anota(camino.join(' › ') || 'al abrir', que));
      errores.filter((error) => !SIN_RED.test(error)).forEach((error) => anota(camino.join(' › ') || 'al abrir', error));
      if (camino.length < Number(opciones.hondo)) for (const { firma, sobra, enVentana } of aLaVista) {
        const marca = camino.length ? `${camino.at(-1)}›${firma}` : firma;
        if (sobra || tocados.has(firma) || tocados.has(marca) || (camino.length && !enVentana)) continue;
        tocados.add(camino.length ? marca : firma);
        pendientes.push([...camino, firma]);
      }
    } catch (error) {
      if (error === SE_FUE) seFueron.push(camino.at(-1)); else anota(camino.join(' › ') || 'al abrir', error.message);
    }
  }
  await cierra();
  if (opciones.dice) fs.writeFileSync(opciones.dice, JSON.stringify(fallas, null, 1));      // para irlo leyendo
  console.log(`  ${direccion}: ${toques}${seFueron.length ? ` (ya no estaban ${seFueron.length}: ${seFueron.slice(0, 3).join(' · ')})` : ''}`);
  return toques;
}

(async () => {
  const [parte, partes] = opciones.parte.split('/').map(Number);
  const pendientes = [...arnes.lasPaginas(), ...arnes.losLugares()]
    .filter((una, lugar) => !MANDO.test(una) && una.includes(opciones.solo) && lugar % partes === parte - 1);
  const cuantas = pendientes.length, estado = estadoDe(opciones.quien), tocados = new Set(), fallas = [];
  const navegador = await arnes.abreNavegador();
  let toques = 0;
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    while (pendientes.length) {
      const direccion = pendientes.shift();
      toques += await recorre(navegador, direccion, estado, tocados, fallas).catch((error) => { fallas.push(`${direccion} › no abre: ${corta(error.message)}`); return 0; });
    }
  }));
  await navegador.close();
  fallas.forEach((falla) => console.log('FALLA', falla));
  console.log(`toca_todo ${opciones.quien}: ${cuantas} páginas, ${toques} toques, ${fallas.length} fallas`);
  process.exit(fallas.length ? 1 : 0);
})();
