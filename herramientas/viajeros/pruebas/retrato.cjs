/* El retrato de familia en un navegador de verdad: de uno a cinco Mitpets, con cada marco, guardado como imagen.
   Uso:  node retrato.cjs [compu|celular] */
const { abreNavegador, abrePagina, cuentaDePrueba, soloGuardaLaPrueba } = require('../../juegos3d/prueba/arnes.cjs');

const [modo = 'compu'] = process.argv.slice(2);
const celular = modo === 'celular';
const MARCOS = ['madera', 'noche', 'liston'];
const NOMBRES = ['Nube', 'Pico', 'Luna', 'Chispa', 'Iris'];
let [bien, mal] = [0, 0];
function comprueba(que, pasa, dato = '') {
  pasa ? bien++ : mal++;
  console.log(`${pasa ? '  ✓' : '  ✗'} ${que}${pasa ? '' : ` ${dato}`}`);
}

async function prueba(nav, cuantos) {
  const { pagina, errores, cierra } = await abrePagina(nav, 'ayuda.html', {
    ancho: celular ? 390 : 1100, alto: celular ? 780 : 900, celular, estado: cuentaDePrueba(),
  });
  await soloGuardaLaPrueba(pagina);
  await pagina.evaluate(([cuantos, nombres]) => {
    const cuenta = localStorage.getItem('mitopia_sesion');
    const partida = window.MITOPIA_CLASICA.lee(cuenta);
    const especies = Object.keys(window.MDAT.esp);
    partida.pets = nombres.slice(0, cuantos).map((name, n) => ({ ...partida.pets[0], name, species: especies[(n * 7 + cuantos) % especies.length], growth: [999, 100, 0, 999, 999][n] }));
    partida.active = 0;
    window.MITOPIA_CLASICA.escribe(cuenta, partida);
  }, [cuantos, NOMBRES]);
  await pagina.goto(new URL('criaturas.html#retrato-de-familia', pagina.url()).href);
  const listo = () => pagina.waitForFunction(() => { const s = document.querySelector('.rf'); return s && s.querySelector('canvas') && !s.classList.contains('revela'); });
  await listo();
  const dice = await pagina.getAttribute('.rf canvas', 'aria-label');
  comprueba(`${cuantos}: nombra a todos`, NOMBRES.slice(0, cuantos).every(nombre => dice.includes(nombre)), dice);
  for (const marco of cuantos === 5 ? MARCOS : [MARCOS[cuantos % 3]]) {
    await pagina.evaluate(marco => document.querySelector(`.rf input[value=${marco}]`).click(), marco);
    await listo();
    const espera = pagina.waitForEvent('download');
    await pagina.click('.rf-guarda');
    const bytes = require('fs').readFileSync(await (await espera).path());
    const medida = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)].join('×');
    comprueba(`${cuantos}, ${marco}: se guarda completo`, medida === '1600×1100' && bytes.length > 400000, `${medida}, ${bytes.length} bytes`);
  }
  const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  comprueba(`${cuantos}: la página no se desborda ni falla`, sobra <= 0 && !errores.length, `${sobra} px, ${errores}`);
  await cierra();
}

(async () => {
  const nav = await abreNavegador();
  await Promise.all([1, 2, 3].map(cuantos => prueba(nav, cuantos)));
  await Promise.all([4, 5].map(cuantos => prueba(nav, cuantos)));
  await nav.close();
  console.log(`${modo}: ${bien} bien, ${mal} mal`);
  process.exit(mal ? 1 : 0);
})();
