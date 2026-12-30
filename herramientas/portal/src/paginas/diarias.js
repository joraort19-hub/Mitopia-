/* Lo de todos los días: regalo, comedor, platillos gigantes, adviento, árbol de donaciones, piñata y calendario. */
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia, marcasDeHoy } from '../cuenta/progreso.js';
import { cuentaId, nombreDeCuenta } from '../cuenta/sesion.js';
import { medidor } from '../economia/medidor.js';
import { quedanVueltas } from '../economia/rueda.js';
import { ajustesDelSitio, hayBazar } from '../economia/surtido.js';
import { vacio } from '../mitpet/fichas.js';
import { almacen } from '../nucleo/almacen.js';
import { marcaElPase } from '../nucleo/direccion.js';
import { lanzaConfeti } from '../nucleo/confeti.js';
import { barraDeAvance, busca, escapa, signo, todos } from '../nucleo/dom.js';
import { azarDe, enteroAlAzar, miles, unoDe } from '../nucleo/numeros.js';
import { consulta, CUAL, DATOS, enEstaPagina, nombresDeTierras, sinMovimiento } from '../nucleo/pagina.js';
import { claveDelDia, MES } from '../nucleo/tiempo.js';
import { vacioDibujado } from '../nucleo/vacios.js';
import {
  comidaAlAzar,
  da,
  guardaEnLaMochila,
  iconoDe,
  nombreDe,
  pieza,
  piezaDe,
  queEs,
  quita,
  RAREZAS,
  tiene,
  todoLoQueTiene,
} from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { lasCincoDeHoy, yaRompisteLaPinata } from '../mundo/tu-dia.js';
import { diariaDeLaBotica } from '../pociones/en-el-mundo.js';
import { loQueTarda } from './jardin-piezas.js';
import { misionesDeHoy } from './misiones.js';
import { sonido } from '../sonido/efectos.js';

export function pedazosDeHoy() {
  const plato = partida.clasico.platosDia[claveDelDia()] || {};
  let cuenta = 0;
  for (const cada in DATOS.platos) {
    if (plato[cada]) {
      cuenta++;
    }
  }
  return cuenta;
}

export function recogeElRegalo(datos, mensajes) {
  if (!ajustesDelSitio().regalo) {
    return ['El regalo diario está en pausa.', 1];
  }
  const avance = partida.clasico;
  if (avance.regalo === claveDelDia()) {
    return ['Ya abriste tu regalo de hoy. ¡Vuelve mañana!', 1];
  }
  avance.regalo = claveDelDia();
  const numero = enteroAlAzar(4000, 14000);
  partida.coins += numero;
  daExperiencia(5, mensajes);
  const clave = unoDe(Object.keys(DATOS.com).filter(clave => DATOS.com[clave][5] <= 3000));
  da(partida, `com:${clave}`);
  return [
    `¡Sorpresa! Tu regalo traía ${miles(numero)} Mitopuntos y ${DATOS.com[clave][0]}.`,
    0,
    null,
    {
      abierto: 1,
    },
  ];
}

export function tomaUnPedazo(datos, mensajes) {
  const pagina = datos.get('p');
  const plato = DATOS.platos && DATOS.platos[pagina];
  if (!plato) {
    return ['Ese platillo no existe.', 1];
  }
  const marcas = marcasDeHoy('platosDia');
  if (marcas[pagina]) {
    return [`Ya tomaste tu pedazo de ${plato[0]} hoy. ¡Vuelve mañana!`, 1];
  }
  marcas[pagina] = 1;
  let cuenta = 0;
  let vuelta;
  let comida = plato[1][0];
  plato[1].forEach(cada => {
    cuenta += cada[2];
  });
  vuelta = Math.random() * cuenta;
  for (let lugar = 0; lugar < plato[1].length; lugar++) {
    vuelta -= plato[1][lugar][2];
    if (vuelta < 0) {
      comida = plato[1][lugar];
      break;
    }
  }
  da(partida, `com:${comida[0]}`);
  partida.clasico.platos[comida[0]] = (partida.clasico.platos[comida[0]] | 0) + 1;
  daExperiencia(1 + comida[1] * 2, mensajes);
  return [
    `Tomaste un pedazo al azar: ${DATOS.com[comida[0]][0]} (${RAREZAS[comida[1]]}).`,
    0,
    null,
    {
      pz: comida[0],
    },
  ];
}

