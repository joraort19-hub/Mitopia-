// Se presta, en el navegador: prestar algo que no era, atinarle, y recoger la pieza con su pago y su amistad.
//   node herramientas/tesoros/pruebas/prestamos.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, cambiaLaPartida, partida, captura, sinDesborde, botonesAlDedo, cabeceraAlDia, corre, idsDelCatalogo } = require('./escenario.cjs');

const lasPiezas = idsDelCatalogo();

/** De las piezas de la ventana abierta, una que le quede así ('bien', 'medias' o '') al pedido de ese lugar. */
const unaQueLeQuede = (pagina, lugar, como) => pagina.evaluate(([elLugar, queda]) => {
  const { prestamos, papeles } = window.MITOPIA_TESOROS, base = window.MITOPIA_CLASICA;
  const pedido = base.lee(localStorage.getItem('mitopia_sesion')).clasico.tesoros.prestamos.pedidos[elLugar];
  const nombres = [...document.querySelectorAll('.ts-ventana .ts-pieza:not([disabled])')];
  const una = nombres.find(({ dataset, textContent }) => prestamos.reglas.comoLeQueda(prestamos.reglas.PEDIDOS[pedido.cual],
    papeles.reglas.sirvePara({ id: dataset.id, nombre: textContent })) === queda);
  return una && una.dataset.id;
}, [lugar, como]);

corre('se presta', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, 'tesoros.html?hoja=prestamos', pantalla, {
    modulo: 'prestamos', dato: lasPiezas, prepara: (laPartida, ids) => { laPartida.owned = ids; laPartida.xp = 0; },
  });
  const antes = await partida(pagina);
  assert.equal(await pagina.locator('.ts-pedido').count(), 3, 'tres tenderos al día');
  await sinDesborde(pagina, 'los pedidos');
  if (pantalla === 'celular') await botonesAlDedo(pagina, '#prestamos-dyn button', 'los pedidos');
  await captura(pagina, `prestamos-1-pedidos-${pantalla}`);

  // Algo que no era: no se queda con la pieza y queda un intento.
  await pagina.locator('.ts-presta').first().click();
  await captura(pagina, `prestamos-2-elige-${pantalla}`, { completa: false });
  await pagina.locator(`.ts-ventana .ts-pieza[data-id="${await unaQueLeQuede(pagina, 0, '')}"]`).click();
  assert.match(await pagina.locator('.ts-ventana').textContent(), /no es lo que buscaba.+Te queda un intento/s);
  await captura(pagina, `prestamos-3-no-era-${pantalla}`, { completa: false });
  await pagina.keyboard.press('Escape');
  assert.equal((await partida(pagina)).clasico.tesoros.prestamos.fuera.length, 0);

  // Justo lo que buscaba: se va cuatro horas, y mientras tanto no se puede prestar a nadie más.
  await pagina.locator('.ts-presta').first().click();
  const prestada = await unaQueLeQuede(pagina, 0, 'bien');
  await pagina.locator(`.ts-ventana .ts-pieza[data-id="${prestada}"]`).click();
  assert.match(await pagina.locator('.ts-ventana').textContent(), /¡Justo lo que necesitaba!/);
  await captura(pagina, `prestamos-4-justo-${pantalla}`, { completa: false });
  await pagina.keyboard.press('Escape');
  const [prestamo] = (await partida(pagina)).clasico.tesoros.prestamos.fuera;
  assert.equal(prestamo.id, prestada);
  assert.ok(Math.abs(prestamo.vuelve - Date.now() - 4 * 3600e3) < 60e3, 'vuelve en cuatro horas');
  assert.equal(await pagina.locator('.ts-recoge').count(), 0, 'todavía no se puede recoger');
  await pagina.locator('.ts-presta').first().click();
  assert.match(await pagina.locator(`.ts-ventana .ts-pieza[data-id="${prestada}"][disabled]`).textContent(), /está en manos de/);
  await pagina.keyboard.press('Escape');

  // Pasan las cuatro horas: se recoge con su pago, y con tres puntos el tendero ya saluda y regala.
  await cambiaLaPartida(pagina, (laPartida) => { laPartida.clasico.tesoros.prestamos.fuera[0].vuelve = Date.now() - 1000; });
  await pagina.reload();
  await pagina.waitForSelector('.ts-recoge');
  await captura(pagina, `prestamos-5-ya-volvio-${pantalla}`);
  await pagina.locator('.ts-recoge').click();
  const despues = await partida(pagina);
  assert.equal(despues.coins, antes.coins + prestamo.paga + 2500, 'el pago y el regalo por subir de nivel');
  assert.equal(despues.clasico.tesoros.prestamos.amistad[prestamo.clave], 3);
  assert.ok(despues.owned.includes(prestada), 'la pieza siempre fue tuya');
  await cabeceraAlDia(pagina, 'después de recoger');
  assert.match(await pagina.locator('.ts-amistades').textContent(), /1 de \d+ tenderos/);
  await sinDesborde(pagina, 'las amistades');
  await captura(pagina, `prestamos-6-amistades-${pantalla}`);
  await cierra();
  return errores;
});
