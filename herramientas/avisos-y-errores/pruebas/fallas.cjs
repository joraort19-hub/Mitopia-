// «Cargas y errores con salida»: provoca a propósito cada falla y cada espera larga, y revisa que un dibujo explique qué
// pasa y que «Reintentar» y «Volver al mapa» estén a la vista, quepan y sirvan.
//
//   node fallas.cjs [--solo torneo,duelo] [--parte 1/3] [--capturas <carpeta>]
// Tarda unos cuatro minutos; con --parte se reparte en varios procesos a la vez.
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const E = require('./escenario.cjs');

const A_LA_VEZ = 4;
const SEGUNDOS = 1000;
const SIN_INTERNET = 'TypeError: Failed to fetch';         // como lo dice el navegador
const DEL_SERVIDOR = 'El torneo está descansando. Vuelve en un momento.';
const CON_NUBE = { gente: ['Luna', 'Beto'], todoAbierto: true };
const PORTAL = import('../../portal/build.mjs');

// ---------- maneras de fallar: cada una prepara el contexto y dice cómo se arregla ----------

const corta = (patron) => {
  let cortada = true;
  return { prepara: (contexto) => contexto.route(patron, (ruta) => (cortada ? ruta.abort() : ruta.fallback())), arregla: () => { cortada = false; } };
};
const noExiste = (patron) => {
  let falta = true;
  return { prepara: (contexto) => contexto.route(patron, (ruta) => (falta ? ruta.fulfill({ status: 404, body: '' }) : ruta.fallback())), arregla: () => { falta = false; } };
};
const tarda = (patron, cuanto) => ({
  prepara: (contexto) => contexto.route(patron, async (ruta) => { await new Promise((sigue) => setTimeout(sigue, cuanto)); await ruta.fallback().catch(() => {}); }),
  arregla: () => {},
});
/** El portal con un renglón puesto al empezar una de sus funciones; se arma otra vez porque portal.js ya va compactado. */
const conElPortal = (modulo, funcion, renglon) => ({
  retoca: { 'portal.js': async () => (await PORTAL).arma({ [modulo]: (codigo) => codigo.replace(`function ${funcion}() {`, `$&${renglon}`) }) },
});
const noDibuja = (modulo, funcion) => conElPortal(modulo, funcion, 'throw new Error("prueba");');
const sinInternet = () => contesta({ '*': SIN_INTERNET });
const contesta = (fallan) => ({ nube: { ...CON_NUBE, fallan }, arregla: (pagina) => pagina.evaluate(() => { window.__fallan = {}; }) });
const noContesta = (...cuelgan) => ({ nube: { ...CON_NUBE, cuelgan } });
const SIN_GRAFICOS = { antes: [{ content: '{ const pide = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (tipo, ...mas) { return /webgl|webgpu/.test(tipo) && !this.closest(".mapa") ? null : pide.call(this, tipo, ...mas); }; Object.defineProperty(navigator, "gpu", { value: undefined }); }' }] };

const pulsaJugar = async (pagina) => {
  await apartaLosAvisos(pagina);
  await pagina.locator('#jugar').click();
};
/** Quita ventanas y tarjetas, también las que esperaban turno: los premios del día salen en dos tandas. */
async function despejaElRincon(pagina) {
  await E.cierraLasVentanas(pagina);
  for (const pausa of [700, 700, 100]) {
    await pagina.waitForTimeout(pausa);
    await E.quitaLasTarjetas(pagina);
  }
}

