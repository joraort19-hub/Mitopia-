// La Orquesta en el navegador: sentar a la banda, ensayar, dar el concierto del día y la gira.
//   node herramientas/tesoros/pruebas/orquesta.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, cabeceraAlDia, corre, idsDelCatalogo } = require('./escenario.cjs');

const lasPiezas = idsDelCatalogo();

corre('orquesta', async (navegador, pantalla) => {
  // Sin instrumentos: no se puede dar concierto, y la silla dice dónde los venden.
  let abierta = await abre(navegador, 'tesoros.html?hoja=orquesta', pantalla, { modulo: 'orquesta', prepara: (laPartida) => { laPartida.owned = ['hada']; } });
  assert.equal(await abierta.pagina.locator('.ts-silla.vacia').count(), 5, 'cinco sillas libres');
  assert.ok(await abierta.pagina.locator('.ts-da').isDisabled() && await abierta.pagina.locator('.ts-ensaya').isDisabled());
  await sinDesborde(abierta.pagina, 'la orquesta vacía');
  await captura(abierta.pagina, `orquesta-1-vacia-${pantalla}`);
  await abierta.pagina.locator('.ts-sienta[data-silla="melodia"]').click();
  assert.match(await abierta.pagina.locator('.ts-ventana').textContent(), /Todavía no tienes un instrumento para esta silla/);
  assert.equal(await abierta.pagina.locator('.ts-ventana .ts-vacio a[href]').count(), 1);
  const errores = abierta.errores.slice();
  await abierta.cierra();

  // Con todos los instrumentos: se acomodan solos y llegan a tres estrellas.
  abierta = await abre(navegador, 'tesoros.html?hoja=orquesta', pantalla, { modulo: 'orquesta', dato: lasPiezas, prepara: (laPartida, ids) => { laPartida.owned = ids; laPartida.xp = 0; } });
  const { pagina } = abierta, antes = await partida(pagina);
  await pagina.locator('.ts-acomoda').click();
  assert.equal(await pagina.locator('.ts-silla.vacia').count(), 0, 'la banda está completa');
  assert.equal(await pagina.locator('.ts-aplauso .ts-estrellas').getAttribute('aria-label'), '3 de 3 estrellas');
  assert.equal(new Set(Object.values((await partida(pagina)).clasico.tesoros.orquesta.banda)).size, 5, 'cinco piezas distintas');
  await sinDesborde(pagina, 'la banda completa');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#orquesta-dyn button', 'la orquesta');
  await captura(pagina, `orquesta-2-banda-${pantalla}`);

  // Dejar una silla libre baja la nota; ensayar se prende y se apaga.
  await pagina.locator('.ts-sienta[data-silla="adornos"]').click();
  await pagina.locator('.ts-levanta').click();
  assert.equal(await pagina.locator('.ts-silla.vacia').count(), 1);
  await pagina.locator('.ts-acomoda').click();
  await pagina.locator('.ts-ensaya').click();
  assert.equal(await pagina.locator('.ts-ensaya').getAttribute('aria-pressed'), 'true');
  await pagina.locator('.ts-ensaya').click();
  assert.equal(await pagina.locator('.ts-ensaya').getAttribute('aria-pressed'), 'false');

  // Solo se da concierto en la tierra de hoy.
  await pagina.locator('.ts-tierra-gira[aria-pressed="false"]').first().click();
  assert.ok(await pagina.locator('.ts-da').isDisabled(), 'en otra tierra solo se ensaya');
  await pagina.locator('.ts-tierra-gira', { hasText: 'Hoy' }).click();

  // El concierto: dura catorce segundos, paga sus estrellas y la primera vez de la tierra.
  await pagina.locator('.ts-acomoda').click();
  await pagina.locator('.ts-da').click();
  await pagina.waitForSelector('.ts-escenario.de-gala');
  await captura(pagina, `orquesta-3-concierto-${pantalla}`, { completa: false });
  await pagina.waitForSelector('.ts-fin-concierto', { timeout: 25000 });
  await captura(pagina, `orquesta-4-aplauso-${pantalla}`, { completa: false });
  assert.match(await pagina.locator('.ts-fin-concierto').textContent(), /Ganaste 7,000 MP\..+10,000 MP por tus tres estrellas/s);
  const despues = await partida(pagina);
  assert.equal(despues.coins, antes.coins + 17000);
  assert.deepEqual(Object.values(despues.clasico.tesoros.orquesta.gira), [3]);
  await pagina.keyboard.press('Escape');
  await cabeceraAlDia(pagina, 'después del concierto');
  assert.ok(await pagina.locator('.ts-da').isDisabled(), 'uno al día');
  assert.match(await pagina.locator('.ts-gira h2').textContent(), /1 de 9 tierras/);

  // Al volver a la página, la banda sigue sentada y el concierto ya se dio.
  await pagina.reload();
  await pagina.waitForSelector('.ts-silla');
  assert.equal(await pagina.locator('.ts-silla.vacia').count(), 0);
  assert.ok(await pagina.locator('.ts-da').isDisabled());
  errores.push(...abierta.errores);
  await abierta.cierra();
  return errores;
});
