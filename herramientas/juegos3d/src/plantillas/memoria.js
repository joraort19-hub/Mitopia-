// Mitopía · molde de memorama: cartas en 3D que se voltean de dos en dos.
//
// Las cartas se reparten al azar, salvo en un nivel de Aventura: ahí `J.nivel.tablero` trae su tamaño y su reparto
// ({ columnas, filas, camara, reparto }), que es siempre el mismo.
//
// Cada juego trae además su regla propia (una criatura buscada, un viento que cambia cartas de lugar): el molde le
// avisa de lo que pasa y le deja pedir cosas por medio de `mesa` (ver `memoria`).
import { THREE } from '../nucleo.js';
import { ambiente, azar, elige, malla, suaviza, toon, texCanvas, COPA_DE_ARBOL } from '../kit.js';
import { daSombraEn } from '../motor/sombra.js';

// El tablero breve: 3 parejas para una partida de segundos, con la cámara más cerca (`camara` es fracción de la distancia).
const TABLERO = { completo: { columnas: 4, filas: 4, camara: 1 }, breve: { columnas: 3, filas: 2, camara: 0.7 } };
const CARTA = { ancho: 1.5, alto: 1.9, grueso: 0.08, separacion: 0.28 };
// Los árboles que rodean la mesa: cuántos, por dónde (a cada lado, y de fondo a frente), a qué altura va su pie y
// cuántos lugares se le buscan a cada uno antes de dejarlo sin plantar.
const ARBOLEDA = { arboles: 8, lado: [5.5, 9], fondo: [-6, 6], pie: -0.4, intentos: 12 };
const PAUSA_AL_COMPARAR = 0.52;
const PRONTITUD_AL_MUDARSE = 7;           // qué tan aprisa llega una carta a su lugar nuevo
const PUNTOS = { pareja: 100, porRacha: 20, porSegundoRestante: 8 };

// Lo que cambia el talento Memoria, por grado: [sin talento, activo, mejorado] (ver talentos.js).
const VISTAZO_INICIAL = [1.4, 2.4, 3.2];  // segundos con todas las cartas a la vista al empezar
const PISTAS = [0, 3, 6];                 // veces que la pareja de la carta abierta se delata con un brinco
const DUDA_ANTES_DE_LA_PISTA = 2.2;       // segundos con una sola carta abierta antes de que llegue la pista

const _punto = new THREE.Vector3();

/**
 * Las cartas en el orden en que van sobre la mesa, de izquierda a derecha y de arriba abajo.
 * @param {object[]} parejas una textura por pareja
 * @param {number[]|undefined} reparto de un nivel: qué pareja va en cada lugar; sin él, se baraja
 */
function reparte(parejas, reparto) {
  if (!reparto) return [...parejas, ...parejas].map((textura) => ({ textura, pareja: parejas.indexOf(textura) })).sort(() => Math.random() - 0.5);
  const veces = parejas.map((_, pareja) => reparto.filter((otra) => otra === pareja).length);
  if (reparto.length !== parejas.length * 2 || veces.some((cuantas) => cuantas !== 2)) throw new Error('El reparto del tablero no trae cada pareja dos veces');
  return reparto.map((pareja) => ({ textura: parejas[pareja], pareja }));
}

/**
 * La figura de una carta: una caja con tres tramos de dibujo en vez de los seis de `BoxGeometry` (uno por lado).
 * Tramo 0 = los cuatro cantos, 1 = el lado +y (el dorso), 2 = el lado −y (la imagen). Así cada carta cuesta
 * tres llamadas de dibujo y no seis.
 */
function figuraDeCarta() {
  const figura = new THREE.BoxGeometry(CARTA.ancho, CARTA.grueso, CARTA.alto);
  const porLado = 6, indices = Array.from(figura.index.array);
  const lado = (n) => indices.slice(n * porLado, (n + 1) * porLado);   // orden de BoxGeometry: +x −x +y −y +z −z
  figura.setIndex([...lado(0), ...lado(1), ...lado(4), ...lado(5), ...lado(2), ...lado(3)]);
  figura.clearGroups();
  figura.addGroup(0, porLado * 4, 0);
  figura.addGroup(porLado * 4, porLado, 1);
  figura.addGroup(porLado * 5, porLado, 2);
  return figura;
}

