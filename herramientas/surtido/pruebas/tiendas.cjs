// Las tiendas en el navegador: cada una abre en su dirección, se llama como dice su letrero, vende solo lo suyo y se
// puede comprar en ella; las direcciones de antes llevan a la de hoy.
//   node herramientas/surtido/pruebas/tiendas.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { enElDia } = require('../../juegos3d/prueba/arnes.cjs');
const { abre, partida, captura, sinDesborde, botonesAlDedo, corre } = require('../../tesoros/pruebas/escenario.cjs');

const MARTES = '2026-12-29T12:00:00', LUNES = '2026-12-28T12:00:00';
const A_LA_VEZ = 4;

/** Corre `tarea` con cada cosa de la lista, varias a la vez. */
async function cadaUna(lista, tarea) {
  const cola = lista.slice();
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (cola.length) await tarea(cola.shift()); }));
}

const delMostrador = (pagina) => pagina.$$eval('#surtido-dyn .tarjeta[data-t]', (tarjetas) => tarjetas.map((una) => ({ clase: `${una.dataset.t}:${una.dataset.id}`, tienda: una.dataset.tienda })));

/** En una tarjeta, la lupa, el listón «Tuyo», el nombre y el precio no se tapan entre sí. */
async function nadaSeTapa(pagina, donde) {
  const tapadas = await pagina.$$eval('#surtido-dyn .tarjeta', (tarjetas) => tarjetas.flatMap((tarjeta) => {
    const cajas = ['.ver', '.sello', ':scope > b', '.precio'].map((cual) => [cual, tarjeta.querySelector(cual)]).filter(([, parte]) => parte)
      .map(([cual, parte]) => ({ cual, caja: parte.getBoundingClientRect() }));
    return cajas.flatMap((una, lugar) => cajas.slice(lugar + 1)
      .filter((otra) => una.caja.left < otra.caja.right - 1 && otra.caja.left < una.caja.right - 1 && una.caja.top < otra.caja.bottom - 1 && otra.caja.top < una.caja.bottom - 1)
      .map((otra) => `${tarjeta.querySelector('b').textContent}: ${una.cual} y ${otra.cual}`));
  }));
  assert.deepEqual(tapadas, [], `${donde}: hay partes encimadas`);
}

