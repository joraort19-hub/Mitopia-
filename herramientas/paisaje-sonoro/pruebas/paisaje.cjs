// Prueba de punta a punta del paisaje sonoro en el portal, con el sitio tal como se publica:
//   · la música y el ambiente vienen apagados: hay botones en las páginas, pero no se descarga ni suena nada hasta tocar uno;
//   · al encenderlos suenan de verdad (se mide lo que sale a las bocinas), cada uno por su lado, y se guarda la preferencia;
//   · cada página pide lo suyo: un mapa, un lugar de una tierra, una página que no es un lugar (sin ambiente) y nada en
//     un juego (ahí el sonido lo lleva el juego); Ajustes dice la verdad de los dos;
//   · en la Orquesta, un disco ganado se pone, gira y suena completo; el que falta dice con qué juegos se gana;
//   · al apagarlos callan y así se quedan; en celular los botones caben, no se enciman y el dedo los alcanza.
//
//   NODE_PATH=<donde esté playwright> node pruebas/paisaje.cjs [carpeta para las capturas]
const fs = require('fs');
const path = require('path');
const { abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos, ponElOido, escucha } = require('../../juegos3d/prueba/arnes.cjs');

const MAPA = { pagina: 'isla.html', musica: { tierra: 'isla', sitio: 'mapa' }, ambiente: { cual: 'bosque', tierra: 'isla', sitio: 'mapa' } };
const LUGAR = { pagina: 'cocina.html?en=aurora-chocolateria-alpina', musica: { tierra: 'aurora', sitio: 'lugar' }, ambiente: { cual: 'cocina', tierra: 'aurora', sitio: 'lugar' } };
const ESTACION = { pagina: 'mapa.html?en=caldera-estacion-de-vapor', musica: { tierra: 'caldera', sitio: 'lugar' }, ambiente: { cual: 'maquinas', tierra: 'caldera', sitio: 'lugar' } };
const SIN_LUGAR = { pagina: 'mochila.html', musica: { tierra: 'caldera', sitio: 'lugar' }, ambiente: null };      // sigue la última tierra
const MUNDO = { pagina: 'mapa.html', musica: { tierra: 'central', sitio: 'mapa' }, ambiente: { cual: 'mar', tierra: 'central', sitio: 'mapa' } };
const JUEGO = 'juego.html?hoja=trineo', ORQUESTA = 'tesoros.html?hoja=orquesta';
const DE_AURORA = ['trineo', 'patinaje', 'juguetes'];
const NOMBRES = { musica: ['♪ Música', '♪ Música (apagada)'], ambiente: ['≈ Ambiente', '≈ Ambiente (apagado)'] };
const GUION = 'script[src="paisaje-sonoro.js"]';
const SE_OYE = 0.002, SILENCIO = 0.0005;      // pico de la onda que sale a las bocinas (1 sería el tope)
const CELULAR = { ancho: 390, alto: 844, celular: true };
const DEDO = 40;                              // pixeles que debe medir lo que se toca en un celular

const capturas = process.argv[2] && path.resolve(process.argv[2]);
const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

const boton = (pagina, cual) => pagina.locator('.sonidos button').filter({ hasText: NOMBRES[cual][0] });
const comoEsta = (pagina) => pagina.evaluate((nombres) => {
  const botones = [...document.querySelectorAll('.sonidos button')];
  return Object.fromEntries(Object.entries(nombres).map(([cual, [encendido]]) => {
    const suyo = botones.find((b) => b.textContent.startsWith(encendido));
    return [cual, suyo ? { dice: suyo.textContent, si: suyo.getAttribute('aria-pressed') === 'true', seVe: suyo.getClientRects().length > 0, ayuda: suyo.title } : null];
  }));
}, NOMBRES);
const loQueSuena = (pagina) => pagina.evaluate(() => {
  const suena = window.MitopiaPaisaje;
  if (!suena) return { musica: null, ambiente: null };
  const musica = suena.musica.estado();
  return { musica: musica && { tierra: musica.tierra, sitio: musica.sitio }, ambiente: suena.ambiente.estado() };
});
const preferencias = (pagina) => pagina.evaluate(() => JSON.parse(localStorage.getItem('mitopia_pref') || '{}'));
const pidioElGuion = (pagina) => pagina.evaluate((selector) => !!document.querySelector(selector), GUION);
const suena = (pagina, cual) => pagina.waitForFunction((que) => window.MitopiaPaisaje && window.MitopiaPaisaje[que].estado(), cual, { timeout: 8000 }).catch(() => { /* lo dice la revisión que sigue */ });
const iguales = (uno, otro) => JSON.stringify(uno) === JSON.stringify(otro);

