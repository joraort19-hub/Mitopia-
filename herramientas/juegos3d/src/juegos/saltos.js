// Ciudad de los Héroes · Saltos de héroe
//
// Dónde va cada columna lo decide `J.sorteo`; un nivel de Aventura puede ajustar las reglas de `COLUMNAS`.
import { ambiente, suelo, malla, toon, brillante, nube, estrellaGema, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { cieloDeHeroes } from '../firmas/heroes.js';
import { SOBRE_LA_AYUDA } from '../motor/hud.js';

export const meta = { titulo: 'Saltos de héroe', ayuda: 'Mantén presionado para cargar el salto y suelta para brincar a la siguiente columna. Caer en el centro da puntos dobles.', tiempo: 60, vidas: 3, factor: 11, tope: 30000, musica: 'heroes' };

const ALCANCE_MAXIMO = 7.2;       // distancia del salto con la carga completa
const CARGA_POR_SEGUNDO = 0.75;
const ALTURA_DE_PIE = 0.2;
const RADIO_DEL_CENTRO = 0.28;    // caer así de cerca del centro da puntos dobles
const PUNTOS = { columna: 20, centro: 40, estrella: 25 };
// Las columnas: de qué radio, a qué distancia una de otra (crece un poco con cada salto) y qué parte trae estrella.
const COLUMNAS = { radio: [0.75, 1.15], distancia: [2.4, 4.4], estrellas: 0.35 };
const MARGEN_DE_LA_ORILLA = 0.15; // cuánto más allá del radio de la columna todavía se cae en ella
// Talento Alas, por grado: [sin talento, activo, mejorado]: distancia extra desde la que planea hasta la columna.
const ALCANCE_DEL_PLANEO = [0, 0.5, 0.9];
const CIELO = ['#4f9dff', '#d6ecff', '#fff7e0'];
const COLORES_DE_COLUMNA = ['#ffd23f', '#ff8fc5', '#8fd3ff', '#b197fc'];
const ESTILO_DE_BARRA = 'position:absolute;left:50%;bottom:' + SOBRE_LA_AYUDA + ';transform:translateX(-50%);width:40%;height:3.4vmin;border-radius:99px;background:rgba(255,255,255,.85);border:.5vmin solid #fff;overflow:hidden;box-shadow:0 .6vmin 0 rgba(74,53,82,.25)';
const ESTILO_DE_CARGA = 'display:block;height:100%;width:0;background:linear-gradient(90deg,#7ee08a,#ffd23f,#ff6b6b)';

const _punto = new THREE.Vector3();

export function iniciar(J) {
  const m = J.m, escena = J.escena;
  ambiente(m, { cielo: CIELO, cieloVivo: cieloDeHeroes(CIELO), niebla: '#e6f2ff', cerca: 18, lejos: 70, sombraTam: 16 });
  suelo(m, '#7fd17f', { y: -6 });
  for (let i = 0; i < 10; i++) {
    const n = nube(azar(2, 3.5));
    n.position.set(azar(-10, 40), azar(-4, 6), azar(-20, -8));
    escena.add(n);
  }

  const { sorteo } = J, reglas = J.ajusta(COLUMNAS);
  const columnas = []; // { g, radio, x, estrella }
  function ponColumna(x) {
    const radio = sorteo.azar(...reglas.radio);
    const g = new THREE.Group();
    g.add(
      malla('cil', toon('#f2ead8'), [0, -3, 0], [radio, 6, radio]),
      malla('cil', toon(elige(COLORES_DE_COLUMNA)), [0, 0.06, 0], [radio + 0.15, 0.25, radio + 0.15]),
      malla('cil', brillante('#ffffff', 1.3), [0, 0.2, 0], [0.22, 0.02, 0.22], false), // marca del centro
    );
    g.position.set(x, 0, 0);
    escena.add(g);
    const columna = { g, radio, x, estrella: null };
    if (sorteo.probable(reglas.estrellas)) {
      columna.estrella = estrellaGema('#ffd23f', 0.3);
      columna.estrella.position.set(x, 1.1, 0);
      escena.add(columna.estrella);
    }
    columnas.push(columna);
  }
  ponColumna(0);
  let ultimaX = 0;
  for (let i = 0; i < 4; i++) { ultimaX += sorteo.azar(...reglas.distancia); ponColumna(ultimaX); }

  const yo = J.criatura(J.texPet, 1.4);
  yo.mirarCamara = false;
  let actual = 0, carga = 0, cargando = false, volando = false, x = 0, y = ALTURA_DE_PIE, camaraX = 0, cargaVista = -1;

  const barra = document.createElement('div'), lleno = document.createElement('i');
  barra.style.cssText = ESTILO_DE_BARRA;
  lleno.style.cssText = ESTILO_DE_CARGA;
  barra.appendChild(lleno);
  J.hud.raiz.appendChild(barra);

  function empiezaACargar() {
    if (!J.jugando || volando) return;
    cargando = true;
    carga = 0;
  }

  function aterrizaEn(columna) {
    actual = columnas.indexOf(columna);
    y = ALTURA_DE_PIE;
    yo.apretar(1);
    const alCentro = Math.abs(columna.x - x) < RADIO_DEL_CENTRO;
    J.sumar(alCentro ? PUNTOS.centro : PUNTOS.columna, _punto.set(x, 1.6, 0));
    J.paso();
    J.son.fx(alCentro ? 'brillo' : 'punto');
    if (alCentro) { J.acierto(); J.hud.aviso('¡Al centro!', 'oro'); } else J.fallo();
    J.part.emite(_punto.set(x, 0.3, 0), { color: alCentro ? ['#ffd23f', '#ffffff'] : ['#ffffff'], n: alCentro ? 18 : 8, vel: 3, forma: 'estrella' });
    if (columna.estrella) {
      retira(columna.estrella);
      columna.estrella = null;
      J.sumar(PUNTOS.estrella);
      J.son.fx('brillo');
    }
    ultimaX += sorteo.azar(...reglas.distancia) + Math.min(1.2, actual * 0.05); // cada vez un poco más lejos
    ponColumna(ultimaX);
  }

  async function salta() {
    if (!cargando) return;
    cargando = false;
    volando = true;
    J.son.fx('salto');
    const distancia = carga * ALCANCE_MAXIMO, desde = x, hasta = x + distancia;
    await J.anima(0.52 + distancia * 0.04, (k) => {
      x = desde + (hasta - desde) * k;
      y = ALTURA_DE_PIE + Math.sin(k * Math.PI) * (1.2 + distancia * 0.35);
    });
    const alAlcance = (margen) => columnas.find((columna) => columna !== columnas[actual] && Math.abs(columna.x - hasta) < columna.radio + margen);
    const destino = alAlcance(MARGEN_DE_LA_ORILLA);
    const planeando = destino ? null : alAlcance(MARGEN_DE_LA_ORILLA + ALCANCE_DEL_PLANEO[J.talento.de('alas')]);
    if (destino) aterrizaEn(destino);
    else if (planeando) { // talento Alas: no llegó (o se pasó) por poco, y planea hasta la orilla de la columna
      const orilla = planeando.x + Math.sign(hasta - planeando.x) * (planeando.radio - 0.1);
      J.hud.aviso('¡Planeo!', 'oro');
      await J.anima(0.3, (k) => { x = hasta + (orilla - hasta) * k; y = ALTURA_DE_PIE + (1 - k) * 0.5; });
      aterrizaEn(planeando);
    } else {
      await J.anima(0.5, (k) => { y = ALTURA_DE_PIE - k * 6; }); // cae y vuelve a la columna de la que saltó
      J.golpe(_punto.set(x, 0, 0));
      x = columnas[actual].x;
      y = ALTURA_DE_PIE;
    }
    volando = false;
  }

  J.bot = () => {
    const siguiente = columnas[actual + 1];
    if (volando || !siguiente) return null;
    if (!cargando) return { baja: true };
    return carga * ALCANCE_MAXIMO >= siguiente.x - x - 0.05 ? { sube: true } : null;
  };
  J.ent.on((evento) => {
    if (evento.tipo === 'toque' || (evento.tipo === 'tecla' && evento.k === 'accion')) empiezaACargar();
    else if (evento.tipo === 'suelta' && (evento.k === undefined || evento.k === 'accion')) salta();
  });
  J.ayuda('Mantén presionado para cargar el salto y suelta para brincar', 5.5);

  return {
    update(dt) {
      if (cargando) { carga = Math.min(1, carga + dt * CARGA_POR_SEGUNDO); yo.apretar(carga * 0.7); } // se agacha al cargar
      const porciento = Math.round(carga * 100);
      if (porciento !== cargaVista) { cargaVista = porciento; lleno.style.width = porciento + '%'; }
      barra.style.opacity = cargando ? 1 : 0.5;

      yo.g.position.set(x, y, 0);
      camaraX += (x + 3 - camaraX) * Math.min(1, dt * 3);
      m.camara.position.set(camaraX - 1, 3.2, 9.5);
      m.camara.lookAt(camaraX, 0.4, 0);
      if (m.sol) { m.sol.position.set(camaraX + 6, 18, 10); m.sol.target.position.set(camaraX, 0, 0); }

      for (let i = columnas.length - 1; i >= 0; i--) {
        const columna = columnas[i];
        if (columna.estrella) columna.estrella.rotation.y += dt * 2;
        if (columna.x < camaraX - 16 && i < actual) { // ya quedó atrás
          retira(columna.g);
          if (columna.estrella) retira(columna.estrella);
          columnas.splice(i, 1);
          actual--;
        }
      }
    },
  };
}
