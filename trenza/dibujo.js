// Mitopía · La Trenza: el dibujo.
//
// Una trenza de tres de verdad: cada hilo va y viene (x = sen a) y pasa por encima de uno y por debajo del otro (z = sen 2a).
// Entre un nudo y el siguiente da vueltas completas, así que los pedazos embonan aunque unos estén apretados y otros flojos. Un
// hilo del que todavía no se oye su versión va sin color.
//
// Todo sale en SVG y en pixeles: se vuelve a dibujar cuando cambia lo que mide su renglón.
import { HILOS } from './reglas.js';

const VUELTA = Math.PI * 2;
const CUARTO = Math.PI / 2;                  // lo que un hilo va por encima, y luego por debajo
const PASO = Math.PI / 20;                   // qué tan fina es la curva
const ENCAJE = 0.1;                          // lo que se alarga cada pedazo para tapar la junta: el color, todo; su orilla, la mitad

/** Cómo se ve cada hilo: su color, su orilla y su brillo. Son los de los iconos de la hoja, la estrella y el engrane. */
export const COLORES = {
  raiz: { hilo: '#63b13c', orilla: '#24581d', luz: '#b5e58a' },
  chispa: { hilo: '#ffc23a', orilla: '#8f4d0c', luz: '#fff0b0' },
  engrane: { hilo: '#8fa9c6', orilla: '#34465f', luz: '#e2edf8' },
};
const SIN_COLOR = { hilo: '#d9cfc0', orilla: '#7b7064', luz: '#f3ede3' };
export const LISTON = { hilo: '#e2456f', orilla: '#7c1536', luz: '#ff9fb8' };

// `marcas`: en qué partes de cada cuarto de vuelta lleva la suya, cuando va por encima y cuando va por debajo.
const FLOJA = { amplitud: 0.35, altoDeVuelta: 190, marcas: { encima: [0.25, 0.75], debajo: [0.2, 0.62] } };
const APRETADA = { amplitud: 0.2, altoDeVuelta: 104, marcas: { encima: [0.45], debajo: [] } };
export const GRUESO = 0.19;                         // el de cada hilo, en anchos
const EN_LA_JUNTA = 0.27;                    // la amplitud donde se encuentran dos renglones, en anchos

const redondo = (numero) => Math.round(numero * 10) / 10;
const enElPunto = (x, y, giro, dentro) => `<g transform="translate(${redondo(x)} ${redondo(y)}) rotate(${Math.round(giro)})">${dentro}</g>`;

/** Lo que distingue a cada hilo aunque no se vean los colores: nervios de hoja, chispas y dientes. `g` es su grueso. */
const MARCAS = {
  raiz: (g, { orilla, luz }) => `<path d="M${redondo(-g * 0.28)} ${redondo(-g * 0.16)}L0 ${redondo(g * 0.16)}L${redondo(g * 0.28)} ${redondo(-g * 0.16)}" stroke="${orilla}" stroke-width="${redondo(g * 0.11)}" opacity=".55"/><path d="M${redondo(-g * 0.28)} ${redondo(-g * 0.02)}L0 ${redondo(g * 0.3)}" stroke="${luz}" stroke-width="${redondo(g * 0.1)}"/>`,
  chispa: (g) => `<path d="M0 ${redondo(-g * 0.36)}L${redondo(g * 0.1)} ${redondo(-g * 0.1)}L${redondo(g * 0.36)} 0L${redondo(g * 0.1)} ${redondo(g * 0.1)}L0 ${redondo(g * 0.36)}L${redondo(-g * 0.1)} ${redondo(g * 0.1)}L${redondo(-g * 0.36)} 0L${redondo(-g * 0.1)} ${redondo(-g * 0.1)}z" fill="#fffbe6"/>`,
  engrane: (g, { orilla, luz }) => `<path d="M${redondo(-g * 0.34)} 0H${redondo(g * 0.34)}" stroke="${orilla}" stroke-width="${redondo(g * 0.13)}" opacity=".7"/><path d="M${redondo(-g * 0.34)} ${redondo(g * 0.13)}H${redondo(g * 0.34)}" stroke="${luz}" stroke-width="${redondo(g * 0.09)}"/>`,
};

