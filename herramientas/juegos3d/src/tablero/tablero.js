// ★ El Gran Tablero de Mitopía: dados por turnos por las 9 tierras, con premio de 10,000 a 100,000 Mitopuntos
import { THREE, espera as esperaReal } from '../nucleo.js';
import { ambiente, malla, toon, brillante, texCanvas, texImagen, Criatura, ESPECIES, NOMBRES, arbol, roca, cristal, nube, hongo, linterna, ficha, azar, elige, suaviza, etiqueta } from '../kit.js';

export const meta = { titulo: 'El Gran Tablero de Mitopía', ayuda: '', sinIntro: true, sinPausa: true, recargaAlRepetir: true, premioFijo: true, sinPuntos: true, notaFin: 'El premio del cofre se entrega una vez al día.' };
// Premio que se muestra al final: cofre + bolsa (0 si hoy ya se cobró)
export const premio = (pts, J) => { const t = J.extraFin && J.extraFin.tablero; return t ? t.premio + t.bolsa : 0; };

// El tablero recorre las 9 tierras: suena el tema del mapa del mundo (ver ../../../paisaje-sonoro)
const TEMA_DEL_TABLERO = 'central';

// Cuando llegue la ilustración de JROV: poner aquí su ruta (cuadrada, vista cenital, mismas casillas del esquema)
const ILUSTRACION = qs0().has('provisional') ? null : '../img/tablero/gran-tablero-3d.webp';
function qs0() { return new URLSearchParams(location.search); }

// v23.2 · ilustraciones de JROV: rueda «Clásica / Carnaval» para la casilla Ruleta y el cofre del tesoro de la META
const ARTE = '../img/';
const RUEDA = [0.9737, 0.4992, 0.5123, 0.8331, 0.2834]; // proporción, centro x, centro y, diámetro del disco, radio del centro
function estiloArte() {
  if (document.getElementById('arte22')) return;
  const st = document.createElement('style'); st.id = 'arte22';
  st.textContent = `.r22{position:relative;width:min(56vmin,420px);aspect-ratio:${RUEDA[0]};margin:1vmin auto;container-type:inline-size;filter:drop-shadow(0 1.2vmin 1.4vmin rgba(40,20,60,.3))}
.r22-disco{position:absolute;left:${RUEDA[1] * 100}%;top:${RUEDA[2] * 100}%;width:${RUEDA[3] * 100}%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:center/100% 100% no-repeat;transition:transform 3s cubic-bezier(.12,.8,.18,1)}
.r22-marco{position:absolute;inset:0;width:100%;height:100%}
.r22-disco span{position:absolute;left:50%;top:50%;width:${(RUEDA[3] * 50 * (0.9 - RUEDA[4] - 0.07)).toFixed(2)}cqi;height:7.4cqi;margin-top:-3.7cqi;transform-origin:0 50%;transform:rotate(calc(var(--a) - 90deg)) translateX(${(RUEDA[3] * 50 * (RUEDA[4] + 0.07)).toFixed(2)}cqi);display:flex;align-items:center;justify-content:flex-end}
.tarjeta .r22-disco span b{display:inline;font:700 4.4cqi/1 Fredoka,sans-serif;color:#fff;text-shadow:0 0 .5cqi #3a1d0a,.3cqi .3cqi 0 #3a1d0a,-.3cqi -.3cqi 0 #3a1d0a,.3cqi -.3cqi 0 #3a1d0a,-.3cqi .3cqi 0 #3a1d0a}
.cofre22{display:block;width:min(34vmin,260px);height:auto;margin:1vmin auto;filter:drop-shadow(0 1.2vmin 1.2vmin rgba(60,30,10,.3))}
.cofre22.abre{animation:abre22 .7s cubic-bezier(.2,1.7,.4,1)}
@keyframes abre22{0%{transform:scale(.6) rotate(-5deg);opacity:.2}}`;
  document.head.appendChild(st);
}
function ruedaHTML(et) {
  const u = (n) => ARTE + 'ruedas/' + n + '-clasica';
  return '<div class="r22"><div class="r22-disco" style="background-image:image-set(url(' + u('disco') + '.webp) 1x,url(' + u('disco') + '-2x.webp) 2x)">' +
    et.map((x, k) => '<span style="--a:' + k * 30 + 'deg"><b>' + x + '</b></span>').join('') + '</div><img class="r22-marco" alt="" src="' + u('marco') + '.webp" srcset="' + u('marco') + '.webp 600w,' + u('marco') + '-2x.webp 1200w" sizes="420px"></div>';
}
const COFRE = (abierto) => ARTE + 'premios/cofre-' + (abierto ? 'abierto' : 'cerrado');
const cofreImg = (abierto) => '<img class="cofre22' + (abierto ? ' abre' : '') + '" alt="' + (abierto ? 'Cofre abierto lleno de tesoros' : 'Cofre del tesoro cerrado') + '" src="' + COFRE(abierto) + '.webp" srcset="' + COFRE(abierto) + '.webp 400w,' + COFRE(abierto) + '-2x.webp 800w" sizes="260px">';

const qs = new URLSearchParams(location.search);
const V = qs.has('rapido') ? 0.12 : 1; // velocidad de pruebas
const espera = (ms) => esperaReal(ms * V);
const S = 40; // lado del tablero en unidades
const TIERRAS = [
  ['heroes', 'Ciudad de los Héroes', '#ffd9a8', '#ff9f1c'], ['oasis', 'Oasis Espejismo', '#f6e3a1', '#e8a317'], ['coralina', 'Ciudad Coralina', '#a8e3f0', '#22b8cf'],
  ['aurora', 'Aldea Aurora', '#dcecff', '#4dabf7'], ['draco', 'Isla Draco', '#d7c8ef', '#7a4fd8'], ['caldera', 'Caldera de Engranes', '#f7b9a0', '#e8590c'],
  ['cempasuchil', 'Pueblo Cempasúchil', '#ffc98c', '#f76707'], ['dulce', 'Villa Dulce', '#ffd0e6', '#e64980'], ['isla', 'Isla del Gran Árbol', '#c9edc0', '#2f9e44'],
];
const CELDA = { heroes: [1, 2], oasis: [0, 2], coralina: [0, 1], aurora: [0, 0], draco: [1, 0], caldera: [2, 0], cempasuchil: [2, 1], dulce: [2, 2], isla: [1, 1] };
const TIPOS_ESQUEMA = ['inicio', 'mas', 'normal', 'regalo', 'avanza', 'menos', 'objeto', 'atajo', 'mas', 'ruleta', 'estrella', 'menos', 'regalo', 'duelo',
  'mas', 'tormenta', 'objeto', 'avanza', 'menos', 'regalo', 'ruleta', 'atajo', 'mas', 'normal', 'objeto', 'menos', 'estrella', 'duelo',
  'mas', 'regalo', 'resbalon', 'avanza', 'menos', 'objeto', 'ruleta', 'atajo', 'tormenta', 'mas', 'retrocede', 'regalo', 'objeto', 'menos',
  'mas', 'duelo', 'estrella', 'retrocede', 'regalo', 'ruleta', 'objeto', 'mas', 'menos', 'avanza', 'tormenta', 'regalo', 'resbalon', 'objeto',
  'mas', 'duelo', 'regalo', 'meta'];
