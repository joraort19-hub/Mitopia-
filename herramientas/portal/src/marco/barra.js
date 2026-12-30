/* La barra del jugador: tu Mitpet, tus Mitopuntos, el reloj y las monedas que suben contando. */
import { emblemaDe } from '../cuenta/cuentas.js';
import { avatarElegido, dibujoDeAvatar } from '../cuenta/avatares.js';
import { conMarco } from '../cuenta/marcos.js';
import { experienciaQuePide } from '../cuenta/progreso.js';
import { cuantoFaltaHoy } from '../mundo/tu-dia.js';
import { cuentaId, nombreDeCuenta, soyAdmin } from '../cuenta/sesion.js';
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
  if (!jugador) {
    return;
  }
  jugador.classList.toggle('visita', !cuentaId);
  jugador.innerHTML = cuentaId ? barraConCuenta() : barraDeVisita();
  const supCuenta = cuentaId && busca('#sup-cuenta');
  if (supCuenta) {
    supCuenta.textContent = nombreDeCuenta;
  }
}

/* Vuelve a pintar la barra a media página, después de pagar o de cobrar. `pintaLaBarra` la hace desde cero y cuenta con que
   la página se recargue: aquí se le devuelven el retrato, el reloj que ya andaba y el título del jugador, y se corrige la
   barra de hasta arriba, que se pinta una sola vez. */
export function ponLaBarraAlDia() {
  const jugador = busca('#jugador');
  const titulo = busca('.titulo-j', jugador);
  const arriba = busca('.enlaces a[href="banco.html"] b');
  const seQuedan = ['.avatar', '#reloj'].map(cual => [cual, busca(cual, jugador)]);
  pintaLaBarra();
  seQuedan.forEach(([cual, elDeAntes]) => {
    busca(cual, jugador).replaceWith(elDeAntes);
  });
  if (titulo) busca('.quien small', jugador).prepend(titulo, ' · ');
  if (arriba) arriba.textContent = `${miles(partida.coins)} MP`;
}

export function ponElReloj() {
  const reloj = busca('#reloj');
  if (reloj) {
    const horaYMinuto = busca('.hm', reloj);
    const segundos = busca('.ss', reloj);
    const icono = busca('.ic', reloj);
    let html = '';
    let trozo = '';
    let renglones = '';
    if (horaYMinuto) {
      function actualiza() {
        const fecha = new Date();
        const horas = fecha.getHours();
        const texto = `${horas % 12 || 12}:${`0${fecha.getMinutes()}`.slice(-2)}`;
        const cola = `:${`0${fecha.getSeconds()}`.slice(-2)}${MITOPIA_VOZ.mitadDelDia(horas)}`;
        const astro = horas >= 6 && horas < 19 ? 'sol' : 'luna';
        if (texto !== html) {
          horaYMinuto.textContent = html = texto;
        }
        if (cola !== trozo) {
          segundos.textContent = trozo = cola;
        }
        if (astro !== renglones && icono) {
          icono.className = `ic ic-${astro}`;
          renglones = astro;
        }
      }
      actualiza();
      window.__reloj ||= setInterval(() => {
        if (!document.hidden) {
          actualiza();
        }
      }, 1000);
    }
  }
}

export function cuentaLasMonedas() {
  const aPildora = busca('#jugador a.pildora[href="banco.html"]');
  const lastChild = aPildora && aPildora.lastChild;
  if (!!lastChild && lastChild.nodeType === 3 && !QUIETO && !!cuentaId) {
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

function barraDeVisita() {
  return `<span class="avatar"><img src="img/especies/plumas.svg" alt=""></span><span class="quien"><b>¡Hola, visitante!</b><br><small>Entra para guardar tu partida</small></span><span class="esp"></span><a class="btn azul chico" href="entrar.html">Entrar</a><a class="btn verde-b chico" href="entrar.html#form-crear">Crear cuenta</a>${relojDeLaBarra()}`;
}

function relojDeLaBarra() {
  return `<span class="reloj" id="reloj" title="Hora de Mitopía">${signo('sol')}<span class="hm"></span><span class="ss"></span></span>`;
}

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

function barraConCuenta() {
  const mitpet = mitpetActivo();
  const falta = cuantoFaltaHoy();
  return `${avatarDeLaBarra(mitpet)}<span class="quien">${emblemaDe()}<b>${nombreQueSeToca(nombreDeCuenta, cuentaId)}</b>${soyAdmin ? ' <span class="etiq rosa">JROV</span>' : ''}<br><small>Nivel ${partida.level} <span class="nivel"><i style="width:${Math.round((partida.xp / experienciaQuePide()) * 100)}%"></i></span></small></span>${necesidadDeLaBarra(mitpet)}<span class="esp"></span><a class="campana" href="diarias.html" title="Tu día" aria-label="Tu día: ${falta ? `te ${falta === 1 ? 'queda' : 'quedan'} ${falta} de cinco` : 'ya hiciste las cinco'}">${signo('campana', 'g')}${falta ? `<b>${falta}</b>` : ''}</a>${relojDeLaBarra()}<a class="pildora" href="banco.html" title="Tus Mitopuntos"><span class="moneda"></span>${miles(partida.coins)}</a><a class="pildora" href="mochila.html" title="Mochila" aria-label="Mochila">${signo('mochila')}</a><a class="btn gris chico" href="ajustes.html?accion=salir">Salir</a>`;
}
