// Prueba del Gran Tablero: juega partidas completas solo (dados automáticos y animaciones rápidas) y revisa que
// la partida llegue a la meta sin errores, que el cofre dé uno de sus cinco premios y que las cuentas cuadren.
//
//   node tablero.cjs [partidas] [--compilado <carpeta>]
const { abreNavegador, abrePagina } = require('./arnes.cjs');

const PREMIOS_DEL_COFRE = [10000, 20000, 50000, 80000, 100000];
const BOLSA_MAXIMA = 30000;
const ESPERA_DE_UNA_PARTIDA = 420000;

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

async function unaPartida(navegador, compilado) {
  const { pagina, errores, cierra } = await abrePagina(navegador, 'juegos3d/juego.html?j=tablero&demo&rapido&auto&mudo&gl&esp=pelusi', { compilado, ancho: 960, alto: 600 });
  const fallas = [];
  try {
    await pagina.waitForFunction(() => window.__mj && (window.__mj.fin || window.__mj.error || window.__mj.errorJs), null, { timeout: ESPERA_DE_UNA_PARTIDA });
    const final = await pagina.evaluate(() => ({ fin: window.__mj.fin, tablero: window.__mj.tablero, turnos: window.__mj.turnos, error: window.__mj.error || window.__mj.errorJs }));
    const cofre = final.tablero || {};
    if (final.error) fallas.push('el juego falló: ' + final.error);
    if (!PREMIOS_DEL_COFRE.includes(cofre.premio)) fallas.push('premio del cofre fuera de la lista: ' + cofre.premio);
    if (!(cofre.bolsa >= 0 && cofre.bolsa <= BOLSA_MAXIMA)) fallas.push('bolsa fuera de rango: ' + cofre.bolsa);
    if (final.fin && final.fin.mitopuntos !== cofre.premio + cofre.bolsa) fallas.push(`los Mitopuntos (${final.fin.mitopuntos}) no son premio + bolsa`);
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    return { bien: !fallas.length, turnos: final.turnos, premio: cofre.premio, bolsa: cofre.bolsa, fallas };
  } catch (error) {
    return { bien: false, fallas: [String(error).slice(0, 300), ...errores.slice(0, 3)] };
  } finally {
    await cierra();
  }
}

(async () => {
  const partidas = Number(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 1);
  const navegador = await abreNavegador();
  let mal = 0;
  for (let i = 0; i < partidas; i++) {
    const resultado = await unaPartida(navegador, opcion('compilado', null));
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
  }
  await navegador.close();
  process.exit(mal ? 1 : 0);
})();