/** Se va la señal y vuelve: se avisa una vez al irse y una al volver, en el rincón, aunque se cambie de página. */
const vaYVuelve = async (pagina) => {
  const males = [], contexto = pagina.context();
  const hay = (texto) => pagina.locator('.ra-nota:not(.se-va)', { hasText: texto });
  const despeja = async () => {
    await E.esperaLaPagina(pagina, 900);
    await despejaElRincon(pagina);
  };
  const avisa = async (texto, cuando) => {
    await hay(texto).first().waitFor({ state: 'visible', timeout: 6000 }).catch(() => males.push(`${cuando} no salió «${texto}»`));
    if (await hay(texto).count() > 1) males.push(`${cuando} salió más de una vez «${texto}»`);
    if (await hay('señal').count() > 1) males.push(`${cuando} quedaron dos avisos de la señal`);
  };
  await despeja();
  await contexto.setOffline(true);
  await avisa('Se fue la señal', 'al irse la señal');
  await contexto.setOffline(false);
  await avisa('¡Volvió la señal!', 'al volver la señal');
  await contexto.setOffline(true);
  await avisa('Se fue la señal', 'la segunda vez');
  await pagina.reload();
  await despeja();
  if (await hay('Se fue la señal').count()) males.push('lo repitió en otra página');
  await contexto.setOffline(false);
  await avisa('¡Volvió la señal!', 'al volver en otra página');
  return males;
};
const centroDeMando = (fallan) => ({
  ruta: 'mando.html', ...conElPortal('cuenta/sesion.js', 'tieneLlaveDeMando', 'return true;'),
  nube: { ...CON_NUBE, contestan: { es_admin: true }, fallan }, arregla: (pagina) => pagina.evaluate(() => { window.__fallan = {}; }),
});
const SE_ABRE_EL_JUEGO = '#applet iframe[style*="visible"]';

/* Cada prueba: qué falla, dónde, cómo se provoca, qué estado debe verse (`estado`), dónde (`en`), cuánto esperar
   (`espera`), si se mira mientras la página carga (`alVuelo`), si es la tarjeta chica (sin «Volver al mapa»), qué salida ofrece en vez
   de «Volver al mapa» (`salida`), qué debe verse después de «Reintentar» (`despues`)
   o una prueba propia en vez de la revisión de la tarjeta (`guion`). */
