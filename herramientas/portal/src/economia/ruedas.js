/* Las ruedas de la suerte: qué premia cada una, cuántas vueltas quedan hoy y cómo se pinta su página. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { palanca, porDoble } from './libro.js';
import { laRueda, ponLaRueda } from './rueda-que-gira.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { miles, unoDe } from '../nucleo/numeros.js';
import { consulta, DATOS, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { da } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import DE_FABRICA from '../../../centro/datos/palancas.json' with { type: 'json' };

export const VUELTAS_AL_DIA = 3;

export function claveDeRueda(rueda) {
  if (rueda === 'dulce' || rueda === 'aurora') {
    return rueda;
  } else {
    return 'arbol';
  }
}

export function vueltasDeHoy(clave) {
  const ruedas = partida && partida.clasico && partida.clasico.ruedas;
  if (ruedas && ruedas.d === claveDelDia()) {
    return ruedas.n[clave] | 0;
  } else if (clave === 'arbol' && partida && partida.clasico && partida.clasico.rueda === claveDelDia()) {
    return 1;
  } else {
    return 0;
  }
}

export const RUEDAS = {
  arbol: ['Rueda del Gran Árbol', 'rueda.html'],
  dulce: ['Rueda de la Torre Dona', 'rueda.html?en=dulce'],
  aurora: ['Rueda del Carrito de la suerte', 'rueda.html?en=aurora'],
};

const premiosDeLaRueda = [
  ['5,000 MP', 22],
  ['10,000 MP', 18],
  ['Algo de comer', 18],
  ['25,000 MP', 10],
  ['¡Nada!', 14],
  ['Un pincel', 10],
  ['50,000 MP', 6],
  ['Premio mayor', 2],
];

export function giraLaRueda(datos, mensajes) {
  const avance = partida.clasico;
  const clave = claveDeRueda(datos.get('en'));
  if (vueltasDeHoy(clave) >= VUELTAS_AL_DIA) {
    return [`Ya diste tus ${VUELTAS_AL_DIA} vueltas de hoy en la ${RUEDAS[clave][0]}. ¡Vuelve mañana!`, 1];
  }
  if (!avance.ruedas || avance.ruedas.d !== claveDelDia()) {
    avance.ruedas = {
      d: claveDelDia(),
      n: {
        arbol: avance.rueda === claveDelDia() ? 1 : 0,
      },
    };
  }
  avance.ruedas.n[clave] = (avance.ruedas.n[clave] | 0) + 1;
  if (clave === 'arbol' && avance.ruedas.n.arbol >= VUELTAS_AL_DIA) {
    avance.rueda = claveDelDia();
  }
  let cuenta = 0;
  let rareza;
  let lugar = 0;
  const tabla = premiosDe(clave);
  tabla.forEach(cada => {
    cuenta += cada[1];
  });
  rareza = Math.random() * cuenta;
  for (let cual = 0; cual < tabla.length; cual++) {
    rareza -= tabla[cual][1];
    if (rareza < 0) {
      lugar = cual;
      break;
    }
  }
  const premio = premiosDeEstaRueda()[lugar];
  let dicho = dichoDeLaRueda(lugar, premio);
  partida.coins += premio;
  if (lugar === 2) {
    const objeto = unoDe(Object.keys(DATOS.com).filter(clave => DATOS.com[clave][5] <= 4500));
    da(partida, `com:${objeto}`);
    dicho = dichoDeLaRueda(lugar, 0, objeto);
  }
  if (lugar === 5) {
    const pincel = unoDe(Object.keys(DATOS.pin).filter(clave => DATOS.pin[clave][1] <= 40000));
    da(partida, `pin:${pincel}`);
    dicho = dichoDeLaRueda(lugar, 0, pincel);
  }
  if (lugar === 7) {
    avance.ruedaGrande = 1;
  }
  avance.ruedaRes = lugar;
  daExperiencia(2, mensajes);
  return [
    dicho +
      (VUELTAS_AL_DIA - vueltasDeHoy(clave) > 0
        ? ` Te quedan ${VUELTAS_AL_DIA - vueltasDeHoy(clave)} de ${VUELTAS_AL_DIA} vueltas hoy en esta rueda.`
        : ` Ya usaste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda.`),
    0,
    null,
    clave === 'arbol'
      ? {
          gira: lugar,
        }
      : {
          gira: lugar,
          en: clave,
        },
  ];
}

/* La rueda que se está girando, para volver a la misma después de cada vuelta. */
const LLAVE_DE_LA_RUEDA = 'mitopia_rueda_en';

