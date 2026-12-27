// Mitopía · La Escalada del Gran Árbol: el director que encadena los pisos.
//
// No es un juego más: es una partida larga hecha de partidas de segundos. Cada piso es uno de los 27 juegos en
// versión relámpago, con una meta (datos/escalada.json). Las reglas (puntos, fallos, mejoras, el orden del día)
// están en reglas.js, sin motor; aquí solo se arma cada piso, se le pasa el reloj y se pintan los letreros.
//
// Se juega siempre sin talento: la tabla del día compara a todos con las mismas reglas.
// Estados (los leen las pruebas): preparando → intro → jugando ⇄ pausa → entrepisos → (mejora) → … → fin.
import { espera } from '../nucleo.js';
import { creaPartida, premioPorPuntos } from '../partida.js';
import TABLA from '../datos/escalada.json' with { type: 'json' };
import { REGLAS, anotaPiso, diaDeMitopia, eligeMejora, escaladaDelDia, nuevaEscalada, ritmoDelPiso, segundosDelPiso, tocaMejora } from './reglas.js';
import { abreElTelon, anunciaElPiso, bajaElTelon, diElResultado, letreroDeArriba, pideUnaMejora } from './letreros.js';

export const meta = {
  titulo: 'La Escalada del Gran Árbol',
  ayuda: 'Sube piso por piso: cada piso es un juego relámpago con su meta. Cada 3 pisos eliges una mejora y al tercer fallo termina la escalada.',
  factor: 10, tope: 30000,
};

/** Los pisos posibles: lo que pide cada juego. El orden alfabético hace que la baraja del día no dependa de cómo se escribió la tabla. */
const PISOS = TABLA.pisos;
export const JUEGOS_DE_LA_ESCALADA = Object.keys(PISOS).sort();

// Milisegundos de cada letrero. Con `rapido` (las pruebas) todo dura un instante.
const TIEMPOS = { portada: 3400, letrero: 1300, telonAbierto: 1300, ya: 450, resultado: 1500 };
const INSTANTE = 120;
const NOTA_DE_VISITA = 'Juegas de visita. Crea tu cuenta gratis para ganar Mitopuntos y entrar a la tabla del día.';
const superados = (n) => (n === 1 ? 'Superaste 1 piso' : 'Superaste ' + n + ' pisos');

/** El punto del mundo donde está el pecho de una criatura: ahí salta el confeti y ahí mira la cámara al final. */
function pechoDe(criatura) {
  const pecho = criatura.g.position.clone();
  pecho.y += criatura.alturaY + criatura.alto * 0.55;
  return pecho;
}

/**
 * @param {object} c lo que da el arranque (main.js):
 *   motor, datos (el mensaje «jugar» del portal), texPet, medidor (cuánto del premio admite el medidor del día; ver
 *   medidor.js), juegos ({ id: () => import(...) }), publico (lo que leen las pruebas), enPortal,
 *   avisaAlPortal(mensaje), falla(texto)
 *   opciones: { rapido (letreros de un instante), duracion (segundos de cada piso), dia ('AAAA-MM-DD'), orden (juegos
 *   en un orden fijo, en vez de la baraja del día) }: todas son para las pruebas y la demostración
 * @returns {{J: object|null, cuadro: (dt: number, tiempo: number) => void, nueva: () => Promise<void>}}
 */
