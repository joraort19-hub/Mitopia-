// Mitopía · pociones: los cuentos de Doña Ruda.
//
// Al completar las cinco pociones de una tierra, Doña Ruda cuenta un pedazo de la historia de su caldero. Cuando ya contó los
// nueve, falta el último. Los textos llegan en libro.js; cuáles ya se oyeron, en alacena.js.
(function (tesoros) {
  'use strict';

  tesoros.cuentos = function (portal, base, { libro, alacena }) {
    const { escapa } = portal, deLaTierra = (tierra) => libro.CUENTOS.find((cuento) => cuento.tierra === (tierra === alacena.EPILOGO ? '' : tierra));

    /** Abre el cuento de una tierra (o el último, con `alacena.EPILOGO`) y lo apunta. `alCerrar` corre al cerrar la ventana. */
    function cuenta(tierra, alCerrar = () => {}) {
      const { titulo, relato } = deLaTierra(tierra), premio = alacena.oye(tierra);
      const elUltimo = tierra !== alacena.EPILOGO && alacena.puedeOir(alacena.EPILOGO) && !alacena.yaLoOyo(alacena.EPILOGO);
      const marco = base.ventana(escapa(titulo), `<div class="po-cuento"><p>${escapa(relato)}</p></div>` +
        `${premio ? `<p class="po-premio">Doña Ruda te dio ${portal.numero(premio)} Mitopuntos y un abrazo.</p>` : ''}` +
        `<p class="po-cuento-pie">${elUltimo ? '<button type="button" class="verde-b po-ultimo">Oír el último cuento</button>' : '<button type="button" class="ts-cierra">Gracias, Doña Ruda</button>'}</p>`, 'po-ventana-cuento');
      let sigue = false;
      marco.addEventListener('click', ({ target }) => {
        if (!target.closest('.po-ultimo')) return;
        sigue = true;
        marco.close();
        cuenta(alacena.EPILOGO, alCerrar);
      });
      marco.addEventListener('close', () => sigue || alCerrar());
      return marco;
    }

    return { cuenta, titulo: (tierra) => deLaTierra(tierra).titulo };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
