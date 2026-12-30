// El Cuarto se despidió, en el navegador: su dirección lleva a Tus tesoros, lo que guardaba está en la Mochila y a los
// vecinos se les visita en su puerta.
//   node herramientas/sin-cuarto/pruebas/navegador.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const { abre, captura, corre, partida, sinDesborde } = require('../../tesoros/pruebas/escenario.cjs');

const DEL_CUARTO = ['m24_arpa_arcoiris_de_cuerdas_de_lu', 'n246_casita_para_pajaros_castillo'];

/** Otras dos cuentas en el mismo dispositivo: Nube, con un Mitpet, y Roco, que todavía no adopta. */
function conVecinos() {
  const cuentas = JSON.parse(localStorage.getItem('mitopia_cuentas')), mia = localStorage.getItem('mitopia_sesion');
  for (const [clave, nick] of [['u_nube', 'Nube'], ['u_roco', 'Roco']]) cuentas[clave] = { ...cuentas[mia], id: clave, nick };
  localStorage.setItem('mitopia_cuentas', JSON.stringify(cuentas));
  const suya = window.MITOPIA_CLASICA.lee(mia);
  suya.pets = [{ ...suya.pets[0], name: 'Merengue' }];
  suya.active = 0;
  window.MITOPIA_CLASICA.escribe('u_nube', suya);
}

/** Una captura de la calle y lo que va debajo de ella, sin los avisos encima. */
async function capturaLaCalle(pagina, nombre) {
  await apartaLosAvisos(pagina);
  await pagina.evaluate(() => document.querySelector('.titulo-pag').scrollIntoView());
  await captura(pagina, nombre, { completa: false });
}

corre('sin el Cuarto', async (navegador, pantalla) => {
  // Quien tenía un cuarto: dos piezas de autor puestas, un mueble de los de antes y recuerdos en la pared.
  const prepara = (laPartida, piezas) => {
    laPartida.owned = laPartida.owned.filter((id) => !piezas.includes(id));
    laPartida.clasico.cuarto = { cama: 1, [piezas[0]]: 1, [piezas[1]]: 1 };
  };
  const { pagina, errores, cierra } = await abre(navegador, 'mochila.html', pantalla, { prepara, dato: DEL_CUARTO, conAvisos: true });
  const mia = await partida(pagina);
  assert.deepEqual(DEL_CUARTO.filter((id) => !mia.owned.includes(id)), [], 'sus piezas están en la Mochila');
  assert.equal(mia.clasico.cuarto, undefined);
  // Se le avisa. Los avisos salen de a pocos: se cierran los que van antes hasta que le toca al del Cuarto.
  const aviso = pagina.getByText('Tus piezas del Cuarto ya trabajan');
  for (let vez = 0; vez < 12 && !await aviso.count(); vez++) {
    await pagina.locator('.ra-cierra').first().click({ timeout: 3000 });
    await pagina.waitForTimeout(500);
  }
  await aviso.waitFor({ timeout: 5000 });
  await captura(pagina, `sin-cuarto-1-aviso-${pantalla}`, { completa: false });

  // La dirección de antes.
  await pagina.goto(new URL('tesoros.html', pagina.url()).href);
  await pagina.waitForURL(/tesoros\.html$/);
  await pagina.waitForSelector('.ts-ficha');
  assert.doesNotMatch(await pagina.locator('main').textContent(), /cuarto/i);

  // Las casas de los vecinos: la calle completa y una tarjeta por casa.
  await pagina.evaluate(conVecinos);
  await pagina.goto(new URL('plaza.html?hoja=jugadores', pagina.url()).href);
  await pagina.waitForSelector('#casa-dyn .tarjeta');
  assert.deepEqual(await pagina.locator('#casa-dyn .tarjeta small').allTextContents(), ['Merengue', 'sin Mitpet']);
  await pagina.waitForSelector('#casa-dyn img[data-listo2]');
  await sinDesborde(pagina, 'las casas');
  await capturaLaCalle(pagina, `sin-cuarto-2-casas-${pantalla}`);

  // La visita: el Mitpet sale al camino, entero, dentro de la ilustración sin recortar.
  await pagina.locator('#casa-dyn .tarjeta').first().click();
  await pagina.waitForSelector('.quien-recibe img[src^="blob:"], .quien-recibe img[src^="data:"]');
  await pagina.waitForTimeout(700);
  const cabe = await pagina.evaluate(() => {
    const calle = document.querySelector('.calle-de-los-vecinos'), dibujo = calle.querySelector('.esc img'), quien = calle.querySelector('.quien-recibe img');
    const uno = dibujo.getBoundingClientRect(), otro = quien.getBoundingClientRect();
    return { entera: Math.abs(uno.width / uno.height - dibujo.naturalWidth / dibujo.naturalHeight) < 0.02, dentro: otro.left >= uno.left && otro.right <= uno.right && otro.top >= uno.top && otro.bottom <= uno.bottom + 1 };
  });
  assert.deepEqual(cabe, { entera: true, dentro: true });
  assert.match(await pagina.locator('#casa-dyn').textContent(), /Merengue sale a recibirte/);
  await sinDesborde(pagina, 'la visita');
  await capturaLaCalle(pagina, `sin-cuarto-3-visita-${pantalla}`);

  // El recado y su regalito.
  const antes = (await partida(pagina)).coins;
  await pagina.getByRole('button', { name: 'Dejar recado y regalito' }).click();
  await pagina.getByText('Le dejaste un recado').first().waitFor();
  assert.equal((await partida(pagina)).coins, antes + 500);

  // Quien todavía no tiene Mitpet también recibe visitas.
  await pagina.goto(new URL('plaza.html?hoja=jugadores&u=u_roco', pagina.url()).href);
  await pagina.waitForSelector('#casa-dyn h2');
  assert.equal(await pagina.locator('.quien-recibe').count(), 0);
  await cierra();
  return errores;
});
