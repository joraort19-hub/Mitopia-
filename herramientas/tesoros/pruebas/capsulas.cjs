// Las cápsulas del tiempo en el navegador: enterrar, esperar, sacar antes de tiempo y desenterrar una pieza añeja.
//   node herramientas/tesoros/pruebas/capsulas.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { abre, partida, cambiaLaPartida, esperaLosTesoros, captura, sinDesborde, botonesAlDedo, corre } = require('./escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const DIA = 24 * 3600e3;

corre('cápsulas', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'jardin.html', pantalla, { modulo: 'capsulas' });
  const zona = pagina.locator('#capsulas');
  assert.equal(await zona.locator('.ts-hoyo.vacio').count(), 3, 'tres hoyos libres');
  await sinDesborde(pagina, 'el Jardín con las cápsulas');

  // Enterrar: se elige la pieza y después el plazo.
  await zona.locator('.ts-entierra').first().click();
  let ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.equal(await ventana.locator('.ts-pieza').count(), 13, 'toda la colección se puede elegir');
  if (pantalla === 'celular') await botonesAlDedo(pagina, 'dialog.ts-ventana[open] button', 'la lista de piezas');
  await captura(pagina, `capsulas-1-pieza-${pantalla}`, { completa: false });
  await ventana.locator('.ts-pieza[data-id="o24_brujula_dorada"]').click();
  ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.match(await ventana.locator('h2').textContent(), /Enterrar Brújula dorada/);
  assert.deepEqual(await ventana.locator('.ts-plazo .ts-sube').allTextContents(), ['+10 %', '+25 %', '+100 %']);
  await captura(pagina, `capsulas-2-plazo-${pantalla}`, { completa: false });
  const valia = (await pagina.evaluate(() => window.MDAT.acc.o24_brujula_dorada[2]));
  await ventana.locator('.ts-plazo[data-dias="30"]').click();
  let guardada = await partida(pagina);
  assert.ok(!guardada.owned.includes('o24_brujula_dorada'), 'la pieza sale de la mochila');
  assert.equal(guardada.clasico.tesoros.capsulas.length, 1);
  assert.equal(guardada.clasico.tesoros.capsulas[0].dias, 30);
  assert.match(await zona.locator('.ts-hoyo').first().textContent(), /Brújula dorada.*faltan 30 días/s);

  // Otra igual no se puede enterrar; una que está de viaje, tampoco.
  await cambiaLaPartida(pagina, (laPartida) => {
    laPartida.owned.push('o24_brujula_dorada');
    laPartida.pets[1].exp = { tierra: 'aurora', dur: 'paseo', ini: Date.now(), fin: Date.now() + 3600e3, mp: 2000, com: [], maleta: ['hada'] };
  });
  await pagina.reload();
  await esperaLosTesoros(pagina, 'capsulas');
  await apartaLosAvisos(pagina);
  await zona.locator('.ts-entierra').first().click();
  ventana = pagina.locator('dialog.ts-ventana[open]');
  assert.match(await ventana.locator('.ts-pieza[data-id="o24_brujula_dorada"]').textContent(), /ya tienes una igual bajo tierra/);
  assert.match(await ventana.locator('.ts-pieza[data-id="hada"]').textContent(), /está de viaje con/);
  assert.ok(await ventana.locator('.ts-pieza[data-id="hada"]').isDisabled());
  await ventana.locator('.ts-cierra').click();

  // Con otra igual en la mochila no se puede sacar la enterrada.
  await zona.locator('.ts-saca').click();
  await pagina.waitForSelector('.dlg');
  assert.match(await pagina.locator('.dlg').textContent(), /Ya tienes una igual/);
  await pagina.locator('.dlg button', { hasText: 'Entendido' }).click();
  assert.equal((await partida(pagina)).clasico.tesoros.capsulas.length, 1);

  // Sacarla antes de tiempo: vuelve como entró.
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.owned = laPartida.owned.filter((id) => id !== 'o24_brujula_dorada'); });
  await pagina.reload();
  await esperaLosTesoros(pagina, 'capsulas');
  await apartaLosAvisos(pagina);
  await zona.locator('.ts-saca').click();
  await pagina.waitForSelector('.dlg');
  assert.match(await pagina.locator('.dlg').textContent(), /¿Sacarla antes de tiempo\?/);
  await pagina.locator('.dlg button', { hasText: 'Sacarla ya' }).click();
  guardada = await partida(pagina);
  assert.ok(guardada.owned.includes('o24_brujula_dorada'));
  assert.equal(guardada.clasico.tesoros.capsulas.length, 0);
  assert.equal(guardada.clasico.tesoros.anejo.o24_brujula_dorada, undefined, 'sin cumplir el plazo no se añeja');

  // Dos cápsulas: una a medias y una legendaria que ya cumplió su año.
  await cambiaLaPartida(pagina, (laPartida, dia) => {
    laPartida.owned = laPartida.owned.filter((id) => id !== 'o24_brujula_dorada' && id !== 'mago');
    laPartida.clasico.tesoros.capsulas = [
      { id: 'o24_brujula_dorada', ini: Date.now() - 45 * dia, dias: 90 },
      { id: 'mago', ini: Date.now() - 366 * dia, dias: 365 },
    ];
  }, DIA);
  await pagina.reload();
  await esperaLosTesoros(pagina, 'capsulas');
  await apartaLosAvisos(pagina);
  assert.equal(await zona.locator('.ts-hoyo.lista').count(), 1);
  assert.match(await zona.locator('.ts-hoyo').first().textContent(), /faltan 45 días/);
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#capsulas button', 'los hoyos');
  await zona.scrollIntoViewIfNeeded();
  await captura(pagina, `capsulas-3-hoyos-${pantalla}`, { completa: false });
  const magoValia = await pagina.evaluate(() => window.MDAT.acc.mago[2]);
  await zona.locator('.ts-hoyo.lista .ts-saca').click();
  await pagina.waitForSelector('.dlg');
  assert.match(await pagina.locator('.dlg').textContent(), /¡Salió añeja!.*Pasó 365 días bajo tierra/s);
  await captura(pagina, `capsulas-4-aneja-${pantalla}`, { completa: false });
  await pagina.locator('.dlg button', { hasText: '¡Qué bien!' }).click();
  guardada = await partida(pagina);
  assert.ok(guardada.owned.includes('mago'));
  assert.equal(guardada.clasico.tesoros.anejo.mago.d, 365);
  assert.deepEqual(guardada.clasico.tesoros.bitacora.mago.n.map((renglon) => renglon.slice(1)), [['anejo', 365]], 'la legendaria lo anota en su bitácora');
  assert.equal(guardada.clasico.tesoros.capsulas.length, 1);
  assert.ok(valia > 0 && magoValia > 0);

  // La marca se va con la pieza: al salir de tus manos, la siguiente que compres vale lo de catálogo.
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.owned = laPartida.owned.filter((id) => id !== 'mago'); });
  await pagina.reload();
  await esperaLosTesoros(pagina, 'capsulas');
  assert.equal((await partida(pagina)).clasico.tesoros.anejo.mago, undefined);
  await cierra();
  return errores;
});
