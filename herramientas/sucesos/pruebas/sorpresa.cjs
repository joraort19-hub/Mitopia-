// Los sucesos sorpresa como los ve quien pasea: que salgan solos, completos y sin estorbar, y que hagan lo que dicen.
//   NODE_PATH=/opt/node-tools/node_modules node sucesos/pruebas/sorpresa.cjs [--modo compu|celular|chico]
const assert = require('node:assert/strict');
const { SUCESO, abre, corre, esperaElSuceso } = require('./escenario.cjs');

const SUELTO = { id: 'suelto', dibujo: 'clima/arcoiris', titulo: 'Salió un arcoíris', dice: 'Se ve completo desde el Centro.' };
const REGALO = { id: 'regalo', dibujo: 'premios/regalo-cerrado', titulo: 'Un paquete sin nombre', dice: 'Lo dejaron en tu puerta y ya se fueron.', da: 'mp:700' };
const COMIDA = { ...REGALO, id: 'comida', da: 'com:mango' };
const SIN_DIBUJO = { ...SUELTO, id: 'roto', dibujo: 'clima/no-existe' };
const CON_ENLACE = { ...SUELTO, id: 'enlace', ve: ['jardin.html', 'Ir al jardín'] };

const monedas = (pagina) => pagina.evaluate(() => JSON.parse(localStorage.getItem(`mitopia_v1:${localStorage.getItem('mitopia_sesion').replace(/"/g, '')}`)).coins);
const mochila = (pagina) => pagina.evaluate(() => JSON.parse(localStorage.getItem(`mitopia_v1:${localStorage.getItem('mitopia_sesion').replace(/"/g, '')}:inv`) || '{}').inv);
const enLaBarra = (pagina) => pagina.locator('#jugador').textContent();

/** La tarjeta cabe en la pantalla, no se sale de lado, su dibujo ya está pintado y no se corta. */
async function seVeBien(pagina) {
  await pagina.waitForTimeout(700);                       // termina de entrar
  const mide = await pagina.locator(SUCESO).evaluate((tarjeta) => {
    const { left, right, top, bottom } = tarjeta.getBoundingClientRect(), imagen = tarjeta.querySelector('img');
    const barra = document.getElementById('abajo'), dibujo = imagen && imagen.getBoundingClientRect();
    return {
      left, right, top, bottom, ancho: innerWidth, hasta: barra && barra.offsetHeight ? barra.getBoundingClientRect().top : innerHeight,
      seSale: tarjeta.scrollWidth > tarjeta.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth,
      pintada: !imagen || (imagen.complete && imagen.naturalWidth > 1),
      cortada: Boolean(imagen) && Math.abs(imagen.naturalWidth / imagen.naturalHeight - dibujo.width / dibujo.height) > 0.03 && getComputedStyle(imagen).objectFit !== 'contain',
    };
  });
  assert.ok(mide.left >= 0 && mide.right <= mide.ancho && mide.top >= 0 && mide.bottom <= mide.hasta, `se sale de la pantalla: ${JSON.stringify(mide)}`);
  assert.ok(!mide.seSale, 'algo se desborda de lado');
  assert.ok(mide.pintada, 'salió sin su dibujo');
  assert.ok(!mide.cortada, 'el dibujo sale cortado o estirado');
}

