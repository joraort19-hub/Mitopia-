// Abre un juego, lo deja correr unos segundos, guarda una captura e imprime sus medidas de rendimiento.
//   node mira.cjs <juego> [--compilado <carpeta>] [--segundos 3] [--captura <archivo.png>] [--parametros "demo&rapido&mudo&gl"]
//                         [--ancho 800] [--alto 600]     por ejemplo 390 y 844 para verlo como en un celular de pie
const { abreNavegador, abreJuego } = require('./arnes.cjs');

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

(async () => {
  const juego = process.argv[2] || 'trineo';
  const navegador = await abreNavegador();
  const inicio = Date.now();
  const { pagina, errores } = await abreJuego(navegador, {
    juego, compilado: opcion('compilado', null), parametros: opcion('parametros', 'demo&rapido&mudo&gl'),
    ancho: Number(opcion('ancho', 800)), alto: Number(opcion('alto', 600)),
  });
  const carga = Date.now() - inicio;
  await pagina.waitForTimeout(1000 * Number(opcion('segundos', 3)));
  const medidas = await pagina.evaluate(() => ({ backend: window.__mj.backend, estado: window.__mj.estado, error: window.__mj.error || window.__mj.errorJs, ...window.__mj.medidas() }));
  const captura = opcion('captura', null);
  if (captura) await pagina.screenshot({ path: captura });
  console.log(JSON.stringify({ juego, cargaMs: carga, ...medidas, errores }));
  await navegador.close();
})();
