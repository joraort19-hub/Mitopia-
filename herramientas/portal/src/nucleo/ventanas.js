/* Las ventanas del portal: confirmar, premio, compra y carta de objeto nuevo. */
import { busca, escapa, signo, todos } from './dom.js';
import { intenta } from './intenta.js';
import { azarDe, miles } from './numeros.js';
import { cuerpo, DATOS, QUIETO, sinMovimiento } from './pagina.js';
import { nivelDeRareza, pedazoDe, piezaEnGrande, RAREZAS } from '../partida/objetos.js';
import { sonido } from '../sonido/efectos.js';

export function ventanaDePedazo(id) {
  const comida = DATOS.com[id];
  const pedazo = pedazoDe(id);
  if (comida && pedazo) {
    ventana({
      titulo: pedazo.tier >= 3 ? `¡¡Pedazo ${RAREZAS[pedazo.tier].toLowerCase()}!!` : '¡Te tocó un pedazo!',
      pieza: ['com', id],
      nombre: comida[0],
      texto: `Rareza: ${RAREZAS[pedazo.tier]}. Ya está en tu mochila.`,
      botones: [
        {
          txt: 'Seguir',
          cls: '',
        },
        {
          txt: 'Ir a la mochila',
          cls: 'verde-b',
          href: 'mochila.html',
        },
      ],
    });
  }
  intenta(() => {
    brillaPorRareza(nivelDeRareza('com', id));
  });
}

export function pideConfirmacion() {
  todos('a[data-confirma]').forEach(elemento => {
    elemento.addEventListener('click', evento => {
      evento.preventDefault();
      ventana({
        titulo: '¿Quieres seguir?',
        texto: elemento.dataset.confirma,
        botones: [
          {
            txt: 'Cancelar',
            cls: '',
          },
          {
            txt: 'Sí',
            cls: 'verde-b',
            href: elemento.href,
          },
        ],
      });
    });
  });
}

export function confeti() {
  if (!QUIETO && !busca('#confeti-l')) {
    const lista = ['#ff6fa5', '#ffd23f', '#3ecf8e', '#4dabf7', '#9b7bea', '#ff9f1c'];
    const lienzo = document.createElement('canvas');
    const ancho = (lienzo.width = innerWidth);
    const alto = (lienzo.height = innerHeight);
    const pincel = lienzo.getContext('2d');
    if (!pincel) return; /* a un celular sin memoria no se le puede pedir un lienzo más: se queda sin confeti */
    const esperan = [];
    const ahora = performance.now();
    lienzo.id = 'confeti-l';
    lienzo.setAttribute('aria-hidden', 'true');
    lienzo.style.cssText = 'position:fixed;inset:0;z-index:150;pointer-events:none';
    cuerpo.appendChild(lienzo);
    for (let cuenta = 0; cuenta < 40; cuenta++) {
      esperan.push([
        ancho / 2,
        alto * 0.42,
        (Math.random() * 2 - 1) * 7,
        -Math.random() * 9 - 2,
        lista[cuenta % 6],
        4 + Math.random() * 5,
        Math.random() * 6,
      ]);
    }
    function cuadro(instante) {
      const avance = (instante - ahora) / 1300;
      pincel.clearRect(0, 0, ancho, alto);
      if (avance >= 1) {
        lienzo.remove();
        return;
      }
      pincel.globalAlpha = 1 - avance * avance;
      esperan.forEach(cada => {
        cada[0] += cada[2];
        cada[1] += cada[3];
        cada[3] += 0.32;
        cada[6] += 0.2;
        pincel.save();
        pincel.translate(cada[0], cada[1]);
        pincel.rotate(cada[6]);
        pincel.fillStyle = cada[4];
        pincel.fillRect(-cada[5] / 2, -cada[5] / 2, cada[5], cada[5] * 0.6);
        pincel.restore();
      });
      requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);
  }
}

/* Una ventana: su título, lo que enseña y sus botones. ``pieza`` ([tipo, id]) es un objeto, en grande y sin marco; ``icono`` es
   cualquier otro dibujo, ya en HTML. ``antesDeCerrar`` recibe la ventana cuando todavía se ve; ``alCerrar``, cuando ya no está. */
