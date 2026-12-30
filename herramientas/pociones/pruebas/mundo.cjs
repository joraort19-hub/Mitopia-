// Las pociones fuera de su Botica: el agua de cada mapa, la tira de cada página, la toma y el antifaz.
//   node herramientas/pociones/pruebas/mundo.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, corre } = require('../../tesoros/pruebas/escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const MAPAS = ['isla.html', ...['aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'].map((tierra) => `ciudad-${tierra}.html`)];

const EL_AGUA = '.por-aqui [data-cual="agua"]';

/** ¿Se ve el frasco en su tarjeta, entero y sin que nada lo tape? */
const seVeElFrasco = (pagina) => pagina.$eval(`${EL_AGUA} .agua-frasco`, (frasco) => {
  frasco.scrollIntoView({ block: 'center' });
  const { left, top, width, height } = frasco.getBoundingClientRect(), tarjeta = frasco.closest('li').getBoundingClientRect();
  const encima = document.elementFromPoint(left + width / 2, top + height / 2);
  return { adentro: left >= tarjeta.left && left + width <= tarjeta.right && top >= tarjeta.top && top + height <= tarjeta.bottom, libre: frasco.contains(encima), encima: encima && encima.className };
});

corre('las pociones en el mundo', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, MAPAS[0], pantalla, {
    prepara: (laPartida) => {
      laPartida.clasico.pociones = { recetas: {}, hechas: {}, dosis: { raiz: [0], sabor: [0], brazo: [0, 0], cuerda: [0], antifaz: [0], eclipse: [0] }, rep: 0, bienvenida: 1 };
    },
  });
  for (const mapa of MAPAS) {
    if (mapa !== MAPAS[0]) await pagina.goto(new URL(mapa, pagina.url()).href);
    await pagina.waitForSelector(EL_AGUA, { timeout: 15000 });
    await pagina.waitForTimeout(900);
    await apartaLosAvisos(pagina);
    const { adentro, libre, encima } = await seVeElFrasco(pagina);
    assert.ok(adentro && libre, `${mapa}: el frasco no se ve entero (adentro: ${adentro}, encima: ${encima})`);
    await sinDesborde(pagina, mapa);
    await captura(pagina, `mundo-${mapa.replace('.html', '')}-${pantalla}`, { completa: false });
  }

  // Llenar el frasco: suma uno y ya no brota otro hasta mañana.
  await pagina.locator(`${EL_AGUA} a`).click();
  await pagina.waitForSelector(EL_AGUA, { state: 'detached' });
  await pagina.waitForSelector('.mapa');
  assert.equal((await partida(pagina)).clasico.pociones.aguas.oasis.n, 1);

  // La tira de la página del Mitpet: tomar una desde ahí la gasta, y sale el frasco inclinándose.
  await pagina.goto(new URL('criatura.html', pagina.url()).href);
  await pagina.waitForSelector('.poc-tira');
  await captura(pagina, `mundo-tira-${pantalla}`, { completa: false });
  await sinDesborde(pagina, 'la tira');
  await pagina.locator('.poc-ficha[href*="accion=pocion"]').first().click();
  await pagina.waitForSelector('.poc-sorbo', { state: 'attached', timeout: 15000 });
  await pagina.waitForSelector('.poc-sorbo', { state: 'detached', timeout: 8000 });
  assert.equal((await partida(pagina)).clasico.pociones.usadas, 1);

  // El antifaz: antes de explorar se ve qué se esconde en el mapa, y se elige.
  await pagina.goto(new URL('pociones.html?hoja=botiquin', pagina.url()).href);
  await pagina.locator('[data-id="antifaz"] .po-usa').click();
  await pagina.waitForSelector('.po-activa');
  await pagina.goto(new URL('isla.html', pagina.url()).href);
  const explorar = pagina.locator('.por-aqui [data-cual="explorar"]');
  await explorar.waitFor();
  assert.ok(await explorar.locator('a').count() > 1, 'con el antifaz se elige qué buscar');
  await explorar.scrollIntoViewIfNeeded();
  await captura(pagina, `mundo-antifaz-${pantalla}`, { completa: false });
  await cierra();
  return errores;
});
