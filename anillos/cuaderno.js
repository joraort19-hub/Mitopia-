// Mitopía · Los Anillos del Gran Árbol: «Tu cuaderno»: lo que se lleva averiguado y los cabos que siguen sueltos.
import { LEYENDAS } from './leyendas.js';
import { CAPITULOS } from './misterios/indice.js';
import { dice, enRamas, ic } from './piezas.js';
import { LAS_LETRAS, letrasConocidas } from './reglas.js';
import { PAQUETES } from './rumores/indice.js';

export async function pinta(comun, panel) {
  const { portal, mio, alfabeto } = comun, { escapa } = portal, conocidas = letrasConocidas(mio, LEYENDAS);
  const resueltos = (await Promise.all(CAPITULOS.filter(({ id }) => mio.resueltos[id]).map(async ({ id }) => (await import(`./misterios/${id}.js`)).default)));
  const leidas = LEYENDAS.filter(({ id }) => mio.leidas[id]), rumores = Object.values(PAQUETES).flat();
  const escritos = [...resueltos, ...leidas].filter(({ id, inscripcion }) => inscripcion && mio.escritos[id]);
  const cuentas = [
    ['Capítulos del gran misterio', resueltos.length, CAPITULOS.length, 'misterios'],
    ['Leyendas de los Oyentes', leidas.length, LEYENDAS.length, 'leyendas'],
    ['Letras de ramas', conocidas.size, LAS_LETRAS, 'leyendas'],
    ['Rumores aclarados', rumores.filter((id) => mio.rumores[id]).length, rumores.length, 'rumores'],
  ];
  const cabos = [...resueltos, ...leidas].reverse().map(({ titulo, cabo }) => `<li><p>${escapa(cabo)}</p><small>${escapa(titulo)}</small></li>`);
  panel.innerHTML = `
    ${cabos.length ? '' : dice('rulito', '<p>Te guardé un cuaderno. Está en blanco, que es como están los cuadernos antes de ponerse buenos. Empieza por la hoja que sube.</p><p class="an-botones"><a class="btn verde-b" href="#misterios">Abrir el misterio</a></p>', 84)}
    <div class="caja"><h2>${ic('libro')} Lo que llevas</h2><div class="in"><ul class="an-cuentas">${cuentas.map(([que, van, de, aDonde]) => `<li><a href="#${aDonde}"><b>${van}<small> de ${de}</small></b><span>${que}</span><i style="--an-va:${(100 * van) / de}%"></i></a></li>`).join('')}</ul></div></div>
    ${cabos.length ? `<div class="caja"><h2>${ic('huella')} Cabos sueltos</h2><div class="in"><p class="an-nota">Lo que se quedó sin contestar. Unos los cierra el capítulo que sigue. Otros, no.</p><ul class="an-cabos">${cabos.join('')}</ul></div></div>` : ''}
    <div class="caja"><h2>${ic('pluma')} La escritura de ramas</h2><div class="in">${enRamas(Object.keys(alfabeto).join(''), alfabeto, { conocidas })}<p class="an-nota">Fíjate bien: las letras que aprendiste en la misma tierra se parecen.</p>
      ${escritos.length ? `<h3>Lo que ya leíste</h3><ul class="an-escritos">${escritos.map(({ inscripcion }) => `<li><b>«${escapa(inscripcion.dice)}»</b> <small>${escapa(inscripcion.donde)}</small></li>`).join('')}</ul>` : ''}</div></div>`;
}
