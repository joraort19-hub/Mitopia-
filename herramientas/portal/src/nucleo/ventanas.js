/* Las ventanas del portal: confirmar, premio, compra y carta de objeto nuevo. */
import { surtido } from '../economia/surtido.js';
import { pideDibujo } from '../mitpet/dibujante.js';
import { busca, escapa, signo, todos } from './dom.js';
import { intenta } from './intenta.js';
import { azarDe, miles } from './numeros.js';
import { cuerpo, DATOS, nombreDeRango, QUIETO, sinMovimiento } from './pagina.js';
import CON_DIBUJO_PROPIO from '../datos/dibujo-propio.json' with { type: 'json' };
import { dibujoDeCerca, icono, nivelPorNombre, pedazoDe, RAREZAS } from '../partida/objetos.js';
import { sonido } from '../sonido/efectos.js';

export function ventanaDePedazo(id) {
  const comida = DATOS.com[id];
  const pedazo = pedazoDe(id);
  if (comida && pedazo) {
    ventana({
      titulo: pedazo.tier >= 3 ? `¡¡Pedazo ${RAREZAS[pedazo.tier].toLowerCase()}!!` : '¡Te tocó un pedazo!',
      icono: icono('com', id, 76),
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

export function ventana(opciones) {
  const recuadro = document.createElement('div');
  recuadro.className = 'dlg';
  recuadro.setAttribute('role', 'dialog');
  recuadro.setAttribute('aria-modal', 'true');
  recuadro.setAttribute('aria-label', opciones.titulo);
  const ten = busca('.interior .ten');
  recuadro.innerHTML = `<div class="dlg-caja">${ten && opciones.asoma !== false ? `<span class="asoma" style="--ten:${getComputedStyle(ten).getPropertyValue('--ten')}"></span>` : ''}<div class="dlg-cab">${escapa(opciones.titulo)}<button type="button" aria-label="Cerrar">${signo('cerrar')}</button></div><div class="dlg-cuerpo">${opciones.html || ''}${opciones.icono ? `<div class="marco-obj"${opciones.tipo ? ` data-t="${opciones.tipo}"` : ''}>${opciones.icono}</div>` : ''}${opciones.nombre ? `<b style="font:600 var(--t3) var(--red)">${escapa(opciones.nombre)}</b>` : ''}${opciones.precio != null ? `<div style="font:700 var(--t3) var(--red);color:#7a5b00">${miles(opciones.precio)} MP</div>` : ''}<p>${escapa(opciones.texto || '')}</p>${opciones.pie || ''}</div><div class="dlg-pie"></div></div>`;
  const dlgPie = busca('.dlg-pie', recuadro);
  function cierra() {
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

export function ventanaDeCompra(tipo, id) {
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : tipo === 'com' ? DATOS.com : DATOS.pin)[id];
  if (objeto) {
    const lista = tipo === 'pin' ? ['Ir a la fuente', 'fuente.html'] : ['Ir a la mochila', 'mochila.html'];
    const ten = busca('.interior .ten');
    if (ten) {
      ten.style.setProperty('--k', 4);
      ten.classList.add('brinca');
      setTimeout(() => {
        ten.style.setProperty('--k', 1);
      }, 1100);
    }
    ventana({
      titulo: '¡Comprado!',
      html: `<div class="bolsa" style="margin-top:40px"><i></i>${icono(tipo, id, 64)}</div>`,
      nombre: objeto[0],
      texto: 'Ya está en tu mochila.',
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
    confeti();
  }
  intenta(() => {
    despideAlComprador(tipo, id);
  });
  intenta(() => {
    brillaPorRareza(nivelDeRareza(tipo, id), tipo === 'acc' ? DATOS.acc[id][3] : '');
  });
}

export function fraseDelObjeto(tipo, id, objeto) {
  const azar = azarDe(`ficha${id}`);
  function escoge(frases) {
    return frases[Math.floor(azar() * frases.length)];
  }
  const nombre = objeto[0];
  if (tipo === 'com') {
    return escoge([
      `Dicen que ${nombre} sabe mejor si se comparte.`,
      `La receta de ${nombre} pasó de abuelas a nietas por generaciones.`,
      `Con ${nombre} en la mochila, ningún viaje se hace largo.`,
      `Quien prueba ${nombre} siempre vuelve por más.`,
    ]);
  }
  if (tipo === 'pin') {
    return escoge([
      `Un solo trazo del ${nombre} y la Piscina Arcoíris hace el resto.`,
      'Pincelito tardó una estación entera en mezclar este color.',
      `Dicen que el ${nombre} guarda un poquito de arcoíris en las cerdas.`,
    ]);
  }
  const html = objeto[4] && DATOS.reg[objeto[4][0]] ? DATOS.reg[objeto[4][0]][0] : '';
  const nivel = nivelPorNombre(objeto[3]);
  return (
    (html
      ? `${escoge([`Hecho a mano por artesanos de ${html}.`, `En ${html} lo usan en los días de fiesta.`, `Un recuerdo de ${html} que no se consigue en ningún otro lugar.`])} `
      : '') +
    escoge(
      nivel >= 4
        ? [
            'Cuentan que solo existen unos cuantos en todo Mitopía.',
            'Quien lo consigue entra en las leyendas del Gran Árbol.',
          ]
        : nivel >= 3
          ? ['Kiko lo encontró al final de un arcoíris nocturno.', 'Brilla un poquito cuando nadie lo ve.']
          : nivel >= 2
            ? ['No es fácil de encontrar: cuídalo bien.', 'A los coleccionistas les encanta.']
            : [
                'Sencillo y con mucho encanto.',
                'Un clásico que nunca pasa de moda.',
                'Perfecto para empezar una colección.',
              ],
    )
  );
}

export function ventanaDeCerca(tipo, id) {
  const objeto = (tipo === 'acc' ? DATOS.acc || {} : tipo === 'com' ? DATOS.com : DATOS.pin)[id];
  if (objeto) {
    const tier =
      tipo === 'acc'
        ? nivelPorNombre(objeto[3])
        : (
            pedazoDe(id) || {
              tier: 0,
            }
          ).tier;
    ventana({
      titulo: objeto[0],
      asoma: false,
      html: `<div class="cerca" data-rz="${tier}">${tipo === 'acc' ? dibujoDeCerca(id, 224) : icono(tipo, id, 224)}</div>`,
      texto: '',
      pie: `<p><span class="rz rz${tier}">${tipo === 'acc' ? escapa(objeto[3]) : RAREZAS[tier] || 'Normal'}</span>${tipo === 'acc' ? ` · ${escapa(nombreDeRango(objeto[1]))}` : ''}</p><p class="ficha">«${escapa(fraseDelObjeto(tipo, id, objeto))}»</p>`,
      botones: [
        {
          txt: 'Para qué sirve',
          cls: 'azul',
          href: surtido.ficha(tipo, id),
        },
        {
          txt: 'Cerrar',
          cls: 'gris',
        },
      ],
    });
  }
  if (tipo !== 'pin' && tipo !== 'com' && (tipo !== 'acc' || !CON_DIBUJO_PROPIO[id])) {
    agrandaElDibujo(tipo, id, todos('.dlg .dlg-cuerpo').pop());
  }
}

export function vuelaALaMochila() {
  const dlgCuerpoComprado = busca('.dlg-cuerpo.comprado');
  const ico = dlgCuerpoComprado && busca('.marco-obj .ico', dlgCuerpoComprado);
  const aPildora = busca('#jugador a.pildora[href="mochila.html"]');
  const cercano = dlgCuerpoComprado && dlgCuerpoComprado.closest('.dlg');
  if (!!ico && !!aPildora && !!cercano && !QUIETO) {
    cercano.addEventListener(
      'click',
      evento => {
        if (!!evento.target.closest('button') || evento.target === cercano) {
          const recuadro = ico.getBoundingClientRect();
          const deLaPildora = aPildora.getBoundingClientRect();
          const elemento = ico.cloneNode(true);
          elemento.classList.add('vuela');
          elemento.style.left = `${recuadro.left}px`;
          elemento.style.top = `${recuadro.top}px`;
          cuerpo.appendChild(elemento);
          requestAnimationFrame(() => {
            elemento.style.transform = `translate(${deLaPildora.left - recuadro.left}px,${deLaPildora.top - recuadro.top}px) scale(.25)`;
            elemento.style.opacity = '.2';
          });
          setTimeout(() => {
            elemento.remove();
            aPildora.classList.add('sube');
          }, 650);
        }
      },
      {
        once: true,
        capture: true,
      },
    );
  }
}

const MULETILLAS = ['¡Ay, corazón!', 'Mira nomás,', '¡Órale!', 'Fíjate que', '¡Qué buen gusto!', 'Anda, anda,'];

/* ---------- carta de objeto nuevo con brillo por rareza ---------- */

export function nivelDeRareza(tipo, id) {
  if (tipo === 'acc') {
    const accesorio = (DATOS.acc || {})[id];
    if (!accesorio) {
      return 0;
    }
    const texto = String(accesorio[3] || '');
    if (/Legend|nico/.test(texto)) {
      return 4;
    } else if (/Muy raro|Súper|Mega|Ultra|Mágico/.test(texto)) {
      return 3;
    } else if (/Raro/.test(texto)) {
      return 2;
    } else if (/Poco/.test(texto)) {
      return 1;
    } else {
      return 0;
    }
  }
  if (tipo === 'com') {
    const pedazo = pedazoDe(id);
    if (pedazo) {
      return Math.min(4, pedazo.tier);
    }
    const cuantos = (DATOS.com[id] || [])[5] | 0;
    if (cuantos >= 4000) {
      return 2;
    } else if (cuantos >= 3000) {
      return 1;
    } else {
      return 0;
    }
  }
  if (tipo === 'pin') {
    const precio = ((DATOS.pin || {})[id] || [])[1] | 0;
    if (precio >= 300000) {
      return 4;
    } else if (precio >= 150000) {
      return 3;
    } else if (precio >= 60000) {
      return 2;
    } else if (precio >= 20000) {
      return 1;
    } else {
      return 0;
    }
  }
  return 0;
}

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
  const obj = busca('.bolsa,.marco-obj', dlgCuerpo);
  if (obj) {
    obj.insertAdjacentHTML('afterbegin', '<span class="rayos238" aria-hidden="true"></span>');
  }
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

function agrandaElDibujo(tipo, id, donde) {
  if (!donde) {
    return;
  }
  pideDibujo({
    tipo: 'objeto',
    t: tipo,
    k: id,
  }).then(respuesta => {
    if (!respuesta || !donde.isConnected) {
      return;
    }
    const recuadro = document.createElement('div');
    recuadro.className = 'cerca-v';
    recuadro.innerHTML = respuesta;
    const svg = busca('svg', recuadro);
    if (!svg) {
      return;
    }
    donde.insertBefore(recuadro, donde.firstChild);
    try {
      const elemento = svg.querySelector('g') || svg;
      const caja = elemento.getBBox();
      if (caja.width > 2 && caja.height > 2) {
        const margen = Math.max(caja.width, caja.height) * 0.12;
        svg.setAttribute(
          'viewBox',
          `${caja.x - margen} ${caja.y - margen} ${caja.width + margen * 2} ${caja.height + margen * 2}`,
        );
      }
    } catch (error) {}
    svg.setAttribute('width', '256');
    svg.setAttribute('height', '256');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Dibujo ampliado');
    const marcoObj = busca('.marco-obj', donde);
    if (marcoObj) {
      marcoObj.hidden = true;
    }
  });
}

function despideAlComprador(tipo, id) {
  const elemento = busca('.interior .dice b');
  const ultimaVentana = todos('.dlg .dlg-cuerpo').pop();
  if (ultimaVentana) {
    ultimaVentana.classList.add('comprado');
  }
  if (!elemento || !ultimaVentana) {
    return;
  }
  function escoge(semilla, frases) {
    return frases[Math.floor(azarDe(semilla)() * frases.length)];
  }
  const frase = escoge(
    `voz${id}`,
    tipo === 'com'
      ? [
          'Recién hecho, para que te lo comas calientito.',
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
    `<p class="voz"><b>${escapa(elemento.textContent)}:</b> ${escoge(`mul${elemento.textContent}`, MULETILLAS)} «${frase}»</p>`,
  );
}
