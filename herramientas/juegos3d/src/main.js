// Mitopía · arranque de un juego 3D y ciclo de sus partidas.
//
// La página vive dentro del portal (o suelta, con ?demo). Protocolo con quien la aloja:
//   juego → «listo»  cada vez que una partida está por empezar (el portal contesta «jugar» la primera vez)
//   portal → «jugar» con la criatura (`pet`), su retrato (`img`), su nivel de vínculo (`vinculo`, de 1 a 6), su
//            talento de hoy (`talento`), si el jugador pidió entrar sin él (`sinTalento`) y cuánto le queda a su medidor del día
//            y si hoy el premio es doble (`medidor`: { queda, por }, en Mitopuntos; ver medidor.js)
//   juego → «fin»    al terminar, con puntos, Mitopuntos y el talento que contó en la partida ('' si ninguno)
//            La Escalada agrega `escalada`: { dia, pisos, registro }, lo que el servidor repite para validarla.
//   portal → «medidor» después de cada «fin», con lo que le queda al medidor (`queda`) ya pagada esa partida
// Un nivel de Aventura: el portal agrega a «jugar» `aventura`: { tierra, nivel } y el juego contesta en «fin» con
//            `aventura`: { tierra, nivel, estrellas }; los Mitopuntos de un nivel los da el portal, por estrella nueva.
// Demo: ?j=<juego>&demo y, a gusto, mudo, rapido, esp, vin, sintalento, dur (segundos), nivel (<tierra>-<número>, un
//       nivel de Aventura) y, en la Escalada, dia (AAAA-MM-DD) u orden (juegos separados por comas).
// Estados de una partida: preparando → intro (portada viva) → jugando ⇄ pausa → fin → otra partida.
import { Motor, espera } from './nucleo.js';
import { texCriatura } from './kit.js';
import { tomaFoto } from './motor/foto.js';
import { creaMedidor } from './medidor.js';
import { creaPartida } from './partida.js';
import { nivelDeAventura } from './aventura/nivel.js';

const JUEGOS = {
  vuelohada: () => import('./juegos/vuelohada.js'), memoplaza: () => import('./juegos/memoplaza.js'), rebotecoco: () => import('./juegos/rebotecoco.js'),
  trineo: () => import('./juegos/trineo.js'), patinaje: () => import('./juegos/patinaje.js'), juguetes: () => import('./juegos/juguetes.js'),
  lava: () => import('./juegos/lava.js'), vagoneta: () => import('./juegos/vagoneta.js'), meteoritos: () => import('./juegos/meteoritos.js'),
  nado: () => import('./juegos/nado.js'), coro: () => import('./juegos/coro.js'), rebotelago: () => import('./juegos/rebotelago.js'),
  calaveritas: () => import('./juegos/calaveritas.js'), fantasmas: () => import('./juegos/fantasmas.js'), espiritus: () => import('./juegos/espiritus.js'),
  guardianes: () => import('./juegos/guardianes.js'), ascenso: () => import('./juegos/ascenso.js'), luciernagas: () => import('./juegos/luciernagas.js'),
  petalos: () => import('./juegos/petalos.js'), ritmo: () => import('./juegos/ritmo.js'), torre: () => import('./juegos/torre.js'),
  pelota: () => import('./juegos/pelota.js'), saltos: () => import('./juegos/saltos.js'), coco: () => import('./juegos/coco.js'),
  memorama: () => import('./juegos/memorama.js'), asteroides: () => import('./juegos/asteroides.js'), dunas: () => import('./juegos/dunas.js'),
  tablero: () => import('./tablero/tablero.js'),
  escalada: () => import('./escalada/escalada.js'),
  dueloisla: () => import('./aventura/duelo-isla.js'), dueloaurora: () => import('./aventura/duelo-aurora.js'), duelocaldera: () => import('./aventura/duelo-caldera.js'),
  duelocoralina: () => import('./aventura/duelo-coralina.js'), duelocempasuchil: () => import('./aventura/duelo-cempasuchil.js'), duelodraco: () => import('./aventura/duelo-draco.js'),
  duelodulce: () => import('./aventura/duelo-dulce.js'), dueloheroes: () => import('./aventura/duelo-heroes.js'), duelooasis: () => import('./aventura/duelo-oasis.js'),
};

