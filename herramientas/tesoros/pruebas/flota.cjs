// La Flota en el navegador: sin vehículo, un viaje por aire, la postal al volver y el premio de un camino completo.
//   node herramientas/tesoros/pruebas/flota.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, cambiaLaPartida, partida, captura, sinDesborde, botonesAlDedo, cabeceraAlDia, corre } = require('./escenario.cjs');

corre('la Flota', async (navegador, pantalla) => {
  // Sin vehículo: dice cuáles hay y dónde se consiguen.
  let abierta = await abre(navegador, 'expediciones.html?hoja=flota', pantalla, { modulo: 'flota' });
  assert.equal(await abierta.pagina.locator('.ts-postal').count(), 9, 'nueve destinos');
  assert.equal(await abierta.pagina.locator('.ts-mi-flota .ts-donde li').count(), 22, 'los veintidós vehículos que hay');
  await abierta.pagina.locator('.ts-ve[data-destino="templo"]').click();
  assert.match(await abierta.pagina.locator('.ts-ventana').textContent(), /solo se llega por agua, y todavía no tienes en qué/);
  assert.ok(await abierta.pagina.locator('.ts-ventana .ts-donde a[href]').count() >= 1);
  await sinDesborde(abierta.pagina, 'la Flota sin vehículos');
  await captura(abierta.pagina, `flota-1-sin-vehiculo-${pantalla}`, { completa: false });
  const errores = abierta.errores.slice();
  await abierta.cierra();

  // Un viaje: solo se ofrecen los vehículos de ese camino.
  abierta = await abre(navegador, 'expediciones.html?hoja=flota', pantalla, { modulo: 'flota', prepara: (laPartida) => {
    laPartida.owned.push('m24_globo_aerostatico', 'm24_bote_de_remos', 'n246_velero_volador_de_nubes');
    laPartida.clasico.tesoros.flota = { sellos: { globos: 1000, mesa: 1000 }, caminos: {} };
  } });
  const { pagina } = abierta;
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#flota-dyn button', 'la Flota');
  await captura(pagina, `flota-2-postales-${pantalla}`);
  await pagina.locator('.ts-ve[data-destino="islotes"]').click();
  assert.deepEqual((await pagina.$$eval('.ts-ventana .ts-pieza', (piezas) => piezas.map(({ dataset }) => dataset.id))).sort(), ['m24_globo_aerostatico', 'n246_velero_volador_de_nubes']);
  await pagina.locator('.ts-ventana .ts-pieza[data-id="m24_globo_aerostatico"]').click();
  await captura(pagina, `flota-3-quien-${pantalla}`, { completa: false });
  await pagina.locator('.ts-viajero:not([disabled])').first().click();
  const viaje = (await partida(pagina)).pets.map(({ exp }) => exp).find(Boolean);
  assert.equal(viaje.vehiculo, 'm24_globo_aerostatico');
  assert.equal(viaje.destino, 'Los Islotes Sueltos');
  assert.ok(viaje.mp >= 5000, 'la primera visita trae su premio');
  assert.match(await pagina.locator('.ts-postal', { hasText: 'Los Islotes Sueltos' }).textContent(), /va en camino/);
  assert.match(await pagina.locator('.ts-vehiculo.fuera').textContent(), /[Ee]stá de viaje con/);
  await captura(pagina, `flota-4-en-camino-${pantalla}`, { completa: false });

  // Vuelve: la postal tiene su historia y las tres del camino traen premio, una sola vez.
  await cambiaLaPartida(pagina, (laPartida) => {
    const viajera = laPartida.pets.find(({ exp }) => exp);
    viajera.exp.fin = Date.now() - 1000;
    laPartida.clasico.tesoros.flota.sellos.islotes = Date.now() - 1000;
  });
  const antes = (await partida(pagina)).coins;
  await pagina.reload();
  await pagina.waitForSelector('.ts-postal');
  // Los avisos salen de a uno: antes se lee el de quien volvió del viaje.
  await pagina.waitForFunction(() => document.body.textContent.includes('¡Camino completo!'), null, { timeout: 25000 });
  await captura(pagina, `flota-5-camino-completo-${pantalla}`, { completa: false });
  const completo = await partida(pagina);
  assert.equal(completo.clasico.tesoros.flota.caminos.aire, 1);
  assert.ok(completo.coins >= antes + 15000, 'el premio del camino');
  assert.match(await pagina.locator('.ts-postal', { hasText: 'Los Islotes Sueltos' }).textContent(), /dos gárgolas que siguen platicando/);
  await cabeceraAlDia(pagina, 'después del premio');
  await pagina.reload();
  await pagina.waitForSelector('.ts-postal');
  assert.equal((await partida(pagina)).coins, completo.coins, 'no se paga dos veces');
  await sinDesborde(pagina, 'la Flota con postales');
  errores.push(...abierta.errores);
  await abierta.cierra();
  return errores;
});
