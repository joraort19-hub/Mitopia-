// Mitopía · pociones: lo que las cuatro páginas dibujan igual: el frasco de una poción, el signo de su clase, el frasquito de
// agua, los tres renglones de un acertijo, lo que ya se sabe de él y el globo donde habla Doña Ruda.
(function (tesoros) {
  'use strict';

  tesoros.trazos = function (portal, base, { recetario, alacena }) {
    const { escapa } = portal, aguas = portal.pociones.aguas();

    /** El signo de una clase, de su color. */
    const signo = (clave, lado = 20) => {
      const { trazo, color, nombre } = recetario.claseDe(clave);
      return `<svg class="po-signo" viewBox="0 0 24 24" width="${lado}" height="${lado}" role="img" aria-label="${nombre}" style="--clase:${color}"><path fill="currentColor" fill-rule="evenodd" d="${trazo}"/></svg>`;
    };

    /** El dibujo de una poción; desde que se hace tres veces, puede llevar su frasco de gala. `velado`: solo la silueta. */
    function frasco(id, lado, { velado = false, gala = false } = {}) {
      const receta = alacena.receta(id), archivo = `img/pociones/${gala && receta.gala ? `${id}-gala` : id}.webp`;
      const tapado = velado && !portal.pociones.esLaMuestra(archivo);
      return `<img class="po-frasco${tapado ? ' velado' : ''}" src="${archivo}" width="${lado}" height="${lado}" alt="${tapado ? 'Una poción por descubrir' : escapa(receta.nombre)}" loading="lazy" decoding="async">`;
    }
    const conGala = (id) => alacena.vecesHecha(id) >= recetario.VECES_PARA_LA_GALA;

    /** Un frasquito con el agua de una tierra. */
    const agua = (tierra, lado = 40) =>
      `<svg class="po-agua" viewBox="0 0 48 66" width="${Math.round(lado * 48 / 66)}" height="${lado}" aria-hidden="true" style="--agua:${aguas[tierra].color}"><path d="M18 15v9C10 28 5 35 5 43c0 10 8 17 19 17s19-7 19-17c0-8-5-15-13-19v-9z" fill="#ffffffb0" stroke="#3b2416" stroke-width="3" stroke-linejoin="round"/><path d="M8 40c5-4 10 3 16 0s11-3 16 0c1 9-6 17-16 17S7 49 8 40z" fill="var(--agua)"/><path d="M12 36c1-4 4-7 7-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M17 5h14l-1 11H18z" fill="#c98f4e" stroke="#3b2416" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

    /** El dibujo de un tesoro: el suyo o, si lo presta Doña Ruda, el de su familia. */
    const tesoro = (ficha, lado) => (ficha.id === alacena.PRESTADO ? `<span class="po-prestado" style="width:${lado}px;height:${lado}px">${base.dibujo(ficha.familia, Math.round(lado * 0.62))}</span>` : portal.icono(ficha.id, lado));

    const acertijo = ({ acertijo: versos }) => `<p class="po-acertijo">${versos.map((verso) => `<span>${escapa(verso)}</span>`).join('')}</p>`;

    /** Lo que ya se sabe de un acertijo, en una línea; '' si nada. */
    function apuntes(id) {
      const tierra = alacena.confirmado(id, 'agua'), fruto = alacena.confirmado(id, 'fruto'), familia = alacena.confirmado(id, 'tesoro');
      const sabe = [tierra && aguas[tierra].nombre, fruto && alacena.nombreDelFruto(fruto), familia && base.familia(familia).nombre].filter(Boolean);
      return sabe.length ? `<p class="po-apuntes">Ya sabes: ${escapa(base.enSerie(sabe))}.</p>` : '';
    }

    /** Qué falta para que se abra un cuaderno. */
    const cerrado = (clase) => (clase === 'elixir' ?
      `Se abre cuando seas ${recetario.RANGOS[recetario.ALQUIMISTA].nombre}. Te falta reputación: se gana descubriendo pociones y atendiendo en la <a href="pociones.html?hoja=consulta">Consulta</a>.` :
      `Doña Ruda lo abre cuando sepas hacer ${recetario.claseDe(clase).abre} pociones. Ya sabes ${alacena.conocidas().length}.`);

    /** Doña Ruda, que habla. `dice` es HTML. */
    const ruda = (dice) => `<div class="po-ruda"><img src="img/especies/ruko.svg" width="58" height="58" alt=""><p><b>Doña Ruda</b>${dice}</p></div>`;

    return { signo, frasco, conGala, agua, tesoro, acertijo, apuntes, cerrado, ruda };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