const DURACION_DE_PORTADA = 3400; // milisegundos que se ve el título sobre el escenario (un toque lo salta)
const ESPERA_ANTES_DE_LA_FOTO = 1200;
const NOTA_DE_VISITA = 'Juegas de visita. Crea tu cuenta gratis para ganar Mitopuntos y guardar tus récords.';
const NOTA_DE_NIVEL = 'Cada estrella nueva te da Mitopuntos.';
const NOTA_DE_NIVEL_DE_VISITA = 'Juegas de visita. Crea tu cuenta gratis para guardar tus estrellas.';
const NIVEL_EN_LA_DIRECCION = /^([a-z]+)-(\d+)$/;   // ?nivel=isla-3
const ORDINAL_DE_LA_ESTRELLA = ['primera', 'segunda', 'tercera'];

const parametros = new URLSearchParams(location.search);
const id = JUEGOS[parametros.get('j')] ? parametros.get('j') : 'trineo';
const enPortal = window.parent !== window && !parametros.has('demo');

/** Lo que leen las pruebas automáticas. */
const publico = (window.__mj = { estado: 'cargando', fin: null, error: null, errorJs: null });

function avisaAlPortal(mensaje) {
  if (!enPortal) return;
  try { window.parent.postMessage(mensaje, location.origin); } catch (error) { /* el portal ya no está */ }
}

/** Espera el mensaje «jugar» del portal, con la criatura del jugador. Suelto (demo) se juega con una de muestra. */
function esperaJugar() {
  if (!enPortal) {
    const mudo = parametros.has('mudo');
    return Promise.resolve({
      tipo: 'jugar', juego: id, pet: { species: parametros.get('esp') || 'pelusi', name: 'Pelusi' },
      vinculo: +parametros.get('vin') || 1, sinTalento: parametros.has('sintalento'), sonido: !mudo, musica: !mudo,
    });
  }
  return new Promise((resuelve) => {
    addEventListener('message', function alRecibir(evento) {
      const datos = evento.data || {};
      if (evento.source !== window.parent || evento.origin !== location.origin || datos.tipo !== 'jugar') return;
      removeEventListener('message', alRecibir);
      resuelve(datos);
    });
    avisaAlPortal({ tipo: 'listo' });
  });
}

/** Después de cada partida el portal dice cuánto le queda al medidor del día: su cuenta es la que vale. */
function sigueAlPortal(medidor) {
  if (!enPortal) return;
  addEventListener('message', (evento) => {
    const datos = evento.data || {};
    if (evento.source === window.parent && evento.origin === location.origin && datos.tipo === 'medidor') medidor.ponAlDia(datos);
  });
}

/** Lo que la tarjeta final de un nivel dice de la estrella que sigue a las `ganadas`. */
function loQuePideLaSiguiente(nivel, ganadas) {
  if (ganadas === 0) return 'La primera estrella se gana al lograr la meta.';
  const puntos = nivel.puntosDeLaSiguiente(ganadas);
  if (puntos == null) return '¡Las tres estrellas de este nivel!';
  return 'La ' + ORDINAL_DE_LA_ESTRELLA[ganadas] + ' estrella pide ' + puntos.toLocaleString('es-MX') + ' puntos.';
}

/** El nivel de Aventura que se pidió jugar: lo dice el portal en «jugar» o, en la demostración, la dirección. */
function nivelPedido(datos) {
  if (enPortal) return datos.aventura || null;
  const escrito = NIVEL_EN_LA_DIRECCION.exec(parametros.get('nivel') || '');
  return escrito ? { tierra: escrito[1], nivel: +escrito[2] } : null;
}

