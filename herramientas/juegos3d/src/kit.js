// Mitopía · piezas compartidas por los juegos: materiales, texturas pintadas, decorados y utilidades.
//
// Regla de rendimiento: toda figura que use una geometría de `G` y un material guardado (`toon`, `brillante`)
// se dibuja por lote, junto con sus iguales, en una sola llamada (ver motor/lotes.js). Para animar el material
// de una sola pieza hay que pedirlo con `unico: true`; esa pieza se dibuja aparte.
import { THREE } from './nucleo.js';
import { marcaParaLote } from './motor/lotes.js';
import { comparte, esCompartido } from './motor/recursos.js';
import { Titere } from './motor/titere.js';

// ---------------------------------------------------------------- materiales con sombreado de caricatura
let _degradado = null;
/** Cuatro tonos de luz, sin transición entre ellos: da el sombreado plano de caricatura. */
export function degradado() {
  if (_degradado) return _degradado;
  const tonos = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 235, 235, 235, 255, 255, 255, 255, 255]);
  _degradado = new THREE.DataTexture(tonos, 4, 1, THREE.RGBAFormat);
  _degradado.minFilter = _degradado.magFilter = THREE.NearestFilter;
  _degradado.needsUpdate = true;
  return comparte(_degradado);
}

const _materiales = new Map();

/**
 * Material de caricatura. Se guarda y se comparte entre todas las piezas del mismo color.
 * Opciones: emisivo + intensidad, transparente + opacidad, extra (propiedades de three) y unico (no se comparte).
 */
export function toon(color, op = {}) {
  const clave = 't' + color + JSON.stringify(op);
  if (!op.unico && _materiales.has(clave)) return _materiales.get(clave);
  const material = new THREE.MeshToonMaterial({ color, gradientMap: degradado(), ...op.extra });
  if (op.emisivo) { material.emissive = new THREE.Color(op.emisivo); material.emissiveIntensity = op.intensidad ?? 1; }
  if (op.transparente) { material.transparent = true; material.opacity = op.opacidad ?? 0.7; }
  if (op.unico) return material;
  _materiales.set(clave, material);
  return comparte(material);
}

/** Material que emite luz propia (lo recoge el resplandor). Compartido por color, salvo con `unico`. */
export function brillante(color, intensidad = 2.2, op = {}) {
  const clave = 'b' + color + '|' + intensidad;
  if (!op.unico && _materiales.has(clave)) return _materiales.get(clave);
  const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensidad), toneMapped: false });
  if (op.unico) return material;
  _materiales.set(clave, material);
  return comparte(material);
}