const FALLAS = [
  // --- toda la página
  { nombre: 'pagina-portal', que: 'portal.js no llega', ruta: 'records.html?hoja=torneo', ...corta('**/portal.js'), estado: 'falla', despues: '#jugador b' },
  { nombre: 'pagina-datos', que: 'los datos no llegan', ruta: 'mochila.html', ...corta('**/datos.*.js'), estado: 'falla', despues: '#jugador b' },
  { nombre: 'pagina-marco', que: 'el marco no llega', ruta: 'criatura.html', ...corta('**/marco.*.js'), estado: null, despues: null },
  { nombre: 'pagina-hoja', que: 'la hoja de estilo no llega', ruta: 'diarias.html', ...corta('**/portal-min.css'), estado: 'falla', sinHoja: true, despues: '#jugador b' },
  { nombre: 'pagina-lenta', que: 'portal.js tarda 7 s: espera, y luego se quita sola', ruta: 'mochila.html', ...tarda('**/portal.js', 7 * SEGUNDOS), alVuelo: true, espera: 4 * SEGUNDOS, estado: 'espera', luegoSeQuita: 9 * SEGUNDOS },
  { nombre: 'pagina-muy-lenta', que: 'portal.js tarda 14 s: la espera enseña la salida', ruta: 'jardin.html', ...tarda('**/portal.js', 14 * SEGUNDOS), alVuelo: true, espera: 12 * SEGUNDOS, estado: 'espera', tarda: true },
  { nombre: 'pintor', que: 'una página falla al dibujarse', ruta: 'jardin.html', ...noDibuja('paginas/jardin.js', 'pintaJardin'), estado: 'falla' },
  { nombre: 'mapa', que: 'el mapa falla: «Volver al mapa» no serviría', ruta: 'mapa.html', ...corta('**/portal.js'), estado: 'falla', salida: 'Ir al inicio' },
  { nombre: 'tesoros', que: 'no llega el código de un juego de objetos', ruta: 'duelo.html', ...corta('**/tesoros/duelo.js'), estado: 'falla', despues: '#duelo-dyn .caja' },
  { nombre: 'secretos', que: 'no llega el Álbum de secretos', ruta: 'cuaderno.html?hoja=secretos', ...corta('**/secretos/entrada.js'), estado: 'falla' },
  { nombre: 'codice', que: 'no llega el código del Códice', ruta: 'codice.html', ...corta('**/codice.js'), estado: 'falla', despues: '#codice-dyn input' },
  { nombre: 'codice-datos', que: 'no llega lo que el Códice cuenta', ruta: 'codice.html?ver=tiendas', ...corta('**/codice.datos.js'), estado: 'falla', despues: '#codice-dyn .caja' },
  { nombre: 'codice-tesoros', que: 'no llega para qué sirve cada objeto', ruta: 'codice.html?ver=com', ...corta('**/tesoros/cartas.js'), estado: 'falla', despues: '#codice-dyn .caja' },
  { nombre: 'farmacia', que: 'una tienda falla al dibujarse', ruta: 'tiendas.html?hoja=farmacia', ...noDibuja('economia/surtido.js', 'pintaLaTienda'), estado: 'falla' },
  { nombre: 'colorear', que: 'no llega el dibujo para colorear', ruta: 'foto.html?hoja=colorear', ...noExiste('**/img/colorear/*.svg'), estado: 'falla', chica: true, despues: '.col-caja svg' },
  { nombre: 'perdida', que: 'la página no existe', ruta: '404.html', estado: '404' },
  { nombre: 'sin-conexion', que: 'la página «Sin conexión»', ruta: 'sin-conexion.html', estado: 'sin-senal' },
  { nombre: 'sin-dibujo', que: 'ni el dibujo llega: queda el texto con sus salidas', ruta: 'records.html?hoja=torneo', prepara: async (contexto) => { await contexto.route('**/portal.js', (ruta) => ruta.abort()); await contexto.route('**/img/estados/*', (ruta) => ruta.abort()); }, estado: 'falla', sinDibujo: true },
  // --- los juegos
  { nombre: 'juego', que: 'un juego que no carga', ruta: 'juego.html?hoja=memorama', ...noExiste('**/juegos3d/mj-*.js'), hace: pulsaJugar, estado: 'falla', en: '#applet', despues: SE_ABRE_EL_JUEGO },
  { nombre: 'juego-visita', que: 'un juego que no carga, de visita', ruta: 'juego.html?hoja=trineo', visita: true, ...corta('**/juegos3d/juego.html*'), hace: pulsaJugar, estado: 'falla', en: '#applet', despues: SE_ABRE_EL_JUEGO },
  { nombre: 'juego-lento', que: 'un juego que tarda', ruta: 'juego.html?hoja=memorama', ...tarda('**/juegos3d/mj-*.js', 60 * SEGUNDOS), hace: pulsaJugar, espera: 9.5 * SEGUNDOS, estado: 'espera', tarda: true, en: '#applet' },
  { nombre: 'juego-cargando', que: 'un juego que empieza a cargar', ruta: 'juego.html?hoja=memorama', ...tarda('**/juegos3d/mj-*.js', 60 * SEGUNDOS), hace: pulsaJugar, espera: 1.5 * SEGUNDOS, estado: 'espera', en: '#applet' },
  { nombre: 'juego-sin-3d', que: 'un aparato sin gráficos 3D', ruta: 'juego.html?hoja=memorama', ...SIN_GRAFICOS, hace: pulsaJugar, espera: 3 * SEGUNDOS, estado: 'falla', en: '#applet', dice: /gráficos 3D/ },
  { nombre: 'aventura', que: 'un nivel de Aventura que no carga', ruta: 'aventura.html?hoja=isla', ...noExiste('**/juegos3d/mj-*.js'), hace: pulsaJugar, estado: 'falla', en: '#applet', despues: SE_ABRE_EL_JUEGO },
  // --- el Mundo en línea
  ...Object.entries({ torneo: 'records.html?hoja=torneo', trueques: 'plaza.html?hoja=trueques', familia: 'ajustes.html?hoja=familia', clubes: 'plaza.html?hoja=clubes', jugadores: 'plaza.html?hoja=jugadores' }).map(([pagina, ruta]) =>
    ({ nombre: `${pagina}-sin-senal`, que: 'sin internet', ruta, ...sinInternet(), estado: 'sin-senal' })),
  { nombre: 'reconecta', que: '«Reintentar» vuelve a conectar sin abrir otra vez la página', ruta: 'ajustes.html?hoja=familia', ...sinInternet(), estado: 'sin-senal', despues: '.fam-form' },
  { nombre: 'torneo-falla', que: 'el servidor contesta con un aviso', ruta: 'records.html?hoja=torneo', ...contesta({ torneo_semana: DEL_SERVIDOR }), estado: 'falla', dice: /está descansando/ },
  { nombre: 'torneo-tripas', que: 'el servidor contesta en inglés', ruta: 'records.html?hoja=torneo', ...contesta({ torneo_semana: 'permission denied for function torneo_semana' }), estado: 'falla', dice: /no pudo contestar/ },
  { nombre: 'torneo-colgado', que: 'el servidor no contesta', ruta: 'records.html?hoja=torneo', ...noContesta('torneo_semana'), espera: 9 * SEGUNDOS, estado: 'espera', tarda: true },
  { nombre: 'trueques-falla', que: 'los trueques no llegan (se quedaba en «Cargando…»)', ruta: 'plaza.html?hoja=trueques', ...contesta({ mis_trueques: SIN_INTERNET }), estado: 'sin-senal', despues: '.rt-form' },
  { nombre: 'familia-falla', que: 'la cuenta familiar no llega (salía como apagada)', ruta: 'ajustes.html?hoja=familia', ...contesta({ familiar_estado: SIN_INTERNET }), estado: 'sin-senal', despues: '.fam-form' },
  { nombre: 'clubes-falla', que: 'los clubes no llegan', ruta: 'plaza.html?hoja=clubes', ...contesta({ mi_club: SIN_INTERNET }), estado: 'sin-senal' },
  { nombre: 'perfil-falla', que: 'el perfil de alguien no llega (decía que no existe)', ruta: 'plaza.html?hoja=jugadores&j=22222222-2222-4222-8222-000000000000', ...contesta({ 'perfiles:select': SIN_INTERNET }), estado: 'sin-senal', chica: true },
  { nombre: 'buzon-falla', que: 'el buzón no llega (decía que no hay regalos)', ruta: 'plaza.html?hoja=jugadores', ...contesta({ regalos: SIN_INTERNET, records: SIN_INTERNET }), estado: 'sin-senal', chica: true, cuantas: 2, despues: '#buzon .plz-nota' },
  { nombre: 'plaza', que: 'la Plaza sin conexión', ruta: 'plaza.html', ...sinInternet(), estado: 'sin-senal', chica: true },
  { nombre: 'reglamento', que: 'tus reportes no llegan', ruta: 'ayuda.html?hoja=reglamento', ...contesta({ mis_reportes: SIN_INTERNET }), estado: 'sin-senal', chica: true },
  { nombre: 'escalada', que: 'la tabla de la Escalada no llega', ruta: 'juego.html?hoja=escalada', ...contesta({ escalada_tabla: SIN_INTERNET }), estado: 'sin-senal', chica: true },
  { nombre: 'mando', que: 'el Centro de mando sin servidor', ...centroDeMando({ '*': SIN_INTERNET }), estado: 'sin-senal', chica: true },
  { nombre: 'mando-panel', que: 'un panel del Centro de mando que no llega', ...centroDeMando({ adm_resumen: DEL_SERVIDOR }), estado: 'falla', chica: true },
  { nombre: 'va-y-vuelve', que: 'la señal se va y vuelve', ruta: 'mochila.html', guion: vaYVuelve },
  { nombre: 'va-y-vuelve-visita', que: 'la señal se va y vuelve, de visita', ruta: 'juegos.html', visita: true, guion: vaYVuelve },
  { nombre: 'conecta', que: 'la cuenta no está conectada', ruta: 'records.html?hoja=torneo', nube: { ...CON_NUBE, sinSesion: true }, estado: 'cuenta', dice: /contraseña/ },
  // --- de visita: lo que trata con otras personas dice para qué sirve la cuenta; lo demás se abre igual
  { nombre: 'reglamento-visita', que: 'tus reportes, de visita', ruta: 'ayuda.html?hoja=reglamento', visita: true, estado: 'cuenta', chica: true, dice: /la respuesta de cada reporte/ },
  { nombre: 'torneo-visita', que: 'el torneo, de visita', ruta: 'records.html?hoja=torneo', visita: true, estado: 'cuenta', dice: /cuenta/ },
  { nombre: 'jugadores-visita', que: 'los jugadores, de visita', ruta: 'plaza.html?hoja=jugadores', visita: true, estado: 'cuenta', dice: /cuenta/ },
  ...['jardin.html', 'tesoros.html', 'plaza.html', 'mochila.html'].map((ruta) => ({ nombre: `${ruta.slice(0, -5)}-visita`, que: 'se abre sin cuenta', ruta, visita: true, estado: null })),
];