corre({
  'de visita, el primer día no sale ninguno; después sale uno solo, completo, y se cierra con su botón': async (navegador, pantalla) => {
    const { pagina, errores, cierra } = await abre(navegador, 'especies.html', pantalla, { conCuenta: false });
    await pagina.waitForTimeout(3500);
    assert.equal(await pagina.locator(SUCESO).count(), 0);
    await pagina.evaluate(() => {
      const partida = window.MITOPIA_CLASICA.lee('visita');
      partida.clasico.primerDia = '2026-01-01';
      window.MITOPIA_CLASICA.escribe('visita', partida);
    });
    await pagina.reload();
    await esperaElSuceso(pagina);
    await seVeBien(pagina);
    assert.equal(await pagina.locator(SUCESO).count(), 1);
    await pagina.locator(`${SUCESO} .ra-cierra`).click();
    await pagina.waitForSelector(SUCESO, { state: 'detached' });
    assert.deepEqual(errores, []);
    await cierra();
  },
  'los Mitopuntos se recogen una vez y se ven en la barra': async (navegador, pantalla) => {
    const { pagina, errores, cierra } = await abre(navegador, 'ayuda.html', pantalla, { mazo: [REGALO] });
    await esperaElSuceso(pagina);
    await seVeBien(pagina);
    const antes = await monedas(pagina);
    await pagina.locator(`${SUCESO} .su-recoge`).click();
    assert.equal(await monedas(pagina), antes + 700);
    assert.match(await enLaBarra(pagina), new RegExp((antes + 700).toLocaleString('en-US')));
    assert.ok(!await pagina.locator(`${SUCESO} .su-recoge`).count(), 'el botón sigue ahí');
    await pagina.waitForSelector(SUCESO, { state: 'detached', timeout: 8000 });
    assert.deepEqual(errores, []);
    await cierra();
  },
  'la comida va a la Mochila': async (navegador, pantalla) => {
    const { pagina, cierra } = await abre(navegador, 'ayuda.html', pantalla, { mazo: [COMIDA] });
    await esperaElSuceso(pagina);
    const antes = (await mochila(pagina)).mango || 0;
    await pagina.locator(`${SUCESO} .su-recoge`).click();
    assert.equal((await mochila(pagina)).mango, antes + 1);
    await cierra();
  },
  'su enlace lleva a donde dice, y no se ofrece si ya estás ahí': async (navegador, pantalla) => {
    const { pagina, cierra } = await abre(navegador, 'ayuda.html', pantalla, { mazo: [CON_ENLACE] });
    await esperaElSuceso(pagina);
    await pagina.locator(`${SUCESO} a`).click({ timeout: 15000 });
    await pagina.waitForURL(/jardin\.html/);
    await cierra();
    const otra = await abre(navegador, 'jardin.html', pantalla, { mazo: [CON_ENLACE] });
    await esperaElSuceso(otra.pagina);
    assert.equal(await otra.pagina.locator(`${SUCESO} a`).count(), 0);
    await otra.cierra();
  },
  'cuenta lo que acaba de pasar en un lugar, con su ilustración': async (navegador, pantalla) => {
    const { pagina, cierra } = await abre(navegador, 'ayuda.html', pantalla, { azar: 0 });
    await esperaElSuceso(pagina);
    assert.ok(await pagina.locator(`${SUCESO}.su-lugar`).count(), 'no es la noticia de un lugar');
    await seVeBien(pagina);
    assert.match(await pagina.locator(`${SUCESO} .su-cinta`).textContent(), /^(Ahorita|Hace|Ayer)/);
    await cierra();
  },
  'después de uno, la página siguiente no trae otro enseguida': async (navegador, pantalla) => {
    const { pagina, cierra } = await abre(navegador, 'ayuda.html', pantalla);
    await esperaElSuceso(pagina);
    await pagina.goto(pagina.url().replace('ayuda', 'mapa'));
    await pagina.waitForTimeout(3500);
    assert.equal(await pagina.locator(SUCESO).count(), 0);
    await cierra();
  },
  'si su dibujo no llega, no sale, y el que sigue sí': async (navegador, pantalla) => {
    // Con el azar en 0.99 toca primero el último del mazo.
    const { pagina, errores, cierra } = await abre(navegador, 'ayuda.html', pantalla, { mazo: [SUELTO, SIN_DIBUJO], pausa: 1500 });
    const pedido = pagina.waitForRequest(/no-existe/, { timeout: 15000 });
    await esperaElSuceso(pagina);
    await pedido;
    assert.match(await pagina.locator(SUCESO).textContent(), /Salió un arcoíris/);
    assert.ok(!errores.some((error) => /decode|EncodingError/i.test(error)), errores.join('\n'));
    await cierra();
  },
  'mientras escribes, espera': async (navegador, pantalla) => {
    const { pagina, cierra } = await abre(navegador, 'buscar.html', pantalla, { mazo: [SUELTO], llega: 2500 });
    // La caja no recibe el teclado hasta que la página se enseña: se insiste, y todo antes de que toque el suceso.
    await pagina.waitForFunction(() => {
      const caja = document.querySelector('main input[type=search]');
      caja.focus();
      return window.__puerta && document.activeElement === caja;
    });
    await pagina.waitForTimeout(4500);
    assert.equal(await pagina.locator(SUCESO).count(), 0);
    await pagina.evaluate(() => document.activeElement.blur());
    await esperaElSuceso(pagina);
    await cierra();
  },
  'jugando no salen, y apagados en Ajustes tampoco': async (navegador, pantalla) => {
    for (const [ruta, opciones] of [['duelo.html', {}], ['isla.html', { conCuenta: true, gustos: { sucesos: false } }]]) {
      const pedidos = [];
      const { pagina, cierra } = await abre(navegador, ruta, pantalla, { ...opciones, prepara: (contexto) => contexto.on('request', (pedido) => pedidos.push(pedido.url())) });
      await pagina.waitForTimeout(2500);
      assert.ok(pagina.url().includes(ruta), pagina.url());
      assert.ok(!pedidos.some((pedido) => pedido.includes('/sucesos/')), ruta);
      await cierra();
    }
  },
});
