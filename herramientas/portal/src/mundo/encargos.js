/* Los encargos en cadena de los tenderos: varios pasos seguidos con un premio al final. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { regala } from '../economia/libro.js';
import { surtido } from '../economia/surtido.js';
import { mejorVinculo, saboresProbados, vida } from '../mitpet/vinculo.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { barraDeAvance, busca, escapa, pideCuenta } from '../nucleo/dom.js';
import { masMitopuntos, miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { ganaUnaComida, guardaEnLaMochila, regalaObjetoDeColeccion } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

/* ---------- encargos en cadena ---------- */
function visitasA(clave) {
  return (partida.clasico.visTie || {})[clave] | 0;
}

function cuantosAccesorios() {
  return partida.owned.length;
}

const CONTADORES = {
  cocinar: function () {
    return partida.clasico.m237.cnt.cocinar | 0;
  },
  comprar: function () {
    return partida.clasico.m237.cnt.comprar | 0;
  },
  recetas: function () {
    return Object.keys(partida.clasico.recetas || {}).length;
  },
  partidas: function () {
    return partida.stats.games | 0;
  },
  comidas: function () {
    return partida.stats.comidas | 0;
  },
  cuidados: function () {
    return partida.clasico.totalCuid | 0;
  },
  boveda: function () {
    return partida.banco.boveda | 0;
  },
  hallazgos: function () {
    return Object.keys(partida.clasico.m237.hz).length;
  },
  sabores: saboresProbados,
  acc: cuantosAccesorios,
  vin: mejorVinculo,
  expediciones: function () {
    return partida.clasico.m237.expTot | 0;
  },
  dulce: function () {
    return visitasA('dulce');
  },
  oasis: function () {
    return visitasA('oasis');
  },
};

/* paso: [texto, "dar", id, n] o [texto, contador, n, absoluto?] */
export const CADENAS = [
  [
    'misha',
    'Misha',
    'cafeteria',
    'Cocina',
    'El recetario de la abuela',
    '«Mi abuela tenía un recetario lleno de manchas de chocolate. Lo perdí, pero si me ayudas, ¡lo escribimos otra vez!»',
    [
      ['Tráele 2 manzanas para la masa', 'dar', 'manzana', 2],
      ['Cocina 2 veces en la Cocina', 'cocinar', 2],
      ['Tráele 1 té de jazmín', 'dar', 'te', 1],
      ['Descubre 2 recetas nuevas', 'recetas', 2],
    ],
    [20000, 'pastel', 2],
    '«¡Quedó mejor que el original! Toma, recién salido del horno».',
  ],
  [
    'donoro',
    'Don Oro',
    'banco',
    'Banco del Gran Árbol',
    'La alcancía del Gran Árbol',
    '«Ahorrar es como regar un árbol: poquito cada día y un día te da sombra. ¿Me acompañas?»',
    [
      ['Guarda 10,000 MP en la bóveda', 'boveda', 10000, 1],
      ['Juega 3 partidas', 'partidas', 3],
      ['Tráele 1 mango dorado', 'dar', 'mango', 1],
      ['Guarda 50,000 MP en la bóveda', 'boveda', 50000, 1],
    ],
    [25000, null, 0],
    '«Tu alcancía ya da sombra. Aquí tienes tu recompensa, bien ganada».',
  ],
  [
    'pelusi',
    'Pelusi',
    'magia',
    'Tienda de Magia de Pelusi',
    'El escaparate de Pelusi',
    '«¡Voy a renovar el escaparate de la Tienda de Magia y necesito piezas con estilo! ¿Me ayudas a reunirlas?»',
    [
      ['Consigue un accesorio para tu colección', 'acc', 1, 1],
      ['Compra 2 cosas en las tiendas', 'comprar', 2],
      ['Visita Villa Dulce para inspirarte', 'dulce', 1, 1],
      ['Reúne 3 accesorios en tu colección', 'acc', 3, 1],
    ],
    [20000, 'acc', 0],
    '«¡El escaparate quedó precioso! Te regalo una pieza que no vendo en ninguna tienda».',
  ],
  [
    'kiko',
    'Kiko',
    'bazar',
    'Bazar de Kiko',
    'El mapa de las nueve tierras',
    '«Compré un mapa viejo con brillos dibujados por todas partes. Dicen que son secretos… ¿los buscamos?»',
    [
      ['Encuentra 2 secretos en los mapas', 'hallazgos', 2],
      ['Visita el Oasis Espejismo', 'oasis', 1, 1],
      ['Tráele 1 dátiles con miel para el viaje', 'dar', 'datilesmiel', 1],
      ['Llega a 6 secretos encontrados', 'hallazgos', 6, 1],
    ],
    [25000, 'acc', 0],
    '«¡Qué gran exploración! Esto lo encontré en el fondo de un baúl: es tuyo».',
  ],
  [
    'nutro',
    'Nutro',
    'supermercado',
    'Supermercado de Nutro',
    'La despensa del Centro de Mitopía',
    '«Se acerca la gran comida del Gran Árbol y mi despensa está vacía. ¡Ayúdame a llenarla!»',
    [
      ['Tráele 3 fresas', 'dar', 'fresa', 3],
      ['Dale de comer 5 veces a tus Mitpets', 'comidas', 5],
      ['Tráele 2 mazorcas', 'dar', 'maiz', 2],
      ['Llega a 10 sabores en tu libro', 'sabores', 10, 1],
    ],
    [20000, 'sorpresa', 3],
    '«¡La despensa está llena! Llévate algo de todo lo que trajiste».',
  ],
  [
    'celeste',
    'Celeste',
    'mascotas',
    'Refugio de Mitpets',
    'Amigos para siempre',
    '«Los Mitpets del Refugio preguntan cómo se hace un mejor amigo. ¿Les enseñamos?»',
    [
      ['Cuida 5 veces a tus Mitpets', 'cuidados', 5],
      ['Manda a un Mitpet de expedición', 'expediciones', 1],
      ['Llega a «Conocidos» con un Mitpet', 'vin', 30, 1],
      ['Llega a «Amigos» con un Mitpet', 'vin', 100, 1],
    ],
    [30000, null, 0],
    '«Ahora todas quieren una amistad como la suya. Gracias por enseñarnos».',
  ],
];

