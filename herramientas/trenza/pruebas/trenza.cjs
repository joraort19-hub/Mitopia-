// La página de la Trenza, jugada de principio a fin en computadora y en celular: oír las tres versiones, equivocarse, apretar el
// nudo, leer su secreto, oír una memoria, los cabos del día y amarrar la punta.
//
//   node herramientas/trenza/pruebas/trenza.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { HILOS, HOY, abre, botonesAlDedo, captura, conApretados, contesta, corre, historiaDe, laTrenza, partida, sinDesborde } = require('./escenario.cjs');

const trenzaDe = async (pagina) => (await partida(pagina)).clasico.trenza;
const mitopuntos = async (pagina) => (await partida(pagina)).coins;
/** Lo que se gana en esta página no es exacto si además se sube de nivel, que regala Mitopuntos: por lo menos, lo suyo. */
const ganoAlMenos = async (pagina, antes, cuanto, que) => assert.ok((await mitopuntos(pagina)) - antes >= cuanto, `${que}: no dio sus ${cuanto} MP`);
const vaA = async (pagina, destino, selector) => {
  await pagina.evaluate((hash) => { location.hash = hash; }, destino);
  await pagina.waitForSelector(selector);
};

/** El primer nudo se puede jugar sin tener ningún objeto: los tres vienen prestados. */
async function elPrimero(navegador, pantalla, { NUDOS, reglas }) {
  const { pagina, errores, cierra } = await abre(navegador, 'cuaderno.html?hoja=trenza', pantalla), [primero] = NUDOS, historia = await historiaDe(primero.id);
  await pagina.waitForSelector('.tz-telar');
  assert.equal(await pagina.locator('.tz-renglon').count(), NUDOS.length, 'la trenza no tiene todos los nudos');
  await sinDesborde(pagina, 'la trenza');
  await pagina.click('.tz-sigue');
  await pagina.waitForSelector('.tz-versiones');
  assert.equal(await pagina.locator('.tz-texto').count(), 0, 'una versión se lee sin haberla abierto');
  for (const hilo of HILOS) {
    const antes = await mitopuntos(pagina);
    await pagina.click(`[data-abre="${hilo}"]`);
    assert.equal(await pagina.locator(`[data-version="${hilo}"] .tz-texto`).textContent(), historia[hilo].texto);
    await ganoAlMenos(pagina, antes, reglas.PREMIO.version, `oír la versión de ${hilo}`);
  }
  await botonesAlDedo(pagina, '.tz-preguntas button', 'las preguntas');

  // Equivocarse no cuesta: el botón se apaga y se puede intentar con otro.
  const [[, buena]] = historia.preguntas, mala = HILOS.find((hilo) => hilo !== buena);
  await pagina.click(`[data-pregunta="0"] [data-es="${mala}"]`);
  assert.ok(await pagina.locator(`[data-pregunta="0"] [data-es="${mala}"]`).isDisabled());
  const antes = await mitopuntos(pagina);
  await contesta(pagina, historia.preguntas);
  await pagina.waitForSelector('.tz-manos');
  await ganoAlMenos(pagina, antes, reglas.PREMIO.nudo, 'apretar el nudo');
  assert.equal((await trenzaDe(pagina)).nudos[primero.id], HOY);
  assert.ok((await pagina.locator('.tz-manos').textContent()).includes(historia.ley.replaceAll('{mitpet}', '').trim().slice(0, 20)));
  assert.ok(!(await pagina.locator('.tz-manos').textContent()).includes('{mitpet}'), 'quedó un hueco sin el nombre del Mitpet');
  await sinDesborde(pagina, 'un nudo apretado');
  await captura(pagina, `trenza-apretado-${pantalla}`);

  // El cabo del final lleva a otro nudo, y al regresar la trenza se abre a su altura.
  await pagina.click('.tz-cabo');
  await pagina.waitForFunction((id) => location.hash === `#${id}` && document.querySelector('.tz-de-un-nudo h2'), historia.cabo[0]);
  await pagina.click('.tz-regresa a');
  await pagina.waitForSelector('.tz-telar');
  const altura = await pagina.locator(`[data-nudo="${historia.cabo[0]}"]`).evaluate((nudo) => nudo.getBoundingClientRect().top);
  assert.ok(altura > -100 && altura < 900, `la trenza no se abrió en el nudo del que vienes (${Math.round(altura)} px)`);
  assert.equal(await pagina.locator('.tz-renglon.tz-apretado').count(), 1);
  await cierra();
  return errores;
}