export function ventana(opciones) {
  const recuadro = document.createElement('div');
  recuadro.className = 'dlg';
  recuadro.setAttribute('role', 'dialog');
  recuadro.setAttribute('aria-modal', 'true');
  recuadro.setAttribute('aria-label', opciones.titulo);
  recuadro.innerHTML = `<div class="dlg-caja"><div class="dlg-cab">${escapa(opciones.titulo)}<button type="button" aria-label="Cerrar">${signo('cerrar')}</button></div><div class="dlg-cuerpo">${loQueEnsena(opciones)}<p>${escapa(opciones.texto || '')}</p>${opciones.pie || ''}</div><div class="dlg-pie"></div></div>`;
  const dlgPie = busca('.dlg-pie', recuadro);
  function cierra() {
    if (opciones.antesDeCerrar) {
      opciones.antesDeCerrar(recuadro);
    }
    recuadro.remove();
    document.removeEventListener('keydown', alTeclear);
    if (opciones.alCerrar) {
      opciones.alCerrar();
    }
  }
  function alTeclear(evento) {
    if (evento.key === 'Escape' && !recuadro.matches(':has(~.dlg)')) {
      cierra();
    }
  }
  (
    opciones.botones || [
      {
        txt: 'OK',
        cls: 'azul',
      },
    ]
  ).forEach(boton => {
    const elemento = document.createElement(boton.href ? 'a' : 'button');
    elemento.className = `btn ${boton.cls || 'gris'}`;
    elemento.textContent = boton.txt;
    if (boton.href) {
      elemento.href = boton.href;
    } else {
      elemento.type = 'button';
    }
    elemento.addEventListener('click', () => {
      if (boton.fn) {
        boton.fn();
      }
      if (!boton.href) {
        cierra();
      }
    });
    dlgPie.appendChild(elemento);
  });
  busca('.dlg-cab button', recuadro).addEventListener('click', cierra);
  recuadro.addEventListener('click', evento => {
    if (evento.target === recuadro) {
      cierra();
    }
  });
  document.addEventListener('keydown', alTeclear);
  cuerpo.appendChild(recuadro);
  const ultimoBoton = busca('.dlg-pie>*:last-child', recuadro);
  if (ultimoBoton) {
    ultimoBoton.focus();
  }
  return recuadro;
}

function loQueEnsena({ html, pieza, icono, nombre, precio }) {
  const partes = [html || ''];
  if (pieza) partes.push(piezaEnGrande(...pieza));
  if (icono) partes.push(`<div class="dlg-dibujo">${icono}</div>`);
  if (nombre) partes.push(`<b class="dlg-nombre">${escapa(nombre)}</b>`);
  if (precio != null) partes.push(`<div class="dlg-precio">${miles(precio)} MP</div>`);
  return partes.join('');
}

export function ventanaDeCompra(tipo, id) {
  const objeto = (DATOS[tipo] || {})[id];
  if (objeto) {
    const lista = tipo === 'pin' ? ['Ir a la Poza de los Tintes', 'fuente.html'] : ['Ir a la mochila', 'mochila.html'];
    const recuadro = ventana({
      titulo: '¡Comprado!',
      pieza: [tipo, id],
      nombre: objeto[0],
      texto: 'Ya está en tu mochila.',
      antesDeCerrar: vuelaALaMochila,
      botones: [
        {
          txt: 'Seguir comprando',
          cls: 'gris',
        },
        {
          txt: lista[0],
          cls: 'verde-b',
          href: lista[1],
        },
      ],
    });
    recuadro.classList.add('comprado');
    confeti();
  }
  intenta(() => {
    despideAlComprador(tipo, id);
  });
  intenta(() => {
    brillaPorRareza(nivelDeRareza(tipo, id), tipo === 'acc' ? DATOS.acc[id][3] : '');
  });
}

