// Mitopía · Los Anillos del Gran Árbol: leer una frase en escritura de ramas.
//
// Las letras que ya enseñó una leyenda se leen solas. Las demás se deducen: se toca una rama y se elige su letra. Rulito
// sopla una cuando se le pide, las veces que haga falta.
import { LEYENDAS } from './leyendas.js';
import { enRamas, loGanado } from './piezas.js';
import { descifra, letrasConocidas, regalaUnaLetra } from './reglas.js';

const LETRAS = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];

/** Pone en `caja` la frase de `id` ({ texto, dice, donde }), para leerla o ya leída. */
export function ponLaFrase(comun, caja, id, { texto, dice, donde }) {
  const { portal, mio, alfabeto } = comun, { escapa } = portal, puestas = {};
  let eligiendo = '', mensaje = '';

  const sinSaber = () => {
    const conocidas = letrasConocidas(mio, LEYENDAS);
    return { conocidas, faltan: [...new Set(texto.replaceAll(' ', ''))].filter((letra) => !conocidas.has(letra)) };
  };
  function lee() {
    const premio = descifra(portal, mio, id);
    pinta(loGanado(portal, premio, ' por leer lo que nadie leía'));
  }
  function revisa() {
    const { faltan } = sinSaber(), vacias = faltan.filter((letra) => !puestas[letra]), malas = faltan.filter((letra) => puestas[letra] && puestas[letra] !== letra);
    if (!vacias.length && !malas.length) return lee();
    mensaje = vacias.length ? '' : malas.length === 1 ? 'Casi. Una letra no va ahí.' : `Hay ${malas.length} letras que no van ahí.`;
    return pinta();
  }

  function pinta(premio = '') {
    const { conocidas, faltan } = sinSaber();
    if (mio.escritos[id]) {
      caja.innerHTML = `<p class="an-donde">${escapa(donde)}:</p>${enRamas(texto, alfabeto, { conocidas: new Set(texto) })}<p class="an-traducido">«${escapa(dice)}»</p>${premio}`;
      return;
    }
    const usadas = new Set([...conocidas, ...Object.values(puestas)]);
    caja.innerHTML = `<p class="an-donde">${escapa(donde)}, en escritura de ramas:</p>${enRamas(texto, alfabeto, { conocidas, puestas, seTocan: true })}
      <p class="an-nota" role="status">${mensaje || (faltan.length ? `Te ${faltan.length === 1 ? 'falta 1 letra' : `faltan ${faltan.length} letras`}. Cada <a href="#leyendas">leyenda</a> enseña tres; también puedes deducirlas.` : 'Ya conoces todas sus letras.')}</p>
      ${eligiendo ? `<div class="an-teclas" role="group" aria-label="Elige la letra">${LETRAS.map((letra) => `<button type="button" data-letra="${letra}"${usadas.has(letra) && puestas[eligiendo] !== letra ? ' disabled' : ''}>${letra}</button>`).join('')}</div>` : ''}
      <p class="an-botones">${faltan.length ? '<button type="button" class="btn" data-sopla>Rulito, sóplame una</button>' : '<button type="button" class="btn verde-b" data-lee>Leer en voz alta</button>'}</p>`;
    const tocada = eligiendo && caja.querySelector(`[data-runa="${alfabeto[eligiendo]}"]`);
    if (tocada) caja.querySelectorAll(`[data-runa="${alfabeto[eligiendo]}"]`).forEach((runa) => runa.classList.add('an-tocada'));
  }
  caja.addEventListener('click', (toque) => {
    const runa = toque.target.closest('[data-runa]'), tecla = toque.target.closest('[data-letra]');
    if (!runa && !tecla && !toque.target.closest('[data-sopla], [data-lee]')) return;
    if (!comun.puedeGuardar()) return;
    mensaje = '';
    if (runa) {
      eligiendo = Object.keys(alfabeto).find((letra) => alfabeto[letra] === Number(runa.dataset.runa));
      pinta();
    } else if (tecla) {
      puestas[eligiendo] = tecla.dataset.letra;
      eligiendo = [...texto].find((letra) => letra !== ' ' && !sinSaber().conocidas.has(letra) && !puestas[letra]) || '';
      revisa();
    } else if (toque.target.closest('[data-sopla]')) {
      const letra = regalaUnaLetra(portal, mio, texto, sinSaber().conocidas);
      delete puestas[letra];
      eligiendo = '';
      mensaje = `«Esa es la ${letra}. Me la enseñó una banca», dice Rulito.`;
      pinta();
    } else {
      lee();
    }
  });
  pinta();
}
