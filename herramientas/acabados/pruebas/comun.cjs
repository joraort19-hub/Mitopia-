// Lo que comparten las pruebas de navegador de los acabados: correr los casos de dos en dos, juntar lo que falle y las
// medidas que se repiten.
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador, enElDia } = require('../../juegos3d/prueba/arnes.cjs');
const { abre, cierraLasVentanas, esperaLaPagina, quitaLasTarjetas } = require('../../avisos-y-errores/pruebas/escenario.cjs');

const A_LA_VEZ = 2;
const MARTES = '2026-12-29T12:00:00';

const opciones = { parte: '1/1', capturas: '', solo: '' };
for (let i = 2; i < process.argv.length; i++) {
  const nombre = process.argv[i].replace(/^--/, '');
  if (!(nombre in opciones)) throw new Error(`No conozco la opción ${process.argv[i]}`);
  opciones[nombre] = process.argv[++i];
}

/**
 * Corre `prueba(pagina, caso)` en cada caso ({ nombre, ruta, pantalla, preferencias }), con la página ya quieta y sin nada
 * encima salvo que el caso diga `conVentanas`. Siempre es martes: ese día abre el Bazar. La prueba contesta lo que encontró
 * mal, como lista de frases; lo que truene en la consola también cuenta.
 */
async function corre(titulo, casos, prueba) {
  const [parte, partes] = opciones.parte.split('/').map(Number);
  const mios = casos.filter((caso) => !opciones.solo || caso.nombre.includes(opciones.solo)).filter((_, lugar) => lugar % partes === parte - 1);
  const pendientes = [...mios], fallas = [];
  if (opciones.capturas) fs.mkdirSync(opciones.capturas, { recursive: true });
  const navegador = await abreNavegador();

  const revisa = async (caso) => {
    const { pagina, errores, cierra } = await abre(navegador, caso.ruta, { pantalla: caso.pantalla, preferencias: caso.preferencias, antes: enElDia(MARTES) });
    let males;
    try {
      await esperaLaPagina(pagina, 900);
      if (!caso.conVentanas) {
        await cierraLasVentanas(pagina);
        await quitaLasTarjetas(pagina);
      }
      males = await prueba(pagina, caso);
    } catch (error) {
      males = [error.message.split('\n')[0]];
    }
    if (opciones.capturas) await pagina.screenshot({ path: path.join(opciones.capturas, `${caso.nombre} ${caso.pantalla}.png`.replace(/[^\w.]+/g, '-')) });
    fallas.push(...[...males, ...errores].map((mal) => `${caso.nombre} · ${caso.pantalla}: ${mal}`));
    await cierra();
  };
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (pendientes.length) await revisa(pendientes.shift()); }));
  await navegador.close();

  for (const falla of fallas) console.error(`✗ ${falla}`);
  console.log(`${fallas.length ? '✗' : '✓'} ${titulo} · ${mios.length} casos`);
  process.exitCode = fallas.length ? 1 : 0;
}

/** Espera a que acabe lo que se está moviendo (menos lo que da vueltas para siempre) y el paso de una página a otra: lo que se mide es lo que se queda. */
const esperaQuieta = (pagina) => pagina.waitForFunction(() => !document.documentElement.matches(':active-view-transition')
  && document.getAnimations().every((una) => una.playState !== 'running' || una.effect.getComputedTiming().endTime === Infinity));

/** Espera a que esté abierta y quieta la ventana de hasta arriba, que es la única que se ve: debajo puede haber otra, como una carta. */
async function esperaLaVentana(pagina) {
  await pagina.locator('.dlg').last().waitFor();
  await esperaQuieta(pagina);
}

/** Un caso por cada mezcla de lugar y modo. */
const mezcla = (lugares, modos) => lugares.flatMap((lugar) => modos.map((modo) => ({ ...lugar, ...modo, nombre: [lugar.nombre, modo.nombre].filter(Boolean).join(' ') })));

/** Corre en la página: lo que está mal en la ventana de hasta arriba, que debe caber, con su X legible y sin nada recortado. */
function loMalDeLaVentana() {
  const ventana = [...document.querySelectorAll('.dlg')].pop();
  if (!ventana) return ['no se abrió ninguna ventana'];
  const males = [], suya = ventana.getBoundingClientRect(), equis = ventana.querySelector('.dlg-cab button');
  if (suya.left < 0 || suya.right > innerWidth || suya.top < -4 || suya.bottom > innerHeight + 1) males.push('la ventana no cabe en la pantalla');
  for (const elemento of ventana.querySelectorAll('*')) {
    const caja = elemento.getBoundingClientRect();
    // El vidrio de la lupa aumenta el dibujo a propósito, y lo que va dentro de una pieza lo recorta ella.
    if (!caja.width || elemento.closest('.pieza,.lupa-vidrio,.lupa-mesa')) continue;
    if (caja.left < suya.left - 2 || caja.right > suya.right + 2) males.push(`se sale de lado: ${elemento.localName}.${elemento.className}`);
  }
  if (equis) {
    const caja = equis.getBoundingClientRect(), alCentro = document.elementFromPoint(caja.left + caja.width / 2, caja.top + caja.height / 2);
    if (Math.min(caja.width, caja.height) < 28 || Math.abs(caja.width - caja.height) > 1) males.push(`la X mide ${Math.round(caja.width)}×${Math.round(caja.height)}`);
    if (!equis.contains(alCentro)) males.push('algo tapa la X');
    if (getComputedStyle(equis, '::before').backgroundColor !== 'rgb(255, 255, 255)') males.push('la X no se lee sobre el listón');
  } else {
    males.push('la ventana no tiene X');
  }
  return males.slice(0, 6);
}

module.exports = { corre, esperaQuieta, esperaLaVentana, mezcla, loMalDeLaVentana };
