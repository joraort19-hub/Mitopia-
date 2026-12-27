// Mitopía · entrada unificada: teclado, ratón y dedo llegan a los juegos como los mismos eventos.
//
// Lo que recibe quien se apunta con `on(evento => …)`:
//   { tipo: 'tecla', k }            se oprimió una tecla (k: 'izq', 'der', 'arriba', 'abajo' o 'accion')
//   { tipo: 'toque', nx, ny, x, y } clic o toque en el lienzo (nx, ny de −1 a 1 con +y hacia arriba; x, y en pixeles)
//   { tipo: 'desliza', d }          el dedo se deslizó hacia un lado (d: 'izq', 'der', 'arriba' o 'abajo')
//   { tipo: 'suelta', k }           se soltó una tecla; sin `k`, se levantó el dedo o el botón del ratón
// Además, en todo momento: `k` (teclas oprimidas) y `puntero` (dónde está y si sigue abajo).

const TECLAS = {
  ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der',
  ArrowUp: 'arriba', KeyW: 'arriba', ArrowDown: 'abajo', KeyS: 'abajo',
  Space: 'accion', Enter: 'accion',
};
const TECLAS_DE_PAUSA = ['Escape', 'KeyP'];
const DESLIZ_MINIMO_PX = 40;
const DESLIZ_MAXIMO_MS = 600;

export class Entrada {
  /**
   * @param {HTMLElement} lienzo donde se juega
   * @param {() => void} alPedirPausa lo llama la tecla Esc o P
   */
  constructor(lienzo, alPedirPausa = () => {}) {
    this.k = {};
    this.puntero = { x: 0, y: 0, nx: 0, ny: 0, abajo: false };
    this._inicioDelDedo = null;
    this._oyentes = [];
    this._lienzo = lienzo;

    addEventListener('keydown', (e) => {
      if (TECLAS_DE_PAUSA.includes(e.code)) { alPedirPausa(); return; }
      const tecla = TECLAS[e.code];
      if (!tecla) return;
      if (!this.k[tecla]) this._emite({ tipo: 'tecla', k: tecla });
      this.k[tecla] = true;
      e.preventDefault();
    });
    addEventListener('keyup', (e) => {
      const tecla = TECLAS[e.code];
      if (!tecla) return;
      this.k[tecla] = false;
      this._emite({ tipo: 'suelta', k: tecla });
      e.preventDefault();
    });
    lienzo.addEventListener('pointerdown', (e) => this._baja(e));
    lienzo.addEventListener('pointermove', (e) => this._ubica(e));
    lienzo.addEventListener('pointerup', (e) => this._sube(e));
    lienzo.addEventListener('pointercancel', (e) => this._sube(e));
    lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _ubica(e) {
    const caja = this._lienzo.getBoundingClientRect(), p = this.puntero;
    p.x = e.clientX - caja.left;
    p.y = e.clientY - caja.top;
    p.nx = (p.x / caja.width) * 2 - 1;
    p.ny = -(p.y / caja.height) * 2 + 1;
  }

  _baja(e) {
    this._ubica(e);
    const p = this.puntero;
    p.abajo = true;
    this._inicioDelDedo = { x: e.clientX, y: e.clientY, t: performance.now() };
    this._emite({ tipo: 'toque', nx: p.nx, ny: p.ny, x: p.x, y: p.y });
    try { this._lienzo.setPointerCapture(e.pointerId); } catch (error) { /* puntero ya suelto */ }
    e.preventDefault();
  }

  _sube(e) {
    this._ubica(e);
    this.puntero.abajo = false;
    const inicio = this._inicioDelDedo;
    this._inicioDelDedo = null;
    if (inicio) {
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      const fueDesliz = Math.hypot(dx, dy) > DESLIZ_MINIMO_PX && performance.now() - inicio.t < DESLIZ_MAXIMO_MS;
      if (fueDesliz) {
        const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : (dy > 0 ? 'abajo' : 'arriba');
        this._emite({ tipo: 'desliza', d });
      }
    }
    this._emite({ tipo: 'suelta' });
  }

  on(oyente) { this._oyentes.push(oyente); }

  /** Deja de avisar a un oyente que se apuntó con `on`. */
  off(oyente) { this._oyentes = this._oyentes.filter((apuntado) => apuntado !== oyente); }

  _emite(evento) {
    for (const oyente of this._oyentes) {
      try { oyente(evento); } catch (error) { console.error(error); }
    }
  }

  /** Entre partidas: nadie escucha y ninguna tecla queda «pegada». */
  limpia() {
    this._oyentes = [];
    this.k = {};
    this.puntero.abajo = false;
    this._inicioDelDedo = null;
  }
}
