// Los premios que todavía no has leído pasan de una página a otra: se provoca que lleguen con una carta abierta, se sale
// de la página sin cerrarla y se revisa que salgan en la siguiente, una sola vez.
//
//   node premios.cjs
const { abreNavegador } = require('../../juegos3d/prueba/arnes.cjs');
const E = require('./escenario.cjs');

const YA_SE_LEYO = 3500;                      // milisegundos: más de lo que tarda en contar como leído (2 s) y en salir

const tarjetas = (pagina) => pagina.evaluate(() => [...document.querySelectorAll('#rincon-avisos .aviso236')].map((tarjeta) => tarjeta.innerText));
const porLeer = (pagina) => pagina.evaluate(() => (JSON.parse(sessionStorage.getItem('mitopia_por_leer')) || { lista: [] }).lista.map((premio) => premio.t));

async function vaA(pagina, ruta) {
  await pagina.evaluate((donde) => { location.href = donde; }, ruta);
  await pagina.waitForURL(`**/${ruta}`);
  await E.esperaLaPagina(pagina, 1200);
}

async function revisa(navegador, pantalla) {
  const males = [];
  const pide = (que, bien, visto) => { if (!bien) males.push(`${que} (${JSON.stringify(visto)})`); };
  const { pagina, errores, cierra } = await E.abre(navegador, 'index.html', { pantalla });
  await E.esperaLaPagina(pagina);

  const pendientes = await porLeer(pagina);
  pide('la prueba llega con premios y una carta abierta', pendientes.length > 1 && await pagina.locator('.dlg').count() === 1, pendientes);
  pide('con la carta abierta no sale ninguno', (await tarjetas(pagina)).length === 0, await tarjetas(pagina));

  await vaA(pagina, 'fuente.html');
  await E.cierraLasVentanas(pagina);
  await pagina.waitForTimeout(700);
  const aqui = await tarjetas(pagina);
  pide('en la página siguiente sale el primero que esperaba', aqui.some((texto) => texto.includes(pendientes[0])), aqui);
  await pagina.waitForTimeout(YA_SE_LEYO);
  const quedan = await porLeer(pagina);
  pide('lo que ya se leyó deja de estar pendiente', !quedan.includes(pendientes[0]), quedan);

  await vaA(pagina, 'mapa.html');
  await E.cierraLasVentanas(pagina);
  await pagina.waitForTimeout(700);
  const despues = await tarjetas(pagina);
  pide('lo leído no se repite', !despues.some((texto) => texto.includes(pendientes[0])), despues);
  males.push(...errores.map((error) => `error en la consola: ${error}`));
  await cierra();
  console.log(`${males.length ? 'MAL ' : 'bien'} ${pantalla}: ${males.join('; ') || `${pendientes.length} premios esperaron, salieron en la página siguiente y no se repitieron`}`);
  return males.length;
}

(async () => {
  const navegador = await abreNavegador();
  const males = await Promise.all(['laptop', 'celular'].map((pantalla) => revisa(navegador, pantalla)));
  await navegador.close();
  process.exitCode = males.some(Boolean) ? 1 : 0;
})();
