/* Las ruedas de la suerte giran sin salir de la página y el premio sale en una ventana. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { claveDeRueda, dichoDeLaRueda, premiosDeEstaRueda, RUEDAS, VUELTAS_AL_DIA, vueltasDeHoy } from './ruedas.js';
import {
  aplicaLoDelServidor,
  conectaConLaNube,
  enPalabras,
  llamaAlServidor,
  subeLaPartida,
  tieneSesion,
} from '../enlinea/nube.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { hazAccion } from '../nucleo/registro.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { icono } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

/* ---------- ruedas: girar sin salir de la página ---------- */
export let laRueda = null;

export function ponLaRueda(valor) {
  laRueda = valor;
}

let girando = 0;
const CASILLAS = [0, 1, 2, 3, 4, 5, 0, 1, 2, 6, 4, 7];

function pintaLasMonedas() {
  todos('a.pildora[href="banco.html"]').forEach(elemento => {
    elemento.innerHTML = `<span class="moneda"></span>${miles(partida.coins)}`;
  });
  todos('.barra-piel a[href="banco.html"] b').forEach(elemento => {
    elemento.textContent = `${miles(partida.coins)} MP`;
  });
}

function pintaElBoton(rueda) {
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn) {
    return;
  }
  const quedan = VUELTAS_AL_DIA - vueltasDeHoy(rueda);
  const claves = Object.keys(RUEDAS).filter(clave => clave !== rueda && vueltasDeHoy(clave) < VUELTAS_AL_DIA);
  ruedaDyn.innerHTML =
    (quedan > 0
      ? `<p><a class="btn grande verde-b" href="rueda.html?accion=rueda${rueda === 'arbol' ? '' : `&en=${rueda}`}">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>${quedan} de ${VUELTAS_AL_DIA}</b> vueltas hoy en esta rueda.</p>`
      : `<p>Ya diste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda. ¡Vuelve mañana!</p>`) +
    (claves.length
      ? `<p class="mini">Cada rueda tiene sus propias vueltas. También puedes girar: ${claves.map(clave => `<a href="${RUEDAS[clave][1]}">${RUEDAS[clave][0]}</a> (${VUELTAS_AL_DIA - vueltasDeHoy(clave)})`).join(' · ')}</p>`
      : '');
}

function fotoDeLaMochila() {
  const tabla = {};
  for (const clave in partida.inv || {}) {
    tabla[`com:${clave}`] = partida.inv[clave] | 0;
  }
  for (const brushe in partida.brushes || {}) {
    tabla[`pin:${brushe}`] = partida.brushes[brushe] | 0;
  }
  return tabla;
}

function loNuevo(antes) {
  const ahora = fotoDeLaMochila();
  for (const clave in ahora) {
    if ((ahora[clave] | 0) > (antes[clave] | 0)) {
      return clave;
    }
  }
  return null;
}

function ensenaElPremio(casilla, obj, msg, clave, monto) {
  const lista = [
    '¡Ganaste Mitopuntos!',
    '¡Ganaste Mitopuntos!',
    '¡Te tocó algo de comer!',
    '¡Ganaste Mitopuntos!',
    '¡Uy, nada esta vez!',
    '¡Te tocó un pincel!',
    '¡¡Muchos Mitopuntos!!',
    '¡¡PREMIO MAYOR!!',
  ];
  const partes = obj ? obj.split(':') : null;
  let dibujo;
  let nom;
  const bts = [
    {
      txt: 'Seguir',
      cls: '',
    },
  ];
  const quedan = VUELTAS_AL_DIA - vueltasDeHoy(clave);
  if (partes && DATOS[partes[0]] && DATOS[partes[0]][partes[1]]) {
    dibujo = icono(partes[0], partes[1], 96);
    nom = DATOS[partes[0]][partes[1]][0];
    bts.push(
      partes[0] === 'com'
        ? {
            txt: 'Ir a la mochila',
            cls: 'verde-b',
            href: 'mochila.html',
          }
        : {
            txt: 'Ir a la Piscina Arcoíris',
            cls: 'verde-b',
            href: 'fuente.html',
          },
    );
  } else if (casilla === 4) {
    dibujo = `<span class="nada245" aria-hidden="true">${signo('nube')}</span>`;
    nom = 'Mañana tendrás más suerte';
  } else {
    dibujo = `<span class="mpm245${monto >= 50000 ? ' bolsa' : monto >= 25000 ? ' pila' : ''}" aria-hidden="true"><span class="moneda"></span></span>`;
    nom = `${miles(monto)} Mitopuntos`;
  }
  if (quedan > 0) {
    bts.push({
      txt: 'Girar otra vez',
      cls: 'azul',
      fn: function () {
        setTimeout(() => {
          const elemento = busca('#rueda-dyn a[href*="accion=rueda"]');
          if (elemento) {
            elemento.click();
          }
        }, 60);
      },
    });
  }
  ventana({
    titulo: lista[casilla] || '¡Premio!',
    icono: dibujo,
    nombre: nom,
    texto: msg,
    tipo: 'rueda',
    html: `<span class="rz245 rueda245">${escapa((RUEDAS[clave] || ['Rueda'])[0])}</span>`,
    botones: bts,
  });
}