export function dona(datos) {
  const texto = String(datos.get('k') || '');
  if (!queEs(texto).r) {
    return ['Ese objeto no existe.', 1];
  }
  if (!quita(partida, texto)) {
    return ['Ya no tienes ese objeto.', 1];
  }
  const arbol = almacen.get('mitopia_arbol', []) || [];
  arbol.unshift({
    k: texto,
    de: nombreDeCuenta,
    t: Date.now(),
  });
  almacen.set('mitopia_arbol', arbol.slice(0, 200));
  partida.clasico.donados = (partida.clasico.donados | 0) + 1;
  return [`Colgaste ${nombreDe(texto)} en el Árbol de donaciones. ¡Qué generosidad!`];
}

export function tomaDelArbol(datos) {
  const tipo = +datos.get('t');
  const marcas = marcasDeHoy('donTomadas');
  if ((marcas.n | 0) >= 5) {
    return ['Ya tomaste 5 objetos hoy. Deja algo para los demás.', 1];
  }
  const arbol = almacen.get('mitopia_arbol', []) || [];
  let clave = -1;
  arbol.forEach((cada, indice) => {
    if (cada.t === tipo && clave < 0) {
      clave = indice;
    }
  });
  if (clave < 0) {
    return ['¡Alguien se te adelantó! Ese objeto ya no está.', 1];
  }
  const regalo = arbol[clave];
  if (regalo.k.indexOf('acc:') === 0 && tiene(partida, regalo.k)) {
    return ['Ya tienes ese accesorio.', 1];
  } else {
    arbol.splice(clave, 1);
    almacen.set('mitopia_arbol', arbol);
    da(partida, regalo.k);
    marcas.n = (marcas.n | 0) + 1;
    return [`Tomaste ${nombreDe(regalo.k)} del Árbol. ¡Gracias, ${regalo.de}!`];
  }
}

export function abreLaPuertaDeHoy(datos, mensajes) {
  const fecha = new Date();
  if (fecha.getMonth() !== 11 || fecha.getDate() > 24) {
    return ['El Calendario de adviento abre del 1 al 24 de diciembre.', 1];
  }
  const clave = fecha.getDate();
  const adviento = partida.clasico.adviento;
  if (adviento[clave]) {
    return ['Ya abriste la puertita de hoy.', 1];
  }
  adviento[clave] = Date.now();
  const azar = azarDe(`adviento${fecha.getFullYear()}-${clave}`);
  const suma = 10000 + clave * 1000;
  partida.coins += suma;
  let html = '';
  const lista = (DATOS.mision || [])
    .concat(
      Object.keys(DATOS.acc || {}).filter(clave => {
        const accesorio = DATOS.acc[clave];
        return (
          accesorio[4] &&
          (accesorio[4].indexOf('polonorte') >= 0 ||
            accesorio[4].indexOf('nieve') >= 0 ||
            accesorio[4].indexOf('escarcha') >= 0 ||
            accesorio[4].indexOf('aurora') >= 0)
        );
      }),
    )
    .filter(cada => partida.owned.indexOf(cada) < 0);
  if (clave % 6 === 0 && lista.length) {
    const uno = lista[Math.floor(azar() * lista.length)];
    partida.owned.push(uno);
    partida.clasico.advientoTrajo[clave] = `acc:${uno}`;
    html = ` ¡y ${DATOS.acc[uno][0]}!`;
  } else {
    const claves = Object.keys(DATOS.com);
    const comida = claves[Math.floor(azar() * claves.length)];
    da(partida, `com:${comida}`);
    partida.clasico.advientoTrajo[clave] = `com:${comida}`;
    html = ` y ${DATOS.com[comida][0]}.`;
  }
  daExperiencia(4, mensajes);
  return [
    `Puertita ${clave}: ${miles(suma)} Mitopuntos${html}`,
    0,
    null,
    {
      puerta: clave,
    },
  ];
}

