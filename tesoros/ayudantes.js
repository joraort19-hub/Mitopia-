// Mitopía · tesoros: los Ayudantes de cuerda (página jardin.html).
//
// Los autómatas de la colección se mueven solos y saben trabajar. Uno a la vez, con una vuelta de cuerda, riega el jardín
// (las plantas maduran la mitad más rápido) o le da de comer a los Mitpets con lo más sencillo de la mochila. Trabaja
// aunque la página esté cerrada: cuenta las horas que tuvo cuerda. Qué piezas son ayudantes y cuánta cuerda aguantan está
// en papeles.js; lo que hacen lo calcula el portal al leer la partida (portal/src/partida/mientras-no-estabas.js).
//
// Se guarda en `clasico.tesoros.ayudante`: { id, nombre, tarea: 'riego' o 'comida', desde, hasta, visto: hasta cuándo se
// contó su trabajo, hizo: lo que falta contarle a quien juega }.
//
// Usa de `portal`: partida, guarda, diario, avisa, icono, escapa y uno. De `base`: pieza, mias, tengo, guardado, fuera,
// elige y los textos.
(function (tesoros) {
  'use strict';

  const TAREAS = {
    riego: { nombre: 'Regar el jardín', hace: 'riega tu jardín', logra: 'tus plantas maduran la mitad más rápido', ic: 'hoja' },
    comida: { nombre: 'Dar de comer', hace: 'le da de comer a tus Mitpets', logra: 'nadie pasa hambre mientras tengas comida sencilla en tu mochila', ic: 'comida' },
  };

  tesoros.ayudantes = function (portal, base, publicado) {
    const jardin = portal.uno('#jardin-dyn');
    if (!jardin) return null;
    const { escapa } = portal, papeles = publicado.papeles, mio = base.guardado();
    const zona = document.createElement('div');
    zona.className = 'caja ts-ayudantes';
    zona.id = 'ayudantes';
    jardin.insertAdjacentElement('afterend', zona);

    const losMios = () => base.mias().filter(papeles.esAyudante).sort((una, otra) => otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
    /** El que está trabajando ahora: su ficha, o null. */
    function deTurno() {
      const { id, hasta } = mio.ayudante;
      return id && hasta > Date.now() && base.tengo(id) ? base.pieza(id) : null;
    }

    function pinta() {
      const ficha = deTurno(), trabajo = mio.ayudante;
      let cuerpo;
      if (ficha) {
        const total = trabajo.hasta - trabajo.desde, queda = Math.max(0, trabajo.hasta - Date.now());
        cuerpo = `<div class="ts-trabaja"><span class="ts-trabaja-pieza">${portal.icono(ficha.id, 96)}<i class="ts-llave" aria-hidden="true"></i></span><div><b class="ts-nombre">${escapa(ficha.nombre)}</b>` +
          `<p>${base.ic(TAREAS[trabajo.tarea].ic)} Ahora ${TAREAS[trabajo.tarea].hace}: ${TAREAS[trabajo.tarea].logra}.</p>` +
          `<span class="ts-avance ts-cuerda" role="img" aria-label="Le queda ${Math.round(queda * 100 / total)} por ciento de cuerda"><i style="width:${Math.max(3, Math.round(queda * 100 / total))}%"></i></span>` +
          `<small>Le quedan ${base.cuantoFalta(queda)} de cuerda. Puedes cerrar la página: sigue trabajando.</small>` +
          `<p class="ts-dicho">«${escapa(papeles.AYUDANTES[ficha.id])}»</p>` +
          `<p class="fila"><button type="button" class="chico verde-b ts-cuerda-otra">Darle más cuerda</button><button type="button" class="chico gris ts-descansa">Que descanse</button></p></div></div>`;
      } else {
        const hay = losMios().length;
        cuerpo = `<ul class="ts-tareas">${Object.entries(TAREAS).map(([clave, tarea]) => `<li><button type="button" class="ts-plano ts-tarea" data-tarea="${clave}">${base.ic(tarea.ic)}<b>${tarea.nombre}</b><small>Así ${tarea.logra}.</small></button></li>`).join('')}</ul>` +
          (hay ? `<p class="nota">Elige la tarea y a quién le das cuerda. Tienes ${hay === 1 ? 'un ayudante' : `${hay} ayudantes`}.</p>` : '<p class="nota">Todavía no tienes un ayudante. Elige una tarea para ver cuáles hay y dónde los venden.</p>');
      }
      zona.innerHTML = `<h2>${base.ic('engrane')} Ayudantes de cuerda</h2><div class="in"><p class="ts-nota">Los autómatas de tu colección trabajan mientras no estás. Uno a la vez: mientras más raro, más horas aguanta su cuerda.</p>${cuerpo}</div>`;
    }

    function daCuerda(ficha, tarea) {
      const ahora = Date.now(), horas = papeles.cuerdaDe(ficha);
      mio.ayudante = { id: ficha.id, nombre: ficha.nombre, tarea, desde: ahora, hasta: ahora + horas * base.HORA, visto: ahora };
      portal.diario(`Le dimos cuerda a ${base.enFrase(ficha.nombre)}.`);
      portal.guarda();
      pinta();
      portal.avisa(`${ficha.nombre} ${TAREAS[tarea].hace} durante ${horas} horas. Ya te puedes ir con calma.`);
    }

    /** Los que hay en las tiendas, para quien no tiene ninguno. */
    function dondeHay() {
      return Object.keys(papeles.AYUDANTES).map(base.pieza).filter(Boolean).sort((una, otra) => una.precio - otra.precio).map((ficha) => {
        const donde = base.dondeSeConsigue(ficha);
        return `<li>${portal.icono(ficha.id, 48)}<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${papeles.cuerdaDe(ficha)} horas de cuerda · ${donde.enlace ? `<a href="${escapa(donde.enlace)}">${escapa(donde.texto)}</a>` : escapa(donde.texto)}</small></span></li>`;
      }).join('');
    }

    function eligeAyudante(tarea) {
      const fichas = losMios();
      if (!fichas.length) {
        base.ventana('Ayudantes de cuerda', `<p class="ts-nota">Todavía no tienes ninguno. Estos son todos los que hay y dónde se consiguen:</p><ul class="ts-lista ts-donde">${dondeHay()}</ul>`);
        return;
      }
      base.elige({
        titulo: TAREAS[tarea].nombre, fichas, nota: '¿A quién le das cuerda?',
        impide: (ficha) => (ficha.id === mio.ayudante.id ? '' : base.fuera(ficha.id)),
        detalle: (ficha) => `Aguanta ${papeles.cuerdaDe(ficha)} horas de cuerda`,
        alElegir: (ficha) => daCuerda(ficha, tarea),
      });
    }

    zona.addEventListener('click', (toque) => {
      const enTarea = toque.target.closest('.ts-tarea');
      if (enTarea) eligeAyudante(enTarea.dataset.tarea);
      else if (toque.target.closest('.ts-cuerda-otra')) daCuerda(base.pieza(mio.ayudante.id), mio.ayudante.tarea);
      else if (toque.target.closest('.ts-descansa')) {
        const { nombre } = mio.ayudante;
        mio.ayudante = {};
        portal.guarda();
        pinta();
        portal.avisa(`${nombre} ya descansa en tu mochila.`);
      }
    });
    pinta();
    return { pinta };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
