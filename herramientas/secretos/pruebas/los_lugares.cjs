// Los lugares, uno por uno: su página invita a explorar la misma ilustración que se abre, y tocar el secreto donde la
// historia dice lo encuentra. Son 87 con página propia; los otros dos son postales del mapa del Centro. Se puede
// repartir en partes para correrlas al mismo tiempo.
//   node herramientas/secretos/pruebas/los_lugares.cjs [--parte 1/4] [--pantalla computadora|celular] [--tierra isla]
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { HISTORIAS, abre, hoja, misSecretos, toca } = require('./escenario.cjs');

const argumento = (nombre, siNo) => { const lugar = process.argv.indexOf(nombre); return lugar > 0 ? process.argv[lugar + 1] : siNo; };
const [parte, partes] = argumento('--parte', '1/1').split('/').map(Number);
const PANTALLA = argumento('--pantalla', 'celular'), TIERRA = argumento('--tierra', '');
const laEscena = (direccion) => /interiores\/(.+)-\d+\.\w+$/.exec(direccion)[1];

(async () => {
  const navegador = await chromium.launch();
  const { pagina, errores, cierra } = await abre(navegador, 'cuaderno.html?hoja=secretos', PANTALLA);
  await pagina.emulateMedia({ reducedMotion: 'reduce' });
  await pagina.waitForSelector('a.sc-casilla');
  const { LUGARES } = await pagina.evaluate(() => import('./secretos/tablas.js').then((tablas) => ({ LUGARES: tablas.LUGARES })));
  // Las postales (isla.html?accion=…) solo abren si se llega desde un enlace del sitio: la del Río la recorre
  // album.cjs, y la de la Orilla sale por el mismo camino.
  const conPagina = Object.keys(LUGARES).filter((clave) => !LUGARES[clave].pagina.includes('accion=') && (!TIERRA || LUGARES[clave].tierra === TIERRA));
  const fallas = [], suyos = conPagina.filter((_, cual) => cual % partes === parte - 1);
  for (const clave of suyos) {
    try {
      await pagina.goto(new URL(LUGARES[clave].pagina, pagina.url()).href);
      const invitacion = pagina.locator('.sc-invita');
      await invitacion.waitFor({ timeout: 8000 });
      const enLaPagina = await pagina.locator('.sc-con-secreto img').getAttribute('src');
      // El clic va directo al botón: así no importa la carta o el aviso que ese día tape la página, ni hay que esperarlos.
      await invitacion.evaluate((boton) => boton.click());
      await pagina.waitForSelector('.sc-mirador[open] .sc-pide');
      assert.equal(laEscena(await pagina.locator('.sc-escena img').getAttribute('src')), laEscena(enLaPagina), 'el mirador abre otra ilustración');
      await toca(pagina, HISTORIAS[clave].secreto);
      await pagina.waitForSelector('.sc-regalos', { timeout: 4000 });
      assert.ok((await hoja(pagina)).includes(HISTORIAS[clave].secreto.relato), 'no cuenta su relato');
      assert.ok((await misSecretos(pagina)).hallados[clave], 'no quedó guardado');
    } catch (error) {
      fallas.push(`${clave}: ${String(error.message).split('\n')[0]}`);
    }
  }
  await cierra();
  await navegador.close();
  const mal = [...fallas, ...errores];
  console.log(mal.length ? `✗ parte ${parte}/${partes} · ${PANTALLA}\n${mal.join('\n')}` : `✓ lugares · ${PANTALLA} · parte ${parte}/${partes}: ${suyos.length} lugares`);
  process.exitCode = mal.length ? 1 : 0;
})();
