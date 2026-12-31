// El Cuarto se despidió, en el navegador: su dirección lleva a Tus tesoros, lo que guardaba está en la Mochila y la de
// los vecinos lleva a la Plaza.
//   node herramientas/sin-cuarto/pruebas/navegador.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, captura, corre, partida, sinDesborde } = require('../../tesoros/pruebas/escenario.cjs');

const DEL_CUARTO = ['m24_arpa_arcoiris_de_cuerdas_de_lu', 'n246_casita_para_pajaros_castillo'];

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
  // Se le avisa. Los avisos salen de a pocos: se cierran los que van antes hasta que le toca al del Cuarto. El que junta
  // varios premios en un renglón no trae botón y se va solo.
  const aviso = pagina.getByText('Tus piezas del Cuarto ya trabajan');
  for (let vez = 0; vez < 30 && !await aviso.count(); vez++) {
    if (await pagina.locator('.ra-cierra').count()) await pagina.locator('.ra-cierra').first().click({ timeout: 3000 });
    await pagina.waitForTimeout(500);
  }
  await aviso.waitFor({ timeout: 5000 });
  await captura(pagina, `sin-cuarto-1-aviso-${pantalla}`, { completa: false });

  // La dirección de antes.
  await pagina.goto(new URL('tesoros.html', pagina.url()).href);
  await pagina.waitForURL(/tesoros\.html$/);
  await pagina.waitForSelector('.ts-ficha');
  assert.doesNotMatch(await pagina.locator('main').textContent(), /cuarto/i);

  // Las casas de los vecinos también se fueron: su dirección lleva a la lista de jugadores.
  for (const deAntes of ['plaza.html?hoja=jugadores', 'plaza.html?hoja=jugadores&u=u_nube']) {
    await pagina.goto(new URL(deAntes, pagina.url()).href);
    await pagina.waitForURL(/plaza\.html\?hoja=jugadores/);
    await pagina.waitForSelector('main h1');
    await sinDesborde(pagina, deAntes);
  }
  await cierra();
  return errores;
});