export function pintaRueda() {
  const rueda = busca('#rueda');
  const ruedaDyn = busca('#rueda-dyn');
  if (rueda) {
    let donde = consulta.get('en');
    const datos = {
      dulce: ['dulce', 'Rueda de la Torre Dona', 'Villa Dulce · tres vueltas gratis al día'],
      aurora: ['neon', 'Rueda del Carrito de la suerte', 'Aldea Aurora · tres vueltas gratis al día'],
    };
    try {
      if (donde && datos[donde]) {
        sessionStorage.setItem(LLAVE_DE_LA_RUEDA, donde);
      } else if (consulta.has('gira') || consulta.has('accion')) {
        donde = sessionStorage.getItem(LLAVE_DE_LA_RUEDA);
      } else {
        sessionStorage.removeItem(LLAVE_DE_LA_RUEDA);
      }
    } catch (error) {}
    const dato = datos[donde] || ['fantasia'];
    if (dato[1]) {
      const titulo = busca('.titulo-pag h1');
      const h1P = busca('.titulo-pag h1+p');
      if (titulo) {
        titulo.textContent = dato[1];
      }
      if (h1P) {
        h1P.textContent = dato[2];
      }
    }
    const lista = [0, 1, 2, 3, 4, 5, 0, 1, 2, 6, 4, 7];
    const html = '<i class="moneda" aria-hidden="true"></i>';
    const SIGNOS = [
      html,
      html,
      '<i class="ic ic-comida"></i>',
      html,
      '<i class="ic ic-nube"></i>',
      '<i class="ic ic-pincel"></i>',
      html,
      '<i class="ic ic-trofeo"></i>',
    ];
    ponLaRueda(
      window.Rueda22 &&
        Rueda22.crea(
          rueda,
          dato[0],
          lista.map(uno => `<b></b>${SIGNOS[uno]}`),
        ),
    );
    function rotula() {
      rotulaLaRueda(rueda, lista);
    }
    rotula();
    addEventListener('mitopia-mundo', rotula);
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(ruedaDyn, 'girar la rueda');
      return;
    }
    const gira = consulta.get('gira');
    if (laRueda && gira != null && partida.clasico.ruedaRes === +gira) {
      const aviso = busca('#aviso');
      const casillas = lista
        .map((uno, indice) => {
          if (uno === +gira) {
            return indice;
          } else {
            return -1;
          }
        })
        .filter(cada => cada >= 0);
      if (aviso) {
        aviso.hidden = true;
      }
      setTimeout(() => {
        laRueda.gira(casillas[Math.floor(Math.random() * casillas.length)], 4200).then(() => {
          if (aviso) {
            aviso.hidden = false;
          }
        });
      }, 150);
    }
    const estaRueda = claveDeRueda(donde);
    const quedan = VUELTAS_AL_DIA - vueltasDeHoy(estaRueda);
    const claves = Object.keys(RUEDAS).filter(clave => clave !== estaRueda && vueltasDeHoy(clave) < VUELTAS_AL_DIA);
    ruedaDyn.innerHTML =
      (quedan > 0
        ? `<p><a class="btn grande verde-b" href="rueda.html?accion=rueda${estaRueda === 'arbol' ? '' : `&en=${estaRueda}`}">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>${quedan} de ${VUELTAS_AL_DIA}</b> vueltas hoy en esta rueda.</p>`
        : `<p>Ya diste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda. ¡Vuelve mañana!</p>`) +
      (claves.length
        ? `<p class="mini">Cada rueda tiene sus propias vueltas. También puedes girar: ${claves.map(clave => `<a href="${RUEDAS[clave][1]}">${RUEDAS[clave][0]}</a> (${VUELTAS_AL_DIA - vueltasDeHoy(clave)})`).join(' · ')}</p>`
        : '');
  }
}

export function ponLosSignosDeLaRueda() {
  const lista = ['estrella', 'estrella', 'comida', 'trofeo', 'triste', 'pincel', 'regalo', 'corazon'];
  todos('#rueda>span').forEach((elemento, indice) => {
    elemento.insertAdjacentHTML('afterbegin', signo(lista[indice] || 'estrella'));
  });
}

