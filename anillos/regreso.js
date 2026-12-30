// Mitopía · Los Anillos del Gran Árbol: lo que cambia en la Copa cuando se resuelve el último capítulo.
//
// El undécimo asiento (copa.html?hoja=estadio) y el hueco del Muro (copa.html?hoja=campeones) son de la Copa del Gran Árbol, que los pinta sin
// explicarlos. Para quien ya resolvió el misterio, el asiento tiene dueño y el hueco, su placa.
import { CAPITULOS } from './misterios/indice.js';
import { HOJA_DORADA, cadaQuePinten } from './piezas.js';
import { guardadoDe } from './reglas.js';

function sienta(asiento) {
  asiento.querySelector('.co-hueco').innerHTML = HOJA_DORADA;
  asiento.querySelector('.co-placa').textContent = 'Vaivén vuelve cuando la hoja caiga al revés';
  asiento.querySelector('small').textContent = 'Ya volvió. Salió tantito; dejó un zapato debajo, para que nadie cierre.';
}

function cuelgaLaPlaca(hueco) {
  hueco.className = 'co-la-placa';
  hueco.innerHTML = `<small>Antes del N.º 1</small><span class="an-de-la-placa">${HOJA_DORADA}</span><b>Don Sabio y Vaivén</b><small>El primer duelo<br>Empate</small>`;
}

export function ponElRegreso(portal) {
  if (!guardadoDe(portal.partida()).resueltos[CAPITULOS[CAPITULOS.length - 1].id]) return;
  cadaQuePinten('#undecimo-asiento', sienta);
  cadaQuePinten('#hueco-del-muro', cuelgaLaPlaca);
}
