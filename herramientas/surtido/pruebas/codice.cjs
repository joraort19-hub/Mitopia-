// El Códice de Mitopía en el navegador: todas sus fichas, el buscador, los capítulos y los caminos que llegan a él.
//   node herramientas/surtido/pruebas/codice.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, captura, sinDesborde, botonesAlDedo, corre } = require('../../tesoros/pruebas/escenario.cjs');

/** Guarda la puerta que el portal le da a la página, para pintar con ella todas las fichas sin recargar. */
const GUARDA_LA_PUERTA = `(() => {
  let pinta = null;
  window.MITOPIA_CODICE = Object.defineProperty({}, 'pinta', {
    enumerable: true,
    get: () => pinta && ((puerta) => { window.puertaDelCodice = puerta; return pinta(puerta); }),
    set: (nueva) => { pinta = nueva; },
  });
})()`;

const A_LA_VEZ = 3;
const NOMBRES_DE_LOS_APARTADOS = ['Qué es', 'Para qué sirve', 'Quién lo vende', 'Por qué se vende ahí'];
const DE_LAS_POCIONES = 'En el caldero';          // el apartado que suma herramientas/pociones a las comidas y los objetos
const DE_LA_TRENZA = 'En la Trenza de Mitopía';

corre('codice', async (navegador, pantalla) => {
  const errores = [];
  const con = async (ruta, revisa, opciones = {}) => {
    const abierta = await abre(navegador, ruta, pantalla, opciones);
    try { await revisa(abierta.pagina); } catch (error) { error.message = `${ruta}: ${error.message}`; throw error; }
    errores.push(...abierta.errores.map((texto) => `${ruta}: ${texto}`));
    await abierta.cierra();
  };
  /** Revisa varias páginas a la vez. `lista`: [ruta, revisa]… */
  const cadaUna = async (lista) => {
    const cola = lista.slice();
    await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (cola.length) await con(...cola.shift()); }));
  };
  const titulos = (pagina) => pagina.$$eval('#codice-dyn h2', (todos) => todos.map((uno) => uno.textContent));

  // Cada producto, lugar y tierra tiene su ficha completa: qué es, para qué sirve, quién lo vende y por qué.
  await con('codice.html', async (pagina) => {
    const { malas, cuantas } = await pagina.evaluate(() => {
      const puerta = window.puertaDelCodice, datos = window.MITOPIA_CODICE_DATOS, reglas = puerta.tiendas, hueco = document.querySelector('#codice-dyn');
      const productos = ['com', 'acc', 'pin'].flatMap((tipo) => Object.keys(puerta.datos[tipo]).map((id) => [tipo, id]));
      const claves = [...productos, ...Object.keys(datos.lugares).map((clave) => ['lugar', clave]), ...Object.keys(puerta.datos.tierras).map((tierra) => ['tierra', tierra])];
      const mal = [];
      for (const [clase, id] of claves) {
        const consulta = new URLSearchParams({ ver: `${clase}:${id}` });
        window.MITOPIA_CODICE.pinta({ ...puerta, consulta });
        const texto = hueco.textContent, suyos = [...hueco.querySelectorAll('h2')].map((uno) => uno.textContent), dice = (razon) => mal.push(`${clase}:${id}: ${razon}`);
        if (/undefined|null|NaN|\[object/.test(texto + hueco.innerHTML)) dice('trae un dato vacío');
        if (/ de el | a el |\.\.|«»|: \.|  \./.test(texto.replace(/\s+/g, ' '))) dice('trae una frase mal armada');
        if (!suyos.includes('Qué es')) dice('no dice qué es');
        if (clase === 'tierra') continue;
        if (!suyos.includes('Para qué sirve')) dice('no dice para qué sirve');
        if (clase === 'lugar') {
          if (reglas.tienda(id) && !(suyos.includes('Qué vende') && suyos.includes('Por qué vende lo que vende') && hueco.querySelector('.bib-porque li') && hueco.querySelector('.bib-tarjetas .tarjeta'))) dice('es una tienda y no dice qué vende o por qué');
          continue;
        }
        const venden = reglas.donde(clase, id).length;
        if (hueco.querySelectorAll('.bib-ventas li').length !== venden) dice('no nombra a todas las tiendas que lo venden');
        if (!!venden !== suyos.includes('Por qué se vende ahí')) dice('no dice por qué se vende ahí');
        if (!venden && !/se gana/.test(texto)) dice('no se vende y no dice cómo se gana');
        if (!hueco.querySelector('.bib-usos li')) dice('no tiene ningún uso');
        if (!hueco.querySelector('.bib-dibujo img, .bib-dibujo .ico[role]')) dice('no tiene dibujo');
      }
      return { malas: mal, cuantas: claves.length };
    });
    assert.deepEqual(malas, []);
    assert.ok(cuantas > 900, `solo hay ${cuantas} fichas`);
    console.log(`  ${pantalla}: ${cuantas} fichas completas`);
  }, { antes: GUARDA_LA_PUERTA });

  // La portada: los capítulos dicen cuántas fichas tienen y abren.
  await con('codice.html', async (pagina) => {
    assert.equal(await pagina.locator('#bib-capitulos .bib-capitulo').count(), 5);
    await sinDesborde(pagina, 'portada');
    await captura(pagina, `codice-portada-${pantalla}`);
    // El buscador responde al escribir, sin acentos; la dirección recuerda lo que se buscó y «atrás» regresa a ello.
    await pagina.locator('#bib-q').fill('jugueteria dragon');
    assert.deepEqual(await pagina.$$eval('.bib-lista b', (hallados) => hallados.map((uno) => uno.textContent)), ['Juguetería del Dragón']);
    assert.ok(await pagina.locator('#bib-capitulos').isHidden());
    assert.ok(pagina.url().endsWith('codice.html?q=jugueteria%20dragon'));
    await pagina.locator('.bib-lista a').click();
    await pagina.waitForURL(/ver=lugar/);
    assert.equal(await pagina.locator('h1').textContent(), 'Juguetería del Dragón');
    assert.match(await pagina.title(), /^Juguetería del Dragón · /);
    await pagina.goBack();
    await pagina.locator('.bib-lista a').first().waitFor();
    assert.equal(await pagina.locator('#bib-q').inputValue(), 'jugueteria dragon');
    await pagina.locator('#bib-q').fill('zzzz');
    await pagina.locator('#bib-hallados .aviso').waitFor();
    await pagina.locator('#bib-q').fill('');
    assert.ok(await pagina.locator('#bib-capitulos').isVisible());
    // Lo que se escribe nunca se vuelve parte de la página.
    await pagina.locator('#bib-q').fill('<img src=x onerror=alert(1)>');
    assert.equal(await pagina.locator('#bib-hallados img').count(), 0);
  });

  const enArchivo = (clave) => `codice-${clave.replace(/\W/g, '-')}-${pantalla}`;

  // Los capítulos.
  const CAPITULOS = [['com', 1], ['acc', 5], ['acc&giro=armas', 5], ['pin', 31], ['tiendas', 44], ['lugares', 20], ['lugares&tierra=draco', 6]];
  await cadaUna(CAPITULOS.map(([capitulo, minimo]) => [`codice.html?ver=${capitulo}`, async (pagina) => {
    assert.ok(await pagina.locator('.bib-tarjetas .tarjeta, .bib-lugar').count() >= minimo, 'faltan fichas');
    assert.ok(await pagina.locator('.bib-opciones [aria-current]').count() <= 1);
    await sinDesborde(pagina, capitulo);
    if (pantalla === 'celular' && await pagina.locator('.bib-opciones').count()) await botonesAlDedo(pagina, '.bib-opciones .btn', capitulo);
    await captura(pagina, enArchivo(capitulo));
  }]));

  // Unas fichas a la vista: cada clase de producto (con sus apartados), un premio, dos tiendas, dos lugares y dos tierras.
  const PRODUCTOS = { 'com:manzana': 4, 'com:ambrosia': 4, 'com:pz_omelette_oro': 3, 'acc:o24_trompo_de_madera': 4, 'acc:o24_corona_de_coral_abisal': 4, 'acc:flores': 3, 'pin:nieve': 4, 'acc:n246_carta_grulla_de_san_valentin': 4 };
  const LUGARES = ['lugar:draco-jugueteria-del-dragon', 'lugar:mercado', 'lugar:pan', 'lugar:isla-fuente-de-los-deseos', 'tierra:isla', 'tierra:draco'];
  await cadaUna([...Object.keys(PRODUCTOS), ...LUGARES].map((clave) => [`codice.html?ver=${clave}`, async (pagina) => {
    if (clave in PRODUCTOS) assert.deepEqual(await titulos(pagina), [...NOMBRES_DE_LOS_APARTADOS.slice(0, PRODUCTOS[clave]), ...(clave.startsWith('pin:') ? [] : [DE_LAS_POCIONES]), ...(clave.startsWith('acc:') ? [DE_LA_TRENZA] : [])]);
    await sinDesborde(pagina, clave);
    if (pantalla === 'celular') await botonesAlDedo(pagina, '.bib-usos .btn, .bib-ventas .btn, .bib-mas .btn', clave);
    await captura(pagina, enArchivo(clave));
  }]));

  // Una ficha que no existe lleva al buscador.
  await cadaUna(['acc:no-existe', 'lugar:constructor', 'nada'].map((clave) => [`codice.html?ver=${clave}`, async (pagina) => {
    assert.match(await pagina.locator('#codice-dyn > .aviso').textContent(), /no está en el Códice/);
    await pagina.locator('#bib-q').waitFor();
  }]));

  // De la tienda a la ficha: la lupa de una tarjeta lleva a «Para qué sirve», y de ahí se regresa a la tienda.
  await con('puesto.html?en=draco-jugueteria-del-dragon', async (pagina) => {
    const tarjeta = pagina.locator('#surtido-dyn .tarjeta[data-t]').first(), nombre = await tarjeta.getAttribute('data-n');
    await tarjeta.locator('.ver').click();
    await pagina.locator('.dlg a.btn', { hasText: 'Para qué sirve' }).click();
    await pagina.waitForURL(/codice\.html\?ver=acc/);
    assert.equal(await pagina.locator('h1').textContent(), nombre);
    await pagina.locator('.bib-ventas .btn[href*="jugueteria"]').click();
    await pagina.waitForURL(/en=draco-jugueteria-del-dragon/);
    assert.equal(await pagina.locator('h1').textContent(), 'Juguetería del Dragón');
    await pagina.locator('.surt-juego a[href="juego.html?hoja=ascenso"]').waitFor();
  });

  // Y desde el buscador del sitio.
  await con('buscar.html?q=trompo', async (pagina) => {
    await pagina.locator('main a[href*="codice.html?ver=acc"]').first().click();
    await pagina.waitForURL(/codice\.html\?ver=acc/);
  });

  // Otra parte del sitio puede sumar su apartado a las fichas.
  await con('codice.html?ver=com:manzana', async (pagina) => {
    assert.equal((await titulos(pagina)).at(-1), 'De prueba');
    assert.equal(await pagina.locator('#bib-de-prueba').textContent(), 'De pruebacom manzana Manzana');
  }, { antes: `document.addEventListener('DOMContentLoaded', () => window.MITOPIA_CODICE && window.MITOPIA_CODICE.apartado({ id: 'de-prueba', titulo: 'De prueba', para: (ficha) => ficha.clase === 'com', pinta: (ficha) => ficha.clase + ' ' + ficha.id + ' ' + ficha.nombre }), { once: true, capture: true })` });

  return errores;
});
