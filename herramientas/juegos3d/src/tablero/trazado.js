// Mitopía · el trazado del Gran Tablero: dónde está cada casilla sobre la ilustración de JROV, de qué tipo es,
// en qué tierra cae y a dónde llevan los atajos y los resbalones. No depende del motor: se prueba solo.
//
// La ilustración (img/tablero/gran-tablero-3d.webp, cuadrada, vista desde arriba) trae dibujados los discos del
// camino: la SALIDA frente al castillo, un anillo por las ocho tierras en el sentido del reloj y, al final, el
// arcoíris que cruza sobre el castillo hasta la isla del Gran Árbol, donde espera la META. Las coordenadas de
// abajo son el centro de cada disco, medido en píxeles de la ilustración.

const LADO_DE_LA_ILUSTRACION = 2048;

export const TIERRAS = Object.freeze([
  { id: 'heroes', nombre: 'Ciudad de los Héroes' },
  { id: 'oasis', nombre: 'Oasis Espejismo' },
  { id: 'coralina', nombre: 'Ciudad Coralina' },
  { id: 'aurora', nombre: 'Aldea Aurora' },
  { id: 'draco', nombre: 'Isla Draco' },
  { id: 'caldera', nombre: 'Caldera de Engranes' },
  { id: 'cempasuchil', nombre: 'Pueblo Cempasúchil' },
  { id: 'dulce', nombre: 'Villa Dulce' },
  { id: 'isla', nombre: 'Centro de Mitopía' },
]);

/** Cada tipo de casilla: el color y el símbolo de su ficha flotante y cómo se llama en la ruleta. */
export const TIPOS_DE_CASILLA = Object.freeze({
  inicio: { color: '#7fd17f', simbolo: '⚑', nombre: 'Salida' },
  mas: { color: '#ffd23f', simbolo: '+', nombre: 'Bolsa' },
  menos: { color: '#ff8a8a', simbolo: '−', nombre: 'Pérdida' },
  regalo: { color: '#ff8fc5', simbolo: '', nombre: 'Regalo' },
  objeto: { color: '#b197fc', simbolo: '', nombre: 'Objeto' },
  avanza: { color: '#7ee08a', simbolo: '»', nombre: 'Avanza' },
  retrocede: { color: '#ffb36b', simbolo: '«', nombre: 'Retrocede' },
  atajo: { color: '#2fbf71', simbolo: '↗', nombre: 'Atajo' },
  atajo6: { color: '#2fbf71', simbolo: '6', nombre: 'Atajo con 6' },
  resbalon: { color: '#f06595', simbolo: '↘', nombre: 'Resbalón' },
  ruleta: { color: '#4dabf7', simbolo: '', nombre: 'Ruleta' },
  tormenta: { color: '#868e96', simbolo: '', nombre: 'Tormenta' },
  duelo: { color: '#ff6b6b', simbolo: '', nombre: 'Duelo' },
  estrella: { color: '#fab005', simbolo: '★', nombre: 'Estrella' },
  normal: { color: '#fff4e6', simbolo: '', nombre: 'Descanso' },
  meta: { color: '#ffd23f', simbolo: '♛', nombre: 'Meta' },
});

// El anillo, tierra por tierra. La primera casilla es la SALIDA.
const DISCOS_POR_TIERRA = [
  ['heroes', [[1022, 1800]]],
  ['oasis', [[857, 1781], [768, 1764], [678, 1742], [598, 1716], [540, 1669], [510, 1606], [433, 1574], [385, 1521], [427, 1464], [500, 1424], [573, 1386], [623, 1334]]],
  ['coralina', [[550, 1160], [485, 1130], [415, 1100], [370, 1055], [385, 990], [440, 965], [510, 920], [572, 880]]],
  ['aurora', [[505, 650], [555, 605], [605, 568], [665, 532]]],
  ['draco', [[860, 450], [920, 420], [987, 405], [1052, 390], [1117, 370], [1185, 375]]],
  ['caldera', [[1400, 435], [1565, 465], [1625, 490], [1680, 525], [1700, 570], [1670, 612], [1607, 632], [1530, 645]]],
  ['cempasuchil', [[1485, 850], [1540, 885], [1570, 935], [1585, 990], [1605, 1045], [1605, 1100]]],
  ['dulce', [[1425, 1325], [1482, 1378], [1535, 1428], [1608, 1478], [1673, 1528], [1667, 1597], [1615, 1645], [1545, 1697], [1465, 1735]]],
  // La isla del centro: se rodean las raíces del Gran Árbol antes de subir a la META.
  ['isla', [[1185, 1165], [1115, 1212], [1022, 1210], [865, 1168], [1022, 1148], [1022, 1030]]],
];