export function dirige(c) {
  const m = c.motor, hud = m.hud, publico = c.publico, opciones = c.opciones || {};
  const datosSinTalento = { ...c.datos, sinTalento: true };
  const dura = (ms) => (opciones.rapido ? Math.min(ms, INSTANTE) : ms);
  const estado = (nombre) => { publico.estado = nombre; };
  let escalada = null, juegoDelPiso = null, dia = null;
  let logica = null, turno = 0;   // cada escalada tiene su turno: lo que una anterior dejó a medias se descarta

  const director = {
    J: null,

    /** Lógica de cada cuadro: primero la partida del piso (reloj, temporizadores) y luego su juego. */
    cuadro(dt, tiempo) {
      if (!director.J || !logica) return;
      director.J.avanza(dt);
      if (logica.update) logica.update(dt, tiempo);
    },

    /** Empieza una escalada desde el piso 1: la primera y cada «Jugar otra vez». */
    async nueva() {
      const esLaPrimera = turno === 0;
      const miTurno = ++turno, sigue = () => miTurno === turno;
      if (!esLaPrimera) c.avisaAlPortal({ tipo: 'listo' }); // el portal vuelve a cronometrar
      dia = opciones.dia || diaDeMitopia();
      juegoDelPiso = opciones.orden ? (piso) => opciones.orden[(piso - 1) % opciones.orden.length] : escaladaDelDia(dia, JUEGOS_DE_LA_ESCALADA);
      escalada = publico.escalada = nuevaEscalada();
      publico.fin = null;
      await sube(sigue, esLaPrimera);
    },
  };

  m.alPedirPausa = pausa;
  m.alFallar = () => { if (publico.estado !== 'fin') c.falla('El juego tuvo un problema. Vuelve a intentarlo.'); m.alFallar = null; };

  /** Deja el escenario vacío para lo que sigue; la marcha de la escalada vuelve a su lugar. */
  function despeja() {
    if (director.J) director.J.cancela();
    logica = null;
    m.limpia();
    hud.marcha(letreroDeArriba(escalada));
  }

  /** Arma y juega el piso que toca. */
  async function sube(sigue, conPortada) {
    const juego = juegoDelPiso(escalada.piso), pedido = PISOS[juego];
    estado('preparando');
    despeja();
    if (!conPortada) bajaElTelon(hud);

    let modulo;
    try { modulo = await c.juegos[juego](); } catch (error) { console.error(error); c.falla('No se pudo cargar el piso. Revisa tu conexión.'); return; }
    if (!sigue()) return;
    const titulo = (modulo.meta || {}).titulo || '';
    if (!conPortada) anunciaElPiso(hud, { titulo, di: pedido.di, escalada, telon: true });

    const J = creaPartida({
      id: juego, motor: m, datos: datosSinTalento, modulo, texPet: c.texPet,
      duracion: opciones.duracion ?? segundosDelPiso(escalada, pedido),
      reto: pedido, breve: true,
      alTerminar: (resultado) => alTerminarElPiso(J, pedido, resultado, sigue),
    });
    director.J = publico.J = J;
    const antes = performance.now();
    let delJuego;
    try { delJuego = await modulo.iniciar(J); } catch (error) { console.error(error); c.falla('No se pudo preparar el piso.'); return; }
    if (!sigue()) return;
    logica = delJuego || {};
    hud.tiempo(J.restante);
    document.getElementById('cargando').hidden = true;

    estado('intro');
    if (conPortada) {
      m.cine.enfoca();
      hud.portada(meta.titulo, meta.ayuda);
      const toque = new Promise((resuelve) => m.ent.on((evento) => { if (evento.tipo === 'toque' || evento.tipo === 'tecla') resuelve(); }));
      await Promise.race([espera(dura(TIEMPOS.portada)), toque]);
      if (!sigue()) return;
      hud.portada('');
      m.cine.suelta();
      anunciaElPiso(hud, { titulo, di: pedido.di, escalada, telon: false });
    } else {
      // El letrero se lee completo aunque el piso se haya armado en un parpadeo.
      await espera(Math.max(0, dura(TIEMPOS.letrero) - (performance.now() - antes)));
      if (!sigue()) return;
      abreElTelon(hud);
    }
    await espera(dura(TIEMPOS.telonAbierto));
    if (!sigue()) return;
    hud.centro('<div class="cuenta go">¡Ya!</div>');
    m.son.fx('go');
    await espera(dura(TIEMPOS.ya));
    if (!sigue()) return;
    hud.centro('');

    hud.reto(pedido.di);
    m.ritmo = ritmoDelPiso(escalada.piso);
    J.jugando = true;
    estado('jugando');
    hud.botonDePausa(true, pausa);
    if (J.meta.musica) m.son.tema(J.meta.musica);
    if (logica.empieza) logica.empieza();
  }

  /** El piso terminó: se anota, se dice cómo salió y se pasa a lo que sigue (mejora, otro piso o el final). */
  async function alTerminarElPiso(J, pedido, resultado, sigue) {
    const logrado = resultado.reto.logrado;
    // Un piso de aguantar siempre acaba con el reloj en cero: vale lo mismo para todos.
    const sobra = pedido.tipo === 'sinChocar' ? REGLAS.sobraPorAguantar : resultado.reto.sobra;
    const { puntos, conEscudo } = anotaPiso(escalada, { logrado, sobra });
    m.ritmo = 1;
    estado('entrepisos');
    m.son.alto();
    m.son.fx(logrado ? 'gana' : 'fin');
    hud.botonDePausa(false);
    hud.racha(0);
    hud.ayuda('');
    hud.reto('');
    hud.marcha(letreroDeArriba(escalada));

    const estrella = J.protagonista;
    if (estrella && logrado) {
      estrella.celebra();
      m.particulas.confeti(pechoDe(estrella));
      m.cine.vibra(60);
    } else if (estrella) estrella.triste();
    diElResultado(hud, { logrado, puntos, conEscudo, escalada });
    await espera(dura(TIEMPOS.resultado));
    if (!sigue()) return;

    if (escalada.terminada) { termina(J); return; }
    if (tocaMejora(escalada)) {
      despeja();
      estado('mejora');
      const mejora = await pideUnaMejora(hud, escalada);
      if (!sigue()) return;
      eligeMejora(escalada, mejora);
      m.son.fx('brillo');
    }
    await sube(sigue, false);
  }

  /** La tarjeta final, sobre el último piso, y el aviso al portal con el registro que valida el servidor. */
  function termina(J) {
    const puntos = escalada.puntos, mitopuntos = premioPorPuntos(puntos, meta);
    const deVisita = c.datos.visita === true;   // el portal lo dice cuando quien juega no tiene cuenta
    publico.fin = { puntos, mitopuntos, pisos: escalada.logrados };
    estado('fin');
    const estrella = J.protagonista;
    if (estrella) m.cine.enfoca({ centro: pechoDe(estrella), radio: Math.max(3.2, estrella.alto * 2.6), altura: estrella.alto * 0.35, vaiven: 0.4, ritmo: 0.9 });
    const premio = c.medidor.anuncia(mitopuntos);
    hud.tarjetaFinal({
      titulo: '¡Fin de la escalada!',
      detalle: superados(escalada.logrados),
      puntos,
      mitopuntos: deVisita ? 0 : premio.mitopuntos,
      hasta: premio.hasta,
      nota: deVisita ? NOTA_DE_VISITA : c.enPortal ? premio.nota : '',
      foto: null,
    }, () => director.nueva());
    c.avisaAlPortal({ tipo: 'fin', juego: 'escalada', puntos, mitopuntos, talento: '', escalada: { dia, pisos: escalada.logrados, registro: escalada.registro } });
  }

  function pausa() {
    if (publico.estado !== 'jugando' || m.pausa) return;
    m.pausa = true;
    estado('pausa');
    hud.menuDePausa({ ...m.ajustes }, {
      continuar: continua,
      reiniciar: () => director.nueva(),
      cambia: (ajustes) => m.cambiaAjustes(ajustes),
    });
  }

  function continua() {
    if (!m.pausa) return;
    hud.cierraMenu();
    m.pausa = false;
    estado('jugando');
    m.canvas.focus();
  }

  return director;
}