const MP_POR_PASO = 3000;

export function estadoDeCadena(guardado, cadena) {
  let estado = guardado.cad[cadena[0]];
  if (!estado || typeof estado !== 'object') {
    estado = guardado.cad[cadena[0]] = {
      p: 0,
    };
  }
  return estado;
}

function llevas(paso, estado) {
  if (paso[1] === 'dar') {
    return Math.min(partida.inv[paso[2]] | 0, paso[3]);
  }
  const valor = CONTADORES[paso[1]]();
  if (paso[3]) {
    return valor;
  } else {
    return valor - (estado.b | 0);
  }
}

function metaDelPaso(paso) {
  if (paso[1] === 'dar') {
    return paso[3];
  } else {
    return paso[2];
  }
}

export function pasoListo(paso, estado) {
  return llevas(paso, estado) >= metaDelPaso(paso);
}

export function empiezaElPaso(cadena, estado) {
  const paso = cadena[6][estado.p];
  if (paso && paso[1] !== 'dar' && !paso[3]) {
    estado.b = CONTADORES[paso[1]]();
  }
}

export function terminaElPaso(guardado, cadena, estado, msg) {
  const paso = cadena[6][estado.p];
  if (paso[1] === 'dar') {
    partida.inv[paso[2]] -= paso[3];
  }
  estado.p++;
  regala(MP_POR_PASO);
  daExperiencia(3, msg);
  if (estado.p >= cadena[6].length) {
    estado.fin = Date.now();
    const premio = cadena[7];
    const monto = premio[0];
    let html = '';
    regala(monto);
    if (premio[1] === 'acc') {
      const objeto = regalaObjetoDeColeccion();
      html = objeto ? ` y ${objeto}` : '';
    } else if (premio[1] === 'sorpresa') {
      for (let vez = 0; vez < premio[2]; vez++) {
        const comida = ganaUnaComida();
        html += (vez ? ', ' : ' y ') + DATOS.com[comida][0];
      }
    } else if (premio[1]) {
      guardaEnLaMochila(premio[1], premio[2]);
      html = ` y ${premio[2]} × ${DATOS.com[premio[1]][0]}`;
    }
    escribeEnElDiario(`Terminamos el encargo «${cadena[4]}» de ${cadena[1]}.`);
    avisaJunto(
      retratoDelTendero(cadena, 48),
      `${cadena[1]}: ¡encargo terminado!`,
      `«${cadena[4]}». Premio: ${miles(monto)} MP${html}.`,
      masMitopuntos(monto + MP_POR_PASO),
    );
    return;
  }
  empiezaElPaso(cadena, estado);
  avisaJunto(
    retratoDelTendero(cadena, 48),
    `${cadena[1]}: ¡gracias!`,
    `Paso ${estado.p} de ${cadena[6].length} del encargo «${cadena[4]}».`,
    masMitopuntos(MP_POR_PASO),
  );
}

