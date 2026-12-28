/* El pasaporte del viajero, los avatares y la credencial. */
import { COLORES_DE_EMBLEMA, cuentas, emblemaDe, FORMAS_DE_EMBLEMA, SIGNOS_DE_EMBLEMA } from './cuentas.js';
import { clasico } from './diario.js';
import { LOGROS, medallas, tituloDeNivel } from './progreso.js';
import { cuentaId } from './sesion.js';
import { retrato } from '../mitpet/retrato.js';
import { frutosDelArbol } from '../mundo/isla.js';
import { escudo } from '../mundo/tierras.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { cuantasTierras, paginaDeTierra, TIERRAS } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';

export function cambiaElAvatar(datos) {
  const id = datos.get('id');
  if (id && !partida.clasico.logros[id]) {
    return ['Todavía no ganas ese avatar.', 1];
  } else {
    partida.clasico.avatar = id || '';
    return [id ? 'Avatar cambiado.' : 'Ahora se muestra el retrato de tu Mitpet.'];
  }
}

export function pintaAvatares() {
  const avataresDyn = busca('#avatares-dyn');
  if (avataresDyn) {
    const logros = cuentaId ? partida.clasico.logros : {};
    const avatar = cuentaId ? partida.clasico.avatar : '';
    avataresDyn.innerHTML = `<div class="tarjetas">${LOGROS.map(logro => {
      const si = !!logros[logro[0]];
      return `<div class="tarjeta${si ? '' : ' agotado'}"><div class="marco-obj"><img src="img/especies/${logro[2]}.svg" alt=""></div><b>${escapa(logro[1])}</b><small>${si ? `Lo ganaste el ${MITOPIA_VOZ.dia(logros[logro[0]])}` : 'Bloqueado'}</small>${si ? (avatar === logro[0] ? '<span class="etiq">En uso</span>' : `<a class="btn chico azul" href="avatares.html?accion=avatar&id=${logro[0]}">Usar</a>`) : ''}</div>`;
    }).join(
      '',
    )}</div>${cuentaId && avatar ? '<p class="centro"><a class="btn gris chico" href="avatares.html?accion=avatar&id=">Usar el retrato de mi Mitpet</a></p>' : ''}`;
  }
}

export function pintaPasaporte() {
  const pasaporteDyn = busca('#pasaporte-dyn');
  if (pasaporteDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(pasaporteDyn, 'ver tu pasaporte');
      return;
    }
    const avance = clasico();
    const visTie = avance.visTie || {};
    const visTieF = avance.visTieF || {};
    const claves = Object.keys(TIERRAS);
    const tierras = cuantasTierras(visTie);
    const sorpresas = cuantasTierras(avance.huevos);
    const lista = medallas();
    pasaporteDyn.innerHTML = `<div class="pasaporte"><div class="pas-cab">${signo('isla', 'g')}<div><b>${escapa((cuentas()[cuentaId] || {}).nick || '')}</b><br><small>${escapa(tituloDeNivel())} · nivel ${partida.level}</small></div></div><h2>Sellos de tierras <small>(${tierras} de ${claves.length})</small></h2><div class="sellos">${claves
      .map((clave, indice) => {
        if (visTie[clave]) {
          return `<a class="sello" href="${paginaDeTierra(clave)}" style="--g:${((indice * 37) % 21) - 10}deg;--c:var(--p-${['rosa', 'cielo', 'menta', 'mandarina', 'uva', 'turquesa', 'coral'][indice % 7]})">${escudo(clave, 56)}<b>${escapa(TIERRAS[clave])}</b><small>${escapa(visTieF[clave] || '')} · ${visTie[clave]}${visTie[clave] > 1 ? ' visitas' : ' visita'}</small></a>`;
        } else {
          return `<span class="sello vacio-s">${escudo(clave, 56)}<b>?</b><small>sin visitar</small></span>`;
        }
      })
      .join(
        '',
      )}</div><h2>Vitrina de sorpresas <small>(${sorpresas} de ${claves.length})</small></h2><div class="vitrina-s">${claves.map(clave => `<span class="${avance.huevos && avance.huevos[clave] ? 'hay' : ''}" title="${escapa(TIERRAS[clave])}${avance.huevos && avance.huevos[clave] ? ': encontrada' : ': aún escondida'}">${signo('estrella')}</span>`).join('')}</div>${avance.vitrina ? '<p class="verde"><b>¡Vitrina completa!</b> Ganaste el premio de 50,000 Mitopuntos.</p>' : '<p class="nota">Hay una sorpresa escondida en cada tierra. Al completar las 9 hay un premio de 50,000 Mitopuntos.</p>'}<h2>Medallas <small>(${lista.filter(uno => uno[2]).length} de ${lista.length})</small></h2><div class="medallas">${lista.map(uno => `<div class="medalla${uno[2] ? ' ganada' : ''}">${signo(uno[3], 'g')}<b>${uno[0]}</b><small>${uno[1]}</small></div>`).join('')}</div></div>`;
  }
}

