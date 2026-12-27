import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia, marcasDeHoy } from '../cuenta/progreso.js';
import { cuentaId, nombreDeCuenta } from '../cuenta/sesion.js';
import { medidor } from '../economia/medidor.js';
import { VUELTAS_AL_DIA, vueltasDeHoy } from '../economia/ruedas.js';
import { ajustesDelSitio, hayBazar } from '../economia/surtido.js';
import { vacio } from '../mitpet/fichas.js';
import { almacen } from '../nucleo/almacen.js';
import { archivoDe, marcaElPase } from '../nucleo/direccion.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { azarDe, enteroAlAzar, miles, unoDe } from '../nucleo/numeros.js';
import { consulta, CUAL, DATOS, nombresDeTierras } from '../nucleo/pagina.js';
import { claveDelDia, MES } from '../nucleo/tiempo.js';
import {
  comidaAlAzar,
  da,
  icono,
  iconoDe,
  nombreDe,
  queEs,
  quita,
  RAREZAS,
  tiene,
  todoLoQueTiene,
} from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { sonido } from '../sonido/efectos.js';

export function pedazosDeHoy() {
  const plato = partida.clasico.platosDia[claveDelDia()] || {};
  let cuenta = 0;
  for (const otroPlato in DATOS.platos) {
    if (plato[otroPlato]) {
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
  for (let otroCuenta = 0; otroCuenta < plato[1].length; otroCuenta++) {
    vuelta -= plato[1][otroCuenta][2];
    if (vuelta < 0) {
      comida = plato[1][otroCuenta];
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
    html = ` ¡y ${DATOS.acc[uno][0]}!`;
  } else {
    const claves = Object.keys(DATOS.com);
    const otroClave = claves[Math.floor(azar() * claves.length)];
    da(partida, `com:${otroClave}`);
    html = ` y ${DATOS.com[otroClave][0]}.`;
  }
  daExperiencia(4, mensajes);
  return [`Puertita ${clave}: ${miles(suma)} Mitopuntos${html}`];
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
        : `${tarjeta('regalo-cerrado', 'Regalo cerrado con moño dorado', 413, 'flota22')}<p class="centro">${cuentaId ? '<a class="btn grande verde-b" href="regalo.html?accion=regalo">¡Abrir mi regalo!</a>' : '<a href="entrar.html">Entra</a> para abrir tu regalo.'}</p>`;
  }
}

export function pintaDiarias() {
  const diariasDyn = busca('#diarias-dyn');
  if (diariasDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(diariasDyn, 'ver tus diarias');
      return;
    }
    const avance = partida.clasico;
    const hoy = claveDelDia();
    const fecha = new Date();
    const cuantos = Object.keys(avance.explora[hoy] || {}).length;
    const lista = [
      ['regalo.html', 'Regalo diario', 'regalo', avance.regalo === hoy],
      ['rueda.html', 'Rueda del Gran Árbol (3 vueltas)', 'estrella', vueltasDeHoy('arbol') >= VUELTAS_AL_DIA],
      [
        'rueda.html?en=dulce',
        'Rueda de la Torre Dona (3 vueltas)',
        'estrella',
        vueltasDeHoy('dulce') >= VUELTAS_AL_DIA,
      ],
      [
        'rueda.html?en=aurora',
        'Rueda del Carrito de la suerte (3 vueltas)',
        'estrella',
        vueltasDeHoy('aurora') >= VUELTAS_AL_DIA,
      ],
      [
        'comedor.html',
        'Comedor de los Gigantes',
        'corazon',
        pedazosDeHoy() >= 4,
        `${pedazosDeHoy()}/4 platillos gigantes`,
      ],
      [
        'banco.html',
        'Intereses del banco',
        'banco',
        partida.banco.interesClasico === hoy,
        partida.banco.boveda < 10000 ? 'necesitas 10,000 MP en la bóveda' : '',
      ],
      [
        'adviento.html',
        'Calendario de adviento',
        'regalo',
        !!avance.adviento[fecha.getDate()],
        fecha.getMonth() !== 11 || fecha.getDate() > 24 ? 'solo del 1 al 24 de diciembre' : '',
      ],
      [
        'donaciones.html',
        'Árbol de donaciones',
        'corazon',
        ((avance.donTomadas[hoy] || {}).n | 0) >= 5,
        `${(avance.donTomadas[hoy] || {}).n | 0}/5 tomados`,
      ],
      medidor().diaria(),
      ['mapa.html', 'Visitar las tierras', 'mapa', false, `${cuantos} lugares revisados hoy`],
      ['bazar.html', 'Bazar de Kiko', 'carpa', !hayBazar(), hayBazar() ? '¡abierto hoy!' : 'cerrado hoy'],
      [
        'criatura.html',
        'Cuidar a tus Mitpets',
        'huella',
        ((avance.cuidados[hoy] || {}).n | 0) >= 15,
        `${(avance.cuidados[hoy] || {}).n | 0}/15 cuidados con experiencia`,
      ],
    ];
    if (partida.tienda) {
      lista.push([
        'tienda-caja.html',
        'Caja de tu tienda',
        'bolsa',
        !(partida.tienda.caja > 0),
        partida.tienda.caja > 0 ? `${miles(partida.tienda.caja)} MP por recoger` : 'vacía',
      ]);
    }
    diariasDyn.innerHTML = `<table class="tabla"><tr><th></th><th>Diaria</th><th>Estado</th></tr>${lista.map(uno => `<tr><td class="c"><i class="ic ic-${uno[2]}" aria-hidden="true"></i></td><td><a href="${uno[0]}">${escapa(uno[1])}</a>${uno[4] ? `<br><small class="nota">${escapa(uno[4])}</small>` : ''}</td><td class="c">${uno[3] ? '<span class="etiq">✔ Hecho</span>' : '<span class="etiq rosa">Pendiente</span>'}</td></tr>`).join('')}</table>`;
  }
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
        return `<div class="tarjeta"><div class="marco-obj${plato ? '' : ' silueta'}">${icono('com', cada[0], 76)}</div><b>${plato ? escapa(DATOS.com[cada[0]][0]) : '???'}</b><span class="rz rz${cada[1]}">${RAREZAS[cada[1]]}</span><small>${plato ? `Encontrado × ${plato}` : 'Sin encontrar'}</small></div>`;
      })
      .join('');
    platilloDyn.innerHTML = `<p class="centro">${cuentaId ? (mordidas ? '<b>Ya tomaste tu pedazo de hoy.</b> Vuelve mañana por otro.' : `<a class="btn grande verde-b" href="${CUAL}.html?accion=platillo&p=${CUAL}">Tomar un pedazo al azar</a>`) : '<a href="entrar.html">Entra</a> para tomar tu pedazo.'}</p><div class="caja"><h2>Colección de pedazos (${cuenta} de ${plato[1].length})</h2><div class="in"><div class="tarjetas">${texto}</div><p class="centro nota">Los pedazos más raros alimentan más y valen más en tu tienda. <a href="comedor.html">Ver las probabilidades</a>.</p></div></div>`;
  }
}