function retratoDelTendero(cadena, ancho) {
  return `<img class="sabio-cara" src="img/tenderos22/${cadena[2]}-retrato.webp" width="${ancho}" height="${ancho}" alt="${escapa(cadena[1])}" decoding="async" loading="lazy">`;
}

export function empiezaElEncargo(datos, mensajes) {
  const suVida = vida();
  const cadena = CADENAS.filter(cadena => cadena[0] === datos.get('t'))[0];
  if (!cadena) {
    return ['Ese encargo no existe.', 1];
  }
  const estado = estadoDeCadena(suVida, cadena);
  if (estado.fin) {
    return ['Ya terminaste ese encargo. ¡Gracias!', 1];
  }
  const paso = cadena[6][estado.p];
  if (!pasoListo(paso, estado)) {
    return [
      paso[1] === 'dar'
        ? `Te falta: ${(DATOS.com[paso[2]] || ['?'])[0]} (${partida.inv[paso[2]] | 0} de ${paso[3]})`
        : `Todavía no: ${paso[0]}.`,
      1,
    ];
  }
  terminaElPaso(suVida, cadena, estado, mensajes);
  return [`¡${cadena[1]} está feliz!`, 0];
}

export function cuentaLoCocinado() {
  vida().cnt.cocinar = (vida().cnt.cocinar | 0) + 1;
}

export function cuentaLoComprado() {
  vida().cnt.comprar = (vida().cnt.comprar | 0) + 1;
}

export function pintaEncargos() {
  const encargosDyn = busca('#encargos-dyn');
  if (!encargosDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(encargosDyn, 'los encargos');
  }
  const suVida = vida();
  let hechos = 0;
  const texto = CADENAS.map(cadena => {
    const estado = estadoDeCadena(suVida, cadena);
    if (estado.fin) {
      hechos++;
    }
    const tot = cadena[6].length;
    const pasos = `<ol class="pasos237">${cadena[6]
      .map((paso, indice) => {
        const texto = indice < estado.p || estado.fin ? 'ok' : indice === estado.p ? 'aqui' : '';
        let det = '';
        if (indice === estado.p && !estado.fin) {
          const tope = Math.max(0, llevas(paso, estado));
          const meta = metaDelPaso(paso);
          det = `${barraDeAvance(tope, meta)}<small class="nota">${miles(Math.min(tope, meta))} de ${miles(meta)}</small>${paso[1] === 'dar' ? (tope >= meta ? ` <a class="btn chico verde-b" href="diarias.html?hoja=encargos&accion=cadena&t=${cadena[0]}">Entregar</a>` : ` <small class="nota">Se vende en ${surtido.enlaces('com', paso[2])}; mira también en tu <a href="mochila.html">mochila</a>.</small>`) : ''}`;
        }
        return `<li class="${texto}">${escapa(paso[0])}${det}</li>`;
      })
      .join('')}</ol>`;
    const premio = cadena[7];
    const prT = `${miles(premio[0])} MP${premio[1] === 'acc' ? ' + un objeto de colección' : premio[1] === 'sorpresa' ? ` + ${premio[2]} comidas sorpresa` : premio[1] ? ` + ${premio[2]} × ${DATOS.com[premio[1]][0]}` : ''}`;
    return `<div class="cadena237${estado.fin ? ' hecha' : ''}">${retratoDelTendero(cadena, 88)}<div><p class="nota">${escapa(cadena[1])} · ${escapa(cadena[3])}</p><h3>${escapa(cadena[4])}</h3><p><i>${escapa(estado.fin ? cadena[8] : cadena[5])}</i></p>${pasos}<small class="nota">${estado.fin ? '✔ Terminado' : `Paso ${estado.p + 1} de ${tot} · ${miles(MP_POR_PASO)} MP por paso · premio final: ${prT}`}</small></div></div>`;
  }).join('');
  encargosDyn.innerHTML = `<p class="centro">Los tenderos del Centro de Mitopía te piden ayuda con historias de varios pasos. Los pasos que no son de entregar algo se cumplen solos cuando los logras. Llevas <b>${hechos}</b> de ${CADENAS.length} encargos terminados.</p>${texto}`;
}
