// Cada objeto despierta en un lugar, en el navegador: el libro, la pista, el aviso en el lugar y el despertar.
//   node herramientas/tesoros/pruebas/resonancias.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { abre, cuantasPiezas, partida, esperaLosTesoros, captura, sinDesborde, botonesAlDedo, cabeceraAlDia, corre } = require('./escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

corre('resonancias', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'album.html?hoja=resonancias', pantalla, { modulo: 'resonancias' });
  const libro = pagina.locator('#resonancias-dyn');
  assert.match(await libro.textContent(), new RegExp(`Has despertado 0 de ${cuantasPiezas()} piezas`));
  assert.equal(await libro.locator('.ts-libro-tierra').count(), 9, 'una sección por tierra');
  assert.equal(await libro.locator('.ts-hoja.dormida').count(), 13, 'las 13 piezas de la colección esperan su rincón');
  await sinDesborde(pagina, 'el Libro de resonancias');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#resonancias-dyn button, #resonancias-dyn a.btn', 'el libro');
  await captura(pagina, `resonancias-1-libro-${pantalla}`);

  // La pista cuesta 500 MP y dice el lugar exacto.
  const antes = await partida(pagina);
  const regadera = libro.locator('.ts-hoja', { hasText: 'Regadera' });
  assert.match(await regadera.textContent(), /algún rincón del Centro de Mitopía/);
  await regadera.locator('.ts-pista').click();
  assert.match(await libro.locator('.ts-hoja', { hasText: 'Regadera' }).textContent(), /Despierta en la Floristería/);
  assert.equal((await partida(pagina)).coins, antes.coins - 500);
  await cabeceraAlDia(pagina, 'al pagar una pista');
  assert.equal(await libro.locator('.ts-hoja', { hasText: 'Regadera' }).locator('a.btn').getAttribute('href'), 'jardin.html');

  // En su lugar, algo vibra; al tocarlo la pieza despierta y paga su premio.
  await pagina.goto(new URL('jardin.html', pagina.url()).href);
  await esperaLosTesoros(pagina, 'resonancias');
  await apartaLosAvisos(pagina);
  await pagina.waitForSelector('.ts-llamada');
  await captura(pagina, `resonancias-2-llamada-${pantalla}`, { completa: false });
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.ts-llamada button', 'el aviso del lugar');
  await pagina.click('.ts-despierta');
  await pagina.waitForSelector('dialog.ts-ventana-eco[open]');
  assert.match(await pagina.locator('dialog.ts-ventana-eco').textContent(), /¡Regadera despertó!.*Tu regadera se llena sola en la Floristería/s);
  await botonesAlDedo(pagina, 'dialog.ts-ventana-eco :is(button, a.btn)', 'la ventana de la pieza que despierta');
  await captura(pagina, `resonancias-3-despierta-${pantalla}`, { completa: false });
  await pagina.click('dialog.ts-ventana-eco button.ts-cierra.verde-b');
  const despues = await partida(pagina);
  assert.ok(despues.clasico.tesoros.ecos.o24_regadera, 'queda anotado que despertó');
  assert.equal(despues.coins, antes.coins - 500 + 1000, 'despertar paga 1,000 MP');
  assert.equal(await pagina.locator('.ts-llamada').count(), 0, 'ya no vibra nada aquí');
  assert.ok(!despues.clasico.tesoros.llamadas.includes('jardin'), 'el portal ya no pide el módulo en este lugar');

  // Una pieza legendaria lo anota en su bitácora; un interior de otra tierra también cuenta como lugar.
  await pagina.goto(new URL('tiendas.html?hoja=boutique', pagina.url()).href);
  await esperaLosTesoros(pagina, 'resonancias');
  await apartaLosAvisos(pagina);
  await pagina.click('.ts-despierta');
  await pagina.waitForSelector('dialog.ts-ventana-eco[open]');
  assert.match(await pagina.locator('dialog.ts-ventana-eco h2').textContent(), /Sombrero de mago despertó/);
  await pagina.click('dialog.ts-ventana-eco button.ts-cierra.verde-b');
  const conBitacora = await partida(pagina);
  assert.deepEqual(conBitacora.clasico.tesoros.bitacora.mago.n.map((renglon) => renglon.slice(1)), [['eco', 'la Tienda de Magia']]);

  await pagina.goto(new URL('cielo.html?en=aurora-mirador-de-auroras', pagina.url()).href);
  await esperaLosTesoros(pagina, 'resonancias');
  await apartaLosAvisos(pagina);
  await pagina.click('.ts-despierta');
  await pagina.waitForSelector('dialog.ts-ventana-eco[open]');
  assert.match(await pagina.locator('dialog.ts-ventana-eco').textContent(), /Diadema de estrellas despertó/);
  await pagina.click('dialog.ts-ventana-eco button.ts-cierra.verde-b');

  await pagina.goto(new URL('banco.html', pagina.url()).href);
  await pagina.waitForLoadState('load');
  await pagina.waitForTimeout(500);
  assert.equal(await pagina.locator('.ts-llamada').count(), 0, 'en el Banco no despierta ninguna pieza de esta colección');

  // De vuelta en el libro, las tres tienen su página.
  await pagina.goto(new URL('album.html?hoja=resonancias', pagina.url()).href);
  await esperaLosTesoros(pagina, 'resonancias');
  assert.match(await pagina.locator('#resonancias-dyn').textContent(), new RegExp(`Has despertado 3 de ${cuantasPiezas()} piezas`));
  assert.equal(await pagina.locator('.ts-hoja.despierta').count(), 3);
  await captura(pagina, `resonancias-4-libro-${pantalla}`);
  await cierra();
  return errores;
});