export function pintaAdviento() {
  const advientoDyn = busca('#adviento-dyn');
  if (advientoDyn) {
    const fecha = new Date();
    const cumple = fecha.getMonth() === 11;
    const dia = fecha.getDate();
    const adviento = cuentaId ? partida.clasico.adviento : {};
    advientoDyn.innerHTML = `${cumple && dia <= 24 ? '' : '<div class="aviso">El calendario abre del 1 al 24 de diciembre. ¡Te esperamos!</div>'}<div class="adviento">${Array.apply(
      null,
      {
        length: 24,
      },
    )
      .map((cada, indice) => {
        const suma = indice + 1;
        if (adviento[suma]) {
          return '<span class="ya" title="Abierta">✔</span>';
        } else if (cumple && suma === dia && cuentaId) {
          return `<a class="hoy" href="adviento.html?accion=adviento" aria-label="Abrir puerta ${suma}">${suma}</a>`;
        } else {
          return `<span class="${cumple && suma < dia ? '' : 'pronto'}">${suma}</span>`;
        }
      })
      .join('')}</div>`;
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

export function pintaLasMordidas() {
  const platoWrap = busca('.plato-wrap');
  if (platoWrap) {
    for (
      var tope = Math.min(9, ((almacen.get('mitopia_mordidas', {}) || {})[claveDelDia()] || {})[CUAL] | 0),
        lista = [
          [86, 30],
          [2, 36],
          [74, 8],
          [12, 10],
          [90, 58],
          [-2, 62],
          [44, -4],
          [60, 2],
          [26, 0],
        ],
        cuenta = 0;
      cuenta < tope;
      cuenta++
    ) {
      platoWrap.insertAdjacentHTML(
        'beforeend',
        `<i class="mordida" style="left:${lista[cuenta][0]}%;top:${lista[cuenta][1]}%"></i>`,
      );
    }
    if (tope) {
      busca('#platillo-dyn').insertAdjacentHTML(
        'afterbegin',
        `<p class="centro nota">Hoy ya se llevaron ${tope} pedazo${tope > 1 ? 's' : ''} en este dispositivo.</p>`,
      );
    }
  }
}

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
    const otroLista = [
      [44, 8],
      [24, 22],
      [64, 20],
      [10, 40],
      [38, 36],
      [60, 42],
      [82, 38],
      [22, 58],
      [50, 56],
      [74, 60],
    ];
    const esteLista = arbol.filter(cada => queEs(cada.k).r);
    let html = `<p class="centro">Puedes tomar hasta <b>5</b> objetos al día (llevas ${cuantos}). Lo que dones cuelga de las ramas para quien lo necesite.</p><div class="arbol-don">${esteLista
      .slice(0, 10)
      .map(
        (cada, indice) =>
          `<div class="cuelga" style="left:${otroLista[indice][0]}%;top:${otroLista[indice][1]}%;animation-delay:-${indice * 0.4}s"><a href="donaciones.html?accion=tomar&t=${cada.t}" title="${escapa(nombreDe(cada.k))} · de ${escapa(cada.de)}" aria-label="Tomar ${escapa(nombreDe(cada.k))}">${iconoDe(cada.k, 48)}</a></div>`,
      )
      .join('')}</div>`;
    html += esteLista.length
      ? `<div class="tarjetas">${esteLista
          .slice(0, 48)
          .map(
            cada =>
              `<div class="tarjeta"><div class="marco-obj">${iconoDe(cada.k, 76)}</div><b>${escapa(nombreDe(cada.k))}</b><small>de ${escapa(cada.de)}</small><a class="btn chico verde-b" href="donaciones.html?accion=tomar&t=${cada.t}">Tomar</a></div>`,
          )
          .join('')}</div>`
      : vacio('plumas', 2, 'El árbol está vacío. ¡Sé la primera persona en donar!');
    const parte = todoLoQueTiene(partida).slice(0, 40);
    html += `<div class="caja"><h2>Donar algo de tu mochila</h2><div class="in">${parte.length ? `<div class="tarjetas">${parte.map(cada => `<div class="tarjeta"><div class="marco-obj">${iconoDe(cada[0], 64)}</div><b>${escapa(nombreDe(cada[0]))}</b><small>× ${cada[1]}</small><a class="btn chico rosa" data-confirma="¿Donar ${escapa(nombreDe(cada[0]))}?" href="donaciones.html?accion=donar&k=${encodeURIComponent(cada[0])}">Donar</a></div>`).join('')}</div>` : vacio('nebulo', 1, 'Tu mochila está vacía.')}</div></div>`;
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
  const otroComida = comidaAlAzar();
  const suma = 3000 + Math.floor(Math.random() * 4000);
  partida.inv[comida] = (partida.inv[comida] | 0) + 1;
  partida.inv[otroComida] = (partida.inv[otroComida] | 0) + 1;
  partida.coins += suma;
  escribeEnElDiario('Rompimos la piñata.');
  return [
    `¡Se rompió la piñata! Cayeron ${DATOS.com[comida][0]}, ${DATOS.com[otroComida][0]} y ${miles(suma)} Mitopuntos.`,
  ];
}

export function pintaPinata() {
  const pinataDyn = busca('#pinata-dyn');
  if (pinataDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(pinataDyn, 'romper la piñata');
      return;
    }
    const pinata = (partida.clasico.premios[claveDelDia()] || {}).pinata;
    const fiestaHoy = busca('.estandarte [class*=fiesta], #fiesta-hoy');
    let cuenta = 0;
    pinataDyn.innerHTML = `<div class="pinata-zona${pinata ? ' rota' : ''}"><button type="button" id="pinata" aria-label="Piñata: dale siete golpes"${pinata ? ' disabled' : ''}><i></i><i></i><i></i><i></i><i></i><i></i><i></i></button><p id="pinata-t">${pinata ? 'La de hoy ya se rompió. ¡Vuelve mañana!' : 'Dale siete golpes para romperla.'}</p></div>`;
    const otroPinata = busca('#pinata');
    if (!pinata) {
      otroPinata.addEventListener('click', () => {
        cuenta++;
        otroPinata.classList.remove('golpe');
        otroPinata.offsetWidth;
        otroPinata.classList.add('golpe');
        sonido.fx('clic');
        busca('#pinata-t').textContent = cuenta < 7 ? `¡Dale, dale, dale! Llevas ${cuenta} de 7.` : '¡Crac!';
        if (cuenta >= 7) {
          marcaElPase(`${archivoDe()}pinata.html`, 'pinata');
          location.href = `pinata.html?accion=pinata&g=${cuenta}`;
        }
      });
    }
  }
}

