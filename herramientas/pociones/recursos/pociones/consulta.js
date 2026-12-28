// Mitopía · pociones: la Consulta de Doña Ruda (página consulta.html).
//
// Tres vecinos al día llegan a la Botica y cuentan qué les pasa. Entre los frascos que ya se saben hacer hay que dar con el que les sirve: si el
// primero no es, Doña Ruda dice de qué clase buscar y queda otro intento. La Botica pone las pociones; quien atiende gana
// Mitopuntos (dentro del tope diario) y reputación, y si cura a los tres, un frasco del agua viva de hoy.
//
// Quién viene y de qué se queja sale de las reglas (recetario.js), igual todo el día. Se guarda en `clasico.pociones.consulta`:
// { d: día, l: [{ f: frascos que no eran, ok: 1 curado, 0 no }] }, un renglón por paciente; mientras se le atiende no lleva `ok`.
(function (tesoros) {
  'use strict';

  const EXPERIENCIA = 5;
  const GRACIAS = [
    '¡Eso era! Ya me siento mucho mejor.', '¡Qué alivio! Se lo voy a contar a todo el mundo.', '¡Huele rico y funciona! Gracias, de corazón.',
    '¿Tan rápido? ¡Eres de lo mejor que hay en esta Botica!', '¡Justo lo que me hacía falta! Mañana te traigo pan.', '¡Mira nada más! Ya hasta quiero bailar.',
  ];
  const NO_ERA = ['Mmm… no. Eso no es lo que me pasa.', 'Está rica, pero sigo igual.', 'Creo que no me expliqué bien.'];

  tesoros.consulta = function (portal, base, { recetario, alacena, trazos }) {
    const zona = portal.uno('#consulta-dyn');
    if (!zona) return true;
    const { escapa, pociones } = portal, hoy = portal.hoy(), quieto = portal.quieto();

    const deAntes = () => alacena.conocidas().filter(({ id }) => pociones.lee().recetas[id] !== hoy).map(({ id }) => id);
    const pacientes = recetario.pacientesDe(portal.azar(`consulta${hoy}`), pociones.vecinos, alacena.recetas, deAntes());
    /** Cómo va la fila de hoy, para escribir. */
    function laFila() {
      const suyo = pociones.cuaderno();
      if (suyo.consulta.d !== hoy) suyo.consulta = { d: hoy, l: [] };
      return suyo.consulta.l;
    }
    const comoVa = () => (pociones.lee().consulta || {}).d === hoy ? pociones.lee().consulta.l : [];
    const elTurno = () => {
      const va = comoVa(), abierto = va.findIndex(({ ok }) => ok === undefined);
      return abierto < 0 ? va.length : abierto;
    };
    let turno = elTurno();                     // a quién se está viendo: al terminar con alguien no cambia hasta que pase el siguiente

    const figura = ({ id, nombre }) => `<img class="po-vecino" src="img/personajes/${id}.webp" alt="${escapa(nombre)}" decoding="async">`;
    const laPaga = (clase, fallos) => Math.round(recetario.PAGA[clase] / (fallos ? 2 : 1));

    // ------------------------------------------------------------ la escena

    /** Los tres lugares de la fila, con quien ya pasó y quien falta. */
    function laEspera() {
      const va = comoVa();
      return `<ol class="po-espera-turno" aria-label="La fila de hoy">${pacientes.map(({ quien }, lugar) => {
        const { ok } = va[lugar] || {}, es = ok === 1 ? 'curado' : ok === 0 ? 'se-fue' : lugar === turno ? 'toca' : 'espera';
        return `<li class="${es}"><img src="img/personajes/${quien.id}.webp" alt="" decoding="async"><span>${escapa(quien.nombre)}<small>${{ curado: 'Ya se siente bien', 'se-fue': 'Lo atendió Doña Ruda', toca: 'Su turno', espera: 'Espera' }[es]}</small></span></li>`;
      }).join('')}</ol>`;
    }

    const frascoDe = (id, probados, listo) => `<li><button type="button" class="po-frasco-mesa${probados.includes(id) ? ' no' : ''}" data-id="${id}"${listo || probados.includes(id) ? ' disabled' : ''}>${trazos.frasco(id, 84)}<span>${escapa(alacena.receta(id).nombre)}</span></button></li>`;

    function escena(dice, pie, listo = false) {
      const { quien, opciones } = pacientes[turno], { p: probados = [] } = comoVa()[turno] || {};
      return `<section class="po-escena po-mostrador" aria-label="La Consulta"><div class="po-fondo" aria-hidden="true"></div>` +
        `<div class="po-paciente">${figura(quien)}<div class="po-dice-vecino" role="status"><b>${escapa(quien.nombre)}</b><p>${dice}</p></div></div>` +
        `<div class="po-mesa"><p class="po-pregunta">${pie}</p><ul>${opciones.map((id) => frascoDe(id, probados, listo)).join('')}</ul></div></section>`;
    }
    const conRuda = (dice) => trazos.ruda(dice);

    function pinta() {
      if (!pacientes.length) {
        const sabe = alacena.conocidas().length;
        zona.innerHTML = conRuda(sabe < recetario.PARA_CONSULTAR ?
          `La gente llega con cada cosa que hay que saber qué darle. Cuando sepas hacer ${recetario.PARA_CONSULTAR} pociones te dejo el mostrador. Ya sabes ${sabe}. <a class="btn verde-b chico" href="pociones.html">Ir al caldero</a>` :
          `¡Ya sabes hacer ${sabe}! Descansa: mañana te dejo el mostrador y atiendes a tus primeros pacientes.`);
        return;
      }
      if (turno >= pacientes.length) {
        terminaElDia();
        return;
      }
      const { quien, receta } = pacientes[turno];
      const pista = (comoVa()[turno] || {}).f ? `Doña Ruda te dice bajito: busca ${{ filtro: 'entre los filtros de amistad', tonico: 'entre los tónicos de viaje', brebaje: 'entre los brebajes de oficio', esencia: 'entre las esencias de sorpresa', remedio: 'entre los remedios' }[alacena.receta(receta).clase]}. Te queda un intento.` : `¿Qué le das a ${escapa(quien.nombre)}?`;
      zona.innerHTML = laEspera() + escena(`«${escapa(alacena.receta(receta).queja)}»`, pista);
    }

    function terminaElDia() {
      const curados = comoVa().filter(({ ok }) => ok).length;
      zona.innerHTML = laEspera() + conRuda(`${curados === pacientes.length ? '¡Los tres salieron caminando derechitos!' : curados ? `Hoy curaste a ${curados} de ${pacientes.length}. Nada mal.` : 'Hoy no fue nuestro día, pero nadie nace sabiendo.'} Mañana llegan otros ${pacientes.length}. <a class="btn chico" href="pociones.html">Volver al caldero</a>`);
    }

    // ------------------------------------------------------------ dar un frasco

    /** Lo que gana quien lo curó, ya guardado. Devuelve los renglones para contarlo. */
    function cobra(fallos, clase) {
      const suyo = pociones.cuaderno(), antes = alacena.rango(), pagado = portal.cobraDelDia('consulta', laPaga(clase, fallos));
      const reputacion = fallos ? recetario.REPUTACION.curaTarde : recetario.REPUTACION.cura;
      suyo.rep += reputacion;
      suyo.curados = (suyo.curados | 0) + 1;
      const gana = [pagado ? `${portal.numero(pagado)} Mitopuntos` : '', `${reputacion} de reputación`].filter(Boolean), dice = [`Ganaste ${base.enSerie(gana)}.`];
      if (!pagado) dice.push('Hoy ya llegaste a tu tope de Mitopuntos.');
      if (comoVa().length === pacientes.length && comoVa().every(({ ok }) => ok)) {
        const viva = alacena.aguaViva(), { n = 0, d = '' } = suyo.aguas[viva] || {};
        if (n < pociones.frascosPorTierra) {
          suyo.aguas[viva] = { n: n + 1, d };
          dice.push(`Curaste a los ${pacientes.length} de hoy y Doña Ruda te regala un frasco de ${escapa(pociones.aguas()[viva].nombre)}.`);
        }
      }
      if (alacena.rango() > antes) dice.push(`Ahora eres ${recetario.RANGOS[alacena.rango()].nombre}. ${recetario.RANGOS[alacena.rango()].da}`);
      return [...dice, ...portal.experiencia(EXPERIENCIA)];
    }

    function da(id) {
      const { quien, receta: cual } = pacientes[turno], receta = alacena.receta(cual), fila = laFila();
      const renglon = fila[turno] || (fila[turno] = { f: 0, p: [] }), azar = portal.azar(`gracias${hoy}${turno}`);
      if (id !== cual) {
        renglon.f++;
        renglon.p.push(id);
        portal.sonido.fx('mal');
        if (renglon.f < recetario.INTENTOS) {
          portal.guarda();
          pinta();
          zona.querySelector('.po-dice-vecino p').textContent = `«${NO_ERA[Math.floor(azar() * NO_ERA.length)]} ${receta.queja}»`;
          mueve('niega');
          return;
        }
      }
      const bien = id === cual;
      renglon.ok = bien ? 1 : 0;
      const gano = bien ? cobra(renglon.f, receta.clase) : ['Le tocaba otra cosa. Doña Ruda ya se la dio.'];
      if (turno === 0) portal.diario('Atendí el mostrador de la Botica con Doña Ruda.');
      portal.guarda();
      const ultimo = turno === pacientes.length - 1;
      zona.innerHTML = laEspera() + escena(bien ? `«${GRACIAS[Math.floor(azar() * GRACIAS.length)]}»` : `«No era eso, pero ya me dieron ${escapa(receta.nombre)}. Gracias por intentarlo.»`,
        `<b>${escapa(receta.nombre)}</b> ${escapa(receta.porque)}`, true);
      zona.querySelector(`[data-id="${cual}"]`).classList.add('si');
      zona.querySelector('.po-mesa').insertAdjacentHTML('beforeend', `<p class="po-gano${bien ? '' : ' po-otra-vez'}" role="status">${gano.join(' ')}</p><button type="button" class="verde-b po-pasa">${ultimo ? 'Cerrar el mostrador' : `Que pase ${escapa(pacientes[turno + 1].quien.nombre)}`}</button>`);
      if (bien) portal.sonido.fx('compra');
      mueve(bien ? 'brinca' : 'niega');
      zona.querySelector('.po-pasa').focus({ preventScroll: true });
    }

    function mueve(como) {
      if (!quieto) zona.querySelector('.po-vecino').classList.add(como);
    }

    zona.addEventListener('click', ({ target }) => {
      const frasco = target.closest('.po-frasco-mesa');
      if (frasco && !frasco.disabled) da(frasco.dataset.id);
      else if (target.closest('.po-pasa')) {
        turno++;
        pinta();
      }
    });
    pinta();
    return { pacientes };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
