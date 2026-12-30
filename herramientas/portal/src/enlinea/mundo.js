/* Con cuenta del Mundo en línea, el servidor decide los premios del mundo vivo; aquí se piden y se copian en la partida
   para que todo se pinte igual que sin conexión. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import TIERRA_DE_JUEGO from '../datos/tierra-de-juego.json' with { type: 'json' };
import { estatuaDelPerfil, estatuasDeLaPlaza } from './estatuas.js';
import {
  aplicaLoDelServidor,
  conectaConLaNube,
  enPalabras,
  llamaAlServidor,
  subeLaPartida,
  tieneSesion,
} from './nube.js';
import { esHoraDorada, nivelDeFama, NIVELES_DE_FAMA } from '../mundo/fama.js';
import { fiestaDeHoy, FIESTAS } from '../mundo/fiestas.js';
import { CAPITULOS } from '../mundo/misterio.js';
import { DESEOS } from '../mundo/noches.js';
import { pintaLoDeHoyPorAqui } from '../mundo/por-aqui.js';
import { mundoVivo, repintaElMundo, VIAJEROS } from '../mundo/vivo.js';
import { avisaJunto, muestraLosAvisos } from '../nucleo/avisos.js';
import { vuelveA } from '../nucleo/direccion.js';
import { signo } from '../nucleo/dom.js';
import { masMitopuntos, miles } from '../nucleo/numeros.js';
import { conLugar, consulta, CUAL, cuerpo, PAGINA, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, zonaHoraria } from '../nucleo/tiempo.js';
import { nombreDeComida } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { vigente } from '../pociones/estado.js';

export function elMundo() {
  return mundoVivo();
}

export function mundoActivo() {
  const mundo = elMundo();
  return tieneSesion() && !!mundo.srv && !!mundo.srv.u;
}

/* ---------- el estado del servidor se copia en la partida (c.clasico.m240) para que todo se pinte igual ---------- */
function ponElEstado(est) {
  if (!est || !est.migrado) {
    return false;
  }
  const mundo = elMundo();
  function foto() {
    return JSON.stringify([
      mundo.fama,
      mundo.famaN,
      mundo.vis,
      mundo.fi,
      mundo.noche,
      mundo.mis,
      mundo.col,
      mundo.tit,
      mundo.estatua,
      Object.keys((partida.clasico.m237 || {}).hz || {}).length,
      Object.keys(partida.clasico.visTie || {}).length,
    ]);
  }
  const antes = foto();
  ['fama', 'famaN', 'visD', 'propD', 'jueD', 'vis', 'fi', 'mis', 'col'].forEach(clave => {
    mundo[clave] = est[clave] && typeof est[clave] === 'object' && !Array.isArray(est[clave]) ? est[clave] : {};
  });
  mundo.noche = est.noche || '';
  mundo.tit = est.tit || '';
  mundo.estatua = est.estatua !== false;
  const vida = (partida.clasico.m237 ||= {});
  vida.hz = vida.hz || {};
  for (const clave in est.hz || {}) {
    vida.hz[clave] ||= est.hz[clave];
  }
  const visitas = (partida.clasico.visTie ||= {});
  for (const tierra in est.tierras || {}) {
    if (!((visitas[tierra] | 0) > 0)) {
      visitas[tierra] = 1;
    }
  }
  guardaLaPartida();
  return antes !== foto();
}

function cargaParaMudar() {
  const mundo = elMundo();
  return {
    fama: mundo.fama,
    famaN: mundo.famaN,
    visD: mundo.visD,
    propD: mundo.propD,
    jueD: mundo.jueD,
    vis: mundo.vis,
    fi: mundo.fi,
    noche: mundo.noche || '',
    mis: mundo.mis,
    col: mundo.col,
    tit: mundo.tit || '',
    hz: (partida.clasico.m237 || {}).hz || {},
    tierras: partida.clasico.visTie || {},
  };
}

/* Lo que llegó del servidor cambia lo que se ve del mundo en esta página. */
function repinta() {
  repintaElMundo();
  pintaLoDeHoyPorAqui();
}