corre('tiendas', async (navegador, pantalla) => {
  const errores = [];
  const con = async (ruta, revisa, opciones = {}) => {
    const abierta = await abre(navegador, ruta, pantalla, { antes: enElDia(MARTES), ...opciones });
    try { await revisa(abierta.pagina); } catch (error) { error.message = `${ruta}: ${error.message}`; throw error; }
    errores.push(...abierta.errores.map((texto) => `${ruta}: ${texto}`));
    await abierta.cierra();
  };

  // La tabla del sitio, leída una vez.
  let tiendas, direcciones;
  await con('tiendas.html', async (pagina) => {
    tiendas = await pagina.evaluate(() => window.MDAT.surtido.tiendas);
    direcciones = await pagina.evaluate(() => Object.fromEntries(window.MITOPIA_SURTIDO.reglas.claves().map((clave) => [clave, window.MITOPIA_SURTIDO.reglas.direccion(clave)])));
    await pagina.locator('#tiendas-dyn > .tarjetas .tarjeta').first().waitFor();
    assert.equal(await pagina.locator('#tiendas-dyn > .tarjetas .tarjeta').count(), Object.values(tiendas).filter((una) => una.tierra === 'isla' && una.escena).length);
    await captura(pagina, `explorar-tiendas-${pantalla}`);
  });

  await cadaUna(Object.keys(tiendas).filter((clave) => tiendas[clave].forma !== 'propia'), (clave) => con(direcciones[clave], async (pagina) => {
    const tienda = tiendas[clave], suyos = new Set(Object.values(tienda.vende).join(' ').split(' '));
    const letreros = await pagina.$$eval('h1, .titulo-pag .lugar22, .titulo-pag .lugar254', (textos) => textos.map((uno) => uno.textContent).join(' '));
    assert.ok(letreros.toLowerCase().includes(tienda.nombre.toLowerCase()), `se llama «${letreros}» y debía decir «${tienda.nombre}»`);
    // En las otras tierras, el título es el de la tienda aunque la página también sirva para otra cosa (juegos, cocina…).
    if (tienda.tierra !== 'isla') assert.equal(await pagina.locator('h1').textContent(), tienda.nombre);
    if (tienda.forma === 'plegado') await pagina.locator('.surt-mostrador > summary').click();
    const hay = await delMostrador(pagina);
    assert.ok(hay.length > 0, 'no vende nada');
    for (const { clase, tienda: suya } of hay) {
      assert.equal(suya, clave);
      assert.ok(suyos.has(clase.split(':')[1]), `${clase} no es de esta tienda`);
    }
    await sinDesborde(pagina, clave);
    await nadaSeTapa(pagina, clave);
    if (pantalla === 'celular') await botonesAlDedo(pagina, '.surt-indice .btn, .surt-vecinas .btn, .surt-mostrador > summary', clave);
    await captura(pagina, `tienda-${clave}-${pantalla}`);
  }));

  // Comprar en una tienda de las tierras te deja en la misma tienda, con el producto en la mochila.
  await con('puesto.html?en=aurora-neveria-copo-dulce', async (pagina) => {
    const tarjeta = pagina.locator('#surtido-dyn .tarjeta.comprable:not(.agotado)').first(), id = await tarjeta.getAttribute('data-id');
    const antes = await partida(pagina);
    await tarjeta.click();
    await Promise.all([pagina.waitForURL(/en=aurora-neveria-copo-dulce/), pagina.locator('.dlg a.btn', { hasText: 'Comprar' }).click()]);
    await pagina.waitForSelector('#surtido-dyn .tarjeta');
    const despues = await partida(pagina);
    assert.equal(despues.inv[id] | 0, (antes.inv[id] | 0) + 1);
    // La cuenta de la tienda, y no lo que queda en el monedero: comprar puede cumplir una misión del día, que paga más.
    const gastado = ({ libro }) => (((libro.dias || {})[MARTES.slice(0, 10)] || {}).tiendas || [])[1] | 0;
    assert.ok(gastado(despues) > gastado(antes));
    assert.match(await pagina.locator('h1').textContent(), /Nevería Copo Dulce/);
  });

  // Una tienda no vende lo que no es suyo, aunque alguien escriba la dirección a mano: dice dónde está.
  await con('tiendas.html?hoja=mercado', async (pagina) => {
    const pan = tiendas.pastel.vende.pan.split(' ')[0], antes = await partida(pagina);
    await Promise.all([pagina.waitForNavigation(), pagina.evaluate((id) => { location.href = `tiendas.html?hoja=mercado&accion=comprar&t=com&id=${id}&tienda=mercado`; }, pan)]);
    assert.match(await pagina.locator('#aviso').textContent(), /no se vende aquí: búscalo en Panadería \(Centro de Mitopía\)/);
    assert.equal((await partida(pagina)).coins, antes.coins);
  });

  // Las direcciones que alguien guardó siguen sirviendo.
  await cadaUna([
    ['tiendas.html?hoja=mercado&en=aurora-neveria-copo-dulce', 'puesto.html?en=aurora-neveria-copo-dulce', /Nevería Copo Dulce/],
    ['tiendas.html?hoja=mercado&en=caldera-fonda-del-fogon', 'puesto.html?en=caldera-fonda-del-fogon', /Fonda del Fogón/],
    ['tiendas.html?hoja=bazar&en=caldera-taller-del-hojalatero', 'puesto.html?en=caldera-taller-del-hojalatero', /Taller del Hojalatero/],
    ['tiendas.html?hoja=curiosidades&en=cempasuchil-botica-de-pociones', 'puesto.html?en=cempasuchil-botica-de-pociones', /Botica de pociones/],
    ['tiendas.html?hoja=boutique', 'tiendas.html?hoja=boutique', /Tienda de Magia/],
    ['tiendas.html?hoja=mercado', 'tiendas.html?hoja=mercado', /Supermercado/],
    ['puesto.html?t=draco', 'puesto.html?t=draco', /Puesto de Isla Draco/],
    ['puesto.html?t=caldera', 'puesto.html?t=caldera', /Taller del Hojalatero/],
    ['tiendas.html?hoja=curiosidades', 'tiendas.html?hoja=curiosidades', /Baúl de las mareas/],
  ], ([vieja, nueva, nombre]) => con(vieja, async (pagina) => {
    await pagina.waitForURL((direccion) => direccion.href.endsWith(nueva));
    await pagina.waitForSelector('#surtido-dyn .tarjeta');
    assert.match(await pagina.locator('h1').textContent(), nombre);
  }));

  // El Bazar abre los días de Kiko, con sus doce tesoros y sus manjares; los demás días dice cuándo vuelve.
  await con('tiendas.html?hoja=bazar', async (pagina) => {
    assert.equal(await pagina.locator('.surt-vitrina .tarjeta').count(), 12);
    assert.ok(await pagina.locator('#surtido-dyn .tarjeta[data-t="com"]').count() > 0, 'trae sus manjares');
    await captura(pagina, `bazar-abierto-${pantalla}`);
  });
  await con('tiendas.html?hoja=bazar', async (pagina) => {
    assert.match(await pagina.locator('#surtido-dyn .vacio').textContent(), /no está hoy\. Llega cada martes, jueves y sábado/);
    assert.equal(await pagina.locator('#surtido-dyn .tarjeta').count(), 0);
  }, { antes: enElDia(LUNES) });

  // El buscador manda a la tienda que vende cada cosa.
  await con('buscar.html?q=helado&en=com', async (pagina) => {
    await pagina.waitForSelector('#buscar-dyn a[href="puesto.html?en=aurora-neveria-copo-dulce"]');
    await captura(pagina, `buscar-helado-${pantalla}`);
  });

  // La Guía de estilo enseña una tarjeta de cada rareza, con objetos que existen y su dibujo.
  await con('acerca.html?hoja=estilo', async (pagina) => {
    await pagina.locator('#rarezas-dyn .tarjeta').first().waitFor();
    assert.deepEqual(await pagina.$$eval('#rarezas-dyn .tarjeta', (tarjetas) => tarjetas.map((una) => una.dataset.rz)), ['0', '1', '2', '3', '4']);
    assert.deepEqual(await pagina.$$eval('#rarezas-dyn .tarjeta', (tarjetas) => tarjetas.filter((una) => !window.MDAT.acc[una.dataset.id]).map((una) => una.dataset.n)), []);
    await sinDesborde(pagina, 'estilo');
    await pagina.locator('#rarezas-dyn').scrollIntoViewIfNeeded();
    await captura(pagina, `guia-de-estilo-${pantalla}`);
  });

  return errores;
});