/** Lo que se ve de la tarjeta y lo que le falta. Corre en la página. */
function revisaLaTarjeta(pide) {
  const males = [], lugar = document.querySelector(pide.en || '#contenido');
  const tarjetas = [...lugar.querySelectorAll('.tarjeta-estado')].filter((una) => una.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  if (!pide.estado) return tarjetas.length ? ['no debía salir ninguna tarjeta'] : [];
  if (tarjetas.length !== (pide.cuantas || 1)) males.push(`hay ${tarjetas.length} tarjetas a la vista`);
  const tarjeta = tarjetas[0];
  if (!tarjeta) return males;
  if (pide.estado !== '404' && !tarjeta.classList.contains(`te-${pide.estado}`)) males.push(`salió «${tarjeta.className}»`);
  if (!!pide.chica !== tarjeta.classList.contains('te-chica')) males.push(pide.chica ? 'debía ser la chica' : 'no debía ser la chica');
  const texto = tarjeta.innerText.replace(/\s+/g, ' '), dibujo = tarjeta.querySelector('.te-dibujo');
  if (pide.dice && !new RegExp(pide.dice).test(texto)) males.push(`dice «${texto}»`);
  if (/fetch|TypeError|permission|undefined|\[object/i.test(texto)) males.push(`dice cosas de programador: «${texto}»`);
  if (pide.sinDibujo ? dibujo : !dibujo || !dibujo.complete || !dibujo.naturalWidth || !dibujo.alt) males.push(pide.sinDibujo ? 'quedó el hueco del dibujo' : 'no se ve su dibujo');
  tarjeta.scrollIntoView({ block: 'center', behavior: 'instant' });
  const salidas = [...tarjeta.querySelectorAll('.te-salidas .btn')].filter((boton) => boton.checkVisibility({ visibilityProperty: true }));
  const nombres = salidas.map((boton) => boton.textContent), espera = pide.estado === 'espera' && !pide.tarda;
  if (espera && nombres.length) males.push('la espera corta ya enseña salidas');
  if (!espera && !pide.chica && !nombres.includes(pide.salida || 'Volver al mapa')) males.push(`no ofrece «${pide.salida || 'Volver al mapa'}» (${nombres.join(', ')})`);
  if (!espera && !['cuenta', '404'].includes(pide.estado) && !nombres.includes('Reintentar')) males.push(`no ofrece «Reintentar» (${nombres.join(', ')})`);
  const orilla = tarjeta.getBoundingClientRect(), marco = pide.en ? lugar.getBoundingClientRect() : { left: 0, right: innerWidth, top: -1e5, bottom: 1e5 };
  if (orilla.left < marco.left - 1 || orilla.right > marco.right + 1 || orilla.top < marco.top - 1 || orilla.bottom > marco.bottom + 1) males.push('la tarjeta se sale de su lugar');
  if (tarjeta.scrollHeight > tarjeta.clientHeight + 1 || tarjeta.scrollWidth > tarjeta.clientWidth + 1) males.push('algo se sale de la tarjeta');
  for (const boton of salidas) {
    const zona = boton.getBoundingClientRect(), encima = document.elementFromPoint((zona.left + zona.right) / 2, (zona.top + zona.bottom) / 2);
    if (!pide.sinHoja && (zona.height < 40 || zona.width < 80)) males.push(`«${boton.textContent}» es muy chico (${Math.round(zona.width)} × ${Math.round(zona.height)})`);
    if (!encima || !boton.contains(encima)) males.push(`«${boton.textContent}» no se puede tocar`);
  }
  if (/Cargando|Conectando con/.test(document.getElementById('contenido').innerText) && pide.estado !== 'espera') males.push('algo se quedó en «Cargando…»');
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 && !pide.sinHoja) males.push('la página se arrastra de lado');
  return males;
}

async function prueba(navegador, falla, pantalla) {
  const { nombre, ruta, visita, nube, prepara, retoca, antes, hace, espera = 0, alVuelo } = falla, males = [];
  const abierta = await E.abre(navegador, ruta, {
    pantalla, visita, nube, prepara, retoca, antes, hasta: alVuelo ? 'commit' : 'load', densidad: E.argumento('--capturas') ? 2 : 1,
  });
  const { pagina } = abierta;
  try {
    if (falla.guion) {
      await E.esperaLaPagina(pagina, 500);
      return await falla.guion(pagina);
    }
    if (alVuelo) await pagina.waitForTimeout(espera);
    else await E.esperaLaPagina(pagina, 500);
    if (hace) await hace(pagina);
    if (!alVuelo) await pagina.waitForTimeout(espera);
    if (falla.estado && falla.estado !== '404') {
      await pagina.waitForSelector(`.te-${falla.estado}`, { state: 'visible', timeout: 12000 }).catch(() => { /* lo dice la revisión */ });
    }
    await despejaElRincon(pagina);
    if (falla.visita && !pagina.url().endsWith(ruta)) males.push(`quedó en ${pagina.url()}`);
    males.push(...await pagina.evaluate(`(${revisaLaTarjeta})(${JSON.stringify({ ...falla, dice: falla.dice && falla.dice.source })})`));
    const carpeta = E.argumento('--capturas');
    if (carpeta) await pagina.waitForTimeout(400);          // que el rincón termine de acomodarse tras deslizar
    if (carpeta) await pagina.screenshot({ path: path.join(carpeta, `${nombre}-${pantalla.replace(/ /g, '-')}.png`) });
    if (falla.luegoSeQuita) {
      await pagina.waitForTimeout(falla.luegoSeQuita - espera);
      if (await pagina.locator('.tarjeta-estado:visible').count()) males.push('la espera no se quitó al llegar la página');
    }
    if (falla.despues) {
      await falla.arregla(pagina);
      await pagina.locator('.te-reintenta:visible').first().click();
      await pagina.waitForSelector(falla.despues, { state: 'visible', timeout: 60000 }).catch(() => males.push(`«Reintentar» no arregló la página (se esperaba ${falla.despues})`));
      if (await pagina.locator(`${falla.en || '#contenido'} .te-${falla.estado}:visible`).count() >= (falla.cuantas || 1)) males.push('después de «Reintentar» sigue la tarjeta');
    }
  } finally {
    await abierta.cierra();
  }
  return males;
}

(async () => {
  const carpeta = E.argumento('--capturas'), solo = E.argumento('--solo').split(',').filter(Boolean);
  if (carpeta) fs.mkdirSync(carpeta, { recursive: true });
  const navegador = await abreNavegador();
  const casos = FALLAS.filter((falla) => !solo.length || solo.some((uno) => falla.nombre.startsWith(uno)))
    .flatMap((falla) => ['laptop', 'celular'].map((pantalla) => ({ falla, pantalla })));
  const [parte, partes] = (E.argumento('--parte') || '1/1').split('/').map(Number);
  casos.splice(0, casos.length, ...casos.filter((_, i) => i % partes === parte - 1));
  let siguiente = 0, malas = 0;
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    while (siguiente < casos.length) {
      const { falla, pantalla } = casos[siguiente++];
      const males = await prueba(navegador, falla, pantalla).catch((error) => [String(error).slice(0, 300)]);
      if (males.length) malas++;
      console.log(`${males.length ? 'MAL ' : 'bien'} ${falla.nombre} · ${pantalla} · ${falla.que}${males.map((mal) => `\n       ${mal}`).join('')}`);
    }
  }));
  await navegador.close();
  console.log(`${casos.length - malas} de ${casos.length} bien`);
  process.exit(malas ? 1 : 0);
})();