/* avisos de premios que manda el servidor */
function avisosDelServidor(respuesta) {
  (respuesta.avisos || []).forEach(aviso => {
    if (aviso.t === 'nivel') {
      avisaJunto(
        signo('estrella'),
        `¡Ya eres ${NIVELES_DE_FAMA[aviso.nivel][1].toLowerCase()} ${conLugar('en', aviso.k)}!`,
        aviso.nivel === 4
          ? `Ganaste el título «Leyenda ${conLugar('de', aviso.k)}».`
          : 'Te conocen cada vez más por aquí.',
        masMitopuntos(aviso.mp),
      );
    } else if (aviso.t === 'propina') {
      avisaJunto(
        signo('sol'),
        `Hora dorada ${conLugar('en', aviso.k)}`,
        'Es la mejor hora del día aquí: tu fama vale el doble y te dieron una propina.',
        masMitopuntos(aviso.mp),
      );
    } else if (aviso.t === 'guardian') {
      avisaJunto(
        signo('arbol'),
        '¡El Gran Árbol florece!',
        'Plantaste la semilla dorada. Ganaste el título «Guardián del Gran Árbol».',
        masMitopuntos(aviso.mp),
      );
    }
  });
}

/* al cargar: migración única, estado del servidor y la fama del día */
function arrancaElMundo() {
  if (!tieneSesion() || !cuentaId) {
    return;
  }
  const mundo = elMundo();
  const pend = consulta.get('m241');
  conectaConLaNube(9000)
    .then(ctx => {
      if (!ctx) {
        if (pend) {
          vuelveA(null, 'No se pudo conectar con el Mundo en línea. Inténtalo de nuevo en un momento.', 1);
        }
        return;
      }
      const paso =
        mundo.srv && mundo.srv.u === ctx.yo.id
          ? Date.now() - (+sessionStorage.getItem('m241t') || 0) < 30000 &&
            !pend &&
            !{
              mundo: 1,
              misterio: 1,
              coleccion: 1,
            }[cuerpo.dataset.pagina]
            ? Promise.resolve(null)
            : llamaAlServidor(ctx, 'mundo_estado')
          : mudaElMundo(ctx);
      return paso
        .then(est => {
          if (est && !est.migrado) {
            return mudaElMundo(ctx);
          }
          return est;
        })
        .then(est => {
          if (est) {
            try {
              sessionStorage.setItem('m241t', String(Date.now()));
            } catch (error) {}
            if (est.migrado) {
              mundo.srv = {
                u: ctx.yo.id,
                d: claveDelDia(),
              };
              const cambio = ponElEstado(est);
              if (cambio && !pend) {
                repinta();
              }
            }
          }
          if (!mundoActivo()) {
            return;
          }
          if (pend) {
            return hazLoPendiente(ctx, pend);
          }
          return mandaElTonico(ctx).then(() => famaEnElServidor(ctx));
        });
    })
    .catch(error => {
      console.warn('Mitopía mundo:', enPalabras(error));
      if (pend) {
        vuelveA(null, enPalabras(error), 1);
      }
    });
}

function mudaElMundo(ctx) {
  function sigue() {
    return llamaAlServidor(ctx, 'mundo_migrar', {
      p_datos: cargaParaMudar(),
      p_tz: zonaHoraria(),
    });
  }
  return sigue().catch(error => {
    if (/guarda tu partida/.test(enPalabras(error))) {
      return subeLaPartida(ctx).then(sigue);
    }
    throw error;
  });
}

/* solo se sube la partida antes cuando el servidor va a poner un premio en ella (así no choca con otras cosas de la página) */
function cruzaNivel(tierra, puntos) {
  const mundo = elMundo();
  const fiesta = fiestaDeHoy();
  if (!TIERRAS[tierra]) {
    return false;
  }
  puntos *= fiesta && fiesta[5] === tierra ? 2 : 1;
  return nivelDeFama((mundo.fama[tierra] | 0) + puntos) > (mundo.famaN[tierra] | 0);
}

function traePremio(accion) {
  const mundo = elMundo();
  const hoy = claveDelDia();
  if (accion[0] === 'visita') {
    return (
      (esHoraDorada(accion[1]) && mundo.propD[accion[1]] !== hoy) ||
      (mundo.visD[accion[1]] !== hoy && cruzaNivel(accion[1], esHoraDorada(accion[1]) ? 20 : 10))
    );
  }
  if (accion[0] === 'juego') {
    return cruzaNivel(TIERRA_DE_JUEGO[accion[1]], 6);
  }
  if (accion[0] === 'hallazgo') {
    return cruzaNivel(accion[1].split('-')[0], 15);
  }
  return true;
}

