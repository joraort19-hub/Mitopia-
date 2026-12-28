/* «Conteos sin nombre»: el interruptor y lo que este dispositivo ya sumó hoy, para que cualquiera lo vea y lo pueda
   apagar. Sale en el Aviso de privacidad, que se lee sin cuenta, y en Ajustes. Quien cuenta es conteos.js, que lee la
   preferencia «conteos» cada vez. */
import { almacen } from '../nucleo/almacen.js';
import { busca, escapa } from '../nucleo/dom.js';
import { DATOS } from '../nucleo/pagina.js';
import { preferencias } from './preferencias.js';
import TITULOS from '../tablas/titulos-de-las-paginas.js';

const NOTA = 'mitopia_conteos'; /* lo que conteos.js recuerda en este dispositivo */
const NOTA_VACIA = { llegada: '', pasos: [], jugados: [] };

/* Lo que se cuenta, como se le dice a quien juega. `nombre` recibe lo que va después de los dos puntos de la clave. */
const RENGLONES = [
  { clave: 'pagina', dice: 'Páginas que se abrieron', nombre: pagina => TITULOS[pagina] },
  { clave: 'lugar', dice: 'Tierras que se visitaron', nombre: tierra => DATOS.tierras[tierra] },
  { clave: 'tienda', dice: 'Tiendas que se visitaron', nombre: tienda => (DATOS.tiendas[tienda] || [])[0] },
  { clave: 'juego', dice: 'Juegos que se empezaron', nombre: nombreDelJuego },
  { clave: 'termina', dice: 'Juegos que se terminaron', nombre: nombreDelJuego },
  { clave: 'repite', dice: 'Juegos que se repitieron', nombre: nombreDelJuego },
];

function nombreDelJuego(juego) {
  const tierra = juego.replace(/^aventura-/, '');
  if (tierra !== juego) return `Aventura de ${DATOS.tierras[tierra]}`;
  return juego === 'duelo' ? 'Duelo de tesoros' : (DATOS.juegos[juego] || [])[0];
}

/* Quien lo pidió en su navegador (No rastrear, Global Privacy Control) no se cuenta: no hay nada que apagar. */
function loPideElNavegador() {
  return !!navigator.globalPrivacyControl || navigator.doNotTrack === '1';
}

/* Las páginas de una misma tienda se llaman igual: se dicen una vez. */
function sinRepetir(nombres) {
  return [...new Set(nombres)];
}

/* Lo contado, en renglones: [{ dice, cuales: [nombres] }]. */
export function loContado(claves) {
  return RENGLONES.map(({ clave, dice, nombre }) => ({
    dice,
    cuales: sinRepetir(
      claves
        .filter(una => una.indexOf(`${clave}:`) === 0)
        .map(una => nombre(una.slice(clave.length + 1)) || una.slice(clave.length + 1)),
    ),
  })).filter(renglon => renglon.cuales.length);
}

function loDeHoy() {
  const renglones = loContado((almacen.get(NOTA, null) || {}).vistas || []);
  if (!renglones.length) return '<p class="nota">Todavía nada.</p>';
  return `<ul>${renglones.map(({ dice, cuales }) => `<li><b>${dice}:</b> ${escapa(cuales.join(', '))}</li>`).join('')}</ul>`;
}

function prende(si) {
  almacen.set('mitopia_pref', { ...preferencias(), conteos: si });
  if (!si) almacen.set(NOTA, NOTA_VACIA);
}

function pinta(lugar) {
  if (loPideElNavegador()) {
    lugar.innerHTML =
      '<p class="verde">Tu navegador pide que no te rastreen. Mitopía lo respeta: en este dispositivo no se cuenta nada.</p>';
    return;
  }
  lugar.innerHTML = `<p><label><input type="checkbox" name="conteos"${preferencias().conteos === false ? '' : ' checked'}> Sumar lo que se usa en este dispositivo a los conteos sin nombre</label></p><p class="nota" role="status"></p><details><summary>Lo que se ha sumado hoy desde aquí</summary><div>${loDeHoy()}</div></details>`;
  const casilla = busca('input', lugar);
  casilla.addEventListener('change', () => {
    prende(casilla.checked);
    busca('[role=status]', lugar).textContent = casilla.checked
      ? 'Listo: a partir de ahora se vuelve a sumar.'
      : 'Listo: este dispositivo ya no suma nada y olvidó lo que tenía anotado.';
    busca('details > div', lugar).innerHTML = loDeHoy();
  });
}

export function ponTusConteos() {
  const ajustes = busca('#ajustes-dyn');
  if (ajustes) {
    ajustes.insertAdjacentHTML(
      'beforeend',
      '<fieldset><legend>Conteos sin nombre</legend><p>Nos ayudan a saber qué se juega y dónde se atora la gente. No dicen quién eres: está explicado en el <a href="privacidad.html#cuentas-sin-nombre">Aviso de privacidad</a>.</p><div id="tus-conteos"></div></fieldset>',
    );
  }
  const lugar = busca('#tus-conteos');
  if (lugar) pinta(lugar);
}
