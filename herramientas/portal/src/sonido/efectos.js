/* Los sonidos cortos del portal, hechos con código. */
import { preferencias } from '../cuenta/preferencias.js';
import { busca } from '../nucleo/dom.js';
import { consulta } from '../nucleo/pagina.js';

export const sonido = {
  c: null,
  ok: function () {
    return preferencias().sonido !== false;
  },
  ctx: function () {
    if (this.c) {
      return this.c;
    }
    const webkitAudioContext = window.AudioContext || window.webkitAudioContext;
    if (!webkitAudioContext) {
      return null;
    }
    try {
      this.c = new webkitAudioContext();
      this.m = this.c.createGain();
      this.m.gain.value = 0.5;
      this.m.connect(this.c.destination);
    } catch (error) {
      this.c = null;
    }
    return this.c;
  },
  nota: function (frecuencia, desde, dura, onda, volumen) {
    const audio = this.ctx();
    if (audio) {
      const oscilador = audio.createOscillator();
      const ganancia = audio.createGain();
      const suma = audio.currentTime + (desde || 0);
      oscilador.type = onda || 'sine';
      oscilador.frequency.setValueAtTime(frecuencia, suma);
      ganancia.gain.setValueAtTime(0, suma);
      ganancia.gain.linearRampToValueAtTime(volumen || 0.12, suma + 0.008);
      ganancia.gain.exponentialRampToValueAtTime(0.0008, suma + dura);
      oscilador.connect(ganancia);
      ganancia.connect(this.m);
      oscilador.start(suma);
      oscilador.stop(suma + dura + 0.02);
    }
  },
  ruido: function (dura, frecuencia, calidad, volumen, filtro) {
    const audio = this.ctx();
    if (!audio) {
      return null;
    }
    const muestras = Math.floor(audio.sampleRate * dura);
    const trozo = audio.createBuffer(1, muestras, audio.sampleRate);
    const datos = trozo.getChannelData(0);
    for (let cuenta = 0; cuenta < muestras; cuenta++) {
      datos[cuenta] = Math.random() * 2 - 1;
    }
    const fuente = audio.createBufferSource();
    const paso = audio.createBiquadFilter();
    const ganancia = audio.createGain();
    fuente.buffer = trozo;
    paso.type = filtro || 'bandpass';
    paso.frequency.value = frecuencia;
    paso.Q.value = calidad || 1;
    ganancia.gain.value = volumen || 0.05;
    fuente.connect(paso);
    paso.connect(ganancia);
    ganancia.connect(this.m);
    return {
      s: fuente,
      f: paso,
      g: ganancia,
    };
  },
  fx: function (nombre) {
    if (!!this.ok() && !!this.ctx()) {
      const yo = this;
      if (nombre === 'clic') {
        yo.nota(520, 0, 0.05, 'triangle', 0.07);
        yo.nota(330, 0.012, 0.06, 'square', 0.03);
      } else if (nombre === 'compra') {
        [784, 988, 1175, 1568].forEach((cada, indice) => {
          yo.nota(cada, indice * 0.07, 0.35, 'sine', 0.1);
        });
      } else if (nombre === 'moneda') {
        yo.nota(1319, 0, 0.09, 'square', 0.05);
        yo.nota(1760, 0.07, 0.22, 'square', 0.05);
      } else if (nombre === 'mal') {
        yo.nota(196, 0, 0.16, 'sawtooth', 0.05);
        yo.nota(147, 0.1, 0.22, 'sawtooth', 0.05);
      } else if (nombre === 'hoja') {
        const silbido = yo.ruido(0.16, 2400, 0.7, 0.05, 'highpass');
        if (silbido) {
          silbido.g.gain.setValueAtTime(0.05, yo.c.currentTime);
          silbido.g.gain.exponentialRampToValueAtTime(0.001, yo.c.currentTime + 0.15);
          silbido.s.start();
        }
      } else if (nombre === 'hola') {
        yo.nota(660, 0, 0.1, 'sine', 0.07);
        yo.nota(880, 0.09, 0.16, 'sine', 0.07);
      }
    }
  },
  inicia: function () {
    const yo = this;
    let tocado = false;
    try {
      if (window.MITOPIA_CLASICA) {
        MITOPIA_CLASICA.son = yo;
      }
    } catch (error) {}
    function suena() {
      if (!tocado && !!yo.ctx()) {
        tocado = true;
        try {
          if (yo.c.state === 'suspended') {
            yo.c.resume();
          }
        } catch (error) {}
        if (yo.ok()) {
          if (consulta.get('dlg') === 'ok') {
            yo.fx('compra');
          } else {
            const aviso = busca('#aviso');
            if (aviso && !aviso.hidden) {
              yo.fx(
                aviso.classList.contains('mal')
                  ? 'mal'
                  : /ganaste|mitopuntos/i.test(aviso.textContent)
                    ? 'moneda'
                    : 'hola',
              );
            }
          }
        }
      }
    }
    ['pointerdown', 'keydown'].forEach(cada => {
      addEventListener(cada, suena, {
        passive: true,
        capture: true,
      });
    });
    document.addEventListener(
      'click',
      evento => {
        if (!!yo.ok() && !!yo.c) {
          const cercano = evento.target.closest && evento.target.closest('a,button,.tarjeta,area');
          if (cercano) {
            yo.fx(cercano.matches('a:not(.btn),area') ? 'hoja' : 'clic');
          }
        }
      },
      true,
    );
    document.addEventListener('visibilitychange', () => {
      if (yo.c && yo.m) {
        yo.m.gain.value = document.hidden ? 0 : 0.5;
      }
    });
  },
};