/** Con objetos: uno abre su versión, un hilito abre la que falta, tres de cada hilo leen el secreto y cada uno cuenta lo suyo. */
async function conObjetos(navegador, pantalla, { NUDOS, reglas }) {
  const [, nudo] = NUDOS, historia = await historiaDe(nudo.id), { raiz, chispa, engrane } = nudo.objetos;
  const { pagina, errores, cierra } = await abre(navegador, `cuaderno.html?hoja=trenza#${nudo.id}`, pantalla, { objetos: [...raiz.slice(0, 3), ...chispa.slice(0, 3)], trenza: { hilitos: 1 } });
  await pagina.waitForSelector('.tz-versiones');
  await pagina.click('[data-abre="raiz"]');
  await pagina.click('[data-abre="chispa"]');
  assert.equal((await trenzaDe(pagina)).hilitos, 1, 'se gastó el hilito teniendo el objeto');
  await pagina.click('[data-abre="engrane"]');
  assert.equal((await trenzaDe(pagina)).hilitos, 0, 'el hilito no se gastó');
  await contesta(pagina, historia.preguntas);
  await pagina.waitForSelector('.tz-manos');
  assert.equal(await pagina.locator('[data-secreto]').count(), 0, 'el secreto se lee sin tres objetos de cada hilo');

  const antes = await mitopuntos(pagina), memoria = pagina.locator(`[data-memoria="${raiz[0]}"]`);
  await memoria.click();
  assert.ok((await pagina.locator('.tz-se-acuerdan').textContent()).includes(historia.papeles[raiz[0]]), 'el objeto no contó lo que recuerda');
  await ganoAlMenos(pagina, antes, reglas.PREMIO.memoria, 'la memoria');
  assert.deepEqual((await trenzaDe(pagina)).memorias, [raiz[0]]);
  await cierra();

  const segunda = await abre(navegador, `cuaderno.html?hoja=trenza#${nudo.id}`, pantalla, { objetos: [raiz, chispa, engrane].flatMap((lista) => lista.slice(0, 3)), trenza: conApretados([nudo]) });
  await segunda.pagina.click('[data-secreto]');
  await segunda.pagina.waitForSelector('.tz-secreto');
  assert.equal(await segunda.pagina.locator('.tz-secreto').textContent(), historia.secreto);
  assert.equal((await trenzaDe(segunda.pagina)).secretos[nudo.id], HOY);

  // En «Tus memorias» hablan de uno en uno, y el aviso de la pestaña baja.
  await vaA(segunda.pagina, 'memorias', '[data-oye]');
  assert.equal(await segunda.pagina.locator('.tz-pestanas a[href="#memorias"] .tz-faltan').textContent(), '9');
  await segunda.pagina.click('[data-oye]');
  await segunda.pagina.click('[data-otro]');
  await segunda.pagina.waitForSelector('[data-oye]');
  assert.equal(await segunda.pagina.locator('.tz-pestanas a[href="#memorias"] .tz-faltan').textContent(), '8');
  await sinDesborde(segunda.pagina, 'las memorias');
  await segunda.cierra();
  return [...errores, ...segunda.errores];
}

