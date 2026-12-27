// Mitopía · molde de carrera por tres carriles: correr, volar, nadar o ir sobre riel.
//
// El juego que lo usa pone el paisaje (ambiente, obstáculos, premios, decorado). El molde pone la carrera:
// carriles, salto, choques, esquives «por poco», sensación de velocidad y dificultad que sube con la distancia.
//
// La pista se arma al azar, salvo en un nivel de Aventura: ahí `J.nivel.recorrido` trae una pista fija, escrita a
// mano, que se recorre a paso constante y termina en un arco de meta (ver recorrido.js).
//
// Cada juego trae además su regla propia (una rampa, un imán, espejismos…): el molde le avisa de lo que pasa y le
// deja pedir cosas a la carrera por medio de `ruta` (ver `corredor`).
import { THREE } from '../nucleo.js';
import { ambiente, suelo, ficha, azar, elige, malla, suaviza, texPatron, toon } from '../kit.js';
import { retira } from '../motor/recursos.js';
import { DISTANCIA_A_LA_PRIMERA_FILA, leeRecorrido } from './recorrido.js';

const CARRILES = [-2.4, 0, 2.4];
const ALTURAS = [0, 1.7, 3.4];     // filas de quien vuela o nada
const Z_DE_ENTRADA = -95;          // donde aparecen obstáculos y premios
const Z_DE_SALIDA = 10;            // detrás de la cámara: ahí se retiran
const Z_DEL_DECORADO = -110;
const ORILLA_DE_LA_PISTA = 5.2;     // distancia del centro a la que van las piezas del borde
const LADO_DEL_SUELO = 200;
const REPITE_EL_SUELO = 20;        // veces que cabe su textura a lo largo y a lo ancho
const DECORADO_CADA = 5;           // unidades de avance entre dos piezas de decorado
const RAPIDEZ = { inicial: 12, maxima: 26, aumento: 0.22, dePaseo: 4 }; // unidades por segundo
const FILAS_CADA = { alInicio: 14, minimo: 8 };
const RELAMPAGO = { primeraFila: -30, obstaculos: 0.75 }; // partida breve: la pista ya viene poblada desde ahí y casi cada fila estorba
const GRAVEDAD = 26;
const IMPULSO_DE_SALTO = 9.5;
const ANCHO_DE_CHOQUE = 1.05;      // distancia lateral a la que algo toca al jugador
const LARGO_DE_CHOQUE = 0.9;
const VENTANA_DE_ESQUIVE = 0.4;    // segundos: una maniobra hecha así de tarde cuenta como «¡Por poco!»
const PUNTOS = { porUnidad: 0.5, premio: 10, aro: 30, porPoco: 15 };
const PREMIOS_EN_FILA = 4;
const SEPARACION_DE_PREMIOS = 2.2;
const ALTURA_DE_UN_PREMIO = 0.8;   // sobre el suelo, para quien corre
const ARCO_DE_META = { poste: 4.3, alto: 6.4, grosor: 0.32, colores: ['#ff6fa5', '#ffffff'] };
const NUNCA = 99;                  // segundos «desde hace mucho»
const DESPUES_DEL_ESPECIAL = 3;    // unidades entre la pieza especial de un juego y el primer premio que la sigue
const PRIMER_ESPECIAL = 0.25;      // el primero llega pronto: a esta fracción de lo que separa a los demás
const IMAN = { alcance: 16, fuerza: 9 }; // desde qué tan lejos vienen los premios y qué tan aprisa
const VISTA_DEL_BOT = 16;          // unidades hacia adelante que mira el bot de las pruebas
const ESQUIVA_DEL_BOT = 0.55;      // segundos antes de chocar en que se quita: lo que está más lejos no le impide tomar un premio

// Lo que cambia cada talento, por grado: [sin talento, activo, mejorado] (ver talentos.js).
const SALTOS_EN_EL_AIRE = [0, 1, 1];           // alas, corriendo: doble salto
const GRAVEDAD_AL_PLANEAR = [1, 1, 0.55];      // alas, corriendo: fracción de la gravedad al caer
const AGILIDAD = { deLado: [14, 22, 28], deAltura: [10, 16, 20], bonoDeAro: [0, 0, 15] }; // alas al volar, aletas al nadar
const ARRANQUE_VELOZ = [0, 4, 7];              // zancada: segundos de carrera imparable al empezar
const CHISPA_DE_ARRANQUE = { color: ['#ff9f43', '#ffffff'], n: 1, vel: 1.2, gravedad: 0, vida: 0.5, tam: 0.22, forma: 'estrella' };