/**
 * Atajos y resbalones, sobre lo que JROV dibujó: de qué casilla a cuál (contadas desde 0) y qué se le cuenta
 * al jugador. `soloConSeis`: el atajo se abre solo si se llegó con un 6 exacto en el dado (lo pidió JROV para
 * el puente de piedra, que salta casi todo el tablero); si no, se lee `siEstaCerrado`.
 */
const SALTOS = Object.freeze({
  12: {
    a: 57, texto: 'Cruzas el puente de piedra del desierto hasta la isla del Gran Árbol', soloConSeis: true,
    siEstaCerrado: 'El puente de piedra del desierto solo se cruza si llegas con un 6 exacto. Esta vez sigues tu camino hacia Coralina.',
  },
  21: { a: 25, texto: 'Cruzas el puente de cristal de hielo hasta Isla Draco' },
  31: { a: 38, texto: 'Te subes a la vagoneta de engranes' },
  45: { a: 54, texto: 'Cruzas el puente de caramelo hasta la isla del Gran Árbol' },
  8: { a: 5, texto: 'Te quedas a refrescarte en el oasis' },
  29: { a: 26, texto: 'El dragón estornuda y te sopla hacia atrás' },
});

/** El arcoíris que cruza sobre el castillo: de la última casilla de Villa Dulce a la primera de la isla. */
const ARCOIRIS = Object.freeze([53, 54]);

// Las casillas que no son salida, meta ni salto reparten sus tipos con este ciclo, siempre en el mismo orden.
const CICLO_DE_TIPOS = [
  'mas', 'regalo', 'normal', 'objeto', 'menos', 'mas', 'ruleta', 'avanza', 'regalo', 'estrella', 'menos', 'duelo',
  'mas', 'tormenta', 'objeto', 'retrocede', 'regalo', 'mas', 'menos', 'ruleta', 'normal', 'objeto', 'duelo',
];
const SIN_RETROCESO_ANTES_DE = 4;   // tan cerca de la salida no habría a dónde retroceder
const SIN_AVANCE_EN_LAS_ULTIMAS = 6; // tan cerca de la meta, avanzar la regalaría

function tipoDeSalto(desde) {
  const salto = SALTOS[desde];
  if (salto.a < desde) return 'resbalon';
  return salto.soloConSeis ? 'atajo6' : 'atajo';
}

/**
 * Dónde se para cada quien cuando varios comparten casilla, según cuántos son: [x, z] desde el centro de la casilla, en
 * unidades del juego (una criatura mide 1.9 de alto). Posan como en una foto de grupo, unos al frente y los demás
 * atrás, en los huecos: así nadie tapa a nadie. El primero de la lista, que es el jugador, siempre sale al frente.
 */
export const EN_GRUPO = Object.freeze({
  1: [[0, 0]],
  2: [[-0.8, 0], [0.8, 0]],
  3: [[0, 0.7], [-1.15, -0.4], [1.15, -0.4]],
  4: [[-0.75, 0.7], [0.75, 0.7], [-1.75, -0.45], [1.75, -0.45]],
});

/**
 * El tablero listo para jugarse.
 * @returns {{ casillas: { x: number, z: number, tipo: string, tierra: { id: string, nombre: string } }[],
 *   meta: number, saltos: object, arcoiris: number[] }} `x` y `z` van de −0.5 a 0.5 sobre el lado del tablero
 */
export function creaTrazado() {
  const tierraPorId = Object.fromEntries(TIERRAS.map((tierra) => [tierra.id, tierra]));
  const discos = DISCOS_POR_TIERRA.flatMap(([id, centros]) => centros.map(([x, z]) => ({ x, z, tierra: tierraPorId[id] })));
  const meta = discos.length - 1;
  let enElCiclo = 0;
  const casillas = discos.map(({ x, z, tierra }, i) => {
    let tipo;
    if (i === 0) tipo = 'inicio';
    else if (i === meta) tipo = 'meta';
    else if (SALTOS[i]) tipo = tipoDeSalto(i);
    else {
      tipo = CICLO_DE_TIPOS[enElCiclo++ % CICLO_DE_TIPOS.length];
      const sinLugar = (tipo === 'retrocede' && i < SIN_RETROCESO_ANTES_DE) || (tipo === 'avanza' && i > discos.length - SIN_AVANCE_EN_LAS_ULTIMAS);
      if (sinLugar) tipo = 'mas';
    }
    return { x: x / LADO_DE_LA_ILUSTRACION - 0.5, z: z / LADO_DE_LA_ILUSTRACION - 0.5, tipo, tierra };
  });
  return { casillas, meta, saltos: SALTOS, arcoiris: ARCOIRIS };
}
