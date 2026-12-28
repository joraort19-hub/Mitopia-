// La maleta de expedición en el navegador: empacar, salir, que las piezas queden ocupadas y volver con su relato.
//   node herramientas/tesoros/pruebas/maleta.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { abre, cambiaLaPartida, partida, esperaLosTesoros, captura, sinDesborde, botonesAlDedo, corre } = require('./escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const elige = async (pagina, familia, pieza) => {
  await pagina.click(`.ts-familia[data-familia="${familia}"]`);
  await pagina.click(`.ts-pieza[data-id="${pieza}"]`);
};

corre('maleta', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'expediciones.html', pantalla, { modulo: 'maleta' });
  assert.equal(await pagina.locator('.ts-maleta').count(), 3, 'cada criatura en casa tiene su maleta');
  await captura(pagina, `maleta-1-${pantalla}`);

  // Se empacan tres piezas para ir a Aldea Aurora: las alas, la mochila de esa tierra y la brújula.
  const tarjeta = pagina.locator('.exp237').first();
  await tarjeta.locator('select[name="tierra"]').selectOption('aurora');
  await tarjeta.locator('select[name="dur"]').selectOption('aventura');
  await tarjeta.locator('.ts-abre').click();
  await pagina.waitForSelector('dialog.ts-ventana[open]');
  await elige(pagina, 'alas', 'murcielago');
  await elige(pagina, 'alas', 'hada');                       // de la misma familia: toma el lugar de la otra
  assert.equal(await pagina.locator('.ts-pieza.elegida').count(), 1, 'solo va una pieza por familia');
  await elige(pagina, 'mochilas', 'r_cohete_escarcha');
  await elige(pagina, 'guias', 'o24_brujula_dorada');
  await pagina.click('.ts-familia[data-familia="juguetes"]');
  await pagina.click('.ts-pieza[data-id="e24_peluche_oso"]');     // la cuarta no cabe
  assert.match(await pagina.locator('.ts-pie span').textContent(), /llena/);
  await captura(pagina, `maleta-2-elige-${pantalla}`, { completa: false });
  if (pantalla === 'celular') await botonesAlDedo(pagina, 'dialog.ts-ventana button', 'la ventana de la maleta');
  await pagina.click('.ts-listo');
  await pagina.waitForSelector('dialog.ts-ventana', { state: 'detached' });

  assert.equal(await tarjeta.locator('.ts-carga li').count(), 3);
  const deLaMochila = await tarjeta.locator('.ts-carga li', { hasText: 'Mochila cohete de escarcha' }).textContent();
  assert.match(deLaMochila, /30 % más Mitopuntos/, 'la mochila de Aurora y Súper rara va a nivel 3 en Aurora');
  await tarjeta.locator('select[name="tierra"]').selectOption('oasis');
  assert.match(await tarjeta.locator('.ts-carga li', { hasText: 'Mochila cohete de escarcha' }).textContent(), /20 % más Mitopuntos/, 'en otra tierra baja un nivel');
  await tarjeta.locator('select[name="tierra"]').selectOption('aurora');
  await sinDesborde(pagina, 'expediciones con la maleta hecha');
  await captura(pagina, `maleta-3-lista-${pantalla}`);

  // Sale: el viaje guarda la maleta y su relato, vuelve antes y las piezas quedan ocupadas.
  await tarjeta.locator('.exp-form button').click();
  await pagina.waitForSelector('.exp237.fuera .ts-lleva');
  const alSalir = await partida(pagina), viaje = alSalir.pets[0].exp;
  assert.deepEqual(viaje.maleta, ['hada', 'r_cohete_escarcha', 'o24_brujula_dorada']);
  assert.equal(viaje.tie, 'aurora');
  const DOS_HORAS = 2 * 3600e3;
  assert.equal(viaje.fin - viaje.ini, DOS_HORAS * 0.75, 'las alas de nivel 2 (Mega raras, de otra tierra) acortan el viaje 25 %');
  assert.match(viaje.relato, /alas de hada/);
  assert.match(viaje.relato, /brújula dorada/);
  assert.ok(viaje.mp >= 4000 * 1.3 - 1, 'la mochila sube los Mitopuntos 30 %');
  assert.equal(alSalir.clasico.tesoros.descanso.hada, viaje.fin + 24 * 3600e3, 'cada pieza descansa un día después de volver');
  assert.match(await pagina.locator('#aviso').textContent(), /salió de aventura a Aldea Aurora con alas de hada, mochila cohete de escarcha y brújula dorada/);
  await pagina.waitForFunction(() => [...document.querySelectorAll('.exp237 img[data-criatura]')].every((retrato) => retrato.dataset.listo2), null, { timeout: 5000 })
    .catch(() => assert.fail('al salir de viaje, las tarjetas se quedaron sin el retrato de las criaturas'));
  await captura(pagina, `maleta-4-de-viaje-${pantalla}`);

  // Otra criatura no puede llevarse lo que ya va de viaje.
  await pagina.locator('.exp237:not(.fuera) .ts-abre').first().click();
  await pagina.click('.ts-familia[data-familia="alas"]');
  assert.equal(await pagina.locator('.ts-pieza[data-id="hada"]').isDisabled(), true);
  assert.match(await pagina.locator('.ts-pieza[data-id="hada"]').textContent(), /está de viaje con Grifito/);
  await pagina.click('.ts-cierra');

  // Vuelve: el aviso cuenta el relato y las piezas descansan.
  await cambiaLaPartida(pagina, (laPartida) => {
    const elViaje = laPartida.pets[0].exp, adelanto = elViaje.fin - Date.now() + 1000;
    elViaje.ini -= adelanto;
    elViaje.fin -= adelanto;
    laPartida.clasico.tesoros.descanso.hada -= adelanto;
  });
  await pagina.reload();
  await esperaLosTesoros(pagina, 'maleta');
  await pagina.waitForSelector('.av236, .aviso236, [class*="avs"], .tarjeta-aviso', { timeout: 5000 }).catch(() => {});
  const alVolver = await partida(pagina);
  assert.equal(alVolver.pets[0].exp, undefined, 'la criatura ya volvió');
  assert.match(await pagina.locator('body').textContent(), /Con sus alas de hada tomó la ruta más corta y volvió antes\./);
  await captura(pagina, `maleta-5-regreso-${pantalla}`, { completa: false });
  await apartaLosAvisos(pagina);
  await pagina.locator('.exp237 .ts-abre').first().click();
  await pagina.click('.ts-familia[data-familia="alas"]');
  assert.match(await pagina.locator('.ts-pieza[data-id="hada"]').textContent(), /descansa/);
  await cierra();
  return errores;
});