export function vistePinata() {
  const pinataZona = busca('.pinata-zona');
  if (pinataZona) {
    const mes = MES;
    const texto =
      mes === 11 || mes === 0
        ? 'pinata'
        : mes === 9 || mes === 10
          ? 'ofrenda'
          : mes >= 2 && mes <= 4
            ? 'huevos'
            : 'faroles';
    const datos = {
      pinata: 'Dale siete golpes para romperla.',
      ofrenda: 'Coloca los siete elementos de la ofrenda: toca siete veces.',
      huevos: 'Sacude el arbusto siete veces para encontrar los huevos.',
      faroles: 'Enciende los siete faroles: toca siete veces.',
    };
    pinataZona.classList.add(`act-${texto}`);
    pinataZona.dataset.act = texto;
    const pinataT = busca('#pinata-t');
    if (pinataT && !pinataZona.classList.contains('rota')) {
      pinataT.textContent = datos[texto];
    }
    const titulo = busca('.titulo-pag h1');
    if (titulo && texto !== 'pinata') {
      titulo.textContent = {
        ofrenda: 'Ofrenda del día',
        huevos: 'Búsqueda de huevos',
        faroles: 'Faroles del día',
      }[texto];
    }
  }
}

export function pintaCalendario() {
  const calendarioDyn = busca('#calendario-dyn');
  if (calendarioDyn) {
    const fecha = new Date();
    const anio = fecha.getFullYear();
    const texto = fecha.getMonth() + (+consulta.get('m') || 0);
    const otroFecha = new Date(anio, texto, 1);
    const diasDelMes = new Date(otroFecha.getFullYear(), otroFecha.getMonth() + 1, 0).getDate();
    const avance = cuentaId ? clasico() : {};
    let html = '';
    function fiestasDelMes(mes) {
      return `0${mes}`.slice(-2);
    }
    const suFiestas = fiestasDelMes(otroFecha.getMonth() + 1);
    const fiestas = DATOS.fiestas || [];
    const otroTexto = `${fecha.getFullYear()}-${fecha.getMonth()}-${fecha.getDate()}`;
    const esteTexto = otroFecha.toLocaleDateString('es-MX', {
      month: 'long',
      year: 'numeric',
    });
    html += `<p class="fila centro cal-nav"><a class="btn chico gris" href="calendario.html?m=${(+consulta.get('m') || 0) - 1}">‹ Mes anterior</a><b class="cal-mes">${escapa(esteTexto.charAt(0).toUpperCase() + esteTexto.slice(1))}</b><a class="btn chico gris" href="calendario.html?m=${(+consulta.get('m') || 0) + 1}">Mes siguiente ›</a></p><div class="cal-g" role="table" aria-label="Calendario de ${escapa(esteTexto)}"><div class="cal-s" role="row">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(cada => `<b role="columnheader">${cada}</b>`).join('')}</div><div class="cal-d">`;
    for (let cuenta = 0; cuenta < (otroFecha.getDay() + 6) % 7; cuenta++) {
      html += '<span class="cal-c vacio"></span>';
    }
    for (var otroCuenta = 1; otroCuenta <= diasDelMes; otroCuenta++) {
      const textoDeAqui = `${suFiestas}-${fiestasDelMes(otroCuenta)}`;
      const lista = [];
      const esteFecha = new Date(otroFecha.getFullYear(), otroFecha.getMonth(), otroCuenta);
      fiestas.forEach(fiesta => {
        if (
          fiesta[2] <= fiesta[3]
            ? textoDeAqui >= fiesta[2] && textoDeAqui <= fiesta[3]
            : textoDeAqui >= fiesta[2] || textoDeAqui <= fiesta[3]
        ) {
          lista.push(['fiesta', fiesta[1]]);
        }
      });
      if (cuentaId) {
        (partida.pets || []).forEach(mitpet => {
          if (mitpet.born) {
            const fecha = new Date(mitpet.born);
            if (
              fecha.getMonth() === esteFecha.getMonth() &&
              fecha.getDate() === otroCuenta &&
              fecha.getFullYear() < esteFecha.getFullYear()
            ) {
              lista.push(['cumple', `Cumpleaños de ${mitpet.name}`]);
            }
          }
        });
      }
      if (cuentaId) {
        (avance.jardin || []).forEach(cada => {
          if (cada) {
            const fecha = new Date(cada.t + 172800000);
            if (
              fecha.getMonth() === esteFecha.getMonth() &&
              fecha.getDate() === otroCuenta &&
              fecha.getFullYear() === esteFecha.getFullYear()
            ) {
              lista.push(['cosecha', 'Cosecha del jardín']);
            }
          }
        });
        (avance.frutales || []).forEach(frutal => {
          const fecha = new Date(frutal.t + 345600000);
          if (
            fecha.getMonth() === esteFecha.getMonth() &&
            fecha.getDate() === otroCuenta &&
            fecha.getFullYear() === esteFecha.getFullYear()
          ) {
            lista.push(['cosecha', 'Fruto del frutal']);
          }
        });
      }
      if (esteFecha.getDay() === 0 || esteFecha.getDay() === 6) {
        lista.push(['puesto', 'Puestos en la plaza']);
      }
      html += `<div class="cal-c${`${esteFecha.getFullYear()}-${esteFecha.getMonth()}-${otroCuenta}` === otroTexto ? ' hoy' : ''}${lista.some(uno => uno[0] === 'fiesta') ? ' con-fiesta' : ''}" role="cell"><b>${otroCuenta}</b>${lista.map(uno => `<span class="cal-e e-${uno[0]}" title="${escapa(uno[1])}">${escapa(uno[1])}</span>`).join('')}</div>`;
    }
    calendarioDyn.innerHTML = `${html}</div></div><p class="cal-ley mini centro"><span class="cal-e e-fiesta">Fiesta</span> <span class="cal-e e-cumple">Cumpleaños</span> <span class="cal-e e-cosecha">Cosecha</span> <span class="cal-e e-puesto">Puestos de fin de semana</span></p>`;
  }
}
