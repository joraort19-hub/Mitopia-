// Lo que comparten las pruebas de navegador de los sucesos sorpresa: las pantallas, la cuenta y el mazo que toca probar.
const assert = require('node:assert/strict');
const { abreNavegador, abrePagina, cuentaDePrueba } = require('../../juegos3d/prueba/arnes.cjs');

const PANTALLAS = {
  compu: { ancho: 1366, alto: 768, celular: false },
  celular: { ancho: 390, alto: 844, celular: true },
  chico: { ancho: 320, alto: 568, celular: true },
};
const A_LA_VEZ = 3;                            // cuántas pruebas corren al mismo tiempo
const SUCESO = '.ra-lista .suceso';

/** Cambia una espera del código para no aguardar los segundos de verdad. */
const conLaEspera = (cual, valor) => (codigo) => {
  const rapido = codigo.replace(new RegExp(`const ${cual} = .*;`), `const ${cual} = ${valor};`);
  assert.notEqual(rapido, codigo, `ya no está la espera ${cual}`);
  return rapido;
};
/** La misma prisa para volver a intentar, y la puerta del portal a la mano de la prueba, en `window.__puerta`. */
const conLaPuertaALaVista = (codigo) => conLaEspera('AL_RATO', 300)(codigo)
  .replace('export function empieza(puerta) {', (empieza) => `${empieza} window.__puerta = puerta;`);

/**
 * Abre una página donde los sucesos salen pronto. `mazo` es lo único que puede salir (sin él, el de siempre); `azar`,
 * el número que da Math.random (0.99 para que no toque una noticia del mundo, 0 para que sí); `gustos`, lo de Ajustes;
 * `llega`, a los cuántos milisegundos toca el primero; `pausa`, cuántos pasan entre uno y otro.
 */
function abre(navegador, ruta, pantalla, { mazo = null, azar = 0.99, conCuenta = false, gustos = {}, llega = 200, pausa = 0, ...mas } = {}) {
  const laEspera = (cual, valor) => (valor ? conLaEspera(cual, `[${valor}, ${valor + 1}]`) : (codigo) => codigo);
  return abrePagina(navegador, ruta, {
    ...PANTALLAS[pantalla], sucesos: true, estado: conCuenta ? cuentaDePrueba() : undefined,
    antes: [
      `Math.random = () => ${azar};`,
      `localStorage.setItem('mitopia_pref', JSON.stringify(${JSON.stringify(gustos)}));`,
    ],
    retoca: { 'sucesos/reparte.js': (codigo) => laEspera('AL_LLEGAR', llega)(laEspera('ENTRE_UNO_Y_OTRO', pausa)(codigo)), 'sucesos/sorpresa.js': conLaPuertaALaVista, ...(mazo && { 'sucesos/mazo.js': () => `export default ${JSON.stringify(mazo)};` }) },
    ...mas,
  });
}

/**
 * Quita las cartas y los premios que saludan al llegar con cuenta, hasta que salga el suceso: mientras haya otra cosa que
 * leer, él espera.
 */
const esperaElSuceso = (pagina) => pagina.waitForFunction((suceso) => {
  document.querySelectorAll('.dlg').forEach((carta) => carta.remove());
  document.querySelectorAll('.ra-lista > :not(.suceso)').forEach((premio) => window.MITOPIA_AVISOS.quita(premio));
  return document.querySelector(suceso);
}, SUCESO, { timeout: 20000, polling: 250 });

/** Corre `{ nombre: prueba }` en cada pantalla (o en las que diga `--modo compu,celular`) y dice qué falló. */
async function corre(pruebas, pantallas = Object.keys(PANTALLAS)) {
  const pedidas = process.argv.includes('--modo') ? process.argv[process.argv.indexOf('--modo') + 1].split(',') : pantallas;
  const navegador = await abreNavegador();
  const turnos = pedidas.flatMap((pantalla) => Object.entries(pruebas).map(([nombre, prueba]) => ({ pantalla, nombre, prueba })));
  let fallas = 0, bien = 0;
  async function unaFila() {
    for (let turno = turnos.shift(); turno; turno = turnos.shift()) {
      const { pantalla, nombre, prueba } = turno;
      try {
        await prueba(navegador, pantalla);
        bien++;
        console.log(`  bien   ${pantalla} · ${nombre}`);
      } catch (error) {
        fallas++;
        console.log(`  FALLA  ${pantalla} · ${nombre}\n${String(error.message).split('\n').slice(0, 12).join('\n')}`);
      }
    }
  }
  await Promise.all(Array.from({ length: A_LA_VEZ }, unaFila));
  await navegador.close();
  console.log(`${bien} bien, ${fallas} con falla`);
  process.exitCode = fallas ? 1 : 0;
}

module.exports = { PANTALLAS, SUCESO, abre, corre, esperaElSuceso };