export function guardaElEmblema(datos) {
  const clave = datos.get('f');
  const color = datos.get('c');
  const signoElegido = datos.get('g');
  if (
    !FORMAS_DE_EMBLEMA[clave] ||
    COLORES_DE_EMBLEMA.indexOf(color) < 0 ||
    SIGNOS_DE_EMBLEMA.indexOf(signoElegido) < 0
  ) {
    return ['Elige forma, color y figura.', 1];
  } else {
    partida.clasico.emblema = {
      f: clave,
      c: color,
      g: signoElegido,
    };
    return ['Tu emblema quedó guardado: aparece junto a tu nombre.'];
  }
}

function dibujaLaCredencial() {
  const lienzo = document.createElement('canvas');
  const pincel = lienzo.getContext('2d');
  const avance = clasico();
  const mitpet = mitpetActivo();
  const apodo = (cuentas()[cuentaId] || {}).nick || '';
  const cuantos = medallas().filter(medalla => medalla[2]).length;
  const degradado = pincel.createLinearGradient(0, 0, 900, 540);
  lienzo.width = 900;
  lienzo.height = 540;
  degradado.addColorStop(0, '#bfe6ff');
  degradado.addColorStop(1, '#ffd6e6');
  pincel.fillStyle = degradado;
  pincel.fillRect(0, 0, 900, 540);
  pincel.fillStyle = '#fff8e6';
  pincel.strokeStyle = '#3b2416';
  pincel.lineWidth = 6;
  pincel.beginPath();
  pincel.roundRect(24, 24, 852, 492, 34);
  pincel.fill();
  pincel.stroke();
  pincel.fillStyle = '#ff6fa5';
  pincel.beginPath();
  pincel.roundRect(24, 24, 852, 92, [34, 34, 0, 0]);
  pincel.fill();
  pincel.stroke();
  pincel.fillStyle = '#fff';
  pincel.font = '700 44px Fredoka, system-ui, sans-serif';
  pincel.textBaseline = 'middle';
  pincel.lineWidth = 7;
  pincel.strokeText('Mitopía · Credencial', 60, 72);
  pincel.fillText('Mitopía · Credencial', 60, 72);
  pincel.fillStyle = '#3b2416';
  pincel.font = '700 56px Fredoka, system-ui, sans-serif';
  pincel.fillText(apodo, 340, 190);
  pincel.font = '600 30px Fredoka, system-ui, sans-serif';
  pincel.fillText(`${tituloDeNivel()} · nivel ${partida.level}`, 340, 250);
  pincel.font = '500 26px system-ui, sans-serif';
  [
    mitpet ? `Mitpet: ${mitpet.name}` : 'Aún sin Mitpet',
    `Medallas: ${cuantos} · Tierras: ${cuantasTierras(avance.visTie)} de ${Object.keys(TIERRAS).length}`,
    `Farolitos en el Gran Árbol: ${frutosDelArbol()}`,
    `Desde ${new Date((mitpet && mitpet.born) || Date.now()).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}`,
  ].forEach((cada, indice) => {
    pincel.fillText(cada, 340, 310 + indice * 42);
  });
  pincel.fillStyle = '#fff';
  pincel.beginPath();
  pincel.arc(182, 300, 128, 0, 7);
  pincel.fill();
  pincel.lineWidth = 6;
  pincel.stroke();
  function muestra() {
    const enlace = document.createElement('a');
    enlace.download = 'credencial-mitopia.png';
    enlace.href = lienzo.toDataURL('image/png');
    enlace.click();
  }
  if (!mitpet) {
    muestra();
    return;
  }
  retrato(mitpet, {
    expr: 'happy',
    pose: 'stand',
  }).then(respuesta => {
    const imagen = new Image();
    imagen.onload = () => {
      pincel.drawImage(imagen, 72, 180, 220, 220);
      muestra();
    };
    imagen.onerror = muestra;
    imagen.src = respuesta;
  });
}

export function ponLaCredencial() {
  const pasCab = busca('#pasaporte-dyn .pas-cab');
  if (!!pasCab && !!cuentaId && !busca('#cred-btn')) {
    const emblema = emblemaDe(null, 40);
    if (emblema) {
      pasCab.insertAdjacentHTML('afterbegin', emblema);
    }
    pasCab.insertAdjacentHTML(
      'afterend',
      `<p class="fila centro"><button type="button" class="btn chico azul" id="cred-btn">${signo('cuadro')} Descargar mi credencial</button></p>`,
    );
    busca('#cred-btn').addEventListener('click', dibujaLaCredencial);
  }
}
