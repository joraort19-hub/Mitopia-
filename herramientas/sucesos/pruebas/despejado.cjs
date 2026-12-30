// Que encima de la ilustración de un mapa o de un lugar no haya nada: ni personajes, ni objetos, ni lo que flota en el
// rincón. Recorre las páginas del sitio y los lugares de cada tierra, con cuenta.
//   NODE_PATH=/opt/node-tools/node_modules node sucesos/pruebas/despejado.cjs [--modo compu|celular] [--parte i/n] [página…]
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador } = require('../../juegos3d/prueba/arnes.cjs');
const { abre, esperaLaPagina } = require('../../avisos-y-errores/pruebas/escenario.cjs');

const SITIO = path.resolve(__dirname, '..', '..', '..');
const A_LA_VEZ = 3;

/** Lo que sí va sobre una ilustración, con su porqué. */
const PERMITIDO = [
  ['canvas.mapa-vivo', 'es el mismo mapa, con profundidad'],
  ['.luz', 'la luz de la zona del mapa que se está tocando'],
  ['.av-sendero *', 'las paradas de una Aventura son el camino para entrar a cada juego'],
  ['.farolito,.liston240', 'los farolitos y los listones cuelgan de la rama que JROV dibujó para ellos'],
  ['.mirador *', 'la vista del Mirador se arma por capas: el mar, las tierras que ya conoces y el barandal'],
  ['.r22 *', 'la rueda gira detrás de su marco'],
  ['.puesto282 *', 'el dibujo es el puesto; el mapa desenfocado es su fondo'],
  ['.pinata-zona *', 'la piñata es a lo que se le pega'],
  ['.co-tablero *', 'JROV dejó en blanco los huecos del tablero de la Copa para el reloj y los botones; no es un lugar'],
];

const opciones = { modo: 'compu', parte: '0/1' }, pedidas = [];
for (let i = 2; i < process.argv.length; i++) {
  const nombre = process.argv[i].replace(/^--/, '');
  if (process.argv[i].startsWith('--')) opciones[nombre] = process.argv[++i];
  else pedidas.push(process.argv[i]);
}

/** Todas las páginas donde se pasea y los lugares que se abren con «?en=». */
function direcciones() {
  if (pedidas.length) return pedidas;
  const lugares = JSON.parse(/LUGARES = (\{.*?\});\s/.exec(fs.readFileSync(path.join(SITIO, 'lugares.js'), 'utf8'))[1]);
  const [parte, partes] = opciones.parte.split('/').map(Number);
  const paginas = fs.readdirSync(SITIO).filter((archivo) => archivo.endsWith('.html') && !/^(sin-conexion|mando|heraldo|juego-|terminos|privacidad|404)/.test(archivo));
  return [...paginas, ...Object.keys(lugares).filter((clave) => lugares[clave][0]).map((clave) => `${lugares[clave][0].split('?')[0]}?en=${clave}`)]
    .filter((_, cual) => cual % partes === parte);
}

/** Las cartas y los avisos con los que saluda la página: con una carta abierta, el rincón entero se esconde. */
async function quitaLoQueSaluda(pagina) {
  const LA_SIGUIENTE = 760;
  for (let habia = true; habia; await pagina.waitForTimeout(habia ? LA_SIGUIENTE : 0)) {
    habia = await pagina.evaluate(() => {
      const cartas = document.querySelectorAll('.dlg');
      cartas.forEach((carta) => carta.remove());
      return cartas.length > 0;
    });
  }
  await pagina.addStyleTag({ content: '.ra-lista,.ra-globo{display:none!important}' });
}

