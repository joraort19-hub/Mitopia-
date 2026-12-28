/* El cielo de Mitopía: una constelación por especie. */
import { cuentaId } from '../cuenta/sesion.js';
import { especiesConocidas } from '../mitpet/especies.js';
import { busca, escapa } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';

export function constelacion(especie, encendida) {
  const azar = azarDe(`cielo${especie}`);
  const suma = 5 + Math.floor(azar() * 3);
  const lista = [];
  let cuenta;
  for (cuenta = 0; cuenta < suma; cuenta++) {
    lista.push([14 + azar() * 92, 12 + azar() * 66]);
  }
  lista.sort((una, otra) => una[0] - otra[0]);
  const html = encendida
    ? `<polyline points="${lista.map(uno => `${uno[0].toFixed(1)},${uno[1].toFixed(1)}`).join(' ')}" fill="none" stroke="#bcd0ff" stroke-width=".8" stroke-dasharray="2 1.5"/>`
    : '';
  return `<svg viewBox="0 0 120 90" aria-hidden="true">${html}${lista.map((uno, indice) => `<circle cx="${uno[0].toFixed(1)}" cy="${uno[1].toFixed(1)}" r="${encendida ? 1.6 + (indice % 3) * 0.5 : 1}" fill="${encendida ? '#fff6c9' : '#6f78b8'}"/>`).join('')}</svg>`;
}

export function pintaCielo() {
  const cieloDyn = busca('#cielo-dyn');
  if (cieloDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(cieloDyn, 'ver tu cielo');
      return;
    }
    const conocidas = especiesConocidas();
    const claves = Object.keys(DATOS.esp);
    const cuantos = claves.filter(clave => conocidas[clave]).length;
    cieloDyn.innerHTML = `<p class="centro">Conoces <b>${cuantos}</b> de ${claves.length} constelaciones. Se encienden al adoptar al Mitpet o al leer su ficha en la <a href="especies.html">Enciclopedia</a>.</p><div class="cielo-n">${claves.map(clave => `<a class="const${conocidas[clave] ? ' si' : ''}" href="especies.html#${clave}">${constelacion(clave, conocidas[clave])}<b>${conocidas[clave] ? escapa(DATOS.esp[clave][0]) : '· · ·'}</b></a>`).join('')}</div>`;
  }
}
