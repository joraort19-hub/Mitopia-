// Los caminos que llegan a las pociones: la trastienda de la Botica, su Mirador, el menú, el buscador, la Ayuda, el Códice, las
// Diarias, la mochila y los logros.
//   node herramientas/pociones/pruebas/en-el-sitio.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, captura, sinDesborde, botonesAlDedo, corre } = require('../../tesoros/pruebas/escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const BOTICA = 'en=cempasuchil-botica-de-pociones', LAS_CUATRO = ['pociones.html', 'album.html?hoja=pocionario', 'pociones.html?hoja=botiquin', 'pociones.html?hoja=consulta'];
const HACE_DIAS = '2026-12-1', SABE = ['raiz', 'sabor', 'cuerda', 'bano', 'ofrenda'];

/** Una partida con cinco recetas, dosis de tres y un caldero que se está enfriando. Corre en la página. */
const conRecetas = (laPartida, { SABE: sabe, HACE_DIAS: antes }) => {
  laPartida.clasico.pociones = {
    recetas: Object.fromEntries(sabe.map((id) => [id, antes])), hechas: { raiz: 2, ofrenda: 3 }, dosis: { raiz: [0, 0], sabor: [0], ofrenda: [35] },
    aguas: {}, ollas: [Date.now() + 5400000], rep: 34, bienvenida: 1,
  };
};

