// El álbum, la repisa y la pared del Cuarto, las postales del Río y la Orilla y el título en Mundo vivo.
//   node herramientas/secretos/pruebas/album_y_cuarto.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { HISTORIAS, TIERRAS, abre, botonesAlDedo, captura, conTierras, corre, lugaresDe, misSecretos, partida, sinDesborde, va } = require('./escenario.cjs');

corre('álbum y Cuarto', async (navegador, pantalla) => {
  // Con una partida nueva, el álbum enseña todo por encontrar y el camino a cada lugar.
  const nuevo = await abre(navegador, 'secretos.html', pantalla);
  await nuevo.pagina.waitForSelector('.sc-tierra');
  assert.match(await nuevo.pagina.locator('#secretos-dyn').textContent(), /Has encontrado 0 de 89 secretos/);
  assert.equal(await nuevo.pagina.locator('a.sc-casilla').count(), 89);
  assert.equal(await nuevo.pagina.locator('.sc-tierra').count(), 9);
  await nuevo.cierra();

  // Con Aurora completa y dos lugares del Centro.
  const guardado = conTierras(['aurora']);
  Object.assign(guardado.hallados, { banco: '2026-01-01', cocina: '2026-01-01' });
  const { pagina, errores, cierra } = await abre(navegador, 'secretos.html', pantalla, guardado);
  await pagina.waitForSelector('.sc-llena');
  const van = lugaresDe('aurora').length + 2;
  assert.match(await pagina.locator('#secretos-dyn').textContent(), new RegExp(`Has encontrado ${van} de 89 secretos`));
  assert.ok((await pagina.locator('#secretos-aurora').textContent()).includes(TIERRAS.aurora.tesoro.nombre));
  await sinDesborde(pagina, 'el álbum');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#secretos-dyn button, #secretos-dyn a', 'el álbum');
  await captura(pagina, `album-1-${pantalla}`);
  await pagina.click('[data-lugar="banco"]');
  await pagina.waitForSelector('.sc-mirador[open] .sc-hallado');
  assert.ok((await pagina.locator('.sc-texto').textContent()).includes(HISTORIAS.banco.secreto.relato), 'un recuerdo se vuelve a leer');
  await pagina.click('.sc-cierra');

  // La repisa: el tesoro le hace bien al Mitpet una vez al día.
  const alMitpet = async (cambia) => pagina.evaluate((cuanto) => {
    const cuenta = localStorage.getItem('mitopia_sesion'), laPartida = window.MITOPIA_CLASICA.lee(cuenta);
    if (cuanto != null) {
      laPartida.pets.forEach((mitpet) => { for (const necesidad of 'hefl') mitpet.needs[necesidad] = cuanto; });
      window.MITOPIA_CLASICA.escribe(cuenta, laPartida);
    }
    return laPartida.pets.map((mitpet) => mitpet.needs);
  }, cambia);
  const { necesidad } = TIERRAS.aurora.tesoro;
  await alMitpet(40);
  await va(pagina, 'cuarto.html', '.sc-repisa');
  const suma = async () => (await alMitpet(null)).reduce((total, needs) => total + needs[necesidad], 0);
  const antes = await suma();
  await pagina.click('[data-tesoro="aurora"]');
  assert.match(await pagina.locator('.sc-dice-repisa').textContent(), /\+15 de/);
  // Las necesidades bajan solas con el tiempo: por eso se compara con un punto de margen.
  const subio = async () => Math.round(await suma() - antes);
  assert.equal(await subio(), 15);
  assert.ok(await pagina.evaluate(() => document.activeElement.matches('[data-tesoro="aurora"]')), 'el foco sigue en el tesoro');
  await pagina.click('[data-tesoro="aurora"]');
  assert.match(await pagina.locator('.sc-dice-repisa').textContent(), /ya hizo lo suyo por hoy/);
  assert.equal(await subio(), 15, 'una vez al día');
  assert.equal(await pagina.locator('a.sc-casilla').count(), 8, 'los ocho que faltan llevan al álbum');

  // La pared: caben cuatro, se descuelgan al tocarlos otra vez y siguen ahí al volver.
  const recuerdos = pagina.locator('[data-recuerdo]');
  assert.equal(await recuerdos.count(), van);
  for (let cual = 0; cual < 5; cual++) await recuerdos.nth(cual).click();
  assert.match(await pagina.locator('.sc-dice-repisa').textContent(), /caben 4/);
  assert.equal(await pagina.locator('.sc-pared > span').count(), 4);
  await recuerdos.nth(0).click();
  assert.equal(await pagina.locator('.sc-pared > span').count(), 3);
  await sinDesborde(pagina, 'el Cuarto');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.sc-repisa button, .sc-repisa a', 'la repisa');
  await va(pagina, 'cuarto.html', '.sc-pared > span');
  assert.equal((await misSecretos(pagina)).pared.length, 3);
  await captura(pagina, `album-2-cuarto-${pantalla}`);

  // El título de la tierra se puede elegir en Mundo vivo.
  await va(pagina, 'mundo.html', 'body[data-pagina="mundo"], main');
  await pagina.waitForFunction((titulo) => document.querySelector('main').textContent.includes(titulo), TIERRAS.aurora.titulo);

  // El Río no tiene página: del álbum se llega a su postal, sobre el mapa del Centro, y desde ella se explora.
  await va(pagina, 'secretos.html', 'a.sc-casilla');
  await Promise.all([pagina.waitForURL(/isla\.html/), pagina.click('a.sc-casilla[href*="accion=manantial"]')]);
  await pagina.waitForSelector('dialog.postal254 .sc-invita');
  await pagina.click('dialog.postal254 .sc-invita');
  await pagina.waitForSelector('.sc-mirador[open] .sc-pide');
  assert.ok((await pagina.locator('.sc-texto').textContent()).includes(HISTORIAS['isla-rio'].leyenda));
  await captura(pagina, `album-3-rio-${pantalla}`, { completa: false });
  assert.ok((await partida(pagina)).coins >= 0);
  await cierra();
  return [...nuevo.errores, ...errores];
});
