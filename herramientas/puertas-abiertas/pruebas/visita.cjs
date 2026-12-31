// Quien llega sin cuenta puede abrir todo Mitopía: ninguna página lo manda a «Entrar» ni truena, y solo piden cuenta las que son
// para hacer algo con otras personas.
//   node visita.cjs [--parte 1/3] [--dice <archivo>]      con --dice, anota lo que cada página dice de «cuenta» y «entrar», para leerlo
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador } = require('../../juegos3d/prueba/arnes.cjs');
const { abre, esperaLaPagina } = require('../../avisos-y-errores/pruebas/escenario.cjs');

const RAIZ = path.resolve(__dirname, '../../..');
const A_LA_VEZ = 3;
const PIDEN_CUENTA = ['plaza.html', 'records.html?hoja=torneo', 'ajustes.html?hoja=familia', 'ayuda.html?hoja=reglamento'];
const SOLO_PARA_JROV = 'mando.html';

const opciones = { parte: '1/1', dice: '' };
for (let i = 2; i < process.argv.length; i += 2) opciones[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];

/** Todas las direcciones: cada página, cada una de sus hojas y cada interior al que se entra desde un mapa. */
function direcciones() {
  const lee = (archivo) => fs.readFileSync(path.join(RAIZ, archivo), 'utf8');
  const paginas = JSON.parse(lee('herramientas/hojas/datos/paginas.json'));
  const archivos = fs.readdirSync(RAIZ).filter((archivo) => archivo.endsWith('.html') && archivo !== SOLO_PARA_JROV);
  const interiores = archivos.filter((archivo) => /^(ciudad-|isla\.)/.test(archivo))
    .flatMap((mapa) => [...lee(mapa).matchAll(/href="([^"]*[?&]en=[^"]*)"/g)].map(([, direccion]) => direccion.replaceAll('&amp;', '&')));
  return [...archivos.flatMap((archivo) => [archivo, ...((paginas[archivo] || {}).hojas || []).slice(1).map(([hoja]) => `${archivo}?hoja=${hoja}`)]),
    ...new Set(interiores)];
}

/** Corre en la página: qué le dice a quien no tiene cuenta. */
function loQueDice() {
  const main = document.querySelector('main');
  const frases = [...main.querySelectorAll('p,small,b,h2,h3,a.btn,button,li,label,span')]
    .filter((uno) => uno.offsetParent && ![...uno.children].some((hijo) => /cuenta|entra(?:r|s)?\b/i.test(hijo.textContent)))
    .map((uno) => uno.textContent.trim().replace(/\s+/g, ' '))
    .filter((frase) => /\bcuentas?\b|\bentra(?:r|s)?\b/i.test(frase));
  return { pide: !!main.querySelector('.tarjeta-estado.te-cuenta'), vacia: main.textContent.trim().length < 40, frases: [...new Set(frases)] };
}

(async () => {
  const [parte, partes] = opciones.parte.split('/').map(Number);
  const pendientes = direcciones().filter((_, lugar) => lugar % partes === parte - 1), cuantas = pendientes.length;
  const fallas = [], dicen = {};
  const navegador = await abreNavegador();
  const revisa = async (direccion) => {
    const { pagina, errores, cierra } = await abre(navegador, direccion, { pantalla: 'celular', visita: true });
    try {
      await esperaLaPagina(pagina, 500);
      if (pagina.url().includes('/entrar.html') && direccion !== 'entrar.html') fallas.push(`${direccion}: manda a «Entrar»`);
      const { pide, vacia, frases } = await pagina.evaluate(loQueDice);
      if (vacia) fallas.push(`${direccion}: no enseña nada`);
      if (pide && !PIDEN_CUENTA.some((una) => direccion.startsWith(una))) fallas.push(`${direccion}: pide una cuenta`);
      if (frases.length) dicen[direccion] = frases;
    } catch (error) {
      fallas.push(`${direccion}: ${error.message.split('\n')[0]}`);
    }
    fallas.push(...errores.map((error) => `${direccion}: ${error}`));
    await cierra();
  };
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (pendientes.length) await revisa(pendientes.shift()); }));
  await navegador.close();
  if (opciones.dice) fs.writeFileSync(opciones.dice, JSON.stringify(dicen, null, 1));
  for (const falla of fallas) console.error(`✗ ${falla}`);
  console.log(`${fallas.length ? '✗' : '✓'} de visita · ${cuantas} direcciones`);
  process.exitCode = fallas.length ? 1 : 0;
})();
