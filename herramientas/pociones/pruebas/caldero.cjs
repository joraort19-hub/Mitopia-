// El Caldero, en el navegador: la bienvenida, fallar, acertar, remover y embotellar la primera poción.
//   node herramientas/pociones/pruebas/caldero.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, aLaVista, cabeceraAlDia, corre } = require('../../tesoros/pruebas/escenario.cjs');

const momento = (pagina, cual) => pagina.waitForSelector(`#pociones-dyn[data-momento="${cual}"]`, { timeout: 20000 });
const elige = async (pagina, parte, valor) => {
  await pagina.locator(`button.po-hueco[data-parte="${parte}"]`).click();
  await pagina.locator(`.ts-ventana .po-fila[data-valor="${valor}"]`).click();
};

/** Espera a que la página deje de moverse: doce cuadros seguidos en el mismo lugar. */
const seDetiene = (pagina) => pagina.evaluate(() => new Promise((listo) => {
  let antes = -1, iguales = 0;
  const mira = () => {
    iguales = window.scrollY === antes ? iguales + 1 : 0;
    antes = window.scrollY;
    if (iguales < 12) requestAnimationFrame(mira); else listo();
  };
  mira();
}));

/** La espuma (lo de abajo del lienzo; arriba solo hay vapor) y esas partes se ven a la vez, sin mover la página. */
const seVeTodo = async (pagina, cuando, ...partes) => {
  const cabecera = await pagina.$eval('#jugador', (tira) => tira.getBoundingClientRect().bottom);
  const espuma = await pagina.$eval('.olla canvas', (lienzo) => lienzo.getBoundingClientRect().top + lienzo.offsetHeight * 0.4);
  assert.ok(espuma > cabecera, `${cuando}: la cabecera tapa la espuma (${Math.round(espuma)} contra ${Math.round(cabecera)})`);
  for (const parte of partes) await aLaVista(pagina, parte, `${cuando}, ${parte}`);
};

corre('el caldero', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'pociones.html', pantalla, {
    modulo: 'caldero', prepara: (laPartida) => {
      laPartida.inv = { manzana: 2, taco: 1 };
      delete laPartida.clasico.pociones;
    },
  });
  await sinDesborde(pagina, 'la mesa');
  await captura(pagina, `caldero-1-bienvenida-${pantalla}`);

  // Doña Ruda regala el primer frasco y el pan, y deja puesto el primer acertijo.
  await pagina.locator('.po-recibe').click();
  let suya = await partida(pagina);
  assert.equal(suya.clasico.pociones.aguas.cempasuchil.n, 1);
  assert.equal(suya.inv.pan, 1);
  assert.equal(await pagina.locator('.po-hoja.elegida').count(), 1);
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#pociones-dyn button:not(.po-lomo)', 'la mesa');

  // Un fruto que no es: se va la manzana, queda un poso y el cuaderno lo apunta. El agua y el tesoro sí eran.
  assert.equal(await pagina.locator('button.po-hueco.puesto').count(), 1, 'el agua que regaló ya está puesta');
  await elige(pagina, 'fruto', 'manzana');
  await pagina.locator('button.po-hueco[data-parte="tesoro"]').click();
  await captura(pagina, `caldero-2-elige-${pantalla}`, { completa: false });
  await pagina.locator('.ts-ventana .po-fila[data-valor="de-la-casa"]').click();
  await captura(pagina, `caldero-3-mesa-${pantalla}`);
  await pagina.locator('.po-echa').click();
  await pagina.waitForSelector('.po-otra');
  await pagina.waitForTimeout(500);
  await seVeTodo(pagina, 'al contestar', '.po-senales li:first-child');
  assert.deepEqual(await pagina.$$eval('.po-senales li', (filas) => filas.map((fila) => fila.className)), ['si', 'no', 'si']);
  suya = await partida(pagina);
  assert.equal(suya.inv.manzana, 1);
  assert.equal(suya.clasico.pociones.posos, 1);
  assert.equal(suya.clasico.pociones.aguas.cempasuchil.n, 1, 'al fallar no se gasta el agua');
  assert.deepEqual(suya.clasico.pociones.notas.ofrenda, { agua: { cempasuchil: 1 }, fruto: { manzana: 0 }, tesoro: { luces: 1 } });
  await captura(pagina, `caldero-4-fallo-${pantalla}`);

  // El fruto que sí: se cobra, y al recargar a medio remover la mezcla sigue ahí.
  await pagina.locator('.po-otra').click();
  await elige(pagina, 'fruto', 'pan');
  await pagina.locator('.po-echa').click();
  await momento(pagina, 'remover');
  suya = await partida(pagina);
  assert.equal(suya.clasico.pociones.mezcla.id, 'ofrenda');
  assert.equal(suya.inv.pan, undefined);
  assert.equal(suya.clasico.pociones.aguas.cempasuchil.n, 0);
  await pagina.waitForTimeout(700);
  await seDetiene(pagina);                                 // la página baja sola hasta el caldero, y con la máquina ocupada tarda más
  await pagina.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await pagina.reload();                                   // aunque se haya quedado abajo, vuelve a la olla
  await momento(pagina, 'remover');

  // Con el botón presionado, el cucharón gira solo; se suelta cuando la barra entra a su punto.
  const boton = pagina.locator('.po-gira');
  await pagina.waitForTimeout(300);
  await seDetiene(pagina);
  await seVeTodo(pagina, 'al remover', '.po-punto', '.po-gira');
  const caja = await boton.boundingBox();
  await pagina.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await pagina.mouse.down();
  await pagina.waitForFunction(() => +document.querySelector('.po-punto').getAttribute('aria-valuenow') > 55);
  await captura(pagina, `caldero-5-remover-${pantalla}`, { completa: false });
  await pagina.waitForSelector('.po-punto.en-su-punto', { timeout: 30000 });
  await captura(pagina, `caldero-6-en-su-punto-${pantalla}`, { completa: false });
  await pagina.mouse.up();
  await momento(pagina, 'lista');
  suya = await partida(pagina);
  const { dosis, recetas, hechas, rep, mezcla, ollas } = suya.clasico.pociones;
  assert.ok(recetas.ofrenda && hechas.ofrenda === 1 && !mezcla && rep === 2 && ollas[0] > Date.now());
  assert.ok(dosis.ofrenda.length >= 1 && dosis.ofrenda.length <= 3);
  await captura(pagina, `caldero-7-lista-${pantalla}`);
  await pagina.locator('.po-sigue').click();
  await momento(pagina, 'mesa');
  assert.match(await pagina.locator('.po-razon').textContent(), /se enfría/);
  await cabeceraAlDia(pagina, 'después de preparar');
  await captura(pagina, `caldero-8-despues-${pantalla}`);
  await cierra();
  return errores;
});