/* Al cerrar la ventana, lo que se compró vuela hasta el botón de la mochila que se ve: en el celular, el de la barra de abajo. */
function vuelaALaMochila(recuadro) {
  const dibujo = busca('.pieza > :last-child', recuadro);
  const mochila = todos('#abajo a[href="mochila.html"], #jugador a[href="mochila.html"]').find(
    enlace => enlace.getClientRects().length,
  );
  if (!dibujo || !mochila || sinMovimiento()) {
    return;
  }
  const desde = dibujo.getBoundingClientRect();
  const hasta = mochila.getBoundingClientRect();
  const vuela = dibujo.cloneNode(true);
  vuela.classList.add('vuela');
  vuela.setAttribute('aria-hidden', 'true');
  vuela.style.setProperty('--lado', `${desde.width}px`);
  vuela.style.left = `${desde.left}px`;
  vuela.style.top = `${desde.top}px`;
  cuerpo.appendChild(vuela);
  const lleva = `translate(${hasta.left + hasta.width / 2 - desde.left - desde.width / 2}px,${hasta.top + hasta.height / 2 - desde.top - desde.height / 2}px)`;
  const viaje = vuela.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `${lleva} scale(.18)`, opacity: 0.35 },
    ],
    { duration: 650, easing: 'cubic-bezier(.5,-.3,.7,1)', fill: 'forwards' },
  );
  viaje.onfinish = () => {
    vuela.remove();
    mochila.classList.add('sube');
    setTimeout(() => mochila.classList.remove('sube'), 900);
  };
}

const MULETILLAS = ['¡Ay, corazón!', '¡Mira nomás!', '¡Órale!', '¡Qué buen gusto!'];

/* ---------- carta de objeto nuevo con brillo por rareza ---------- */

function brillaPorRareza(clave, nombre) {
  const dentroDe = todos('.dlg').pop();
  if (!dentroDe) {
    return;
  }
  const dlgCaja = busca('.dlg-caja', dentroDe);
  if (!dlgCaja || dlgCaja.classList.contains('rz238')) {
    return;
  }
  dlgCaja.classList.add('rz238', `r${clave}`);
  const dlgCuerpo = busca('.dlg-cuerpo', dentroDe);
  if (dlgCuerpo) {
    dlgCuerpo.insertAdjacentHTML('afterbegin', `<span class="etq-rz238 r${clave}">${nombre || RAREZAS[clave]}</span>`);
  }
  if (clave >= 3 && !sinMovimiento()) {
    let html = '';
    for (let vuelta = 0; vuelta < 24; vuelta++) {
      html += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--d:${(1.2 + Math.random() * 1.4).toFixed(2)}s;--r:${(Math.random() * 0.6).toFixed(2)}s;--h:${Math.floor(Math.random() * 360)}"></i>`;
    }
    dlgCaja.insertAdjacentHTML('beforeend', `<span class="confeti238" aria-hidden="true">${html}</span>`);
  }
  try {
    if (sonido.ok() && sonido.ctx()) {
      const lista = [523, 659, 784, 1047, 1319];
      for (let suVuelta = 0; suVuelta <= clave; suVuelta++) {
        sonido.nota(lista[suVuelta], suVuelta * 0.09, 0.35, 'triangle', 0.06);
      }
    }
  } catch (error) {}
}

function despideAlComprador(tipo, id) {
  const tendero = busca('.interior .dice b');
  const ultimaVentana = todos('.dlg .dlg-cuerpo').pop();
  if (!tendero || !ultimaVentana) {
    return;
  }
  function escoge(semilla, frases) {
    return frases[Math.floor(azarDe(semilla)() * frases.length)];
  }
  const frase = escoge(
    `voz${id}`,
    tipo === 'com'
      ? [
          'Está en su punto, ¡buen provecho!',
          'De eso ya casi no me queda, ¡buen ojo!',
          'Vuelve pronto, que mañana hay más.',
        ]
      : tipo === 'pin'
        ? ['Con ese color va a deslumbrar.', 'Una sola pasada y queda parejito.']
        : [
            'Buena pieza: de las que todos quieren en un trueque.',
            'Ese me gustaba para mí… pero ya es tuyo.',
            '¡Pieza de colección! Cuídala, que luego vale más.',
          ],
  );
  ultimaVentana.insertAdjacentHTML(
    'beforeend',
    `<p class="voz"><b>${escapa(tendero.textContent)}</b> dice: «${escoge(`mul${tendero.textContent}`, MULETILLAS)} ${frase}»</p>`,
  );
}
