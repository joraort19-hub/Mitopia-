// El Pastel gigante ya no está, y no se perdió nada: las comidas que dio siguen en la mochila, la Panadería y la
// Pastelería de Villa Dulce abren como tiendas y los otros cuatro platillos gigantes siguen sirviendo su pedazo.
//   node herramientas/pastel-gigante/pruebas/sin_pastel.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, partida, captura, sinDesborde, botonesAlDedo, corre } = require('../../tesoros/pruebas/escenario.cjs');

// Una partida de antes: hoy ya tomó su rebanada y guarda comidas que le dio el pastel.
const LO_QUE_LE_DIO = { fresa: 2, taco: 1, pastel: 3 };
const deAntes = {
  prepara: (laPartida, comidas) => { laPartida.inv = { ...comidas }; laPartida.clasico.pastel = new Date().toISOString().slice(0, 10); },
  dato: LO_QUE_LE_DIO,
};
const TIENDAS = [
  { ruta: 'tiendas.html?hoja=pastel', clave: 'pastel', nombre: 'Panadería de Pompón Dulce', enLaTira: 'Panadería' },
  { ruta: 'tiendas.html?hoja=pastel&en=dulce-villa-dulce', clave: 'dulce-villa-dulce', nombre: 'Pastelería de Villa Dulce', enLaTira: 'Pastelería de Villa Dulce' },
];

corre('sin pastel gigante', async (navegador, pantalla) => {
  const errores = [];
  const con = async (ruta, revisa) => {
    const abierta = await abre(navegador, ruta, pantalla, deAntes);
    try { await revisa(abierta.pagina); } catch (error) { error.message = `${ruta}: ${error.message}`; throw error; }
    assert.doesNotMatch(await abierta.pagina.locator('body').innerText(), /pastel gigante/i, `${ruta}: todavía lo nombra`);
    errores.push(...abierta.errores.map((texto) => `${ruta}: ${texto}`));
    await abierta.cierra();
  };

  const revisiones = [
    // Lo que dio el pastel sigue ahí, y se puede dar de comer.
    con('mochila.html', async (pagina) => {
      const { inv } = await partida(pagina);
      assert.deepEqual(Object.fromEntries(Object.keys(LO_QUE_LE_DIO).map((comida) => [comida, inv[comida]])), LO_QUE_LE_DIO);
      const paraElegir = await pagina.$$eval('#sel-comida option', (opciones) => opciones.map((una) => una.value));
      for (const comida of Object.keys(LO_QUE_LE_DIO)) assert.ok(paraElegir.includes(comida), `no deja elegir «${comida}»`);
    }),

    // Las diarias no lo piden, y la cuenta de pendientes es la de los renglones.
    con('diarias.html', async (pagina) => {
      const direcciones = await pagina.$$eval('#diarias-dyn td a', (enlaces) => enlaces.map((uno) => uno.getAttribute('href')));
      assert.ok(direcciones.includes('comedor.html'), 'falta el Comedor de los Gigantes');
      assert.ok(!direcciones.some((una) => una.startsWith('pastel.html')), 'el pastel sigue en las diarias');
      await sinDesborde(pagina, 'diarias');
      await captura(pagina, `diarias-${pantalla}`);
    }),

    con('comedor.html', async (pagina) => {
      const gigantes = await pagina.$$eval('.tarjeta[data-plato]', (tarjetas) => tarjetas.map((una) => una.dataset.plato));
      assert.deepEqual(gigantes, ['omelette', 'gelatina', 'sopa', 'pan']);
      assert.equal(await pagina.locator('.tarjeta[href="pastel.html"]').count(), 0);
      await pagina.locator('.tarjeta[data-plato]').first().scrollIntoViewIfNeeded();
      await captura(pagina, `comedor-${pantalla}`);
    }),

    // Un gigante de los que se quedan sigue dando su pedazo.
    con('comedor.html?hoja=omelette', async (pagina) => {
      const pedazos = async () => Object.entries((await partida(pagina)).inv).filter(([comida]) => comida.startsWith('pz_')).reduce((suma, [, cuantos]) => suma + cuantos, 0);
      const antes = await pedazos();
      await Promise.all([pagina.waitForNavigation(), pagina.evaluate(() => { location.href = 'comedor.html?hoja=omelette&accion=platillo&p=omelette'; })]);
      await pagina.waitForFunction(() => document.querySelector('#aviso, .avisos236')?.textContent.includes('pedazo'));
      assert.equal(await pedazos(), antes + 1);
    }),

    // Un enlace viejo a la rebanada ya no da nada.
    con('tiendas.html?hoja=pastel&accion=pastel', async (pagina) => assert.deepEqual((await partida(pagina)).inv, LO_QUE_LE_DIO)),

    con('buscar.html?q=pastel', async (pagina) => {
      const resultados = pagina.locator('#buscar-dyn');
      await resultados.getByText('Panadería de Pompón Dulce').first().waitFor();
    }),

    ...TIENDAS.map(({ ruta, clave, nombre, enLaTira }) => con(ruta, async (pagina) => {
      assert.equal(await pagina.locator('h1').textContent(), nombre);
      assert.equal(await pagina.locator('.ir-a [aria-current="page"]').textContent(), enLaTira);
      assert.equal(await pagina.locator('.frase', { hasText: 'rebanada' }).count(), 0);
      const tarjetas = pagina.locator(`#surtido-dyn .tarjeta[data-tienda="${clave}"]`);
      assert.ok(await tarjetas.count() > 0, 'no vende nada');
      await sinDesborde(pagina, clave);
      if (pantalla === 'celular') await botonesAlDedo(pagina, '.surt-indice .btn, .surt-vecinas .btn', clave);
      await captura(pagina, `${clave}-${pantalla}`);

      const comida = pagina.locator('#surtido-dyn .tarjeta.comprable[data-t="com"]:not(.agotado)').first(), id = await comida.getAttribute('data-id');
      const antes = await partida(pagina);
      await comida.click();
      await Promise.all([pagina.waitForNavigation(), pagina.locator('.dlg a.btn', { hasText: 'Comprar' }).click()]);
      await pagina.waitForSelector('#surtido-dyn .tarjeta');
      const despues = await partida(pagina);
      assert.equal(despues.inv[id] | 0, (antes.inv[id] | 0) + 1);
      assert.ok(despues.coins < antes.coins);
      assert.equal(await pagina.locator('h1').textContent(), nombre);
    })),
  ];
  await Promise.all(revisiones);
  return errores;
});
