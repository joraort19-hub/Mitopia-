// El Pocionario, el Botiquín y la Consulta, en el navegador, con una partida que ya sabe hacer varias pociones.
//   node herramientas/pociones/pruebas/paginas.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, cabeceraAlDia, corre } = require('../../tesoros/pruebas/escenario.cjs');

const ANTES = '2026-12-1';
const DE_CEMPASUCHIL = ['ofrenda', 'serenata', 'petalos', 'marchante', 'antifaz'];
const SABE = [...DE_CEMPASUCHIL, 'raiz', 'bano', 'eclipse', 'genio', 'perla', 'capa'];

/** Una partida con esas pociones descubiertas hace días, tres Mitpets y dosis de todas. Corre en la página. */
const conPociones = (laPartida, { SABE: sabe, ANTES: antes }) => {
  const deCada = (loSuyo) => Object.fromEntries(sabe.map((id, lugar) => [id, loSuyo(id, lugar)]));
  laPartida.pets = ['Grifito', 'Nube', 'Trueno'].map((name) => ({ ...laPartida.pets[0], name, needs: { h: 40, e: 55, f: 60, l: 35 } }));
  laPartida.clasico.pociones = {
    recetas: deCada(() => antes), hechas: { ...deCada(() => 1), raiz: 3, ofrenda: 4 }, dosis: deCada((id, lugar) => Array(1 + lugar % 3).fill(lugar % 2 ? 25 : 0)),
    rep: 34, bienvenida: 1, aguas: {},
  };
};
const laPagina = (navegador, pantalla, direccion) => abre(navegador, direccion, pantalla, { modulo: new URLSearchParams(direccion.split('?')[1]).get('hoja'), prepara: conPociones, dato: { SABE, ANTES } });

async function elPocionario(navegador, pantalla) {
  const { pagina, errores, cierra } = await laPagina(navegador, pantalla, 'album.html?hoja=pocionario');
  await sinDesborde(pagina, 'el Pocionario');
  assert.equal(await pagina.locator('.po-repisa').count(), 10);
  assert.equal(await pagina.locator('.po-lugar').count(), 50);
  assert.equal(await pagina.locator('.po-lugar:not(.falta)').count(), SABE.length);
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#pocionario-dyn button', 'el Pocionario');
  await captura(pagina, `pocionario-1-${pantalla}`);
  await pagina.locator('.po-lugar[data-id="raiz"]').click();
  assert.match(await pagina.locator('.ts-ventana').textContent(), /Raíz Fuerte.*Rocío del Gran Árbol.*Zanahoria/s);
  await captura(pagina, `pocionario-2-ficha-${pantalla}`, { completa: false });
  await pagina.keyboard.press('Escape');
  await pagina.locator('.po-lugar[data-id="vapor"]').click();
  await captura(pagina, `pocionario-3-falta-${pantalla}`, { completa: false });
  await pagina.keyboard.press('Escape');
  await pagina.locator('.po-lugar[data-id="semilla"]').click();
  await captura(pagina, `pocionario-4-elixir-${pantalla}`, { completa: false });
  await pagina.keyboard.press('Escape');
  await pagina.locator('.po-cuenta[data-tierra="cempasuchil"]').click();
  await captura(pagina, `pocionario-5-cuento-${pantalla}`, { completa: false });
  assert.ok((await partida(pagina)).clasico.pociones.cuentos.cempasuchil);
  await pagina.locator('.po-cuento-pie .ts-cierra').click();
  await pagina.waitForFunction(() => /Volver a oír/.test(document.querySelector('.po-cuenta').textContent));
  await cierra();
  return errores;
}

