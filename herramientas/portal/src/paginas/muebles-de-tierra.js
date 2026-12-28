/* Los muebles de autor de cada tierra, que respiran en el Cuarto. */
import { cuentaId } from '../cuenta/sesion.js';
import { surtido } from '../economia/surtido.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { TIERRAS } from '../nucleo/pagina.js';
import { miCuarto } from './cuarto.js';
import MUEBLES from '../datos/muebles.json' with { type: 'json' };
import RAREZA_DE_MUEBLE from '../datos/rareza-de-muebles.json' with { type: 'json' };
import RESPLANDORES from '../datos/resplandores.json' with { type: 'json' };
import { partida } from '../partida/partida.js';

function nombreDeLaTierra(tierra) {
  const datos = TIERRAS[tierra];
  if (tierra === 'isla') {
    return 'Centro de Mitopía';
  } else if (typeof datos === 'string') {
    return datos;
  } else {
    return (datos && datos[0]) || tierra;
  }
}

const MUEBLES_DE_TIERRA = MUEBLES.filter(mueble => mueble[5].indexOf('t:') === 0);

const CLASE_DE_RAREZA = {
  'Súper raro': 'sr',
  'Mega raro': 'mr',
  Mágico: 'mg',
  Legendario: 'lg',
  'Ultra raro': 'ur',
  'Ultra legendario': 'ul',
  Único: 'un',
};

function resplandorDe(id) {
  const resplandor = RESPLANDORES[id];
  if (resplandor) {
    return `<img class="fx244" src="img/objetos/fx/${id}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" style="left:${resplandor[0]}%;top:${resplandor[1]}%;width:${resplandor[2]}%;height:${resplandor[3]}%">`;
  } else {
    return '';
  }
}

export function cartaDeMueble(mueble) {
  const cuarto = cuentaId && partida && partida.clasico ? miCuarto() : {};
  const puesto = cuarto[mueble[0]];
  const tiene = puesto !== undefined;
  const html = RAREZA_DE_MUEBLE[mueble[0]] || '';
  return `<div class="tarjeta pz244 rz244-${CLASE_DE_RAREZA[html] || 'x'}"><div class="marco-obj"><span class="fxw244">${resplandorDe(mueble[0])}<img src="img/objetos/arte/${mueble[0]}.webp" alt="" loading="lazy" decoding="async"></span></div><b>${escapa(mueble[1])}</b><small class="rz244">${html}</small>${tiene ? `<small>${puesto ? 'En el cuarto' : 'Guardado'}</small><a class="btn chico" href="cuarto.html?accion=mover&id=${mueble[0]}">${puesto ? 'Mover' : 'Sacar'}</a>${puesto ? `<a class="btn chico" href="cuarto.html?accion=guardar243&id=${mueble[0]}">Guardar</a>` : ''}` : `<span class="precio">${miles(mueble[2])} MP</span>${cuentaId ? `<a class="btn chico verde-b" href="cuarto.html?accion=mueble&id=${mueble[0]}">Comprar</a>` : '<a class="btn chico" href="entrar.html">Entra para comprar</a>'}`}</div>`;
}

function tierrasConMuebles() {
  const lista = [];
  MUEBLES_DE_TIERRA.forEach(mueble => {
    const parte = mueble[5].slice(2);
    if (lista.indexOf(parte) < 0) {
      lista.push(parte);
    }
  });
  return lista;
}

export function pintaLasPiezasDeTierra() {
  const cuartoDyn = busca('#cuarto-dyn');
  if (!cuartoDyn || !cuentaId || !partida.pets || !partida.pets.length || busca('.pz244caja', cuartoDyn)) {
    return;
  }
  const cuarto = miCuarto();
  const tuyas = MUEBLES_DE_TIERRA.filter(mueble => cuarto[mueble[0]] !== undefined);
  cuartoDyn.insertAdjacentHTML(
    'beforeend',
    `<div class="caja pz244caja"><h2>${signo('estrella')} Piezas de autor de las tierras</h2><div class="in"><p>Cada tierra vende sus piezas en su puesto: ${tierrasConMuebles()
      .map(
        tierra =>
          `<a href="${surtido.reglas.direccion(surtido.reglas.puestoDe(tierra))}">${escapa(nombreDeLaTierra(tierra))}</a>`,
      )
      .join(
        ' · ',
      )}. Las de jardín están en la <a href="jardin.html">Floristería</a>.</p>${tuyas.length ? `<div class="tarjetas">${tuyas.map(cartaDeMueble).join('')}</div>` : '<p class="nota">Todavía no tienes ninguna.</p>'}</div></div>`,
  );
}
