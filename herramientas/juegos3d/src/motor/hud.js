// Mitopía · interfaz sobre el juego: marcadores, avisos, portada, pausa y tarjeta final.
import { CALIDADES, NOMBRE_DE_CALIDAD } from './ajustes.js';
import { alternaPantallaCompleta } from './pantalla.js';

export const espera = (ms) => new Promise((resuelve) => setTimeout(resuelve, ms));

/**
 * A qué altura, contada desde abajo, va lo que un juego pone al pie de la pantalla (su barra de fuerza o de carga):
 * arriba del letrero de ayuda, también cuando el letrero dobla a dos renglones en una pantalla angosta.
 */
export const SOBRE_LA_AYUDA = '11%';

const ESQUELETO = `
<div class="hud-arriba">
  <div class="hud-sup">
    <div class="chip" id="h-marcha" hidden></div>
    <div class="chip" id="h-reto" hidden><span></span><i><b></b><u hidden></u></i></div>
    <div class="chip" id="h-pts"><i>★</i><b>0</b></div>
    <div class="chip racha" id="h-racha" hidden><i>✦</i><b></b></div>
    <div class="chip" id="h-extra" hidden></div>
    <div class="chip" id="h-tiempo" hidden><i>⏱</i><b>0</b></div>
    <div class="chip" id="h-vidas" hidden></div>
    <div class="chip" id="h-talento" hidden></div>
  </div>
  <div id="h-aviso"></div>
</div>
<div id="h-portada" hidden><b></b><p></p><small></small></div>
<div id="h-centro"></div>
<div id="h-ayuda"></div>
<button id="h-pausa" title="Pausa" aria-label="Pausa" hidden>Ⅱ</button>
<button id="h-son" title="Sonido" aria-label="Sonido">♪</button>
<button id="h-pant" title="Pantalla completa" aria-label="Pantalla completa">⛶</button>
<div id="h-menu" hidden></div>`;

const numero = (n) => Math.floor(n).toLocaleString('es-MX');
const ESTRELLAS_DE_UN_NIVEL = 3;

/** El renglón de estrellas de un nivel de Aventura: las ganadas, encendidas. */
function estrellasGanadas(ganadas) {
  const estrellas = Array.from({ length: ESTRELLAS_DE_UN_NIVEL }, (_, i) => '<i' + (i < ganadas ? ' class="si"' : '') + '>★</i>').join('');
  return '<p class="estrellas" role="img" aria-label="' + ganadas + ' de ' + ESTRELLAS_DE_UN_NIVEL + ' estrellas">' + estrellas + '</p>';
}
const siNo = (valor) => (valor ? 'Sí' : 'No');

export class Hud {
  constructor(raiz) {
    this.raiz = raiz;
    raiz.innerHTML = ESQUELETO;
    this.$ = (selector) => raiz.querySelector(selector);
    this._puntosVistos = null;
    this._propios = new Set(raiz.children); // lo demás lo agrega cada juego y se va con él
    this.$('#h-pant').onclick = () => alternaPantallaCompleta(document, screen);
  }

  // ------------------------------------------------------------ marcadores

  puntos(n) {
    const valor = Math.floor(n);
    if (valor === this._puntosVistos) return;
    this._puntosVistos = valor;
    const chip = this.$('#h-pts');
    chip.querySelector('b').textContent = numero(valor);
    chip.classList.remove('late');
    void chip.offsetWidth; // reinicia la animación del latido
    chip.classList.add('late');
  }

  /** Guarda el marcador de puntos en un juego que no los lleva (el Gran Tablero cuenta los Mitopuntos de su bolsa). */
  sinPuntos(si) {
    this.raiz.classList.toggle('sin-puntos', si);
  }

  tiempo(segundos) {
    const chip = this.$('#h-tiempo');
    chip.hidden = segundos == null;
    if (segundos == null) return;
    const entero = Math.max(0, Math.ceil(segundos));
    if (entero === this._tiempoVisto) return;
    this._tiempoVisto = entero;
    chip.querySelector('b').textContent = entero;
    chip.classList.toggle('urge', segundos < 6);
  }

  vidas(n, maximo = 3) {
    const chip = this.$('#h-vidas');
    chip.hidden = n == null;
    if (n == null) return;
    chip.innerHTML = '<i>' + '♥'.repeat(Math.max(0, n)) + '<s>' + '♥'.repeat(Math.max(0, maximo - n)) + '</s></i>';
  }

  /** Medidor de racha: aparece a partir de 3 aciertos seguidos y se enciende más con cada nivel. */
  racha(seguidos, nivel = 0) {
    const chip = this.$('#h-racha');
    chip.hidden = seguidos < 3;
    if (seguidos < 3) return;
    chip.querySelector('b').textContent = '×' + seguidos;
    chip.dataset.nivel = nivel;
  }