/** Los tres cabos de hoy: dos se contestan en la página y el otro se recoge en su lugar. Juntos hacen un hilito. */
async function losCabos(navegador, pantalla, { NUDOS, LUGARES, dia, reglas }) {
  const quien = dia.elCaboDeQuien(HOY, NUDOS), cual = dia.elCaboDeCual(HOY, NUDOS), donde = dia.elCaboEscondido(HOY, NUDOS);
  const { pagina, errores, cierra } = await abre(navegador, 'cuaderno.html?hoja=trenza#hoy', pantalla);
  await pagina.waitForSelector('.tz-cabos');
  const otro = quien.entre.find((id) => id !== quien.quien);
  await pagina.click(`[data-cabo="quien"] [data-es="${otro}"]`);
  assert.equal((await trenzaDe(pagina))?.cabos?.r || '', '', 'una respuesta equivocada recogió el cabo');
  const antes = await mitopuntos(pagina);
  await pagina.click(`[data-cabo="quien"] [data-es="${quien.quien}"]`);
  await pagina.click(`[data-cabo="cual"] [data-es="${cual.cual}"]`);
  await ganoAlMenos(pagina, antes, 2 * reglas.PREMIO.cabo, 'dos cabos');
  assert.equal(await pagina.locator('.tz-pestanas a[href="#hoy"] .tz-faltan').textContent(), '1');
  await sinDesborde(pagina, 'los cabos de hoy');
  await captura(pagina, `trenza-cabos-${pantalla}`);

  const vacio = donde.entre.find((lugar) => lugar !== donde.lugar);
  await pagina.goto(new URL(LUGARES[vacio].pagina, pagina.url()).href);
  await pagina.waitForSelector('.tz-aqui .tz-nota');
  await pagina.goto(new URL(LUGARES[donde.lugar].pagina, pagina.url()).href);
  await pagina.waitForSelector('.tz-suelto button');
  await pagina.evaluate(() => document.querySelectorAll('.dlg').forEach((carta) => carta.remove()));
  await pagina.click('.tz-suelto button');
  await pagina.waitForFunction(() => document.querySelector('.tz-suelto').textContent.includes('hiciste un hilito'));
  const { hilitos, cabos } = await trenzaDe(pagina);
  assert.deepEqual([hilitos, cabos.n, cabos.d], [1, 3, HOY]);
  await pagina.reload();
  await pagina.waitForSelector('.tz-aqui');
  assert.equal(await pagina.locator('.tz-suelto').count(), 0, 'el mismo cabo se puede recoger dos veces');
  await cierra();
  return errores;
}

/** La punta: cerrada mientras falte un nudo, y al amarrarla la trenza queda entera y da su título. */
async function laPunta(navegador, pantalla, { NUDOS, reglas }) {
  const punta = NUDOS.at(-1), demas = NUDOS.slice(0, -1), historia = await historiaDe(punta.id), objetos = HILOS.map((hilo) => punta.objetos[hilo][0]);
  const casi = await abre(navegador, `cuaderno.html?hoja=trenza#${punta.id}`, pantalla, { objetos, trenza: conApretados(demas.slice(1)) });
  await casi.pagina.waitForSelector('.tz-se-acuerdan');
  assert.equal(await casi.pagina.locator('.tz-versiones').count(), 0, 'la punta se abre antes de tiempo');
  await casi.cierra();

  const { pagina, errores, cierra } = await abre(navegador, `cuaderno.html?hoja=trenza#${punta.id}`, pantalla, { objetos, trenza: conApretados(demas) });
  for (const hilo of HILOS) await pagina.click(`[data-abre="${hilo}"]`);
  const antes = await mitopuntos(pagina);
  await contesta(pagina, historia.preguntas);
  await pagina.waitForSelector('.tz-manos');
  await ganoAlMenos(pagina, antes, reglas.PREMIO.nudo + reglas.PREMIO.fin, 'el final');
  assert.ok((await pagina.locator('.tz-apretar .tz-premio').textContent()).includes('La trenza está entera'));
  await captura(pagina, `trenza-final-${pantalla}`);
  await vaA(pagina, 'trenza', '.tz-telar');
  assert.ok(await pagina.locator('.tz-completa').isVisible());
  assert.equal(await pagina.locator('.tz-renglon.tz-apretado').count(), NUDOS.length);
  const titulos = await pagina.evaluate(() => window.MITOPIA_PRUEBAS.titulos());
  assert.ok(['Manos de trenza', 'Quien sostiene la punta'].every((titulo) => titulos.includes(titulo)), 'la Trenza no dio sus títulos');
  await cierra();
  return [...casi.errores, ...errores];
}

corre('la Trenza', async (navegador, pantalla) => {
  const trenza = await laTrenza(), partes = [elPrimero, conObjetos, losCabos, laPunta];
  return (await Promise.all(partes.map((parte) => parte(navegador, pantalla, trenza)))).flat();
});