// atajos 8→15, 22→29, 36→43 y resbalones 31→24, 55→50 (numeración del esquema; aquí desde 0)
const SALTOS_ESQUEMA = { 7: 14, 21: 28, 35: 42, 30: 23, 54: 49 };
// ---- Tablero 3D de JROV (v24.8, 2048×2048): SALIDA frente al castillo, anillo por las 8 tierras en el sentido del reloj
// (Oasis → Coralina → Aurora → Draco → Caldera → Cempasúchil → Villa Dulce), arcoíris sobre el castillo y camino de monedas a la META bajo el Gran Árbol.
// Coordenadas = centro de cada disco dibujado en la ilustración.
const ANILLO_JROV = [[1022, 1800],
  [857, 1781], [768, 1764], [678, 1742], [598, 1716], [540, 1669], [510, 1606], [433, 1574], [385, 1521], [427, 1464], [500, 1424], [573, 1386], [623, 1334],
  [550, 1160], [485, 1130], [415, 1100], [370, 1055], [385, 990], [440, 965], [510, 920], [572, 880],
  [505, 650], [555, 605], [605, 568], [665, 532],
  [860, 450], [920, 420], [987, 405], [1052, 390], [1117, 370], [1185, 375],
  [1400, 435], [1565, 465], [1625, 490], [1680, 525], [1700, 570], [1670, 612], [1607, 632], [1530, 645],
  [1485, 850], [1540, 885], [1570, 935], [1585, 990], [1605, 1045], [1605, 1100],
  [1425, 1325], [1482, 1378], [1535, 1428], [1608, 1478], [1673, 1528], [1667, 1597], [1615, 1645], [1545, 1697], [1465, 1735]];
// el disco de la izquierda (junto al puente de piedra del desierto) también es casilla: rodeas las raíces antes de subir a la META
const CENTRO_JROV = [[1185, 1165], [1115, 1212], [1022, 1210], [865, 1168], [1022, 1148], [1022, 1030]];
// tierra de cada casilla según el dibujo (índices de TIERRAS)
const TIERRA_JROV = [0, ...Array(12).fill(1), ...Array(8).fill(2), ...Array(4).fill(3), ...Array(6).fill(4), ...Array(8).fill(5), ...Array(6).fill(6), ...Array(9).fill(7), ...Array(6).fill(8)];
// atajos y resbalones sobre lo que JROV dibujó: puente de piedra del desierto (pedido por JROV), puente de cristal de hielo, vagoneta de engranes, puente de caramelo al Gran Árbol; el oasis y el dragón te regresan
const SALTOS_JROV = { 12: 57, 21: 25, 31: 38, 45: 54, 8: 5, 29: 26 };
const DESC_JROV = { 12: 'Cruzas el puente de piedra del desierto hasta la isla del Gran Árbol', 21: 'Cruzas el puente de cristal de hielo hasta Isla Draco', 31: 'Te subes a la vagoneta de engranes', 45: 'Cruzas el puente de caramelo hasta la isla del Gran Árbol', 8: 'Te quedas a refrescarte en el oasis', 29: 'El dragón estornuda y te sopla hacia atrás' };
// atajos que solo se abren si llegas con un 6 exacto en el dado (pedido por JROV: el del puente de piedra salta casi todo el tablero)
const SEIS_JROV = { 12: 'El puente de piedra del desierto solo se cruza si llegas con un 6 exacto. Esta vez sigues tu camino hacia Coralina.' };
// el arcoíris que cruza sobre el castillo, de la última casilla de Villa Dulce a la isla del Gran Árbol
const PUENTE_JROV = [53, 54];
function tiposJROV() {
  const ciclo = ['mas', 'regalo', 'normal', 'objeto', 'menos', 'mas', 'ruleta', 'avanza', 'regalo', 'estrella', 'menos', 'duelo', 'mas', 'tormenta', 'objeto', 'retrocede', 'regalo', 'mas', 'menos', 'ruleta', 'normal', 'objeto', 'duelo'];
  const t = []; let k = 0;
  const N = ANILLO_JROV.length + CENTRO_JROV.length;
  for (let i = 0; i < N; i++) {
    if (i === 0) t.push('inicio'); else if (i === N - 1) t.push('meta');
    else if (SALTOS_JROV[i] != null) t.push(SALTOS_JROV[i] > i ? (SEIS_JROV[i] ? 'atajo6' : 'atajo') : 'resbalon');
    else { let c = ciclo[k++ % ciclo.length]; if ((c === 'retrocede' && i < 4) || (c === 'avanza' && i > N - 6)) c = 'mas'; t.push(c); }
  }
  return t;
}
// se eligen al iniciar según haya ilustración o no
let TIPOS = TIPOS_ESQUEMA, SALTOS = SALTOS_ESQUEMA, META = 59, DESC = {}, tierraDe = (i) => (i < 56 ? TIERRAS[Math.floor(i / 7)] : TIERRAS[8]);
const INFO = {
  inicio: ['#7fd17f', '⚑', 'Salida'], mas: ['#ffd23f', '+', 'Bolsa'], menos: ['#ff8a8a', '−', 'Pérdida'], regalo: ['#ff8fc5', '', 'Regalo'],
  objeto: ['#b197fc', '', 'Objeto'], avanza: ['#7ee08a', '»', 'Avanza'], retrocede: ['#ffb36b', '«', 'Retrocede'], atajo: ['#2fbf71', '↗', 'Atajo'], atajo6: ['#2fbf71', '6', 'Atajo con 6'],
  resbalon: ['#f06595', '↘', 'Resbalón'], ruleta: ['#4dabf7', '', 'Ruleta'], tormenta: ['#868e96', '', 'Tormenta'], duelo: ['#ff6b6b', '', 'Duelo'],
  estrella: ['#fab005', '★', 'Estrella'], normal: ['#fff4e6', '', 'Descanso'], meta: ['#ffd23f', '♛', 'Meta'],
};
export const RAREZAS = [['Normal', 60], ['Poco común', 25], ['Raro', 10], ['Muy raro', 4], ['Legendario', 1]];
export const PREMIOS = [10000, 20000, 50000, 80000, 100000];
export const PESOS = { 1: [30, 30, 22, 12, 6], 2: [42, 30, 16, 8, 4], 3: [48, 30, 13, 6, 3], 4: [52, 30, 11, 5, 2] };
export const BOLSA_MAX = 30000;
const pesa = (l) => { let n = Math.random() * l.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) { n -= l[i]; if (n < 0) return i; } return l.length - 1; };

