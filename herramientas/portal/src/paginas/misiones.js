/* Misiones del día, logros por niveles, libro de sabores y la primera hora con Don Sabio. */
import { daExperiencia, experienciaQuePide, tituloDeNivel, TITULOS_POR_NIVEL } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { regala } from '../economia/libro.js';
import { RUEDAS, vueltasDeHoy } from '../economia/ruedas.js';
import { surtido } from '../economia/surtido.js';
import { cabosDeHoy, cabosRecogidos, memoriasOidas, nudosApretados, quedanMemorias } from '../mundo/trenza.js';
import { apuntaElAviso } from '../nucleo/avisos.js';
import { barraDeAvance, busca, escapa, pideCuenta, signo, todos } from '../nucleo/dom.js';
import { azarDe, masMitopuntos, miles, unoDe } from '../nucleo/numeros.js';
import { cuantasTierras, DATOS, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { comidaAlAzar, guardaEnLaMochila, icono } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { MUDANZA } from '../portada/guion-de-la-mudanza.js';
import { mudanzaPremio, mudanzaTermina } from '../portada/mudanza.js';
import { hayConsulta, pocionesDescubiertas, pocionesPreparadas, vecinosCurados } from '../pociones/en-el-mundo.js';
import { pedazosDeHoy } from './diarias.js';

export function progreso() {
  const avance = partida.clasico;
  let guardado = avance.m236;
  if (!guardado || typeof guardado !== 'object') {
    guardado = avance.m236 = {};
  }
  guardado.dias = guardado.dias | 0;
  guardado.misTot = guardado.misTot | 0;
  guardado.ruedasTot = guardado.ruedasTot | 0;
  if (!guardado.sab || typeof guardado.sab !== 'object') {
    guardado.sab = {};
  }
  if (!guardado.log || typeof guardado.log !== 'object') {
    guardado.log = {};
  }
  if (!guardado.guia || typeof guardado.guia !== 'object') {
    guardado.guia = {};
  }
  if (!guardado.ev || typeof guardado.ev !== 'object' || guardado.evd !== claveDelDia()) {
    guardado.ev = {};
    guardado.evd = claveDelDia();
  }
  if (!guardado.mis || guardado.mis.d !== claveDelDia()) {
    nuevasMisiones(guardado);
  }
  return guardado;
}

function cuantosSabores() {
  const sab = (partida.clasico.m236 && partida.clasico.m236.sab) || {};
  let cuenta = 0;
  for (const clave in sab) {
    if (DATOS.com[clave] && sab[clave] > 0) {
      cuenta++;
    }
  }
  return cuenta;
}

function cuantasComidas() {
  return Object.keys(DATOS.com).length;
}

function ruedasDeHoy() {
  let cuenta = 0;
  for (const rueda in RUEDAS) {
    cuenta += vueltasDeHoy(rueda);
  }
  return cuenta;
}

function tierrasDeHoy() {
  const visTieD = partida.clasico.visTieD || {};
  let cuenta = 0;
  const hoy = claveDelDia();
  for (const tierra in TIERRAS) {
    if (visTieD[tierra] === hoy) {
      cuenta++;
    }
  }
  return cuenta;
}

export function cuantasEstampas() {
  const estampas = partida.clasico.estampas || {};
  let cuenta = 0;
  for (const tierra in TIERRAS) {
    cuenta += (estampas[tierra] || []).length;
  }
  return cuenta;
}

function cuantasRecetas() {
  return Object.keys(partida.clasico.recetas || {}).length;
}

function puntoDePartida() {
  return {
    comidas: partida.stats.comidas | 0,
    games: partida.stats.games | 0,
    cuid: partida.clasico.totalCuid | 0,
    sab: cuantosSabores(),
    est: cuantasEstampas(),
    poc: pocionesPreparadas(),
    cur: vecinosCurados(),
    mem: memoriasOidas(),
  };
}

/* [id, texto ({n} = meta), icono, a dónde ir, metas posibles, medidor(b, m), ¿se puede hoy?] */
const MISIONES = [
  [
    'comer',
    'Dale de comer {n} veces a tus Mitpets',
    'comida',
    'mochila.html',
    [2, 3],
    function (base) {
      return (partida.stats.comidas | 0) - base.comidas;
    },
  ],
  [
    'jugar',
    'Juega {n} partidas en el Salón de juegos',
    'control',
    'juegos.html',
    [2, 3],
    function (base) {
      return (partida.stats.games | 0) - base.games;
    },
  ],
  [
    'cuidar',
    'Apapacha, baña o juega con tus Mitpets {n} veces',
    'corazon',
    'criatura.html',
    [3, 5],
    function (base) {
      return (partida.clasico.totalCuid | 0) - base.cuid;
    },
    function () {
      return partida.pets.length > 0;
    },
  ],
  [
    'tierras',
    'Visita {n} tierras distintas del mapa',
    'mapa',
    'mapa.html',
    [2, 3],
    function () {
      return tierrasDeHoy();
    },
  ],
  [
    'rueda',
    'Gira {n} veces las ruedas de la suerte',
    'rueda',
    'rueda.html',
    [2, 3],
    function () {
      return ruedasDeHoy();
    },
  ],
  [
    'cocinar',
    'Cocina una receta en la Cocina del Centro de Mitopía',
    'plato',
    'cocina.html',
    [1],
    function (base, meta) {
      return meta.ev.cocinar | 0;
    },
  ],
  [
    'probar',
    'Prueba un sabor que nunca habías probado',
    'libro',
    'album.html?hoja=sabores',
    [1],
    function (base) {
      return cuantosSabores() - base.sab;
    },
    function () {
      return partida.pets.length > 0 && cuantosSabores() < cuantasComidas();
    },
  ],
  [
    'comprar',
    'Compra algo en las tiendas del Centro de Mitopía',
    'bolsa',
    'isla.html',
    [1, 2],
    function (base, meta) {
      return meta.ev.comprar | 0;
    },
  ],
  [
    'platillo',
    'Come un pedazo de un platillo gigante',
    'plato',
    'mapa.html',
    [1],
    function () {
      return pedazosDeHoy();
    },
  ],
  [
    'estampa',
    'Consigue una estampa nueva para tu álbum',
    'cuadro',
    'mapa.html',
    [1],
    function (base) {
      return cuantasEstampas() - base.est;
    },
    function () {
      return cuantasEstampas() < Object.keys(TIERRAS).length * 4;
    },
  ],
  [
    'pocion',
    'Prepara una poción en el caldero de Doña Ruda',
    'gota',
    'pociones.html',
    [1],
    function (base) {
      return pocionesPreparadas() - base.poc;
    },
  ],
  [
    'curar',
    'Cura a un vecino en la Consulta de Doña Ruda',
    'corazon',
    'pociones.html?hoja=consulta',
    [1],
    function (base) {
      return vecinosCurados() - base.cur;
    },
    hayConsulta,
  ],
  ['cabos', 'Recoge {n} cabos sueltos de la Trenza', 'trenza', 'cuaderno.html#hoy', [2, 3], cabosDeHoy],
  [
    'memorias',
    'Oye lo que recuerdan {n} de tus objetos',
    'trenza',
    'cuaderno.html#memorias',
    [2, 3],
    function (base) {
      return memoriasOidas() - base.mem;
    },
    function () {
      return quedanMemorias(3);
    },
  ],
];

function misionPorClave(id) {
  for (let vuelta = 0; vuelta < MISIONES.length; vuelta++) {
    if (MISIONES[vuelta][0] === id) {
      return MISIONES[vuelta];
    }
  }
  return null;
}

function nuevasMisiones(guardado) {
  const azar = azarDe(`mis236${claveDelDia()}${cuentaId || ''}`);
  const posibles = MISIONES.filter(mision => !mision[6] || mision[6]());
  const lista = [];
  for (let vuelta = 0; vuelta < 3 && posibles.length; vuelta++) {
    const entero = Math.floor(azar() * posibles.length);
    const mision = posibles.splice(entero, 1)[0];
    const meta = mision[4][Math.floor(azar() * mision[4].length)];
    lista.push([mision[0], meta, 3000 + vuelta * 1000 + (meta > 2 ? 1000 : 0), 0]);
  }
  guardado.mis = {
    d: claveDelDia(),
    b: puntoDePartida(),
    l: lista,
    cofre: 0,
    com: comidaAlAzar(azar),
  };
}

function textoDeMision(mision, meta) {
  return mision[1].replace('{n}', meta);
}

/* Sellos de visita: cada día que entras suma, y nunca se pierden. */
const SELLOS_DE_VISITA = [
  [1, 2000],
  [3, 5000],
  [7, 15000],
  [14, 25000],
  [21, 30000],
  [30, 50000],
  [45, 60000],
  [60, 80000],
  [90, 100000],
  [100, 150000],
  [150, 150000],
  [200, 200000],
  [300, 250000],
  [365, 365000],
];

/* Logros: [id, nombre, qué cuenta, icono, valor, [bronce, plata, oro]] */
export const LOGROS_POR_NIVEL = [
  [
    'comidas',
    'Buen diente',
    'Comidas que diste a tus Mitpets',
    'comida',
    function () {
      return partida.stats.comidas | 0;
    },
    [10, 100, 500],
  ],
  ['sabores', 'Paladar curioso', 'Sabores distintos en tu libro', 'libro', cuantosSabores, [10, 50, cuantasComidas()]],
  [
    'partidas',
    'Siempre en juego',
    'Partidas jugadas',
    'control',
    function () {
      return partida.stats.games | 0;
    },
    [10, 100, 500],
  ],
  [
    'carino',
    'Mucho cariño',
    'Cuidados a tus Mitpets',
    'corazon',
    function () {
      return partida.clasico.totalCuid | 0;
    },
    [10, 100, 500],
  ],
  ['recetas', 'Chef de Mitopía', 'Recetas descubiertas en la Cocina', 'plato', cuantasRecetas, [3, 15, 40]],
  [
    'misiones',
    'Manos a la obra',
    'Misiones del día cumplidas',
    'estrella',
    function () {
      return partida.clasico.m236.misTot | 0;
    },
    [5, 50, 200],
  ],
  [
    'fiel',
    'Corazón fiel',
    'Días que visitaste Mitopía',
    'calendario',
    function () {
      return partida.clasico.m236.dias | 0;
    },
    [7, 30, 100],
  ],
  [
    'viajero',
    'Trotamundos',
    'Tierras que ya visitaste',
    'mapa',
    function () {
      return cuantasTierras(partida.clasico.visTie || {});
    },
    [3, 6, 9],
  ],
  ['album', 'Álbum de estampas', 'Estampas pegadas en tu álbum', 'cuadro', cuantasEstampas, [9, 18, 36]],
  [
    'sorpresas',
    'Buscasorpresas',
    'Sorpresas escondidas encontradas',
    'lupa',
    function () {
      return cuantasTierras(partida.clasico.huevos || {});
    },
    [3, 6, 9],
  ],
  [
    'familia',
    'Gran familia',
    'Mitpets en tu familia',
    'huella',
    function () {
      return partida.pets.length;
    },
    [1, 3, 5],
  ],
  [
    'moda',
    'A la moda',
    'Accesorios en tu colección',
    'percha',
    function () {
      return partida.owned.length;
    },
    [25, 150, 500],
  ],
  [
    'ahorro',
    'Alcancía de oro',
    'Mitopuntos en la bóveda del banco',
    'banco',
    function () {
      return partida.banco.boveda | 0;
    },
    [100000, 1000000, 10000000],
  ],
  [
    'suerte',
    'Buena suerte',
    'Vueltas a las ruedas de la suerte',
    'rueda',
    function () {
      return partida.clasico.m236.ruedasTot | 0;
    },
    [10, 100, 500],
  ],
  ['pociones', 'Mano de botica', 'Pociones que sabes preparar', 'gota', pocionesDescubiertas, [5, 20, 50]],
  ['nudos', 'Trenza firme', 'Nudos de la Trenza que apretaste', 'trenza', nudosApretados, [1, 9, 36]],
  ['memorias', 'Buena memoria', 'Objetos que te contaron lo que recuerdan', 'trenza', memoriasOidas, [10, 100, 500]],
  ['cabos', 'Cabo por cabo', 'Cabos sueltos que recogiste', 'trenza', cabosRecogidos, [3, 60, 300]],
];

export const NIVELES = ['Bronce', 'Plata', 'Oro'];
const PREMIO_POR_NIVEL = [5000, 15000, 40000];
const EXPERIENCIA_POR_NIVEL = [5, 10, 20];

/* Primera hora guiada con Don Sabio */
const PASOS_DE_DON_SABIO = [
  function () {
    return partida.pets.length > 0;
  },
  function () {
    return (partida.stats.comidas | 0) > 0;
  },
  function () {
    return cuantasTierras(partida.clasico.visTie || {}) > 0;
  },
  function () {
    return (partida.stats.games | 0) > 0;
  },
  function () {
    return (partida.clasico.m236.ruedasTot | 0) > 0 || ruedasDeHoy() > 0;
  },
  function () {
    return (partida.clasico.m236.misTot | 0) > 0;
  },
].map((cumplido, indice) => {
  const paso = MUDANZA.PASOS[indice];
  return [paso.titulo, paso.cuenta, paso.pagina, paso.boton, cumplido];
});

const SABIO =
  '<img class="sabio-cara" src="img/tenderos22/centro-retrato.webp" width="96" height="96" alt="Don Sabio" decoding="async">';

function medalla(nivel, icono, tam) {
  return `<span class="medalla236 t${nivel}"${tam ? ` style="--m:${tam}px"` : ''}>${signo(icono)}</span>`;
}

const DEL_COFRE = 10000;

/* Entrega lo que trae el cofre del día y dice qué comida venía. */
function abreElCofre(comida) {
  const trae = DATOS.com[comida] ? comida : comidaAlAzar();
  regala(DEL_COFRE);
  guardaEnLaMochila(trae);
  return trae;
}

/* ---------- lo que hacen las pociones ---------- */
export const elCofreYaSeAbrio = () => !!progreso().mis.cofre;

/* «Reflejo del Cofre»: el cofre de hoy, otra vez. Dice qué traía. */
export function abreOtraVezElCofre() {
  const comida = abreElCofre(comidaAlAzar());
  return `${miles(DEL_COFRE)} Mitopuntos y ${DATOS.com[comida][0]}`;
}

/* Las misiones de hoy que todavía no se cumplen: [[su lugar, lo que pide]]. */
export function misionesPendientes() {
  return progreso()
    .mis.l.map(([id, meta, , hecha], lugar) => (hecha ? null : [lugar, textoDeMision(misionPorClave(id), meta)]))
    .filter(Boolean);
}

/* Las misiones que hoy no tocaron y que todavía no están cumplidas, cada una con su meta más larga: [[misión, meta]]. */
function otrasMisiones() {
  const avance = progreso();
  const { l, b } = avance.mis;
  return MISIONES.filter(mision => !l.some(([id]) => id === mision[0]) && (!mision[6] || mision[6]()))
    .map(mision => [mision, Math.max(...mision[4])])
    .filter(([mision, meta]) => mision[5](b, avance) < meta);
}

export const hayOtraMision = () => otrasMisiones().length > 0;

/* «Página al Vuelo»: cambia una misión por otra que hoy no estaba. Dice lo que pide la nueva. */
export function cambiaUnaMision(lugar) {
  const { mis } = progreso();
  const [mision, meta] = unoDe(otrasMisiones());
  mis.l[lugar] = [mision[0], meta, mis.l[lugar][2], 0];
  return textoDeMision(mision, meta);
}

export function revisaElProgreso() {
  const avance = progreso();
  const hoy = claveDelDia();
  const msg = [];
  /* vueltas de rueda (para logros y la guía) */
  if (avance.rsd !== hoy) {
    avance.rsd = hoy;
    avance.rs = 0;
  }
  const ruedas = ruedasDeHoy();
  if (ruedas > avance.rs) {
    avance.ruedasTot += ruedas - avance.rs;
    avance.rs = ruedas;
  }
  /* sellos de visita */
  if (avance.dia !== hoy) {
    avance.dia = hoy;
    avance.dias++;
    SELLOS_DE_VISITA.forEach(sello => {
      if (sello[0] === avance.dias) {
        regala(sello[1]);
        apuntaElAviso(
          signo('calendario'),
          avance.dias === 1 ? '¡Tu primer sello de visita!' : `¡${avance.dias} sellos de visita!`,
          avance.dias === 1
            ? 'Cada día que entras suma un sello, y nunca se pierden.'
            : 'Gracias por volver a Mitopía. Tus sellos nunca se pierden.',
          masMitopuntos(sello[1]),
        );
      }
    });
  }
  const mis = avance.mis;
  mis.l.forEach(cada => {
    if (cada[3]) {
      return;
    }
    const mision = misionPorClave(cada[0]);
    if (mision && mision[5](mis.b, avance) >= cada[1]) {
      cada[3] = 1;
      avance.misTot++;
      regala(cada[2]);
      daExperiencia(5, msg);
      apuntaElAviso(signo(mision[2]), '¡Misión cumplida!', textoDeMision(mision, cada[1]), masMitopuntos(cada[2]));
    }
  });
  if (!mis.cofre && mis.l.length && mis.l.every(cada => cada[3])) {
    mis.cofre = 1;
    mis.com = abreElCofre(mis.com);
    daExperiencia(10, msg);
    apuntaElAviso(
      '<span class="cofre236 abierto" aria-hidden="true"></span>',
      '¡Abriste el cofre del día!',
      `Cumpliste las tres misiones. Dentro había ${DATOS.com[mis.com][0]} (ya está en tu mochila).`,
      masMitopuntos(DEL_COFRE),
    );
  }
  /* logros por niveles: bronce, plata y oro */
  LOGROS_POR_NIVEL.forEach(logro => {
    const valor = logro[4]();
    for (let cuenta = 0; cuenta < 3; cuenta++) {
      const suma = logro[0] + cuenta;
      if (!avance.log[suma] && valor >= logro[5][cuenta]) {
        avance.log[suma] = Date.now();
        regala(PREMIO_POR_NIVEL[cuenta]);
        daExperiencia(EXPERIENCIA_POR_NIVEL[cuenta], msg);
        apuntaElAviso(
          medalla(cuenta, logro[3], 44),
          `Medalla de ${NIVELES[cuenta].toLowerCase()}: ${logro[1]}`,
          `${logro[2]}: ${miles(logro[5][cuenta])}.`,
          masMitopuntos(PREMIO_POR_NIVEL[cuenta]),
        );
      }
    }
  });
  /* cofres del camino de niveles (cada 5 niveles) */
  if (typeof avance.nc !== 'number') {
    avance.nc = Math.floor(partida.level / 5) * 5;
  }
  while (partida.level >= avance.nc + 5) {
    avance.nc += 5;
    const monto = avance.nc * 2000;
    regala(monto);
    apuntaElAviso(
      '<span class="cofre236 abierto" aria-hidden="true"></span>',
      `¡Cofre del nivel ${avance.nc}!`,
      `Llegaste al nivel ${avance.nc} del camino.`,
      masMitopuntos(monto),
    );
  }
  /* primera hora guiada */
  const guia = avance.guia;
  if (!guia.ini) {
    guia.ini = 1;
    guia.p = 0;
    if (partida.level >= 4 || (partida.clasico.visitas | 0) > 40) {
      guia.fin = 1;
      guia.vet = 1;
    }
  }
  if (!guia.fin) {
    while (guia.p < PASOS_DE_DON_SABIO.length && PASOS_DE_DON_SABIO[guia.p][4]()) {
      guia.p++;
      regala(2000);
      daExperiencia(3, msg);
      apuntaElAviso.apply(null, mudanzaPremio(guia.p - 1, masMitopuntos(2000)));
    }
    if (guia.p >= PASOS_DE_DON_SABIO.length) {
      guia.fin = 1;
      regala(10000);
      apuntaElAviso.apply(null, mudanzaTermina(guia, masMitopuntos(10000)));
    }
  }
  msg.forEach(texto => {
    apuntaElAviso(signo('estrella'), '¡Subiste de nivel!', texto, '');
  });
}

export function pintaMisiones() {
  const misionesDyn = busca('#misiones-dyn');
  if (!misionesDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(misionesDyn, 'tus misiones');
  }
  const avance = progreso();
  const mis = avance.mis;
  const hechas = mis.l.filter(cada => cada[3]).length;
  const man = new Date();
  man.setHours(24, 0, 0, 0);
  const html = `<div class="mis236">${mis.l
    .map(cada => {
      const mision = misionPorClave(cada[0]);
      if (!mision) {
        return '';
      }
      const tope = Math.max(0, Math.min(cada[1], mision[5](mis.b, avance)));
      return `<div class="mision236${cada[3] ? ' hecha' : ''}"><span class="m236-ic">${signo(mision[2])}</span><div class="m236-tx"><b>${escapa(textoDeMision(mision, cada[1]))}</b>${barraDeAvance(cada[3] ? cada[1] : tope, cada[1])}<small>${cada[3] ? cada[1] : tope} de ${cada[1]} · premio ${miles(cada[2])} MP</small></div><span class="m236-acc">${cada[3] ? '<span class="etiq">✔ Cumplida</span>' : `<a class="btn chico" href="${mision[3]}">Ir</a>`}</span></div>`;
    })
    .join('')}</div>`;
  const cof = `<div class="caja cofre-caja236"><div class="in"><span class="cofre236${mis.cofre ? ' abierto' : ''}" aria-hidden="true"></span><div><h3>${mis.cofre ? '¡Cofre del día abierto!' : 'Cofre del día'}</h3><p>${mis.cofre ? `Te dio 10,000 MP y ${escapa((DATOS.com[mis.com] || ['una comida'])[0])}.` : `Cumple las tres misiones y ábrelo: 10,000 MP y una comida sorpresa. Llevas ${hechas} de 3.`}</p><small class="nota">Mañana habrá misiones nuevas a medianoche, hora de Mitopía. Si hoy no te da tiempo, no pasa nada: no se pierde nada.</small></div></div></div>`;
  const sig = SELLOS_DE_VISITA.filter(sello => sello[0] > avance.dias)[0];
  const sel = `<div class="caja"><h2>${signo('calendario')} Sellos de visita</h2><div class="in"><p>Llevas <b>${miles(avance.dias)}</b> día${avance.dias === 1 ? '' : 's'} en Mitopía. Cada día que entras suma un sello, aunque no vengas seguido: <b>los sellos nunca se pierden</b>.${sig ? ` Próximo regalo en el sello ${sig[0]}: ${miles(sig[1])} MP.` : ''}</p><ol class="sellos236">${SELLOS_DE_VISITA.map(
    sello => {
      const ganado = avance.dias >= sello[0];
      return `<li class="${ganado ? 'ok' : ''}${sig && sig[0] === sello[0] ? ' sig' : ''}"><span>${sello[0]}</span><small>${sello[1] >= 1000 ? `${miles(sello[1] / 1000)} mil` : miles(sello[1])}</small></li>`;
    },
  ).join('')}</ol></div></div>`;
  const guia = avance.guia;
  const trozo = `<div class="caja"><h2>${signo('libro')} La mudanza de tu Mitpet</h2><div class="in fila-sabio">${SABIO}<div>${guia.fin ? `<p>${guia.vet ? 'Ya conoces Mitopía de sobra, así que Don Sabio te deja explorar a tu ritmo.' : '¡Terminaron la mudanza! Tu Mitpet ya vive en Mitopía.'}</p>` : `<p>Vas en el paso <b>${guia.p + 1} de ${PASOS_DE_DON_SABIO.length}</b>: ${escapa(PASOS_DE_DON_SABIO[guia.p][0])}.</p>${guia.oculta ? '<p><button type="button" class="chico verde-b" id="guia236">Seguir con la mudanza</button></p>' : ''}`}<ol class="pasos236">${PASOS_DE_DON_SABIO.map((paso, indice) => `<li class="${guia.fin || indice < guia.p ? 'ok' : ''}">${escapa(paso[0])}</li>`).join('')}</ol></div></div></div>`;
  misionesDyn.innerHTML = `<p class="centro">${hechas === 3 ? '¡Cumpliste todas las misiones de hoy! ' : 'Tres misiones nuevas cada día. '}Cada una da Mitopuntos y experiencia.</p>${html}${cof}<p class="centro fila"><a class="btn" href="album.html?hoja=logros">${signo('trofeo')} Mis logros</a> <a class="btn" href="album.html?hoja=sabores">${signo('libro')} Libro de sabores</a></p>${sel}${trozo}`;
  const laGuia = busca('#guia236');
  if (laGuia) {
    laGuia.addEventListener('click', () => {
      guia.oculta = 0;
      guardaLaPartida();
      location.reload();
    });
  }
}

export function pintaLogros() {
  const logrosDyn = busca('#logros-dyn');
  if (!logrosDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(logrosDyn, 'tus logros');
  }
  const avance = progreso();
  const lista = [0, 0, 0];
  LOGROS_POR_NIVEL.forEach(logro => {
    for (let cuenta = 0; cuenta < 3; cuenta++) {
      if (avance.log[logro[0] + cuenta]) {
        lista[cuenta]++;
      }
    }
  });
  const top = `<div class="resumen236">${[2, 1, 0].map(nivel => `<div>${medalla(nivel, 'trofeo', 52)}<b>${lista[nivel]}</b><small>${NIVELES[nivel]}</small></div>`).join('')}</div>`;
  const lst = `<div class="logros236">${LOGROS_POR_NIVEL.map(logro => {
    const valor = logro[4]();
    let cuenta = 0;
    while (cuenta < 3 && avance.log[logro[0] + cuenta]) {
      cuenta++;
    }
    const sig = cuenta < 3 ? logro[5][cuenta] : logro[5][2];
    return `<div class="logro236${cuenta ? '' : ' nada'}">${medalla(cuenta ? cuenta - 1 : -1, logro[3], 56)}<div><b>${escapa(logro[1])}</b><small>${escapa(logro[2])}</small>${cuenta < 3 ? `${barraDeAvance(valor, sig)}<small class="nota">${miles(Math.min(valor, sig))} / ${miles(sig)} para ${NIVELES[cuenta].toLowerCase()} (${miles(PREMIO_POR_NIVEL[cuenta])} MP)</small>` : '<small class="nota oro236">¡Las tres medallas!</small>'}<span class="t236">${[0, 1, 2].map(clave => `<i class="t${clave}${avance.log[logro[0] + clave] ? ' ok' : ''}" title="${NIVELES[clave]}: ${miles(logro[5][clave])}"></i>`).join('')}</span></div></div>`;
  }).join('')}</div>`;
  const level = partida.level;
  const cuantos = partida.xp | 0;
  const need = experienciaQuePide();
  const des = Math.max(1, level - 1);
  const nodos = [];
  for (let vuelta = des; vuelta < des + 8; vuelta++) {
    nodos.push(vuelta);
  }
  function tit(monto) {
    let html = '';
    TITULOS_POR_NIVEL.forEach(titulo => {
      if (titulo[0] === monto) {
        html = titulo[1];
      }
    });
    return html;
  }
  const cam = `<div class="caja"><h2>${signo('estrella')} Camino de niveles</h2><div class="in"><p>Nivel <b>${level}</b> · ${escapa(tituloDeNivel())}. Te faltan <b>${miles(need - cuantos)}</b> puntos de experiencia para el nivel ${level + 1}.</p>${barraDeAvance(cuantos, need)}<ol class="camino236">${nodos
    .map(nodo => {
      const cumple = nodo % 5 === 0;
      const texto = tit(nodo);
      return `<li class="${nodo < level ? 'ok' : nodo === level ? 'aqui' : ''}${cumple ? ' cofre' : ''}"><span>${nodo}</span><small>${cumple ? `Cofre: ${miles(nodo * 2000)} MP` : `+${miles(nodo * 2000)} MP`}${texto ? `<br><b>${escapa(texto)}</b>` : ''}</small></li>`;
    })
    .join(
      '',
    )}</ol><small class="nota">Ganas experiencia cuidando, comiendo, jugando y cumpliendo misiones. Cada nivel da Mitopuntos y cada 5 niveles hay un cofre.</small></div></div>`;
  logrosDyn.innerHTML = `${top + cam}<h2 class="centro">Medallas</h2>${lst}<p class="centro"><a class="btn" href="album.html?hoja=avatares">${signo('feliz')} Ver mis avatares</a> <a class="btn" href="diarias.html?hoja=misiones">${signo('calendario')} Misiones del día</a></p>`;
}

function pistaDeCocina() {
  const rec = partida.clasico.recetas || {};
  const azar = azarDe(`pista236${claveDelDia()}${cuentaId || ''}`);
  const tengo = Object.keys(partida.inv).filter(
    clave => partida.inv[clave] > 0 && DATOS.com[clave] && (!DATOS.platoDe || !DATOS.platoDe[clave]),
  );
  const todos = Object.keys(DATOS.com).filter(
    clave => (!DATOS.platoDe || !DATOS.platoDe[clave]) && DATOS.com[clave][5] > 0,
  );
  for (let cuenta = 0; cuenta < 60; cuenta++) {
    const opciones = tengo.length > 1 && cuenta < 40 ? tengo : todos;
    const clave = opciones[Math.floor(azar() * opciones.length)];
    const conCual = opciones[Math.floor(azar() * opciones.length)];
    if (!clave || !conCual || clave === conCual) {
      continue;
    }
    const texto = [clave, conCual].sort().join('+');
    if (!rec[texto]) {
      return [clave, conCual, partida.inv[clave] > 0 && partida.inv[conCual] > 0];
    }
  }
  return null;
}

export function pintaSabores() {
  const saboresDyn = busca('#sabores-dyn');
  if (!saboresDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(saboresDyn, 'tu libro de sabores');
  }
  const avance = progreso();
  const ids = Object.keys(DATOS.com).sort((una, otra) => {
    if (DATOS.com[una][0] < DATOS.com[otra][0]) {
      return -1;
    } else {
      return 1;
    }
  });
  const valor = cuantosSabores();
  const cuantos = ids.length;
  const pista = pistaDeCocina(avance);
  const html = `<div class="sabores236" id="sab-lista">${ids
    .map(id => {
      const cuantos = avance.sab[id] | 0;
      return `<div class="sabor236${cuantos ? '' : ' no'}" data-p="${cuantos ? 1 : 0}">${icono('com', id, 64)}<b>${escapa(DATOS.com[id][0])}</b><small>${cuantos ? `Probado ×${cuantos}` : 'Por probar'}</small></div>`;
    })
    .join('')}</div>`;
  const trozo = pista
    ? `<div class="caja pista236"><div class="in"><img src="img/tenderos22/cafeteria-retrato.webp" width="80" height="80" alt="" class="sabio-cara"><div><h3>Pista del día de Misha</h3><p>«Prueba a mezclar <b>${escapa(DATOS.com[pista[0]][0])}</b> con <b>${escapa(DATOS.com[pista[1]][0])}</b> en la olla. Nadie te ha contado qué sale…»</p><p><a class="btn chico verde-b" href="cocina.html?pa=${pista[0]}&pb=${pista[1]}">${pista[2] ? '¡Vamos a la Cocina!' : 'Ver la Cocina'}</a>${
        pista[2]
          ? ''
          : ` <small class="nota">${pista
              .slice(0, 2)
              .filter(cual => !(partida.inv[cual] > 0) && surtido.reglas.donde('com', cual).length)
              .map(cual => `${escapa(DATOS.com[cual][0])}: ${surtido.enlaces('com', cual)}`)
              .join('. ')}</small>`
      }</p></div></div></div>`
    : '';
  saboresDyn.innerHTML = `<p class="centro">Cada comida que le das a tu Mitpet queda anotada aquí. Llevas <b>${valor}</b> de ${cuantos} sabores y <b>${cuantasRecetas()}</b> recetas descubiertas en la Cocina.</p>${barraDeAvance(valor, cuantos)}${trozo}<p class="centro filtros236" role="group" aria-label="Filtrar"><button type="button" class="chico azul" data-f="">Todos</button><button type="button" class="chico gris" data-f="1">Probados (${valor})</button><button type="button" class="chico gris" data-f="0">Por probar (${cuantos - valor})</button></p>${html}<p class="centro"><a class="btn" href="cocina.html">${signo('plato')} Ir a la Cocina</a> <a class="btn" href="tiendas.html?hoja=mercado">${signo('bolsa')} Ir al Supermercado</a></p>`;
  todos('.filtros236 button', saboresDyn).forEach(elemento => {
    elemento.addEventListener('click', () => {
      todos('.filtros236 button', saboresDyn).forEach(cadaUno => {
        cadaUno.classList.toggle('azul', cadaUno === elemento);
        cadaUno.classList.toggle('gris', cadaUno !== elemento);
      });
      const atributo = elemento.getAttribute('data-f');
      todos('.sabor236', saboresDyn).forEach(elemento => {
        elemento.hidden = !!atributo && elemento.getAttribute('data-p') !== atributo;
      });
    });
  });
}

/* ---- enganches con lo que ya existe ---- */
export function anotaElSabor(respuesta, datos) {
  const avance = progreso();
  const id = datos.get('comida');
  if (DATOS.com[id]) {
    const nuevo = !(avance.sab[id] > 0);
    avance.sab[id] = (avance.sab[id] | 0) + 1;
    if (nuevo) {
      respuesta[0] += ` ¡Sabor nuevo para tu libro! (${cuantosSabores()} de ${cuantasComidas()})`;
    }
  }
}

export function anotaLoCocinado() {
  progreso().ev.cocinar = (progreso().ev.cocinar | 0) + 1;
}

export function anotaLoComprado() {
  progreso().ev.comprar = (progreso().ev.comprar | 0) + 1;
}

export function ponLasMisionesEnDiarias() {
  const renglon = busca('#diarias-dyn table tr');
  if (cuentaId && partida && renglon) {
    const avance = progreso();
    const cuantos = avance.mis.l.filter(cada => cada[3]).length;
    const cumplidas = cuantos >= avance.mis.l.length;
    renglon.insertAdjacentHTML(
      'afterend',
      `<tr class="fila236"><td class="c">${signo('estrella')}</td><td><a href="diarias.html?hoja=misiones">Misiones del día</a><br><small class="nota">${cuantos} de ${avance.mis.l.length} cumplidas${avance.mis.cofre ? ' · cofre abierto' : ' · cumple las 3 y abre el cofre'}</small></td><td class="c">${cumplidas ? '<span class="etiq">✔ Hecho</span>' : '<span class="etiq rosa">Pendiente</span>'}</td></tr>`,
    );
  }
}

export function misionesDeHoy() {
  const avance = progreso();
  const mis = avance.mis;
  return mis.l
    .map(cada => {
      const mision = misionPorClave(cada[0]);
      if (mision) {
        return {
          texto: textoDeMision(mision, cada[1]),
          icono: mision[2],
          pagina: mision[3],
          va: cada[3] ? cada[1] : Math.max(0, Math.min(cada[1], mision[5](mis.b, avance))),
          meta: cada[1],
          premio: cada[2],
          hecha: !!cada[3],
        };
      } else {
        return null;
      }
    })
    .filter(Boolean);
}