function giraHasta(casilla) {
  const lista = CASILLAS.map((una, indice) => {
    if (una === casilla) {
      return indice;
    } else {
      return -1;
    }
  }).filter(cada => cada >= 0);
  if (laRueda && lista.length) {
    return laRueda.gira(lista[Math.floor(Math.random() * lista.length)], 4200);
  } else {
    return Promise.resolve();
  }
}

function laRuedaFallo(texto, rueda, otraVez) {
  pintaElBoton(rueda);
  ventana({
    titulo: 'La rueda no pudo girar',
    icono: `<span class="nada245" aria-hidden="true">${signo('nube')}</span>`,
    texto: texto,
    botones: (otraVez
      ? [
          {
            txt: 'Reintentar',
            cls: 'verde-b',
            fn: function () {
              giraSinSalir(rueda);
            },
          },
        ]
      : []
    ).concat([
      {
        txt: 'Entendido',
        cls: '',
      },
    ]),
  });
}

function giraSinSalir(rueda, elemento) {
  if (girando) {
    return;
  }
  girando = 1;
  if (elemento) {
    elemento.classList.add('girando245');
    elemento.setAttribute('aria-disabled', 'true');
    elemento.textContent = 'Girando…';
  }
  function fin() {
    girando = 0;
  }
  if (!tieneSesion()) {
    const antes = fotoDeLaMochila();
    const mensajes = [];
    const busqueda = new URLSearchParams(`accion=rueda${rueda === 'arbol' ? '' : `&en=${rueda}`}`);
    const resultado = hazAccion('rueda', busqueda, mensajes);
    if (resultado[1]) {
      laRuedaFallo(resultado[0], rueda);
      fin();
      return;
    }
    guardaLaPartida();
    const ruedaRes = partida.clasico.ruedaRes | 0;
    const objeto = loNuevo(antes);
    pintaLasMonedas();
    giraHasta(ruedaRes, rueda).then(() => {
      pintaElBoton(rueda);
      ensenaElPremio(
        ruedaRes,
        objeto,
        [resultado[0]].concat(mensajes).join(' '),
        rueda,
        premiosDeEstaRueda()[ruedaRes],
      );
      fin();
    });
    return;
  }
  conectaConLaNube()
    .then(ctx => {
      if (!ctx) {
        throw new Error(
          'No se pudo conectar con el Mundo en línea. Las ruedas necesitan conexión para que el premio sea justo; intenta de nuevo en un momento.',
        );
      }
      return subeLaPartida(ctx)
        .then(() =>
          llamaAlServidor(ctx, 'rueda_girar', {
            p_rueda: rueda,
          }),
        )
        .then(respuesta => {
          const avance = partida.clasico;
          const cuantos = respuesta.o | 0;
          const mensajes = [];
          if (!avance.ruedas || avance.ruedas.d !== claveDelDia()) {
            avance.ruedas = {
              d: claveDelDia(),
              n: {},
            };
          }
          avance.ruedas.n[rueda] = respuesta.n;
          if (rueda === 'arbol' && respuesta.n >= VUELTAS_AL_DIA) {
            avance.rueda = claveDelDia();
          }
          avance.ruedaRes = cuantos;
          if (cuantos === 7) {
            avance.ruedaGrande = 1;
          }
          const dicho = dichoDeLaRueda(cuantos, respuesta.mp, respuesta.objeto);
          daExperiencia(2, mensajes);
          aplicaLoDelServidor(ctx, respuesta);
          pintaLasMonedas();
          const texto = cuantos === 2 ? `com:${respuesta.objeto}` : cuantos === 5 ? `pin:${respuesta.objeto}` : null;
          return giraHasta(cuantos, rueda).then(() => {
            pintaElBoton(rueda);
            ensenaElPremio(
              cuantos,
              texto,
              [dicho].concat(mensajes).join(' ') +
                (respuesta.quedan > 0
                  ? ` Te quedan ${respuesta.quedan} de ${VUELTAS_AL_DIA} vueltas hoy en esta rueda.`
                  : ` Ya usaste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda.`),
              rueda,
              respuesta.mp,
            );
            fin();
          });
        });
    })
    .catch(error => {
      const texto = enPalabras(error);
      if (/3 vueltas/.test(texto)) {
        const avance = partida.clasico;
        if (!avance.ruedas || avance.ruedas.d !== claveDelDia()) {
          avance.ruedas = {
            d: claveDelDia(),
            n: {},
          };
        }
        avance.ruedas.n[rueda] = VUELTAS_AL_DIA;
        if (rueda === 'arbol') {
          avance.rueda = claveDelDia();
        }
        guardaLaPartida();
      }
      fin();
      laRuedaFallo(texto, rueda, !/3 vueltas/.test(texto));
    });
}

export function escuchaElBoton() {
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn || ruedaDyn.dataset.v245) {
    return;
  }
  ruedaDyn.dataset.v245 = '1';
  ruedaDyn.addEventListener('click', evento => {
    const cercano = evento.target.closest && evento.target.closest('a[href*="accion=rueda"]');
    if (!cercano || !cuentaId) {
      return;
    }
    evento.preventDefault();
    const direccion = new URL(cercano.href, location.href);
    giraSinSalir(claveDeRueda(direccion.searchParams.get('en')), cercano);
  });
}
