/* Los secretos escondidos en los mapas y el libro donde se guardan. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { vida } from '../mitpet/vinculo.js';
import { estampa } from '../nucleo/dibujos.js';
import { barraDeAvance, busca, escapa, pideCuenta } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { conLugar, consulta, elMapaDe, PAGINA, paginaDeTierra, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';
import { vigente } from '../pociones/estado.js';
import HALLAZGOS from '../datos/hallazgos.json' with { type: 'json' };

const HZN = {
  central: 'Mapa del mundo',
};

function nombreDelMapa(clave) {
  return HZN[clave] || TIERRAS[clave] || clave;
}

export function mapaDeAqui() {
  if (PAGINA === 'mapa') {
    return 'central';
  } else {
    return TIERRA || '';
  }
}

export function paginaDelMapa(mapa) {
  if (mapa === 'central') {
    return 'mapa.html';
  } else {
    return paginaDeTierra(mapa);
  }
}

function cuantosHallazgos() {
  let cuenta = 0;
  for (const hallazgo in HALLAZGOS) {
    cuenta += HALLAZGOS[hallazgo].length;
  }
  return cuenta;
}

/* El dibujo de un secreto: los de cada mapa van del 1 al 3. */
const estampaDelSecreto = (mapa, cual, lado, clase) => estampa(`hallazgos/${mapa}-${cual + 1}`, lado, lado, clase);

function dondeEsta(mapa, cual) {
  const azar = azarDe(`hz237${mapa}${cual}`);
  azar();
  return [10 + azar() * 80, 14 + azar() * 72];
}

export function encuentraElSecreto(datos, mensajes) {
  const suVida = vida();
  const texto = String(datos.get('k') || '');
  const lug = texto.split('-')[0];
  const parte = +texto.split('-')[1];
  if (!HALLAZGOS[lug] || !HALLAZGOS[lug][parte] || lug !== mapaDeAqui()) {
    return ['Aquí no hay nada escondido.', 1];
  }
  if (suVida.hz[texto]) {
    return ['Ya encontraste este secreto.', 1];
  }
  suVida.hz[texto] = claveDelDia();
  partida.coins += 2000;
  daExperiencia(3, mensajes);
  const hallazgo = HALLAZGOS[lug][parte];
  const todos = HALLAZGOS[lug].every((cada, indice) => suVida.hz[`${lug}-${indice}`]);
  let html = '';
  if (todos) {
    partida.coins += 5000;
    html = ` ¡Encontraste los 3 secretos ${conLugar('de', lug)}! Premio extra: 5,000 MP.`;
  }
  const tot = Object.keys(suVida.hz).length;
  if (tot === cuantosHallazgos() && !suVida.hzFin) {
    suVida.hzFin = 1;
    partida.coins += 50000;
    html += ' ¡Y completaste el libro de hallazgos! 50,000 MP.';
  }
  escribeEnElDiario(`Encontramos un secreto: ${hallazgo[0]}.`);
  return [
    `¡Secreto encontrado! «${hallazgo[0]}». ${hallazgo[1]} Ganaste 2,000 MP.${html}`,
    0,
    null,
    { secreto: texto },
  ];
}

export function pintaHallazgos() {
  const hallazgosDyn = busca('#hallazgos-dyn');
  if (!hallazgosDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(hallazgosDyn, 'tu libro de hallazgos');
  }
  const suVida = vida();
  const cuantos = Object.keys(suVida.hz).length;
  const meta = cuantosHallazgos();
  const texto = Object.keys(HALLAZGOS)
    .map(clave => {
      const cuantos = HALLAZGOS[clave].filter((cada, indice) => suVida.hz[`${clave}-${indice}`]).length;
      return `<div class="caja hz237"><h2><a href="${paginaDelMapa(clave)}">${escapa(nombreDelMapa(clave))}</a> <small>${cuantos}/${HALLAZGOS[clave].length}</small></h2><div class="in"><ul>${HALLAZGOS[
        clave
      ]
        .map((cada, indice) => {
          const cuando = suVida.hz[`${clave}-${indice}`];
          if (cuando) {
            return `<li class="ok">${estampaDelSecreto(clave, indice, 72)}<div><b>${escapa(cada[0])}</b><br>${escapa(cada[1])} <small class="nota">(${MITOPIA_VOZ.dia(cuando)})</small></div></li>`;
          } else {
            return `<li class="no">${estampaDelSecreto(clave, indice, 72)}<div><b>???</b><br><small class="nota">Busca un brillo escondido en ${escapa(elMapaDe(clave))}.</small></div></li>`;
          }
        })
        .join('')}</ul></div></div>`;
    })
    .join('');
  hallazgosDyn.innerHTML = `<p class="centro">En cada mapa hay tres brillos escondidos. Tócalos para descubrir los secretos de Mitopía. Llevas <b>${cuantos}</b> de ${meta}.</p>${barraDeAvance(cuantos, meta)}<div class="hzs237">${texto}</div>`;
}

/* Recién encontrado, el secreto se asoma en el lugar donde brillaba. */
function ensenaLoQueBrillaba(mapa, indice, [x, y]) {
  mapa.insertAdjacentHTML(
    'beforeend',
    `<span class="secreto-hallado" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${estampaDelSecreto(mapaDeAqui(), indice, 112)}</span>`,
  );
}

export const faltanBrillos = () => Object.keys(vida().hz).length < cuantosHallazgos();

export function ponLosBrillos() {
  const lug = mapaDeAqui();
  if (!lug || !HALLAZGOS[lug]) {
    return;
  }
  const mapa = busca('.mapa');
  if (!mapa) {
    return;
  }
  const suVida = vida();
  mapa.classList.toggle('con-antifaz', !!vigente('antifaz'));
  const texto = location.pathname.split('/').pop() || 'index.html';
  HALLAZGOS[lug].forEach((cada, indice) => {
    const cual = `${lug}-${indice}`;
    const lugar = dondeEsta(lug, indice);
    if (suVida.hz[cual]) {
      if (consulta.get('secreto') === cual) ensenaLoQueBrillaba(mapa, indice, lugar);
      return;
    }
    const enlace = document.createElement('a');
    enlace.className = 'brillo237';
    enlace.href = `${texto}?accion=hallazgo&k=${cual}`;
    enlace.style.left = `${lugar[0].toFixed(1)}%`;
    enlace.style.top = `${lugar[1].toFixed(1)}%`;
    enlace.setAttribute('aria-label', 'Algo brilla aquí');
    enlace.title = '¿Qué brilla ahí?';
    enlace.style.setProperty('--d', `${(indice * 0.7).toFixed(1)}s`);
    mapa.appendChild(enlace);
  });
}