/** Los emblemas en que terminan los hilos: una hoja, una estrella y un engrane. */
const EMBLEMAS = {
  raiz: 'M0 -13C12 -8 13 6 0 15C-13 6 -12 -8 0 -13zM0 -7V20',
  chispa: 'M0 -14L4.1 -4.8L14 -4.3L6.3 2.1L8.8 11.8L0 6.4L-8.8 11.8L-6.3 2.1L-14 -4.3L-4.1 -4.8z',
  engrane: `M${Array.from({ length: 32 }, (_, punto) => {
    const a = (punto / 32) * VUELTA, radio = punto % 4 < 2 ? 14 : 10;
    return `${redondo(Math.sin(a) * radio)} ${redondo(-Math.cos(a) * radio)}`;
  }).join('L')}zM4.5 0A4.5 4.5 0 1 0 -4.5 0A4.5 4.5 0 1 0 4.5 0z`,
};

/** El camino de un hilo entre dos ángulos. `donde(a)` contesta el punto. */
function camino(donde, desde, hasta) {
  const puntos = [];
  for (let a = desde; a < hasta; a += PASO) puntos.push(donde(a));
  puntos.push(donde(hasta));
  return `M${puntos.map(([x, y]) => `${redondo(x)} ${redondo(y)}`).join('L')}`;
}

/** Un pedazo de cordón: la orilla, el color y una línea de luz de un solo lado, que es lo que lo hace redondo. */
export const elCordon = (d, grueso, tinte, orilla = d) => `<path d="${orilla}" stroke="${tinte.orilla}" stroke-width="${redondo(grueso + 3)}"/><path d="${d}" stroke="${tinte.hilo}" stroke-width="${redondo(grueso)}"/>` +
  `<path d="${d}" stroke="${tinte.luz}" stroke-width="${redondo(grueso * 0.16)}" transform="translate(${redondo(-grueso * 0.27)} 0)"/>`;

/** La marca de un hilo en ese ángulo, girada como va el hilo. */
function laMarca(donde, a, grueso, hilo) {
  const [x, y] = donde(a), [otraX, otraY] = donde(a + 0.05);
  return enElPunto(x, y, (-Math.atan2(otraX - x, otraY - y) * 180) / Math.PI, MARCAS[hilo](grueso, COLORES[hilo]));
}

/** La amarra de un nudo apretado: tres vueltas de listón. `doble` le pone su moño. */
export function laAmarra(x, y, ancho, doble) {
  const alto = Math.max(5, ancho * 0.095), mitad = ancho / 2, vueltas = [-1, 0, 1].map((fila) =>
    `<rect x="${redondo(x - mitad)}" y="${redondo(y + (fila - 0.5) * alto)}" width="${redondo(ancho)}" height="${redondo(alto)}" rx="${redondo(alto / 2)}" fill="${LISTON.hilo}" stroke="${LISTON.orilla}" stroke-width="1.5"/>` +
    `<path d="M${redondo(x - mitad + 6)} ${redondo(y + (fila - 0.12) * alto)}h${redondo(ancho * 0.4)}" stroke="${LISTON.luz}" stroke-width="1.6"/>`);
  return vueltas.join('') + (doble ? elMono(x, y, ancho / 110) : '');
}

/** Un moño de dos orejas y dos puntas. */
export function elMono(x, y, escala) {
  const oreja = (lado) => `<path d="M0 0C${lado * 14} -26 ${lado * 44} -26 ${lado * 42} -4C${lado * 40} 16 ${lado * 14} 12 0 0z" fill="${LISTON.hilo}" stroke="${LISTON.orilla}" stroke-width="2.4"/><path d="M${lado * 12} -7C${lado * 20} -17 ${lado * 32} -16 ${lado * 34} -7" stroke="${LISTON.luz}" stroke-width="2.6"/>`;
  const punta = (lado) => `<path d="M0 2C${lado * 6} 16 ${lado * 18} 24 ${lado * 16} 44L${lado * 9} 37L${lado * 2} 43C${lado * 4} 26 ${lado * -2} 14 0 2z" fill="${LISTON.hilo}" stroke="${LISTON.orilla}" stroke-width="2.4"/>`;
  return `<g transform="translate(${redondo(x)} ${redondo(y)}) scale(${redondo(escala * 10) / 10})">${punta(-1)}${punta(1)}${oreja(-1)}${oreja(1)}<ellipse rx="9" ry="8" fill="${LISTON.hilo}" stroke="${LISTON.orilla}" stroke-width="2.4"/><path d="M-4 -3h6" stroke="${LISTON.luz}" stroke-width="2.6"/></g>`;
}

export const enSvg = (ancho, alto, dentro) =>
  `<svg class="tz-svg" viewBox="0 0 ${redondo(ancho)} ${redondo(alto)}" width="${redondo(ancho)}" height="${redondo(alto)}" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="butt" stroke-linejoin="round">${dentro}</g></svg>`;