/** Marco común de las caras: fondo, borde y un dibujo al centro. */
function cara(fondo, borde, pintaCentro) {
  return texCanvas(256, 320, (g) => {
    g.fillStyle = fondo;
    g.fillRect(0, 0, 256, 320);
    g.strokeStyle = borde;
    g.lineWidth = 14;
    g.strokeRect(10, 10, 236, 300);
    pintaCentro(g);
  });
}

/** Cara de carta con una imagen (la ilustración de una criatura). */
export function caraImagen(imagen, fondo = '#fff6fb', borde = '#ff8fc5') {
  return cara(fondo, borde, (g) => {
    if (!imagen) return;
    const escala = Math.min(200 / imagen.width, 240 / imagen.height);
    const ancho = imagen.width * escala, alto = imagen.height * escala;
    g.drawImage(imagen, (256 - ancho) / 2, (320 - alto) / 2, ancho, alto);
  });
}

/** Cara de carta con un dibujo hecho por código; `pinta(g)` dibuja alrededor del origen. */
export function caraDibujo(pinta, fondo = '#fffaf0', borde = '#ffb347') {
  return cara(fondo, borde, (g) => { g.save(); g.translate(128, 160); pinta(g); g.restore(); });
}

function texturaDelDorso() {
  return cara('#b197fc', '#ffffff', (g) => {
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { g.beginPath(); g.arc(i * 32 + (j % 2) * 16, j * 32, 7, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff';
    g.font = '700 120px Fredoka, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('M', 128, 168);
  });
}

/** Lo que ocupan en el suelo las cartas del tablero completo: ahí no debe caer la sombra de ningún adorno. */
function zonaDeCartas() {
  const { columnas, filas } = TABLERO.completo;
  return {
    medioAncho: (columnas * (CARTA.ancho + CARTA.separacion) - CARTA.separacion) / 2,
    medioFondo: (filas * (CARTA.alto + CARTA.separacion) - CARTA.separacion) / 2,
  };
}

/**
 * Planta los árboles que rodean la mesa, cada uno donde su sombra no cae sobre las cartas: una carta en sombra se
 * lee peor. Del lado del sol eso los deja más lejos de la mesa; si a uno no se le halla lugar, no se planta.
 * Se llama desde `extraEscena`, con el sol del ambiente ya puesto.
 * @param {'bola'|'palmera'} tipo el árbol de `arbol` que se planta: de él salen las medidas de su copa
 * @param {[number, number]} tamanos del más chico al más grande
 * @param {(tamano: number) => THREE.Object3D} crea hace un árbol de ese tamaño
 */
export function arboleda(J, tipo, tamanos, crea) {
  const cartas = zonaDeCartas(), copa = COPA_DE_ARBOL[tipo], sol = J.m.sol && J.m.sol.position;
  for (let i = 0; i < ARBOLEDA.arboles; i++) {
    const tamano = azar(...tamanos), lado = elige([-1, 1]);
    for (let intento = 0; intento < ARBOLEDA.intentos; intento++) {
      const x = lado * azar(...ARBOLEDA.lado), z = azar(...ARBOLEDA.fondo);
      if (daSombraEn(cartas, sol, { x, z, alto: copa.alto * tamano, alcance: copa.alcance * tamano })) continue;
      const arbol = crea(tamano);
      arbol.position.set(x, ARBOLEDA.pie, z);
      J.escena.add(arbol);
      break;
    }
  }
}

/**
 * @param {object} J la partida
 * @param {object} cfg caras (una textura por pareja), mesa (color), chispas (colores), ambiente, extraEscena(J),
 *   update(J, dt, t, mesa): efectos propios del juego en cada cuadro
 *   La regla propia del juego:
 *     alEmpezar(J, mesa): al empezar la partida, con las cartas todavía a la vista
 *     alHacerPareja(J, pareja, mesa, punto): al encontrar una pareja (su número es el lugar de su cara en `caras`)
 *   mesa: lo que el juego puede pedirle a la mesa:
 *     { pendientes(): las parejas que faltan, intercambia(): dos cartas boca abajo cambian de lugar }
 */
export function memoria(J, cfg) {
  const m = J.m, escena = J.escena;
  ambiente(m, cfg.ambiente || {});
  if (cfg.extraEscena) cfg.extraEscena(J);
  const deNivel = J.nivel && J.nivel.tablero;
  const { columnas, filas, camara } = deNivel || (J.breve ? TABLERO.breve : TABLERO.completo);
  m.camara.position.set(0, 9.5 * camara, 5.2 * camara);
  m.camara.lookAt(0, 0, 0.3);
  const pasoX = CARTA.ancho + CARTA.separacion, pasoZ = CARTA.alto + CARTA.separacion;
  escena.add(malla('caja', toon(cfg.mesa || '#ffe3f1'), [0, -0.25, 0], [columnas * pasoX + 1.2, 0.4, filas * pasoZ + 1.2]));

  // Las cartas: cada pareja comparte la textura de su cara; todas comparten figura, canto y dorso.
  const parejas = cfg.caras.slice(0, (columnas * filas) / 2);
  const mazo = reparte(parejas, deNivel ? deNivel.reparto : undefined);
  const figura = figuraDeCarta();
  const canto = toon('#ffffff'), dorso = new THREE.MeshToonMaterial({ map: texturaDelDorso() });
  const imagenes = parejas.map((textura) => new THREE.MeshToonMaterial({ map: textura }));
  const cartas = mazo.map((naipe, i) => {
    // El dorso es lo que se ve al inicio; la imagen queda boca abajo hasta que la carta se voltea.
    const o = new THREE.Mesh(figura, [canto, dorso, imagenes[naipe.pareja]]);
    o.position.set((i % columnas - (columnas - 1) / 2) * pasoX, 0.05, (Math.floor(i / columnas) - (filas - 1) / 2) * pasoZ);
    o.receiveShadow = true;
    escena.add(o);
    return { o, pareja: naipe.pareja, lugar: { x: o.position.x, z: o.position.z }, abierta: false, hecha: false, giro: 0, meta: 0, salto: 0 };
  });
  const mallas = cartas.map((carta) => carta.o);

  let elegidas = [], bloqueado = false, hechas = 0;
  const memoria = J.talento.de('memoria');
  let pistas = PISTAS[memoria], dudando = 0;

  /**
   * Dos cartas boca abajo cambian de lugar con un brinco, a la vista de todos. No lo hace mientras hay una carta
   * abierta o se están comparando dos. Devuelve de dónde salió cada una, o null si no se pudo.
   */
  function intercambia() {
    if (bloqueado || elegidas.length) return null;
    const cerradas = cartas.filter((carta) => !carta.hecha && !carta.abierta);
    if (cerradas.length < 2) return null;
    const a = cerradas.splice(Math.floor(Math.random() * cerradas.length), 1)[0], b = elige(cerradas);
    [a.lugar, b.lugar] = [b.lugar, a.lugar];
    a.salto = b.salto = 1;
    return [a.o.position, b.o.position];
  }

  /** Lo que el juego puede pedirle a la mesa para su regla propia. */
  const mesa = {
    pendientes: () => parejas.map((_, pareja) => pareja).filter((pareja) => !cartas.some((carta) => carta.hecha && carta.pareja === pareja)),
    intercambia,
  };

  /** La pareja de la carta abierta da un brinco, para quien no recuerda dónde estaba. */
  function daLaPista() {
    const pareja = cartas.find((carta) => carta !== elegidas[0] && carta.pareja === elegidas[0].pareja);
    pistas--;
    pareja.salto = 1;
    J.son.fx('tic');
    J.part.emite(_punto.copy(pareja.o.position).setY(0.6), { color: [J.talento.ficha.color, '#ffffff'], n: 8, vel: 2.5, forma: 'estrella' });
  }

  function celebraPareja(a, b) {
    a.hecha = b.hecha = true;
    hechas++;
    const completo = hechas === parejas.length;
    // Los puntos van antes del acierto: si con él se logra la meta de la partida, termina ahí y ya no sumaría.
    J.sumar(PUNTOS.pareja + (J.racha + 1) * PUNTOS.porRacha, _punto.copy(a.o.position).add(b.o.position).multiplyScalar(0.5));
    if (cfg.alHacerPareja) cfg.alHacerPareja(J, a.pareja, mesa, _punto.copy(a.o.position).setY(1.2));
    if (completo) J.sumar(Math.max(0, Math.round((J.restante || 0) * PUNTOS.porSegundoRestante))); // premio por rapidez
    J.son.fx('brillo');
    for (const carta of [a, b]) J.part.emite(_punto.copy(carta.o.position).setY(0.6), { color: cfg.chispas || ['#ffd23f', '#ff8fc5', '#ffffff'], n: 16, vel: 4, forma: 'estrella' });
    J.acierto();
    if (!completo || !J.jugando) return;
    J.hud.aviso('¡Tablero completo!', 'oro');
    J.luego(0.5, () => J.fin('meta'));
  }

  async function voltea(carta) {
    dudando = 0;
    carta.abierta = true;
    carta.meta = Math.PI;
    carta.salto = 1;
    J.son.fx('pop');
    elegidas.push(carta);
    if (elegidas.length < 2) return;
    bloqueado = true;
    await J.espera(PAUSA_AL_COMPARAR);
    const [a, b] = elegidas;
    elegidas = [];
    if (a.pareja === b.pareja) celebraPareja(a, b);
    else {
      J.fallo();
      J.son.fx('mal');
      a.abierta = b.abierta = false;
      a.meta = b.meta = 0;
    }
    bloqueado = false;
  }

  J.ent.on((evento) => {
    if (evento.tipo !== 'toque' || !J.jugando || bloqueado) return;
    const tocada = m.rayo(evento.nx, evento.ny).intersectObjects(mallas, false)[0];
    const carta = tocada && cartas[mallas.indexOf(tocada.object)];
    if (carta && !carta.abierta && !carta.hecha) voltea(carta);
  });
  J.bot = () => {
    if (bloqueado) return null;
    const cerradas = cartas.filter((carta) => !carta.hecha && !carta.abierta);
    const carta = elegidas.length ? cerradas.find((candidata) => candidata.pareja === elegidas[0].pareja) : cerradas[0];
    return carta && { p: carta.o.position.clone() };
  };
  J.ayuda('Toca dos cartas: si son iguales, se quedan abiertas');

  return {
    empieza() { // vistazo inicial: todas boca arriba un momento
      for (const carta of cartas) carta.meta = Math.PI;
      bloqueado = true;
      if (cfg.alEmpezar) cfg.alEmpezar(J, mesa);
      J.luego(VISTAZO_INICIAL[memoria], () => { for (const carta of cartas) carta.meta = 0; bloqueado = false; });
    },
    update(dt, t) {
      if (pistas > 0 && J.jugando && elegidas.length === 1 && !bloqueado) {
        dudando += dt;
        if (dudando > DUDA_ANTES_DE_LA_PISTA) { daLaPista(); dudando = -Infinity; } // una pista por carta abierta
      }
      for (const carta of cartas) {
        carta.giro += (carta.meta - carta.giro) * Math.min(1, dt * 12);
        carta.salto = Math.max(0, carta.salto - dt * 3);
        carta.o.rotation.z = carta.giro;
        carta.o.position.x = suaviza(carta.o.position.x, carta.lugar.x, PRONTITUD_AL_MUDARSE, dt);
        carta.o.position.z = suaviza(carta.o.position.z, carta.lugar.z, PRONTITUD_AL_MUDARSE, dt);
        carta.o.castShadow = carta.salto > 0;       // pegada a la mesa no hace sombra que se vea: solo mientras salta
        carta.o.position.y = 0.05 + Math.sin(carta.salto * Math.PI) * 0.6 + (carta.hecha ? Math.sin(t * 3 + carta.o.position.x) * 0.04 : 0);
      }
      m.camara.position.x = Math.sin(t * 0.3) * 0.4; // la cámara se mece apenas
      m.camara.lookAt(0, 0, 0.3);
      if (cfg.update) cfg.update(J, dt, t, mesa);
    },
  };
}