// ---------------------------------------------------------------- texturas pintadas en canvas
export function texCanvas(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function texCielo(arriba, medio, abajo) {
  return texCanvas(16, 256, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, arriba); l.addColorStop(0.55, medio); l.addColorStop(1, abajo);
    g.fillStyle = l; g.fillRect(0, 0, w, h);
  });
}
export function texPatron(base, puntos, tam = 256, n = 40, r = 8, forma = 'circulo') {
  const t = texCanvas(tam, tam, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, tam, tam);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      g.fillStyle = Array.isArray(puntos) ? puntos[i % puntos.length] : puntos;
      const x = rnd() * tam, y = rnd() * tam, rr = r * (0.5 + rnd());
      g.beginPath();
      if (forma === 'circulo') g.arc(x, y, rr, 0, 7); else { g.ellipse(x, y, rr * 1.8, rr * 0.6, rnd() * 3, 0, 7); }
      g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- escena base: cielo, luces, niebla
export const RADIO_DE_LA_BOVEDA = 180;

/**
 * Cielo, niebla y luces de una escena: luz de cielo y de rebote del suelo más un sol con sombra suave.
 * Opciones: cielo [arriba, medio, abajo], cieloVivo (material propio para la bóveda: un cielo con firma), niebla,
 * cerca, lejos, luzCielo, luzSuelo, hemi, sol, solFuerza, solPos, sombras (false las quita) y sombraTam (medio lado
 * del área que recibe sombra).
 */
export function ambiente(m, op = {}) {
  const escena = m.escena;
  const cielo = op.cielo || ['#7ec8ff', '#cdeaff', '#fff2fa'];
  const materialDelCielo = op.cieloVivo || new THREE.MeshBasicMaterial({ map: texCielo(...cielo) });
  // La bóveda se ve por dentro, queda detrás de todo y la niebla no la tapa.
  Object.assign(materialDelCielo, { side: THREE.BackSide, fog: false, depthWrite: false });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(RADIO_DE_LA_BOVEDA, 32, 16), materialDelCielo);
  domo.renderOrder = -1;
  escena.add(domo);
  escena.fog = new THREE.Fog(op.niebla || cielo[1], op.cerca ?? 30, op.lejos ?? 120);
  const hemi = new THREE.HemisphereLight(op.luzCielo || 0xffffff, op.luzSuelo || 0xb9a3d6, (op.hemi ?? 1.6) * 0.75);
  escena.add(hemi);
  const sol = new THREE.DirectionalLight(op.sol || 0xfff1dd, (op.solFuerza ?? 2.2) * 0.8);
  sol.position.set(...(op.solPos || [8, 18, 10]));
  // La sombra cubre solo el área jugable: así el mapa de sombras rinde y no hay bordes dentados.
  const lado = op.sombraTam || 22;
  Object.assign(sol.shadow.camera, { left: -lado, right: lado, top: lado, bottom: -lado, near: 1, far: 80 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  sol.userData.proyecta = op.sombras !== false;
  escena.add(sol, sol.target);
  m.ponSol(sol, domo, hemi); // el motor enciende la sombra y elige su resolución según la calidad
  return { domo, sol, hemi };
}

/** Piso de la escena. Opciones: map (textura), material (uno propio: un suelo con firma), ancho, largo, y. */
export function suelo(m, color, op = {}) {
  const material = op.material || (op.map ? new THREE.MeshToonMaterial({ color, map: op.map, gradientMap: degradado() }) : toon(color));
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(op.ancho || 200, op.largo || 200), material);
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  piso.position.y = op.y || 0;
  m.escena.add(piso);
  return piso;
}

// ---------------------------------------------------------------- decorados de figuras simples
/** Figuras base. Son compartidas: nunca se liberan y permiten dibujar por lote. */
const G = {
  esfera: new THREE.SphereGeometry(1, 20, 14), esferaB: new THREE.IcosahedronGeometry(1, 1), cono: new THREE.ConeGeometry(1, 1, 14), conoB: new THREE.ConeGeometry(1, 1, 7),
  cil: new THREE.CylinderGeometry(1, 1, 1, 16), caja: new THREE.BoxGeometry(1, 1, 1), toro: new THREE.TorusGeometry(1, 0.28, 12, 32), cap: new THREE.CapsuleGeometry(0.5, 1, 6, 12),
  dodeca: new THREE.DodecahedronGeometry(1, 0), octa: new THREE.OctahedronGeometry(1, 0), plano: new THREE.PlaneGeometry(1, 1),
};
Object.values(G).forEach(comparte);
export { G };

/** Una pieza va a lote si todo lo suyo es compartido y opaco: así muchas iguales cuestan una sola llamada. */
const vaPorLote = (geometria, material) => esCompartido(geometria) && !Array.isArray(material) && esCompartido(material) && !material.transparent;

/**
 * Crea una malla. `geo` es el nombre de una figura de `G` o una geometría propia.
 * @param {number|number[]} esc escala pareja o [x, y, z]
 * @param {boolean} sombra si proyecta y recibe sombra
 */
export function malla(geo, mat, pos = [0, 0, 0], esc = 1, sombra = true) {
  const geometria = typeof geo === 'string' ? G[geo] : geo;
  const pieza = new THREE.Mesh(geometria, mat);
  pieza.position.set(...pos);
  if (Array.isArray(esc)) pieza.scale.set(...esc); else pieza.scale.setScalar(esc);
  pieza.castShadow = sombra;
  pieza.receiveShadow = sombra;
  return vaPorLote(geometria, mat) ? marcaParaLote(pieza) : pieza;
}

/**
 * Funde varias piezas en una sola geometría, cada una donde esté colocada. Sirve para un objeto de muchas piezas
 * con un material propio (el que se anima): fundido cuesta una llamada de dibujo en vez de una por pieza.
 * Las piezas deben traer posición, normal, uv e índice, como todas las figuras de `G`.
 * La geometría que devuelve es de quien la pide: se libera sola con la escena.
 */
export function fundidas(piezas) {
  const partes = piezas.map((pieza) => { pieza.updateMatrix(); return pieza.geometry.clone().applyMatrix4(pieza.matrix); });
  const vertices = partes.reduce((suma, parte) => suma + parte.attributes.position.count, 0);
  const posiciones = new Float32Array(vertices * 3), normales = new Float32Array(vertices * 3), uvs = new Float32Array(vertices * 2);
  const indices = [];
  let primero = 0;
  for (const parte of partes) {
    posiciones.set(parte.attributes.position.array, primero * 3);
    normales.set(parte.attributes.normal.array, primero * 3);
    uvs.set(parte.attributes.uv.array, primero * 2);
    for (const indice of parte.index.array) indices.push(primero + indice);
    primero += parte.attributes.position.count;
    parte.dispose();
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  geometria.setAttribute('normal', new THREE.BufferAttribute(normales, 3));
  geometria.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  return geometria;
}
/**
 * Árbol de figuras simples.
 * @param {string} tipo 'pino', 'bola', 'palmera' o 'dulce'
 * @param {string|THREE.Material} c1 color de la copa, o un material propio para ella (una copa con firma)
 * @param {string} c2 color del tronco
 * @param {number} s tamaño
 */
export function arbol(tipo = 'pino', c1 = '#5cc98a', c2 = '#8a5a3c', s = 1) {
  const g = new THREE.Group();
  const copa = typeof c1 === 'string' ? toon(c1) : c1;
  g.add(malla('cil', toon(c2), [0, 0.5 * s, 0], [0.18 * s, 1 * s, 0.18 * s]));
  if (tipo === 'pino') { for (let i = 0; i < 3; i++) g.add(malla('cono', copa, [0, (1.1 + i * 0.7) * s, 0], [(1.1 - i * 0.28) * s, 1.1 * s, (1.1 - i * 0.28) * s])); }
  else if (tipo === 'bola') { g.add(malla('esferaB', copa, [0, 1.6 * s, 0], 0.9 * s)); g.add(malla('esferaB', copa, [0.5 * s, 1.3 * s, 0.2 * s], 0.6 * s)); g.add(malla('esferaB', copa, [-0.45 * s, 1.35 * s, -0.1 * s], 0.55 * s)); }
  else if (tipo === 'palmera') { g.children[0].scale.set(0.14 * s, 2.4 * s, 0.14 * s); g.children[0].position.y = 1.2 * s; for (let i = 0; i < 6; i++) { const h = malla('esfera', copa, [0, 2.4 * s, 0], [1.2 * s, 0.12 * s, 0.35 * s]); h.rotation.y = (i / 6) * Math.PI * 2; h.rotation.z = -0.35; h.geometry = G.esfera; h.position.x = Math.cos(h.rotation.y) * 0.6 * s; h.position.z = -Math.sin(h.rotation.y) * 0.6 * s; g.add(h); } }
  else if (tipo === 'dulce') { g.children[0].material = toon('#fff'); g.add(malla('esfera', copa, [0, 1.5 * s, 0], [0.9 * s, 0.9 * s, 0.25 * s])); g.add(malla('toro', toon('#fff'), [0, 1.5 * s, 0.05 * s], [0.6 * s, 0.6 * s, 0.6 * s])); }
  return g;
}
/**
 * La copa de cada árbol de `arbol`, por unidad de tamaño: a qué altura abre y hasta dónde alcanza a la redonda.
 * Con eso se sabe por dónde cae su sombra (`motor/sombra.js`). Si cambia la figura de un árbol, cambia aquí.
 */
export const COPA_DE_ARBOL = Object.freeze({ bola: { alto: 1.6, alcance: 1.3 }, palmera: { alto: 2.4, alcance: 1.75 } });
export function roca(color = '#a99bb8', s = 1) { const r = malla('dodeca', toon(color), [0, 0.4 * s, 0], [s, 0.75 * s, s * 0.9]); r.rotation.set(Math.random(), Math.random() * 3, 0); return r; }
export function cristal(color = '#8fd3ff', s = 1, brilla = 0.6) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const c = malla('octa', toon(color, { emisivo: color, intensidad: brilla }), [(Math.random() - 0.5) * s, 0.6 * s, (Math.random() - 0.5) * s], [0.3 * s, (0.8 + Math.random() * 0.8) * s, 0.3 * s]); c.rotation.z = (Math.random() - 0.5) * 0.7; g.add(c); }
  return g;
}
export function nube(s = 1, color = '#ffffff') {
  const g = new THREE.Group(); const m = toon(color);
  [[0, 0, 0, 1.2], [1.1, -0.2, 0, 0.9], [-1.1, -0.25, 0.1, 0.85], [0.4, 0.5, -0.2, 0.8], [-0.5, 0.35, 0.2, 0.75]].forEach(([x, y, z, r]) => g.add(malla('esfera', m, [x * s, y * s, z * s], r * s, false)));
  return g;
}
export function hongo(c = '#ff6fa5', s = 1) {
  const g = new THREE.Group(); g.add(malla('cil', toon('#fff4e6'), [0, 0.35 * s, 0], [0.2 * s, 0.7 * s, 0.2 * s]));
  const t = malla('esfera', toon(c), [0, 0.75 * s, 0], [0.6 * s, 0.4 * s, 0.6 * s]); g.add(t);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; g.add(malla('esfera', toon('#fff'), [Math.cos(a) * 0.35 * s, 0.98 * s, Math.sin(a) * 0.35 * s], 0.09 * s, false)); }
  return g;
}
export function linterna(color = '#ffb347', s = 1) {
  const g = new THREE.Group(); g.add(malla('cil', toon('#5a3d2b'), [0, 0.8 * s, 0], [0.05 * s, 1.6 * s, 0.05 * s]));
  const l = malla('esfera', brillante(color, 2.4), [0, 1.7 * s, 0], [0.28 * s, 0.34 * s, 0.28 * s], false); g.add(l);
  return g;
}

