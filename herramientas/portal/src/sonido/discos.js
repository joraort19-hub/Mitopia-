/* Los discos del Cuarto: cada tierra tiene el suyo, con su tema completo.

   Un disco se gana jugando los juegos donde suena su tema: los tres de la tierra o, para el del mapa del mundo, el
   Gran Tablero. No hay nada que comprar ni que reclamar: qué discos tiene un jugador se calcula de sus récords, así que
   quien ya había jugado los encuentra ganados. En clasico.discos se guardan dos cosas: cuáles ya se le anunciaron
   (vistos) y cuál puso (suena).

   En el Cuarto hay un estante con los diez. Tocar uno lo pone y enciende la música; tocar el que suena lo quita. */
import { cuentaId } from '../cuenta/sesion.js';
import { escudo } from '../mundo/tierras.js';
import { avisaJunto, muestraLosAvisos } from '../nucleo/avisos.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { DATOS, TIERRAS } from '../nucleo/pagina.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

export const DISCOS = {
  isla: 'Hojas del Gran Árbol',
  aurora: 'Campanas sobre la nieve',
  caldera: 'La máquina no duerme',
  coralina: 'Sube la marea',
  cempasuchil: 'Vals de la ofrenda',
  draco: 'El castillo viejo',
  dulce: 'Cajita de caramelo',
  heroes: 'Marcha del laurel',
  oasis: 'Tambor del desierto',
  central: 'La vuelta al mundo',
};

/* Los juegos de cada disco y los que al jugador le faltan, sin página: se prueba suelto.
   juegos: los del sitio ({ trineo: ["Trineo veloz", "aurora"] }). marcas: los récords del jugador ({ trineo: … }). */
export function discosDe(juegos, marcas) {
  const DEL_MUNDO = 'tablero';
  const DE_TODAS = 'escalada'; // el Gran Tablero recorre el mundo y la Escalada mezcla todos los juegos
  const deCual = juego => (juego === DEL_MUNDO ? 'central' : juego === DE_TODAS ? '' : juegos[juego][1]);
  return Object.keys(DISCOS).map(tierra => {
    const suyos = Object.keys(juegos).filter(juego => deCual(juego) === tierra);
    return {
      tierra: tierra,
      titulo: DISCOS[tierra],
      juegos: suyos,
      faltan: suyos.filter(juego => !marcas[juego]),
    };
  });
}