/**
 * Lo que la demostración y las pruebas le pueden pedir a un juego hecho de otros juegos (la Escalada). Dentro del
 * portal no vale nada de esto: ahí todos juegan con las mismas reglas.
 */
function opcionesDeDemostracion() {
  return {
    rapido: parametros.has('rapido'),
    duracion: parametros.has('dur') ? +parametros.get('dur') : null,
    dia: parametros.get('dia'),
    orden: parametros.has('orden') ? parametros.get('orden').split(',').filter((juego) => JUEGOS[juego]) : null,
  };
}

/**
 * El juego no puede seguir. Dentro del portal lo explica el portal, con «Reintentar» y «Volver al mapa» (ver
 * herramientas/avisos-y-errores); suelto, esta tarjeta.
 */
function falla(texto) {
  avisaAlPortal({ tipo: 'falla', texto });
  const caja = document.getElementById('cargando');
  caja.hidden = false;
  caja.innerHTML = '<div class="tarjeta"><b>¡Ups!</b><p></p><button>Intentar otra vez</button></div>';
  caja.querySelector('p').textContent = texto;
  caja.querySelector('button').onclick = () => location.reload();
  publico.error = texto;
}

/**
 * Lleva las partidas sucesivas de un juego: la primera y cada «Jugar otra vez».
 * Con `nivel` (ver aventura/nivel.js) cada partida es ese nivel de Aventura: pista fija, meta y estrellas.
 * `medidor` (ver medidor.js) dice cuánto del premio de cada partida admite el medidor del día.
 */
class Sesion {
  constructor(motor, modulo, datos, texPet, medidor, nivel = null) {
    this.m = motor;
    this.modulo = modulo;
    this.meta = modulo.meta || {};
    this.datos = datos;
    this.texPet = texPet;
    this.medidor = medidor;
    this.nivel = nivel;
    this.J = null;
    this.logica = null;
    this.turno = 0; // cada partida tiene su turno: lo que una anterior dejó a medias se descarta
    this.foto = null;
    motor.alPedirPausa = () => this.pausa();
    motor.alFallar = () => { if (publico.estado !== 'fin') falla('El juego tuvo un problema. Vuelve a intentarlo.'); motor.alFallar = null; };
  }

  estado(nombre) { publico.estado = nombre; }

  /** Lógica de cada cuadro: primero la partida (reloj, temporizadores) y luego el juego. */
  cuadro(dt, tiempo) {
    if (!this.J || !this.logica) return;
    this.J.avanza(dt);
    if (this.logica.update) this.logica.update(dt, tiempo);
  }

  async nueva() {
    const m = this.m, meta = this.meta, nivel = this.nivel;
    const turno = ++this.turno, sigue = () => turno === this.turno;
    const esLaPrimera = turno === 1;
    if (this.J) this.J.cancela();
    this.logica = null;
    if (!esLaPrimera) {
      m.limpia();
      if (this.foto) { URL.revokeObjectURL(this.foto); this.foto = null; }
      avisaAlPortal({ tipo: 'listo' }); // el portal vuelve a cronometrar la partida
    }
    this.estado('preparando');
    publico.fin = null;

    const J = creaPartida({
      id, motor: m, datos: this.datos, modulo: this.modulo, texPet: this.texPet,
      duracion: nivel ? nivel.segundos : parametros.has('dur') ? +parametros.get('dur') : null,
      reto: nivel ? nivel.reto : null,
      nivel: nivel ? nivel.pista : null,
      alTerminar: (resultado) => this.termina(J, resultado, sigue),
    });
    this.J = publico.J = J;
    let logica;
    try { logica = await this.modulo.iniciar(J); } catch (error) { console.error(error); falla('No se pudo preparar el juego.'); return; }
    if (!sigue()) return;
    this.logica = logica || {};
    m.hud.puntos(0);
    m.hud.sinPuntos(meta.sinPuntos === true);
    if (J.vidas != null) m.hud.vidas(J.vidas, meta.vidas);
    m.hud.tiempo(J.restante);
    m.hud.talento(J.talento.grado > 0 ? J.talento.ficha : null);
    document.getElementById('cargando').hidden = true;

    if (!meta.sinIntro) {
      this.estado('intro');
      m.cine.enfoca();
      if (nivel) m.hud.portada('Nivel ' + nivel.numero + ' · ' + nivel.titulo, nivel.di, J.talento.loQueHace());
      else m.hud.portada(meta.titulo, meta.ayuda, J.talento.loQueHace());
      const toque = new Promise((resuelve) => m.ent.on((evento) => { if (evento.tipo === 'toque' || evento.tipo === 'tecla') resuelve(); }));
      await Promise.race([espera(parametros.has('rapido') ? 200 : DURACION_DE_PORTADA), toque]);
      if (!sigue()) return;
      m.hud.portada('');
      m.cine.suelta();
      await m.hud.cuenta(m.son, sigue);
      if (!sigue()) return;
    }
    if (nivel) m.hud.reto(nivel.di, { conPuntos: true });
    J.jugando = true;
    this.estado('jugando');
    m.hud.botonDePausa(true, () => this.pausa());
    if (meta.musica) m.son.tema(meta.musica);
    if (this.logica.empieza) this.logica.empieza();
  }

