// Mitopía · lo que el Gran Tablero pone sobre el juego: quién va, el botón del dado, la tarjeta de cada casilla,
// la ruleta y el cofre. Sus estilos están en web/juego.css («El Gran Tablero»).
//
// Todo corre con el reloj de la partida (`J.luego`, `J.anima`): en pausa nada avanza y, al repetir, nada de la
// partida anterior vuelve a sonar. Lo que se agrega al marcador se va solo con la partida (ver motor/hud.js).
import { OPCIONES_DE_LA_RULETA, PREMIOS_DEL_COFRE } from './reglas.js';
import { TIPOS_DE_CASILLA } from './trazado.js';

const ARTE = '../img/';
const GRADOS_POR_GAJO = 360 / (OPCIONES_DE_LA_RULETA.length * 2);   // la rueda trae cada opción dos veces
const RULETA = { vueltas: 5, holgura: 14, tonoBase: 720, tonoPorGajo: 50, gajosDeLaEscala: 6, entreTics: 0.05 };
const ESPERA_DEL_DADO_SOLO = 0.3;   // segundos antes de que una prueba tire el dado sin que nadie lo toque
const numero = (n) => n.toLocaleString('es-MX');

const MARCAS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Texto que viene de fuera (el nombre de la criatura lo escribe el jugador), listo para ir dentro de una tarjeta. */
const sinMarcas = (texto) => String(texto).replace(/[&<>"']/g, (marca) => MARCAS[marca]);

function crea(etiqueta, clase, padre) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  if (padre) padre.appendChild(elemento);
  return elemento;
}

/** Imagen del sitio en su tamaño normal y al doble, para pantallas nítidas. */
const imagenDoble = (ruta, clase, texto, ancho) => '<img class="' + clase + '" alt="' + texto + '" src="' + ruta + '.webp" srcset="'
  + ruta + '.webp ' + ancho + 'w,' + ruta + '-2x.webp ' + ancho * 2 + 'w" sizes="' + ancho + 'px">';

const dibujoDelCofre = (abierto) => imagenDoble(
  ARTE + 'premios/cofre-' + (abierto ? 'abierto' : 'cerrado'), 'tab-cofre' + (abierto ? ' abre' : ''),
  abierto ? 'Cofre abierto lleno de tesoros' : 'Cofre del tesoro cerrado', 400,
);

/** La rueda «Clásica» de JROV: el disco, que gira, con el nombre de cada gajo, dentro de su marco. */
function ruedaHTML() {
  const gajos = [...OPCIONES_DE_LA_RULETA, ...OPCIONES_DE_LA_RULETA];
  return '<div class="tab-rueda"><div class="tab-rueda-disco">'
    + gajos.map((tipo, gajo) => '<span style="--a:' + gajo * GRADOS_POR_GAJO + 'deg"><b>' + TIPOS_DE_CASILLA[tipo].nombre + '</b></span>').join('')
    + '</div>' + imagenDoble(ARTE + 'ruedas/marco-clasica', 'tab-rueda-marco', '', 600) + '</div>';
}

/** La rueda arranca rápido y se va frenando hasta detenerse. */
const frena = (k) => 1 - (1 - k) ** 4;

/**
 * @param {object} J la partida
 * @param {object[]} jugadores cada uno con nombre, retrato, color, soyYo, casilla y lugar (ver tablero.js)
 * @param {{ ritmo: number, tiraSolo: boolean }} opciones `ritmo` acorta las esperas en las pruebas; con
 *   `tiraSolo` el dado se tira sin que nadie toque el botón
 */
export function creaInterfaz(J, jugadores, { ritmo, tiraSolo }) {
  const raiz = J.hud.raiz;
  const pie = crea('div', 'tab-pie', raiz);
  pie.hidden = true;   // aparece con el primer turno: antes, la pantalla es de la presentación
  const quien = crea('div', 'tab-quien', pie);
  const letrero = crea('div', 'tab-turno', quien);
  const tira = crea('div', 'tab-fichas', quien);
  const fichas = jugadores.map((jugador) => {
    const ficha = crea('div', 'tab-ficha', tira);
    ficha.style.setProperty('--color', jugador.color);
    const retrato = crea('img', '', ficha);
    retrato.src = jugador.retrato;
    retrato.alt = '';
    return { ficha, casilla: crea('b', '', ficha) };
  });
  const boton = crea('button', 'tab-dado', pie);
  boton.textContent = '🎲 ¡Tirar el dado!';
  boton.hidden = true;

  /** Pone una tarjeta al centro. Se va sola a los `segundos` o al tocarla; la promesa se cumple al cerrarse. */
  function muestra(html, segundos) {
    return new Promise((resuelve) => {
      const fondo = crea('div', 'evento breve', raiz);
      fondo.innerHTML = '<div class="tarjeta">' + html + '</div>';
      const cierra = () => {
        if (!fondo.isConnected) return;
        fondo.remove();
        resuelve();
      };
      fondo.firstChild.onclick = cierra;
      J.luego(segundos * ritmo, cierra);
    });
  }

  /** Pone al día la casilla por la que va cada jugador. */
  function pintaLasCasillas() {
    jugadores.forEach((jugador, i) => {
      fichas[i].casilla.textContent = jugador.lugar ? '🏁' : jugador.casilla + 1;
      fichas[i].ficha.title = jugador.nombre + (jugador.soyYo ? ' (tú)' : '') + (jugador.lugar ? ': llegó a la meta' : ': casilla ' + (jugador.casilla + 1));
    });
  }

  return {
    /** Marca de quién es el turno. */
    turnoDe(activo) {
      pie.hidden = false;
      letrero.textContent = activo.soyYo ? '¡Tu turno!' : 'Turno de ' + activo.nombre;
      jugadores.forEach((jugador, i) => fichas[i].ficha.classList.toggle('activa', jugador === activo));
      pintaLasCasillas();
    },

    /** Alguien se movió: se pone al día la casilla de cada quien. */
    seMovieron: pintaLasCasillas,

    /** Enseña el botón del dado y espera a que el jugador lo toque (o presione la barra espaciadora). */
    esperaElDado() {
      return new Promise((resuelve) => {
        const alTeclear = (evento) => { if (evento.tipo === 'tecla' && evento.k === 'accion') tiraElDado(); };
        function tiraElDado() {
          if (boton.hidden || J.m.pausa) return;
          boton.hidden = true;
          boton.onclick = null;
          J.ent.off(alTeclear);
          resuelve();
        }
        boton.hidden = false;
        boton.onclick = tiraElDado;
        J.ent.on(alTeclear);
        if (tiraSolo) J.luego(ESPERA_DEL_DADO_SOLO * ritmo, tiraElDado);
      });
    },

    /** La tarjeta de lo que pasó en una casilla: un dibujo, un título y un renglón que lo cuenta. */
    tarjeta({ icono, titulo, texto }, segundos) {
      return muestra('<span class="ico">' + icono + '</span><b>' + sinMarcas(titulo) + '</b><p>' + sinMarcas(texto) + '</p>', segundos);
    },

    /**
     * Gira la ruleta hasta la opción `sale` (su lugar en OPCIONES_DE_LA_RULETA) y la deja ver un momento.
     * @param {string} titulo lo que dice arriba de la rueda
     * @param {{ gira: number, luego: number }} segundos lo que dura el giro y lo que se queda quieta
     */
    async ruleta(titulo, sale, segundos) {
      const fondo = crea('div', 'evento', raiz);
      fondo.innerHTML = '<div class="tarjeta"><b>' + sinMarcas(titulo) + '</b>' + ruedaHTML() + '</div>';
      const disco = fondo.querySelector('.tab-rueda-disco');
      // Cada opción está dos veces en la rueda: cae en una de las dos, un poco corrida del centro del gajo.
      const gajo = sale + (Math.random() < 0.5 ? 0 : OPCIONES_DE_LA_RULETA.length);
      const hasta = 360 * RULETA.vueltas + ((360 - gajo * GRADOS_POR_GAJO) % 360) + (Math.random() - 0.5) * RULETA.holgura;
      let gajoQuePasa = 0, ultimoTic = -RULETA.entreTics;
      await J.anima(segundos.gira * ritmo, (k) => {
        const grados = hasta * frena(k);
        disco.style.transform = 'rotate(' + grados + 'deg)';
        // Suena un tic por gajo que pasa bajo la flecha; al principio pasan tantos que se deja un respiro entre dos.
        const pasa = Math.floor(grados / GRADOS_POR_GAJO), ahora = k * segundos.gira;
        if (pasa === gajoQuePasa || ahora - ultimoTic < RULETA.entreTics) return;
        gajoQuePasa = pasa;
        ultimoTic = ahora;
        J.son.nota(RULETA.tonoBase + (pasa % RULETA.gajosDeLaEscala) * RULETA.tonoPorGajo, 0, 0.04, 'square', 0.035);
      });
      J.son.nota(980, 0, 0.12, 'triangle', 0.06);
      await J.espera(segundos.luego * ritmo);
      fondo.remove();
    },

    /**
     * La tarjeta del Cofre del Gran Árbol, con sus cinco premios a la vista.
     * @returns {{ ilumina(cual: number): void, abre(): void, dice(html: string): void, quita(): void }}
     *   `ilumina(−1)` apaga todos; lo que recibe `dice` ya debe venir limpio
     */
    cofre() {
      const fondo = crea('div', 'evento', raiz);
      fondo.innerHTML = '<div class="tarjeta"><b>Cofre del Gran Árbol</b><div class="cofre-dibujo">' + dibujoDelCofre(false) + '</div><div class="cofre-premios">'
        + PREMIOS_DEL_COFRE.map((premio) => '<span>' + numero(premio) + '</span>').join('') + '</div><p class="cofre-texto">…</p></div>';
      const premios = [...fondo.querySelectorAll('.cofre-premios span')];
      return {
        ilumina(cual) { premios.forEach((premio, i) => premio.classList.toggle('luz', i === cual)); },
        abre() { fondo.querySelector('.cofre-dibujo').innerHTML = dibujoDelCofre(true); },
        dice(html) { fondo.querySelector('.cofre-texto').innerHTML = html; },
        quita() { fondo.remove(); },
      };
    },

    /** Al llegar el jugador a la meta: se va lo del pie para dejarle la pantalla al cofre y a la tarjeta final. */
    quita() { pie.remove(); },
  };
}