export function pintaRegalo() {
  const regaloDyn = busca('#regalo-dyn');
  if (regaloDyn) {
    if (!ajustesDelSitio().regalo) {
      regaloDyn.innerHTML = '<p class="centro">El regalo diario está en pausa.</p>';
      return;
    }
    function tarjeta(titulo, alterno, texto, clase) {
      return `<div class="premio22"><img class="${clase}" src="img/premios/${titulo}.webp" srcset="img/premios/${titulo}.webp 400w, img/premios/${titulo}-2x.webp 800w" sizes="(max-width:520px) 70vw, 280px" width="400" height="${texto}" alt="${alterno}" decoding="async"></div>`;
    }
    regaloDyn.innerHTML =
      cuentaId && partida.clasico.regalo === claveDelDia()
        ? `${tarjeta('regalo-abierto', 'Regalo abierto, lleno de confeti y monedas', 341, consulta.has('abierto') ? 'abre22' : '')}<p class="centro">Ya abriste tu regalo de hoy. ¡Vuelve mañana por otra sorpresa!</p>`
        : `${tarjeta('regalo-cerrado', 'Regalo cerrado con moño dorado', 413, 'flota22')}<p class="centro">${cuentaId ? '<a class="btn grande verde-b" href="diarias.html?hoja=regalo&accion=regalo">¡Abrir mi regalo!</a>' : '<a href="entrar.html">Entra</a> para abrir tu regalo.'}</p>`;
  }
}

/* Lo demás de cada día, por gusto: [página, nombre, icono, ¿ya está?, detalle]. Nada de esto cuenta como pendiente. */
function loDemasDeHoy() {
  const avance = partida.clasico;
  const hoy = claveDelDia();
  const cumplidas = misionesDeHoy().filter(({ hecha }) => hecha).length;
  const tomados = (avance.donTomadas[hoy] || {}).n | 0;
  const vueltas = quedanVueltas();
  const deLaTienda = partida.tienda && partida.tienda.caja > 0;
  return [
    [
      'diarias.html?hoja=misiones',
      'Las tres misiones del día',
      'estrella',
      cumplidas > 2,
      `${cumplidas} de 3 y un cofre`,
    ],
    ajustesDelSitio().regalo && ['diarias.html?hoja=regalo', 'El regalo de Monedita', 'regalo', avance.regalo === hoy],
    [
      'rueda.html',
      'La Rueda del Gran Árbol',
      'rueda',
      vueltas < 1,
      `${vueltas} ${vueltas === 1 ? 'vuelta' : 'vueltas'}`,
    ],
    ['diarias.html?hoja=pinata', 'La piñata del día', 'estrella', yaRompisteLaPinata()],
    ['comedor.html', 'El Comedor de los Gigantes', 'plato', pedazosDeHoy() >= 4, `${pedazosDeHoy()} de 4 pedazos`],
    ['donaciones.html', 'El Árbol de donaciones', 'corazon', tomados >= 5, `${tomados} de 5 regalos`],
    partida.banco.boveda >= 10000 && [
      'banco.html',
      'Los intereses del banco',
      'banco',
      partida.banco.interesClasico === hoy,
    ],
    deLaTienda && ['tienda.html?hoja=caja', 'La caja de tu tienda', 'bolsa', false, `${miles(partida.tienda.caja)} MP`],
    medidor().diaria(),
    diariaDeLaBotica(),
    hayBazar() && ['tiendas.html?hoja=bazar', 'El Bazar de Kiko', 'carpa', false, 'Abre hoy'],
  ].filter(Boolean);
}

function unaDeLasCinco({ que, texto, detalle, icono, pagina, hecha }) {
  const boton = hecha ? '<span class="etiq">✔ Hecho</span>' : `<a class="btn chico" href="${pagina}">Ir</a>`;
  return `<li class="mision236${hecha ? ' hecha' : ''}"><span class="m236-ic">${signo(icono)}</span><div class="m236-tx"><small>${que}</small><b>${escapa(texto)}</b>${hecha ? '' : `<small>${escapa(detalle)}</small>`}</div><span class="m236-acc">${boton}</span></li>`;
}