  pausa() {
    const m = this.m;
    if (publico.estado !== 'jugando' || m.pausa) return;
    m.pausa = true;
    this.estado('pausa');
    m.hud.menuDePausa({ ...m.ajustes }, {
      continuar: () => this.continua(),
      reiniciar: () => this.nueva(),
      cambia: (ajustes) => m.cambiaAjustes(ajustes),
    });
  }

  continua() {
    if (!this.m.pausa) return;
    this.m.hud.cierraMenu();
    this.m.pausa = false;
    this.estado('jugando');
    this.m.canvas.focus();
  }

  /** Cierre de cine: la criatura celebra (o se entristece), la cámara se le acerca y sale la tarjeta con su foto. */
  async termina(J, resultado, sigue) {
    const m = this.m, meta = this.meta, nivel = this.nivel;
    const { motivo, puntos, mitopuntos } = resultado;
    // Un nivel se gana por su meta; una partida normal que llega al final del reloj también está completa.
    const loLogro = nivel ? resultado.reto.logrado : motivo === 'meta', completo = loLogro || (!nivel && motivo === 'tiempo');
    const estrellas = nivel ? nivel.estrellas({ logrado: loLogro, puntos }) : null;
    publico.fin = nivel ? { puntos, mitopuntos: 0, estrellas } : { puntos, mitopuntos };
    this.estado('fin');
    m.son.alto();
    m.son.fx(loLogro ? 'gana' : 'fin');
    m.hud.botonDePausa(false);
    m.hud.racha(0);
    m.hud.ayuda('');      // la indicación de cómo jugar no acompaña al cierre
    if (nivel) { m.hud.reto(''); m.hud.extra(''); }

    const estrella = J.protagonista;
    if (estrella) {
      const pecho = estrella.g.position.clone();
      pecho.y += estrella.alturaY + estrella.alto * 0.55;
      m.cine.enfoca({ centro: pecho, radio: Math.max(3.2, estrella.alto * 2.6), altura: estrella.alto * 0.35, vaiven: 0.4, ritmo: 0.9 });
      if (completo) { estrella.celebra(); m.particulas.confeti(pecho); m.cine.vibra(60); } else estrella.triste();
    }
    await espera(parametros.has('rapido') ? 150 : ESPERA_ANTES_DE_LA_FOTO);
    if (!sigue()) return;
    const renglon = meta.sinPuntos ? 'Mitopía' : puntos.toLocaleString('es-MX') + ' puntos';
    this.foto = estrella ? await new Promise((resuelve) => { m.alDibujar = (lienzo) => tomaFoto(lienzo, { titulo: meta.titulo || '', renglon }).then(resuelve); }) : null;
    if (!sigue()) return;

    const deVisita = this.datos.visita === true;      // el portal lo dice cuando quien juega no tiene cuenta
    const talento = J.talento.grado > 0 ? J.talento.id : '';
    if (nivel) {
      m.hud.tarjetaFinal({
        titulo: loLogro ? '¡Nivel superado!' : '¡Casi! Inténtalo otra vez',
        estrellas, puntos, mitopuntos: 0,
        nota: [loQuePideLaSiguiente(nivel, estrellas), deVisita ? NOTA_DE_NIVEL_DE_VISITA : enPortal ? NOTA_DE_NIVEL : ''].filter(Boolean).join(' '),
        foto: this.foto,
      }, () => this.nueva());
      avisaAlPortal({ tipo: 'fin', juego: id, puntos, mitopuntos: 0, talento, aventura: { tierra: nivel.tierra, nivel: nivel.numero, estrellas } });
      return;
    }
    // Un premio fijo (el Cofre del Gran Tablero) no pasa por el medidor del día: lo anuncia el propio juego.
    const premio = meta.premioFijo ? { mitopuntos, hasta: false, nota: meta.notaFin || '' } : this.medidor.anuncia(mitopuntos);
    m.hud.tarjetaFinal({
      titulo: loLogro ? '¡Lo lograste!' : '¡Fin del juego!',
      puntos: meta.sinPuntos ? null : puntos,
      mitopuntos: deVisita ? 0 : premio.mitopuntos,   // de visita no hay premio que anunciar
      hasta: premio.hasta,
      nota: deVisita ? NOTA_DE_VISITA : enPortal ? premio.nota : '',
      foto: this.foto,
    }, () => this.nueva());
    avisaAlPortal({ tipo: 'fin', juego: id, puntos, mitopuntos, talento, ...resultado.extra });
  }
}

