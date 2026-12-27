// Prueba de encuadre: cada juego se abre en la pantalla para la que se compuso (4:3) y en un celular de pie, y
// se revisa que nada importante quede fuera de cuadro:
//   · la mascota del jugador se ve entera al empezar (solo los dos juegos de memoria no la muestran),
//   · nada de lo que el juego pone sobre la pantalla (una barra de fuerza, un marcador) tapa el letrero de ayuda,
//   · un aviso de los que flotan al centro no pisa el marcador, ni cuando el marcador lleva dos renglones,
//   · todo lo que el jugador automático quiere tocar está dentro de la pantalla.
//
//   node encuadre.cjs [juego,juego…] [--compilado <carpeta>] [--segundos 5] [--capturas <carpeta>]
//
// Con --capturas guarda una imagen de cada juego en cada pantalla, para mirarlas.
const fs = require('fs');
const path = require('path');
const { JUEGOS, SIN_BOT, abreNavegador, abreJuego, juegaElBot } = require('./arnes.cjs');

const PANTALLAS = [
  { nombre: 'normal', ancho: 800, alto: 600 },
  { nombre: 'de pie', ancho: 390, alto: 844, celular: true },
];
const SIN_MASCOTA = ['memoplaza', 'memorama'];   // tableros vistos desde arriba: el jugador no tiene figura
const HOLGURA = 0.02;            // fracción de la pantalla que la mascota puede asomarse fuera (su orilla blanca)
const ASIENTO = 1500;            // milisegundos para que la cámara termine de llegar a su lugar
const ENTRE_JUGADAS = 90;

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/**
 * Corre dentro de la página: el rectángulo de pantalla que ocupa la ilustración de la mascota, en fracciones de la
 * pantalla (0 a 1). Da null si el juego no tiene mascota del jugador o no la está mostrando.
 */
const MASCOTA_EN_PANTALLA = () => {
  const J = window.__mj && window.__mj.J, mascota = J && J.protagonista;
  if (!mascota || !mascota.g.visible) return null;
  const m = J.m, esquina = mascota.g.position.clone(), medio = mascota.ancho / 2;
  const caja = { izquierda: Infinity, derecha: -Infinity, arriba: Infinity, abajo: -Infinity };
  mascota.pivote.updateWorldMatrix(true, false);
  for (const [x, y] of [[-medio, 0], [medio, 0], [-medio, mascota.alto], [medio, mascota.alto]]) {
    const punto = m.aPantalla(esquina.set(x, y, 0).applyMatrix4(mascota.pivote.matrixWorld));
    caja.izquierda = Math.min(caja.izquierda, punto.x / m.ancho);
    caja.derecha = Math.max(caja.derecha, punto.x / m.ancho);
    caja.arriba = Math.min(caja.arriba, punto.y / m.alto);
    caja.abajo = Math.max(caja.abajo, punto.y / m.alto);
  }
  return caja;
};

/**
 * Corre dentro de la página: lo que el juego tiene pintado encima del letrero de ayuda mientras el letrero se ve.
 * Devuelve cómo se llama cada cosa que lo tapa (ninguna, si el letrero está libre o ya se quitó).
 */
const TAPAN_LA_AYUDA = () => {
  const ayuda = document.querySelector('#h-ayuda.ver');
  if (!ayuda || !ayuda.textContent.trim()) return [];
  const suyo = ayuda.getBoundingClientRect();
  const seVe = (pieza) => pieza.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const pintada = (pieza) => {
    const estilo = getComputedStyle(pieza);
    return estilo.backgroundImage !== 'none' || estilo.backgroundColor !== 'rgba(0, 0, 0, 0)' || [...pieza.childNodes].some((nodo) => nodo.nodeType === Node.TEXT_NODE && nodo.textContent.trim());
  };
  const encima = (pieza) => {
    const caja = pieza.getBoundingClientRect();
    return caja.width > 0 && caja.height > 0 && caja.left < suyo.right && caja.right > suyo.left && caja.top < suyo.bottom && caja.bottom > suyo.top;
  };
  return [...document.querySelectorAll('#hud *')]
    .filter((pieza) => pieza !== ayuda && !ayuda.contains(pieza) && !pieza.contains(ayuda) && pintada(pieza) && seVe(pieza) && encima(pieza))
    .map((pieza) => (pieza.id ? '#' + pieza.id : pieza.tagName.toLowerCase() + (pieza.className ? '.' + pieza.className : '')));
};

/**
 * Corre dentro de la página: pone en el marcador un letrero largo (el que lo hace bajar a otro renglón), lanza un
 * aviso y lo sigue cuadro por cuadro mientras sube. Devuelve las fichas del marcador que el aviso llegó a pisar.
 */