export function pintaDiarias() {
  const hueco = busca('#diarias-dyn');
  if (!hueco) return;
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(hueco, 'ver tu día');
    return;
  }
  const cinco = lasCincoDeHoy();
  const hechas = cinco.filter(({ hecha }) => hecha).length;
  const dice =
    hechas === cinco.length
      ? '<b>¡Día completo!</b> Ya hiciste las cinco. Lo que quieras hacer ahora es por gusto.'
      : `Cinco cosas y unos diez minutos. Llevas <b>${hechas} de ${cinco.length}</b>.`;
  hueco.innerHTML = `<p class="centro">${dice}</p>${barraDeAvance(hechas, cinco.length)}<ol class="mis236 tu-dia">${cinco.map(unaDeLasCinco).join('')}</ol>
<details class="caja lo-demas"><summary>Si te quedas otro rato</summary><div class="in"><p>Esto también cambia cada día. Hazlo cuando se te antoje: si hoy no pasas, no pierdes nada de lo tuyo.</p><ul>${loDemasDeHoy()
    .map(
      ([pagina, nombre, icono, hecho, detalle]) =>
        `<li><a href="${pagina}">${signo(icono)}<span><b>${escapa(nombre)}</b>${hecho ? '<small>Ya lo hiciste hoy</small>' : detalle ? `<small>${escapa(detalle)}</small>` : ''}</span></a></li>`,
    )
    .join('')}</ul></div></details>`;
}

export function pintaComedor() {
  if (cuentaId) {
    const plato = partida.clasico.platosDia[claveDelDia()] || {};
    todos('[data-plato]').forEach(elemento => {
      elemento.insertAdjacentHTML(
        'beforeend',
        plato[elemento.dataset.plato]
          ? '<span class="etiq">✔ Hecho hoy</span>'
          : '<span class="etiq rosa">¡Toma tu pedazo!</span>',
      );
    });
  }
}

export function pintaPlatillo() {
  const platilloDyn = busca('#platillo-dyn');
  const plato = DATOS.platos[CUAL];
  if (!!platilloDyn && !!plato) {
    const avance = cuentaId
      ? partida.clasico
      : {
          platos: {},
          platosDia: {},
        };
    const mordidas = (avance.platosDia[claveDelDia()] || {})[CUAL];
    let cuenta = 0;
    const texto = plato[1]
      .map(cada => {
        const plato = avance.platos[cada[0]] | 0;
        if (plato) {
          cuenta++;
        }
        return `<div class="tarjeta de-objeto${plato ? '' : ' silueta'}">${pieza('com', cada[0])}<b>${plato ? escapa(DATOS.com[cada[0]][0]) : '???'}</b><span class="rz rz${cada[1]}">${RAREZAS[cada[1]]}</span><small>${plato ? `Encontrado × ${plato}` : 'Sin encontrar'}</small></div>`;
      })
      .join('');
    platilloDyn.innerHTML = `<p class="centro">${cuentaId ? (mordidas ? '<b>Ya tomaste tu pedazo de hoy.</b> Vuelve mañana por otro.' : `<a class="btn grande verde-b" href="${enEstaPagina(`accion=platillo&p=${CUAL}`)}">Tomar un pedazo al azar</a>`) : '<a href="entrar.html">Entra</a> para tomar tu pedazo.'}</p><div class="caja"><h2>Colección de pedazos (${cuenta} de ${plato[1].length})</h2><div class="in"><div class="tarjetas">${texto}</div><p class="centro nota">Los pedazos más raros alimentan más y valen más en tu tienda. <a href="comedor.html">Ver las probabilidades</a>.</p></div></div>`;
  }
}

const PUERTAS = 24;

function hojaDeLaPuerta(como) {
  return `<img class="${como}" src="img/fiestas/puerta-${como}.webp" width="214" height="300" alt="" decoding="async">`;
}

/* Lo que había detrás de una puerta que ya se abrió: su regalo, o un moño si se abrió antes de que se anotara. */
function loQueHabia(dia) {
  const trajo = cuentaId && partida.clasico.advientoTrajo[dia];
  return `<span class="puerta-regalo">${trajo && queEs(trajo).r ? iconoDe(trajo, 44) : signo('regalo')}</span>`;
}

