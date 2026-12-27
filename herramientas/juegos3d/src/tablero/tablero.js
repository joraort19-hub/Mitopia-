// Mitopía · El Gran Tablero: dados por turnos por las nueve tierras, contra tres criaturas, hasta el Cofre del
// Gran Árbol (de 10,000 a 100,000 Mitopuntos, uno por día).
//
// Aquí vive la partida: los turnos, lo que pasa en cada casilla, el cofre y la cámara. Lo demás está aparte:
//   trazado.js   dónde está cada casilla, de qué tipo es y a dónde llevan los puentes
//   reglas.js    cuánto da cada cosa y qué guarda el cofre
//   piezas.js    el tablero ilustrado, las fichas, los puentes, el dado y el cofre
//   interfaz.js  quién va, el botón del dado y las tarjetas
//
// Con el portal habla dos veces: al llegar a la meta le pide el premio del cofre («premioTablero», con el lugar
// en que se llegó; el portal contesta con el premio y si hoy todavía se cobra) y, al terminar, el «fin» de
// siempre lleva además `tablero`: { premio, bolsa, lugar, objetos, comidas, fuente }.
import { THREE } from '../nucleo.js';
import { ESPECIES, NOMBRES, ambiente, azar, ficha, nube, texImagen } from '../kit.js';
import { creaInterfaz } from './interfaz.js';
import { LADO, PEDESTAL, SUPERFICIE, cargaArte, creaBrillos, creaCofre, creaDado, creaPedestal, creaPuentes, creaTablero, fichaDeCasilla } from './piezas.js';
import {
  DUELO, GANANCIAS, OPCIONES_DE_LA_RULETA, PERDIDAS, PREMIOS_DEL_COFRE, TIROS_POR_TURNO,
  conBolsa, eligeDe, pasosDeAvance, pasosDeRetroceso, premioDelCofre, rarezaDeUnObjeto, tiraElDado, tiraElDuelo,
} from './reglas.js';
import { creaTrazado } from './trazado.js';

export const meta = {
  titulo: 'El Gran Tablero de Mitopía', ayuda: '', musica: 'central', sinIntro: true, premioFijo: true, sinPuntos: true,
  notaFin: 'El premio del cofre se entrega una vez al día.',
};

/** Lo que anuncia la tarjeta final: el cofre más la bolsa (nada, si hoy ya se había cobrado). */
export const premio = (puntos, J) => {
  const cofre = J.extraFin && J.extraFin.tablero;
  return cofre ? cofre.premio + cofre.bolsa : 0;
};

const parametros = new URLSearchParams(location.search);
const enPortal = window.parent !== window && !parametros.has('demo');
const RITMO_DE_PRUEBA = 0.12;   // con ?rapido las esperas y los movimientos duran la octava parte
/** Fuera del portal, ?casilla=N (contada desde 0, la salida) pone ahí a la criatura del jugador al empezar: así se prueba el final. */
const casillaDePrueba = (meta) => (enPortal ? 0 : Math.max(0, Math.min(meta - 1, Math.floor(+parametros.get('casilla')) || 0)));
const publico = window.__mj;    // lo que leen las pruebas

const PRESENTACION = '<div class="tarjeta intro"><b>El Gran Tablero</b><p>Recorre las 9 tierras de Mitopía tirando el dado. Cada casilla trae una sorpresa. '
  + 'Al llegar a la meta, el Cofre del Gran Árbol da de 10,000 a 100,000 Mitopuntos.</p><p class="nota">Juegas contra 3 criaturas. El premio del cofre es uno por día.</p></div>';

/** Cuánto dura cada cosa, en segundos de juego. `mia` es lo que ve el jugador en su turno; `ajena`, en el de un rival. */
const DURA = {
  presentacion: 4.2, antesDeUnRival: 0.35, dado: 0.95, dadoALaVista: 0.5, paso: 0.26, pasoLargo: 1.1, vuelo: 1.1,
  tarjeta: { mia: 2, ajena: 1.1 }, tarjetaDeObjeto: { mia: 2.3, ajena: 1.1 }, turnoPerdido: { mia: 1.4, ajena: 0.8 },
  ruleta: { mia: { gira: 3, luego: 0.9 }, ajena: { gira: 1.9, luego: 0.45 } },
  llegaUnRival: 1.4, llegoYo: 2.2, luzDelCofre: 0.07, luzDelCofreSeFrena: 0.009, cofreSeAbre: 0.4, cofreALaVista: 4.2,
};
const ANTES_DE_MOVERSE = 0.8;      // la tarjeta que anuncia un movimiento se queda menos: lo que sigue ya lo cuenta
const ESPERA_DEL_PORTAL = 8;       // segundos que se espera el premio del cofre antes de darlo por perdido