const _punto = new THREE.Vector3();

/** Altura a la que va, `segundos` después de salir, quien fue lanzado con `impulso` (sirve para poner premios en su camino). */
export const alturaDelVuelo = (impulso, segundos) => Math.max(0, impulso * segundos - (GRAVEDAD * segundos * segundos) / 2);

/**
 * @param {object} J la partida
 * @param {object} cfg
 *   modo: 'correr' (por omisión), 'volar' o 'nadar' · trote: false si va en vehículo · montura(J): el vehículo
 *   ambiente, suelo, motas, pisoY, pista, pistaMotas, pistaVisible: el terreno
 *   texSuelo, repiteSuelo, texPista: texturas propias para el suelo (y cuántas veces se repite) y para la pista
 *   materialDelSuelo(texSuelo): material propio para el suelo (un suelo con firma); recibe su textura
 *   obstaculos: [{ crear(J), alto (se salta si se pasa de ahí), salta: false (no se puede saltar), largo, anima(o, t, dt),
 *     alAtravesar(J, punto, ruta): si lo trae, tocarlo no es chocar (un espejismo) }]
 *   premio(J), animaPremio(o, t, dt) (por omisión gira), aro(J), ptsPremio, colorBrillo
 *   decorar(J, lado), decorY, decoradoOrientado: true si las piezas ya vienen giradas · extraEscena(J)
 *   borde: { crear(J, lado), cada, x }: piezas a la orilla de la pista (faroles, postes), una cada tantas unidades
 *   update(J, dt, t, ruta): efectos propios del juego en cada cuadro
 *   La regla propia del juego:
 *     especial: { crear(J), cada, seQueda, anima(o, t, dt), alTocar(J, ruta, punto), vuelo(distancia, rapidez) }: una
 *       pieza que sale en un carril libre cada `cada` unidades (una rampa, un imán) o, en una pista fija, donde esté
 *       escrita. `seQueda`: no desaparece al tocarla. `vuelo` pone premios detrás de ella: dice a qué altura irá quien juega a esa distancia de la pieza
 *     alRecoger(J, tipo, ruta, punto), alDejarPasar(J, tipo, ruta): al juntar un premio o un aro, o al dejarlo ir
 *   ruta: lo que el juego ve de la carrera y lo que puede pedirle:
 *     { x, y, vel, distancia, valePor (por cuánto se multiplica lo que se junta), iman (segundos en que los premios
 *       cercanos vienen solos), acelera(segundos), lanza(impulso) }
 *   carrera: para una pista fija en la que la rapidez cambia y llegar no es ganar (un duelo de Aventura):
 *     { factor(): por cuánto se multiplica la rapidez, alChocar(), alTomar(que), alLlegar() }; `que` es 'premio', 'aro',
 *     'especial' (la pieza de la regla propia) o 'atravesado' (un obstáculo que se atraviesa)
 */
