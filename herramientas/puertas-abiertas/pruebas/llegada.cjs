// El camino de quien llega por primera vez, sin cuenta: la portada se entiende sin deslizar, adopta, sigue la guía y su partida
// lo espera al volver. En ese primer día nadie más le habla, aunque la Copa, las cartas y los sucesos estén a la orden.
//   node llegada.cjs [--fotos <carpeta>]
const { abreNavegador, abrePagina, enElDia, ORIGEN } = require('../../juegos3d/prueba/arnes.cjs');
const { esperaLaPagina, PANTALLAS: MEDIDAS } = require('../../avisos-y-errores/pruebas/escenario.cjs');

const PANTALLAS = ['laptop', 'celular'];
const UN_DIA_DE_COPA = enElDia('2026-12-30T12:00:00');   // y que no es el día de ninguna especie: ese día hay una más en el Refugio
const HABLAN = '.mudanza, .ra-tarjeta, .dlg';       // la guía, las tarjetas del rincón (premios, sucesos, avisos) y las cartas
const LOS_SUCESOS_YA = { 'sucesos/reparte.js': (codigo) => codigo.replace(/AL_LLEGAR = \[[^\]]*\]/, 'AL_LLEGAR = [50, 60]') };
const fotos = process.argv[2] === '--fotos' ? process.argv[3] : '';

const quienesHablan = (pagina) => pagina.evaluate((cuales) => [...document.querySelectorAll(cuales)]
  .filter((uno) => uno.offsetParent || getComputedStyle(uno).position === 'fixed')
  .map((uno) => `${uno.className}: ${uno.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)}`), HABLAN);

const estaALaVista = (pagina, selector) => pagina.evaluate((cual) => {
  const cuadro = document.querySelector(cual)?.getBoundingClientRect();
  return !!cuadro && cuadro.width > 0 && cuadro.top >= 0 && cuadro.bottom <= innerHeight;
}, selector);

async function recorre(navegador, pantalla) {
  const fallas = [];
  const falla = (bien, que) => { if (!bien) fallas.push(`${pantalla}: ${que}`); };
  const { pagina, errores, cierra } = await abrePagina(navegador, 'index.html', {
    ...MEDIDAS[pantalla], sucesos: true, retoca: LOS_SUCESOS_YA, antes: UN_DIA_DE_COPA,
  });
  const foto = async (nombre) => { if (fotos) await pagina.screenshot({ path: `${fotos}/${pantalla}-${nombre}.png` }); };
  const solaLaGuia = async (donde) => {
    const hablan = await quienesHablan(pagina);
    falla(hablan.every((uno) => /^mudanza/.test(uno)) && hablan.length <= 1, `en ${donde} hablan ${JSON.stringify(hablan)}`);
  };
  const toca = async (selector) => { await Promise.all([pagina.waitForNavigation(), pagina.click(selector)]); await esperaLaPagina(pagina, 900); };

  await esperaLaPagina(pagina, 900);
  await foto('1-portada');
  falla(await estaALaVista(pagina, '.llegada h1'), 'en la portada hay que deslizar para leer de qué se trata');
  falla(await estaALaVista(pagina, '.llegada .btn'), 'en la portada hay que deslizar para tocar el botón');
  falla(!(await quienesHablan(pagina)).length, 'en la portada alguien interrumpe');

  await toca('.llegada .btn');
  falla(await pagina.locator('#te-esperan [data-esp]').count() === 9, 'en el Refugio no lo esperan nueve');
  await pagina.click('#te-esperan [data-esp="ignis"]');
  await pagina.fill('#ad-nombre', 'Chamuco');
  await foto('2-refugio');
  await toca('#adoptar-form button');
  await foto('3-adoptado');
  falla(/Chamuco/.test(await pagina.textContent('main')), 'al adoptar no se ve a su Mitpet');
  await solaLaGuia('la primera página con su Mitpet');

  await toca('.mudanza .btn');
  await foto('4-sigue');
  await solaLaGuia('el siguiente paso de la guía');
  await pagina.locator('.comedor button').first().click();
  await pagina.waitForTimeout(1500);
  await foto('5-come');

  for (const suya of ['isla.html', 'ciudad-dulce.html', 'index.html']) {
    await pagina.goto(`${ORIGEN}/${suya}`);
    await esperaLaPagina(pagina, 900);
    await foto(`6-${suya.replace('.html', '')}`);
    await solaLaGuia(suya);
  }
  falla(/Chamuco/.test(await pagina.textContent('body')), 'al volver a la portada no está su Mitpet');
  falla(/te espere mañana/.test(await pagina.textContent('main')), 'la portada no le ofrece guardar a su Mitpet');
  fallas.push(...errores.map((error) => `${pantalla}: ${error}`));
  await cierra();
  return fallas;
}

(async () => {
  const navegador = await abreNavegador();
  const fallas = (await Promise.all(PANTALLAS.map((pantalla) => recorre(navegador, pantalla).catch((error) => [`${pantalla}: ${error.message.split('\n')[0]}`])))).flat();
  await navegador.close();
  for (const falla of fallas) console.error(`✗ ${falla}`);
  console.log(`${fallas.length ? '✗' : '✓'} quien llega por primera vez, en ${PANTALLAS.join(' y ')}`);
  process.exitCode = fallas.length ? 1 : 0;
})();
