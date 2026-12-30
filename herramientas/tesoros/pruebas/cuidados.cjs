// Los ayudantes de cuerda y el amuleto de la semana, en el navegador: ponerlos, lo que hacen mientras no estás y quitarlos.
//   node herramientas/tesoros/pruebas/cuidados.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, cambiaLaPartida, partida, captura, sinDesborde, botonesAlDedo, corre } = require('./escenario.cjs');

const HORA = 3600e3, DIA = 24 * HORA;
const enPantalla = (pagina, selector) => pagina.locator(selector).evaluate((nodo) => nodo.scrollIntoView({ block: 'center' }));

/** Como si hubieran pasado esas horas desde lo último guardado: todo lo que corre con el reloj queda ese rato atrás. */
const pasan = (pagina, horas) => cambiaLaPartida(pagina, (laPartida, rato) => {
  const { ayudante } = laPartida.clasico.tesoros;
  laPartida.last -= rato;
  for (const cual of ['desde', 'hasta', 'visto']) if (ayudante[cual]) ayudante[cual] -= rato;
  for (const planta of laPartida.clasico.jardin || []) if (planta) planta.t -= rato;
  for (const { amuleto } of laPartida.pets) if (amuleto) { amuleto.desde -= rato; amuleto.hasta -= rato; }
}, horas * HORA);

corre('ayudantes y amuletos', async (navegador, pantalla) => {
  // Sin ayudante: la tarea dice cuáles hay y dónde los venden.
  let abierta = await abre(navegador, 'jardin.html', pantalla, { modulo: 'ayudantes' });
  await abierta.pagina.locator('.ts-tarea[data-tarea="riego"]').click();
  assert.equal(await abierta.pagina.locator('.ts-ventana .ts-donde li').count(), 14, 'los catorce ayudantes que hay');
  await captura(abierta.pagina, `cuidados-1-cuales-hay-${pantalla}`, { completa: false });
  const errores = abierta.errores.slice();
  await abierta.cierra();

  // Uno que riega: las plantas avanzan la mitad más del rato que trabajó, y al volver lo cuenta.
  abierta = await abre(navegador, 'jardin.html', pantalla, { modulo: 'ayudantes', prepara: (laPartida) => {
    laPartida.owned.push('m24_robotito_jardinero_brote');
    const { jardin } = laPartida.clasico;
    if (jardin && jardin[0]) jardin[0].t = Date.now();
  } });
  let { pagina } = abierta;
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.ts-ayudantes button', 'los ayudantes');
  await pagina.locator('.ts-tarea[data-tarea="riego"]').click();
  await pagina.locator('.ts-ventana .ts-pieza[data-id="m24_robotito_jardinero_brote"]').click();
  await enPantalla(pagina, '.ts-ayudantes');
  await captura(pagina, `cuidados-2-riega-${pantalla}`, { completa: false });
  assert.match(await pagina.locator('.ts-ayudantes').textContent(), /Bip\. Brotes contentos\. Bip\./);
  await sinDesborde(pagina, 'el jardín con su ayudante');
  const conCuerda = (await partida(pagina)).clasico.tesoros.ayudante;
  assert.equal(conCuerda.tarea, 'riego');
  assert.ok([12, 16, 20, 24].includes((conCuerda.hasta - conCuerda.desde) / HORA));
  await cambiaLaPartida(pagina, (laPartida) => {
    const [clave] = Object.keys(window.MITOPIA_DATOS ? window.MITOPIA_DATOS.semillas || {} : {});
    laPartida.clasico.jardin = laPartida.clasico.jardin || [];
    laPartida.clasico.jardin[0] = { ...(laPartida.clasico.jardin[0] || { id: clave }), t: Date.now() };
  });
  await pasan(pagina, 4);
  await pagina.reload();
  await pagina.waitForFunction(() => document.body.textContent.includes('Tu ayudante trabajó'), null, { timeout: 8000 });
  const regado = (await partida(pagina)).clasico.jardin[0];
  assert.ok(Math.abs(Date.now() - regado.t - 6 * HORA) < 5 * 60e3, 'cuatro horas de riego valen seis');
  assert.match(await pagina.evaluate(() => document.body.textContent), /regó tu jardín: tus plantas van 2 h/);
  await captura(pagina, `cuidados-3-lo-que-hizo-${pantalla}`, { completa: false });
  await pagina.locator('.ts-descansa').evaluate((boton) => boton.click());
  assert.deepEqual((await partida(pagina)).clasico.tesoros.ayudante, {});
  errores.push(...abierta.errores);
  await abierta.cierra();

  // El amuleto: siete días sin perder energía, mientras lo demás sí baja.
  abierta = await abre(navegador, 'criatura.html', pantalla, { modulo: 'amuletos', prepara: (laPartida) => {
    laPartida.pets.forEach((criatura) => { criatura.needs = { h: 90, e: 90, f: 90, l: 90 }; });
  } });
  pagina = abierta.pagina;
  await enPantalla(pagina, '.ts-amuleto');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '.ts-amuleto button', 'el amuleto');
  await captura(pagina, `cuidados-4-amuleto-${pantalla}`, { completa: false });
  await pagina.locator('.ts-tarea[data-cuida="e"]').click();
  const amuletos = pagina.locator('.ts-ventana .ts-pieza:not([disabled])');
  if (!await amuletos.count()) {
    await pagina.keyboard.press('Escape');
    assert.fail('la colección de la prueba no trae ninguna joya');
  }
  await amuletos.last().click();
  await captura(pagina, `cuidados-5-pregunta-${pantalla}`, { completa: false });
  await pagina.locator('.dlg button', { hasText: 'Sí, que cuide' }).click();
  await enPantalla(pagina, '.ts-amuleto');
  await captura(pagina, `cuidados-6-cuida-${pantalla}`, { completa: false });
  await sinDesborde(pagina, 'la página del Mitpet con su amuleto');
  const puesto = await partida(pagina), cual = puesto.pets.findIndex(({ amuleto }) => amuleto), { amuleto } = puesto.pets[cual];
  assert.equal(amuleto.hasta - amuleto.desde, 7 * DIA);
  assert.ok(amuleto.cuida.includes('e'));
  await pasan(pagina, 24);
  await pagina.reload();
  await pagina.waitForSelector('.ts-amuleto .ts-trabaja');
  const { needs } = (await partida(pagina)).pets[cual];
  assert.ok(needs.e > 89.9, `la energía no baja (quedó en ${needs.e})`);
  assert.ok(needs.h < 89, `lo que no cuida sí baja (quedó en ${needs.h})`);
  errores.push(...abierta.errores);
  await abierta.cierra();
  return errores;
});
