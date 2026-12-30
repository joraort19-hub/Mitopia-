// Genio Prestado llega hasta el juego: el Mitpet entra con el talento que le prestaron y la portada del juego lo dice.
//   node herramientas/pociones/pruebas/juego.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { abre, captura, corre } = require('../../tesoros/pruebas/escenario.cjs');
const { apartaLosAvisos, esperaElJuego } = require('../../juegos3d/prueba/arnes.cjs');

const JUEGO = 'trineo', SU_TALENTO = 'alas';       // el talento que le conviene a ese juego y que Grifito no tiene
const PARA_EL_JUEGO = encodeURIComponent('rapido&mudo&gl&dur=5');

corre('el talento prestado', async (navegador, pantalla) => {
  const { pagina, errores, cierra } = await abre(navegador, `juego.html?hoja=${JUEGO}&j3d=${PARA_EL_JUEGO}`, pantalla, {
    prepara: (laPartida, talento) => {
      const ahora = Date.now();
      laPartida.pets[laPartida.active || 0].pocion = {
        filtro: { p: 'genio', desde: ahora, hasta: ahora + 86400000, t: talento },
      };
      laPartida.clasico.pociones = { recetas: {}, hechas: {}, dosis: {}, bienvenida: 1 };
    },
    dato: SU_TALENTO,
  });
  await pagina.waitForSelector('.tal-entra');
  assert.match(await pagina.locator('.tal-entra').textContent(), /Alas/);
  await apartaLosAvisos(pagina);
  await captura(pagina, `juego-genio-${pantalla}`, { completa: false });
  await pagina.click('#jugar');
  const marco = await (await pagina.waitForSelector('#applet iframe')).contentFrame();
  await esperaElJuego(marco);
  const { id, conviene } = await marco.evaluate(() => { const { id: cual, conviene: va } = window.__mj.J.talento; return { id: cual, conviene: va }; });
  assert.deepEqual([id, conviene], [SU_TALENTO, true]);
  await cierra();
  return errores;
});