async function captura(pagina, nombre) {
  if (!capturas) return;
  fs.mkdirSync(capturas, { recursive: true });
  await pagina.screenshot({ path: path.join(capturas, nombre + '.png') });
}

async function va(pagina, ruta) {
  await pagina.goto(new URL(ruta, pagina.url()).href);
  await apartaLosAvisos(pagina);
}

/** Con las dos cosas encendidas, esa página toca lo que le toca y sus botones lo dicen. */
async function revisaQueToca(pagina, { pagina: ruta, musica, ambiente }) {
  await va(pagina, ruta);
  await suena(pagina, 'musica');
  if (ambiente) await suena(pagina, 'ambiente');
  const tocan = await loQueSuena(pagina), botones = await comoEsta(pagina);
  revisa(iguales(tocan.musica, musica), `${ruta} toca ${JSON.stringify(musica)}: ${JSON.stringify(tocan.musica)}`);
  revisa(iguales(tocan.ambiente, ambiente), `${ruta} suena a ${JSON.stringify(ambiente)}: ${JSON.stringify(tocan.ambiente)}`);
  revisa(botones.musica && botones.musica.si && botones.musica.seVe && botones.musica.dice === NOMBRES.musica[0], `${ruta} conserva encendido el botón de la música: ${JSON.stringify(botones.musica)}`);
  revisa(ambiente ? botones.ambiente && botones.ambiente.si && botones.ambiente.seVe : botones.ambiente === null, `${ruta} ${ambiente ? 'conserva encendido el botón del ambiente' : 'no es un lugar y no lleva botón de ambiente'}: ${JSON.stringify(botones.ambiente)}`);
}

/** La cuenta de prueba, que ya jugó los tres juegos de la Aldea Aurora y ninguno más. */
function cuentaConElDiscoDeAurora() {
  const estado = cuentaDePrueba();
  for (const guardado of estado.origins.flatMap((origen) => origen.localStorage)) {
    let partida = null;
    try { partida = JSON.parse(guardado.value); } catch { continue; }       // no todo lo guardado es JSON
    if (!partida || !partida.clasico) continue;
    partida.clasico.records = Object.fromEntries(DE_AURORA.map((juego) => [juego, { p: 120, t: 1 }]));
    guardado.value = JSON.stringify(partida);
  }
  return estado;
}

async function recienLlegado(pagina) {
  const botones = await comoEsta(pagina);
  for (const cual of ['musica', 'ambiente']) {
    revisa(botones[cual] && botones[cual].seVe && !botones[cual].si && botones[cual].dice === NOMBRES[cual][1], `«${cual}» viene apagado y con su botón: ${JSON.stringify(botones[cual])}`);
  }
  revisa(botones.musica && /Centro de Mitopía/.test(botones.musica.ayuda), `el botón de la música dice de qué tierra es: ${botones.musica && botones.musica.ayuda}`);
  revisa(!(await pidioElGuion(pagina)), 'con todo apagado el guion ni se descarga');
  await pagina.mouse.click(5, 400);
  await pagina.waitForTimeout(1200);
  const pico = await escucha(pagina, 1000);
  revisa(pico < SILENCIO, `con todo apagado, tocar la página no enciende nada (pico ${pico.toFixed(4)})`);
  const altos = await pagina.evaluate(() => {
    const migas = document.querySelector('.migas'), fila = document.querySelector('.sonidos'), con = migas.getBoundingClientRect().height;
    fila.style.display = 'none';
    const sin = migas.getBoundingClientRect().height;
    fila.style.display = '';
    return { con, sin, dentro: migas.contains(fila) };
  });
  revisa(altos.dentro && altos.con === altos.sin, `los botones van en las migas y no hacen crecer su renglón: ${JSON.stringify(altos)}`);
}