function puertaDeAdviento(numero, dia, enDiciembre, yaAbierta) {
  const numerito = `<b>${numero}</b>`;
  if (yaAbierta) {
    const recien = +consulta.get('puerta') === numero ? ' recien' : '';
    return `<span class="puerta ya${recien}" title="Puerta ${numero}, abierta">${hojaDeLaPuerta('abierta')}${loQueHabia(numero)}${recien ? hojaDeLaPuerta('cerrada') : ''}${numerito}</span>`;
  }
  if (enDiciembre && numero === dia && cuentaId) {
    return `<a class="puerta hoy" href="diarias.html?hoja=adviento&accion=adviento" aria-label="Abrir la puerta ${numero}">${hojaDeLaPuerta('cerrada')}${numerito}</a>`;
  }
  return `<span class="puerta${enDiciembre && numero < dia ? ' paso' : ' pronto'}">${hojaDeLaPuerta('cerrada')}${numerito}</span>`;
}

export function pintaAdviento() {
  const advientoDyn = busca('#adviento-dyn');
  if (advientoDyn) {
    const fecha = new Date();
    const cumple = fecha.getMonth() === 11;
    const dia = fecha.getDate();
    const adviento = cuentaId ? partida.clasico.adviento : {};
    const puertas = [];
    for (let numero = 1; numero <= PUERTAS; numero++) {
      puertas.push(puertaDeAdviento(numero, dia, cumple, !!adviento[numero]));
    }
    advientoDyn.innerHTML = `${cumple && dia <= 24 ? '' : '<div class="aviso">El calendario abre del 1 al 24 de diciembre. ¡Te esperamos!</div>'}<div class="adviento">${puertas.join('')}</div>`;
  }
}

export function anotaLaMordida(respuesta, datos) {
  let mordidas = almacen.get('mitopia_mordidas', {}) || {};
  const hoy = claveDelDia();
  if (!mordidas[hoy]) {
    mordidas = {};
  }
  mordidas[hoy] = mordidas[hoy] || {};
  mordidas[hoy][datos.get('p')] = (mordidas[hoy][datos.get('p')] | 0) + 1;
  almacen.set('mitopia_mordidas', mordidas);
}

export function ponLaCasitaDeAdviento() {
  const adviento = busca('#adviento-dyn .adviento');
  if (adviento) {
    const recuadro = document.createElement('div');
    recuadro.className = 'casita';
    adviento.parentNode.insertBefore(recuadro, adviento);
    recuadro.appendChild(adviento);
  }
}

/* Dónde sale cada mordida del platillo, en porcentaje de su dibujo. */
const MORDIDAS = [
  [86, 30],
  [2, 36],
  [74, 8],
  [12, 10],
  [90, 58],
  [-2, 62],
  [44, -4],
  [60, 2],
  [26, 0],
];

export function pintaLasMordidas() {
  const platoWrap = busca('.plato-wrap');
  if (platoWrap) {
    const tope = Math.min(9, ((almacen.get('mitopia_mordidas', {}) || {})[claveDelDia()] || {})[CUAL] | 0);
    MORDIDAS.slice(0, tope).forEach(([x, y]) => {
      platoWrap.insertAdjacentHTML('beforeend', `<i class="mordida" style="left:${x}%;top:${y}%"></i>`);
    });
    if (tope) {
      busca('#platillo-dyn').insertAdjacentHTML(
        'afterbegin',
        `<p class="centro nota">Hoy ya se llevaron ${tope} pedazo${tope > 1 ? 's' : ''} en este dispositivo.</p>`,
      );
    }
  }
}

/* El nombre va a media frase («de una visita»), salvo que sea el de una cuenta. */
const deQuien = regalo => (regalo.de === 'Una visita' ? 'una visita' : regalo.de);

