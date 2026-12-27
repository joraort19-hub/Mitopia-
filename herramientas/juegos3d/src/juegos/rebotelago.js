// Ciudad Coralina · Conchas saltarinas
import { ambiente, malla, toon, arbol, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { comparte, retira } from '../motor/recursos.js';
import { laguna } from '../firmas/coralina.js';
import { SOBRE_LA_AYUDA } from '../motor/hud.js';

export const meta = { titulo: 'Conchas saltarinas', ayuda: 'Lanza conchas planas sobre la laguna. Detén la barra de fuerza en la zona dorada para que reboten muchas veces.', tiempo: 60, factor: 11, tope: 30000, musica: 'coralina' };

const ZONA_DORADA = { desde: 0.62, hasta: 0.78, centro: 0.70, exacto: 0.03 };
// Talento Aletas, por grado: [sin talento, activo, mejorado].
const FRENO_EN_LA_ZONA = [1, 0.6, 0.45];  // fracción de su rapidez con que la aguja cruza la zona dorada
const REBOTES_EXTRA = [0, 0, 1];
const ALTURA_DE_LA_ARENA = 0.1;
// La aguja: barras por segundo al empezar y cuánto más aprisa va en cada tiro. Un nivel de Aventura puede ajustarlo.
const AGUJA = { rapidez: 0.9, porTiro: 0.04 };
const MASCOTA_EN = [-0.36, -0.63];  // lugar de la pantalla (−1 a 1): en la orilla, justo arriba de la barra de fuerza
const MANO = new THREE.Vector3(0.4, 1.1, -0.4); // de dónde sale la concha, contado desde los pies de la mascota
const ADELANTO_DEL_BOT = 0.02; // cuánto avanza la aguja mientras llega el toque del bot de las pruebas
const COLORES_DE_CONCHA = ['#ff8fc5', '#ffd23f', '#b197fc', '#ffffff'];
const GEOMETRIA_DE_ONDA = comparte(new THREE.RingGeometry(0.3, 0.42, 32));
const ESTILO_DE_BARRA = 'position:absolute;left:50%;bottom:' + SOBRE_LA_AYUDA + ';transform:translateX(-50%);width:56%;height:4.5vmin;border-radius:99px;background:linear-gradient(90deg,#9ee39b 0 62%,#ffd23f 62% 78%,#ff8fc5 78% 100%);border:.6vmin solid #fff;box-shadow:0 .6vmin 0 rgba(74,53,82,.25)';
const ESTILO_DE_AGUJA = 'position:absolute;top:-1.2vmin;width:1.4vmin;height:6.5vmin;background:#5a4566;border-radius:99px;border:.4vmin solid #fff;left:0';

const Z_DE_LA_ORILLA = 2; // donde la arena de la playa toca el agua

const _punto = new THREE.Vector3();

/** Cuántos rebotes da una concha lanzada con esa fuerza (0 a 1): la zona dorada es la que más rinde. */
function rebotesCon(fuerza) {
  const lejosDelCentro = Math.abs(fuerza - ZONA_DORADA.centro);
  if (lejosDelCentro < ZONA_DORADA.exacto) return 9;
  if (fuerza >= ZONA_DORADA.desde && fuerza <= ZONA_DORADA.hasta) return 6 + Math.round((0.08 - lejosDelCentro) * 25);
  return Math.max(1, Math.round(fuerza * 6));
}

export function iniciar(J) {
  const m = J.m, escena = J.escena;
  ambiente(m, { cielo: ['#57b8ff', '#bdeaff', '#fff4e0'], niebla: '#cdeeff', cerca: 30, lejos: 120 });
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), laguna(Z_DE_LA_ORILLA));
  agua.rotation.x = -Math.PI / 2;
  agua.receiveShadow = true;
  const playa = malla('caja', toon('#f3dca0'), [0, -0.3, Z_DE_LA_ORILLA + 4], [40, 0.8, 8], false);
  playa.receiveShadow = true;
  escena.add(agua, playa);
  for (let i = 0; i < 10; i++) {
    const palmera = arbol('palmera', '#3fae7a', '#a8703a', azar(1.2, 1.8));
    palmera.position.set(elige([-1, 1]) * azar(5, 16), 0.1, azar(3, 8));
    escena.add(palmera);
  }
  for (let i = 0; i < 6; i++) escena.add(malla('esfera', toon('#7fd17f'), [azar(-30, 30), -1, azar(-70, -40)], [azar(4, 8), 2.5, azar(3, 6)], false));
  m.camara.position.set(0, 3.2, 9);
  m.camara.lookAt(0, 0.5, -8);
  const yo = J.criatura(J.texPet, 1.6);
  m.sueloEn(...MASCOTA_EN, yo.g.position).y = ALTURA_DE_LA_ARENA;

  // Barra de fuerza: la aguja va y viene; el HUD la retira al terminar la partida.
  const barra = document.createElement('div'), aguja = document.createElement('i');
  barra.style.cssText = ESTILO_DE_BARRA;
  aguja.style.cssText = ESTILO_DE_AGUJA;
  barra.appendChild(aguja);
  J.hud.raiz.appendChild(barra);

  let fuerza = 0, sentido = 1, lanzando = false, tiros = 0;
  const aletas = J.talento.de('aletas'), reglas = J.ajusta(AGUJA);
  const ondas = []; // { o, edad }
  function ponOnda(x, z) {
    const o = new THREE.Mesh(GEOMETRIA_DE_ONDA, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide }));
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, 0.03, z);
    escena.add(o);
    ondas.push({ o, edad: 0 });
  }

  async function lanza() {
    if (lanzando || !J.jugando) return;
    lanzando = true;
    tiros++;
    const conFuerza = fuerza, rebotes = rebotesCon(conFuerza) + REBOTES_EXTRA[aletas];
    const exacto = Math.abs(conFuerza - ZONA_DORADA.centro) < ZONA_DORADA.exacto;
    J.son.fx('salto');
    yo.apretar(1);
    const sale = _punto.copy(yo.g.position).add(MANO);
    const concha = malla('cil', toon(elige(COLORES_DE_CONCHA)), sale.toArray(), [0.32, 0.08, 0.26]);
    escena.add(concha);

    let x = sale.x, z = sale.z, y = sale.y, paso = 2.6 + conFuerza * 2.2, alto = 1.2;
    for (let rebote = 0; rebote <= rebotes; rebote++) {
      const x0 = x, z0 = z, y0 = y, x1 = x + azar(-0.5, 0.5), z1 = z - paso, altoDelArco = alto;
      await J.anima(0.26 + paso * 0.04, (k) => {
        concha.position.set(x0 + (x1 - x0) * k, y0 * (1 - k) + Math.sin(k * Math.PI) * altoDelArco, z0 + (z1 - z0) * k);
        concha.rotation.y = k * 5;
      });
      x = x1; z = z1; y = 0.05;
      if (rebote < rebotes) {
        ponOnda(x, z);
        J.son.nota(660 + rebote * 60, 0, 0.12, 'sine', 0.1);
        J.part.emite(_punto.set(x, 0.1, z), { color: '#ffffff', n: 6, vel: 2, sube: 1, normal: true, brillo: 1 });
        J.sumar(15 + rebote * 3, _punto.set(x, 0.6, z));
        J.paso();
      }
      paso *= 0.86;
      alto *= 0.7;
    }
    J.part.emite(concha.position, { color: '#bfefff', n: 14, vel: 3, sube: 1, normal: true, brillo: 1 });
    retira(concha);
    J.hud.aviso(rebotes + (rebotes === 1 ? ' rebote' : ' rebotes') + (exacto ? ' · ¡perfecto!' : ''), exacto ? 'oro' : '');
    if (exacto) { J.acierto(); J.sumar(60); J.son.fx('gana'); J.cine.acerca(4, 0.5); } else J.fallo();
    await J.espera(0.5);
    lanzando = false;
  }

  J.ent.on((evento) => { if (evento.tipo === 'toque' || (evento.tipo === 'tecla' && evento.k === 'accion')) lanza(); });
  J.ayuda('Toca para lanzar cuando la aguja esté en lo dorado');

  // Para las pruebas: lanzar cuando la aguja va a quedar dentro de la zona dorada.
  J.bot = () => {
    const alLlegarElToque = fuerza + sentido * ADELANTO_DEL_BOT;
    const enLaZona = alLlegarElToque >= ZONA_DORADA.desde && alLlegarElToque <= ZONA_DORADA.hasta;
    const faltaParaElCentro = (ZONA_DORADA.centro - alLlegarElToque) * sentido;   // si la aguja todavía va hacia el centro, la espera
    return !lanzando && enLaZona && faltaParaElCentro <= 0 ? { k: 'accion' } : null;
  };

  return {
    update(dt, t) {
      if (!lanzando) {
        const enLaZona = fuerza >= ZONA_DORADA.desde && fuerza <= ZONA_DORADA.hasta;
        fuerza += sentido * dt * (reglas.rapidez + tiros * reglas.porTiro) * (enLaZona ? FRENO_EN_LA_ZONA[aletas] : 1); // cada tiro la aguja va más rápido
        if (fuerza > 1) { fuerza = 1; sentido = -1; }
        if (fuerza < 0) { fuerza = 0; sentido = 1; }
        aguja.style.left = 'calc(' + (fuerza * 100).toFixed(1) + '% - .7vmin)';
      }
      barra.style.opacity = J.jugando ? 1 : 0.3;
      for (let i = ondas.length - 1; i >= 0; i--) {
        const onda = ondas[i];
        onda.edad += dt;
        onda.o.scale.setScalar(1 + onda.edad * 6);
        onda.o.material.opacity = 1 - onda.edad;
        if (onda.edad > 1) { retira(onda.o); ondas.splice(i, 1); }
      }
    },
  };
}