async function enciendeYApaga(pagina) {
  // El ambiente solo.
  await boton(pagina, 'ambiente').click();
  await suena(pagina, 'ambiente');
  let tocan = await loQueSuena(pagina), pico = await escucha(pagina, 6000);
  revisa(iguales(tocan, { musica: null, ambiente: MAPA.ambiente }), `el botón del ambiente enciende solo el ambiente: ${JSON.stringify(tocan)}`);
  revisa(pico > SE_OYE, `el ambiente sale a las bocinas (pico ${pico.toFixed(4)})`);

  // La música se suma sin interrumpirlo, y va con el reloj.
  await boton(pagina, 'musica').click();
  await suena(pagina, 'musica');
  tocan = await loQueSuena(pagina);
  revisa(iguales(tocan, { musica: MAPA.musica, ambiente: MAPA.ambiente }), `la música se suma al ambiente: ${JSON.stringify(tocan)}`);
  const guardadas = await preferencias(pagina);
  revisa(guardadas.musica === true && guardadas.ambiente === true, `las dos preferencias se guardan: ${JSON.stringify(guardadas)}`);
  const avance = await pagina.evaluate(async () => {
    const antes = window.MitopiaPaisaje.musica.estado().corcheas;
    await new Promise((sigue) => setTimeout(sigue, 1500));
    return window.MitopiaPaisaje.musica.estado().corcheas - antes;
  });
  revisa(avance >= 3 && avance <= 7, `el tema avanza con el reloj: ${avance} corcheas en segundo y medio`);
  pico = await escucha(pagina, 3000);
  revisa(pico > SE_OYE && pico < 0.5, `los dos juntos suenan sin saturar (pico ${pico.toFixed(4)})`);

  for (const donde of [LUGAR, ESTACION, SIN_LUGAR, MUNDO]) await revisaQueToca(pagina, donde);

  await va(pagina, JUEGO);
  revisa((await pagina.locator('.sonidos').count()) === 0 && !(await pidioElGuion(pagina)), 'en la página de un juego el portal no pone sonido: lo lleva el juego');

  await va(pagina, 'ajustes.html');
  const casillas = await pagina.evaluate(() => Object.fromEntries(['musica', 'ambiente'].map((cual) => {
    const casilla = document.querySelector(`#ajustes-dyn [type=checkbox][name=${cual}]`);
    return [cual, casilla && { marcada: casilla.checked, dice: casilla.closest('label').textContent.trim() }];
  })));
  revisa(iguales(casillas, { musica: { marcada: true, dice: 'Música de cada tierra' }, ambiente: { marcada: true, dice: 'Ambiente de cada lugar' } }), `Ajustes trae las dos casillas, marcadas: ${JSON.stringify(casillas)}`);

  // Apagar una deja la otra; apagar las dos deja silencio.
  await revisaQueToca(pagina, MAPA);
  await boton(pagina, 'musica').click();
  tocan = await loQueSuena(pagina);
  revisa(iguales(tocan, { musica: null, ambiente: MAPA.ambiente }), `apagar la música deja el ambiente: ${JSON.stringify(tocan)}`);
  await boton(pagina, 'ambiente').click();
  revisa(iguales(await loQueSuena(pagina), { musica: null, ambiente: null }), 'apagados los dos, no suena ninguno');
  await pagina.waitForTimeout(1500);
  pico = await escucha(pagina, 1000);
  revisa(pico < SILENCIO, `apagados ya no se oye nada (pico ${pico.toFixed(4)})`);
  await va(pagina, 'ajustes.html');
  const marcadas = await pagina.locator('#ajustes-dyn [type=checkbox][name=ambiente]:checked, #ajustes-dyn [type=checkbox][name=musica]:checked').count();
  revisa(marcadas === 0 && !(await pidioElGuion(pagina)), `apagados, Ajustes no los marca y nada se descarga (${marcadas} marcadas)`);
}

const disco = (pagina, tierra) => pagina.evaluate((cual) => {
  const tarjeta = document.querySelector(`#discos .disco[data-tierra=${cual}]`);
  return tarjeta && {
    ganado: tarjeta.tagName === 'BUTTON', puesto: tarjeta.getAttribute('aria-pressed') === 'true', gira: tarjeta.classList.contains('gira'),
    dice: tarjeta.querySelector('.disco-estado').textContent, enlaces: tarjeta.querySelectorAll('.disco-estado a').length,
  };
}, tierra);

