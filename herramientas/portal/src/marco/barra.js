/* La barra del jugador: tu Mitpet, tus Mitopuntos, el reloj y las monedas que suben contando. */
import { emblemaDe } from '../cuenta/cuentas.js';
import { avatarElegido, dibujoDeAvatar } from '../cuenta/avatares.js';
import { conMarco } from '../cuenta/marcos.js';
import { experienciaQuePide, tituloDeNivel } from '../cuenta/progreso.js';
import { cuantoFaltaHoy } from '../mundo/tu-dia.js';
import { cuentaId, nombreDeCuenta, soyAdmin, tieneCuenta } from '../cuenta/sesion.js';
import { NECESIDADES } from '../mitpet/fichas.js';
import { imagenDe } from '../mitpet/retrato.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { QUIETO } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

export function cambiaElSonido(datos) {
  partida.sound = datos.get('v') === '1';
  partida.music = partida.sound;
  return [partida.sound ? 'Sonido de los juegos encendido.' : 'Sonido de los juegos apagado.'];
}

export function pintaLaBarra() {
  const jugador = busca('#jugador');
  if (jugador) {
    jugador.classList.toggle('visita', !tieneCuenta());
    jugador.innerHTML = laBarra();
  }
}

/* Vuelve a pintar la barra a media página, después de pagar o de cobrar. `pintaLaBarra` la hace desde cero y cuenta con que
   la página se recargue: aquí se le devuelven el retrato y el reloj que ya andaba. */
export function ponLaBarraAlDia() {
  const jugador = busca('#jugador');
  const seQuedan = ['.avatar', '#reloj'].map(cual => [cual, busca(cual, jugador)]);
  pintaLaBarra();
  seQuedan.forEach(([cual, elDeAntes]) => {
    busca(cual, jugador).replaceWith(elDeAntes);
  });
}

/* La hora de la barra: se corrige sola. */
export function ponElReloj() {
  const reloj = busca('#reloj');
  if (!reloj) return;
  function actualiza() {
    const fecha = new Date();
    const horas = fecha.getHours();
    const esDeDia = horas >= 6 && horas < 19;
    busca('.ic', reloj).className = `ic ic-${esDeDia ? 'sol' : 'luna'}`;
    busca('.hm', reloj).textContent = `${horas % 12 || 12}:${`0${fecha.getMinutes()}`.slice(-2)}`;
    busca('.mitad', reloj).textContent = MITOPIA_VOZ.mitadDelDia(horas);
  }
  actualiza();
  window.__reloj ||= setInterval(() => {
    if (!document.hidden) ponElReloj();
  }, 5000);
}

export function cuentaLasMonedas() {
  const aPildora = busca('#jugador a.pildora[href="banco.html"]');
  const lastChild = aPildora && aPildora.lastChild;
  if (!!lastChild && lastChild.nodeType === 3 && !QUIETO) {
    const numero = +sessionStorage.getItem(`mitopia_mon_${cuentaId}`);
    const bolsa = partida.coins;
    sessionStorage.setItem(`mitopia_mon_${cuentaId}`, bolsa);
    if (!sessionStorage.getItem(`mitopia_mon0_${cuentaId}`)) {
      sessionStorage.setItem(`mitopia_mon0_${cuentaId}`, 1);
      return;
    }
    if (!isNaN(numero) && numero !== bolsa) {
      const ahora = performance.now();
      function necesidad(dato) {
        const tope = Math.min(1, (dato - ahora) / 600);
        lastChild.textContent = miles(Math.round(numero + (bolsa - numero) * tope));
        if (tope < 1) {
          requestAnimationFrame(necesidad);
        }
      }
      aPildora.classList.add(bolsa > numero ? 'sube' : 'baja');
      requestAnimationFrame(necesidad);
    }
  }
}

const relojDeLaBarra = () =>
  `<span class="reloj" id="reloj" title="Hora de Mitopía">${signo('sol')}<span><span class="hm"></span><span class="mitad"></span></span></span>`;

function avatarDeLaBarra(mitpet) {
  const elegido = avatarElegido();
  let dibujo = '<img src="img/especies/pompon.svg" alt="">';
  if (elegido) {
    dibujo = dibujoDeAvatar(elegido);
  } else if (mitpet) {
    dibujo = imagenDe('activa', 46, mitpet.name);
  }
  const retrato = `<a class="avatar" href="${mitpet ? `criatura.html?i=${partida.active}` : 'adoptar.html'}" title="${mitpet ? escapa(mitpet.name) : 'Adoptar'}">${dibujo}</a>`;
  return conMarco(retrato, partida.clasico.marco);
}

function necesidadDeLaBarra(mitpet) {
  if (!mitpet) {
    return '';
  }
  const necesidad = NECESIDADES.slice().sort((una, otra) => mitpet.needs[una[0]] - mitpet.needs[otra[0]])[0];
  if (mitpet.needs[necesidad[0]] >= 35) {
    return '';
  }
  return `<a class="necesidad" href="${necesidad[4]}${necesidad[4].slice(-2) === 'i=' ? partida.active : ''}">${signo('ayuda')} ${escapa(mitpet.name)} ${necesidad[3]}</a>`;
}

function quienEs() {
  const nombre = tieneCuenta() ? nombreQueSeToca(nombreDeCuenta, cuentaId) : 'Visitante';
  const avance = Math.round((partida.xp / experienciaQuePide()) * 100);
  return `<span class="quien">${tieneCuenta() ? emblemaDe() : ''}<b>${nombre}</b>${soyAdmin ? ' <span class="etiq rosa">JROV</span>' : ''}<small>${escapa(tituloDeNivel())} · Nivel ${partida.level} <span class="nivel"><i style="width:${avance}%"></i></span></small></span>`;
}

/* Lo que solo tiene sentido con cuenta: sus diarias pendientes, su mochila y sus ajustes. */
function accesosDeLaCuenta() {
  const falta = cuantoFaltaHoy();
  return {
    campana: `<a class="campana" href="diarias.html" title="Diarias pendientes" aria-label="Diarias pendientes: ${falta}">${signo('campana', 'g')}${falta ? `<b>${falta}</b>` : ''}</a>`,
    alFinal: `<a class="pildora sola" href="mochila.html" title="Mochila" aria-label="Mochila">${signo('mochila')}</a><a class="pildora sola" href="ajustes.html" title="Mi cuenta" aria-label="Mi cuenta">${signo('engrane')}</a>`,
  };
}

/* Quien está de visita ve lo suyo igual que con cuenta; en vez de sus accesos, cómo guardarlo. */
function accesosDeLaVisita(mitpet) {
  const crear = `<a class="btn verde-b chico de-ancha" href="entrar.html#form-crear">${mitpet ? `Guardar a ${escapa(mitpet.name)}` : 'Crear cuenta'}</a>`;
  return { campana: '', alFinal: `${crear}<a class="btn azul chico" href="entrar.html">Entrar</a>` };
}

function laBarra() {
  const mitpet = mitpetActivo();
  const { campana, alFinal } = tieneCuenta() ? accesosDeLaCuenta() : accesosDeLaVisita(mitpet);
  return `${avatarDeLaBarra(mitpet)}${quienEs()}${necesidadDeLaBarra(mitpet)}${campana}${relojDeLaBarra()}<a class="pildora" href="banco.html" title="Tus Mitopuntos"><span class="moneda"></span>${miles(partida.coins)}</a>${alFinal}`;
}
