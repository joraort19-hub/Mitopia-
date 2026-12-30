// La Carta de Mitopía: se llega desde el pie, desde Acerca de y desde el buscador; se lee completa en computadora y en
// celular, y quien siente que una promesa no se cumplió encuentra su tema en el Buzón.
//   node herramientas/cimientos/pruebas/carta.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, captura, sinDesborde, corre } = require('../../tesoros/pruebas/escenario.cjs');

const PROMESAS = ['Tu partida no se borra', 'Ni NFT ni venta de Mitopuntos', 'Ningún objeto pierde su función sin recibir otra'];
const titulos = (pagina) => pagina.locator('.pacto-promesas h2').allTextContents();

corre('la Carta de Mitopía', async (navegador, pantalla) => {
  const abierta = await abre(navegador, 'acerca.html', pantalla), { pagina, errores, cierra } = abierta;
  const ve = async (enlace) => { await enlace.click(); await pagina.waitForURL(/carta\.html/); await pagina.waitForSelector('.pacto', { state: 'visible' }); };

  // Desde Acerca de, cada promesa lleva a la suya.
  assert.deepEqual((await pagina.locator('#carta a[href*="#"]').allTextContents()).map((texto) => texto.replace(/\.$/, '')), PROMESAS);
  await ve(pagina.locator('#carta a[href="acerca.html?hoja=carta#tus-objetos"]'));
  assert.deepEqual(await titulos(pagina), PROMESAS);
  assert.ok(await pagina.locator('#tus-objetos h2').evaluate((titulo) => { const { top, bottom } = titulo.getBoundingClientRect(); return top >= 0 && bottom <= innerHeight; }), 'el enlace no llega a su promesa');
  await sinDesborde(pagina, 'la Carta');

  // Cada promesa dice cómo se cumple y hasta dónde llega, y sus enlaces existen.
  for (const promesa of await pagina.locator('.pacto-promesas > li').all()) {
    assert.deepEqual(await promesa.locator('h3').allTextContents(), ['Cómo la cumplimos', 'Hasta dónde llega']);
    assert.ok(await promesa.locator('li').count() >= 3);
  }
  const rotos = await pagina.evaluate(() => Promise.all([...document.querySelectorAll('.pacto a')].map(async (enlace) => ((await fetch(enlace.href)).ok ? '' : enlace.href))));
  assert.deepEqual(rotos.filter(Boolean), []);
  await pagina.evaluate(() => scrollTo(0, 0));
  await captura(pagina, `carta-${pantalla}`);

  // Desde el pie de cualquier página.
  await pagina.goto(new URL('mapa.html', pagina.url()).href);
  await ve(pagina.locator('#pie a[href="acerca.html?hoja=carta"]').first());

  // Desde el buscador.
  await pagina.goto(new URL('buscar.html?q=promesas', pagina.url()).href);
  await ve(pagina.locator('#contenido a[href="acerca.html?hoja=carta"]').first());

  // Y de la Carta al Buzón, con su tema.
  await pagina.locator('.pacto a[href="noticias.html#buzon"]').click();
  await pagina.waitForURL(/noticias\.html#buzon/);
  assert.equal(await pagina.locator('#buzon').count(), 1);
  await cierra();
  return errores;
});
