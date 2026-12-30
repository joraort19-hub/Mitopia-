// Aldea Aurora · Trineo veloz: una bajada de noche, bajo la aurora, armada como teatro de papel.
//
// El escenario son recortes de ilustración (img/teatro/trineo; ver motor/teatro.js). El trineo sigue en 3D.
import { alturaDelVuelo, corredor } from '../plantillas/corredor.js';
import { malla, toon, azar, elige, texCanvas } from '../kit.js';
import { THREE } from '../nucleo.js';
import { abreTeatro } from '../motor/teatro.js';
import { cieloConAuroraViva, huella, nevada, nieveQueBrilla } from '../firmas/aurora.js';

export const meta = { titulo: 'Trineo veloz', ayuda: 'Baja la colina nevada: esquiva pinos y muñecos, salta los troncos y junta estrellas. Las rampas te lanzan por los aires: allá arriba nada te estorba.', tiempo: 70, vidas: 3, factor: 14, tope: 30000, musica: 'aurora' };

const PIEZAS = ['cielo', 'sierra', 'bosque', 'nieve', 'pino-a', 'pino-b', 'pino-c', 'farol', 'tronco', 'muneco-de-nieve', 'roca-nevada', 'estrella'];
const PINOS = ['pino-a', 'pino-b', 'pino-c'];
/** La noche de la portada: la luz de la luna enfría un poco cada pieza. */
const LUZ_DE_LUNA = '#e4ecff';
// La bóveda sigue al telón del cielo donde este se desvanece, así que arriba lleva el azul con que acaba la pintura.
const NOCHE = {
  cielo: ['#1f3554', '#223757', '#8fa9bd'], niebla: '#8fa9bd', cerca: 34, lejos: 112,
  luzCielo: '#e3ebff', luzSuelo: '#a9b8e2', sol: '#eef3ff', solFuerza: 2.1, hemi: 1.75,
};
/** Telones: distancia, alto y altura a la que empiezan (bajo el suelo, para que no se les vea la base). */
const TELON_DEL_CIELO = { radio: 172, alto: 86, base: -6 };
const TELON_DE_LA_SIERRA = { radio: 150, alto: 30, base: -9.5 };
const TELON_DEL_BOSQUE = { radio: 128, alto: 17, base: -5.5 };
const GIRO_HACIA_LA_PISTA = 0.5;      // radianes que el decorado de los lados se vuelve hacia quien baja
const BOSQUE_DE_ATRAS = 0.65;         // de cada 10 pinos del borde, cuántos llevan otro más lejos
const HALO_DE_ESTRELLA = '#ffcf5c';
const ALTURA_QUE_DEJA_HUELLA = 0.05;  // por encima de esto el trineo va en el aire
const FAROL = { alto: 3.5, cada: 13, alturaDeLaLlama: 0.83, luz: '#ffb261' };
/**
 * La regla propia del trineo: rampas de nieve. Lanzan al trineo por los aires, donde nada le estorba, y dejan una
 * hilera de estrellas a lo largo del vuelo. `sube` es la inclinación de la losa, en radianes.
 */
const RAMPA = { cada: 170, impulso: 13.5, bono: 20, ancho: 1.9, largo: 2.8, grueso: 0.16, sube: 0.3, nieve: '#eef4fc', riel: '#ff6b6b' };
const NIEVE_DE_LA_RAMPA = { color: ['#ffffff', '#bfe6ff'], n: 18, vel: 5, sube: 2, vida: 0.6, tam: 0.3 };

/** El trineo: dos patines curvos, travesaños y asiento. Va pegado a la criatura. */
export function trineo() {
  const g = new THREE.Group(), madera = toon('#c98a4b'), patin = toon('#8a5a34');
  for (const lado of [-1, 1]) {
    g.add(malla('caja', patin, [lado * 0.42, 0.06, 0.05], [0.09, 0.09, 1.7]));
    const punta = malla('caja', patin, [lado * 0.42, 0.2, -0.86], [0.09, 0.09, 0.42]);
    punta.rotation.x = 0.85;
    g.add(punta);
  }
  for (const z of [-0.45, 0.1, 0.6]) g.add(malla('caja', madera, [0, 0.2, z], [0.98, 0.07, 0.3]));
  g.add(malla('caja', toon('#f3e3c4'), [0, 0.26, 0.1], [0.7, 0.06, 0.9]));   // la manta
  return g;
}

/** Una rampa: una losa de nieve que sube hacia donde va el trineo, sobre su bloque, con dos rieles de color para verla de lejos. */
function rampa() {
  const g = new THREE.Group(), nieve = toon(RAMPA.nieve), riel = toon(RAMPA.riel);
  const alCentro = (Math.sin(RAMPA.sube) * RAMPA.largo) / 2;   // lo que sube el centro para que la orilla baja toque la pista
  const inclinada = (pieza) => { pieza.rotation.x = RAMPA.sube; return pieza; };
  g.add(inclinada(malla('caja', nieve, [0, alCentro, 0], [RAMPA.ancho, RAMPA.grueso, RAMPA.largo])));
  for (const lado of [-1, 1]) g.add(inclinada(malla('caja', riel, [(lado * RAMPA.ancho) / 2, alCentro + 0.05, 0], [0.12, 0.22, RAMPA.largo])));
  g.add(malla('caja', nieve, [0, alCentro, -RAMPA.largo / 2 + 0.3], [RAMPA.ancho, alCentro * 2, 0.6]));   // el bloque que la sostiene
  return g;
}