const AMBIENTE = { cielo: ['#6fb8ff', '#cfe9ff', '#fff4fb'], niebla: '#e4f2ff', cerca: 70, lejos: 170, solPos: [18, 34, 22], sombraTam: 18, hemi: 1.7 };
const NUBES = { cuantas: 16, tamano: [2.5, 4.5], lejos: [36, 60], altura: [-12, 4] };
const DESDE_EL_SOL = new THREE.Vector3(14, 30, 18);

const JUGADORES = 4;
const COLOR_DE_JUGADOR = ['#ff6fa5', '#4dabf7', '#3ecf8e', '#ffa94d'];
const ALTO_DE_CRIATURA = 1.9;
const RADIO_DEL_CORRO = 0.8;       // cuando varios comparten casilla, se acomodan en rueda
const JUNTO_AL_COFRE = [[-2, 0.5], [2, 0.5], [-3.1, 1.4], [3.1, 1.4]];   // en la meta: a los lados del cofre, por orden de llegada
const SE_ACOMODA = 10;             // qué tan pronto se desliza una ficha a su sitio
const SOBRE_LA_CABEZA = 1.8;       // altura a la que sale el confeti de una casilla
const SALTO = { corto: 0.9, largo: 5, esLargoDesde: 4 };   // entre casillas vecinas y al cruzar un puente dibujado
const VUELO = { alto: 4.5, haciaElCentro: 0.25, chispas: 16, sobreElPie: 0.6 };   // `chispas`: cuántas deja en el camino
const FICHA = { altura: SUPERFICIE + 1, vaiven: 0.08, ritmo: 2 };
const DADO = { sale: new THREE.Vector3(0, 6, 2), cae: new THREE.Vector3(1.2, 0.95, 1.4), caida: 0.6, altura: 5, rebote: 0.5, vueltas: [14, 9, 11] };
const COFRE = { tamano: 0.9, sobreLaMeta: 0.11, late: 0.18, monedas: 14 };
const CAMARA = {
  alEmpezar: [0, 46, 34],
  deLejos: { radio: 30, altura: 34, ritmo: 0.15 },   // antes del primer turno da vueltas sobre todo el tablero
  // Después sigue a quien tiene el turno. Mira más allá de la ficha: así queda abajo del centro de la pantalla
  // y las tarjetas, que salen arriba, no la tapan.
  deCerca: { altura: 9, atras: 9.5, adelante: 3.5, vaiven: 2, ritmo: 0.1 },
  // En una pantalla de pie el motor abre mucho el campo hacia arriba y abajo (ver motor/pantalla.js): la cámara se
  // acerca y mira más desde arriba, para que la ficha no se vea diminuta y la pantalla se llene de tablero.
  dePie: { altura: 8.2, atras: 5.1, adelante: 1.8, vaiven: 1, ritmo: 0.1 },
  sigue: 3.5, mira: 3.5,
};
const EN_QUE_LUGAR = ['', 'en primer lugar', 'en segundo lugar', 'en tercer lugar', 'en último lugar'];
const VUELTA = Math.PI * 2;
const numero = (n) => n.toLocaleString('es-MX');

const CONFETI = {
  bolsa: { color: ['#ffd23f', '#fff6bf'], n: 18, vel: 4, forma: 'estrella' },
  regalo: { color: ['#ff8fc5', '#fff'], n: 16, vel: 4, forma: 'corazon' },
  objeto: { color: ['#b197fc', '#ffd23f', '#fff'], n: 24, vel: 5, forma: 'estrella' },
  tormenta: { color: ['#adb5bd', '#ffffff'], n: 20, vel: 3, normal: true },
  dado: { color: ['#ffd23f', '#ff8fc5', '#fff'], n: 14, vel: 3, forma: 'estrella' },
  cofre: { color: ['#ffd23f', '#fff6bf', '#ff8fc5'], n: 60, vel: 7, sube: 1, forma: 'estrella' },
  atajo: { color: ['#7ee08a', '#fff'], n: 1, vel: 0.5, gravedad: 0, vida: 0.6, tam: 0.3, forma: 'estrella' },
  resbalon: { color: ['#f06595', '#fff'], n: 1, vel: 0.5, gravedad: 0, vida: 0.6, tam: 0.3, forma: 'estrella' },
};

// Vectores de trabajo: se declaran una vez para no crear nada en cada cuadro.
const _origen = new THREE.Vector3(), _destino = new THREE.Vector3(), _punto = new THREE.Vector3();
const _dadoSale = new THREE.Vector3(), _dadoCae = new THREE.Vector3(), _ejeY = new THREE.Vector3(0, 1, 0);
const _caraFinal = new THREE.Quaternion(), _giro = new THREE.Quaternion(), _vueltas = new THREE.Euler();
const _tripode = new THREE.Vector3(), _aDondeMirar = new THREE.Vector3();

