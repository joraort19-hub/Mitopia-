// Explorar una ilustración en el navegador: la invitación, lo que contesta el lugar, las pistas, el hallazgo, el final
// de una tierra y el de las nueve, y el recorrido con el teclado.
//   node herramientas/secretos/pruebas/mirador.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { HISTORIAS, TIERRAS, abre, botonesAlDedo, captura, conTierras, corre, dice, hoja, lugaresDe, miradorBienPuesto, misSecretos, partida, sinDesborde, toca, va } = require('./escenario.cjs');

const EL_BANCO = HISTORIAS.banco;
const ULTIMO_DE_AURORA = 'aurora-mirador-de-auroras';

corre('mirador', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'banco.html', pantalla);
  const invitacion = pagina.locator('.sc-invita');
  await invitacion.waitFor();
  assert.match(await invitacion.textContent(), /Aquí hay un secreto/);
  await sinDesborde(pagina, 'el Banco');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.sc-invita', 'la invitación');
  await invitacion.scrollIntoViewIfNeeded();
  await captura(pagina, `mirador-1-invitacion-${pantalla}`, { completa: false });
  await pagina.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  assert.equal(await misSecretos(pagina).then((mio) => Object.keys(mio).length), 0, 'mirar la página no anota nada en la partida');

  // Se abre con la leyenda y el acertijo; nada dice todavía dónde está.
  await invitacion.click();
  await pagina.waitForSelector('.sc-mirador[open] .sc-pide');
  await miradorBienPuesto(pagina, 'el mirador');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.sc-mirador button', 'el mirador');
  const alAbrir = await hoja(pagina);
  assert.ok(alAbrir.includes(EL_BANCO.leyenda) && alAbrir.includes(EL_BANCO.acertijo[0]));
  assert.ok(!alAbrir.includes(EL_BANCO.secreto.recuerdo), 'el recuerdo no se anuncia antes de encontrarlo');
  await captura(pagina, `mirador-2-abierto-${pantalla}`, { completa: false });

  // Donde no hay nada, contesta sin castigo; una curiosidad se cuenta y queda anotada una sola vez.
  const antes = await partida(pagina);
  await toca(pagina, { x: 2, y: 97 });
  assert.ok((await dice(pagina)).length > 5);
  for (let vez = 0; vez < 2; vez++) {
    await toca(pagina, EL_BANCO.curiosidades[0]);
    assert.equal(await dice(pagina), EL_BANCO.curiosidades[0].texto);
  }
  assert.match(await hoja(pagina), /Curiosidades del lugar: 1 de 2/);
  assert.equal((await partida(pagina)).coins, antes.coins, 'mirar no cuesta ni paga');

  // Tres pistas gratis: con palabras, con la zona y con el lugar exacto. Al volver a entrar siguen ahí.
  await pagina.click('.sc-pide');
  assert.ok((await hoja(pagina)).includes(EL_BANCO.pista));
  await pagina.click('.sc-pide');
  await pagina.waitForSelector('.sc-zona.sc-amplia:not([hidden])');
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector('.sc-mirador', { state: 'detached' });
  await invitacion.click();
  await pagina.waitForSelector('.sc-zona.sc-amplia:not([hidden])');
  await pagina.click('.sc-pide');
  await pagina.waitForSelector('.sc-zona.sc-exacta:not([hidden])');
  assert.equal(await pagina.locator('.sc-pide').count(), 0, 'no hay más pistas que pedir');

  // El hallazgo da lo prometido una sola vez, y la invitación cambia sin recargar.
  await toca(pagina, EL_BANCO.secreto);
  await pagina.waitForSelector('.sc-regalos');
  assert.ok((await hoja(pagina)).includes(EL_BANCO.secreto.relato));
  assert.ok((await hoja(pagina)).includes(`Llevas 1 de ${lugaresDe('isla').length} secretos del Centro de Mitopía.`));
  await pagina.waitForFunction(() => !document.querySelector('.sc-se-acerca'));
  await miradorBienPuesto(pagina, 'el hallazgo');
  await captura(pagina, `mirador-3-hallazgo-${pantalla}`, { completa: false });
  const despues = await partida(pagina);
  assert.equal(despues.coins, antes.coins + 1000);
  assert.ok(despues.clasico.secretos.hallados.banco);
  await toca(pagina, EL_BANCO.secreto);
  assert.equal((await partida(pagina)).coins, despues.coins, 'el mismo secreto no paga dos veces');
  await pagina.click('.sc-cierra');
  assert.match(await invitacion.textContent(), /Encontraste su secreto/);
  await pagina.waitForFunction(() => !document.querySelector('.sc-mirador') && getComputedStyle(document.documentElement).overflowY !== 'hidden');

  // Con el teclado: la lupa va del centro (50, 50) al secreto en pasos de 3 y Entrar lo encuentra.
  await va(pagina, 'biblioteca.html', '.sc-invita');
  await pagina.focus('.sc-invita');
  await pagina.keyboard.press('Enter');
  await pagina.waitForSelector('.sc-pide');
  const { secreto } = HISTORIAS.biblioteca;
  for (const [eje, menos, mas] of [['x', 'ArrowLeft', 'ArrowRight'], ['y', 'ArrowUp', 'ArrowDown']]) {
    const pasos = Math.round((secreto[eje] - 50) / 3);
    for (let paso = 0; paso < Math.abs(pasos); paso++) await pagina.keyboard.press(pasos < 0 ? menos : mas);
  }
  await pagina.keyboard.press('Enter');
  await pagina.waitForSelector('.sc-regalos');
  assert.ok((await misSecretos(pagina)).hallados.biblioteca, 'también se encuentra con el teclado');
  assert.ok(await pagina.evaluate(() => document.activeElement.matches('.sc-hallado h3')), 'el foco va a lo que se encontró');
  await cierra();

  // El último secreto de una tierra (con las otras ocho completas) trae su final, su tesoro y el final de las nueve.
  const casi = await abre(navegador, 'cielo.html?en=' + ULTIMO_DE_AURORA, pantalla, conTierras(Object.keys(TIERRAS), [ULTIMO_DE_AURORA]));
  const monedas = (await partida(casi.pagina)).coins;
  await casi.pagina.click('.sc-invita');
  await casi.pagina.waitForSelector('.sc-pide');
  await toca(casi.pagina, HISTORIAS[ULTIMO_DE_AURORA].secreto);
  await casi.pagina.click('.sc-final');
  const { final, tesoro, titulo } = TIERRAS.aurora, elFinal = await hoja(casi.pagina);
  for (const parte of [final.titulo, final.relato, tesoro.nombre, titulo]) assert.ok(elFinal.includes(parte), `falta «${parte}» en el final`);
  await captura(casi.pagina, `mirador-4-final-${pantalla}`, { completa: false });
  await casi.pagina.click('.sc-epilogo');
  assert.match(await hoja(casi.pagina), /Cronista de Mitopía/);
  assert.equal(await casi.pagina.locator('.sc-nueve > *').count(), 9);
  await miradorBienPuesto(casi.pagina, 'el final de las nueve');
  await captura(casi.pagina, `mirador-5-epilogo-${pantalla}`, { completa: false });
  assert.equal((await partida(casi.pagina)).coins, monedas + 1000 + 5000 + 25000);
  await casi.cierra();
  return [...errores, ...casi.errores];
});