  extra(html) {
    const chip = this.$('#h-extra');
    chip.hidden = !html;
    chip.innerHTML = html || '';
  }

  /** El talento con el que se juega esta partida. `ficha`: { nombre, color, icono }; sin ella, el chip se quita. */
  talento(ficha) {
    const chip = this.$('#h-talento');
    chip.hidden = !ficha;
    chip.textContent = '';
    if (!ficha) return;
    const icono = document.createElement('img'), nombre = document.createElement('b');
    icono.src = '../' + ficha.icono;   // la página del juego vive en juegos3d/ y los iconos en img/ del sitio
    icono.alt = '';
    nombre.textContent = ficha.nombre;
    chip.style.setProperty('--talento', ficha.color);
    chip.append(icono, nombre);
  }

  /**
   * La meta de la partida (reto.js): la frase y una barra con lo que se lleva. Sin texto, se quita.
   * Con meta a la vista, el marcador de puntos del juego se guarda: lo que cuenta es la barra. `conPuntos` lo deja
   * (un nivel de Aventura: la meta da la primera estrella y los puntos, las otras dos).
   */
  reto(texto, { conPuntos = false } = {}) {
    const chip = this.$('#h-reto');
    chip.hidden = !texto;
    this.raiz.classList.toggle('con-reto', !!texto && !conPuntos);
    this.rivalEnElReto(null);
    chip.querySelector('span').textContent = texto || '';
    this._avanceVisto = null;
    this.avanceDelReto(0);
  }

  /** Lo que se lleva de algo más largo que una partida (la Escalada: piso, fallos y puntos). Sin nada, se quita. */
  marcha(html) {
    const chip = this.$('#h-marcha');
    chip.hidden = !html;
    chip.innerHTML = html || '';
  }

  /** Llena la barra de la meta: `fraccion` va de 0 a 1. */
  avanceDelReto(fraccion) {
    const centesimas = Math.round(100 * Math.max(0, Math.min(1, fraccion)));
    if (centesimas === this._avanceVisto) return;
    this._avanceVisto = centesimas;
    this.$('#h-reto b').style.transform = 'scaleX(' + centesimas / 100 + ')';
  }

  /** Una marca sobre la barra de la meta: por dónde va el rival de un duelo, de 0 a 1. Con null, se quita. */
  rivalEnElReto(fraccion) {
    const marca = this.$('#h-reto u');
    marca.hidden = fraccion == null;
    if (fraccion != null) marca.style.left = Math.round(1000 * Math.max(0, Math.min(1, fraccion))) / 10 + '%';
  }

  // ------------------------------------------------------------ avisos

  /** La indicación de cómo jugar, abajo. Sin texto, la quita: lo escrito se queda mientras se desvanece. */
  ayuda(texto) {
    const caja = this.$('#h-ayuda');
    if (texto) caja.textContent = texto;
    caja.classList.toggle('ver', !!texto);
  }

  aviso(texto, clase = '') {
    const flota = document.createElement('div');
    flota.className = 'flota ' + clase;
    flota.textContent = texto;
    this.$('#h-aviso').appendChild(flota);
    setTimeout(() => flota.remove(), 1300);
  }

  flotaEn(texto, x, y, clase = '') {
    const flota = document.createElement('div');
    flota.className = 'flota-xy ' + clase;
    flota.textContent = texto;
    flota.style.left = x + 'px';
    flota.style.top = y + 'px';
    this.raiz.appendChild(flota);
    setTimeout(() => flota.remove(), 1000);
  }

  centro(html) {
    const caja = this.$('#h-centro');
    caja.innerHTML = html || '';
    caja.classList.toggle('ver', !!html);
  }

  // ------------------------------------------------------------ portada, cuenta, pausa y final

  /**
   * Portada viva: el título va abajo, sobre el escenario en movimiento, sin taparlo.
   * `nota` es un renglón aparte, debajo de la ayuda: lo que hace el talento de la criatura en este juego.
   */
  portada(titulo, ayuda, nota) {
    const caja = this.$('#h-portada');
    caja.hidden = !titulo;
    this.raiz.classList.toggle('en-portada', !!titulo);   // mientras se ve, la pista de cómo jugar espera su turno
    caja.querySelector('b').textContent = titulo || '';
    caja.querySelector('p').textContent = ayuda || '';
    caja.querySelector('small').textContent = nota || '';
  }