/* «Capa al Viento» y «Eclipse Dorado» cambian la fama, y la fama la lleva el servidor: se le avisa una vez de cada una. */
function mandaElTonico(ctx) {
  const tonico = vigente('capa') || vigente('eclipse');
  if (!tonico || tonico.anotado) return Promise.resolve();
  return subeLaPartida(ctx)
    .then(() =>
      llamaAlServidor(ctx, 'mundo_accion', {
        p_accion: 'pocion',
        p_arg: tonico.t ? `${tonico.p}:${tonico.t}` : tonico.p,
        p_tz: zonaHoraria(),
      }),
    )
    .then(respuesta => {
      aplicaLoDelServidor(ctx, respuesta);
      tonico.anotado = 1;
      guardaLaPartida();
    })
    .catch(error => {
      /* Sin el tónico, la visita de hoy cuenta igual. */
      console.warn('Mitopía mundo:', enPalabras(error));
    });
}

function famaEnElServidor(ctx) {
  const mundo = elMundo();
  const hoy = claveDelDia();
  const lista = [];
  if (TIERRA && (mundo.visD[TIERRA] !== hoy || (esHoraDorada(TIERRA) && mundo.propD[TIERRA] !== hoy))) {
    lista.push(['visita', TIERRA]);
  }
  if (PAGINA === 'juego' && TIERRA_DE_JUEGO[CUAL] && mundo.jueD[CUAL] !== hoy) {
    lista.push(['juego', CUAL]);
  }
  if (!lista.length) {
    return Promise.resolve();
  }
  function hazlo() {
    const accion = lista.shift();
    if (!accion) {
      return Promise.resolve();
    }
    return (traePremio(accion) ? subeLaPartida(ctx) : Promise.resolve())
      .then(() =>
        llamaAlServidor(ctx, 'mundo_accion', {
          p_accion: accion[0],
          p_arg: accion[1],
          p_tz: zonaHoraria(),
        }),
      )
      .then(respuesta => {
        aplicaLoDelServidor(ctx, respuesta);
        ponElEstado(respuesta.estado);
        avisosDelServidor(respuesta);
        pendiente = 1;
        return hazlo();
      });
  }
  let pendiente = 0;
  return hazlo()
    .then(() => {
      if (pendiente) {
        repinta();
        muestraLosAvisos();
      }
    })
    .catch(error => {
      console.warn('Mitopía mundo:', enPalabras(error));
    });
}

/* ---------- las acciones del mundo vivo pasan por el servidor ---------- */
const ACCIONES_DEL_SERVIDOR = {
  visita240: ['viajero', 'k'],
  estrella240: ['estrella'],
  fiesta240: ['fiesta'],
  misterio240: ['misterio', 'cap'],
  plantar240: ['plantar'],
  coleccion240: ['coleccion', 'n'],
  titulo240: ['titulo', 't'],
  estatua241: ['estatua', 'v'],
};

export function guardaEnElMundo(datos, mensajes, clave) {
  if (!mundoActivo()) {
    return null;
  }
  if (clave === 'plantar240' && PAGINA !== 'isla') {
    return ['La semilla se planta junto al Gran Árbol, en el Centro de Mitopía.', 1];
  }
  let arg = ACCIONES_DEL_SERVIDOR[clave][1] ? String(datos.get(ACCIONES_DEL_SERVIDOR[clave][1]) || '') : '';
  if (clave === 'misterio240') {
    arg = `${datos.get('cap')}:${datos.get('r')}`;
  }
  return [
    'Un momento… lo estamos guardando en el Mundo en línea.',
    0,
    null,
    {
      m241: clave,
      m241a: arg,
    },
  ];
}

