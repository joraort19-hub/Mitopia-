// Las pociones fuera de su Botica: el agua de cada mapa, la tira de cada página, la toma y el antifaz.
//   node herramientas/pociones/pruebas/mundo.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, corre } = require('../../tesoros/pruebas/escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const MAPAS = ['isla.html', ...['aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'].map((tierra) => `ciudad-${tierra}.html`)];

/** ¿Se ve el frasco, dentro del mapa, sin que nada lo tape? */
const seVeElFrasco = (pagina) => pagina.$eval('.agua-mapa', (frasco) => {
  frasco.scrollIntoView({ block: 'center' });
  const { left, top, width, height } = frasco.getBoundingClientRect(), mapa = frasco.closest('.mapa').getBoundingClientRect();
  const encima = document.elementFromPoint(left + width / 2, top + height / 2);
  return { adentro: left >= mapa.left && left + width <= mapa.right && top >= mapa.top - 4 && top + height <= mapa.bottom + 4, libre: frasco.contains(encima), encima: encima && encima.className };
});

corre('las pociones en el mundo', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, MAPAS[0], pantalla, {
    prepara: (laPartida) => {
      laPartida.clasico.pociones = { recetas: {}, hechas: {}, dosis: { raiz: [0], sabor: [0], brazo: [0, 0], cuerda: [0], antifaz: [0], eclipse: [0] }, rep: 0, bienvenida: 1 };
    },
  });
  for (const mapa of MAPAS) {
    if (mapa !== MAPAS[0]) await pagina.goto(new URL(mapa, pagina.url()).href);
    await pagina.waitForSelector('.agua-mapa', { timeout: 15000 });
    await pagina.waitForTimeout(900);
    await apartaLosAvisos(pagina);
    const { adentro, libre, encima } = await seVeElFrasco(pagina);
    assert.ok(adentro && libre, `${mapa}: el frasco no se ve entero (adentro: ${adentro}, encima: ${encima})`);
    await sinDesborde(pagina, mapa);
    await captura(pagina, `mundo-${mapa.replace('.html', '')}-${pantalla}`, { completa: false });
  }

  // Llenar el frasco: suma uno y ya no brota otro hasta mañana.
  await pagina.locator('.agua-mapa').click({ force: true });
  await pagina.waitForSelector('.mapa');
  await pagina.waitForFunction(() => !document.querySelector('.agua-mapa'));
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

  // El antifaz: los brillos escondidos se ven de lejos.
  await pagina.goto(new URL('botiquin.html', pagina.url()).href);
  await pagina.locator('[data-id="antifaz"] .po-usa').click();
  await pagina.waitForSelector('.po-activa');
  await pagina.goto(new URL('isla.html', pagina.url()).href);
  await pagina.waitForSelector('.mapa.con-antifaz');
  await pagina.waitForTimeout(900);
  await pagina.locator('.mapa').first().scrollIntoViewIfNeeded();
  await captura(pagina, `mundo-antifaz-${pantalla}`, { completa: false });
  await cierra();
  return errores;
});
