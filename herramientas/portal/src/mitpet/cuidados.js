import { cuentaId } from '../cuenta/sesion.js';
import { cualMitpet, NECESIDADES } from './fichas.js';
import { busca, todos } from '../nucleo/dom.js';
import { acota } from '../nucleo/numeros.js';
import { diaDeLaSemanaEnFrase, sumaDiasHabiles } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';

/* Mitopía v24.5.
   - 6 comidas especiales: dejan Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles.
     Ambrosía y Néctar estelar se venden solo en el Bazar de Kiko (Ultra legendario).
   - Perfil: el panel de cuidados va justo debajo de la criatura.
   - Ruedas: se gira sin recargar la página y el premio sale en una ventana al centro.
   - Acciones que vuelven a la misma página: la página se queda donde estaba y el aviso flota.
   - Enciclopedia de Mitpets: tarjetas con el dibujo completo y una vista completa.
   - Cuenta bloqueada por la administración: pantalla de bloqueo. */
export const COMIDAS_ESPECIALES = {
  pz_omelette_oro: 1,
  pz_gelatina_oro: 1,
  pz_sopa_luna: 1,
  pz_pan_oro: 1,
  ambrosia: 1,
  nectar: 1,
};

function estaLleno(mitpet) {
  return !!mitpet && !!mitpet.lleno245 && !!(mitpet.lleno245 > Date.now());
}

export function llenaALosDeComidaEspecial() {
  if (!cuentaId || !partida || !partida.pets) {
    return;
  }
  partida.pets.forEach(mitpet => {
    if (!mitpet) {
      return;
    }
    if (estaLleno(mitpet)) {
      mitpet.needs = mitpet.needs || {};
      ['h', 'e', 'f', 'l'].forEach(clave => {
        mitpet.needs[clave] = 100;
      });
    } else if (mitpet.lleno245) {
      delete mitpet.lleno245;
    }
  });
}

/* comer una comida especial */
export function llenaConComidaEspecial(respuesta, datos) {
  const id = datos.get('comida');
  if (COMIDAS_ESPECIALES[id]) {
    const mitpet = partida.pets[+datos.get('i')];
    if (mitpet) {
      const base = estaLleno(mitpet) ? mitpet.lleno245 : Date.now();
      mitpet.lleno245 = sumaDiasHabiles(base, 5);
      mitpet.needs = mitpet.needs || {};
      ['h', 'e', 'f', 'l'].forEach(clave => {
        mitpet.needs[clave] = 100;
      });
      respuesta[0] += ` ✦ ¡Comida especial! ${mitpet.name} queda al 100 % en todo hasta el ${diaDeLaSemanaEnFrase(mitpet.lleno245)}.`;
    }
  }
}

/* marcas en la mochila */
export function marcaLasEspeciales() {
  todos('.m238-it[data-id]').forEach(elemento => {
    if (COMIDAS_ESPECIALES[elemento.dataset.id] && !elemento.querySelector('.esp245')) {
      elemento.classList.add('es245');
      elemento.insertAdjacentHTML(
        'beforeend',
        '<span class="esp245" title="Deja todo al 100 % por 5 días hábiles">Especial</span>',
      );
    }
  });
  todos('#sel-comida option').forEach(elemento => {
    if (COMIDAS_ESPECIALES[elemento.value] && elemento.textContent.indexOf('✦') < 0) {
      elemento.textContent += ' · ✦ todo al 100 % por 5 días hábiles';
    }
  });
}

/* ---------- perfil: panel de cuidados debajo de la criatura ---------- */
const SIGNO_DE_NECESIDAD = {
  h: 'comida',
  e: 'rayo',
  f: 'corazon',
  l: 'gota',
};

export function panelDeCuidados() {
  const criaturaDyn = busca('#criatura-dyn');
  if (!criaturaDyn || !partida || !partida.pets.length) {
    return;
  }
  const cen = busca('.dos>.centro', criaturaDyn);
  if (!cen || busca('.cuida245', criaturaDyn)) {
    return;
  }
  const mitpet = cualMitpet();
  const otroMitpet = partida.pets[mitpet];
  if (!otroMitpet) {
    return;
  }
  const cuid = [].filter.call(todos('.caja', criaturaDyn), dentroDe => {
    const titulo = busca('h2', dentroDe);
    return titulo && titulo.textContent.trim() === 'Cuidados';
  })[0];
  const bot = cuid ? busca('.in', cuid) : null;
  const pan = document.createElement('section');
  pan.className = 'caja cuida245';
  pan.setAttribute('aria-label', `Cuidados de ${otroMitpet.name}`);
  const lleno = estaLleno(otroMitpet);
  pan.innerHTML = `<h2><i class="ic ic-corazon" aria-hidden="true"></i> Cuidados</h2><div class="in">${lleno ? `<p class="lleno245"><span aria-hidden="true">✦</span> Comió algo especial: todo al 100 % hasta el <b>${diaDeLaSemanaEnFrase(otroMitpet.lleno245)}</b>.</p>` : ''}<div class="nec245">${NECESIDADES.map(
    necesidad => {
      const entero = Math.round(acota(otroMitpet.needs[necesidad[0]], 0, 100));
      return `<div class="n245${entero < 35 ? ' bajo' : ''}" style="--c:${necesidad[2]}"><i class="ic ic-${SIGNO_DE_NECESIDAD[necesidad[0]]}" aria-hidden="true"></i><span>${necesidad[1]}</span><div class="barra" role="meter" aria-label="${necesidad[1]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${entero}"><i style="width:${entero}%;--c:${necesidad[2]}"></i></div><b>${entero}</b></div>`;
    },
  ).join('')}</div></div>`;
  if (bot) {
    const acc = document.createElement('div');
    acc.className = 'acc245';
    [].slice.call(bot.children).forEach(cada => {
      acc.appendChild(cada);
    });
    busca('.in', pan).appendChild(acc);
    cuid.remove();
  }
  cen.appendChild(pan);
  const dat = cen.nextElementSibling;
  if (dat) {
    todos('.nec', dat).forEach(elemento => {
      elemento.remove();
    });
  }
  const titulo = busca('h2', cen);
  const ret = busca('.retrato-vivo', cen);
  if (titulo && ret) {
    cen.insertBefore(titulo, ret);
  }
  cen.classList.add('centro245');
}