function hazLoPendiente(ctx, clave) {
  const accion = ACCIONES_DEL_SERVIDOR[clave];
  if (!accion) {
    return;
  }
  const arg = consulta.get('m241a') || '';
  const msgs = [];
  return (accion[0] === 'estatua' ? Promise.resolve() : subeLaPartida(ctx))
    .then(() =>
      llamaAlServidor(ctx, 'mundo_accion', {
        p_accion: accion[0],
        p_arg: arg,
        p_tz: zonaHoraria(),
      }),
    )
    .then(respuesta => {
      aplicaLoDelServidor(ctx, respuesta);
      ponElEstado(respuesta.estado);
      avisosDelServidor(respuesta);
      if (respuesta.xp) {
        daExperiencia(respuesta.xp, msgs);
      }
      const texto = mensajeDe(clave, arg, respuesta);
      vuelveA(null, [texto].concat(msgs).join(' '), 0);
    })
    .catch(error => {
      vuelveA(null, enPalabras(error), 1);
    });
}

function mensajeDe(clave, arg, respuesta) {
  const com = respuesta.objeto ? nombreDeComida(respuesta.objeto) : '';
  if (clave === 'visita240') {
    const viajero = VIAJEROS[respuesta.viajero | 0] || VIAJEROS[0];
    return `${viajero[1]}, ${viajero[2]}: «${viajero[3]}» Te regaló ${com} y 1,500 MP.${respuesta.fama ? ` (+${respuesta.fama} de fama)` : ''}`;
  }
  if (clave === 'estrella240') {
    return `Pediste un deseo: «${DESEOS[Math.floor(Math.random() * DESEOS.length)]}». La estrella te dejó 3,000 MP.`;
  }
  if (clave === 'fiesta240') {
    const fiesta = FIESTAS.filter(fiesta => fiesta[0] === respuesta.fiesta)[0];
    return `¡Feliz ${fiesta ? fiesta[1] : 'fiesta'}! Recibiste 2 × ${com} y 5,000 MP.`;
  }
  if (clave === 'misterio240') {
    const capitulo = CAPITULOS[respuesta.cap | 0];
    return `¡Capítulo resuelto: «${capitulo[0]}»! Ganaste 10,000 MP.${(respuesta.cap | 0) === 3 ? ' Ya puedes llevar la semilla al Gran Árbol.' : ''}`;
  }
  if (clave === 'plantar240') {
    return `Plantaste la semilla dorada junto a las raíces. El Gran Árbol se llena de flores doradas y las nueve tierras lo ven brillar desde lejos. Ganaste 50,000 MP, 3 × ${com} y el título «Guardián del Gran Árbol».`;
  }
  if (clave === 'coleccion240') {
    return `¡Gran Colección nivel ${respuesta.nivel}! Ganaste ${miles(respuesta.mp)} MP${respuesta.nivel === 'bronce' ? ' y tu estatua ya está en la Plaza, a la vista de todos.' : '.'}`;
  }
  if (clave === 'titulo240') {
    if (arg) {
      return `Ahora tu título es «${MITOPIA_VOZ.conArticulos(arg)}».`;
    } else {
      return 'Quitaste tu título.';
    }
  }
  if (clave === 'estatua241') {
    if (arg === '1') {
      return 'Tu estatua vuelve a estar en la Plaza.';
    } else {
      return 'Guardaste tu estatua: ya no sale en la Plaza.';
    }
  }
  return 'Listo.';
}

/* un secreto nuevo de los mapas también se guarda en el servidor (y da fama allá) */
export function hallazgoEnElServidor(mapa) {
  conectaConLaNube(8000)
    .then(ctx => {
      if (!ctx) {
        return;
      }
      return (traePremio(['hallazgo', mapa]) ? subeLaPartida(ctx) : Promise.resolve())
        .then(() =>
          llamaAlServidor(ctx, 'mundo_accion', {
            p_accion: 'hallazgo',
            p_arg: mapa,
            p_tz: zonaHoraria(),
          }),
        )
        .then(respuesta => {
          aplicaLoDelServidor(ctx, respuesta);
          ponElEstado(respuesta.estado);
          avisosDelServidor(respuesta);
          muestraLosAvisos();
        });
    })
    .catch(error => {
      console.warn('Mitopía mundo:', enPalabras(error));
    });
}

/* ---------- enganches ---------- */
export function conectaElMundo() {
  if (cuentaId && partida) {
    arrancaElMundo();
    estatuasDeLaPlaza();
    estatuaDelPerfil();
  }
}
