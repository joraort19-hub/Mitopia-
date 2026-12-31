// Los sueños del Mitpet en el navegador: lo que cuenta en su página, cumplirle el sueño y el aviso de la mañana.
//   node herramientas/tesoros/pruebas/suenos.cjs [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, corre } = require('./escenario.cjs');

const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hace = (dias) => { const d = new Date(Date.now() - dias * 24 * 3600e3); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

corre('sueños', async (navegador, pantalla) => {
  const errores = [];

  // Sueña con una pieza que no tienes: dice dónde encontrarla.
  let abierta = await abre(navegador, 'criatura.html', pantalla, { modulo: 'suenos', dato: hoy(), prepara: (laPartida, dia) => { laPartida.pets[0].sueno = { id: 'o24_catalejo', d: dia }; } });
  let caja = abierta.pagina.locator('.ts-sueno');
  assert.match(await caja.textContent(), /Anoche soñó con «Catalejo»/);
  assert.match(await caja.textContent(), /Todavía no lo tienes\. Lo encuentras en Baúl de las mareas, en Ciudad Coralina/);
  assert.equal(await caja.locator('a.btn', { hasText: 'Ir a buscarlo' }).getAttribute('href'), 'tiendas.html?hoja=curiosidades&en=coralina-baul-de-las-mareas');
  await sinDesborde(abierta.pagina, 'la criatura con su sueño');
  await caja.scrollIntoViewIfNeeded();
  await captura(abierta.pagina, `suenos-1-falta-${pantalla}`, { completa: false });
  errores.push(...abierta.errores);
  await abierta.cierra();

  // Sueña con una pieza que sí tienes: se la enseñas y queda como su tesoro.
  abierta = await abre(navegador, 'criatura.html', pantalla, { modulo: 'suenos', dato: hace(1), prepara: (laPartida, dia) => { laPartida.pets[0].sueno = { id: 'hada', d: dia }; } });
  caja = abierta.pagina.locator('.ts-sueno');
  assert.match(await caja.textContent(), /Lleva 2 noches y soñó con «Alas de hada»/);
  const antes = await partida(abierta.pagina);
  if (pantalla === 'celular') await botonesAlDedo(abierta.pagina, '.ts-sueno button, .ts-sueno a.btn', 'la caja de los sueños');
  await caja.locator('.ts-cumple').click();
  await abierta.pagina.waitForSelector('.dlg');
  assert.match(await abierta.pagina.locator('.dlg').textContent(), /¡Su sueño se cumplió!/);
  await captura(abierta.pagina, `suenos-2-cumplido-${pantalla}`, { completa: false });
  await abierta.pagina.locator('.dlg button', { hasText: '¡Qué bonito!' }).click();
  const despues = await partida(abierta.pagina);
  assert.deepEqual(despues.pets[0].tesoros, ['hada']);
  assert.equal(despues.pets[0].sueno.ok, hoy());
  assert.equal((despues.pets[0].vin | 0) - (antes.pets[0].vin | 0), 8, 'cumplir un sueño sube 8 puntos el vínculo');
  assert.match(await caja.textContent(), /durmió feliz/);
  assert.equal(await caja.locator('.ts-suyos li').count(), 1, 'la pieza aparece entre sus tesoros');
  await caja.scrollIntoViewIfNeeded();
  await captura(abierta.pagina, `suenos-3-tesoros-${pantalla}`, { completa: false });
  errores.push(...abierta.errores);
  await abierta.cierra();

  // A la tercera mañana sueña otra cosa, y nunca con el tesoro de alguien.
  abierta = await abre(navegador, 'criatura.html', pantalla, { modulo: 'suenos', dato: hace(3), prepara: (laPartida, dia) => {
    laPartida.pets[0].sueno = { id: 'o24_catalejo', d: dia };
    laPartida.pets[1].tesoros = ['hada'];
  } });
  const nueva = await partida(abierta.pagina);
  assert.equal(nueva.pets[0].sueno.d, hoy(), 'pasadas tres noches, sueña algo nuevo');
  for (const criatura of nueva.pets) assert.notEqual(criatura.sueno.id, 'hada', 'nadie sueña con el tesoro de otro');
  errores.push(...abierta.errores);
  await abierta.cierra();

  // El aviso de la mañana: una vez al día, en cualquier página. Los avisos salen de a uno y puede haber otro antes.
  abierta = await abre(navegador, 'mochila.html', pantalla, { modulo: 'suenos', conAvisos: true, prepara: (laPartida) => {
    for (const criatura of laPartida.pets) delete criatura.sueno;
    laPartida.clasico.tesoros.suenoContado = '';
  } });
  const contada = await partida(abierta.pagina);
  assert.equal(contada.clasico.tesoros.suenoContado, hoy());
  await abierta.pagina.waitForFunction((nombre) => document.body.textContent.includes(`${nombre} soñó con «`), contada.pets[contada.active].name, { timeout: 25000 });
  await captura(abierta.pagina, `suenos-4-aviso-${pantalla}`, { completa: false });
  errores.push(...abierta.errores);
  await abierta.cierra();
  return errores;
});