/** Las ilustraciones grandes de la página y lo que tiene cada una encima. Corre en la página. */
function loQueEstorba(permitido) {
  const GRANDE = [300, 160], SE_NOTA = 6;
  const seVe = (cosa) => cosa.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const pinta = (cosa) => cosa.matches('img,svg,canvas,video,.ico') || getComputedStyle(cosa).backgroundImage !== 'none' || [...cosa.childNodes].some((hijo) => hijo.nodeType === 3 && hijo.nodeValue.trim());
  const males = new Set();
  const ilustraciones = [...document.querySelectorAll('main img')].filter((imagen) => {
    const { width, height } = imagen.getBoundingClientRect();
    return width > GRANDE[0] && height > GRANDE[1] && !imagen.src.endsWith('.svg') && seVe(imagen);
  });
  for (const imagen of ilustraciones) {
    const suya = imagen.getBoundingClientRect(), marco = imagen.closest('picture') || imagen;
    for (const cosa of document.querySelectorAll('main *, #rincon-avisos .ra-base *')) {
      if (marco.contains(cosa) || cosa.contains(imagen) || cosa.closest('map') || cosa.matches(permitido) || !seVe(cosa) || !pinta(cosa)) continue;
      const orilla = cosa.getBoundingClientRect();
      const ancho = Math.min(orilla.right, suya.right) - Math.max(orilla.left, suya.left), alto = Math.min(orilla.bottom, suya.bottom) - Math.max(orilla.top, suya.top);
      if (ancho < SE_NOTA || alto < SE_NOTA) continue;
      males.add(`${imagen.src.split('/').pop()} tiene encima ${cosa.tagName.toLowerCase()}${cosa.id && `#${cosa.id}`}.${[...cosa.classList].join('.')} «${(cosa.getAttribute('alt') || cosa.textContent || '').trim().slice(0, 30)}»`);
    }
  }
  return { cuantas: ilustraciones.length, males: [...males] };
}

/** El rincón se acomoda cuando la página deja de moverse y tarda en desvanecerse (con la máquina cargada, más): lo que sale
    mal se vuelve a mirar hasta que se quita o se acaban las vueltas. */
async function mide(pagina, permitido) {
  const SE_ACOMODA = 700, VUELTAS = 5;
  let visto = await pagina.evaluate(loQueEstorba, permitido);
  for (let vuelta = 0; visto.males.length && vuelta < VUELTAS; vuelta++) {
    await pagina.waitForTimeout(SE_ACOMODA);
    visto = await pagina.evaluate(loQueEstorba, permitido);
  }
  return visto;
}

/** Desliza hasta que la esquina del rincón cae sobre cada ilustración, que es donde lo que flota podría taparla. */
async function conElRinconEncima(pagina, permitido) {
  const alturas = await pagina.evaluate(() => [...document.querySelectorAll('main img')].map((imagen) => imagen.getBoundingClientRect())
    .filter(({ width, height }) => width > 300 && height > 160).slice(0, 3).map(({ top, height }) => Math.max(0, scrollY + top + height * 0.6 - innerHeight)));
  const males = [];
  for (const alto of alturas) {
    await pagina.evaluate((donde) => scrollTo({ top: donde, behavior: 'instant' }), alto);
    await pagina.waitForTimeout(480);
    males.push(...(await mide(pagina, permitido)).males);
  }
  return males;
}

(async () => {
  const navegador = await abreNavegador(), fila = direcciones(), permitido = PERMITIDO.map(([cual]) => cual).join(',');
  let ilustraciones = 0, fallas = 0;
  const cuantas = fila.length;
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    for (let ruta = fila.shift(); ruta; ruta = fila.shift()) {
      const { pagina, cierra } = await abre(navegador, ruta, { pantalla: opciones.modo === 'compu' ? 'laptop' : 'celular', nube: { gente: ['Lía', 'Teo'] }, preferencias: { noche: 'no' } });
      try {
        await esperaLaPagina(pagina, 500);
        await quitaLoQueSaluda(pagina);
        const { cuantas: suyas, males } = await mide(pagina, permitido);
        ilustraciones += suyas;
        const todos = [...new Set([...males, ...await conElRinconEncima(pagina, permitido)])];
        if (todos.length) { fallas++; console.log(`  FALLA  ${ruta}\n         ${todos.slice(0, 6).join('\n         ')}${todos.length > 6 ? `\n         y ${todos.length - 6} más` : ''}`); }
      } catch (error) {
        fallas++;
        console.log(`  FALLA  ${ruta}: ${error.message.split('\n')[0]}`);
      }
      await cierra();
    }
  }));
  await navegador.close();
  console.log(`${opciones.modo}: ${cuantas} páginas, ${ilustraciones} ilustraciones, ${fallas} páginas con algo encima`);
  process.exitCode = fallas ? 1 : 0;
})();
