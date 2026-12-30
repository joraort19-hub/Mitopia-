// El gran misterio de principio a fin, como lo juega una persona: busca la hoja dorada en cada lugar, completa la frase
// de cada capítulo, le ayuda a Don Sabio con su respuesta y pone en orden lo que pasó.
//
// Con `--capitulos c1,c2` juega solo esos, como si los de antes ya estuvieran resueltos: así se puede repartir en partes.
const assert = require('node:assert/strict');
const { CAPITULOS, CUANDO_TODO_ABRIO, abre, aLaVista, alCentro, argumento, botonesAlDedo, cabeceraAlDia, captura, conCapitulos, corre, misAnillos, mitopuntos, sinDesborde, va } = require('./escenario.cjs');
const fs = require('node:fs');
const path = require('node:path');

const LUGARES = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../anillos/lugares.js'), 'utf8').match(/LUGARES = (\{[\s\S]*\});/)[1]);
const PREMIO = { pista: 500, capitulo: 5000, fin: 25000 }, LA_RESPUESTA = 1;
const LOS_PEDIDOS = argumento('--capitulos') ? argumento('--capitulos').split(',') : CAPITULOS.map(({ id }) => id);
const POR_JUGAR = CAPITULOS.filter(({ id }) => LOS_PEDIDOS.includes(id));
const LOS_DE_ANTES = CAPITULOS.slice(0, CAPITULOS.indexOf(POR_JUGAR[0])).map(({ id }) => id);

/** Encuentra la huella en su ilustración, la abre y revisa lo que dice y lo que da. */
async function buscaLaHuella(pagina, pantalla, capitulo, pista) {
  const donde = `${capitulo.id}.${pista.id}`;
  await va(pagina, LUGARES[pista.lugar].pagina, '.an-huella');
  const antes = await mitopuntos(pagina);      // ya en la página: algunas (el Banco) pagan algo al llegar
  await sinDesborde(pagina, `${donde} en ${pantalla}`);
  await alCentro(pagina, '.an-huella');
  await aLaVista(pagina, '.an-huella', `la hoja de ${donde}`);
  await captura(pagina, `${pantalla}-${donde}`, { completa: false });
  await pagina.locator('.an-huella').click();
  await pagina.waitForSelector('.an-ventana[open]');
  assert.equal(await pagina.locator('.an-ventana h3').textContent(), pista.titulo);
  await captura(pagina, `${pantalla}-${donde}-huella`, { completa: false });
  assert.equal(await mitopuntos(pagina), antes + PREMIO.pista, `${donde} no dio sus Mitopuntos`);
  await pagina.locator('.an-ventana [data-cierra]').first().click();
  await pagina.waitForSelector('.an-ventana', { state: 'detached' });
  await pagina.locator('.an-huella.an-ya').click();
  assert.equal(await mitopuntos(pagina), antes + PREMIO.pista, `${donde} volvió a pagar`);
}

async function resuelve(pagina, pantalla, capitulo) {
  const caja = pagina.locator('#capitulo');
  if (capitulo.orden) {
    for (const paso of capitulo.orden.pasos) await caja.locator('[data-paso]', { hasText: paso }).click();
  } else {
    // Primero una mal puesta: se dice cuántas embonan y no cuesta nada.
    const { respuestas } = capitulo.frase, volteadas = [...respuestas.slice(1), respuestas[0]];
    const pon = async (palabras) => { for (const palabra of palabras) await caja.locator(`[data-palabra="${palabra}"]`).click(); };
    await pon(volteadas);
    await caja.locator('[data-revisa]').click();
    assert.match(await caja.locator('.an-lo-que-paso [role=status]').textContent(), new RegExp(`^Ninguna embona de ${respuestas.length}\\.`));
    for (let hueco = 0; hueco < respuestas.length; hueco++) await caja.locator(`[data-hueco="${hueco}"]`).click();
    await pon(respuestas);
  }
  await captura(pagina, `${pantalla}-${capitulo.id}-frase`);
  await botonesAlDedo(pagina, '#capitulo button:not(.an-hueco):not(.an-liga)', `${capitulo.id} en ${pantalla}`);
  await caja.locator('[data-revisa]').click();
  if (capitulo.respuesta) {
    await captura(pagina, `${pantalla}-${capitulo.id}-respuesta`);
    await caja.locator(`[data-opcion="${LA_RESPUESTA}"]`).click();
  }
  await caja.locator('.an-ganado').waitFor();
}

