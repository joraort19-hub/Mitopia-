/* El cielo de Mitopía: una constelación por especie y siete figuras que no son de ninguna. */
import { cuentaId } from '../cuenta/sesion.js';
import { especiesConocidas } from '../mitpet/especies.js';
import { busca, escapa } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';

/* Las que no son de ninguna especie. Van apareciendo: una por cada cuatro constelaciones encendidas. */
const SUELTAS = [
  ['del-conejo', 'El Conejo'],
  ['del-osito', 'El Osito'],
  ['del-zorro', 'El Zorro'],
  ['de-la-chispa', 'La Chispa'],
  ['del-gato-redondo', 'El Gato Redondo'],
  ['de-la-ballena', 'La Ballena'],
  ['del-gato-con-cuernos', 'El Gato con Cuernos'],
];
const ENCENDIDAS_POR_SUELTA = 4;

const dibujo = (clave, nombre) =>
  `<img src="img/constelaciones/${clave}.webp" width="480" height="480" alt="${escapa(nombre)}, dibujada con estrellas" loading="lazy">`;

/* Sin encender se ven solo sus estrellas, regadas: la figura es la sorpresa. */
function estrellasSinUnir(especie) {
  const azar = azarDe(`cielo${especie}`);
  const estrellas = Array.from({ length: 5 + Math.floor(azar() * 3) }, () => [14 + azar() * 92, 12 + azar() * 66]);
  return `<svg viewBox="0 0 120 90" aria-hidden="true">${estrellas.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#9aa3e6"/>`).join('')}</svg>`;
}

export const constelacion = (especie, encendida) =>
  encendida ? dibujo(especie, DATOS.esp[especie][0]) : estrellasSinUnir(especie);

const conEnlace = (especie, encendida) =>
  `<a class="const" href="especies.html#${especie}"${encendida ? '' : ' aria-label="Constelación sin descubrir"'}>${constelacion(especie, encendida)}${encendida ? `<b>${escapa(DATOS.esp[especie][0])}</b>` : ''}</a>`;

function lasSueltas(encendidas) {
  const vistas = SUELTAS.slice(0, Math.floor(encendidas / ENCENDIDAS_POR_SUELTA));
  const faltan = ENCENDIDAS_POR_SUELTA - (encendidas % ENCENDIDAS_POR_SUELTA);
  const sigue =
    vistas.length < SUELTAS.length
      ? `<p class="const-nota">La siguiente aparece cuando enciendas ${faltan === 1 ? 'una constelación más' : `${faltan} constelaciones más`}.</p>`
      : '';
  return `<h2>Figuras de nadie</h2><p class="const-nota">No son de ninguna especie que se conozca. Hay ${SUELTAS.length} y ya viste ${vistas.length}.</p>${vistas.length ? `<div class="const-si">${vistas.map(([clave, nombre]) => `<figure class="const">${dibujo(clave, nombre)}<b>${nombre}</b></figure>`).join('')}</div>` : ''}${sigue}`;
}

export function pintaCielo() {
  const cieloDyn = busca('#cielo-dyn');
  if (!cieloDyn) {
    return;
  }
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(cieloDyn, 'ver tu cielo');
    return;
  }
  const conocidas = especiesConocidas();
  const claves = Object.keys(DATOS.esp);
  const encendidas = claves.filter(clave => conocidas[clave]);
  const apagadas = claves.filter(clave => !conocidas[clave]);
  cieloDyn.innerHTML = `<p class="centro">Conoces <b>${encendidas.length}</b> de ${claves.length} constelaciones. Se encienden al adoptar al Mitpet o al leer su ficha en la <a href="especies.html">Enciclopedia</a>.</p><div class="cielo-n">${encendidas.length ? `<div class="const-si">${encendidas.map(especie => conEnlace(especie, true)).join('')}</div>` : ''}${apagadas.length ? `<h2>Por encender</h2><div class="const-no">${apagadas.map(especie => conEnlace(especie, false)).join('')}</div>` : ''}${lasSueltas(encendidas.length)}</div>`;
}