async function elBotiquin(navegador, pantalla) {
  const { pagina, errores, cierra } = await laPagina(navegador, pantalla, 'pociones.html?hoja=botiquin&ver=eclipse');
  await sinDesborde(pagina, 'el Botiquín');
  assert.equal(await pagina.locator('.po-dosis-lista').count(), SABE.length);
  assert.ok(await pagina.locator('.po-dosis-lista.pedida[data-id="eclipse"]').isVisible());
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#botiquin-dyn button', 'el Botiquín');
  const usa = (id) => pagina.locator(`.po-dosis-lista[data-id="${id}"] .po-usa`).click();
  const listo = async (selector) => {
    await pagina.waitForURL(/aviso=|hoja=botiquin/);
    await pagina.waitForSelector(selector, { timeout: 15000 });
  };
  const elige = (valor) => pagina.locator(`.ts-ventana[open] .po-fila[data-valor="${valor}"]`).click();

  // A un Mitpet.
  await usa('bano');
  await pagina.waitForTimeout(400);
  await captura(pagina, `botiquin-1-a-quien-${pantalla}`, { completa: false });
  await elige('1');
  await listo('.po-activa');
  let suya = await partida(pagina);
  assert.equal(suya.pets[1].needs.l, 100);
  assert.equal(suya.pets[1].pocion.remedio.p, 'bano');

  // A dos Mitpets: la segunda pregunta ya no trae a quien se eligió.
  await usa('perla');
  await elige('2');
  assert.equal(await pagina.locator('.ts-ventana[open] .po-fila').count(), 2);
  await elige('0');
  await pagina.waitForFunction(() => !document.querySelector('.po-dosis-lista[data-id="perla"] .po-usa'));

  // A una tierra, y luego otro tónico: avisa que se pierde el que hay.
  await pagina.waitForSelector('.po-dosis-lista[data-id="eclipse"] .po-usa');
  await usa('eclipse');
  await elige('draco');
  await pagina.waitForFunction(() => document.querySelectorAll('.po-activa').length === 2);
  assert.match(await pagina.locator('.po-activas').textContent(), /En Isla Draco/);
  await usa('capa');
  await captura(pagina, `botiquin-2-cambia-${pantalla}`, { completa: false });
  await pagina.locator('.po-cambia').click();
  await pagina.waitForFunction(() => /Capa al Viento/.test((document.querySelector('.po-activas') || {}).textContent || ''));
  suya = await partida(pagina);
  assert.equal(suya.clasico.pociones.activas.tonico.p, 'capa');
  await pagina.waitForTimeout(1500);
  await captura(pagina, `botiquin-3-${pantalla}`);
  await cierra();
  return errores;
}

async function laConsulta(navegador, pantalla) {
  const { pagina, errores, cierra } = await laPagina(navegador, pantalla, 'pociones.html?hoja=consulta');
  await sinDesborde(pagina, 'la Consulta');
  await captura(pagina, `consulta-1-${pantalla}`);
  assert.equal(await pagina.locator('.po-espera-turno li').count(), 3);
  // Se prueba cada frasco hasta dar con el bueno: con dos intentos, alguno puede irse sin curar.
  for (let turno = 0; turno < 3; turno++) {
    for (let intento = 0; intento < 2 && !(await pagina.locator('.po-pasa').count()); intento++) {
      await pagina.locator('.po-frasco-mesa:not(:disabled)').first().click();
      if (!intento && turno === 0) await captura(pagina, `consulta-2-${pantalla}`);
    }
    const { l } = (await partida(pagina)).clasico.pociones.consulta;
    assert.equal(l.length, turno + 1);
    assert.ok(l[turno].ok === 0 || l[turno].ok === 1);
    await captura(pagina, `consulta-3-turno-${turno}-${pantalla}`);
    if (pantalla === 'celular') await botonesAlDedo(pagina, '#consulta-dyn button', 'la Consulta');
    await pagina.locator('.po-pasa').click();
  }
  await cabeceraAlDia(pagina, 'después de atender');
  await captura(pagina, `consulta-4-final-${pantalla}`);
  await pagina.reload();
  await pagina.waitForSelector('.po-ruda');
  assert.equal(await pagina.locator('.po-mostrador').count(), 0, 'al volver, la fila de hoy ya terminó');
  await cierra();
  return errores;
}

corre('el Pocionario, el Botiquín y la Consulta', async (navegador, pantalla) => [
  ...await elPocionario(navegador, pantalla), ...await elBotiquin(navegador, pantalla), ...await laConsulta(navegador, pantalla),
]);