export function discos(paisaje) {
  const NOTAS_AL_AIRE = 3;
  let discos = [];
  function ganado(disco) {
    return disco.faltan.length === 0;
  }
  function deDonde(disco) {
    return TIERRAS[disco.tierra] || 'Mapa del mundo';
  }
  function guardado() {
    const suyo = (partida.clasico.discos = partida.clasico.discos || {});
    suyo.vistos = suyo.vistos || [];
    return suyo;
  }

  /* El disco que el jugador dejó puesto, si es suyo. */
  function puesto() {
    return discos.filter(disco => ganado(disco) && disco.tierra === guardado().suena)[0] || null;
  }

  /* Anuncia los discos ganados desde la última vez. A quien ya jugaba antes de la v26.5 le llegan juntos en un aviso. */
  function anuncia() {
    const suyo = guardado();
    const nuevos = discos.filter(disco => ganado(disco) && suyo.vistos.indexOf(disco.tierra) < 0);
    if (!nuevos.length) return;
    suyo.vistos = suyo.vistos.concat(nuevos.map(disco => disco.tierra));
    guardaLaPartida();
    avisaJunto(
      `<i class="disco-vinilo" data-tierra="${nuevos[0].tierra}"></i>`,
      nuevos.length === 1 ? '¡Ganaste un disco!' : `¡Ganaste ${nuevos.length} discos!`,
      nuevos.length === 1
        ? `«${nuevos[0].titulo}», la música de ${deDonde(nuevos[0])}. Ponlo en tu Cuarto.`
        : 'Con la música de las tierras donde has jugado. Ponlos en tu Cuarto.',
    );
    muestraLosAvisos();
  }
  function queFalta(disco) {
    const enlaces = disco.faltan.map(juego => `<a href="juego-${juego}.html">${escapa(DATOS.juegos[juego][0])}</a>`);
    return `Juega ${enlaces.length > 1 ? `${enlaces.slice(0, -1).join(', ')} y ` : ''}${enlaces[enlaces.length - 1]}.`;
  }

  /* La funda con el escudo de la tierra y su disco asomado. La de uno que falta va vacía. */
  function tarjeta(disco) {
    const es = ganado(disco);
    const marca = es ? 'button' : 'div';
    return `<${marca} class="disco${es ? '' : ' falta'}" data-tierra="${disco.tierra}"${es ? ' type="button"' : ''}><span class="disco-funda" aria-hidden="true">${es ? `<i class="disco-vinilo" data-tierra="${disco.tierra}"></i>` : ''}<span class="disco-tapa">${escudo(disco.tierra, 60)}</span></span><b>${escapa(disco.titulo)}</b><small>${escapa(deDonde(disco))}</small><small class="disco-estado">${es ? '' : queFalta(disco)}</small></${marca}>`;
  }

  /* Deja el estante y el cuarto como lo que suena: el disco puesto da vueltas y del cuarto salen notas. */
  function pinta() {
    const suyo = puesto();
    const suena = !!suyo && paisaje.musicaEncendida();
    todos('#discos button.disco').forEach(boton => {
      const es = !!suyo && boton.dataset.tierra === suyo.tierra;
      boton.setAttribute('aria-pressed', es ? 'true' : 'false');
      boton.classList.toggle('gira', es && suena);
      busca('.disco-estado', boton).textContent = !es ? 'Poner' : suena ? 'Suena ahora' : 'Puesto, sin sonar';
    });
    busca('#cuarto-dyn .cuarto').classList.toggle('con-disco', suena);
  }
  function toca(tierra) {
    const suyo = puesto();
    const quita = !!suyo && suyo.tierra === tierra && paisaje.musicaEncendida();
    guardado().suena = quita ? '' : tierra;
    guardaLaPartida();
    paisaje.ponDisco(puesto());
    if (!quita) paisaje.enciendeLaMusica();
    pinta();
  }
  function ponElEstante(cuarto) {
    let notas = '';
    let cuenta;
    for (cuenta = 0; cuenta < NOTAS_AL_AIRE; cuenta++)
      notas += `<i class="disco-nota" aria-hidden="true">${cuenta % 2 ? '♫' : '♪'}</i>`;
    cuarto.insertAdjacentHTML('beforeend', notas);
    (busca('#cuarto-dyn .cuarto + .nota') || cuarto).insertAdjacentHTML(
      'afterend',
      `<div class="caja" id="discos"><h2>Discos</h2><div class="in"><p>La música de cada tierra, completa, para que suene en este cuarto. Cada disco se gana en los juegos de su tierra. Tienes <b>${discos.filter(ganado).length}</b> de ${discos.length}.</p><div class="disco-fila">${discos.map(tarjeta).join('')}</div></div></div>`,
    );
    todos('#discos button.disco').forEach(boton => {
      boton.addEventListener('click', () => {
        toca(boton.dataset.tierra);
      });
    });
    paisaje.cuandoCambie(pinta);
    pinta();
  }
  return {
    /* Al cargar una página, después de que paisaje empezó. */
    empieza: function () {
      const cuarto = busca('#cuarto-dyn .cuarto');
      if (!cuentaId || !partida || !partida.clasico) return;
      discos = discosDe(DATOS.juegos, Object.assign({}, partida.clasico.records, partida.clasico.recordsTalento)); // con talento o sin él
      anuncia();
      if (!cuarto) return;
      paisaje.ponDisco(puesto());
      ponElEstante(cuarto);
    },
  };
}
