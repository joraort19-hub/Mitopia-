// Lo que la Trenza pone en las demás páginas: los lugares, los mapas, la ventana de un personaje, la lupa, el Códice, las Diarias y
// las Misiones. Y de visita, sin cuenta: se juega igual y se guarda en el dispositivo.
//
//   node herramientas/trenza/pruebas/en-el-sitio.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abrePagina, enElDia } = require('../../juegos3d/prueba/arnes.cjs');
const { PANTALLAS } = require('../../tesoros/pruebas/escenario.cjs');
const { HOY, abre, captura, contesta, corre, historiaDe, laTrenza, partida, sinDesborde } = require('./escenario.cjs');

/** En un lugar se lee lo que pasó ahí, debajo de su ilustración y sin taparla. */
async function enUnLugar(navegador, pantalla, { NUDOS, LUGARES }) {
  const lugar = 'heroes-templo-de-las-musas', suyos = NUDOS.filter(({ lugares }) => lugares.includes(lugar));
  const { pagina, errores, cierra } = await abre(navegador, LUGARES[lugar].pagina, pantalla);
  await pagina.waitForSelector('.tz-aqui');
  assert.deepEqual(await pagina.locator('.tz-aqui .tz-nudos b').allTextContents(), suyos.map(({ titulo }) => titulo));
  const junto = await pagina.evaluate(() => {
    const caja = document.querySelector('.tz-aqui'), ilustracion = caja.previousElementSibling;
    return { esLaIlustracion: ilustracion.matches('.escena22'), encima: ilustracion.getBoundingClientRect().bottom - caja.getBoundingClientRect().top };
  });
  assert.ok(junto.esLaIlustracion && junto.encima <= 1, 'la tarjeta no está debajo de la ilustración');
  await sinDesborde(pagina, 'un lugar');
  await captura(pagina, `lugar-${pantalla}`);
  await cierra();
  return errores;
}

/** La lupa de un objeto propio: qué recuerda, y que se queda contado. */
async function conLaLupa(navegador, pantalla, { NUDOS }) {
  const [{ id: nudo, titulo, objetos: { raiz: [objeto] } }] = NUDOS, historia = await historiaDe(nudo);
  const { pagina, errores, cierra } = await abre(navegador, `codice.html?ver=acc:${objeto}`, pantalla, { objetos: [objeto] });
  await pagina.waitForSelector('[data-trenza] [data-recuerda]');
  assert.ok((await pagina.locator('[data-trenza]').textContent()).includes(titulo));
  await pagina.click('[data-recuerda]');
  await pagina.waitForSelector('[data-trenza] .tz-memoria');
  assert.equal(await pagina.locator('[data-trenza] .tz-memoria').textContent(), historia.papeles[objeto]);
  assert.deepEqual((await partida(pagina)).clasico.trenza.memorias, [objeto]);
  await cierra();
  return errores;
}

/** «Tu día» lleva a los cabos sueltos y, con uno recogido, da por hecho el hallazgo. */
async function cadaDia(navegador, pantalla) {
  const sinCabos = await abre(navegador, 'diarias.html', pantalla, {});
  await sinCabos.pagina.waitForSelector('.tu-dia a[href="cuaderno.html?hoja=trenza#hoy"]');
  await sinCabos.cierra();
  const conUno = await abre(navegador, 'diarias.html', pantalla, { trenza: { cabos: { d: HOY, r: 'q', n: 1 } } });
  assert.ok((await conUno.pagina.locator('.tu-dia li.hecha').allTextContents()).some((una) => una.includes('Un hallazgo')), 'con un cabo recogido, el hallazgo queda hecho');
  await conUno.cierra();
  return [...sinCabos.errores, ...conUno.errores];
}

/** De visita: el primer nudo se juega entero, paga y se queda guardado en el dispositivo; nada pide una cuenta. */
async function deVisita(navegador, pantalla, { NUDOS }) {
  const { pagina, errores, cierra } = await abrePagina(navegador, 'cuaderno.html?hoja=trenza', { ...PANTALLAS[pantalla], antes: [enElDia(`${HOY}T12:00:00`)] });
  await pagina.waitForSelector('.tz-telar');
  const [primero, segundo] = NUDOS, historia = await historiaDe(primero.id);
  await pagina.evaluate((id) => { location.hash = id; }, primero.id);
  for (const hilo of ['raiz', 'chispa', 'engrane']) await pagina.click(`[data-abre="${hilo}"]`);
  await contesta(pagina, historia.preguntas);
  await pagina.waitForSelector('.tz-manos');
  await captura(pagina, `visita-${pantalla}`);
  await pagina.evaluate((id) => { location.hash = id; }, segundo.id);
  await pagina.waitForFunction((titulo) => document.querySelector('.tz-de-un-nudo h2')?.textContent === titulo, segundo.titulo);
  await pagina.evaluate(() => { location.hash = 'memorias'; });
  await pagina.waitForSelector('#tz-vista .tz-carta');
  assert.equal(await pagina.locator('#tz-vista a[href^="entrar.html"]').count(), 0, 'la Trenza pide una cuenta');
  const guardada = await partida(pagina);
  assert.deepEqual(Object.keys(guardada.clasico.trenza.nudos), [primero.id]);
  await sinDesborde(pagina, 'de visita');
  await cierra();
  return errores;
}

corre('la Trenza en el sitio', async (navegador, pantalla) => {
  const trenza = await laTrenza(), partes = [enUnLugar, conLaLupa, cadaDia, deVisita];
  return (await Promise.all(partes.map((parte) => parte(navegador, pantalla, trenza)))).flat();
});