/** La pista apisonada: nieve más lisa, con las huellas de otros trineos y bordes en sombra. Se repite a lo largo. */
function texturaDeLaPista() {
  const textura = texCanvas(256, 256, (g, ancho, alto) => {
    const aLoAncho = g.createLinearGradient(0, 0, ancho, 0);
    for (const [donde, color] of [[0, '#d3e0f2'], [0.08, '#eef4fc'], [0.5, '#ffffff'], [0.92, '#eef4fc'], [1, '#d3e0f2']]) aLoAncho.addColorStop(donde, color);
    g.fillStyle = aLoAncho;
    g.fillRect(0, 0, ancho, alto);
    g.strokeStyle = 'rgba(170,194,228,.42)';
    g.lineCap = 'round';
    let semilla = 11;
    const azarFijo = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 18; i++) {   // rayas cortas a lo largo: son las que dan la sensación de velocidad
      const x = 24 + azarFijo() * (ancho - 48), y = azarFijo() * alto, largo = 18 + azarFijo() * 44;
      g.lineWidth = 1 + azarFijo() * 2;
      for (const vuelta of [0, alto]) { g.beginPath(); g.moveTo(x, y - vuelta); g.lineTo(x, y - vuelta + largo); g.stroke(); }
    }
  });
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

/** Pinos del borde de la pista; detrás de algunos, otro más grande y más lejos, para que el bosque tenga fondo. */
function bosque(teatro, lado) {
  const pino = (alto) => {
    const recorte = teatro.recorte(elige(PINOS), alto, { espejo: Math.random() < 0.5 });
    recorte.rotation.y = -lado * GIRO_HACIA_LA_PISTA;
    return recorte;
  };
  const grupo = new THREE.Group();
  grupo.add(pino(azar(4, 6.2)));
  if (Math.random() < BOSQUE_DE_ATRAS) {
    const lejano = pino(azar(6.5, 9.5));
    lejano.position.set(lado * azar(9, 24), 0, azar(-2.4, 2.4));
    grupo.add(lejano);
  }
  return grupo;
}

/** Farol encendido: su halo y la luz tibia que deja sobre la nieve. */
function farol(teatro, lado) {
  const poste = teatro.recorte('farol', FAROL.alto, { espejo: lado < 0 });
  const halo = teatro.halo(2.2, FAROL.luz, 0.42);
  halo.position.y = FAROL.alto * FAROL.alturaDeLaLlama;
  poste.add(halo, teatro.luzEnElSuelo(5.5, 3.4, FAROL.luz));
  return poste;
}

function estrella(teatro) {
  const premio = teatro.recorte('estrella', 0.78, { sombra: false, centrado: true });
  premio.add(teatro.halo(1.5, HALO_DE_ESTRELLA, 0.5));
  return premio;
}

const _rocio = new THREE.Vector3();
const NIEVE_AL_PASO = { color: '#ffffff', n: 1, vel: 2, dir: new THREE.Vector3(0, 0.6, 1), gravedad: 3, vida: 0.5, tam: 0.3, normal: true, brillo: 1 };

/** La colina, como la pide el molde de carrera. La comparte el duelo con el guardián de Aldea Aurora. */
export async function paisaje(J) {
  const teatro = await abreTeatro('trineo', PIEZAS, LUZ_DE_LUNA);
  const nieva = nevada(J), surcos = huella(J);
  let nieve;
  return {
    trote: false, montura: trineo,
    ambiente: NOCHE,
    texSuelo: teatro.mosaico('nieve'), repiteSuelo: 9, texPista: texturaDeLaPista(),
    materialDelSuelo: (dibujo) => (nieve = nieveQueBrilla({ dibujo })).material,
    obstaculos: [
      { crear: () => teatro.recorte('pino-a', 3.2), salta: false },
      { crear: () => teatro.recorte('muneco-de-nieve', 2.1), salta: false },
      { crear: () => teatro.recorte('tronco', 1.0), alto: 0.7 },
      { crear: () => teatro.recorte('roca-nevada', 0.95), alto: 0.8 },
    ],
    premio: () => estrella(teatro),
    animaPremio: (o, t) => { o.rotation.z = Math.sin(t * 4 + o.position.z * 0.5) * 0.28; },
    decorar: (_, lado) => bosque(teatro, lado), decoradoOrientado: true,
    borde: { crear: (_, lado) => farol(teatro, lado), cada: FAROL.cada },
    especial: {
      crear: rampa, cada: RAMPA.cada, seQueda: true,
      vuelo: (distancia, rapidez) => alturaDelVuelo(RAMPA.impulso, distancia / rapidez),
      alTocar: (_, ruta, punto) => {
        ruta.lanza(RAMPA.impulso);
        J.sumar(RAMPA.bono, punto);
        J.hud.aviso('¡Rampa!', 'oro');
        J.part.emite(punto, NIEVE_DE_LA_RAMPA);
        J.anotaRegla('rampa');
      },
    },
    extraEscena: () => {
      J.escena.add(
        teatro.telon('cielo', { ...TELON_DEL_CIELO, material: cieloConAuroraViva(teatro.textura('cielo'), teatro.luz) }),
        teatro.telon('sierra', TELON_DE_LA_SIERRA),
        teatro.telon('bosque', TELON_DEL_BOSQUE),
      );
    },
    colorBrillo: ['#ffffff', '#bfe6ff', '#ffd23f'],
    update: (_, dt, t, s) => {
      const avance = s.vel * dt;
      nieva(dt, s.vel);
      nieve.avanza(avance);
      surcos.corre(avance);
      surcos.pisa(s.x, 0, s.y < ALTURA_QUE_DEJA_HUELLA);
      if (J.jugando && s.y < ALTURA_QUE_DEJA_HUELLA && Math.random() < dt * (20 + s.vel)) J.part.emite(_rocio.set(s.x + (Math.random() - 0.5) * 0.9, 0.12, 0.5), NIEVE_AL_PASO);
    },
  };
}

export async function iniciar(J) {
  return corredor(J, await paisaje(J));
}
