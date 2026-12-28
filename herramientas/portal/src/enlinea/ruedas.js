/* Con cuenta del Mundo en línea, el premio de las ruedas lo sortea el servidor. */
import { daExperiencia } from '../cuenta/progreso.js';
import { claveDeRueda, dichoDeLaRueda, VUELTAS_AL_DIA, vueltasDeHoy } from '../economia/ruedas.js';
import {
  aplicaLoDelServidor,
  conectaConLaNube,
  enPalabras,
  llamaAlServidor,
  subeLaPartida,
  tieneSesion,
} from './nube.js';
import { busca } from '../nucleo/dom.js';
import { consulta } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

/* ---------- ruedas: con cuenta del Mundo en línea, el premio lo sortea el servidor ---------- */
export function giraEnElServidorSiSePuede(datos) {
  const rueda = claveDeRueda(datos.get('en'));
  if (!tieneSesion() || vueltasDeHoy(rueda) >= VUELTAS_AL_DIA) {
    return null;
  }
  return [
    '',
    0,
    'rueda.html',
    rueda === 'arbol'
      ? {
          girar: '1',
        }
      : {
          girar: '1',
          en: rueda,
        },
  ];
}

export function giraEnElServidor() {
  const clave = claveDeRueda(consulta.get('en'));
  const dyn = busca('#rueda-dyn');
  if (dyn) {
    dyn.innerHTML =
      '<p class="centro gira239" role="status">Girando la rueda… el premio lo sortea el servidor para que sea justo.</p>';
  }
  function vuelve(msg, mal, extra) {
    const busqueda = new URLSearchParams();
    if (clave !== 'arbol') {
      busqueda.set('en', clave);
    }
    if (msg) {
      busqueda.set('aviso', msg);
    }
    if (mal) {
      busqueda.set('mal', '1');
    }
    if (extra) {
      for (const dato in extra) {
        busqueda.set(dato, extra[dato]);
      }
    }
    location.replace(`rueda.html?${busqueda.toString()}`);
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
            p_rueda: clave,
          }),
        )
        .then(respuesta => {
          const avance = partida.clasico;
          const cuantos = respuesta.o | 0;
          if (!avance.ruedas || avance.ruedas.d !== claveDelDia()) {
            avance.ruedas = {
              d: claveDelDia(),
              n: {},
            };
          }
          avance.ruedas.n[clave] = respuesta.n;
          if (clave === 'arbol' && respuesta.n >= VUELTAS_AL_DIA) {
            avance.rueda = claveDelDia();
          }
          avance.ruedaRes = cuantos;
          if (cuantos === 7) {
            avance.ruedaGrande = 1;
          }
          const dicho = dichoDeLaRueda(cuantos, respuesta.mp, respuesta.objeto);
          const mensajes = [];
          daExperiencia(2, mensajes);
          aplicaLoDelServidor(ctx, respuesta);
          vuelve(
            [dicho].concat(mensajes).join(' ') +
              (respuesta.quedan > 0
                ? ` Te quedan ${respuesta.quedan} de ${VUELTAS_AL_DIA} vueltas hoy en esta rueda.`
                : ` Ya usaste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda.`),
            0,
            {
              gira: cuantos,
            },
          );
        });
    })
    .catch(error => {
      const mensaje = enPalabras(error);
      if (/3 vueltas/.test(mensaje)) {
        const avance = partida.clasico;
        if (!avance.ruedas || avance.ruedas.d !== claveDelDia()) {
          avance.ruedas = {
            d: claveDelDia(),
            n: {},
          };
        }
        avance.ruedas.n[clave] = VUELTAS_AL_DIA;
        if (clave === 'arbol') {
          avance.rueda = claveDelDia();
        }
        guardaLaPartida();
      }
      vuelve(mensaje, 1);
    });
}

/* al abrir una rueda, el contador de vueltas se alinea con el del servidor (por si giraste en otro dispositivo) */
export function alineaLasVueltas() {
  conectaConLaNube(6000).then(ctx => {
    if (!ctx) {
      return;
    }
    llamaAlServidor(ctx, 'ruedas_hoy').then(
      respuesta => {
        const avance = partida.clasico;
        let cambio = false;
        if (!avance.ruedas || avance.ruedas.d !== claveDelDia()) {
          avance.ruedas = {
            d: claveDelDia(),
            n: {},
          };
        }
        for (const clave in respuesta) {
          if ((respuesta[clave] | 0) > (avance.ruedas.n[clave] | 0)) {
            avance.ruedas.n[clave] = respuesta[clave] | 0;
            cambio = true;
          }
        }
        if (cambio) {
          if (avance.ruedas.n.arbol >= VUELTAS_AL_DIA) {
            avance.rueda = claveDelDia();
          }
          guardaLaPartida();
        }
      },
      () => {},
    );
  });
}
