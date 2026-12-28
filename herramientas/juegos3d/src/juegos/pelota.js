// Ciudad de los Héroes · Gol de héroe
import { ambiente, suelo, malla, toon, brillante, texImagen, azar, elige, limita, texCanvas } from '../kit.js';
import { THREE } from '../nucleo.js';
import { comparte, retira } from '../motor/recursos.js';
import { banderines, cieloDeHeroes } from '../firmas/heroes.js';

export const meta = { titulo: 'Gol de héroe', ayuda: 'Toca dentro de la portería para patear. Al portero le cuesta llegar a las esquinas, y los aros dorados dan puntos extra.', tiempo: 60, factor: 10, tope: 30000, musica: 'heroes' };

const PORTERIA = { ancho: 7, alto: 2.8, z: -8 };
const PORTEROS = ['zarpon', 'gordis', 'trompo', 'krok', 'jabato'];
const CIELO = ['#4f9dff', '#cfe8ff', '#fff7e0'];
/** Dos cordones de banderines sobre la tribuna, que se juntan al centro. */
const TENDIDOS = [[[-15, 7.4, -15.2], [0, 6.2, -15.2]], [[0, 6.2, -15.2], [15, 7.4, -15.2]]];
const COLORES_DE_TRIBUNA = ['#ff6b6b', '#4dabf7', '#ffd23f', '#7ee08a'];
const DURACION_DEL_TIRO = 0.62;  // segundos de vuelo del balón
const ALCANCE_DEL_PORTERO = 1.05;          // metros a cada lado
const ALTURA_QUE_ALCANZA_EL_PORTERO = 2.3;  // un tiro más alto que esto se le escapa
// El portero: metros que se equivoca, a lo más, al adivinar el tiro (con cada gol, menos). Un nivel de Aventura puede ajustarlo.
const PORTERO = { error: 1.4 };
const PUNTOS = { gol: 30, porMetroDeEsquina: 6, aro: 50 };
// Talento Fuerza, por grado: [sin talento, activo, mejorado]: el tiro vuela en menos tiempo y el portero alcanza menos.
const TIRO_POTENTE = { duracion: [1, 0.8, 0.68], alcanceDelPortero: [1, 0.8, 0.62] };
const GEOMETRIA_DE_ARO = comparte(new THREE.TorusGeometry(0.45, 0.07, 8, 28));
const RADIO_DEL_BALON = 0.28;
// Lugares de la pantalla (−1 a 1): el balón espera abajo al centro, a la vista, y la mascota a su lado.
const BALON_EN = [0, -0.7];
const MASCOTA_EN = [-0.36, -0.62];

const _direccion = new THREE.Vector3();
const _tiroDelBot = new THREE.Vector3();

function texturaDePasto() {
  const pasto = texCanvas(256, 256, (g) => {
    for (let franja = 0; franja < 8; franja++) { g.fillStyle = franja % 2 ? '#7fd17f' : '#6cc56c'; g.fillRect(0, franja * 32, 256, 32); }
  });
  pasto.wrapS = pasto.wrapT = THREE.RepeatWrapping;
  pasto.repeat.set(10, 10);
  return pasto;
}

function creaBalon() {
  const balon = new THREE.Group();
  balon.add(malla('esfera', toon('#ffffff'), [0, 0, 0], RADIO_DEL_BALON));
  for (let i = 0; i < 6; i++) {
    const parche = malla('esfera', toon('#3a2a52'), [0, 0, 0], 0.09, false);
    parche.position.copy(_direccion.randomDirection().multiplyScalar(0.25));
    balon.add(parche);
  }
  return balon;
}

