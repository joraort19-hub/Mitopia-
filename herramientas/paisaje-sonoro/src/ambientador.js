// Mitopía · paisaje sonoro: el ambientador. Hace sonar el ambiente de un lugar (ambientes.js) en el portal.
//
// Los fondos son ruido que da vueltas y tonos largos, y se quedan sonando. Los ruiditos se programan como la música:
// varias veces por segundo se repasa qué toca en el siguiente tercio de segundo y se deja anotado en el reloj del
// audio. Si la página estuvo dormida, lo que se perdió no se pone al corriente: se vuelve a sortear cuándo toca.

import { desvanece, ruidoDe, ruidoDeFondo, suenaNota, suenaRuido } from './bocina.js';

const ADELANTO = 0.35;       // segundos de ruiditos que quedan programados por delante
const REPASO = 120;          // milisegundos entre un repaso y el siguiente
const ENTRADA = 1.4;         // segundos que tarda el lugar en oírse completo
const SALIDA = 0.3;          // y en callar
const VOLUMEN = 0.5;         // el mismo que la música y los efectos del portal
const SEGUNDO_VAIVEN = 1.618;   // cada vaivén son dos, y el otro es así de lento: juntos no se repiten igual

export class Ambientador {
  /** `contexto` es el AudioContext de la página; el ambientador no lo crea ni lo cierra. `azar` lo fijan las pruebas. */
  constructor(contexto, azar = Math.random) {
    this.contexto = contexto;
    this.azar = azar;
    this.guardados = new Map();      // los ruidos ya generados: los de los fondos por color y los de los soplos por duración
    this.salida = null;
    this.fuentes = [];
    this.agendados = [];             // cada ruidito con el instante en que le toca
    this.musica = null;
    this.repaso = 0;
  }

  get sonando() { return this.repaso !== 0; }

  /** Empieza a sonar ese ambiente. `nota(grado, octava)` da las frecuencias de la escala de su tierra. */
  suena(ambiente, nota) {
    if (this.sonando) this.calla();
    this.musica = { azar: this.azar, nota };
    this.salida = this.contexto.createGain();
    this.salida.gain.value = 0;
    this.salida.connect(this.contexto.destination);
    for (const fondo of ambiente.fondos) this.ponFondo(fondo);
    const ahora = this.contexto.currentTime;
    this.agendados = ambiente.ruiditos.map((ruidito) => ({ ruidito, cuando: ahora + this.espera(ruidito) * this.azar() }));
    desvanece(this.contexto, this.salida.gain, VOLUMEN * ambiente.fuerza, ENTRADA);
    this.repaso = setInterval(() => this.agenda(), REPASO);
    this.agenda();
  }

  /** Calla poco a poco y suelta las fuentes de los fondos, que si no seguirían dando vueltas en silencio. */
  calla() {
    if (!this.sonando) return;
    clearInterval(this.repaso);
    this.repaso = 0;
    desvanece(this.contexto, this.salida.gain, 0, SALIDA);
    for (const fuente of this.fuentes) fuente.stop(this.contexto.currentTime + SALIDA);
    this.fuentes = [];
    this.agendados = [];
  }

  espera({ cada: [desde, hasta] }) { return desde + (hasta - desde) * this.azar(); }

  ponFondo(fondo) {
    const { contexto } = this, ganancia = contexto.createGain();
    ganancia.gain.value = fondo.volumen;
    ganancia.connect(this.salida);
    const corte = fondo.color ? this.ponRuido(fondo, ganancia) : this.ponTono(fondo, ganancia);
    if (!fondo.vaiven) return;
    this.ponVaiven(fondo.vaiven.segundos, ganancia.gain, fondo.volumen * fondo.vaiven.volumen);
    if (fondo.vaiven.corte) this.ponVaiven(fondo.vaiven.segundos, corte, fondo.corte * fondo.vaiven.corte);
  }

  /** Ruido que da vueltas. Entra por un punto al azar: dos fondos del mismo color no van al paso. Devuelve su corte. */
  ponRuido({ color, filtro: filtrado, corte, q }, destino) {
    const { contexto } = this, fuente = contexto.createBufferSource(), filtro = contexto.createBiquadFilter();
    fuente.buffer = ruidoDeFondo(contexto, this.guardados, color);
    fuente.loop = true;
    filtro.type = filtrado;
    filtro.frequency.value = corte;
    filtro.Q.value = q;
    fuente.connect(filtro);
    filtro.connect(destino);
    this.enciende(fuente, contexto.currentTime, this.azar() * fuente.buffer.duration);
    return filtro.frequency;
  }

  ponTono({ grado, octava }, destino) {
    const oscilador = this.contexto.createOscillator();
    oscilador.frequency.value = this.musica.nota(grado, octava);
    oscilador.connect(destino);
    this.enciende(oscilador);
    return null;
  }

  /** Mueve un parámetro alrededor de su valor, a lo más esa cantidad para cada lado. */
  ponVaiven(segundos, parametro, cuanto) {
    const { contexto } = this;
    for (const periodo of [segundos, segundos * SEGUNDO_VAIVEN]) {
      const lento = contexto.createOscillator(), alcance = contexto.createGain();
      lento.frequency.value = 1 / periodo;
      alcance.gain.value = cuanto / 2;
      lento.connect(alcance);
      alcance.connect(parametro);
      this.enciende(lento);
    }
  }

  enciende(fuente, ...cuando) {
    fuente.start(...cuando);
    this.fuentes.push(fuente);
  }

  agenda() {
    if (this.contexto.state === 'running') this.programa(ADELANTO);
  }

  /** Programa los ruiditos que caen en los siguientes segundos. */
  programa(segundos) {
    const ahora = this.contexto.currentTime;
    for (const agendado of this.agendados) {
      if (agendado.cuando < ahora) agendado.cuando = ahora + this.espera(agendado.ruidito) * this.azar();
      while (agendado.cuando < ahora + segundos) {
        for (const sonido of [agendado.ruidito.suena(this.musica)].flat()) this.toca(sonido, agendado.cuando + sonido.en);
        agendado.cuando += this.espera(agendado.ruidito);
      }
    }
  }

  toca(sonido, cuando) {
    const { contexto, salida } = this;
    if (sonido.ruido) suenaRuido(contexto, salida, cuando, ruidoDe(contexto, this.guardados, sonido.dura), sonido.volumen, sonido.corte, sonido.filtro);
    else suenaNota(contexto, salida, cuando, sonido.frecuencia, sonido.dura, sonido.onda, sonido.volumen, sonido.desliza);
  }
}