async function enLaOrquesta(pagina) {
  await va(pagina, ORQUESTA);
  revisa((await pagina.locator('#discos .disco').count()) === 10, 'el estante trae los diez discos');
  revisa(/Tienes 1 de 10/.test(await pagina.locator('#discos').innerText()), 'y dice cuántos son tuyos');
  const deDulce = await disco(pagina, 'dulce');
  revisa(deDulce && !deDulce.ganado && deDulce.enlaces === 3 && /^Juega .+, .+ y .+\.$/.test(deDulce.dice), `el que falta dice con qué juegos se gana: ${JSON.stringify(deDulce)}`);
  let deAurora = await disco(pagina, 'aurora');
  revisa(iguales(deAurora, { ganado: true, puesto: false, gira: false, dice: 'Poner', enlaces: 0 }), `el de la Aldea Aurora está ganado y sin poner: ${JSON.stringify(deAurora)}`);

  await pagina.click('#discos .disco[data-tierra=aurora]');
  await suena(pagina, 'musica');
  deAurora = await disco(pagina, 'aurora');
  revisa(deAurora.puesto && deAurora.gira && deAurora.dice === 'Suena ahora', `al tocarlo se pone y gira: ${JSON.stringify(deAurora)}`);
  revisa(iguales((await loQueSuena(pagina)).musica, { tierra: 'aurora', sitio: 'disco' }), 'y suena completo');
  revisa(/Campanas sobre la nieve/.test((await comoEsta(pagina)).musica.ayuda), 'el botón de la música dice qué disco suena');
  const pico = await escucha(pagina, 3000);
  revisa(pico > SE_OYE && pico < 0.5, `el disco sale a las bocinas (pico ${pico.toFixed(4)})`);
  await pagina.locator('#discos').scrollIntoViewIfNeeded();
  await captura(pagina, 'orquesta-con-disco');

  // Al volver sigue puesto; callar la música lo deja puesto y quieto; tocarlo mientras suena lo quita.
  await va(pagina, ORQUESTA);
  await suena(pagina, 'musica');
  revisa(iguales((await loQueSuena(pagina)).musica, { tierra: 'aurora', sitio: 'disco' }) && (await disco(pagina, 'aurora')).gira, 'al volver a la Orquesta el disco sigue sonando');
  await boton(pagina, 'musica').click();
  deAurora = await disco(pagina, 'aurora');
  revisa(deAurora.puesto && !deAurora.gira && deAurora.dice === 'Puesto, sin sonar', `con la música apagada el disco se queda puesto y quieto: ${JSON.stringify(deAurora)}`);
  await boton(pagina, 'musica').click();
  await suena(pagina, 'musica');
  await pagina.click('#discos .disco[data-tierra=aurora]');
  deAurora = await disco(pagina, 'aurora');
  const tocan = (await loQueSuena(pagina)).musica;
  revisa(!deAurora.puesto && !deAurora.gira && deAurora.dice === 'Poner' && tocan && tocan.sitio === 'lugar', `al quitarlo vuelve el tema de la página: ${JSON.stringify([deAurora, tocan])}`);
  await boton(pagina, 'musica').click();
}

