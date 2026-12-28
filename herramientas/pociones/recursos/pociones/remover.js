// Mitopía · pociones: remover el caldero.
//
// Con el dedo o el ratón, en círculos sobre el caldo; o dejando presionado el botón (o la barra espaciadora), que gira solo hacia
// el lado que toca. Cada clase se remueve a su modo (RITMOS, en recetario.js). Cuando el signo de la espuma se ve entero, se
// suelta: mientras más cerca de su punto, mejor sale.
(function (tesoros) {
  'use strict';

  const PASO = 90;                             // milisegundos entre cuentas: junta los brinquitos del dedo
  const VUELTA = Math.PI * 2;
  const DEL_BOTON = 0.45;                      // qué tan rápido gira solo, entre lo más lento y lo más rápido que le gusta
  const ESCALA = [262, 294, 330, 392, 440, 523, 587, 659, 784];           // la nota que sube con la poción
  const ACORDE = { exacto: [523, 659, 784, 1047], listo: [392, 523, 659] };

  /** La vuelta más corta entre dos ángulos. */
  const entre = (antes, ahora) => ((ahora - antes + Math.PI * 3) % VUELTA) - Math.PI;

  const FLECHA = '<svg class="po-flecha" viewBox="0 0 48 48" aria-hidden="true"><path d="M38 14A18 18 0 1 0 42 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M42 5v13H29z" fill="currentColor"/></svg>';

  tesoros.remover = function (portal, base, { recetario }) {
    const { HORARIO, RITMOS, SE_PASO, TOLERANCIA } = recetario, { sonido } = portal;
    const suena = (notas, separa = 0) => {
      if (sonido.ok() && sonido.ctx()) notas.forEach((nota, lugar) => sonido.nota(nota, lugar * separa, 0.5, 'sine', 0.08));
    };

    /**
     * Empieza a remover. `olla`: el caldero (olla.js); `lugar`: dónde se gira con el dedo; `zona`: dónde van las instrucciones;
     * `clases`: la de la poción o, en un elixir, las de sus tres pociones. Devuelve una promesa con true si quedó en su punto.
     */
    function empieza({ olla, lugar, zona, clases }) {
      zona.innerHTML = `<div class="po-remover"><p class="po-rumbo">${FLECHA}<b></b></p><p class="po-dice"></p>` +
        `<div class="po-punto" role="progressbar" aria-label="Qué tan cerca está de su punto" aria-valuemin="0" aria-valuemax="100"><i></i><span style="left:${100 * (1 - TOLERANCIA) / SE_PASO}%;width:${100 * 2 * TOLERANCIA / SE_PASO}%"></span></div>` +
        '<button type="button" class="verde-b po-gira">Mantén presionado para remover</button>' +
        '<p class="po-ayuda">También puedes girar el cucharón en círculos, dentro del caldero. Suéltalo cuando el dibujo de la espuma se vea entero.</p></div>';
      const barra = zona.querySelector('.po-punto'), lleva = barra.querySelector('i'), boton = zona.querySelector('.po-gira');
      const dice = zona.querySelector('.po-dice'), rumbo = zona.querySelector('.po-rumbo');
      let avance = 0, angulo = -0.6, girado = 0, desde = 0, dedo = null, solo = false, vuelta = 0, nota = 0, loUltimo = '';

      return new Promise((lista) => {
        function letrero(toca, aviso) {
          const horario = toca.lado === HORARIO, texto = aviso || RITMOS[toca.clase].dice;
          rumbo.classList.toggle('al-reves', !horario);
          rumbo.lastElementChild.textContent = horario ? 'Como el reloj' : 'Al revés del reloj';
          if (texto !== loUltimo) dice.textContent = loUltimo = texto;
          dice.classList.toggle('po-corrige', Boolean(aviso));
        }
        function muestra() {
          lleva.style.width = `${Math.min(100, 100 * avance / SE_PASO)}%`;
          barra.setAttribute('aria-valuenow', Math.round(Math.min(1, avance) * 100));
          barra.classList.toggle('en-su-punto', Math.abs(avance - 1) <= TOLERANCIA);
          olla.avance(avance);
          olla.brillo(Math.abs(avance - 1) <= TOLERANCIA ? 1 : 0);
        }
        /** Cuenta lo girado desde la última vez. */
        function cuenta(segundos) {
          const hizo = recetario.remueve(clases, avance, girado, segundos), giro = girado;
          girado = 0;
          avance = hizo.avance;
          const toca = recetario.loQueToca(clases, Math.min(avance, 1));
          if (hizo.cambio) {
            suena([1568, 2093], 0.09);
            olla.golpe();
          }
          letrero(toca, hizo.cambio ? '¡La campana! Ahora hacia el otro lado.' : !hizo.bien ? 'Es hacia el otro lado.' : hizo.salpica ? '¡Salpica! Más despacio.' : hizo.lento && giro ? 'Un poquito más rápido.' : '');
          lugar.classList.toggle('salpica', hizo.salpica);
          const sube = Math.floor(Math.min(1, avance) * (ESCALA.length - 1));
          if (sube > nota) suena([ESCALA[nota = sube]]);
          muestra();
          if (avance >= SE_PASO) termina();
        }
        function cuadro(ahora) {
          vuelta = requestAnimationFrame(cuadro);
          if (!desde) desde = ahora;
          const segundos = (ahora - desde) / 1000;
          if (segundos * 1000 < PASO) return;
          desde = ahora;
          if (solo) {
            const { lado, ritmo: [lento, rapido] } = recetario.loQueToca(clases, avance);
            girado = lado * VUELTA * (lento + (rapido - lento) * DEL_BOTON) * Math.min(segundos, 0.2);
            angulo += girado;
          }
          olla.cuchara(angulo, girado / segundos / VUELTA);
          cuenta(Math.min(segundos, 0.2));
        }
        function termina() {
          const exacto = recetario.alSoltar(avance) === 'exacto';
          cancelAnimationFrame(vuelta);
          lugar.classList.remove('se-remueve', 'salpica');
          suelta.forEach((quita) => quita());
          olla.cuchara();
          suena(exacto ? ACORDE.exacto : ACORDE.listo, 0.07);
          lista(exacto);
        }
        /** Al soltar, si ya casi está, termina; si le falta, se queda como va. */
        function alSoltar() {
          const removia = solo || dedo !== null;
          solo = false;
          dedo = null;
          boton.classList.remove('presionado');
          if (removia && recetario.alSoltar(avance) !== 'falta') termina();
        }
        const suelta = [];
        const oye = (quien, que, hace, opciones) => {
          quien.addEventListener(que, hace, opciones);
          suelta.push(() => quien.removeEventListener(que, hace, opciones));
        };
        oye(lugar, 'pointerdown', (toque) => {
          if (solo) return;
          toque.preventDefault();
          dedo = toque.pointerId;
          lugar.setPointerCapture(dedo);
          angulo = olla.anguloDe(toque.clientX, toque.clientY);
        });
        oye(lugar, 'pointermove', (toque) => {
          if (toque.pointerId !== dedo) return;
          const ahora = olla.anguloDe(toque.clientX, toque.clientY), giro = entre(angulo, ahora);
          girado += giro;
          angulo += giro;
        });
        for (const que of ['pointerup', 'pointercancel']) oye(lugar, que, (toque) => toque.pointerId === dedo && alSoltar());
        const presiona = () => {
          solo = true;
          boton.classList.add('presionado');
        };
        oye(boton, 'pointerdown', (toque) => {
          toque.preventDefault();
          boton.focus({ preventScroll: true });
          boton.setPointerCapture(toque.pointerId);
          presiona();
        });
        for (const que of ['pointerup', 'pointercancel']) oye(boton, que, alSoltar);
        oye(boton, 'contextmenu', (toque) => toque.preventDefault());
        oye(boton, 'keydown', (tecla) => {
          if (tecla.key !== ' ' && tecla.key !== 'Enter') return;
          tecla.preventDefault();
          if (!tecla.repeat) presiona();
        });
        oye(boton, 'keyup', (tecla) => (tecla.key === ' ' || tecla.key === 'Enter') && alSoltar());
        oye(boton, 'blur', alSoltar);

        lugar.classList.add('se-remueve');
        olla.cuchara(angulo);
        letrero(recetario.loQueToca(clases, 0), '');
        muestra();
        vuelta = requestAnimationFrame(cuadro);
      });
    }

    return { empieza };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
