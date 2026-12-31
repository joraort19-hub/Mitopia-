// La página de los Anillos: el tronco se recorre y se toca, cada pestaña cabe en la pantalla (de día y de noche), se puede
// leer sin cuenta y «Ahora mismo» sale en la portada (los mapas, que piden cuenta, se miran en rumores.cjs).
const assert = require('node:assert/strict');
const { CAPITULOS, CUANDO_TODO_ABRIO, LEYENDAS, abre, abreDeVisita, botonesAlDedo, captura, conCapitulos, corre, sinDesborde, va } = require('./escenario.cjs');

const PESTANAS = ['hoy', 'misterios', 'leyendas', 'rumores', 'arbol', 'cuaderno'];
// Con dos versiones oídas de los tres rumores del primer paquete y cuatro capítulos resueltos: hay de todo en cada pestaña.
const A_MEDIAS = {
  ...conCapitulos('c1', 'c2', 'c3', 'c4'), oidos: { r1: 3, r2: 5, r3: 1 }, rumores: { r2: '2026-01-01' },
  leidas: Object.fromEntries(LEYENDAS.slice(0, 5).map(({ id }) => [id, '2026-01-01'])), creo: { l1: 1 },
};

const elAnillo = (pagina) => pagina.locator('.an-del-anillo .an-mini').textContent();

async function elTronco(pagina, pantalla) {
  const cuantos = Number((await elAnillo(pagina)).match(/de (\d+)/)[1]);
  assert.match(await elAnillo(pagina), new RegExp(`^Anillo ${cuantos} de ${cuantos}`));
  await pagina.locator('[data-paso="-1"]').click();
  assert.match(await elAnillo(pagina), new RegExp(`^Anillo ${cuantos - 1} de`));
  const disco = pagina.locator('.an-disco canvas'), { width, height } = await disco.boundingBox();
  await disco.click({ position: { x: width / 2, y: height / 2 } });
  assert.match(await elAnillo(pagina), /^Anillo 1 de/, 'tocar el centro no lleva al primer anillo');
  await pagina.waitForTimeout(700);
  await captura(pagina, `${pantalla}-tronco-primer-anillo`, { completa: false });

  await pagina.locator('.an-escucha').click();
  await pagina.waitForFunction(() => document.querySelectorAll('.an-frase span').length > 6);
  await captura(pagina, `${pantalla}-tronco-habla`, { completa: false });
  assert.match(await pagina.locator('.an-escucha').textContent(), /Dejar de escuchar/);
  await pagina.locator('.an-escucha').click();
  assert.match(await elAnillo(pagina), /^Anillo 1 de/, 'al callar al árbol se pierde el anillo que se veía');
  await botonesAlDedo(pagina, '.an-tronco button', `el tronco en ${pantalla}`);
}

async function lasPestanas(pagina, pantalla, cuando) {
  for (const pestana of PESTANAS) {
    await pagina.locator(`[data-pestana="${pestana}"]`).click();
    await pagina.waitForFunction((cual) => document.querySelector(`[data-pestana="${cual}"][aria-current]`) && !document.querySelector('#an-panel [data-espera]:not(details *)'), pestana);
    await pagina.waitForTimeout(250);
    await sinDesborde(pagina, `«${pestana}» ${cuando} en ${pantalla}`);
    await captura(pagina, `${pantalla}-${pestana}-${cuando}`);
  }
}

corre('pagina', async (navegador, pantalla) => {
  const conCuenta = await abre(navegador, 'cuaderno.html?hoja=anillos', pantalla, { anillos: A_MEDIAS, dias: 45 });
  await conCuenta.pagina.waitForSelector('.an-temas');
  await elTronco(conCuenta.pagina, pantalla);
  assert.equal(await conCuenta.pagina.locator('.an-vivo li').count(), 7);
  await lasPestanas(conCuenta.pagina, pantalla, 'de día');

  await conCuenta.pagina.locator('[data-pestana="arbol"]').click();
  await conCuenta.pagina.locator('.an-frase-entera [data-anillo="4"]').click();
  assert.match(await elAnillo(conCuenta.pagina), /^Anillo 5 de/, 'tocar una palabra no abre su anillo');
  await conCuenta.cierra();

  const deNoche = await abre(navegador, 'cuaderno.html?hoja=anillos', pantalla, { anillos: A_MEDIAS, dias: 45, preferencias: { noche: 'si' } });
  await deNoche.pagina.waitForSelector('.an-temas');
  await lasPestanas(deNoche.pagina, pantalla, 'de noche');
  await deNoche.pagina.locator('[data-pestana="leyendas"]').click();
  await deNoche.pagina.locator('[data-leyenda="l6"]').click();
  await captura(deNoche.pagina, `${pantalla}-leyenda-de-noche`, { completa: false });
  await deNoche.cierra();

  const deVisita = await abreDeVisita(navegador, 'cuaderno.html?hoja=anillos#leyendas', pantalla, CUANDO_TODO_ABRIO);
  await deVisita.pagina.locator('[data-leyenda="l1"]').click();
  await deVisita.pagina.locator('.an-ventana [data-opcion="0"]').click();
  await deVisita.pagina.locator('.an-ventana .an-cabo').waitFor();
  assert.equal(await deVisita.pagina.locator('.an-ventana a[href^="entrar.html"]').count(), 0, 'la leyenda pide una cuenta');
  await captura(deVisita.pagina, `${pantalla}-de-visita`, { completa: false });
  await va(deVisita.pagina, 'cuaderno.html?hoja=anillos#misterios', '#capitulo');
  assert.ok((await deVisita.pagina.locator('#capitulo h2').textContent()).includes(CAPITULOS[0].titulo));
  await va(deVisita.pagina, 'index.html', '.an-franja small');
  await sinDesborde(deVisita.pagina, `la portada de visita en ${pantalla}`);
  await deVisita.cierra();
  return [...conCuenta.errores, ...deNoche.errores, ...deVisita.errores];
});