export function pintaDonaciones() {
  const donacionesDyn = busca('#donaciones-dyn');
  if (donacionesDyn) {
    let arbol = almacen.get('mitopia_arbol', []) || [];
    if (almacen.raw('mitopia_arbol_dia') !== claveDelDia()) {
      const lista = nombresDeTierras();
      const claves = Object.keys(DATOS.com).filter(clave => DATOS.com[clave][5] <= 4000);
      for (let cuenta = 0; cuenta < 4; cuenta++) {
        arbol.unshift({
          k: `com:${unoDe(claves)}`,
          de: unoDe(lista),
          t: Date.now() + cuenta,
        });
      }
      arbol = arbol.slice(0, 200);
      almacen.set('mitopia_arbol', arbol);
      try {
        localStorage.setItem('mitopia_arbol_dia', claveDelDia());
      } catch (error) {}
    }
    const cuantos = (partida.clasico.donTomadas[claveDelDia()] || {}).n | 0;
    const donados = arbol.filter(cada => queEs(cada.k).r);
    let html = `<p class="centro">Puedes tomar hasta <b>5</b> objetos al día (llevas ${cuantos}). Lo que dones se queda aquí para quien lo necesite.</p>`;
    html += donados.length
      ? `<div class="tarjetas">${donados
          .slice(0, 48)
          .map(
            cada =>
              `<div class="tarjeta de-objeto">${piezaDe(cada.k)}<b>${escapa(nombreDe(cada.k))}</b><small>de ${escapa(deQuien(cada))}</small><a class="btn chico verde-b" href="donaciones.html?accion=tomar&t=${cada.t}">Tomar</a></div>`,
          )
          .join('')}</div>`
      : vacio('plumas', 2, 'El árbol está vacío. ¡Sé la primera persona en donar!');
    const parte = todoLoQueTiene(partida).slice(0, 40);
    html += `<div class="caja"><h2>Donar algo de tu mochila</h2><div class="in">${parte.length ? `<div class="tarjetas">${parte.map(cada => `<div class="tarjeta de-objeto">${piezaDe(cada[0])}<b>${escapa(nombreDe(cada[0]))}</b><small>× ${cada[1]}</small><a class="btn chico rosa" data-confirma="¿Donar ${escapa(nombreDe(cada[0]))}?" href="donaciones.html?accion=donar&k=${encodeURIComponent(cada[0])}">Donar</a></div>`).join('')}</div>` : vacioDibujado('mochila', 'Tu mochila está vacía.')}</div></div>`;
    donacionesDyn.innerHTML = html;
  }
}

export function rompeLaPinata(datos) {
  const marcas = marcasDeHoy('premios');
  if (marcas.pinata) {
    return ['La piñata de hoy ya se rompió. Mañana cuelgan otra.', 1];
  }
  if ((datos.get('g') | 0) < 7) {
    return ['A la piñata hay que darle con ganas: siete golpes.', 1];
  }
  marcas.pinata = 1;
  const comida = comidaAlAzar();
  const segunda = comidaAlAzar();
  const suma = 3000 + Math.floor(Math.random() * 4000);
  guardaEnLaMochila(comida);
  guardaEnLaMochila(segunda);
  partida.coins += suma;
  escribeEnElDiario('Rompimos la piñata.');
  return [
    `¡Se rompió la piñata! Cayeron ${DATOS.com[comida][0]}, ${DATOS.com[segunda][0]} y ${miles(suma)} Mitopuntos.`,
  ];
}

/* Lo que se hace en esa página cambia con la época. La piñata se cuelga en el patio que pintó JROV; las demás van sobre
   su propio dibujo (extras.css). */
const EPOCAS = {
  pinata: { rotulo: 'Piñata: dale siete golpes', dice: 'Dale siete golpes para romperla.' },
  ofrenda: {
    titulo: 'Ofrenda del día',
    rotulo: 'Ofrenda: toca siete veces',
    dice: 'Coloca los siete elementos de la ofrenda: toca siete veces.',
  },
  huevos: {
    titulo: 'Búsqueda de huevos',
    rotulo: 'Arbusto: sacúdelo siete veces',
    dice: 'Sacude el arbusto siete veces para encontrar los huevos.',
  },
  faroles: {
    titulo: 'Faroles del día',
    rotulo: 'Faroles: toca siete veces',
    dice: 'Enciende los siete faroles: toca siete veces.',
  },
};
const GOLPES = 7;

function epocaDeHoy() {
  if (MES === 11 || MES === 0) {
    return 'pinata';
  }
  if (MES === 9 || MES === 10) {
    return 'ofrenda';
  }
  return MES >= 2 && MES <= 4 ? 'huevos' : 'faroles';
}