async function enComputadora(navegador) {
  const abierta = await abrePagina(navegador, MAPA.pagina, { ancho: 1000, alto: 800, estado: cuentaConElDiscoDeAurora(), antes: ponElOido });
  const { pagina } = abierta;
  const aviso = await pagina.waitForFunction(() => {
    // los premios del mismo día salen uno completo y los demás en un renglón: todos quedan apuntados por leer
    const { lista = [] } = JSON.parse(sessionStorage.getItem('mitopia_por_leer')) || {};
    const suyo = lista.find((uno) => /Ganaste un disco/.test(uno.t));
    return suyo && `${suyo.t} ${suyo.x}`;
  }, null, { timeout: 20000 }).then((dicho) => dicho.jsonValue(), () => '');
  revisa(/Campanas sobre la nieve/.test(aviso) && /Aldea Aurora/.test(aviso), `el disco ya ganado se anuncia al llegar: ${aviso}`);
  await pagina.waitForTimeout(2300);                                        // con dos segundos a la vista ya cuenta como leído
  await apartaLosAvisos(pagina);
  await recienLlegado(pagina);
  await enciendeYApaga(pagina);
  await enLaOrquesta(pagina);
  await pagina.goto(new URL(ORQUESTA, pagina.url()).href);
  await pagina.waitForTimeout(1500);
  revisa((await pagina.locator('.aviso236', { hasText: 'Ganaste un disco' }).count()) === 0, 'el disco se anuncia una sola vez');
  revisa(abierta.errores.length === 0, 'paisaje sonoro con cuenta y en computadora sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

/** Lo que miden los botones y hasta dónde los alcanza el dedo. */
const medidas = (pagina) => pagina.evaluate(() => {
  const botones = [...document.querySelectorAll('.sonidos button')].map((b) => {
    const caja = b.getBoundingClientRect(), alCentro = caja.x + caja.width / 2, esElBoton = (y) => document.elementFromPoint(alCentro, y) === b;
    let arriba = caja.y, abajo = caja.bottom;
    while (esElBoton(arriba - 1)) arriba--;
    while (esElBoton(abajo)) abajo++;
    return { dice: b.textContent, x: caja.x, derecha: caja.right, y: caja.y, toque: abajo - arriba };
  });
  return { botones, ventana: innerWidth, pagina: document.documentElement.scrollWidth };
});

/** En un celular, la página trae esos botones, caben y el dedo los alcanza. */
async function revisaEnCelular(pagina, ruta, cuantos) {
  await va(pagina, ruta);
  // El portal pinta la página antes de mostrarla: hasta entonces nada de ella se puede tocar.
  await pagina.locator('.sonidos button').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => { /* lo dice la revisión que sigue */ });
  const { botones, ventana, pagina: ancho } = await medidas(pagina);
  revisa(botones.length === cuantos, `en celular ${ruta} trae ${cuantos} botones: ${JSON.stringify(botones)}`);
  revisa(ancho <= ventana, `en celular ${ruta} no se desborda a lo ancho: ${ancho} de ${ventana}`);
  for (const suyo of botones) {
    revisa(suyo.x >= 0 && suyo.derecha <= ventana, `en ${ruta} «${suyo.dice}» cabe a lo ancho: de ${suyo.x} a ${suyo.derecha} en ${ventana}`);
    revisa(suyo.toque >= DEDO, `en ${ruta} el dedo alcanza «${suyo.dice}»: ${suyo.toque} px de alto`);
  }
  await captura(pagina, 'celular-' + ruta.split('.')[0]);
}

async function enCelular(navegador) {
  // De visita. La portada de quien todavía no tiene Mitpet no ofrece música: ahí solo se habla de adoptar.
  const deVisita = await abrePagina(navegador, MUNDO.pagina, { ...CELULAR, antes: ponElOido });
  await va(deVisita.pagina, 'index.html');
  revisa((await deVisita.pagina.locator('.sonidos button:visible').count()) === 0, 'la portada de quien llega no trae botones de sonido');
  await revisaEnCelular(deVisita.pagina, MUNDO.pagina, 2);
  await boton(deVisita.pagina, 'ambiente').tap();
  await boton(deVisita.pagina, 'musica').tap();
  await suena(deVisita.pagina, 'musica');
  const tocan = await loQueSuena(deVisita.pagina), pico = await escucha(deVisita.pagina, 3000);
  revisa(iguales(tocan, { musica: MUNDO.musica, ambiente: MUNDO.ambiente }), `de visita también se encienden, con lo del mapa del mundo: ${JSON.stringify(tocan)}`);
  revisa(pico > SE_OYE, `y salen a las bocinas (pico ${pico.toFixed(4)})`);
  await va(deVisita.pagina, ORQUESTA);
  revisa((await deVisita.pagina.locator('#discos').count()) === 1, 'de visita la Orquesta también tiene su estante de discos');
  revisa(deVisita.errores.length === 0, 'paisaje sonoro de visita y en celular sin errores: ' + deVisita.errores.join(' | '));
  await deVisita.cierra();

  const conCuenta = await abrePagina(navegador, LUGAR.pagina, { ...CELULAR, estado: cuentaConElDiscoDeAurora(), antes: ponElOido });
  await revisaEnCelular(conCuenta.pagina, MAPA.pagina, 2);
  await revisaEnCelular(conCuenta.pagina, LUGAR.pagina, 2);
  await revisaEnCelular(conCuenta.pagina, ORQUESTA, 1);          // no es un lugar: lleva música, no ambiente
  revisa(conCuenta.errores.length === 0, 'paisaje sonoro con cuenta y en celular sin errores: ' + conCuenta.errores.join(' | '));
  await conCuenta.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    await enComputadora(navegador);
    await enCelular(navegador);
  } catch (error) {
    fallas.push(String(error.stack).slice(0, 700));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: la música, los ambientes y los discos, en computadora y en celular, con cuenta y de visita');
  process.exit(fallas.length ? 1 : 0);
})();
