// Los rumores: un vecino los cuenta debajo del mapa de cada tierra, uno más por día, y en la página se comparan y se aclaran.
const assert = require('node:assert/strict');
const { CUANDO_TODO_ABRIO, PAQUETES, abre, aLaVista, alCentro, cabeceraAlDia, captura, corre, misAnillos, mitopuntos, sinDesborde, va } = require('./escenario.cjs');

const PREMIO = 1500, EL_VECINO = '.por-aqui [data-oye]';
const paginaDe = (tierra) => (tierra === 'isla' ? 'isla.html' : `ciudad-${tierra}.html`);
const RUMORES = PAQUETES.flatMap(({ rumores }) => rumores);
const TIERRAS = [...new Set(RUMORES.flatMap(({ versiones }) => versiones.map(({ tierra }) => tierra)))];

/** Oye todo lo que se cuenta en esa tierra. Devuelve cuántos rumores fueron. */
async function oye(pagina, pantalla, tierra) {
  await va(pagina, paginaDe(tierra), EL_VECINO);
  await pagina.waitForSelector('.an-franja small');
  await sinDesborde(pagina, `el mapa de ${tierra} en ${pantalla}`);
  const vecino = pagina.locator(EL_VECINO);
  await alCentro(pagina, EL_VECINO);
  await aLaVista(pagina, EL_VECINO, `el corrillo de ${tierra} en ${pantalla}`);
  await captura(pagina, `${pantalla}-corrillo-${tierra}`, { completa: false });
  await vecino.click();
  const ventana = pagina.locator('.an-ventana[open]');
  let oidos = 1;
  await captura(pagina, `${pantalla}-rumor-${tierra}`, { completa: false });
  for (; await ventana.locator('[data-otra]').count(); oidos++) await ventana.locator('[data-otra]').click();
  await ventana.locator('.an-botones [data-cierra]').click();
  await vecino.waitFor({ state: 'detached' });
  return oidos;
}

corre('rumores', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'cuaderno.html?hoja=anillos', pantalla, { dias: CUANDO_TODO_ABRIO });
  let oidos = 0;
  for (const tierra of TIERRAS) oidos += await oye(pagina, pantalla, tierra);
  assert.equal(oidos, RUMORES.reduce((suma, { versiones }) => suma + versiones.length, 0), 'no se pudo oír todo lo que se cuenta');

  await va(pagina, 'cuaderno.html?hoja=anillos#rumores', '.an-rumores');
  await captura(pagina, `${pantalla}-rumores`);
  const antes = await mitopuntos(pagina);
  for (const { id, cierta, opciones } of RUMORES) {
    const tarjeta = pagina.locator(`#${id}`), mala = (cierta + 1) % opciones.length;
    await tarjeta.locator(`[data-opcion="${mala}"]`).click();
    assert.match(await tarjeta.locator('[role=status]').textContent(), /no sale en todas/);
    await tarjeta.locator(`[data-opcion="${cierta}"]`).click();
    await tarjeta.locator('.an-verdad').waitFor();
  }
  assert.equal(await mitopuntos(pagina), antes + PREMIO * RUMORES.length);
  assert.equal(Object.keys((await misAnillos(pagina)).rumores).length, RUMORES.length);
  await cabeceraAlDia(pagina, `los rumores en ${pantalla}`);
  await sinDesborde(pagina, `los rumores en ${pantalla}`);
  await captura(pagina, `${pantalla}-rumores-aclarados`);
  await cierra();
  return errores;
});