export async function iniciar(J) {
  const m = J.m, escena = J.escena;
  const { ancho, alto, z: fondo } = PORTERIA;
  ambiente(m, { cielo: CIELO, cieloVivo: cieloDeHeroes(CIELO), niebla: '#e6f2ff', cerca: 30, lejos: 100, solPos: [6, 20, 14] });
  banderines(J, TENDIDOS);
  suelo(m, '#ffffff', { map: texturaDePasto() });

  // Portería, red y tribuna
  const marco = toon('#ffffff');
  const travesano = malla('cil', marco, [0, alto, fondo], [0.12, ancho, 0.12]);
  travesano.rotation.z = Math.PI / 2;
  escena.add(malla('cil', marco, [-ancho / 2, alto / 2, fondo], [0.12, alto, 0.12]), malla('cil', marco, [ancho / 2, alto / 2, fondo], [0.12, alto, 0.12]), travesano);
  const red = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto, 14, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.5 }));
  red.position.set(0, alto / 2, fondo - 1);
  escena.add(red);
  for (let i = 0; i < 14; i++) escena.add(malla('caja', toon(elige(COLORES_DE_TRIBUNA)), [-13 + i * 2, 1.5, -16], [1.6, 3, 1.6]));
  m.camara.position.set(0, 2.4, 6.5);
  m.camara.lookAt(0, 1.3, fondo);

  // Jugadores y balón
  const portero = J.criatura(await texImagen('../img/especies/' + elige(PORTEROS) + '.webp'), 1.9);
  portero.g.position.set(0, 0, fondo + 0.4);
  const yo = J.criatura(J.texPet, 1.4);
  m.sueloEn(...MASCOTA_EN, yo.g.position);
  const balon = creaBalon();
  const saque = m.sueloEn(...BALON_EN, new THREE.Vector3()).setY(RADIO_DEL_BALON);
  balon.position.copy(saque);
  escena.add(balon);

  const aros = [];
  function ponAro() {
    const aro = malla(GEOMETRIA_DE_ARO, brillante('#ffd23f', 2.2), [J.sorteo.elige([-1, 1]) * J.sorteo.azar(2.2, 3.0), J.sorteo.azar(0.6, 2.2), fondo + 0.1], 1, false);
    escena.add(aro);
    aros.push(aro);
  }
  ponAro();

  let tirando = false, porteroX = 0, porteroMeta = 0, goles = 0;
  const fuerza = J.talento.de('fuerza'), { error: errorMaximo } = J.ajusta(PORTERO);
  const duracionDelTiro = DURACION_DEL_TIRO * TIRO_POTENTE.duracion[fuerza];
  const alcanceDelPortero = ALCANCE_DEL_PORTERO * TIRO_POTENTE.alcanceDelPortero[fuerza];
  const planoDeGol = new THREE.Plane(new THREE.Vector3(0, 0, 1), -fondo);
  const destino = new THREE.Vector3();

  function celebraGol() {
    goles++;
    let puntos = PUNTOS.gol + Math.round(Math.abs(destino.x) * PUNTOS.porMetroDeEsquina);
    for (let i = aros.length - 1; i >= 0; i--) {
      if (aros[i].position.distanceTo(destino) >= 0.7) continue;
      puntos += PUNTOS.aro;
      J.hud.aviso('¡Por el aro!', 'oro');
      J.cuenta('aro');
      retira(aros[i]);
      aros.splice(i, 1);
      J.luego(0.6, ponAro);
    }
    J.acierto();
    J.sumar(puntos, destino);
    J.son.fx('gana');
    J.hud.aviso('¡GOL!', 'oro');
    J.cine.sacude(0.3);
    J.cine.acerca(5, 0.5);
    J.part.emite(destino, { color: ['#ffd23f', '#ff6b6b', '#4dabf7', '#7ee08a'], n: 30, vel: 6, forma: 'estrella' });
    red.position.z = fondo - 1.4; // la red se hunde un instante
    J.luego(0.2, () => { red.position.z = fondo - 1; });
  }

  async function tira(nx, ny) {
    if (tirando || !J.jugando) return;
    if (!m.rayo(nx, ny).ray.intersectPlane(planoDeGol, destino)) return;
    destino.x = limita(destino.x, -ancho / 2 - 1, ancho / 2 + 1);
    destino.y = limita(destino.y, 0.3, alto + 1);
    tirando = true;
    J.son.fx('golpe');
    yo.apretar(1);
    // El portero adivina: va hacia el tiro con error, y cada gol lo vuelve más certero.
    const error = J.sorteo.azar(-errorMaximo, errorMaximo) * (1 - Math.min(0.6, goles * 0.04));
    porteroMeta = limita(destino.x + error, -ancho / 2 + 0.6, ancho / 2 - 0.6);
    const curva = azar(-0.8, 0.8);
    await J.anima(duracionDelTiro, (k) => {
      const arco = Math.sin(k * Math.PI);
      balon.position.set(saque.x + (destino.x - saque.x) * k + arco * curva, saque.y + (destino.y - saque.y) * k + arco * 0.8, saque.z + (destino.z - saque.z) * k);
      balon.rotation.x = -k * 14;
    });

    const dentro = Math.abs(destino.x) < ancho / 2 - 0.15 && destino.y < alto - 0.1;
    const atajada = Math.abs(porteroX - destino.x) < alcanceDelPortero && destino.y < ALTURA_QUE_ALCANZA_EL_PORTERO;
    if (dentro && !atajada) celebraGol();
    else {
      J.fallo();
      J.son.fx('mal');
      J.hud.aviso(dentro ? '¡Atajada!' : '¡Afuera!', 'mal');
      if (dentro) portero.apretar(1);
    }
    J.hud.extra('<i>⚽</i> ' + goles + ' goles');
    await J.espera(0.65);
    balon.position.copy(saque);
    porteroMeta = 0;
    tirando = false;
  }

  // El bot patea alto y a la esquina contraria al portero: ahí no hay atajada. En un nivel que cuenta los goles por el
  // aro, patea al aro, por su orilla de arriba.
  J.bot = () => {
    if (tirando) return null;
    const [aro] = J.nivel && J.nivel.cuenta === 'aro' ? aros : [];
    if (aro) _tiroDelBot.copy(aro.position).setY(aro.position.y + 0.5);
    else _tiroDelBot.set(porteroX > 0 ? -ancho / 2 + 0.6 : ancho / 2 - 0.6, (ALTURA_QUE_ALCANZA_EL_PORTERO + alto) / 2, fondo);
    return { p: _tiroDelBot };
  };
  J.ent.on((evento) => { if (evento.tipo === 'toque') tira(evento.nx, evento.ny); });
  J.ayuda('Toca la portería donde quieras patear');

  return {
    update(dt, t) {
      if (!tirando) porteroMeta = Math.sin(t * (1.2 + goles * 0.05)) * 1.6; // se pasea, cada vez más rápido
      porteroX += (porteroMeta - porteroX) * Math.min(1, dt * (tirando ? 4.2 : 3));
      portero.g.position.x = porteroX;
      portero.alturaY = tirando ? Math.max(0, Math.sin(t * 10)) * 0.3 : 0;
      for (let i = 0; i < aros.length; i++) aros[i].rotation.y = Math.sin(t * 2 + i) * 0.5;
    },
  };
}
