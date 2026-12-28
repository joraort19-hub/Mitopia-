// La Casa de Subastas en el navegador: ganar un lote, retirarse de otro y vender una pieza propia.
//   node herramientas/tesoros/pruebas/subastas.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, cabeceraAlDia, corre } = require('./escenario.cjs');

const FIN = '.ts-sale-de-la-sala';

/** Puja cada vez que toca, hasta que la subasta termina. */
async function pujaHastaElFinal(pagina) {
  for (let vuelta = 0; vuelta < 200 && !await pagina.locator(FIN).count(); vuelta++) {
    await pagina.locator('.ts-puja:not([disabled])').first().click({ timeout: 400 }).catch(() => {});
    await pagina.waitForTimeout(200);
  }
  await pagina.waitForSelector(FIN, { timeout: 5000 });
}

corre('subastas', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'subastas.html', pantalla, {
    modulo: 'subastas',
    prepara: (laPartida) => { laPartida.coins = 3000000; laPartida.owned.push('n24_teleferico_de_cristal_flotante'); },
  });
  const antes = await partida(pagina), { lotes } = antes.clasico.tesoros.subastas;

  // La entrada: tres lotes que no se tienen, y se queda todo el día con los mismos.
  assert.equal(await pagina.locator('.ts-lote').count(), 3);
  assert.equal(new Set(lotes).size, 3, 'tres piezas distintas');
  assert.ok(lotes.every((id) => !antes.owned.includes(id)), 'se subastan piezas que no tienes');
  await sinDesborde(pagina, 'la entrada de las subastas');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#subastas-dyn button', 'la entrada de las subastas');
  await captura(pagina, `subastas-1-entrada-${pantalla}`);

  // Ganar un lote: se paga justo lo que dice el martillo y la pieza pasa a la colección.
  await pagina.locator('.ts-entra-lote').first().click();
  assert.equal(await pagina.locator('.ts-postores li').count(), 3, 'pujan tres tenderos');
  await sinDesborde(pagina, 'la sala');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.ts-mandos button', 'la sala');
  await captura(pagina, `subastas-2-sala-${pantalla}`, { completa: false });
  await pujaHastaElFinal(pagina);
  assert.match(await pagina.locator('.ts-martillo').textContent(), /¡Vendido! .+ se va contigo por/);
  await captura(pagina, `subastas-3-ganada-${pantalla}`, { completa: false });
  const precio = Number((await pagina.locator('.ts-precio b').textContent()).replace(/\D/g, ''));
  const ganada = await partida(pagina);
  assert.ok(ganada.owned.includes(lotes[0]), 'la pieza ganada está en la colección');
  assert.equal(ganada.coins, antes.coins - precio, 'se paga lo que se pujó, ni más ni menos');
  assert.ok(precio > 0 && ganada.clasico.tesoros.subastas.hechos[lotes[0]] === 'mia');
  await cabeceraAlDia(pagina, 'después de ganar');

  // Retirarse de otro: no cuesta nada y se la lleva un tendero.
  await pagina.locator(FIN).click();
  assert.match(await pagina.locator('.ts-lote').first().textContent(), /Te la llevaste/);
  await pagina.locator('.ts-entra-lote').first().click();
  await pagina.locator('.ts-se-retira').click();
  await pagina.waitForSelector(FIN);
  const retirada = await partida(pagina);
  assert.equal(retirada.coins, ganada.coins, 'retirarse no cuesta');
  assert.ok(!retirada.owned.includes(lotes[1]));
  await pagina.locator(FIN).click();
  assert.match(await pagina.locator('.ts-lote').nth(1).textContent(), /Se la llevó/);

  // Al recargar, los lotes cerrados siguen cerrados.
  await pagina.reload();
  await pagina.waitForSelector('.ts-lote');
  assert.equal(await pagina.locator('.ts-entra-lote').count(), 1, 'solo queda una subasta por abrir');

  // Vender una pieza propia: sale una al día, se cobra lo que se ofreció y la pieza deja la colección.
  await pagina.locator('.ts-saca-pieza').click();
  await pagina.locator('.ts-ventana .ts-pieza[data-id="n24_teleferico_de_cristal_flotante"]').click();
  await captura(pagina, `subastas-4-venta-${pantalla}`, { completa: false });
  await pagina.locator('.ts-empieza-venta').click();
  await pagina.locator('.ts-adelanta').click();
  await pagina.waitForSelector(FIN, { timeout: 15000 });
  const vendida = await partida(pagina), dicho = await pagina.locator('.ts-martillo').textContent();
  if (/¡Vendido a /.test(dicho)) {
    const pagado = Number((await pagina.locator('.ts-precio b').textContent()).replace(/\D/g, ''));
    assert.equal(vendida.coins, retirada.coins + pagado, 'se cobra lo que ofrecieron');
    assert.ok(!vendida.owned.includes('n24_teleferico_de_cristal_flotante'), 'la pieza vendida ya no está');
    await cabeceraAlDia(pagina, 'después de vender');
  } else {
    assert.match(dicho, /Hoy nadie se animó/);
    assert.ok(vendida.owned.includes('n24_teleferico_de_cristal_flotante'), 'si nadie la quiso, vuelve');
    assert.equal(vendida.coins, retirada.coins);
  }
  await pagina.locator(FIN).click();
  assert.equal(await pagina.locator('.ts-saca-pieza:not([disabled])').count(), 0, 'una venta al día');
  await sinDesborde(pagina, 'la entrada al terminar');
  await cierra();
  return errores;
});