corre('las pociones en el sitio', async (navegador, pantalla) => {
  const errores = [];
  const en = async (ruta, revisa, dato = { SABE, HACE_DIAS }) => {
    const abierta = await abre(navegador, ruta, pantalla, dato ? { prepara: conRecetas, dato } : {});
    try { await revisa(abierta.pagina); } catch (error) { error.message = `${ruta}: ${error.message}`; throw error; }
    errores.push(...abierta.errores.map((texto) => `${ruta}: ${texto}`));
    await abierta.cierra();
  };
  /** Acerca eso, quita los avisos de encima y toma la captura. */
  const mira = async (pagina, donde, nombre) => {
    await apartaLosAvisos(pagina);
    await pagina.locator(donde).first().evaluate((cual) => cual.scrollIntoView({ block: 'center' }));
    await sinDesborde(pagina, nombre);
    await captura(pagina, `sitio-${nombre}-${pantalla}`, { completa: false });
  };
  const destinos = (pagina, donde) => pagina.$$eval(`${donde} a[href]`, (enlaces) => enlaces.map((enlace) => enlace.getAttribute('href')));

  // La Botica: la trastienda dice cómo está cada cosa, y sus cuatro puertas abren.
  await en(`puesto.html?${BOTICA}`, async (pagina) => {
    await pagina.waitForSelector('.trastienda');
    assert.deepEqual(await destinos(pagina, '.trastienda'), LAS_CUATRO);
    assert.match(await pagina.locator('.trastienda').textContent(), /Se enfría: 1 h.*Sabes hacer 5 de 50.*Llevas 4 dosis.*Esperan 3 vecinos/s);
    if (pantalla === 'celular') await botonesAlDedo(pagina, '.trastienda a', 'la trastienda');
    await mira(pagina, '.trastienda', 'trastienda');
  });
  await en(`puesto.html?${BOTICA}`, async (pagina) => {
    await pagina.waitForSelector('.trastienda');
    assert.match(await pagina.locator('.trastienda').textContent(), /Doña Ruda te enseña la primera.*Sabes hacer 0 de 50.*Vacío por ahora.*Abre cuando sepas 3/s);
    await mira(pagina, '.trastienda', 'trastienda-nueva');
    await pagina.locator('.trastienda a').first().click();
    await pagina.waitForURL(/pociones\.html/);
    await pagina.waitForSelector('#pociones-dyn .po-ruda');
  }, null);

  // Sus curiosidades llevan al caldero.
  await en(`tiendas.html?hoja=curiosidades&${BOTICA}`, async (pagina) => {
    await pagina.waitForSelector('main .escena-lugar, main [class*="sc-"]');
    await mira(pagina, 'main [class*="sc-"]', 'mirador');
  });

  // El menú de todas las páginas y el buscador.
  await en('index.html', async (pagina) => {
    const suyos = await destinos(pagina, 'nav#tira');
    for (const cual of ['pociones.html', 'pociones.html?hoja=botiquin', `puesto.html?${BOTICA}`]) assert.ok(suyos.includes(cual), `el menú no lleva a ${cual}`);
  });
  for (const [buscado, halla] of [['caldero', 'pociones.html'], ['raiz fuerte', 'album.html?hoja=pocionario'], ['dosis', 'pociones.html?hoja=botiquin'], ['pacientes', 'pociones.html?hoja=consulta']]) {
    await en(`buscar.html?q=${encodeURIComponent(buscado)}`, async (pagina) => {
      await pagina.locator(`main a[href="${halla}"]`).first().waitFor();
    });
  }
  await en('ayuda.html#pociones', async (pagina) => {
    const suyos = await destinos(pagina, '#pociones');
    for (const cual of LAS_CUATRO) assert.ok(suyos.includes(cual), `la Ayuda no lleva a ${cual}`);
    await mira(pagina, '#pociones', 'ayuda');
  });

  // El Códice: nombra lo que ya se sabe hacer y se calla lo que falta por descubrir.
  const apartado = async (pagina) => (await pagina.locator('#bib-pociones').textContent()).replace(/\s+/g, ' ');
  await en('codice.html?ver=com:zanahoria', async (pagina) => {
    assert.match(await apartado(pagina), /Raíz Fuerte/);
    await mira(pagina, '#bib-pociones', 'codice-comida');
  });
  await en('codice.html?ver=com:mango', async (pagina) => assert.doesNotMatch(await apartado(pagina), /Savia/));
  await en('codice.html?ver=acc:o24_reloj_de_arena_del_oasis', async (pagina) => {
    assert.match(await apartado(pagina), /Reliquia del Elixir del Reloj sin Prisa.*familia «Relojes»/);
    await mira(pagina, '#bib-pociones', 'codice-reliquia');
  });
  await en('codice.html?ver=acc:m24_caldero_magico', async (pagina) => {
    assert.match(await pagina.locator('#codice-dyn').textContent(), /Utensilio de pociones/);
    await mira(pagina, '.bib-usos', 'codice-utensilio');
  });
  await en('codice.html?ver=tierra:cempasuchil', async (pagina) => assert.match(await apartado(pagina), /pociones de Pueblo Cempasúchil.*Sabes hacer 1 de 5/));
  await en(`codice.html?ver=lugar:cempasuchil-botica-de-pociones`, async (pagina) => {
    assert.deepEqual(await destinos(pagina, '#bib-pociones'), LAS_CUATRO);
    await mira(pagina, '#bib-pociones', 'codice-botica');
  });

  // Lo que se hace cada día, lo que se lleva encima y lo que se ha logrado.
  await en('diarias.html', async (pagina) => mira(pagina, 'main a[href="pociones.html?hoja=consulta"]', 'diarias'));
  await en('mochila.html', async (pagina) => {
    assert.equal(await pagina.locator('a.tarjeta[href^="pociones.html?hoja=botiquin&ver="]').count(), 3);
    const tapados = await pagina.locator('a.tarjeta[href^="pociones.html?hoja=botiquin&ver="]').evaluateAll((tarjetas) => tarjetas
      .filter((una) => una.querySelector('.de-pocion').getBoundingClientRect().bottom > una.querySelector('b').getBoundingClientRect().top + 1)
      .map((una) => una.textContent));
    assert.deepEqual(tapados, [], 'el frasco no tapa su nombre');
    await mira(pagina, 'a.tarjeta[href^="pociones.html?hoja=botiquin&ver="]', 'mochila');
  });
  await en('album.html?hoja=logros', async (pagina) => mira(pagina, 'img[src="img/ui/log-pociones.webp"]', 'logros'));
  return errores;
});