function patioDeLaPinata() {
  return '<img class="patio" src="img/fiestas/patio-de-la-pinata.webp" width="1024" height="1024" alt="Un patio de pueblo con papel picado, faroles y una fuente" decoding="async">';
}

function pinataColgada(rota) {
  return `<img class="colgada${rota ? ' resto' : ''}" src="img/fiestas/pinata.webp" width="379" height="459" alt="" decoding="async">`;
}

function golpea(boton) {
  boton.classList.remove('golpe');
  boton.offsetWidth; // para que la animación vuelva a empezar
  boton.classList.add('golpe');
  sonido.fx('clic');
}

function escuchaLosGolpes(boton, zona, enElPatio) {
  let golpes = 0;
  boton.addEventListener('click', () => {
    if (golpes >= GOLPES) {
      return;
    }
    golpes++;
    golpea(boton);
    boton.style.setProperty('--lado', golpes % 2 ? 1 : -1);
    if (enElPatio) {
      lanzaConfeti(boton, 4 + golpes * 2, 50, 46);
    }
    busca('#pinata-t').textContent = golpes < GOLPES ? `¡Dale, dale, dale! Llevas ${golpes} de ${GOLPES}.` : '¡Crac!';
    if (golpes < GOLPES) {
      return;
    }
    marcaElPase(location.pathname, 'pinata');
    const sigue = () => {
      location.href = `diarias.html?hoja=pinata&accion=pinata&g=${golpes}`;
    };
    if (enElPatio && !sinMovimiento()) {
      zona.classList.add('se-rompe');
      lanzaConfeti(boton, 70, 50, 46);
      setTimeout(sigue, 1100);
    } else {
      sigue();
    }
  });
}

export function pintaPinata() {
  const pinataDyn = busca('#pinata-dyn');
  if (!pinataDyn) {
    return;
  }
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(pinataDyn, 'romper la piñata');
    return;
  }
  const rota = yaRompisteLaPinata();
  const epoca = epocaDeHoy();
  const enElPatio = epoca === 'pinata';
  const picos = '<i></i>'.repeat(GOLPES);
  pinataDyn.innerHTML = `<div class="pinata-zona act-${epoca}${rota ? ' rota' : ''}"><button type="button" id="pinata" aria-label="${EPOCAS[epoca].rotulo}"${rota ? ' disabled' : ''}>${enElPatio ? patioDeLaPinata() + pinataColgada(rota) : picos}</button><p id="pinata-t" role="status">${rota ? 'La de hoy ya se rompió. ¡Vuelve mañana!' : EPOCAS[epoca].dice}</p></div>`;
  const zona = busca('.pinata-zona', pinataDyn);
  if (EPOCAS[epoca].titulo) {
    busca('.titulo-pag h1').textContent = EPOCAS[epoca].titulo;
  }
  if (!rota) {
    escuchaLosGolpes(busca('#pinata'), zona, enElPatio);
  }
}

/* Lo que pasa en el mes, con nombre completo: en los cuadros de un celular no cabe. Los días seguidos van juntos. */
function agendaDelMes(porDia) {
  const agenda = [];
  porDia.forEach(({ dia, sucesos }) => {
    sucesos
      .filter(([tipo]) => tipo !== 'puesto')
      .forEach(([tipo, nombre]) => {
        const sigue = agenda.find(cada => cada.nombre === nombre && cada.hasta === dia - 1);
        if (sigue) {
          sigue.hasta = dia;
        } else {
          agenda.push({ tipo, nombre, desde: dia, hasta: dia });
        }
      });
  });
  return agenda.length
    ? `<ul class="cal-agenda" aria-label="Lo que pasa este mes">${agenda
        .map(
          ({ tipo, nombre, desde, hasta }) =>
            `<li class="cal-e e-${tipo}"><b>${desde === hasta ? `Día ${desde}` : `Del ${desde} al ${hasta}`}</b> ${escapa(nombre)}</li>`,
        )
        .join('')}</ul>`
    : '';
}