// mismas 60 casillas que el esquema entregado (espacio 2048 → unidades del tablero)
export function camino() {
  const W = 2048, L = (8 * W) / 3, N = 56;
  const segs = [[[2 * W / 3, 5 * W / 6], [W / 6, 5 * W / 6]], [[W / 6, 5 * W / 6], [W / 6, W / 6]], [[W / 6, W / 6], [5 * W / 6, W / 6]], [[5 * W / 6, W / 6], [5 * W / 6, 5 * W / 6]], [[5 * W / 6, 5 * W / 6], [2 * W / 3, 5 * W / 6]]];
  const pos = (s) => { for (const [a, b] of segs) { const ln = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (s <= ln) { const t = s / ln; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } s -= ln; } return segs[4][1]; };
  const p = []; for (let k = 0; k < N; k++) p.push(pos(((k + 0.5) * L) / N));
  const a = p[N - 1]; for (let k = 1; k <= 4; k++) { const t = k / 4.4; p.push([a[0] + (W / 2 - a[0]) * t, a[1] + (W / 2 - a[1]) * t]); } p[59] = [W / 2, W / 2];
  return p.map(([x, z]) => new THREE.Vector3((x / W - 0.5) * S, 0, (z / W - 0.5) * S));
}

// ---------------------------------------------------------------- piezas
function texIcono(tipo) {
  const [col, sim] = INFO[tipo];
  return texCanvas(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; g.font = '700 64px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (tipo === 'mas' || tipo === 'menos') { g.font = '700 44px Fredoka, sans-serif'; g.fillText(sim + 'M', 64, 68); }
    else if (tipo === 'regalo') { g.fillRect(36, 56, 56, 40); g.fillRect(32, 46, 64, 12); g.fillStyle = col; g.fillRect(60, 46, 8, 50); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(52, 40, 11, 7, 0.5, 0, 7); g.ellipse(76, 40, 11, 7, -0.5, 0, 7); g.fill(); }
    else if (tipo === 'objeto') { g.beginPath(); g.moveTo(64, 26); g.lineTo(94, 56); g.lineTo(64, 102); g.lineTo(34, 56); g.closePath(); g.fill(); g.fillStyle = col; g.fillRect(40, 54, 48, 4); }
    else if (tipo === 'ruleta') { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#ffe066'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 36, i * 0.785, (i + 1) * 0.785); g.fill(); } g.fillStyle = col; g.beginPath(); g.arc(64, 64, 8, 0, 7); g.fill(); }
    else if (tipo === 'tormenta') { g.beginPath(); g.arc(50, 58, 16, 0, 7); g.arc(72, 52, 20, 0, 7); g.arc(88, 64, 13, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(66, 72); g.lineTo(54, 96); g.lineTo(66, 92); g.lineTo(60, 110); g.lineTo(80, 82); g.lineTo(68, 84); g.lineTo(76, 72); g.fill(); }
    else if (tipo === 'duelo') { for (const [x, y] of [[46, 50], [80, 78]]) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 17, y - 17, 34, 34, 8); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
    else g.fillText(sim, 64, 70);
  });
}
function texDado(n) {
  return texCanvas(128, 128, (g) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#ffd6ec'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
    const P = { 1: [[64, 64]], 2: [[36, 36], [92, 92]], 3: [[34, 34], [64, 64], [94, 94]], 4: [[36, 36], [92, 36], [36, 92], [92, 92]], 5: [[34, 34], [94, 34], [64, 64], [34, 94], [94, 94]], 6: [[36, 30], [92, 30], [36, 64], [92, 64], [36, 98], [92, 98]] };
    g.fillStyle = n === 1 ? '#ff6fa5' : '#7a4fd8'; for (const [x, y] of P[n]) { g.beginPath(); g.arc(x, y, n === 1 ? 16 : 11, 0, 7); g.fill(); }
  });
}
function decorTierra(id, g) {
  const add = (o, x, z, y = 0) => { o.position.set(x, y, z); g.add(o); return o; };
  const L = S / 6 - 1; // medio lado útil de la celda
  // la decoración va hacia la orilla exterior de cada celda para no tapar el camino
  const pon = (fab, n) => { for (let i = 0; i < n; i++) { let x, z, k = 0; do { x = azar(-L, L); z = azar(-L, L); } while (k++ < 40 && (Math.abs(x) < 1.9 || Math.abs(z) < 1.9)); const o = fab(); o.rotation.y = azar(0, 6.28); add(o, x, z); } };
  if (id === 'aurora') { pon(() => arbol('pino', elige(['#3fae7a', '#5cc98a']), '#7a4f2e', azar(0.6, 1)), 8); add(malla('esfera', toon('#ffffff'), [0, 0, 0], [1.4, 0.7, 1.2]), -2.5, -2.5, 0.1); }
  if (id === 'oasis') { pon(() => arbol('palmera', '#3fae7a', '#a8703a', azar(0.6, 0.9)), 6); add(malla('cil', toon('#4fd1e5', { emisivo: '#4fd1e5', intensidad: 0.2 }), [0, 0, 0], [1.6, 0.1, 1.2], false), -2.6, 2.6, 0.22); }
  if (id === 'coralina') { add(malla('cil', toon('#4fc3e8', { emisivo: '#1a6f9a', intensidad: 0.2 }), [0, 0, 0], [2, 0.1, 2], false), -3.6, 3.4, 0.22); pon(() => { const c = new THREE.Group(); const col = elige(['#ff7a8a', '#ffb347', '#b197fc', '#ff8fc5']); for (let k = 0; k < 3; k++) c.add(malla('cap', toon(col), [azar(-0.3, 0.3), 0.5, azar(-0.3, 0.3)], [0.18, azar(0.6, 1.2), 0.18])); return c; }, 7); }
  if (id === 'draco') { const c = new THREE.Group(); const p = toon('#a8a0c0'); c.add(malla('caja', p, [0, 1.2, 0], [2.6, 2.4, 1.6])); for (const x of [-1.4, 1.4]) { c.add(malla('cil', p, [x, 1.6, 0], [0.5, 3.2, 0.5])); c.add(malla('cono', toon('#7a4fd8'), [x, 3.6, 0], [0.7, 0.9, 0.7])); } add(c, 0, -3.6); pon(() => arbol('pino', '#3a7a5a', '#4a3a2a', azar(0.6, 0.9)), 4); }
  if (id === 'caldera') { add(malla('cono', toon('#7a5c4a'), [0, 1.3, 0], [2, 2.6, 2]), 3, -3); add(malla('esfera', brillante('#ff7a1a', 2.4), [0, 0, 0], [0.7, 0.2, 0.7], false), 3, -3, 2.55); pon(() => roca(elige(['#6b4a45', '#5a4040']), azar(0.5, 0.9)), 5); pon(() => cristal('#ffb347', azar(0.5, 0.8), 1.2), 3); }
  if (id === 'cempasuchil') { pon(() => { const f = new THREE.Group(); for (let k = 0; k < 5; k++) f.add(malla('esfera', toon('#ff9f1c', { emisivo: '#ff9f1c', intensidad: 0.2 }), [azar(-0.5, 0.5), 0.3, azar(-0.5, 0.5)], 0.22, false)); return f; }, 9); pon(() => linterna(elige(['#ffb347', '#ff6fa5']), azar(0.7, 1)), 4); }
  if (id === 'dulce') { pon(() => arbol('dulce', elige(['#ff6fa5', '#7ee08a', '#ffd23f', '#b197fc']), '#fff', azar(0.6, 1)), 6); pon(() => hongo(elige(['#ff6fa5', '#ffb347']), azar(0.6, 1)), 4); }
  if (id === 'heroes') { pon(() => { const c = new THREE.Group(); c.add(malla('cil', toon('#f2ead8'), [0, 0.9, 0], [0.28, 1.8, 0.28])); c.add(malla('caja', toon('#e0cfa8'), [0, 1.85, 0], [0.7, 0.18, 0.7])); return c; }, 6); }
}
function granArbol() {
  const g = new THREE.Group();
  g.add(malla('cil', toon('#8a5a3c'), [0, 2.2, 0], [0.9, 4.4, 0.9]));
  [[0, 5.2, 0, 2.6], [1.8, 4.4, 0.6, 1.8], [-1.8, 4.5, 0.2, 1.9], [0.4, 4.6, -1.7, 1.8], [-0.4, 6.4, 0.3, 1.7]].forEach(([x, y, z, r]) => g.add(malla('esferaB', toon(elige(['#5cc98a', '#4caf6a', '#7fd17f'])), [x, y, z], r)));
  for (let i = 0; i < 14; i++) g.add(malla('esfera', brillante(elige(['#ffd23f', '#ff8fc5', '#ffffff']), 1.8), [azar(-2.6, 2.6), azar(3.6, 7), azar(-2.2, 2.2)], 0.14, false));
  return g;
}
function cofre(tc, ta) {
  if (tc && ta) {
    const g = new THREE.Group(), mat = new THREE.SpriteMaterial({ map: tc, transparent: true, depthWrite: false }), sp = new THREE.Sprite(mat);
    sp.center.set(0.5, 0.04); sp.scale.set(2.7, 2.7 * 369 / 400, 1); g.add(sp);
    g.userData.abre = () => { mat.map = ta; mat.needsUpdate = true; sp.scale.set(2.7, 2.7 * 414 / 400, 1); };
    return g;
  }
  const g = new THREE.Group();
  const madera = toon('#c97b4a'), oro = toon('#ffd23f', { emisivo: '#ffb000', intensidad: 0.35 });
  g.add(malla('caja', madera, [0, 0.45, 0], [1.6, 0.9, 1.1]));
  const tapa = new THREE.Group(); tapa.position.set(0, 0.9, -0.55);
  tapa.add(malla('caja', toon('#d98b5a'), [0, 0.16, 0.55], [1.62, 0.32, 1.12]));
  tapa.add(malla('caja', oro, [0, 0.34, 0.55], [0.3, 0.06, 1.14]));
  g.add(tapa); g.userData.tapa = tapa;
  for (const x of [-0.6, 0.6]) g.add(malla('caja', oro, [x, 0.46, 0], [0.12, 0.94, 1.14]));
  g.add(malla('caja', oro, [0, 0.72, 0.57], [0.3, 0.3, 0.06]));
  return g;
}