// ---------------------------------------------------------------- Mitopunto (ficha brillante)
let _texMitopunto = null;
export function texMitopunto() {
  if (_texMitopunto) return _texMitopunto;
  _texMitopunto = comparte(texCanvas(128, 128, (g) => {
    const oro = g.createRadialGradient(54, 50, 6, 64, 64, 62);
    oro.addColorStop(0, '#fff7b0'); oro.addColorStop(0.5, '#ffd23f'); oro.addColorStop(1, '#e8a317');
    g.fillStyle = oro; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#fff3c4'; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke();
    g.fillStyle = '#c47a00'; g.font = '700 64px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 64, 68);
  }));
  return _texMitopunto;
}

let _piezasDeFicha = null;
/** Canto y caras de la ficha: dos geometrías y dos materiales para todas las fichas de todos los juegos. */
function piezasDeFicha() {
  if (_piezasDeFicha) return _piezasDeFicha;
  const canto = new THREE.CylinderGeometry(1, 1, 0.22, 28, 1, true);
  const caras = new THREE.CylinderGeometry(1, 1, 0.22, 28).toNonIndexed();
  // De un cilindro completo se conservan solo las dos tapas (los triángulos cuya normal mira arriba o abajo).
  const normales = caras.attributes.normal;
  const tapas = [];
  for (let i = 0; i < normales.count; i += 3) if (Math.abs(normales.getY(i)) > 0.9) tapas.push(i, i + 1, i + 2);
  caras.setIndex(tapas);
  const materialCaras = new THREE.MeshToonMaterial({ map: texMitopunto(), gradientMap: degradado(), emissive: new THREE.Color('#ffb000'), emissiveIntensity: 0.35 });
  _piezasDeFicha = { canto: comparte(canto), caras: comparte(caras), materialCaras: comparte(materialCaras), materialCanto: toon('#e8a317', { emisivo: '#ffb000', intensidad: 0.3 }) };
  return _piezasDeFicha;
}