export function pintaCalendario() {
  const calendarioDyn = busca('#calendario-dyn');
  if (calendarioDyn) {
    const fecha = new Date();
    const anio = fecha.getFullYear();
    const texto = fecha.getMonth() + (+consulta.get('m') || 0);
    const primerDia = new Date(anio, texto, 1);
    const diasDelMes = new Date(primerDia.getFullYear(), primerDia.getMonth() + 1, 0).getDate();
    const avance = cuentaId ? clasico() : {};
    let html = '';
    function fiestasDelMes(mes) {
      return `0${mes}`.slice(-2);
    }
    const suFiestas = fiestasDelMes(primerDia.getMonth() + 1);
    const fiestas = DATOS.fiestas || [];
    const hoy = `${fecha.getFullYear()}-${fecha.getMonth()}-${fecha.getDate()}`;
    const nombreDelMes = primerDia.toLocaleDateString('es-MX', {
      month: 'long',
      year: 'numeric',
    });
    html += `<p class="fila centro cal-nav"><a class="btn chico gris" href="mundo.html?hoja=calendario&m=${(+consulta.get('m') || 0) - 1}">‹ Mes anterior</a><b class="cal-mes">${escapa(nombreDelMes.charAt(0).toUpperCase() + nombreDelMes.slice(1))}</b><a class="btn chico gris" href="mundo.html?hoja=calendario&m=${(+consulta.get('m') || 0) + 1}">Mes siguiente ›</a></p><div class="cal-g" role="table" aria-label="Calendario de ${escapa(nombreDelMes)}"><div class="cal-s" role="row">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(cada => `<b role="columnheader">${cada}</b>`).join('')}</div><div class="cal-d">`;
    for (let cuenta = 0; cuenta < (primerDia.getDay() + 6) % 7; cuenta++) {
      html += '<span class="cal-c vacio"></span>';
    }
    const porDia = [];
    for (let dia = 1; dia <= diasDelMes; dia++) {
      const mesYDia = `${suFiestas}-${fiestasDelMes(dia)}`;
      const lista = [];
      const esteDia = new Date(primerDia.getFullYear(), primerDia.getMonth(), dia);
      fiestas.forEach(fiesta => {
        if (
          fiesta[2] <= fiesta[3]
            ? mesYDia >= fiesta[2] && mesYDia <= fiesta[3]
            : mesYDia >= fiesta[2] || mesYDia <= fiesta[3]
        ) {
          lista.push(['fiesta', fiesta[1]]);
        }
      });
      if (cuentaId) {
        (partida.pets || []).forEach(mitpet => {
          if (mitpet.born) {
            const fecha = new Date(mitpet.born);
            if (
              fecha.getMonth() === esteDia.getMonth() &&
              fecha.getDate() === dia &&
              fecha.getFullYear() < esteDia.getFullYear()
            ) {
              lista.push(['cumple', `Cumpleaños de ${mitpet.name}`]);
            }
          }
        });
      }
      if (cuentaId) {
        (avance.jardin || []).forEach(cada => {
          if (cada) {
            const fecha = new Date(cada.t + loQueTarda());
            if (
              fecha.getMonth() === esteDia.getMonth() &&
              fecha.getDate() === dia &&
              fecha.getFullYear() === esteDia.getFullYear()
            ) {
              lista.push(['cosecha', 'Cosecha del jardín']);
            }
          }
        });
      }
      if (esteDia.getDay() === 0 || esteDia.getDay() === 6) {
        lista.push(['puesto', 'Puestos en la plaza']);
      }
      porDia.push({ dia, sucesos: lista });
      html += `<div class="cal-c${`${esteDia.getFullYear()}-${esteDia.getMonth()}-${dia}` === hoy ? ' cal-hoy' : ''}${lista.some(uno => uno[0] === 'fiesta') ? ' con-fiesta' : ''}" role="cell"><b>${dia}</b>${lista.map(uno => `<span class="cal-e e-${uno[0]}" title="${escapa(uno[1])}">${escapa(uno[1])}</span>`).join('')}</div>`;
    }
    calendarioDyn.innerHTML = `${html}</div></div>${agendaDelMes(porDia)}<p class="cal-ley mini centro"><span class="cal-e e-fiesta">Fiesta</span> <span class="cal-e e-cumple">Cumpleaños</span> <span class="cal-e e-cosecha">Cosecha</span> <span class="cal-e e-puesto">Puestos de fin de semana</span></p>`;
  }
}
