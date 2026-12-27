// Villa Dulce · Torre de gelatina
import { ambiente, suelo, malla, toon, arbol, hongo, nube, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { caramelo, gelatinas, sueloDeAzucar } from '../firmas/dulce.js';

export const meta = { titulo: 'Torre de gelatina', ayuda: 'Apila gelatinas lo más alto que puedas: toca para soltar cada una. Lo que sobresale, se cae. ¡Si atinas exacto, crece!', tiempo: 90, factor: 10, tope: 30000, musica: 'dulce' };

const COLORES = ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7', '#b197fc', '#ff9f1c'];
const ALTO_DE_GELATINA = 0.55;
const LADO_INICIAL = 2.6;
const ALTURA_DEL_PLATO = 0.3;
// Lo aprisa que va y viene la primera gelatina (unidades por segundo) y cuánto más aprisa la de cada piso. Un nivel de
// Aventura puede ajustarlo.
const VAIVEN = { rapidez: 2.6, porPiso: 0.12 };
const RAPIDEZ_MAXIMA = 6;
const RECORRIDO = 4.5;            // qué tan lejos del centro va y viene la gelatina antes de soltarla
// Soltarla así de centrada cuenta como «¡Exacto!». Con el talento Suerte la gelatina se acomoda sola desde más
// lejos: los valores van por grado, [sin talento, activo, mejorado].
const MARGEN_EXACTO = [0.08, 0.15, 0.22];
const EXACTOS_PARA_CRECER = 3;

const _punto = new THREE.Vector3();

const cuantosPisos = (n) => (n === 1 ? '1 piso' : n + ' pisos');

export function iniciar(J) {
  const m = J.m, escena = J.escena;
  ambiente(m, { cielo: ['#ff9ad1', '#ffd6ec', '#fff3c4'], niebla: '#ffe0f0', cerca: 20, lejos: 70, luzSuelo: 0xffb6d5, sombraTam: 14 });
  suelo(m, '#ffd6ec', { material: sueloDeAzucar('#ffd6ec') });
  const tarro = gelatinas(); // todas las gelatinas de la torre se bambolean juntas
  for (let i = 0; i < 14; i++) {
    const adorno = Math.random() < 0.5 ? arbol('dulce', caramelo(elige(COLORES)), '#fff', azar(1.2, 2)) : hongo(elige(['#ff6fa5', '#ffb347', '#b197fc']), azar(1.2, 2.2));
    const angulo = azar(Math.PI + 0.35, 2 * Math.PI - 0.35), radio = azar(7, 14);
    adorno.position.set(Math.cos(angulo) * radio, 0, Math.sin(angulo) * radio - 3);
    escena.add(adorno);
  }
  for (let i = 0; i < 6; i++) {
    const n = nube(azar(1.5, 2.5), '#fff0f7');
    n.position.set(azar(-14, 14), azar(9, 16), azar(-14, -6));
    escena.add(n);
  }
  escena.add(malla('cil', toon('#ffffff'), [0, ALTURA_DEL_PLATO / 2, 0], [2.6, ALTURA_DEL_PLATO, 2.6]));
  const yo = J.criatura(J.texPet, 1.5);
  yo.g.position.set(-3.6, 0, 2);

  /** Una gelatina: caja translúcida. Su tamaño va en la escala, así todas comparten figura. */
  function creaGelatina(ancho, fondo, color) {
    const caja = malla('caja', tarro.de(color), [0, 0, 0], [ancho, ALTO_DE_GELATINA, fondo]);
    escena.add(caja);
    return { caja, ancho, fondo, color };
  }
  const alturaDelPiso = (piso) => ALTURA_DEL_PLATO + ALTO_DE_GELATINA / 2 + piso * ALTO_DE_GELATINA;

  const vaiven = J.ajusta(VAIVEN);
  const pila = [], cayendo = []; // cayendo: { caja, velocidad, giro }
  let ancho = LADO_INICIAL, fondo = LADO_INICIAL, centroX = 0, centroZ = 0;
  let actual = null, eje = 'x', sentido = 1, rapidez = vaiven.rapidez, piso = 0, exactosSeguidos = 0, pisoVisto = -1;

  const base = creaGelatina(ancho, fondo, COLORES[0]);
  base.caja.position.set(0, alturaDelPiso(0), 0);
  pila.push(base);

  function nuevaGelatina() {
    piso++;
    eje = piso % 2 ? 'x' : 'z';
    actual = creaGelatina(ancho, fondo, COLORES[piso % COLORES.length]);
    actual.caja.position.set(eje === 'x' ? -RECORRIDO : centroX, alturaDelPiso(piso), eje === 'z' ? -RECORRIDO : centroZ);
    sentido = 1;
    rapidez = Math.min(RAPIDEZ_MAXIMA, vaiven.rapidez + piso * vaiven.porPiso);
  }

  function dejaCaer(gelatina, empujeX, empujeZ) {
    cayendo.push({ caja: gelatina.caja, velocidad: new THREE.Vector3(empujeX, 0, empujeZ), giro: azar(-2, 2) });
  }

  /** Recorta la gelatina a lo que quedó sobre la torre y deja caer el sobrante. */
  function recorta(desfase, tamano) {
    const sobra = Math.abs(desfase), queda = tamano - sobra, lado = Math.sign(desfase);
    const posicion = actual.caja.position;
    const trozo = creaGelatina(eje === 'x' ? sobra : ancho, eje === 'z' ? sobra : fondo, actual.color);
    trozo.caja.position.copy(posicion);
    if (eje === 'x') trozo.caja.position.x = centroX + desfase / 2 + lado * tamano / 2;
    else trozo.caja.position.z = centroZ + desfase / 2 + lado * tamano / 2;
    dejaCaer(trozo, eje === 'x' ? lado * 1.5 : 0, eje === 'z' ? lado * 1.5 : 0);
    if (eje === 'x') { ancho = queda; centroX += desfase / 2; posicion.x = centroX; } else { fondo = queda; centroZ += desfase / 2; posicion.z = centroZ; }
  }

  function suelta() {
    if (!actual || !J.jugando) return;
    const posicion = actual.caja.position;
    const desfase = eje === 'x' ? posicion.x - centroX : posicion.z - centroZ;
    const tamano = eje === 'x' ? ancho : fondo;
    if (Math.abs(desfase) >= tamano) { // no tocó la torre: se acabó
      dejaCaer(actual, 0, 0);
      actual = null;
      J.son.fx('mal');
      J.cine.impacto(0.5);
      J.fin();
      return;
    }
    if (Math.abs(desfase) < J.talento.segun('suerte', MARGEN_EXACTO)) {
      if (eje === 'x') posicion.x = centroX; else posicion.z = centroZ;
      exactosSeguidos++;
      J.acierto();
      J.son.fx('brillo');
      J.cine.acerca(3, 0.35);
      J.hud.aviso('¡Exacto!' + (exactosSeguidos > 1 ? ' ×' + exactosSeguidos : ''), 'oro');
      if (exactosSeguidos >= EXACTOS_PARA_CRECER) { if (eje === 'x') ancho = Math.min(LADO_INICIAL, ancho + 0.15); else fondo = Math.min(LADO_INICIAL, fondo + 0.15); }
      J.sumar(20 + exactosSeguidos * 5);
    } else {
      exactosSeguidos = 0;
      J.fallo();
      J.son.nota(392 + piso * 20, 0, 0.15, 'triangle', 0.1);
      recorta(desfase, tamano);
    }
    actual.ancho = ancho;
    actual.fondo = fondo;
    actual.caja.scale.set(ancho, ALTO_DE_GELATINA, fondo); // si se recortó, ya con su medida nueva
    tarro.sacude();
    J.sumar(10 + piso);
    J.paso();
    yo.apretar(0.8);
    J.part.emite(_punto.copy(posicion).setY(posicion.y + ALTO_DE_GELATINA / 2), { color: [actual.color, '#ffffff'], n: 10, vel: 3, forma: 'estrella' });
    pila.push(actual);
    actual = null;
    nuevaGelatina();
  }

  J.bot = () => {
    if (!actual) return null;
    const desfase = eje === 'x' ? actual.caja.position.x - centroX : actual.caja.position.z - centroZ;
    const faltaParaElCentro = -desfase * sentido;                  // si todavía viene hacia el centro, la espera
    return Math.abs(desfase) < 0.3 && faltaParaElCentro < MARGEN_EXACTO[0] / 2 ? { k: 'accion' } : null;
  };
  J.ent.on((evento) => { if (evento.tipo === 'toque' || (evento.tipo === 'tecla' && (evento.k === 'accion' || evento.k === 'abajo'))) suelta(); });
  J.ayuda('Toca para soltar la gelatina encima de la torre');

  let camaraY = 3;
  return {
    empieza() { nuevaGelatina(); },
    update(dt, t) {
      if (actual && J.jugando) {
        const posicion = actual.caja.position, centro = eje === 'x' ? centroX : centroZ;
        posicion[eje] += sentido * rapidez * dt;
        if (posicion[eje] > centro + RECORRIDO) sentido = -1;
        if (posicion[eje] < centro - RECORRIDO) sentido = 1;
      }
      for (let i = cayendo.length - 1; i >= 0; i--) {
        const trozo = cayendo[i];
        trozo.velocidad.y -= 14 * dt;
        trozo.caja.position.addScaledVector(trozo.velocidad, dt);
        trozo.caja.rotation.z += trozo.giro * dt;
        if (trozo.caja.position.y < -6) { retira(trozo.caja); cayendo.splice(i, 1); }
      }
      tarro.avanza(t);
      camaraY += (alturaDelPiso(piso) + 2.7 - camaraY) * Math.min(1, dt * 3);
      m.camara.position.set(Math.sin(t * 0.25) * 2 + 6, camaraY + 3.5, 9);
      m.camara.lookAt(0, camaraY - 1.5, 0);
      if (m.sol) { m.sol.position.set(6, camaraY + 16, 8); m.sol.target.position.set(0, camaraY - 2, 0); }
      if (piso !== pisoVisto) { pisoVisto = piso; J.hud.extra('<i>▲</i> ' + cuantosPisos(piso)); }
    },
  };
}