export function corredor(J, cfg) {
  const m = J.m, escena = J.escena;
  const enElAire = cfg.modo === 'volar' || cfg.modo === 'nadar';
  const pisoY = cfg.pisoY ?? 0;

  // ---------------------------------------------------------------- terreno
  ambiente(m, cfg.ambiente || {});
  const texSuelo = cfg.texSuelo || texPatron(cfg.suelo || '#bfe6ff', cfg.motas || ['#ffffff'], 256, 60, 6);
  const repiteSuelo = cfg.repiteSuelo || REPITE_EL_SUELO;
  texSuelo.repeat.set(repiteSuelo, repiteSuelo);
  const material = cfg.materialDelSuelo ? cfg.materialDelSuelo(texSuelo) : null;
  suelo(m, '#ffffff', { map: texSuelo, material, y: pisoY, ancho: LADO_DEL_SUELO, largo: LADO_DEL_SUELO });
  const texPista = cfg.texPista || texPatron(cfg.pista || '#ffffff', cfg.pistaMotas || ['#ffe3f1'], 128, 20, 5);
  texPista.repeat.set(1, 40);
  if (cfg.pistaVisible !== false) {
    const pista = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 200), new THREE.MeshToonMaterial({ color: '#ffffff', map: texPista }));
    pista.rotation.x = -Math.PI / 2;
    pista.position.set(0, pisoY + 0.01, -80);
    pista.receiveShadow = true;
    escena.add(pista);
  }
  if (cfg.extraEscena) cfg.extraEscena(J);

  // ---------------------------------------------------------------- jugador
  const yo = J.criatura(J.texPet, 1.5);
  const montura = cfg.montura ? cfg.montura(J) : null;
  if (montura) yo.g.add(montura);
  let carril = 1, fila = enElAire ? 1 : 0;
  let x = 0, altura = enElAire ? ALTURAS[1] : 0, velY = 0;
  // Con pista fija la rapidez es la del recorrido, de principio a fin; al azar, sube con la distancia.
  const recorrido = J.nivel && J.nivel.recorrido
    ? leeRecorrido(J.nivel.recorrido, { alturas: enElAire ? ALTURAS.length : 1, obstaculos: cfg.obstaculos.length })
    : null;
  const carrera = cfg.carrera || null;
  let filasPuestas = 0, metaPuesta = false;   // lo que ya nació del recorrido
  let rapidez = recorrido ? recorrido.rapidez : RAPIDEZ.inicial, distancia = 0, faltaParaFila = 10, faltaParaDecorado = 0;

  // Talentos: alas para quien corre (doble salto y planeo) o vuela (agilidad), aletas para quien nada, zancada al arrancar.
  const talento = J.talento;
  const alas = enElAire ? 0 : talento.de('alas');
  const agilidad = talento.de(cfg.modo === 'volar' ? 'alas' : cfg.modo === 'nadar' ? 'aletas' : null);
  let saltosEnElAire = 0, arranque = 0; // `arranque`: segundos que le quedan a la carrera imparable
  /** Última maniobra de cada tipo: de dónde salió y hace cuánto, para reconocer un esquive de último momento. */
  const maniobra = { carrilAnterior: 1, desdeCarril: NUNCA, filaAnterior: fila, desdeFila: NUNCA, desdeSalto: NUNCA };
  let porLosAires = false;              // va en el vuelo de una rampa: hasta que toque el suelo, nada le estorba
  /** Lo que el juego ve de la carrera y lo que puede pedirle para su regla propia. Es siempre el mismo objeto. */
  const ruta = {
    x: 0, y: 0, vel: 0, distancia: 0,
    valePor: 1,
    iman: 0,
    /** Carrera imparable por unos segundos, como la del talento Zancada. */
    acelera(segundos) { arranque = Math.max(arranque, segundos); },
    /** Lanza por los aires a quien corre (quien vuela o nada no salta). */
    lanza(impulso) {
      if (enElAire) return;
      velY = impulso;
      porLosAires = true;
      maniobra.desdeSalto = 0;
      J.son.fx('salto');
      yo.apretar(1);
    },
  };

  function cambiaDeCarril(paso) {
    const destino = Math.max(0, Math.min(2, carril + paso));
    if (destino === carril) return;
    maniobra.carrilAnterior = carril;
    maniobra.desdeCarril = 0;
    carril = destino;
    J.son.fx('tic');
  }
  function cambiaDeFila(paso) {
    const destino = Math.max(0, Math.min(2, fila + paso));
    if (destino === fila) return;
    maniobra.filaAnterior = fila;
    maniobra.desdeFila = 0;
    fila = destino;
    J.son.fx('salto');
  }
  function sube() {
    if (enElAire) { cambiaDeFila(1); return; }
    if (altura > 0.001) {
      if (saltosEnElAire >= SALTOS_EN_EL_AIRE[alas]) return;
      saltosEnElAire++;
      J.part.emite(_punto.set(x, altura + 0.4, 0), { color: [talento.ficha.color, '#ffffff'], n: 10, vel: 3, forma: 'estrella' });
    }
    velY = IMPULSO_DE_SALTO;
    maniobra.desdeSalto = 0;
    J.son.fx('salto');
    yo.apretar(1);
  }
  function baja() {
    if (enElAire) cambiaDeFila(-1);
    else if (altura > 0) velY = -14; // caída rápida
  }

  J.ent.on((evento) => {
    if (!J.jugando) return;
    const hacia = evento.tipo === 'tecla' ? evento.k : evento.tipo === 'desliza' ? evento.d : null;
    if (hacia === 'izq') cambiaDeCarril(-1);
    else if (hacia === 'der') cambiaDeCarril(1);
    else if (hacia === 'arriba' || hacia === 'accion') sube();
    else if (hacia === 'abajo') baja();
    else if (evento.tipo === 'toque') {
      if (evento.nx < -0.33) cambiaDeCarril(-1);
      else if (evento.nx > 0.33) cambiaDeCarril(1);
      else if (enElAire && evento.ny < -0.1) baja();
      else sube();
    }
  });
  J.hud.ayuda(enElAire ? 'Toca los lados para cambiar de carril · arriba y abajo para subir o bajar' : 'Toca los lados para cambiar de carril · el centro para saltar');
  J.luego(6.5, () => J.hud.ayuda(''));

  // ---------------------------------------------------------------- obstáculos, premios y decorado
  const objetos = []; // { o, carril, fila, tipo: 'obstaculo' | 'premio' | 'aro' | 'meta', def, vivo, cruzo }
  const decorado = [];

  let zDeLaFila = Z_DE_ENTRADA; // dónde nace la fila que se está armando

  function coloca(o, enCarril, enFila, tipo, def = null, atras = 0) {
    o.position.set(CARRILES[enCarril], enElAire ? ALTURAS[enFila] : o.position.y, zDeLaFila - atras);
    escena.add(o);
    objetos.push({ o, carril: enCarril, fila: enFila, tipo, def, vivo: true, cruzo: false });
  }

  const especial = cfg.especial || null;
  let proximoEspecial = especial ? especial.cada * PRIMER_ESPECIAL : 0; // en una pista al azar, distancia a la que toca poner otro

  /** La pieza especial del juego y, si trae `vuelo`, los premios que la siguen por el aire. */
  function ponEspecial(enCarril, enFila) {
    coloca(especial.crear(J), enCarril, enFila, 'especial');
    if (!especial.vuelo) return;
    const altura = (k) => ALTURA_DE_UN_PREMIO + especial.vuelo(DESPUES_DEL_ESPECIAL + k * SEPARACION_DE_PREMIOS, rapidez);
    ponPremios(enCarril, enFila, altura, DESPUES_DEL_ESPECIAL);
  }

  /** Una fila nueva en `z`: hasta dos obstáculos y, en un carril libre, la pieza especial, un aro o una hilera de premios. */
  function nuevaFila(z = Z_DE_ENTRADA) {
    zDeLaFila = z;
    const libres = [0, 1, 2];
    const probabilidad = J.breve ? RELAMPAGO.obstaculos : Math.min(0.75, 0.35 + distancia / 1500);
    const cuantos = Math.random() < probabilidad ? (Math.random() < 0.35 ? 2 : 1) : 0;
    for (let i = 0; i < cuantos; i++) {
      const enCarril = libres.splice(Math.floor(Math.random() * libres.length), 1)[0];
      const def = elige(cfg.obstaculos);
      coloca(def.crear(J), enCarril, enElAire ? Math.floor(Math.random() * 3) : 0, 'obstaculo', def);
    }
    if (!libres.length) return;
    const enCarril = elige(libres), enFila = enElAire ? Math.floor(Math.random() * 3) : 0;
    if (especial && distancia >= proximoEspecial) {
      proximoEspecial = distancia + especial.cada;
      ponEspecial(enCarril, enFila);
      return;
    }
    if (cfg.aro && Math.random() < 0.3) { coloca(cfg.aro(J), enCarril, enFila, 'aro'); return; }
    ponPremios(enCarril, enFila, () => ALTURA_DE_UN_PREMIO + (Math.random() < 0.2 ? 1.6 : 0)); // algunos piden salto
  }

  /**
   * Una hilera de premios, uno detrás de otro, que empieza `atras` unidades después de la fila.
   * `alturaEnElSuelo(k)` dice a qué altura va el premio número `k` si se corre.
   */
  function ponPremios(enCarril, enFila, alturaEnElSuelo = () => ALTURA_DE_UN_PREMIO, atras = 0) {
    for (let k = 0; k < PREMIOS_EN_FILA; k++) {
      const premio = cfg.premio ? cfg.premio(J) : ficha(0.38);
      if (!enElAire) premio.position.y = alturaEnElSuelo(k);
      coloca(premio, enCarril, enFila, 'premio', null, atras + k * SEPARACION_DE_PREMIOS);
    }
  }

  /** Una fila de la pista fija, en `z`: lo que diga el recorrido, sin azar. */
  function filaDelRecorrido(cosas, z) {
    zDeLaFila = z;
    for (const cosa of cosas) {
      if (cosa.tipo === 'premio') ponPremios(cosa.carril, cosa.altura);
      else if (cosa.tipo === 'aro') coloca(cfg.aro(J), cosa.carril, cosa.altura, 'aro');
      else if (cosa.tipo === 'especial') ponEspecial(cosa.carril, cosa.altura);
      else coloca(cfg.obstaculos[cosa.numero].crear(J), cosa.carril, cosa.altura, 'obstaculo', cfg.obstaculos[cosa.numero]);
    }
  }

  /** El arco que cierra la pista fija: dos postes y un travesaño a rayas, por encima de quien vuela. */
  function arcoDeMeta() {
    const arco = new THREE.Group(), [color, claro] = ARCO_DE_META.colores;
    for (const lado of [-1, 1]) arco.add(malla('cil', toon(color), [lado * ARCO_DE_META.poste, ARCO_DE_META.alto / 2, 0], [ARCO_DE_META.grosor, ARCO_DE_META.alto, ARCO_DE_META.grosor]));
    const tramos = 8, ancho = (ARCO_DE_META.poste * 2) / tramos;
    for (let i = 0; i < tramos; i++) {
      arco.add(malla('caja', toon(i % 2 ? claro : color), [-ARCO_DE_META.poste + ancho * (i + 0.5), ARCO_DE_META.alto, 0], [ancho, 0.7, ARCO_DE_META.grosor]));
    }
    return arco;
  }

  /** Hace nacer lo que sigue de la pista fija: cada fila, y al final la meta, cuando le toca pasar por la entrada. */
  function sigueElRecorrido() {
    const zDe = (numero) => distancia - (DISTANCIA_A_LA_PRIMERA_FILA + numero * recorrido.cada);
    for (; filasPuestas < recorrido.filas.length && zDe(filasPuestas) >= Z_DE_ENTRADA; filasPuestas++) {
      filaDelRecorrido(recorrido.filas[filasPuestas], zDe(filasPuestas));
    }
    if (metaPuesta || filasPuestas < recorrido.filas.length || zDe(filasPuestas) < Z_DE_ENTRADA) return;
    metaPuesta = true;
    const arco = arcoDeMeta();
    arco.position.set(0, pisoY, zDe(filasPuestas));
    escena.add(arco);
    objetos.push({ o: arco, carril: 1, fila: 0, tipo: 'meta', def: null, vivo: true, cruzo: false });
  }

  /** Quien juega cruzó el arco: la pista se acabó. En un duelo, quien manda la carrera decide qué significa. */
  function llega() {
    if (carrera) carrera.alLlegar();
    J.fin('meta');
  }

  function decora(z = Z_DEL_DECORADO + azar(-4, 4)) {
    for (const lado of [-1, 1]) {
      const pieza = cfg.decorar(J, lado);
      if (!pieza) continue;
      pieza.position.x = lado * azar(6, 16);
      pieza.position.z = z + azar(-2, 2);
      if (cfg.decorY != null) pieza.position.y = cfg.decorY;
      if (!cfg.decoradoOrientado) pieza.rotation.y = azar(0, Math.PI * 2);
      escena.add(pieza);
      decorado.push(pieza);
    }
  }
  for (let z = Z_DEL_DECORADO; z < Z_DE_SALIDA; z += DECORADO_CADA) decora(z);

  /** Una pieza a la orilla de la pista. Los dos lados van alternados, como postes de un camino. */
  const borde = cfg.borde;
  let ladoDelBorde = 1, faltaParaBorde = 0;
  function bordea(z = Z_DEL_DECORADO) {
    const pieza = borde.crear(J, ladoDelBorde);
    pieza.position.x = ladoDelBorde * (borde.x ?? ORILLA_DE_LA_PISTA);
    pieza.position.z = z;
    escena.add(pieza);
    decorado.push(pieza);
    ladoDelBorde = -ladoDelBorde;
  }
  if (borde) for (let z = Z_DEL_DECORADO; z < Z_DE_SALIDA; z += borde.cada) bordea(z);

  /** ¿La altura del jugador coincide con la del objeto? (En el suelo, un obstáculo se libra saltando más alto que él.) */
  function coincideEnAltura(objeto) {
    const o = objeto.o;
    if (enElAire) return Math.abs(o.position.y - altura) < 1.0;
    if (objeto.tipo !== 'obstaculo') return Math.abs(o.position.y - 0.8 - altura) < 1.3;
    const seSalta = objeto.def.salta !== false;
    return !(seSalta && altura > (objeto.def.alto ?? 0.9));
  }

  /** Al pasar un obstáculo: ¿el jugador se quitó, subió o saltó en el último instante? */
  function fuePorPoco(objeto) {
    if (objeto.carril === maniobra.carrilAnterior && carril !== objeto.carril) return maniobra.desdeCarril < VENTANA_DE_ESQUIVE;
    if (objeto.carril !== carril) return false;
    if (enElAire) return objeto.fila === maniobra.filaAnterior && fila !== objeto.fila && maniobra.desdeFila < VENTANA_DE_ESQUIVE;
    return objeto.def.salta !== false && altura > 0 && maniobra.desdeSalto < VENTANA_DE_ESQUIVE;
  }

  function celebraPorPoco() {
    J.acierto();
    J.son.fx('cerca');
    J.cine.lenta(0.45, 0.28);
    J.cine.acerca(4, 0.3);
    J.sumar(PUNTOS.porPoco);
    const enPantalla = m.aPantalla(_punto.set(x, altura + 2.3, 0));
    J.hud.flotaEn('¡Por poco!', enPantalla.x, enPantalla.y, 'oro');
  }

  function recoge(objeto) {
    const o = objeto.o;
    objeto.vivo = false;
    if (carrera) carrera.alTomar(objeto.tipo);
    // La regla del juego va antes del acierto: si con él se logra la meta de la partida, termina ahí y ya no sumaría.
    if (cfg.alRecoger) cfg.alRecoger(J, objeto.tipo, ruta, o.position);
    J.acierto();
    if (objeto.tipo === 'aro') {
      J.sumar((PUNTOS.aro + AGILIDAD.bonoDeAro[agilidad]) * ruta.valePor, o.position);
      J.son.fx('brillo');
      J.part.emite(o.position, { color: ['#ff6fa5', '#b197fc', '#ffffff'], n: 24, vel: 5, forma: 'estrella' });
      J.cuenta('aro');
      return;
    }
    J.sumar((cfg.ptsPremio || PUNTOS.premio) * ruta.valePor);
    J.son.fx('punto');
    J.part.emite(o.position, { color: cfg.colorBrillo || ['#ffd23f', '#fff6bf'], n: 8, vel: 3, forma: 'estrella' });
    o.visible = false;
    J.cuenta('premio');
  }

  /** Quien juega tocó la pieza especial del juego: lo que pase lo decide su regla. */
  function tocaElEspecial(objeto) {
    objeto.vivo = false;
    if (carrera) carrera.alTomar('especial');
    if (!especial.seQueda) objeto.o.visible = false;
    especial.alTocar(J, ruta, objeto.o.position);
  }

  /** Con el imán encendido, un premio cercano deja su carril y viene a quien juega. */
  function vieneAlIman(o, dt) {
    o.position.x = suaviza(o.position.x, x, IMAN.fuerza, dt);
    o.position.y = suaviza(o.position.y, enElAire ? altura : altura + ALTURA_DE_UN_PREMIO, IMAN.fuerza, dt);
  }

  const animaPremio = cfg.animaPremio || ((o, t, dt) => { o.rotation.y += dt * 4; });

  // Para las pruebas: quitarse de lo que estorba y, si el camino está libre, ir por el premio más cercano (también lo
  // es un obstáculo que se atraviesa).
  J.bot = () => {
    const cerca = objetos.filter((objeto) => objeto.vivo && objeto.o.position.z > -VISTA_DEL_BOT && objeto.o.position.z < 1);
    const choca = (objeto) => objeto.tipo === 'obstaculo' && !objeto.def.alAtravesar;
    const alcance = rapidez * (carrera ? carrera.factor() : 1) * ESQUIVA_DEL_BOT;
    const estorba = (enCarril) => cerca.some((objeto) => choca(objeto) && objeto.carril === enCarril && objeto.o.position.z > -alcance && (!enElAire || objeto.fila === fila));
    const toque = (nx, ny) => ({ x: ((nx + 1) / 2) * m.ancho, y: ((1 - ny) / 2) * m.alto });
    const haciaElCarril = (destino) => toque(destino < carril ? -0.8 : 0.8, 0);
    if (estorba(carril)) {
      const libre = [carril - 1, carril + 1].find((vecino) => vecino >= 0 && vecino <= 2 && !estorba(vecino));
      return libre == null ? null : haciaElCarril(libre);
    }
    let premio = null;
    for (const objeto of cerca) if (!choca(objeto) && (!premio || objeto.o.position.z > premio.o.position.z)) premio = objeto;
    if (!premio) return null;
    if (premio.carril !== carril) return estorba(carril + Math.sign(premio.carril - carril)) ? null : haciaElCarril(premio.carril);
    return enElAire && premio.fila !== fila ? toque(0, premio.fila > fila ? 0.5 : -0.5) : null;
  };

  function mueveObjetos(avance, dt, t) {
    for (let i = objetos.length - 1; i >= 0; i--) {
      const objeto = objetos[i], o = objeto.o;
      o.position.z += avance;
      if (objeto.tipo === 'premio') {
        animaPremio(o, t, dt);
        if (ruta.iman > 0 && objeto.vivo && o.position.z > -IMAN.alcance) vieneAlIman(o, dt);
      } else if (objeto.tipo === 'aro') o.rotation.z += dt;
      else if (objeto.tipo === 'especial' && especial.anima) especial.anima(o, t, dt);
      else if (objeto.tipo === 'obstaculo' && objeto.def.anima) objeto.def.anima(o, t, dt);
      if (o.position.z > Z_DE_SALIDA) { retira(o); objetos.splice(i, 1); continue; }
      if (!objeto.vivo || !J.jugando) continue;
      if (objeto.tipo === 'meta') {
        if (o.position.z > 0) { objeto.vivo = false; llega(); }
        continue;
      }

      const esObstaculo = objeto.tipo === 'obstaculo';
      if (esObstaculo && !objeto.cruzo && o.position.z > 0) {
        objeto.cruzo = true;
        if (fuePorPoco(objeto)) celebraPorPoco();
      }
      if (!esObstaculo && !objeto.cruzo && o.position.z > LARGO_DE_CHOQUE) {   // se fue sin que lo juntaran
        objeto.cruzo = true;
        if (cfg.alDejarPasar) cfg.alDejarPasar(J, objeto.tipo, ruta);
        continue;
      }
      if (esObstaculo && porLosAires) continue;
      const largo = esObstaculo ? (objeto.def.largo || LARGO_DE_CHOQUE) : LARGO_DE_CHOQUE;
      const loToca = Math.abs(o.position.z) < largo && Math.abs(o.position.x - x) < ANCHO_DE_CHOQUE && coincideEnAltura(objeto);
      if (!loToca) continue;
      if (objeto.tipo === 'especial') { tocaElEspecial(objeto); continue; }
      if (!esObstaculo) { recoge(objeto); continue; }
      // Un choque: en pleno arranque veloz o con el talento Fuerza, el que sale volando es el obstáculo.
      const choque = _punto.set(o.position.x, altura + 0.8, o.position.z);
      if (objeto.def.alAtravesar) { if (carrera) carrera.alTomar('atravesado'); objeto.def.alAtravesar(J, choque, ruta); }
      else if (arranque > 0) J.part.emite(choque, { color: ['#ff9f43', '#ffffff'], n: 14, vel: 6, forma: 'estrella' });
      else if (!J.rompe(choque) && !J.golpe(choque)) continue;
      else if (carrera) carrera.alChocar();
      objeto.vivo = false;
      o.visible = false;
    }
  }

  return {
    empieza() {
      arranque = ARRANQUE_VELOZ[talento.de('zancada')];
      if (arranque > 0) J.hud.aviso('¡Arranque veloz!', 'oro');
      if (recorrido) { sigueElRecorrido(); return; }
      if (!J.breve) return;
      // Sin tramo de calentamiento: lo primero llega a los dos segundos y no a los ocho.
      let z = RELAMPAGO.primeraFila;
      for (; z > Z_DE_ENTRADA; z -= FILAS_CADA.alInicio) nuevaFila(z);
      faltaParaFila = Z_DE_ENTRADA - z; // la que sigue nace cuando le toca pasar por la entrada
    },
    update(dt, t) {
      const enArranque = J.jugando && arranque > 0;
      const rapidezDeAhora = enArranque ? RAPIDEZ.maxima : rapidez * (carrera ? carrera.factor() : 1);
      const avanza = J.jugando ? rapidezDeAhora : (J.terminado ? 0 : RAPIDEZ.dePaseo);
      const avance = avanza * dt;
      const empuje = J.jugando ? Math.max(0, Math.min(1, (rapidezDeAhora - RAPIDEZ.inicial) / (RAPIDEZ.maxima - RAPIDEZ.inicial))) : 0;
      if (enArranque) {
        arranque -= dt;
        if (Math.random() < dt * 30) J.part.emite(_punto.set(x + azar(-0.4, 0.4), altura + 0.3, 0.6), CHISPA_DE_ARRANQUE);
      }
      if (J.jugando) {
        if (!recorrido) rapidez = Math.min(RAPIDEZ.maxima, rapidez + RAPIDEZ.aumento * dt);
        distancia += avance;
        J.sumar(avance * PUNTOS.porUnidad);
        maniobra.desdeCarril += dt;
        maniobra.desdeFila += dt;
        maniobra.desdeSalto += dt;
        ruta.iman = Math.max(0, ruta.iman - dt);
      }
      texSuelo.offset.y = (texSuelo.offset.y + avance * repiteSuelo / LADO_DEL_SUELO) % 1;
      texPista.offset.y = (texPista.offset.y + avance / 5) % 1;

      // Jugador
      x = suaviza(x, CARRILES[carril], AGILIDAD.deLado[agilidad], dt);
      if (enElAire) altura = suaviza(altura, ALTURAS[fila], AGILIDAD.deAltura[agilidad], dt);
      else {
        velY -= GRAVEDAD * (velY < 0 ? GRAVEDAD_AL_PLANEAR[alas] : 1) * dt;
        altura = Math.max(0, altura + velY * dt);
        if (altura === 0) { velY = 0; saltosEnElAire = 0; porLosAires = false; }
      }
      const ladeo = (CARRILES[carril] - x) * 0.12;
      yo.g.position.set(x, 0, 0);
      yo.alturaY = altura + (enElAire ? Math.sin(t * 3) * 0.12 : 0);
      yo.pivote.rotation.z = ladeo;
      yo.ritmo = J.jugando && !enElAire && cfg.trote !== false ? 0.55 + 0.45 * empuje : 0;
      if (montura) { montura.position.y = altura; montura.rotation.z = ladeo; }

      // Cámara y sol siguen al jugador; el director de cine abre el campo de visión con la velocidad.
      m.camara.position.set(x * 0.45, (enElAire ? 3.6 : 3.4) + altura * 0.25, 7.2);
      m.camara.lookAt(x * 0.5, 1.2 + altura * 0.3, -8);
      J.cine.velocidad(empuje);
      if (m.sol) { m.sol.position.set(x + 8, 18, 10); m.sol.target.position.set(x, 0, -6); }

      // Lo que viene
      if (J.jugando && recorrido) sigueElRecorrido();
      else if (J.jugando) {
        faltaParaFila -= avance;
        if (faltaParaFila <= 0) { nuevaFila(); faltaParaFila = Math.max(FILAS_CADA.minimo, FILAS_CADA.alInicio - distancia / 300); }
      }
      faltaParaDecorado -= avance;
      if (faltaParaDecorado <= 0) { decora(); faltaParaDecorado = DECORADO_CADA; }
      if (borde) {
        faltaParaBorde -= avance;
        if (faltaParaBorde <= 0) { bordea(); faltaParaBorde += borde.cada; }
      }
      for (let i = decorado.length - 1; i >= 0; i--) {
        const pieza = decorado[i];
        pieza.position.z += avance;
        if (pieza.position.z > Z_DE_SALIDA + 2) { retira(pieza); decorado.splice(i, 1); }
      }
      mueveObjetos(avance, dt, t);

      if (cfg.update) {
        ruta.x = x; ruta.y = altura; ruta.vel = avanza; ruta.distancia = distancia;
        cfg.update(J, dt, t, ruta);
      }
    },
  };
}