const EL_AVISO_PISA = () => new Promise((resuelve) => {
  const hud = window.__mj.J.hud;
  hud.extra('Un letrero largo de prueba');
  hud.aviso('¡Aviso de prueba!');
  const aviso = document.querySelector('#h-aviso .flota:last-child'), pisadas = new Set();
  const sigue = () => {
    if (!aviso.isConnected) return resuelve([...pisadas]);
    const suyo = aviso.getBoundingClientRect();
    for (const ficha of document.querySelectorAll('.hud-sup .chip:not([hidden])')) {
      const caja = ficha.getBoundingClientRect();
      if (caja.left < suyo.right && caja.right > suyo.left && caja.top < suyo.bottom && caja.bottom > suyo.top) pisadas.add('#' + ficha.id);
    }
    return requestAnimationFrame(sigue);
  };
  sigue();
});

const dosDecimales = (caja) => Object.fromEntries(Object.entries(caja).map(([lado, valor]) => [lado, Math.round(valor * 100) / 100]));
const cabe = (caja) => caja.izquierda >= -HOLGURA && caja.arriba >= -HOLGURA && caja.derecha <= 1 + HOLGURA && caja.abajo <= 1 + HOLGURA;

/** Deja jugar al bot unos segundos y devuelve los toques que quiso dar fuera de la pantalla. */
async function toquesFuera(pagina, pantalla, segundos) {
  const fuera = [], limite = Date.now() + segundos * 1000;
  try {
    while (Date.now() < limite) {
      const jugada = await juegaElBot(pagina);
      if (jugada === SIN_BOT) break;
      if (jugada && jugada.x != null && jugada.y != null && (jugada.x < 0 || jugada.y < 0 || jugada.x > pantalla.ancho || jugada.y > pantalla.alto)) {
        fuera.push([Math.round(jugada.x), Math.round(jugada.y)]);
      }
      await pagina.waitForTimeout(ENTRE_JUGADAS);
    }
  } finally {
    await pagina.mouse.up();
  }
  return fuera;
}

async function prueba(navegador, juego, pantalla, { compilado, segundos, capturas }) {
  const fallas = [];
  let mascota = null;
  const { pagina, errores, cierra } = await abreJuego(navegador, { juego, compilado, ancho: pantalla.ancho, alto: pantalla.alto, celular: !!pantalla.celular });
  try {
    await pagina.waitForTimeout(ASIENTO);
    mascota = await pagina.evaluate(MASCOTA_EN_PANTALLA);
    if (!mascota && !SIN_MASCOTA.includes(juego)) fallas.push('no se encontró a la mascota del jugador');
    if (mascota && !cabe(mascota)) fallas.push('la mascota no se ve entera: ' + JSON.stringify(dosDecimales(mascota)));
    const tapan = await pagina.evaluate(TAPAN_LA_AYUDA);
    if (tapan.length) fallas.push('el letrero de ayuda queda tapado por ' + tapan.join(', '));
    if (capturas) await pagina.screenshot({ path: path.join(capturas, `${juego}-${pantalla.nombre.replace(/ /g, '-')}.jpg`), type: 'jpeg', quality: 82 });
    const fuera = await toquesFuera(pagina, pantalla, segundos);
    if (fuera.length) fallas.push(`el bot quiso tocar fuera de la pantalla ${fuera.length} veces, por ejemplo en ${JSON.stringify(fuera[0])}`);
    const pisadas = await pagina.evaluate(EL_AVISO_PISA);
    if (pisadas.length) fallas.push('un aviso pisa el marcador: ' + pisadas.join(', '));
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
  } catch (error) {
    fallas.push(String(error).slice(0, 300));
  } finally {
    await cierra();
  }
  return { juego, pantalla: pantalla.nombre, bien: !fallas.length, mascota: mascota ? dosDecimales(mascota) : 'sin mascota', fallas };
}

(async () => {
  const pedidos = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : JUEGOS;
  const opciones = { compilado: opcion('compilado', null), segundos: Number(opcion('segundos', 5)), capturas: opcion('capturas', null) };
  if (opciones.capturas) fs.mkdirSync(opciones.capturas, { recursive: true });
  const navegador = await abreNavegador();
  let mal = 0;
  for (const juego of pedidos) {
    for (const pantalla of PANTALLAS) {
      const resultado = await prueba(navegador, juego, pantalla, opciones);
      if (!resultado.bien) mal++;
      console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
    }
  }
  await navegador.close();
  const enteros = pedidos.length === 1 ? 'El juego se ve entero' : `Los ${pedidos.length} juegos se ven enteros`;
  console.log(mal ? `Encuadres con fallas: ${mal} de ${pedidos.length * PANTALLAS.length}` : `${enteros} en las ${PANTALLAS.length} pantallas`);
  process.exit(mal ? 1 : 0);
})();