async function arranca() {
  const motor = new Motor();
  try { await motor.init(); } catch (error) {
    console.error(error);
    falla('Tu navegador no pudo encender los gráficos 3D. Prueba con Chrome, Edge, Safari o Firefox actualizados.');
    return;
  }
  publico.backend = motor.backend;
  publico.medidas = () => motor.medidas();

  const [datos, modulo] = await Promise.all([esperaJugar(), JUEGOS[id]()]);
  const sonido = motor.son;
  sonido.on = datos.sonido !== false;
  sonido.musica = datos.musica !== false;
  const botonDeSonido = document.getElementById('h-son');
  const pintaSonido = () => { botonDeSonido.textContent = sonido.on ? '♪' : '✕'; botonDeSonido.classList.toggle('apagado', !sonido.on); };
  botonDeSonido.onclick = () => { sonido.on = !sonido.on; pintaSonido(); };
  pintaSonido();

  const pedido = nivelPedido(datos), nivel = pedido ? nivelDeAventura(pedido) : null;
  if (pedido && (!nivel || nivel.juego !== id)) { falla('Ese nivel de Aventura no existe.'); return; }
  const texPet = await texCriatura(datos, datos.pet && datos.pet.species);
  const medidor = creaMedidor(datos.medidor);
  sigueAlPortal(medidor);
  // Un juego lleva sus partidas con `Sesion`; uno hecho de otros juegos (la Escalada) trae su propio director.
  const sesion = modulo.dirige
    ? modulo.dirige({
      motor, datos, texPet, medidor, juegos: JUEGOS, publico, enPortal, avisaAlPortal, falla,
      opciones: enPortal ? {} : opcionesDeDemostracion(),
    })
    : new Sesion(motor, modulo, datos, texPet, medidor, nivel);
  publico.terminar = () => sesion.J && sesion.J.fin();
  motor.bucle((dt, tiempo) => sesion.cuadro(dt, tiempo));
  await sesion.nueva();
}

addEventListener('error', (evento) => { publico.errorJs = String(evento.message); });
arranca().catch((error) => { console.error(error); falla('El juego no terminó de cargar. Vuelve a intentarlo.'); });