// ---------------------------------------------------------------- juego
export async function iniciar(J) {
  const m = J.m, e = J.escena, hud = document.getElementById('hud');
  ambiente(m, { cielo: ['#6fb8ff', '#cfe9ff', '#fff4fb'], niebla: '#e4f2ff', cerca: 70, lejos: 170, solPos: [18, 34, 22], sombraTam: 26, hemi: 1.7 });
  // isla flotante
  for (let i = 0; i < 16; i++) { const n = nube(azar(2.5, 4.5)); const a = (i / 16) * 6.28; n.position.set(Math.cos(a) * azar(36, 60), azar(-12, 4), Math.sin(a) * azar(36, 60)); e.add(n); }
  const ilus = ILUSTRACION ? await texImagen(ILUSTRACION) : null;
  let P;
  if (ilus) {
    P = [...ANILLO_JROV, ...CENTRO_JROV].map(([x, z]) => new THREE.Vector3((x / 2048 - 0.5) * S, 0.15, (z / 2048 - 0.5) * S));
    TIPOS = tiposJROV(); SALTOS = SALTOS_JROV; DESC = DESC_JROV; META = P.length - 1; tierraDe = (i) => TIERRAS[TIERRA_JROV[i]];
    ilus.anisotropy = 8;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshBasicMaterial({ map: ilus })); t.rotation.x = -Math.PI / 2; t.position.y = 0.12; e.add(t);
    // sombra suave sobre la ilustración
    const somb = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.ShadowMaterial({ opacity: 0.22 })); somb.rotation.x = -Math.PI / 2; somb.position.y = 0.13; somb.receiveShadow = true; e.add(somb);
    // canto del tablero
    e.add(malla('caja', toon('#2f7f9e'), [0, -0.5, 0], [S + 0.6, 1.2, S + 0.6]));
    e.add(malla('caja', toon('#f6e7c8'), [0, 0.05, 0], [S + 0.9, 0.12, S + 0.9]));
  } else {
    P = camino();
    e.add(malla('cil', toon('#c79a6b'), [0, -1.4, 0], [S * 0.76, 2.6, S * 0.76]));
    const raiz = malla('cono', toon('#a8774f'), [0, -8, 0], [S * 0.7, 10, S * 0.7]); raiz.rotation.x = Math.PI; e.add(raiz);
    e.add(malla('cil', toon('#bfe8b0'), [0, -0.05, 0], [S * 0.78, 0.2, S * 0.78]));
    for (const [id, nombre, c1] of TIERRAS) {
      const [cx, cz] = CELDA[id]; const g = new THREE.Group(); g.position.set((cx - 1) * (S / 3), 0, (cz - 1) * (S / 3));
      g.add(malla('caja', toon(c1), [0, 0.05, 0], [S / 3 - 0.5, 0.3, S / 3 - 0.5]));
      if (id !== 'isla') decorTierra(id, g);
      const et = etiqueta(nombre, '#5a3d2b', 'rgba(255,255,255,.92)', 0.9);
      if (id === 'isla') et.position.set(0, 9.4, -2.6);
      else if (cz === 1) et.position.set(cx === 0 ? -3.9 : 3.9, 2.6, -3.6);
      else et.position.set(cx === 1 ? 0 : cx === 0 ? -3.4 : 3.4, 2.6, cz === 2 ? 4.6 : -4.6);
      g.add(et); e.add(g);
    }
  }
  const arbolG = granArbol(); arbolG.position.set(0, 0, -3.2); arbolG.scale.setScalar(0.85); arbolG.visible = !ilus; e.add(arbolG);
  estiloArte();
  const [cofreC, cofreA] = await Promise.all([texImagen(COFRE(false) + '-2x.webp'), texImagen(COFRE(true) + '-2x.webp')]);
  const caja = cofre(cofreC, cofreA); caja.position.copy(P[META]).setY(0.25); caja.scale.setScalar(ilus ? 0.9 : 1.25); e.add(caja);
  // casillas
  const iconos = {};
  const casillas = P.map((p, i) => {
    const tipo = TIPOS[i]; const [col] = INFO[tipo]; const ti = tierraDe(i);
    const g = new THREE.Group(); g.position.copy(p);
    const r = i === 0 ? 1.05 : i === META ? 1.6 : ilus ? 0.7 : 0.82;
    if (!ilus) { g.add(malla('cil', toon(tipo === 'normal' ? '#fffaf2' : col), [0, 0.3, 0], [r, 0.22, r])); g.add(malla('cil', toon(ti[3]), [0, 0.2, 0], [r + 0.12, 0.16, r + 0.12])); }
    if (tipo !== 'normal' && i !== META && i !== 0) { const t = iconos[tipo] || (iconos[tipo] = texIcono(tipo)); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(ilus ? 0.75 : 0.85); s.position.y = 0.95; s.userData.flota = Math.random() * 6; g.add(s); g.userData.ico = s; }
    const brillo = malla('cil', brillante('#fff3b0', 1.6, { unico: true }), [0, 0.44, 0], [r * 1.1, 0.02, r * 1.1], false); brillo.material.transparent = true; brillo.material.opacity = 0; g.add(brillo); g.userData.brillo = brillo;
    e.add(g); return { g, tipo, i };
  });
  if (!ilus) for (let i = 0; i < META; i++) { const a = P[i], b = P[i + 1]; for (let k = 1; k < 3; k++) { const q = a.clone().lerp(b, k / 3); e.add(malla('cil', toon('#f2e3c6'), [q.x, 0.22, q.z], [0.16, 0.08, 0.16], false)); } }
  // atajos (verde) y resbalones (rosa) como arcos
  for (const [a, b] of Object.entries(SALTOS)) {
    const A = P[+a], B = P[b], bueno = b > +a; const mid = A.clone().add(B).multiplyScalar(0.5); mid.lerp(new THREE.Vector3(0, 0, 0), 0.4); mid.y = 4.4;
    const curva = new THREE.QuadraticBezierCurve3(A.clone().setY(0.6), mid, B.clone().setY(0.6));
    const col = bueno ? '#2fbf71' : '#f06595';
    e.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.13, 8), toon(col, { emisivo: col, intensidad: 0.35 })));
    const f = malla('cono', toon(col), [0, 0, 0], [0.32, 0.6, 0.32]); f.position.copy(curva.getPoint(0.95)); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curva.getTangent(0.95)); e.add(f);
  }
  // puente arcoíris de la última casilla del anillo a la isla del Gran Árbol
  if (ilus) {
    const A = P[PUENTE_JROV[0]].clone().setY(0.5), B = P[PUENTE_JROV[1]].clone().setY(0.5), mid = A.clone().lerp(B, 0.5); mid.y = 7;
    ['#ff6b6b', '#ff9f1c', '#ffd23f', '#7ee08a', '#4dabf7', '#b197fc'].forEach((c, k) => {
      const off = new THREE.Vector3((k - 2.5) * 0.12, 0, 0);
      const cur = new THREE.QuadraticBezierCurve3(A.clone().add(off), mid.clone().add(off).setY(mid.y - k * 0.12), B.clone().add(off));
      const tubo = new THREE.Mesh(new THREE.TubeGeometry(cur, 40, 0.07, 6), toon(c, { emisivo: c, intensidad: 0.5 })); e.add(tubo);
    });
  }
  // jugadores: tu mascota contra 3 criaturas
  const miEsp = (J.datos.pet && J.datos.pet.species) || 'pelusi';
  const rivalesEsp = ESPECIES.filter((s) => s !== miEsp).sort(() => Math.random() - 0.5).slice(0, 3);
  const texR = await Promise.all(rivalesEsp.map((s) => texImagen('../img/especies/' + s + '.webp')));
  const may = (s) => NOMBRES[s] || s;
  const jug = [{ nombre: (J.datos.pet && J.datos.pet.name) || 'Tú', tex: J.texPet, yo: true, img: J.datos.img || ('../img/especies/' + miEsp + '.webp') },
    ...rivalesEsp.map((s, k) => ({ nombre: may(s), tex: texR[k], img: '../img/especies/' + s + '.webp' }))];
  jug.forEach((j) => { j.c = new Criatura(m, j.tex, 1.35); m.agrega(j.c); j.pos = 0; j.bolsa = 0; j.pierde = 0; j.lugar = 0; j.objetos = []; j.comidas = 0; });
  const colocar = () => {
    const por = {}; jug.forEach((j) => { (por[j.pos] = por[j.pos] || []).push(j); });
    for (const [p, l] of Object.entries(por)) l.forEach((j, n) => { if (j.moviendo) return; const off = l.length > 1 ? new THREE.Vector3(Math.cos(n / l.length * 6.28) * 0.5, 0, Math.sin(n / l.length * 6.28) * 0.5) : new THREE.Vector3(); j.c.g.position.copy(P[p]).add(off).setY(0.42); });
  };
  colocar();
  // dado 3D (caras opuestas suman 7)
  const dado = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), [1, 6, 2, 5, 3, 4].map((n) => new THREE.MeshToonMaterial({ map: texDado(n) }))); // +x,-x,+y,-y,+z,-z
  dado.castShadow = true; dado.visible = false; e.add(dado);
  const CARA = { 1: new THREE.Euler(0, 0, Math.PI / 2), 6: new THREE.Euler(0, 0, -Math.PI / 2), 2: new THREE.Euler(0, 0, 0), 5: new THREE.Euler(Math.PI, 0, 0), 3: new THREE.Euler(-Math.PI / 2, 0, 0), 4: new THREE.Euler(Math.PI / 2, 0, 0) };
  const anima = (ms, fn) => new Promise((res) => { const t0 = performance.now(), d = ms * V; const paso = () => { const k = Math.min(1, (performance.now() - t0) / d); fn(k); if (k < 1) requestAnimationFrame(paso); else res(); }; paso(); });
  async function tirarDado(j) {
    const n = 1 + Math.floor(Math.random() * 6);
    const de = j.c.g.position.clone().add(new THREE.Vector3(0, 6, 2)), a = j.c.g.position.clone().add(new THREE.Vector3(1.2, 0.95, 1.4));
    dado.visible = true; J.son.fx('dado');
    const q1 = new THREE.Quaternion().setFromEuler(CARA[n]).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), azar(-0.5, 0.5)));
    await anima(950, (k) => {
      const b = k < 0.6 ? k / 0.6 : 1; dado.position.lerpVectors(de, a, b);
      dado.position.y = a.y + (k < 0.6 ? (1 - b) * 5 : Math.abs(Math.sin((k - 0.6) / 0.4 * Math.PI * 2)) * 0.5 * (1 - k));
      dado.quaternion.copy(q1).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((1 - k) * 14, (1 - k) * 9, (1 - k) * 11)));
    });
    J.son.fx('tic'); J.part.emite(dado.position, { color: ['#ffd23f', '#ff8fc5', '#fff'], n: 14, vel: 3, forma: 'estrella' });
    J.hud.aviso('¡' + n + '!', 'oro');
    await espera(500); return n;
  }
  async function mover(j, pasos) {
    j.moviendo = true; const dir = Math.sign(pasos);
    for (let s = 0; s < Math.abs(pasos); s++) {
      const np = Math.max(0, Math.min(META, j.pos + dir)); if (np === j.pos) break;
      const a = j.c.g.position.clone(), b = P[np].clone().setY(0.42);
      const largo = a.distanceTo(b) > 4; await anima(largo ? 1100 : 260, (k) => { j.c.g.position.lerpVectors(a, b, k); j.c.alturaY = Math.sin(k * Math.PI) * (largo ? 5 : 0.9); });
      j.c.alturaY = 0; j.c.apretar(0.7); j.pos = np; J.son.nota(523 + (np % 8) * 40, 0, 0.08, 'triangle', 0.07);
      casillas[np].g.userData.brillo.material.opacity = 1;
      if (j.pos === META) break;
    }
    j.moviendo = false; colocar();
  }
  async function volar(j, dest) {
    j.moviendo = true; const a = j.c.g.position.clone(), b = P[dest].clone().setY(0.42); const mid = a.clone().add(b).multiplyScalar(0.5); mid.lerp(new THREE.Vector3(0, 0, 0), 0.25); mid.y = 4.5;
    const cur = new THREE.QuadraticBezierCurve3(a, mid, b); const sube = dest > j.pos; J.son.fx(sube ? 'brillo' : 'mal');
    await anima(1100, (k) => { j.c.g.position.copy(cur.getPoint(k)); if (Math.random() < 0.5) J.part.emite(j.c.g.position.clone().setY(j.c.g.position.y + 0.6), { color: sube ? ['#7ee08a', '#fff'] : ['#f06595', '#fff'], n: 1, vel: 0.5, gravedad: 0, vida: 0.6, tam: 0.3, forma: 'estrella' }); });
    j.pos = dest; j.moviendo = false; colocar();
  }
  // ---- interfaz
  const panel = document.createElement('div'); panel.className = 'turnos'; hud.appendChild(panel);
  const pintaTurnos = (act) => { panel.innerHTML = jug.map((j) => '<div class="turno' + (j === act ? ' activo' : '') + '"><img src="' + j.img + '" alt=""><span>' + j.nombre + (j.yo ? ' (tú)' : '') + ' <small>casilla ' + (j.pos + 1) + (j.lugar ? ' · ¡meta!' : '') + '</small></span></div>').join(''); };
  const boton = document.createElement('button'); boton.className = 'dado-btn panel-t'; boton.textContent = '🎲 ¡Tirar el dado!'; boton.style.cssText = 'left:50%;bottom:4%;transform:translateX(-50%)'; boton.hidden = true; hud.appendChild(boton);
  const tarjeta = (html, ms = 1700) => new Promise((res) => { const d = document.createElement('div'); d.className = 'evento'; d.innerHTML = '<div class="tarjeta">' + html + '</div>'; hud.appendChild(d); let ok = false; const cierra = () => { if (ok) return; ok = true; d.remove(); res(); }; setTimeout(cierra, ms * V); d.onclick = cierra; });
  const esperarBoton = () => new Promise((res) => {
    boton.hidden = false;
    const go = () => { boton.hidden = true; boton.onclick = null; J.ent.off(tecla); res(); };
    const tecla = (ev) => { if (ev.tipo === 'tecla' && ev.k === 'accion') go(); };
    boton.onclick = go; J.ent.on(tecla);
    if (qs.has('auto')) setTimeout(go, 300 * V);
  });
  const bolsaChip = () => J.hud.extra('<span class="moneda" style="width:3.6vmin;height:3.6vmin"></span> ' + jug[0].bolsa.toLocaleString('es-MX') + ' MP');
  bolsaChip(); J.hud.puntos(0); document.getElementById('h-pts').hidden = true;
  // ---- eventos de casilla
  const sumaBolsa = (j, n) => { j.bolsa = Math.max(0, Math.min(BOLSA_MAX, j.bolsa + n)); if (j.yo) { bolsaChip(); J.puntos = j.bolsa; J.hud.puntos(j.bolsa); } };
  async function evento(j, tipo, prof = 0) {
    if (tipo === 'atajo6') tipo = j.dado === 6 ? 'atajo' : 'cerrado';
    const ti = tierraDe(j.pos)[1]; const pos3 = j.c.g.position.clone().setY(1.8); const yo = j.yo; const quien = yo ? '' : j.nombre + ': ';
    const ms = yo ? 2000 : 1100;
    if (tipo === 'mas') { const n = elige([500, 1000, 1000, 1500, 2000, 3000]); sumaBolsa(j, n); J.son.fx('punto'); J.part.emite(pos3, { color: ['#ffd23f', '#fff6bf'], n: 18, vel: 4, forma: 'estrella' }); await tarjeta('<span class="ico">💰</span><b>' + quien + '+' + n.toLocaleString('es-MX') + ' Mitopuntos</b><p>' + elige(['Encontraste una bolsita brillante en ' + ti + '.', 'Alguien de ' + ti + ' te dio una propina.', 'Ganaste un concurso en ' + ti + '.']) + '</p>', ms); }
    else if (tipo === 'menos') { const n = Math.min(j.bolsa, elige([300, 500, 800, 1000, 1500])); sumaBolsa(j, -n); J.son.fx('mal'); await tarjeta('<span class="ico">💸</span><b>' + quien + (n ? '−' + n.toLocaleString('es-MX') + ' Mitopuntos' : '¡Uf, te salvaste!') + '</b><p>' + (n ? elige(['Un viento travieso se llevó unas monedas en ' + ti + '.', 'Compraste un recuerdo carísimo en ' + ti + '.', 'Se te cayeron unas monedas en ' + ti + '.']) : 'La bolsa estaba vacía y no se perdió nada.') + '</p>', ms); }
    else if (tipo === 'regalo') { j.comidas++; J.son.fx('brillo'); J.part.emite(pos3, { color: ['#ff8fc5', '#fff'], n: 16, vel: 4, forma: 'corazon' }); await tarjeta('<span class="ico">🎁</span><b>' + quien + '¡Un regalo!</b><p>' + (yo ? 'Una comida rica para tu mochila.' : 'Recibió una comida.') + '</p>', ms); }
    else if (tipo === 'objeto') { const r = RAREZAS[pesa(RAREZAS.map((x) => x[1]))][0]; j.objetos.push(r); J.son.fx('fanfarria'); J.part.emite(pos3, { color: ['#b197fc', '#ffd23f', '#fff'], n: 24, vel: 5, forma: 'estrella' }); await tarjeta('<span class="ico">💎</span><b>' + quien + 'Objeto ' + r.toLowerCase() + '</b><p>' + (yo ? 'Un accesorio misterioso de rareza «' + r + '». Lo verás en tu mochila al terminar.' : 'Encontró un accesorio.') + '</p>', yo ? 2300 : 1100); }
    else if (tipo === 'avanza') { const n = 2 + Math.floor(Math.random() * 3); await tarjeta('<span class="ico">⏩</span><b>' + quien + 'Avanza ' + n + '</b><p>Un camino secreto de ' + ti + '.</p>', ms * 0.8); await mover(j, n); }
    else if (tipo === 'retrocede') { const n = 2 + Math.floor(Math.random() * 2); await tarjeta('<span class="ico">⏪</span><b>' + quien + 'Retrocede ' + n + '</b><p>Olvidó algo y regresa por él.</p>', ms * 0.8); await mover(j, -n); }
    else if (tipo === 'cerrado') { J.son.fx('tic'); await tarjeta('<span class="ico">🌉</span><b>' + quien + 'El puente está cerrado</b><p>' + SEIS_JROV[j.pos] + '</p>', ms * 0.8); }
    else if (tipo === 'atajo') { const d = SALTOS[j.pos]; await tarjeta('<span class="ico">🌈</span><b>' + quien + '¡Atajo!</b><p>' + (DESC[j.pos] || 'Un arcoíris te lleva') + ' hasta la casilla ' + (d + 1) + '.</p>', ms * 0.8); await volar(j, d); }
    else if (tipo === 'resbalon') { const d = SALTOS[j.pos]; await tarjeta('<span class="ico">🍌</span><b>' + quien + '¡Resbalón!</b><p>' + (DESC[j.pos] || 'Se resbala') + ' hasta la casilla ' + (d + 1) + '.</p>', ms * 0.8); await volar(j, d); }
    else if (tipo === 'tormenta') { j.pierde = 1; J.son.fx('mal'); m.sacude(0.25); J.part.emite(pos3, { color: ['#adb5bd', '#ffffff'], n: 20, vel: 3, normal: true }); await tarjeta('<span class="ico">⛈️</span><b>' + quien + 'Tormenta</b><p>Pierde el siguiente turno mientras pasa la lluvia.</p>', ms); }
    else if (tipo === 'estrella') { J.son.fx('brillo'); await tarjeta('<span class="ico">⭐</span><b>' + quien + '¡Estrella!</b><p>Tira el dado otra vez.</p>', ms * 0.8); return 'otra'; }
    else if (tipo === 'duelo') {
      const r = elige(jug.filter((x) => x !== j && !x.lugar)) || elige(jug.filter((x) => x !== j));
      await tarjeta('<span class="ico">🎲</span><b>' + quien + 'Duelo contra ' + (r.yo ? 'ti' : r.nombre) + '</b><p>Gana quien saque más en el dado.</p>', ms * 0.8);
      let a, b; do { a = 1 + Math.floor(Math.random() * 6); b = 1 + Math.floor(Math.random() * 6); } while (a === b);
      const gana = a > b ? j : r, pierde = a > b ? r : j; sumaBolsa(gana, 2000); sumaBolsa(pierde, -1000);
      J.son.fx(gana.yo ? 'gana' : 'mal');
      await tarjeta('<span class="ico">⚔️</span><b>' + a + ' contra ' + b + '</b><p>' + (gana.yo ? '¡Ganaste el duelo! +2,000 Mitopuntos' : gana.nombre + ' gana el duelo' + (pierde.yo ? ' y pierdes 1,000 Mitopuntos.' : '.')) + '</p>', ms);
    }
    else if (tipo === 'ruleta' && prof < 1) {
      const op = ['mas', 'objeto', 'avanza', 'retrocede', 'regalo', 'tormenta']; const k = Math.floor(Math.random() * op.length);
      const casilla = k + (Math.random() < 0.5 ? 0 : 6), dura = (yo ? 3000 : 1900) * V;
      const d = document.createElement('div'); d.className = 'evento'; d.innerHTML = '<div class="tarjeta"><b>' + quien + '¡Ruleta!</b>' + ruedaHTML([...op, ...op].map((o) => INFO[o][2])) + '</div>'; hud.appendChild(d);
      const disco = d.querySelector('.r22-disco'); disco.style.transitionDuration = dura + 'ms';
      await espera(60); disco.style.transform = 'rotate(' + (360 * 5 + (360 - casilla * 30) % 360 + (Math.random() - 0.5) * 14) + 'deg)';
      const t0 = performance.now(); let tic = 0;
      while (performance.now() - t0 < dura) { const f = (performance.now() - t0) / dura; J.son.nota(720 + (tic++ % 6) * 50, 0, 0.04, 'square', 0.035); await esperaReal(50 + 260 * f * f); }
      J.son.nota(980, 0, 0.12, 'triangle', 0.06);
      await espera(yo ? 900 : 450); d.remove();
      return evento(j, op[k], prof + 1);
    }
  }
  // El portal sortea el premio y lleva la cuenta de un premio por día; fuera del portal se sortea aquí (demostración)
  async function premioFinal(lugar) {
    const local = () => ({ premio: PREMIOS[pesa(PESOS[lugar] || PESOS[4])], hoy: true, fuente: 'demo' });
    if (window.parent === window || qs.has('demo')) return local();
    return new Promise((res) => {
      let listo = false;
      const f = (ev) => { const d = ev.data || {}; if (ev.source === window.parent && ev.origin === location.origin && d.tipo === 'premioTablero') { listo = true; removeEventListener('message', f); res({ premio: PREMIOS.includes(+d.premio) ? +d.premio : 0, hoy: !!d.hoy, fuente: d.fuente || 'portal' }); } };
      addEventListener('message', f); window.parent.postMessage({ tipo: 'premioTablero', lugar }, '*');
      setTimeout(() => { if (!listo) { removeEventListener('message', f); res({ premio: 0, hoy: false, fuente: 'sin-respuesta' }); } }, 8000);
    });
  }
  async function finalJugador(j, lugar) {
    J.son.alto(); J.son.fx('fanfarria');
    await tarjeta('<span class="ico">🏁</span><b>¡Llegaste a la meta ' + ['', 'en primer lugar', 'en segundo lugar', 'en tercer lugar', 'en último lugar'][lugar] + '!</b><p>El Cofre del Gran Árbol se abre…</p>', 2200);
    const pr = await premioFinal(lugar);
    const d = document.createElement('div'); d.className = 'evento'; d.innerHTML = '<div class="tarjeta"><b>Cofre del Gran Árbol</b><div id="cofre-img">' + cofreImg(false) + '</div><div class="cofre-premios">' + PREMIOS.map((p) => '<span>' + p.toLocaleString('es-MX') + '</span>').join('') + '</div><p id="cofre-txt">…</p></div>'; hud.appendChild(d);
    const spans = d.querySelectorAll('.cofre-premios span'); const fin = PREMIOS.indexOf(pr.premio);
    const vueltas = 15 + (fin < 0 ? 0 : fin);
    for (let k = 0; k <= vueltas; k++) { spans.forEach((s) => s.classList.remove('luz')); spans[k % 5].classList.add('luz'); J.son.nota(660 + (k % 5) * 80, 0, 0.06, 'square', 0.05); await espera(70 + k * 9); }
    if (fin < 0) spans.forEach((s) => s.classList.remove('luz'));
    d.querySelector('#cofre-img').innerHTML = cofreImg(true);
    if (caja.userData.abre) { caja.userData.abre(); await anima(400, (k) => { caja.scale.setScalar((ilus ? 0.9 : 1.25) * (1 + Math.sin(k * Math.PI) * 0.18)); }); }
    else { const tapa = caja.userData.tapa; await anima(400, (k) => { tapa.rotation.x = -k * 1.9; }); }
    if (pr.hoy) {
      J.son.fx('gana'); J.part.emite(caja.position.clone().setY(2), { color: ['#ffd23f', '#fff6bf', '#ff8fc5'], n: 60, vel: 7, sube: 1, forma: 'estrella' }); m.sacude(0.2);
      for (let k = 0; k < 14; k++) { const f = ficha(0.32); f.position.copy(caja.position).setY(1.4); e.add(f); const v = new THREE.Vector3(azar(-3, 3), azar(6, 9), azar(-3, 3)); m.agrega({ update: (dt) => { v.y -= 14 * dt; f.position.addScaledVector(v, dt); f.rotation.x += dt * 8; if (f.position.y < 0.3) { e.remove(f); return false; } } }); }
    }
    d.querySelector('#cofre-txt').innerHTML = pr.hoy
      ? '¡Ganaste <b style="display:inline;font-size:inherit;color:#c47a00;text-shadow:none">' + pr.premio.toLocaleString('es-MX') + '</b> Mitopuntos del cofre, más ' + j.bolsa.toLocaleString('es-MX') + ' de tu bolsa!'
      : (pr.fuente === 'sin-respuesta' ? 'No se pudo abrir el cofre esta vez. Inténtalo de nuevo desde el portal.' : 'Hoy ya abriste el cofre con premio. Esta partida fue de práctica: vuelve mañana por tu premio.');
    J.extraFin = { tablero: { premio: pr.hoy ? pr.premio : 0, bolsa: pr.hoy ? j.bolsa : 0, lugar, objetos: pr.hoy ? j.objetos : [], comidas: pr.hoy ? j.comidas : 0, fuente: pr.fuente } };
    window.__mj.tablero = J.extraFin.tablero;
    await espera(4200); d.remove();
    J.puntos = j.bolsa; J.fin('meta');
  }
  // ---- cámara
  let sigue = null; const camPos = new THREE.Vector3(0, 46, 34); let mira = new THREE.Vector3();
  m.camara.position.copy(camPos); m.camara.lookAt(0, 0, 0);
  // ---- partida
  const bucle = async () => {
    J.hud.centro('<div class="tarjeta intro"><b>El Gran Tablero</b><p>Recorre las 9 tierras de Mitopía tirando el dado. Cada casilla trae una sorpresa. Al llegar a la meta, el Cofre del Gran Árbol da de 10,000 a 100,000 Mitopuntos.</p><p class="nota">Juegas contra 3 criaturas. El premio del cofre es uno por día.</p></div>');
    await espera(4200); J.hud.centro('');
    window.__mj.estado = 'jugando'; J.son.tema(TEMA_DEL_TABLERO);
    let llegados = 0, turno = 0;
    while (!J.terminado) {
      const j = jug[turno % 4]; turno++;
      if (j.lugar) continue;
      pintaTurnos(j); sigue = j;
      if (j.pierde) { j.pierde = 0; await tarjeta('<span class="ico">🌧️</span><b>' + (j.yo ? 'Pierdes este turno' : j.nombre + ' pierde el turno') + '</b><p>La tormenta sigue…</p>', j.yo ? 1400 : 800); continue; }
      let otra = true, tiros = 0;
      while (otra && !J.terminado && tiros++ < 3) {
        otra = false;
        if (j.yo) { J.hud.ayuda('Tu turno: toca el botón o la barra espaciadora'); await esperarBoton(); J.hud.ayuda(''); } else await espera(350);
        const n = await tirarDado(j); dado.visible = false; j.dado = n;
        await mover(j, n);
        if (j.pos !== META && (await evento(j, TIPOS[j.pos])) === 'otra') otra = true;
        if (j.pos === META) break;
      }
      if (j.pos === META && !j.lugar) {
        j.lugar = ++llegados; pintaTurnos(j);
        if (j.yo) { await finalJugador(j, j.lugar); return; }
        await tarjeta('<span class="ico">🏁</span><b>' + j.nombre + ' llegó a la meta</b><p>¡Todavía puedes llegar!</p>', 1400);
      }
      window.__mj.turnos = turno;
    }
  };
  window.__mj.tableroJug = jug;
  return {
    empieza() { bucle().catch((er) => { console.error(er); window.__mj.errorJs = String(er && er.message); }); },
    update(dt, t) {
      for (const c of casillas) { const br = c.g.userData.brillo; if (br.material.opacity > 0) br.material.opacity = Math.max(0, br.material.opacity - dt * 1.5); const ic = c.g.userData.ico; if (ic) ic.position.y = 0.95 + Math.sin(t * 2 + ic.userData.flota) * 0.08; }
      let obj, m2;
      if (sigue) { const p = sigue.c.g.position; m2 = p.clone(); obj = p.clone().add(new THREE.Vector3(Math.sin(t * 0.1) * 2, 10.5, 11)); }
      else { m2 = new THREE.Vector3(); obj = new THREE.Vector3(Math.sin(t * 0.15) * 30, 34, Math.cos(t * 0.15) * 30); }
      camPos.x = suaviza(camPos.x, obj.x, 2.5, dt); camPos.y = suaviza(camPos.y, obj.y, 2.5, dt); camPos.z = suaviza(camPos.z, obj.z, 2.5, dt);
      m.camara.position.copy(camPos); mira.lerp(m2, 1 - Math.exp(-3 * dt)); m.camara.lookAt(mira);
      if (m.sol) { m.sol.position.copy(mira).add(new THREE.Vector3(14, 30, 18)); m.sol.target.position.copy(mira); }
      arbolG.rotation.y = Math.sin(t * 0.3) * 0.03;
    },
  };
}