/**
 * Un tramo de trenza de `ancho` por `alto`. `oidas` son los hilos con color; `apretada`, si el nudo ya se apretó, y `doble`,
 * si ya se leyó su secreto. `principio`: los tres hilos llegan separados. `junta`: qué tan abiertos van en las orillas, en anchos.
 */
export function unTramo({ ancho, alto, oidas = HILOS, apretada = false, doble = false, principio = false, junta = EN_LA_JUNTA }) {
  const forma = apretada ? APRETADA : FLOJA, total = Math.max(1, Math.round(alto / forma.altoDeVuelta)) * VUELTA;
  const medio = ancho / 2, grueso = ancho * GRUESO;
  const amplitud = (avance) => {
    const orilla = Math.max(0, Math.min(avance, 1 - avance)), entra = Math.sin(Math.min(1, orilla / 0.24) * CUARTO) ** 2;
    return ancho * (junta + (forma.amplitud - junta) * entra + (principio ? Math.max(0, 1 - avance / 0.4) ** 2 * 0.14 : 0));
  };
  // Cada hilo se parte donde cambia de ir por encima a ir por debajo. Empieza y acaba fuera del renglón: lo corta la orilla del dibujo.
  const pedazos = HILOS.flatMap((hilo, lugar) => {
    const fase = (lugar * VUELTA) / 3, conColor = oidas.includes(hilo), tinte = conColor ? COLORES[hilo] : SIN_COLOR;
    const donde = (a) => [medio + Math.sin(a + fase) * amplitud(a / total), (a / total) * alto];
    const primero = Math.floor(fase / CUARTO) - 1, cuantos = total / CUARTO + 3;
    return Array.from({ length: cuantos }, (_, cual) => {
      const desde = (primero + cual) * CUARTO - fase, encima = (primero + cual) % 2 === 0;
      const entre = (mas) => camino(donde, desde - mas, desde + CUARTO + mas);
      const marcas = conColor ? forma.marcas[encima ? 'encima' : 'debajo'].map((parte) => laMarca(donde, desde + parte * CUARTO, grueso, hilo)) : [];
      return { desde, encima, dibujo: elCordon(entre(ENCAJE), grueso, tinte, entre(ENCAJE / 2)) + marcas.join('') };
    });
  });
  // Primero lo que va por debajo. Entre dos iguales, el que empieza después: el otro ya iba delante.
  const enOrden = pedazos.sort((uno, otro) => uno.encima - otro.encima || otro.desde - uno.desde).map(({ dibujo }) => dibujo).join('');
  return enSvg(ancho, alto, enOrden + (apretada ? laAmarra(medio, alto / 2, ancho * 0.6, doble) : ''));
}

/** La punta: donde acaban los tres hilos. Con `amarrada`, llevan su moño; si no, cuelgan sueltos. */
export function laPunta({ ancho, alto, oidas = HILOS, amarrada = false }) {
  const medio = ancho / 2, grueso = ancho * GRUESO, talla = ancho / 82, hasta = alto - 20 * talla, abre = amarrada ? 0.27 : 0.33;
  const hilos = HILOS.map((hilo, lugar) => {
    const lado = [0, 1, -1][lugar], tinte = oidas.includes(hilo) ? COLORES[hilo] : SIN_COLOR, final = hasta * (lado ? 0.93 : 1);
    const sale = medio + Math.sin((lugar * VUELTA) / 3) * ancho * EN_LA_JUNTA, cintura = medio + lado * ancho * (amarrada ? 0.1 : 0.2), acaba = medio + lado * ancho * abre;
    const d = `M${redondo(sale)} -2C${redondo(sale)} ${redondo(alto * 0.18)} ${redondo(cintura)} ${redondo(alto * 0.2)} ${redondo(cintura)} ${redondo(alto * 0.36)}S${redondo(acaba)} ${redondo(alto * 0.6)} ${redondo(acaba)} ${redondo(final)}`;
    return elCordon(d, grueso, tinte) + `<g transform="translate(${redondo(acaba)} ${redondo(final)}) scale(${redondo(talla * 10) / 10})"><path d="${EMBLEMAS[hilo]}" fill="${tinte.hilo}" fill-rule="evenodd" stroke="${tinte.orilla}" stroke-width="2.2"/></g>`;
  });
  return enSvg(ancho, alto, hilos.join('') + (amarrada ? laAmarra(medio, alto * 0.36, ancho * 0.52, false) + elMono(medio, alto * 0.36, ancho / 108) : ''));
}