/** Mitopunto: la ficha dorada que se junta en los juegos. */
export function ficha(radio = 0.5) {
  const { canto, caras, materialCaras, materialCanto } = piezasDeFicha();
  const moneda = new THREE.Group();
  moneda.add(malla(canto, materialCanto, [0, 0, 0], radio), malla(caras, materialCaras, [0, 0, 0], radio));
  moneda.rotation.x = Math.PI / 2;
  const grupo = new THREE.Group();
  grupo.add(moneda);
  return grupo;
}

let _geometriaDeEstrella = null;
function geometriaDeEstrella() {
  if (_geometriaDeEstrella) return _geometriaDeEstrella;
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const radio = i % 2 ? 0.42 : 1, angulo = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angulo) * radio, y = Math.sin(angulo) * radio;
    if (i) forma.lineTo(x, y); else forma.moveTo(x, y);
  }
  _geometriaDeEstrella = new THREE.ExtrudeGeometry(forma, { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
  _geometriaDeEstrella.center();
  return comparte(_geometriaDeEstrella);
}

/** Estrella con volumen que brilla un poco: el premio de casi todos los juegos. */
export function estrellaGema(color = '#ffd23f', tamano = 0.5) {
  return malla(geometriaDeEstrella(), toon(color, { emisivo: color, intensidad: 0.55 }), [0, 0, 0], tamano);
}

// ---------------------------------------------------------------- criaturas: la ilustración real de la mascota, con vida
const _cargador = new THREE.TextureLoader();
const ESPECIE_EN_LA_RUTA = /especies\/(?:pintados\/)?([a-z]+)[-.]/;

/** Carga una imagen como textura. Si es la ilustración de una especie, la textura recuerda cuál. */
export function texImagen(url) {
  return new Promise((resuelve) => {
    _cargador.load(url, (textura) => {
      textura.colorSpace = THREE.SRGBColorSpace;
      textura.anisotropy = 4;
      const especie = ESPECIE_EN_LA_RUTA.exec(url);
      if (especie) textura.userData.especie = especie[1];
      resuelve(textura);
    }, undefined, () => resuelve(null));
  });
}

/** Mitpet con vida (ver motor/titere.js). Los juegos lo siguen llamando Criatura. */
export { Titere as Criatura };

/**
 * La textura de la criatura del jugador: el retrato que manda el portal (ya con su pincel) o, si no llega,
 * la ilustración de su especie. Vive toda la sesión, así que «Otra vez» no la vuelve a cargar.
 */
export async function texCriatura(datos, especie) {
  const cual = especie || (datos && datos.pet && datos.pet.species) || 'pelusi';
  let textura = datos && datos.img ? await texImagen(datos.img) : null;
  if (textura) textura.userData = { especie: cual, retrato: true };
  else textura = await texImagen('../img/especies/' + cual + '.webp');
  return textura ? comparte(textura) : null;
}
export const NOMBRES = {"aeris": "Aeris", "aullo": "Aullo", "brinco": "Brinco", "brotin": "Brotín", "burbu": "Burbu", "celeste": "Celeste", "chispita": "Chispita", "croac": "Croac", "draco": "Draco", "flamas": "Flamas", "gordis": "Gordis", "ignis": "Ignis", "jabato": "Jabato", "keta": "Keta", "kipo": "Kipo", "krok": "Krok", "mono": "Mono", "nebulo": "Nebulo", "nutro": "Nutro", "peco": "Peco", "pelusa": "Pelusa", "pelusi": "Pelusi", "pintas": "Pintas", "pip": "Pip", "pipin": "Pipín", "plumas": "Plumas", "pompon": "Pompón", "rino": "Rino", "ruge": "Ruge", "ruko": "Ruko", "rulito": "Rulito", "siseo": "Siseo", "trompo": "Trompo", "zarpon": "Zarpón", "zen": "Zen", "zig": "Zig", "zumbis": "Zumbis"};
// Solo las especies que existen hoy (v25.0: 37). Las retiradas ya no están en la lista.
export const ESPECIES = Object.keys(NOMBRES);

// ---------------------------------------------------------------- utilidades
export const azar = (a, b) => a + Math.random() * (b - a);
export const elige = (l) => l[Math.floor(Math.random() * l.length)];
export const lerp = (a, b, t) => a + (b - a) * t;
export const limita = (v, a, b) => Math.max(a, Math.min(b, v));
export function suaviza(actual, meta, vel, dt) { return actual + (meta - actual) * (1 - Math.exp(-vel * dt)); }
export function etiqueta(texto, color = '#5a3d2b', fondo = 'rgba(255,255,255,.92)', alto = 0.6) {
  const t = texCanvas(512, 128, (g) => {
    let f = 64; g.font = '700 ' + f + 'px Fredoka, sans-serif';
    while (g.measureText(texto).width > 440 && f > 30) { f -= 2; g.font = '700 ' + f + 'px Fredoka, sans-serif'; }
    const w = Math.min(504, g.measureText(texto).width + 60);
    g.fillStyle = fondo; const x = (512 - w) / 2; g.beginPath(); g.roundRect(x, 14, w, 100, 50); g.fill();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 256, 68);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(alto * 4, alto, 1);
  return s;
}