/** Tres de la lista, al azar y sin repetir. */
function tresAlAzar(lista) {
  const resto = [...lista];
  return Array.from({ length: 3 }, () => resto.splice(Math.floor(Math.random() * resto.length), 1)[0]);
}

export async function iniciar(J) {
  const m = J.m, escena = J.escena;
  const ritmo = parametros.has('rapido') ? RITMO_DE_PRUEBA : 1;
  publico.tablero = null;
  publico.turnos = 0;

  // ------------------------------------------------------------ el tablero y sus piezas
  const arte = await cargaArte();
  const trazado = creaTrazado(), { casillas, saltos } = trazado, META = trazado.meta;
  const lugares = casillas.map(({ x, z }) => new THREE.Vector3(x * LADO, SUPERFICIE + 0.02, z * LADO));

  ambiente(m, AMBIENTE);
  for (let i = 0; i < NUBES.cuantas; i++) {
    const angulo = (i / NUBES.cuantas) * VUELTA, lejos = azar(...NUBES.lejos);
    const nubecita = nube(azar(...NUBES.tamano));
    nubecita.position.set(Math.cos(angulo) * lejos, azar(...NUBES.altura), Math.sin(angulo) * lejos);
    escena.add(nubecita);
  }
  escena.add(creaTablero(arte.ilustracion), creaPuentes(lugares, trazado));

  // La ficha flotante de cada casilla dice qué pasa ahí; la salida, la meta y los descansos no llevan.
  const fichas = casillas.map(({ tipo }, i) => {
    if (tipo === 'normal' || tipo === 'inicio' || tipo === 'meta') return null;
    const fichaFlotante = fichaDeCasilla(tipo);
    fichaFlotante.position.copy(lugares[i]).setY(FICHA.altura);
    fichaFlotante.userData.fase = Math.random() * VUELTA;
    escena.add(fichaFlotante);
    return fichaFlotante;
  });
  const brillos = creaBrillos(escena);
  const dado = creaDado();
  escena.add(dado.malla);
  let cofre = null;
  if (arte.cofre) {
    cofre = creaCofre(arte.cofre);
    cofre.position.copy(lugares[META]);
    cofre.position.y += COFRE.sobreLaMeta;
    cofre.scale.setScalar(COFRE.tamano);
    escena.add(cofre);
  }

  // ------------------------------------------------------------ los jugadores: tu criatura contra otras tres
  const mascota = J.datos.pet || {}, miEspecie = mascota.species || 'pelusi';
  const rivales = tresAlAzar(ESPECIES.filter((especie) => especie !== miEspecie));
  const retratoDe = (especie) => '../img/especies/' + especie + '.webp';
  const dibujos = await Promise.all(rivales.map((especie) => texImagen(retratoDe(especie))));
  const jugadores = [
    { nombre: mascota.name || 'Tú', soyYo: true, retrato: J.datos.img || retratoDe(miEspecie), dibujo: J.texPet },
    // Si el dibujo de un rival no carga, juega con el de la criatura del jugador: su pedestal lo distingue.
    ...rivales.map((especie, i) => ({ nombre: NOMBRES[especie] || especie, soyYo: false, retrato: retratoDe(especie), dibujo: dibujos[i] || J.texPet })),
  ].slice(0, JUGADORES).map((jugador, i) => {
    const criatura = J.criatura(jugador.dibujo, ALTO_DE_CRIATURA);   // la primera, con el dibujo del jugador, es la protagonista
    const pedestal = creaPedestal(COLOR_DE_JUGADOR[i]);
    criatura.g.add(pedestal);
    return {
      ...jugador, color: COLOR_DE_JUGADOR[i], criatura, pedestal, sitio: new THREE.Vector3(),
      casilla: 0, bolsa: 0, pierdeTurno: false, lugar: 0, objetos: [], comidas: 0, dado: 0, enCamino: false,
    };
  });
  const yo = jugadores[0];
  yo.casilla = casillaDePrueba(META);

  /** Levanta la ficha entera, criatura y pedestal, sobre el tablero; su sombra se queda en el suelo. */
  function levanta(jugador, altura) {
    jugador.criatura.alturaY = PEDESTAL.alto + altura;
    jugador.pedestal.position.y = PEDESTAL.alto / 2 + altura;
  }
  for (const jugador of jugadores) levanta(jugador, 0);

  /**
   * Decide el sitio de cada quien en su casilla y esconde la ficha flotante de las casillas ocupadas. Quienes
   * comparten casilla se acomodan en rueda; en la meta, a los lados del cofre y por orden de llegada. Cada ficha
   * se desliza sola hasta su sitio (ver `update`).
   */
  function acomoda() {
    const yaLlegaron = jugadores.filter((jugador) => jugador.lugar).length;
    for (const jugador of jugadores) {
      const sitio = jugador.sitio.copy(lugares[jugador.casilla]);
      if (jugador.casilla === META && cofre) {
        const [x, z] = JUNTO_AL_COFRE[jugador.lugar ? jugador.lugar - 1 : yaLlegaron];
        sitio.x += x;
        sitio.z += z;
        continue;
      }
      const juntos = jugadores.filter((otro) => otro.casilla === jugador.casilla);
      if (juntos.length === 1) continue;
      const angulo = (juntos.indexOf(jugador) / juntos.length) * VUELTA;
      sitio.x += Math.cos(angulo) * RADIO_DEL_CORRO;
      sitio.z += Math.sin(angulo) * RADIO_DEL_CORRO;
    }
    fichas.forEach((fichaFlotante, i) => { if (fichaFlotante) fichaFlotante.visible = !jugadores.some((jugador) => jugador.casilla === i); });
  }
  acomoda();
  for (const jugador of jugadores) jugador.criatura.g.position.copy(jugador.sitio);

  const interfaz = creaInterfaz(J, jugadores, { ritmo, tiraSolo: parametros.has('auto') });
  const pintaLaBolsa = () => J.hud.extra('<span class="moneda tab-moneda"></span> ' + numero(yo.bolsa) + ' MP');
  pintaLaBolsa();

  function cambiaLaBolsa(jugador, cambio) {
    jugador.bolsa = conBolsa(jugador.bolsa, cambio);
    if (!jugador.soyYo) return;
    J.puntos = jugador.bolsa;
    pintaLaBolsa();
  }

  // ------------------------------------------------------------ moverse por el tablero
  async function tiraDado(jugador) {
    const sale = tiraElDado(), malla = dado.malla, pie = jugador.criatura.g.position;
    _dadoSale.copy(pie).add(DADO.sale);
    _dadoCae.copy(pie).add(DADO.cae);
    _caraFinal.setFromEuler(dado.giroQueMuestra(sale)).premultiply(_giro.setFromAxisAngle(_ejeY, azar(-0.5, 0.5)));
    malla.visible = true;
    J.son.fx('dado');
    await J.anima(DURA.dado * ritmo, (k) => {
      // Cae rodando desde arriba y, ya en el suelo, da dos rebotes cada vez más bajos.
      const caida = Math.min(1, k / DADO.caida);
      malla.position.lerpVectors(_dadoSale, _dadoCae, caida);
      const rebote = Math.abs(Math.sin(((k - DADO.caida) / (1 - DADO.caida)) * VUELTA)) * DADO.rebote * (1 - k);
      malla.position.y = _dadoCae.y + (caida < 1 ? (1 - caida) * DADO.altura : rebote);
      const falta = 1 - k;
      malla.quaternion.copy(_caraFinal).multiply(_giro.setFromEuler(_vueltas.set(falta * DADO.vueltas[0], falta * DADO.vueltas[1], falta * DADO.vueltas[2])));
    });
    J.son.fx('tic');
    J.part.emite(malla.position, CONFETI.dado);
    J.hud.aviso('¡' + sale + '!', 'oro');
    await J.espera(DURA.dadoALaVista * ritmo);
    malla.visible = false;
    return sale;
  }

  /** Camina `pasos` casillas (hacia atrás si son negativos), de una en una, y se detiene si llega a la meta. */
  async function camina(jugador, pasos) {
    const criatura = jugador.criatura, posicion = criatura.g.position, sentido = Math.sign(pasos);
    jugador.enCamino = true;
    for (let dados = 0; dados < Math.abs(pasos) && jugador.casilla !== META; dados++) {
      const siguiente = Math.max(0, Math.min(META, jugador.casilla + sentido));
      if (siguiente === jugador.casilla) break;
      _origen.copy(posicion);
      _destino.copy(lugares[siguiente]);
      const largo = _origen.distanceTo(_destino) > SALTO.esLargoDesde;
      await J.anima((largo ? DURA.pasoLargo : DURA.paso) * ritmo, (k) => {
        posicion.lerpVectors(_origen, _destino, k);
        levanta(jugador, Math.sin(k * Math.PI) * (largo ? SALTO.largo : SALTO.corto));
      });
      criatura.apretar(0.7);
      jugador.casilla = siguiente;
      interfaz.seMovieron();
      J.son.nota(523 + (siguiente % 8) * 40, 0, 0.08, 'triangle', 0.07);
      brillos.enciende(lugares[siguiente]);
    }
    jugador.enCamino = false;
    acomoda();
  }

  /** Vuela en arco hasta otra casilla: así se cruza un atajo y así se cae por un resbalón. */
  async function vuela(jugador, hasta) {
    const posicion = jugador.criatura.g.position, suelo = posicion.y, adelanta = hasta > jugador.casilla;
    const cima = posicion.clone().add(lugares[hasta]).multiplyScalar(0.5 * (1 - VUELO.haciaElCentro)).setY(VUELO.alto);
    const arco = new THREE.QuadraticBezierCurve3(posicion.clone(), cima, lugares[hasta].clone());
    const estela = adelanta ? CONFETI.atajo : CONFETI.resbalon;
    let chispasDadas = 0;
    jugador.enCamino = true;
    J.son.fx(adelanta ? 'brillo' : 'mal');
    await J.anima(DURA.vuelo * ritmo, (k) => {
      arco.getPoint(k, _punto);
      posicion.set(_punto.x, suelo, _punto.z);
      levanta(jugador, _punto.y - suelo);
      if (k * VUELO.chispas < chispasDadas) return;
      chispasDadas++;
      J.part.emite(_punto.setY(_punto.y + VUELO.sobreElPie), estela);
    });
    levanta(jugador, 0);
    jugador.casilla = hasta;
    interfaz.seMovieron();
    jugador.enCamino = false;
    acomoda();
  }

  // ------------------------------------------------------------ lo que pasa en cada casilla
  const tarjeta = (jugador, contenido, dura = DURA.tarjeta) => interfaz.tarjeta(contenido, jugador.soyYo ? dura.mia : dura.ajena);
  /** Como `tarjeta`, pero más breve: anuncia un movimiento que se ve enseguida. */
  const anuncia = (jugador, contenido) => interfaz.tarjeta(contenido, (jugador.soyYo ? DURA.tarjeta.mia : DURA.tarjeta.ajena) * ANTES_DE_MOVERSE);
  /** El nombre de un rival antes del título de su tarjeta; en las del jugador no hace falta. */
  const de = (jugador) => (jugador.soyYo ? '' : jugador.nombre + ': ');
  const sobre = (jugador) => _punto.copy(jugador.criatura.g.position).setY(SOBRE_LA_CABEZA);
  const tierraDe = (jugador) => casillas[jugador.casilla].tierra.nombre;

  /** Cada tipo de casilla, con lo que le pasa a quien cae en ella. Si devuelve 'otra', el jugador vuelve a tirar. */
  const AL_CAER = {
    async mas(jugador) {
      const gana = eligeDe(GANANCIAS), tierra = tierraDe(jugador);
      cambiaLaBolsa(jugador, gana);
      J.son.fx('punto');
      J.part.emite(sobre(jugador), CONFETI.bolsa);
      const texto = jugador.soyYo
        ? eligeDe(['Encontraste una bolsita brillante en ' + tierra + '.', 'Alguien de ' + tierra + ' te dio una propina.', 'Ganaste un concurso en ' + tierra + '.'])
        : 'Encontró una bolsita brillante en ' + tierra + '.';
      await tarjeta(jugador, { icono: '💰', titulo: de(jugador) + '+' + numero(gana) + ' Mitopuntos', texto });
    },
    async menos(jugador) {
      const pierde = Math.min(jugador.bolsa, eligeDe(PERDIDAS)), tierra = tierraDe(jugador);
      cambiaLaBolsa(jugador, -pierde);
      J.son.fx('mal');
      if (!pierde) {
        await tarjeta(jugador, { icono: '💸', titulo: de(jugador) + (jugador.soyYo ? '¡Uf, te salvaste!' : '¡Uf, se salvó!'), texto: 'La bolsa estaba vacía y no se perdió nada.' });
        return;
      }
      const texto = jugador.soyYo
        ? eligeDe(['Un viento travieso se llevó unas monedas en ' + tierra + '.', 'Compraste un recuerdo carísimo en ' + tierra + '.', 'Se te cayeron unas monedas en ' + tierra + '.'])
        : 'Un viento travieso se llevó unas monedas en ' + tierra + '.';
      await tarjeta(jugador, { icono: '💸', titulo: de(jugador) + '−' + numero(pierde) + ' Mitopuntos', texto });
    },
    async regalo(jugador) {
      jugador.comidas++;
      J.son.fx('brillo');
      J.part.emite(sobre(jugador), CONFETI.regalo);
      await tarjeta(jugador, { icono: '🎁', titulo: de(jugador) + '¡Un regalo!', texto: jugador.soyYo ? 'Una comida rica para tu mochila.' : 'Recibió una comida.' });
    },
    async objeto(jugador) {
      const rareza = rarezaDeUnObjeto();
      jugador.objetos.push(rareza);
      J.son.fx('fanfarria');
      J.part.emite(sobre(jugador), CONFETI.objeto);
      const texto = jugador.soyYo ? 'Un accesorio misterioso de rareza «' + rareza + '». Lo verás en tu mochila al terminar.' : 'Encontró un accesorio.';
      await tarjeta(jugador, { icono: '💎', titulo: de(jugador) + 'Objeto ' + rareza.toLowerCase(), texto }, DURA.tarjetaDeObjeto);
    },
    async avanza(jugador) {
      const pasos = pasosDeAvance();
      await anuncia(jugador, { icono: '⏩', titulo: de(jugador) + 'Avanza ' + pasos, texto: 'Un camino secreto de ' + tierraDe(jugador) + '.' });
      await camina(jugador, pasos);
    },
    async retrocede(jugador) {
      const pasos = pasosDeRetroceso();
      await anuncia(jugador, { icono: '⏪', titulo: de(jugador) + 'Retrocede ' + pasos, texto: jugador.soyYo ? 'Olvidaste algo y regresas por él.' : 'Olvidó algo y regresa por él.' });
      await camina(jugador, -pasos);
    },
    async atajo(jugador) {
      const salto = saltos[jugador.casilla];
      await anuncia(jugador, { icono: '🌈', titulo: de(jugador) + '¡Atajo!', texto: (jugador.soyYo ? salto.texto : 'Toma un atajo') + ' hasta la casilla ' + (salto.a + 1) + '.' });
      await vuela(jugador, salto.a);
    },
    /** El atajo que solo se abre con un 6 exacto en el dado. */
    async atajo6(jugador) {
      if (jugador.dado === 6) { await AL_CAER.atajo(jugador); return; }
      J.son.fx('tic');
      await anuncia(jugador, { icono: '🌉', titulo: de(jugador) + 'El puente está cerrado', texto: saltos[jugador.casilla].siEstaCerrado });
    },
    async resbalon(jugador) {
      const salto = saltos[jugador.casilla];
      await anuncia(jugador, { icono: '🍌', titulo: de(jugador) + '¡Resbalón!', texto: (jugador.soyYo ? salto.texto : 'Resbala') + ' hasta la casilla ' + (salto.a + 1) + '.' });
      await vuela(jugador, salto.a);
    },
    async tormenta(jugador) {
      jugador.pierdeTurno = true;
      J.son.fx('mal');
      m.sacude(0.25);
      J.part.emite(sobre(jugador), CONFETI.tormenta);
      await tarjeta(jugador, { icono: '⛈️', titulo: de(jugador) + 'Tormenta', texto: (jugador.soyYo ? 'Pierdes' : 'Pierde') + ' el siguiente turno mientras pasa la lluvia.' });
    },
    async estrella(jugador) {
      J.son.fx('brillo');
      await anuncia(jugador, { icono: '⭐', titulo: de(jugador) + '¡Estrella!', texto: jugador.soyYo ? 'Tira el dado otra vez.' : 'Tira el dado otra vez.' });
      return 'otra';
    },
    async duelo(jugador) {
      const otros = jugadores.filter((otro) => otro !== jugador), enCarrera = otros.filter((otro) => !otro.lugar);
      const rival = eligeDe(enCarrera.length ? enCarrera : otros);
      await anuncia(jugador, { icono: '🎲', titulo: de(jugador) + 'Duelo contra ' + (rival.soyYo ? 'ti' : rival.nombre), texto: 'Gana quien saque más en el dado.' });
      const [suDado, elDelRival] = tiraElDuelo();
      const gana = suDado > elDelRival ? jugador : rival, pierde = gana === jugador ? rival : jugador;
      cambiaLaBolsa(gana, DUELO.gana);
      cambiaLaBolsa(pierde, -DUELO.pierde);
      J.son.fx(gana.soyYo ? 'gana' : 'mal');
      const texto = gana.soyYo
        ? '¡Ganaste el duelo! +' + numero(DUELO.gana) + ' Mitopuntos'
        : gana.nombre + ' gana el duelo' + (pierde.soyYo ? ' y pierdes ' + numero(DUELO.pierde) + ' Mitopuntos.' : '.');
      await tarjeta(jugador, { icono: '⚔️', titulo: suDado + ' contra ' + elDelRival, texto });
    },
    /** La ruleta escoge otra casilla y se juega enseguida. */
    async ruleta(jugador) {
      const sale = Math.floor(Math.random() * OPCIONES_DE_LA_RULETA.length);
      await interfaz.ruleta(de(jugador) + '¡Ruleta!', sale, jugador.soyYo ? DURA.ruleta.mia : DURA.ruleta.ajena);
      return AL_CAER[OPCIONES_DE_LA_RULETA[sale]](jugador);
    },
  };

  // ------------------------------------------------------------ la meta y el cofre
  /**
   * El premio del cofre para quien llegó en ese lugar. Lo sortea el portal, que además sabe si hoy ya se cobró;
   * suelto (demostración) se sortea aquí. Si el portal no contesta, no hay premio y se dice.
   * @returns {Promise<{ premio: number, hoy: boolean, fuente: string }>}
   */
  function pideElPremio(lugar) {
    if (!enPortal) return Promise.resolve({ premio: premioDelCofre(lugar), hoy: true, fuente: 'demo' });
    return new Promise((resuelve) => {
      const termina = (respuesta) => { removeEventListener('message', alRecibir); resuelve(respuesta); };
      function alRecibir(evento) {
        if (!J.viva) { removeEventListener('message', alRecibir); return; }
        const datos = evento.data || {};
        if (evento.source !== window.parent || evento.origin !== location.origin || datos.tipo !== 'premioTablero') return;
        termina({ premio: PREMIOS_DEL_COFRE.includes(+datos.premio) ? +datos.premio : 0, hoy: !!datos.hoy, fuente: datos.fuente || 'portal' });
      }
      addEventListener('message', alRecibir);
      window.parent.postMessage({ tipo: 'premioTablero', lugar }, location.origin);
      J.luego(ESPERA_DEL_PORTAL, () => termina({ premio: 0, hoy: false, fuente: 'sin-respuesta' }));
    });
  }

  /** Las monedas que saltan del cofre al abrirse. */
  function saltanMonedas() {
    const GRAVEDAD = 14, GIRO = 8, SUELO = 0.3;
    for (let i = 0; i < COFRE.monedas; i++) {
      const moneda = ficha(0.32), velocidad = new THREE.Vector3(azar(-3, 3), azar(6, 9), azar(-3, 3));
      moneda.position.copy(cofre.position).setY(1.4);
      escena.add(moneda);
      m.agrega({
        update(dt) {
          velocidad.y -= GRAVEDAD * dt;
          moneda.position.addScaledVector(velocidad, dt);
          moneda.rotation.x += dt * GIRO;
          if (moneda.position.y > SUELO) return true;
          moneda.removeFromParent();
          return false;
        },
      });
    }
  }

  /** El jugador llegó: se abre el Cofre del Gran Árbol y termina la partida. */
  async function abreElCofre(lugar) {
    interfaz.quita();   // ya nadie más tira: la pantalla es del cofre
    J.son.alto();
    J.son.fx('fanfarria');
    await interfaz.tarjeta({ icono: '🏁', titulo: '¡Llegaste a la meta ' + EN_QUE_LUGAR[lugar] + '!', texto: 'El Cofre del Gran Árbol se abre…' }, DURA.llegoYo);
    const resultado = await pideElPremio(lugar);
    const tarjetaDelCofre = interfaz.cofre();

    // Las luces recorren los cinco premios, cada vez más despacio, y se detienen en el que tocó.
    const cual = PREMIOS_DEL_COFRE.indexOf(resultado.premio), luces = 3 * PREMIOS_DEL_COFRE.length + Math.max(0, cual);
    for (let luz = 0; luz <= luces; luz++) {
      const premioEncendido = luz % PREMIOS_DEL_COFRE.length;
      tarjetaDelCofre.ilumina(premioEncendido);
      J.son.nota(660 + premioEncendido * 80, 0, 0.06, 'square', 0.05);
      await J.espera((DURA.luzDelCofre + luz * DURA.luzDelCofreSeFrena) * ritmo);
    }
    if (cual < 0) tarjetaDelCofre.ilumina(-1);
    tarjetaDelCofre.abre();
    if (cofre) {
      cofre.userData.abre();
      await J.anima(DURA.cofreSeAbre * ritmo, (k) => cofre.scale.setScalar(COFRE.tamano * (1 + Math.sin(k * Math.PI) * COFRE.late)));
    }
    if (resultado.hoy) {
      J.son.fx('gana');
      J.part.emite(_punto.copy(lugares[META]).setY(2), CONFETI.cofre);
      m.sacude(0.2);
      if (cofre) saltanMonedas();
      tarjetaDelCofre.dice('¡Ganaste <strong class="cofre-gana">' + numero(resultado.premio) + '</strong> Mitopuntos del cofre, más ' + numero(yo.bolsa) + ' de tu bolsa!');
    } else if (resultado.fuente === 'sin-respuesta') {
      tarjetaDelCofre.dice('No se pudo abrir el cofre esta vez. Inténtalo de nuevo desde el portal.');
    } else {
      tarjetaDelCofre.dice('Hoy ya abriste el cofre con premio. Esta partida fue de práctica: vuelve mañana por tu premio.');
    }
    // Solo cuenta lo de una partida con premio: el portal entrega el cofre, la bolsa, las comidas y los objetos.
    const cuenta = resultado.hoy;
    J.extraFin = {
      tablero: {
        premio: cuenta ? resultado.premio : 0, bolsa: cuenta ? yo.bolsa : 0, lugar,
        objetos: cuenta ? yo.objetos : [], comidas: cuenta ? yo.comidas : 0, fuente: resultado.fuente,
      },
    };
    publico.tablero = J.extraFin.tablero;
    await J.espera(DURA.cofreALaVista * ritmo);
    tarjetaDelCofre.quita();
    // Las fichas flotantes solo servían para jugar: sin ellas, la cámara del cierre y la foto quedan limpias.
    for (const fichaFlotante of fichas) if (fichaFlotante) fichaFlotante.visible = false;
    J.puntos = yo.bolsa;
    J.fin('meta');
  }

  // ------------------------------------------------------------ la partida, turno por turno
  let aQuienSigue = null;   // a quién sigue la cámara; antes del primer turno, a nadie

  /** Un turno: tirar, caminar y jugar la casilla. Con estrellas se repite, hasta el tope de tiros. */
  async function juegaSuTurno(jugador) {
    for (let tiros = 0; tiros < TIROS_POR_TURNO && jugador.casilla !== META; tiros++) {
      if (jugador.soyYo) await interfaz.esperaElDado(); else await J.espera(DURA.antesDeUnRival * ritmo);
      jugador.dado = await tiraDado(jugador);
      await camina(jugador, jugador.dado);
      if (jugador.casilla === META) return;
      const alCaer = AL_CAER[casillas[jugador.casilla].tipo];
      if (!alCaer || (await alCaer(jugador)) !== 'otra') return;
    }
  }

  async function partida() {
    J.hud.centro(PRESENTACION);
    await J.espera(DURA.presentacion * ritmo);
    J.hud.centro('');
    let yaLlegaron = 0;
    for (let turno = 0; !J.terminado; turno++) {
      const jugador = jugadores[turno % jugadores.length];
      if (jugador.lugar) continue;
      publico.turnos = turno + 1;
      interfaz.turnoDe(jugador);
      aQuienSigue = jugador;
      if (jugador.pierdeTurno) {
        jugador.pierdeTurno = false;
        await tarjeta(jugador, { icono: '🌧️', titulo: jugador.soyYo ? 'Pierdes este turno' : jugador.nombre + ' pierde el turno', texto: 'La tormenta sigue…' }, DURA.turnoPerdido);
        continue;
      }
      await juegaSuTurno(jugador);
      if (jugador.casilla !== META) continue;
      jugador.lugar = ++yaLlegaron;
      interfaz.turnoDe(jugador);
      if (jugador.soyYo) { await abreElCofre(jugador.lugar); return; }
      await interfaz.tarjeta({ icono: '🏁', titulo: jugador.nombre + ' llegó a la meta', texto: '¡Todavía puedes llegar!' }, DURA.llegaUnRival);
    }
  }

  // ------------------------------------------------------------ cámara
  m.camara.position.set(...CAMARA.alEmpezar);
  m.camara.lookAt(0, 0, 0);
  const mira = new THREE.Vector3();

  function mueveLaCamara(dt, tiempo) {
    if (aQuienSigue) {
      const pie = aQuienSigue.criatura.g.position;
      const { altura, atras, adelante, vaiven, ritmo: ritmoDelVaiven } = m.camara.aspect < 1 ? CAMARA.dePie : CAMARA.deCerca;
      _aDondeMirar.set(pie.x, pie.y, pie.z - adelante);
      _tripode.set(pie.x + Math.sin(tiempo * ritmoDelVaiven) * vaiven, pie.y + altura, pie.z + atras);
    } else {
      const { radio, altura, ritmo: ritmoDeLaVuelta } = CAMARA.deLejos;
      _aDondeMirar.set(0, 0, 0);
      _tripode.set(Math.sin(tiempo * ritmoDeLaVuelta) * radio, altura, Math.cos(tiempo * ritmoDeLaVuelta) * radio);
    }
    m.camara.position.lerp(_tripode, 1 - Math.exp(-CAMARA.sigue * dt));
    mira.lerp(_aDondeMirar, 1 - Math.exp(-CAMARA.mira * dt));
    m.camara.lookAt(mira);
    // La sombra solo cubre lo que se está viendo: el sol va con la mirada.
    if (m.sol) {
      m.sol.position.copy(mira).add(DESDE_EL_SOL);
      m.sol.target.position.copy(mira);
    }
  }

  return {
    empieza() {
      partida().catch((error) => { console.error(error); publico.errorJs = String(error && error.message); });
    },
    update(dt, tiempo) {
      brillos.update(dt);
      const haciaSuSitio = 1 - Math.exp(-SE_ACOMODA * dt);
      for (const jugador of jugadores) if (!jugador.enCamino) jugador.criatura.g.position.lerp(jugador.sitio, haciaSuSitio);
      for (const fichaFlotante of fichas) {
        if (!fichaFlotante || !fichaFlotante.visible) continue;
        fichaFlotante.position.y = FICHA.altura + Math.sin(tiempo * FICHA.ritmo + fichaFlotante.userData.fase) * FICHA.vaiven;
        fichaFlotante.quaternion.copy(m.vista.quaternion);
      }
      mueveLaCamara(dt, tiempo);
    },
  };
}
