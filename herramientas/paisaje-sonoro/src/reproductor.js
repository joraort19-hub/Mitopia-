// Mitopía · paisaje sonoro: el reproductor del portal. Toca una partitura siguiendo el reloj del mundo.
//
// Cada corchea tiene su instante en el reloj (el número de corchea por lo que dura), igual en todas las páginas: al
// abrir otra, el tema entra en la corchea que toca y no desde el principio. El reproductor repasa la agenda varias
// veces por segundo y deja programado, en el reloj del audio, lo que suena en el siguiente tercio de segundo.

import { ruidoDe, suenaNota, suenaRuido } from './bocina.js';
import { corcheasHasta } from './partitura.js';

const ADELANTO = 0.35;       // segundos de música que quedan programados por delante
const REPASO = 120;          // milisegundos entre un repaso de la agenda y el siguiente
const ENTRADA = 0.9;         // segundos que tarda en subir el volumen al empezar
const SALIDA = 0.25;         // y en bajar al callar
const VOLUMEN = 0.5;         // el mismo que usan los efectos del portal y los juegos

export class Reproductor {
  /** `contexto` es el AudioContext de la página; el reproductor no lo crea ni lo cierra. */
  constructor(contexto) {
    this.contexto = contexto;
    this.salida = contexto.createGain();
    this.salida.gain.value = 0;
    this.salida.connect(contexto.destination);
    this.partitura = null;
    this.profundidad = 0;
    this.siguiente = 0;         // la próxima corchea por programar, contada desde el inicio del reloj
    this.repaso = 0;
    this.ruidos = new Map();
  }

  get sonando() { return this.repaso !== 0; }

  /** Empieza a tocar esa partitura, o la cambia, dejando oír las capas menores que `profundidad`. */
  toca(partitura, profundidad) {
    if (partitura !== this.partitura) {
      this.partitura = partitura;
      this.siguiente = 0;
    }
    this.profundidad = profundidad;
    if (this.sonando) return;
    this.sube(VOLUMEN, ENTRADA);
    this.repaso = setInterval(() => this.agenda(), REPASO);
    this.agenda();
  }

  /** Calla: lo ya programado se apaga con el volumen. */
  calla() {
    if (!this.sonando) return;
    clearInterval(this.repaso);
    this.repaso = 0;
    this.sube(0, SALIDA);
  }

  sube(volumen, segundos) {
    const ahora = this.contexto.currentTime, ganancia = this.salida.gain;
    ganancia.cancelScheduledValues(ahora);
    ganancia.setValueAtTime(ganancia.value, ahora);
    ganancia.linearRampToValueAtTime(volumen, ahora + segundos);
  }

  /** Programa las corcheas que caen en el siguiente tramo. Las que ya pasaron (la página estuvo dormida) se saltan. */
  agenda() {
    const { contexto, partitura } = this;
    if (contexto.state !== 'running') return;
    const ahora = Date.now(), porSonar = corcheasHasta(partitura, ahora) + 1, hasta = corcheasHasta(partitura, ahora + ADELANTO * 1000);
    if (this.siguiente < porSonar) this.siguiente = porSonar;
    for (; this.siguiente <= hasta; this.siguiente++) {
      const cuando = contexto.currentTime + (this.siguiente * partitura.paso * 1000 - ahora) / 1000;
      for (const sonido of partitura.pasos[this.siguiente % partitura.pasos.length]) {
        if (sonido.capa < this.profundidad) this.suena(sonido, cuando);
      }
    }
  }

  suena(sonido, cuando) {
    const { contexto, salida } = this;
    if (sonido.ruido) suenaRuido(contexto, salida, cuando, ruidoDe(contexto, this.ruidos, sonido.dura), sonido.volumen, sonido.corte);
    else suenaNota(contexto, salida, cuando, sonido.frecuencia, sonido.dura, sonido.onda, sonido.volumen, sonido.desliza);
  }
}
