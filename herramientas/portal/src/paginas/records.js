/* Los récords, el Salón de la Fama y la calculadora. */
import { cuentas } from '../cuenta/cuentas.js';
import { cuentaId } from '../cuenta/sesion.js';
import { diceElInteres, interesDe } from '../economia/libro.js';
import { vacio } from '../mitpet/fichas.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { talentos } from '../mitpet/talentos.js';
import { copaDelLugar } from '../mundo/copas.js';
import { almacen } from '../nucleo/almacen.js';
import { busca, escapa } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { llaveDePartida, partida } from '../partida/partida.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

export function pintaRecords() {
  const recordsDyn = busca('#records-dyn');
  if (recordsDyn) {
    const lasCuentas = cuentas();
    const lista = [];
    for (const juego in DATOS.juegos) {
      let datos = null;
      for (const clave in lasCuentas) {
        const suPartida = almacen.get(llaveDePartida(clave), null);
        const marcas = suPartida && suPartida.clasico && talentos().marcasDelSalon(suPartida.clasico)[juego];
        if (marcas && (!datos || marcas.p > datos.p)) {
          datos = {
            p: marcas.p,
            t: marcas.t,
            n: lasCuentas[clave].nick,
            c: clave,
          };
        }
      }
      lista.push([juego, datos]);
    }
    lista.sort((una, otra) => (otra[1] ? otra[1].p : -1) - (una[1] ? una[1].p : -1));
    recordsDyn.innerHTML = `<table class="tabla"><tr><th>Juego</th><th>En primer lugar</th><th>Puntos</th><th>Fecha</th></tr>${lista.map((uno, indice) => `<tr><td>${indice < 3 && uno[1] ? `${['🥇', '🥈', '🥉'][indice]} ` : ''}<a href="juego-${uno[0]}.html"><img class="mini-portada" src="img/juegos/${uno[0]}.webp" srcset="img/juegos/${uno[0]}-2x.webp 2x" width="64" height="36" alt="" loading="lazy">${escapa(DATOS.juegos[uno[0]][0])}</a></td><td>${uno[1] ? `${nombreQueSeToca(uno[1].n, uno[1].c)}` : '<span class="nota">¡nadie todavía!</span>'}</td><td class="n">${uno[1] ? miles(uno[1].p) : '—'}</td><td>${uno[1] ? MITOPIA_VOZ.diaCorto(uno[1].t) : ''}</td></tr>`).join('')}</table>`;
  }
}

export function pintaCalculadora() {
  const calcN = busca('#calc-n');
  const calcT = busca('#calc-t');
  if (calcN) {
    function calcula() {
      busca('#interes-hoy').textContent = diceElInteres();
      const tope = Math.max(0, Math.floor(+calcN.value || 0));
      let html = '<tr><th>Días</th><th>Interés del día</th><th>Bóveda al final</th></tr>';
      [1, 7, 30, 90, 365].forEach(cada => {
        let boveda = tope;
        let numero = 0;
        for (let cuenta = 0; cuenta < cada; cuenta++) {
          numero = boveda >= 10000 ? interesDe(boveda) : 0;
          boveda += numero;
        }
        html += `<tr><td>${cada}</td><td class="n">${miles(numero)}</td><td class="n">${miles(boveda)}</td></tr>`;
      });
      calcT.innerHTML = html;
    }
    calcN.addEventListener('input', calcula);
    addEventListener('mitopia-mundo', calcula);
    calcula();
  }
}

export function pintaElSalon() {
  const recordsDyn = busca('#records-dyn');
  if (recordsDyn) {
    const lasCuentas = cuentas();
    const tabla = {};
    for (const juego in DATOS.juegos) {
      let mejor = null;
      let clave = null;
      for (const cuenta in lasCuentas) {
        const suPartida = almacen.get(llaveDePartida(cuenta), null);
        const marcas = suPartida && suPartida.clasico && talentos().marcasDelSalon(suPartida.clasico)[juego];
        if (marcas && (!mejor || marcas.p > mejor)) {
          mejor = marcas.p;
          clave = cuenta;
        }
      }
      if (clave) {
        tabla[clave] = (tabla[clave] | 0) + 1;
      }
    }
    const claves = Object.keys(tabla)
      .sort((una, otra) => tabla[otra] - tabla[una])
      .slice(0, 3);
    recordsDyn.insertAdjacentHTML(
      'afterbegin',
      claves.length
        ? `<div class="podio">${[1, 0, 2]
            .filter(clave => claves[clave])
            .map(
              clave =>
                `<div class="p${clave + 1}">${copaDelLugar(clave + 1, 88)}${nombreQueSeToca(lasCuentas[claves[clave]].nick, claves[clave])}<small>${tabla[claves[clave]]} récord${tabla[claves[clave]] > 1 ? 's' : ''}</small><i>${clave + 1}</i></div>`,
            )
            .join('')}</div>`
        : vacio('mono', 4, 'El podio está vacío. ¡Juega y sube al primer lugar!'),
    );
    recordsDyn.insertAdjacentHTML('afterbegin', talentos().pestanasDelSalon());
  }
}

export function pintaLosRetratosDelSalon() {
  const recordsDyn = busca('#records-dyn');
  if (!!recordsDyn && !!cuentaId && !!partida.pets.length) {
    recordsDyn.insertAdjacentHTML(
      'beforeend',
      `<div class="caja"><h2>Retratos del salón</h2><div class="in galeria-fama">${partida.pets.map((mitpet, indice) => `<figure class="marco-fama">${imagenDe(indice, 96, `Retrato de ${mitpet.name}`, ' data-expr="happy"')}<figcaption>${escapa(mitpet.name)}</figcaption></figure>`).join('')}</div></div>`,
    );
    pintaLosRetratos();
  }
}