/* ---------- cada rueda con su tabla de premios (Torre Dona: más comida · Carrito: más pinceles) ---------- */
const PESOS_DE_LAS_RUEDAS = {
  arbol: [22, 18, 18, 10, 14, 10, 6, 2],
  dulce: [18, 12, 34, 8, 12, 8, 6, 2],
  aurora: [20, 14, 12, 10, 12, 24, 6, 2],
};

const NOMBRES_DE_RUEDAS = {
  arbol: 'Rueda del Gran Árbol',
  dulce: 'Rueda de la Torre Dona',
  aurora: 'Rueda del Carrito',
};

export function premiosDe(clave) {
  return premiosDeLaRueda.map((premio, indice) => [premio[0], PESOS_DE_LAS_RUEDAS[clave][indice]]);
}

export function pintaLosPremios() {
  if (PAGINA !== 'rueda') {
    return;
  }
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn || busca('.premios240')) {
    return;
  }
  const clave = claveDeRueda(consulta.get('en'));
  const lista = premiosDe(clave);
  ruedaDyn.insertAdjacentHTML(
    'afterend',
    `<details class="caja premios240"><summary>${signo('rueda')} Premios de la ${escapa(NOMBRES_DE_RUEDAS[clave])}</summary><div class="in"><ul>${lista.map((uno, indice) => `<li><b>${escapa(listaDeLaRueda()[indice])}</b> <span>${uno[1]} %</span></li>`).join('')}</ul><p class="mini nota">${clave === 'dulce' ? 'La Torre Dona da comida más seguido.' : clave === 'aurora' ? 'El Carrito da pinceles más seguido.' : 'La rueda clásica: más Mitopuntos.'} Cada rueda se gira 3 veces al día.</p></div></details>`,
  );
}

/* los ocho lugares de la rueda, en Mitopuntos; 0 donde toca comida, pincel o nada */
export function premiosDeEstaRueda() {
  const lista = palanca('rueda', DE_FABRICA.rueda).map(cada => cada * porDoble('ruedas'));
  return [lista[0], lista[1], 0, lista[2], 0, 0, lista[3], lista[4]];
}

export function dichoDeLaRueda(lugar, monto, objeto) {
  const gana = `anaste ${miles(monto)} Mitopuntos`;
  return [
    `G${gana}.`,
    `G${gana}.`,
    `Ganaste ${(DATOS.com[objeto] || [objeto])[0]}.`,
    `¡G${gana}!`,
    'La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.',
    `¡Ganaste el ${(DATOS.pin[objeto] || [objeto])[0]}!`,
    `¡¡G${gana}!!`,
    `¡¡PREMIO MAYOR!! G${gana}.`,
  ][lugar];
}

/* `rebanadas`: qué lugar le toca a cada una de las doce */
function rotulosDeLaRueda(rebanadas) {
  const lista = premiosDeEstaRueda().map(miles);
  const dice = [lista[0], lista[1], 'Comida', lista[3], '¡Nada!', 'Pincel', lista[6], lista[7]];
  return {
    rebanadas: rebanadas.map(lugar => dice[lugar]),
    todo: `Rueda de premios: ${[lista[0], lista[1], lista[3]].join(', ')} y ${lista[6]} Mitopuntos, algo de comer, un pincel, nada o el premio mayor de ${lista[7]} Mitopuntos`,
  };
}

/* los mismos ocho lugares, como los nombra la lista «Premios de la rueda» */
function listaDeLaRueda() {
  return premiosDeEstaRueda().map((premio, lugar) =>
    lugar === 7
      ? `Premio mayor: ${miles(premio)} MP`
      : premio
        ? `${miles(premio)} MP`
        : ['Algo de comer', '¡Nada!', 'Un pincel'][[2, 4, 5].indexOf(lugar)],
  );
}

function rotulaLaRueda(rueda, rebanadas) {
  const dice = rotulosDeLaRueda(rebanadas);
  rueda.setAttribute('aria-label', dice.todo);
  todos('.r22-disco>span>b', rueda).forEach((elemento, indice) => {
    elemento.textContent = dice.rebanadas[indice];
  });
  todos('.premios240 li b').forEach((elemento, indice) => {
    elemento.textContent = listaDeLaRueda()[indice];
  });
}