  /** Cuenta «3, 2, 1, ¡Ya!». `sigue()` deja de ser cierto si la partida se canceló a media cuenta. */
  async cuenta(sonido, sigue = () => true) {
    for (const numeroDeCuenta of ['3', '2', '1']) {
      if (!sigue()) return;
      this.centro('<div class="cuenta">' + numeroDeCuenta + '</div>');
      sonido.fx('tic');
      await espera(650);
    }
    if (!sigue()) return;
    this.centro('<div class="cuenta go">¡Ya!</div>');
    sonido.fx('go');
    await espera(500);
    if (sigue()) this.centro('');
  }

  botonDePausa(visible, alPulsar) {
    const boton = this.$('#h-pausa');
    boton.hidden = !visible;
    if (alPulsar) boton.onclick = alPulsar;
  }

  /**
   * Menú de pausa. `acciones`: continuar(), reiniciar() y cambia(ajustes) cuando el jugador toca un ajuste.
   * @param {{calidad: string, ahorro: boolean, vibrar: boolean}} ajustes
   */
  menuDePausa(ajustes, acciones) {
    const menu = this.$('#h-menu');
    menu.hidden = false;
    menu.innerHTML = `
<div class="tarjeta pausa" role="dialog" aria-label="Juego en pausa">
  <b>Pausa</b>
  <button data-accion="continuar" class="principal">Continuar</button>
  <button data-accion="reiniciar" class="secundario">Empezar de nuevo</button>
  <div class="ajustes">
    <button data-accion="calidad" class="ajuste">Calidad: <span>${NOMBRE_DE_CALIDAD[ajustes.calidad]}</span></button>
    <button data-accion="ahorro" class="ajuste">Ahorro de batería: <span>${siNo(ajustes.ahorro)}</span></button>
    <button data-accion="vibrar" class="ajuste">Vibración: <span>${siNo(ajustes.vibrar)}</span></button>
  </div>
</div>`;
    menu.onclick = (evento) => {
      const boton = evento.target.closest('button[data-accion]');
      if (!boton) return;
      const accion = boton.dataset.accion;
      if (accion === 'continuar') { acciones.continuar(); return; }
      if (accion === 'reiniciar') { acciones.reiniciar(); return; }
      if (accion === 'calidad') ajustes.calidad = CALIDADES[(CALIDADES.indexOf(ajustes.calidad) + 1) % CALIDADES.length];
      else ajustes[accion] = !ajustes[accion];
      acciones.cambia(ajustes);
      boton.querySelector('span').textContent = accion === 'calidad' ? NOMBRE_DE_CALIDAD[ajustes.calidad] : siNo(ajustes[accion]);
    };
    menu.querySelector('.principal').focus();
  }

  cierraMenu() {
    const menu = this.$('#h-menu');
    menu.hidden = true;
    menu.innerHTML = '';
  }

  /**
   * Tarjeta final. `datos`: { titulo, detalle (un renglón bajo el título), estrellas (de 0 a 3, en un nivel de
   * Aventura), puntos (o null), mitopuntos, hasta (bool), nota, foto (URL o null) }.
   * @param {() => void} alRepetir «Jugar otra vez»
   */
  tarjetaFinal(datos, alRepetir) {
    const partes = ['<div class="tarjeta fin"><b>' + datos.titulo + '</b>'];
    if (datos.detalle) partes.push('<p class="detalle">' + datos.detalle + '</p>');
    if (datos.estrellas != null) partes.push(estrellasGanadas(datos.estrellas));
    if (datos.foto) partes.push('<a class="foto" download="mitopia-foto.jpg" href="' + datos.foto + '" title="Guardar la foto"><img alt="Foto de tu partida" src="' + datos.foto + '"><span>Guardar foto</span></a>');
    if (datos.puntos != null) partes.push('<p class="pts">' + numero(datos.puntos) + ' puntos</p>');
    if (datos.mitopuntos > 0) partes.push('<p class="mp"><span class="moneda"></span> ' + (datos.hasta ? 'hasta ' : '') + numero(datos.mitopuntos) + ' Mitopuntos</p>');
    if (datos.nota) partes.push('<p class="nota">' + datos.nota + '</p>');
    partes.push('<button id="otra">Jugar otra vez</button></div>');
    this.centro(partes.join(''));
    this.$('#otra').onclick = alRepetir;
  }

  /** Entre partidas: marcadores en cero y nada flotando. */
  reinicia() {
    this._puntosVistos = this._tiempoVisto = null;
    this.puntos(0);
    this.tiempo(null);
    this.vidas(null);
    this.racha(0);
    this.extra('');
    this.talento(null);
    this.marcha('');
    this.reto('');
    this.ayuda('');
    this.centro('');
    this.portada('');
    this.cierraMenu();
    this.$('#h-aviso').innerHTML = '';
    for (const hijo of [...this.raiz.children]) if (!this._propios.has(hijo)) hijo.remove();
  }
}