corre('investigacion', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'cuaderno.html?hoja=anillos#misterios', pantalla, { anillos: { ...conCapitulos(...LOS_DE_ANTES), respuesta: LA_RESPUESTA }, dias: CUANDO_TODO_ABRIO });
  for (const capitulo of POR_JUGAR) {
    await va(pagina, 'cuaderno.html?hoja=anillos#misterios', '#capitulo');
    assert.ok((await pagina.locator('#capitulo h2').textContent()).includes(capitulo.titulo), `se esperaba el capítulo ${capitulo.id}`);
    assert.equal(await pagina.locator('#capitulo [data-donde]').count(), capitulo.pistas.length);
    await pagina.locator('#capitulo [data-donde]').first().click();
    assert.ok(await pagina.locator('#capitulo .an-donde-es a').first().isVisible(), 'la ayuda no dice qué lugar es');
    await captura(pagina, `${pantalla}-${capitulo.id}-abierto`);
    for (const pista of capitulo.pistas) await buscaLaHuella(pagina, pantalla, capitulo, pista);
    await va(pagina, 'cuaderno.html?hoja=anillos#misterios', '#capitulo');
    const antes = await mitopuntos(pagina), esElUltimo = capitulo === CAPITULOS[CAPITULOS.length - 1];
    await resuelve(pagina, pantalla, capitulo);
    assert.equal(await mitopuntos(pagina), antes + PREMIO.capitulo + (esElUltimo ? PREMIO.fin : 0), `${capitulo.id} no dio su premio`);
    await cabeceraAlDia(pagina, `${capitulo.id} resuelto en ${pantalla}`);
    await sinDesborde(pagina, `${capitulo.id} resuelto en ${pantalla}`);
    await captura(pagina, `${pantalla}-${capitulo.id}-resuelto`);
    if (esElUltimo) {
      const contesta = capitulo.segun_la_respuesta[LA_RESPUESTA];
      assert.ok((await pagina.locator('#capitulo').textContent()).includes(contesta), 'Vaivén no contestó lo que se le escribió');
    } else {
      await pagina.locator('#capitulo [data-sigue]').click();
      await pagina.locator('#capitulo h2', { hasText: CAPITULOS[CAPITULOS.indexOf(capitulo) + 1].titulo }).waitFor();
    }
  }
  const mio = await misAnillos(pagina);
  assert.equal(Object.keys(mio.resueltos).length, LOS_DE_ANTES.length + POR_JUGAR.length);
  assert.equal(mio.respuesta, LA_RESPUESTA);
  if (mio.resueltos[CAPITULOS[CAPITULOS.length - 1].id]) {
    await va(pagina, 'copa.html?hoja=estadio', '#undecimo-asiento .co-hueco .an-hojita');
    assert.match(await pagina.locator('#undecimo-asiento .co-placa').textContent(), /^Vaivén vuelve/);
    await alCentro(pagina, '#undecimo-asiento');
    await captura(pagina, `${pantalla}-estadio-con-vaiven`, { completa: false });
    await va(pagina, 'copa.html?hoja=campeones', '#hueco-del-muro .an-hojita');
    assert.equal(await pagina.locator('#hueco-del-muro b').textContent(), 'Don Sabio y Vaivén');
    await alCentro(pagina, '#hueco-del-muro');
    await captura(pagina, `${pantalla}-muro-con-su-placa`, { completa: false });
  }
  await cierra();
  return errores;
});
