/* El trato entre las páginas y los juegos 3D: abrirlos, decirles con quién se juega y anotar el resultado. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { visita } from '../cuenta/visita.js';
import { medidor } from '../economia/medidor.js';
import { pintaLaBarra, ponElReloj } from '../marco/barra.js';
import { catalogoCompleto } from '../marco/buscador.js';
import { pintaLosRetratos, retrato } from '../mitpet/retrato.js';
import { talentos } from '../mitpet/talentos.js';
import { motivoDe } from '../mundo/tierras.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, llena, signo } from '../nucleo/dom.js';
import { marcoDelJuego } from '../nucleo/errores.js';
import { acota, miles, unoDe } from '../nucleo/numeros.js';
import { consulta, CUAL, cuerpo, DATOS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { da, RAREZAS } from '../partida/objetos.js';
import { guardaLaPartida, leeLaPartida, mitpetActivo, partida } from '../partida/partida.js';
import { escalada } from './escalada.js';

export function pintaJuegos() {
  if (!cuentaId) {
    visita().salon();
  }
  talentos().salon();
  medidor().salon();
}

function loQueDiceElCofre() {
  const { dia } = partida.clasico.tablero || {};
  return dia === claveDelDia()
    ? 'Ya abriste el Cofre del Gran Árbol hoy. ¡Vuelve mañana por otro premio!'
    : 'El Cofre del Gran Árbol te espera: <b>1</b> premio hoy (de 10,000 a 100,000 Mitopuntos).';
}

export function pintaJuego() {
  const applet = busca('#applet');
  const clave = CUAL;
  if (applet) {
    escalada().pagina(clave);
    if (!cuentaId) {
      visita().juego(applet, clave);
      return;
    }
    talentos().juego(clave);
    const elMedidor = medidor();
    function pinta() {
      if (clave === 'tablero') {
        llena('#premios-hoy', loQueDiceElCofre());
      } else {
        elMedidor.juego();
      }
      llena('#record', talentos().recordDe(clave));
    }
    pinta();
    const jugar = busca('#jugar');
    if (jugar) {
      jugar.addEventListener('click', function abre() {
        const mitpet = mitpetActivo();
        if (!mitpet) {
          avisoDeLaPagina('Necesitas un Mitpet para jugar. Adopta uno en el Refugio.', true);
          return;
        }
        const elemento = marcoDelJuego.abre(applet, paginaDelJuego(clave), 'Juego', abre);
        const ahora = performance.now();
        addEventListener('message', evento => {
          if (evento.source === elemento.contentWindow) {
            const mensaje = evento.data || {};
            if (clave === 'tablero' && premioDelTablero(mensaje, elemento)) {
              return;
            }
            if (mensaje.tipo === 'listo') {
              marcoDelJuego.ensena(elemento);
              elemento.dataset.carga = Math.round(performance.now() - ahora);
              saludaAlJuego(
                elemento.contentWindow,
                mitpet,
                Object.assign(
                  {
                    tipo: 'jugar',
                    juego: clave,
                    pet: JSON.parse(JSON.stringify(mitpet)),
                    sonido: partida.sound !== false,
                    musica: partida.music !== false,
                  },
                  talentos().alJugar(mitpet),
                  elMedidor.alJugar(),
                ),
              );
              elemento.focus();
            }
            if (mensaje.tipo === 'fin' && mensaje.juego === clave) {
              leeLaPartida();
              const tope = Math.max(0, Math.floor(+mensaje.puntos || 0));
              const monto =
                mensaje.mitopuntos != null
                  ? acota(Math.floor(+mensaje.mitopuntos || 0), 0, 60000)
                  : acota(Math.floor(+mensaje.monedas || 0) * 100, 0, 60000);
              const lista = [];
              partida.stats.games = (partida.stats.games | 0) + 1;
              const marcas = talentos().marcasDeLaPartida(mensaje.talento);
              const si = !marcas[clave] || tope > marcas[clave].p;
              if (si) {
                marcas[clave] = {
                  p: tope,
                  t: Date.now(),
                };
              }
              elMedidor.cobra(clave, tope, monto, lista);
              if (si && tope > 0) {
                lista.push(mensaje.talento ? '¡Nuevo récord personal con talento!' : '¡Nuevo récord personal!');
              }
              guardaLaPartida();
              avisoDeLaPagina(lista.join(' '));
              pinta();
              elMedidor.avisa(elemento.contentWindow);
              pintaLaBarra();
              ponElReloj();
              pintaLosRetratos();
            }
          }
        });
      });
    }
  }
}

export function paginaDelJuego(clave) {
  const opciones = consulta.get('j3d');
  return `juegos3d/juego.html?j=${encodeURIComponent(clave)}${opciones && /^[a-z0-9=&]+$/.test(opciones) ? `&${opciones}` : ''}`;
}

export function saludaAlJuego(juego, pet, msg) {
  let listo = false;
  function manda(imagen) {
    if (listo) {
      return;
    }
    listo = true;
    if (imagen) {
      msg.img = imagen;
    }
    try {
      juego.postMessage(msg, '*');
    } catch (error) {}
  }
  setTimeout(() => {
    manda(null);
  }, 2500);
  try {
    retrato(pet, {
      expr: 'happy',
      pose: 'stand',
    }).then(
      respuesta => {
        manda(typeof respuesta === 'string' ? respuesta : null);
      },
      () => {
        manda(null);
      },
    );
  } catch (error) {
    manda(null);
  }
}

const PREMIOS_DEL_TABLERO = [10000, 20000, 50000, 80000, 100000];

const PESOS_DEL_TABLERO = {
  1: [30, 30, 22, 12, 6],
  2: [42, 30, 16, 8, 4],
  3: [48, 30, 13, 6, 3],
  4: [52, 30, 11, 5, 2],
};

function premioDelTablero(mensaje, juego) {
  const elDia = claveDelDia();
  let suTablero = (partida.clasico.tablero = partida.clasico.tablero || {});
  if (mensaje.tipo === 'premioTablero') {
    const clave = acota(mensaje.lugar | 0, 1, 4);
    function resp() {
      const hoy = suTablero.dia !== elDia && !!suTablero.pend && suTablero.pend.dia === elDia;
      try {
        juego.contentWindow.postMessage(
          {
            tipo: 'premioTablero',
            premio: hoy ? suTablero.pend.premio : 0,
            hoy: hoy,
            fuente: suTablero.pend && suTablero.pend.nube ? 'nube' : 'portal',
          },
          '*',
        );
      } catch (error) {}
    }
    function local() {
      if (suTablero.dia !== elDia && (!suTablero.pend || suTablero.pend.dia !== elDia)) {
        const peso = PESOS_DEL_TABLERO[clave];
        let tot = 0;
        let cuantos;
        let cuenta;
        for (cuenta = 0; cuenta < 5; cuenta++) {
          tot += peso[cuenta];
        }
        cuantos = Math.random() * tot;
        for (cuenta = 0; cuenta < 4 && (cuantos -= peso[cuenta]) >= 0; cuenta++);
        suTablero.pend = {
          dia: elDia,
          premio: PREMIOS_DEL_TABLERO[cuenta],
          lugar: clave,
        };
        guardaLaPartida();
      }
      resp();
    }
    const nube = window.MitopiaNube;
    const cliente = nube && nube.cliente && nube.cliente();
    if (suTablero.dia === elDia || !cliente || !nube.yo || !nube.yo()) {
      local();
      return true;
    }
    cliente
      .rpc('tablero_premio', {
        p_lugar: clave,
      })
      .then(respuesta => {
        if (respuesta.error || !respuesta.data) {
          local();
          return;
        }
        if (respuesta.data.cobrado) {
          suTablero.dia = elDia;
          suTablero.pend = null;
        } else {
          suTablero.pend = {
            dia: elDia,
            premio: +respuesta.data.premio,
            lugar: clave,
            nube: 1,
          };
        }
        guardaLaPartida();
        resp();
      }, local);
    return true;
  }
  if (mensaje.tipo !== 'fin' || mensaje.juego !== 'tablero') {
    return false;
  }
  leeLaPartida();
  suTablero = partida.clasico.tablero = partida.clasico.tablero || {};
  const tablero = mensaje.tablero || {};
  const lista = [];
  const tope = Math.max(0, Math.floor(+mensaje.puntos || 0));
  partida.stats.games = (partida.stats.games | 0) + 1;
  const records = partida.clasico.records;
  const si = !records.tablero || tope > records.tablero.p;
  if (si) {
    records.tablero = {
      p: tope,
      t: Date.now(),
    };
  }
  if (suTablero.pend && suTablero.pend.dia === elDia && suTablero.dia !== elDia) {
    const premio = suTablero.pend.premio;
    const numero = acota(Math.floor(+tablero.bolsa || 0), 0, 30000);
    const cuantas = acota(tablero.comidas | 0, 0, 8);
    const no = Array.isArray(tablero.objetos) ? tablero.objetos.slice(0, 6) : [];
    if (suTablero.pend.nube && window.MitopiaNube && window.MitopiaNube.cliente()) {
      window.MitopiaNube.cliente()
        .rpc('tablero_cobrar')
        .then(
          () => {},
          () => {},
        );
    }
    suTablero.dia = elDia;
    suTablero.pend = null;
    suTablero.veces = (suTablero.veces | 0) + 1;
    partida.coins += premio + numero;
    daExperiencia(10, lista);
    lista.unshift(
      `¡Abriste el Cofre del Gran Árbol! Ganaste ${miles(premio)} Mitopuntos del cofre y ${miles(numero)} de tu bolsa.`,
    );
    const claves = Object.keys(DATOS.com).filter(clave => clave.indexOf('pz_') !== 0);
    for (let cuenta = 0; cuenta < cuantas; cuenta++) {
      da(partida, `com:${unoDe(claves)}`);
    }
    if (cuantas) {
      lista.push(
        cuantas === 1 ? 'Una comida nueva está en tu mochila.' : `${cuantas} comidas nuevas están en tu mochila.`,
      );
    }
    guardaLaPartida();
    if (no.length) {
      catalogoCompleto()
        .then(() => {
          const nom = [];
          let extra = 0;
          no.forEach(cada => {
            cada = RAREZAS.indexOf(cada) >= 0 ? cada : 'Normal';
            const claves = Object.keys(DATOS.acc || {}).filter(
              clave => DATOS.acc[clave][3] === cada && partida.owned.indexOf(clave) < 0,
            );
            if (claves.length) {
              const clave = unoDe(claves);
              da(partida, `acc:${clave}`);
              nom.push(DATOS.acc[clave][0]);
            } else {
              extra += 2000;
            }
          });
          partida.coins += extra;
          guardaLaPartida();
          pintaLaBarra();
          avisoDeLaPagina(
            lista
              .concat(
                nom.length ? [`Objetos para tu colección: ${nom.join(', ')}.`] : [],
                extra ? [`Ya tenías los objetos de esa rareza: te damos ${miles(extra)} Mitopuntos.`] : [],
              )
              .join(' '),
          );
        })
        .catch(() => {});
    }
  } else {
    lista.push('Partida de práctica: el cofre con premio ya se abrió hoy. ¡Vuelve mañana!');
  }
  if (si && tope > 0) {
    lista.push('¡Nuevo récord personal!');
  }
  guardaLaPartida();
  avisoDeLaPagina(lista.join(' '));
  llena('#premios-hoy', loQueDiceElCofre());
  pintaLaBarra();
  ponElReloj();
  pintaLosRetratos();
  return true;
}

export function rotulaElJuego() {
  const applet = busca('#applet');
  if (!!applet && !!CUAL && !!DATOS.juegos && !!DATOS.juegos[CUAL]) {
    const clave = DATOS.juegos[CUAL][1];
    cuerpo.dataset.motivo = motivoDe(clave);
    applet.classList.add('tablero');
    applet.dataset.region = clave;
    if (!busca('.tablero-rot', applet.parentNode)) {
      applet.insertAdjacentHTML(
        'beforebegin',
        `<div class="tablero-rot">${signo(`j${CUAL}`)} <b>${escapa(DATOS.juegos[CUAL][0])}</b> · ${escapa((DATOS.reg[clave] || [(DATOS.tierras || {})[clave] || ''])[0])}</div>`,
      );
    }
  }
}

/* Cuántos de los juegos del Salón tienen récord en esa lista ({ juego: { p, t } }). El Gran Tablero y la Escalada
   guardan su récord junto a los demás, pero no son de los 27 juegos del Salón: no cuentan para «Juega los 27
   juegos» ni para el resumen de la partida. */
export function juegosDelSalonCon(records) {
  const APARTE = {
    tablero: true,
    escalada: true,
  };
  return Object.keys(records || {}).filter(juego => !APARTE[juego]).length;
}
