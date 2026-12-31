// Mitopía · tesoros: la Orquesta (página tesoros.html?hoja=orquesta).
//
// La banda tiene cinco sillas y cada instrumento de la colección toca su parte del tema de una tierra: la melodía, el
// acompañamiento, el bajo, el ritmo y los adornos. Ensayar es libre. Una vez al día se da el concierto, en la tierra que
// toca ese día, y el público lo premia con una a tres estrellas. Las tierras con sus tres estrellas forman la gira.
//
// La música la hace el portal con herramientas/paisaje-sonoro (orquesta.js): aquí se decide qué timbre va en cada silla.
// Qué timbre tiene cada pieza y dónde luce está en papeles.js.
//
// Se guarda en `clasico.tesoros.orquesta`: `banda` ({ silla: id }), `dia` (el último concierto) y `gira` ({ tierra:
// estrellas, las mejores }).
//
// Usa de `portal`: partida, guarda, hoy, tierras, enFrase, orquesta, paga, cobraDelDia, experiencia, diario, avisa,
// icono, retrato, pintaRetratos, escapa, numero y uno. De `base`: pieza, mias, tengo, fuera, guardado, elige y los textos.
(function (tesoros) {
  'use strict';

  // Lo que suma cada silla ocupada y lo que suma la banda entera.
  const PUNTOS = { tocar: 10, lucir: 6, deLaTierra: 4, bandaCompleta: 15, todosDistintos: 10 };
  // Desde cuántos puntos se gana cada estrella: 1, 2 y 3. Una banda completa de instrumentos sencillos, bien sentados,
  // llega a dos; la tercera pide instrumentos de esa tierra o más raros.
  const ESTRELLAS = [40, 85, 115];
  const PREMIOS = [0, 1500, 3500, 7000];          // Mitopuntos del concierto, según sus estrellas
  const PRIMERA_VEZ = 10000;                      // por llenar de estrellas una tierra de la gira
  const DURA_EL_CONCIERTO = 14000;                // milisegundos

  /** La tierra donde toca el concierto ese día («AAAA-MM-DD»): las nueve, en orden, una por día. */
  function tierraDelDia(dia, tierras) {
    return tierras[Math.floor(Date.parse(`${dia}T12:00:00Z`) / 86400000) % tierras.length];
  }

  /**
   * La calificación de una banda ({ silla: ficha }) en una tierra: { puntos, estrellas, sillas: { silla: { puntos, luce,
   * deLaTierra } }, completa, distintos }. `tono` da de 0 a 4 según la rareza.
   */
  function califica(banda, tierra, papeles, tono) {
    const sillas = {}, timbres = new Set();
    let puntos = 0;
    for (const { clave } of papeles.SILLAS) {
      const ficha = banda[clave];
      if (!ficha) continue;
      const timbre = papeles.timbreDe(ficha), luce = papeles.luce(clave, timbre), deLaTierra = ficha.tierra === tierra;
      const suma = PUNTOS.tocar + (luce ? PUNTOS.lucir : 0) + (deLaTierra ? PUNTOS.deLaTierra : 0) + tono(ficha.nivel);
      sillas[clave] = { puntos: suma, luce, deLaTierra };
      timbres.add(timbre);
      puntos += suma;
    }
    const cuantas = Object.keys(sillas).length, completa = cuantas === papeles.SILLAS.length, distintos = completa && timbres.size === cuantas;
    puntos += (completa ? PUNTOS.bandaCompleta : 0) + (distintos ? PUNTOS.todosDistintos : 0);
    return { puntos, estrellas: ESTRELLAS.filter((desde) => puntos >= desde).length, sillas, completa, distintos };
  }

  /** La mejor banda que se arma con esas piezas: en cada silla, la que más suma, sin repetir. */
  function acomoda(fichas, tierra, papeles, tono) {
    const banda = {}, sentadas = new Set();
    // Primero las sillas con menos candidatas, para no dejar vacía la que solo una pieza puede llenar.
    const candidatas = papeles.SILLAS.map(({ clave }) => [clave, fichas.filter((ficha) => papeles.cabe(clave, papeles.timbreDe(ficha)))]);
    for (const [clave, suyas] of candidatas.sort((una, otra) => una[1].length - otra[1].length)) {
      const vale = (ficha) => (papeles.luce(clave, papeles.timbreDe(ficha)) ? PUNTOS.lucir : 0) + (ficha.tierra === tierra ? PUNTOS.deLaTierra : 0) + tono(ficha.nivel);
      const [mejor] = suyas.filter((ficha) => !sentadas.has(ficha.id)).sort((una, otra) => vale(otra) - vale(una));
      if (!mejor) continue;
      banda[clave] = mejor;
      sentadas.add(mejor.id);
    }
    return banda;
  }

  tesoros.orquesta = function (portal, base, publicado) {
    const zona = portal.uno('#orquesta-dyn');
    if (!zona) return null;
    const { escapa, numero, tierras } = portal, papeles = publicado.papeles, mio = base.guardado().orquesta;
    const LAS_TIERRAS = Object.keys(tierras), deHoy = tierraDelDia(portal.hoy(), LAS_TIERRAS);
    const banda = mio.banda || (mio.banda = {}), gira = mio.gira || (mio.gira = {});
    let tierra = deHoy, suena = false, enConcierto = 0;

    const instrumentos = () => base.mias().filter((ficha) => papeles.timbreDe(ficha));
    const yaToco = () => mio.dia === portal.hoy();
    /** Quién está sentado: { silla: ficha }. Una pieza que ya no está o que anda fuera deja su silla. */
    function sentados() {
      const fichas = {};
      for (const { clave } of papeles.SILLAS) if (banda[clave] && base.tengo(banda[clave]) && !base.fuera(banda[clave])) fichas[clave] = base.pieza(banda[clave]);
      return fichas;
    }
    const laCalificacion = (donde) => califica(sentados(), donde, papeles, base.tono);
    const lasEstrellas = (cuantas) => `<span class="ts-estrellas" role="img" aria-label="${cuantas} de ${ESTRELLAS.length} estrellas">${'★'.repeat(cuantas)}<i>${'☆'.repeat(ESTRELLAS.length - cuantas)}</i></span>`;

    // ------------------------------------------------------------ lo que se ve

    function silla({ clave, nombre, hace }, quienes, notas) {
      const ficha = quienes[clave], nota = notas[clave];
      if (!ficha) {
        return `<li class="ts-silla vacia"><button type="button" class="ts-plano ts-sienta" data-silla="${clave}"><span class="ts-atril" aria-hidden="true">＋</span><b>${nombre}</b><small>${hace}</small><small class="ts-elige-uno">Elegir instrumento</small></button></li>`;
      }
      return `<li class="ts-silla"><button type="button" class="ts-plano ts-sienta" data-silla="${clave}" aria-label="${nombre}: ${escapa(ficha.nombre)}. Cambiar"><span class="ts-atril">${portal.icono(ficha.id, 72)}</span><b>${nombre}</b>` +
        `<small class="ts-toca">${escapa(ficha.nombre)}</small><small class="ts-senas">${nota.luce ? '<span class="ts-sena eco">Luce aquí</span>' : ''}${nota.deLaTierra ? '<span class="ts-sena grado">De esta tierra</span>' : ''}</small></button></li>`;
    }

    /** Lo que le falta a la banda para la estrella que sigue, en una frase. */
    function consejo(nota) {
      const libre = papeles.SILLAS.find(({ clave }) => !nota.sillas[clave]);
      if (!Object.keys(nota.sillas).length) return 'Sienta a tu primer instrumento: con uno solo ya se oye el tema.';
      if (nota.estrellas === ESTRELLAS.length) return 'Así se oye una banda de tres estrellas.';
      if (libre) return `Falta alguien en la silla de ${libre.nombre.toLowerCase()}. La banda completa suma ${PUNTOS.bandaCompleta} puntos más.`;
      const apagada = papeles.SILLAS.find(({ clave }) => !nota.sillas[clave].luce);
      if (apagada) return `En la silla de ${apagada.nombre.toLowerCase()} luciría más otro instrumento: ahí van bien los que ${apagada.hace.startsWith('lleva') ? 'se golpean o se sacuden' : `suenan como ${losQueLucen(apagada)}`}.`;
      if (!nota.distintos) return 'Hay dos instrumentos que suenan igual. Con cinco sonidos distintos ganas más puntos.';
      return `Un instrumento ${portal.enFrase('de', tierra)}, o uno más raro, le da el brillo que falta.`;
    }
    const COMO_SUENAN = { flauta: 'una flauta', arpa: 'un arpa', guitarron: 'un guitarrón', campana: 'una campana' };
    const losQueLucen = (una) => COMO_SUENAN[una.lucen.find((timbre) => COMO_SUENAN[timbre])];

    /** El mapa de esa tierra, con su dirección completa: dentro de una variable de CSS, una relativa partiría de la hoja de estilos. */
    const elFondo = (una) => new URL(`img/${una === 'isla' ? 'isla' : `ciudad-${una}`}-480.webp`, document.baseURI).href;

    function pinta() {
      const quienes = sentados(), nota = laCalificacion(tierra), puedo = tierra === deHoy && !yaToco(), hay = Object.keys(quienes).length;
      const siguiente = ESTRELLAS[nota.estrellas], tope = ESTRELLAS[ESTRELLAS.length - 1];
      const publico = (portal.partida().pets || []).slice(0, 5).map((criatura, indice) => `<span>${portal.retrato(indice, 72, criatura.name)}</span>`).join('');
      zona.innerHTML = `<div class="caja ts-orquesta"><h2>${base.ic('campana')} Tu banda <small>${escapa(tierras[tierra])}</small></h2><div class="in">` +
        `<p class="ts-nota">Cada instrumento de tu colección toca su parte de la música de la tierra. Ensaya cuanto quieras. Hoy el concierto es <b>${escapa(portal.enFrase('en', deHoy))}</b>${yaToco() ? ' y ya lo diste: mañana toca en otra tierra' : ''}.</p>` +
        `<div class="ts-escenario${suena ? ' suena' : ''}" data-tierra="${tierra}" style="--telon:url(${elFondo(tierra)})">` +
        `<span class="ts-telon" aria-hidden="true"></span><ul class="ts-sillas">${papeles.SILLAS.map((una) => silla(una, quienes, nota.sillas)).join('')}</ul>` +
        `<span class="ts-musica" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i><i>♬</i><i>♪</i></span><div class="ts-publico" aria-hidden="true">${publico}</div></div>` +
        `<div class="ts-aplauso"><span class="ts-barra ts-medidor" role="img" aria-label="${nota.puntos} puntos"><i style="width:${Math.min(100, Math.round(nota.puntos * 100 / tope))}%"></i></span>` +
        `<p>${lasEstrellas(nota.estrellas)} <b>${nota.puntos} puntos.</b> ${siguiente ? `Con ${siguiente} ganas ${nota.estrellas ? 'otra' : 'la primera'} estrella. ` : ''}${escapa(consejo(nota))}</p></div>` +
        `<div class="ts-mandos"><button type="button" class="azul ts-ensaya"${hay ? '' : ' disabled'} aria-pressed="${suena}">${suena ? 'Callar' : 'Ensayar'}</button>` +
        `<button type="button" class="verde-b ts-da"${hay && puedo && !enConcierto ? '' : ' disabled'}>${enConcierto ? 'En concierto…' : yaToco() ? 'Mañana hay otro concierto' : tierra === deHoy ? 'Dar el concierto de hoy' : `Hoy se toca ${escapa(portal.enFrase('en', deHoy))}`}</button>` +
        `<button type="button" class="gris ts-acomoda">Que se acomoden solos</button></div><p class="ts-dicho-orquesta" role="status"></p></div></div>${laGira()}`;
      portal.pintaRetratos();
    }

    function laGira() {
      const llenas = LAS_TIERRAS.filter((una) => gira[una] === ESTRELLAS.length).length;
      return `<div class="caja ts-gira"><h2>${base.ic('mapa')} La gira <small>${llenas} de ${LAS_TIERRAS.length} tierras con sus tres estrellas</small></h2><div class="in">` +
        `<p class="ts-nota">Cada día el concierto es en una tierra. La primera vez que ganas tres estrellas en una, su gente te regala <b>${numero(PRIMERA_VEZ)} MP</b>. Toca una tierra para ensayar su tema.</p>` +
        `<ul class="ts-tierras">${LAS_TIERRAS.map((una) => `<li><button type="button" class="ts-plano ts-tierra-gira${una === tierra ? ' abierta' : ''}" data-tierra="${una}" aria-pressed="${una === tierra}">` +
          `<img src="img/escudos/esc-${una}-64.webp" width="40" height="40" alt=""><b>${escapa(tierras[una])}</b>${lasEstrellas(gira[una] | 0)}${una === deHoy ? '<small class="ts-sena grado">Hoy</small>' : ''}</button></li>`).join('')}</ul></div></div>`;
    }

    // ------------------------------------------------------------ tocar

    const losTimbres = () => {
      const quienes = sentados();
      return papeles.SILLAS.map(({ clave }) => (quienes[clave] ? papeles.timbreDe(quienes[clave]) : ''));
    };

    /** Empieza a sonar (o vuelve a empezar, si cambió la banda). Dice en la página si el navegador no dejó. */
    async function toca() {
      suena = true;
      const empezo = await portal.orquesta.toca(tierra, losTimbres());
      if (!empezo && suena) dice('Tu navegador no dejó encender el sonido. Revisa que la página no esté en silencio.');
      const escenario = portal.uno('.ts-escenario', zona);
      if (escenario) escenario.style.setProperty('--pulso', `${portal.orquesta.pulso()}s`);
    }
    function calla() {
      suena = false;
      portal.orquesta.calla();
    }
    const dice = (texto) => { portal.uno('.ts-dicho-orquesta', zona).textContent = texto; };

    function vuelveATocar() {
      if (!Object.keys(sentados()).length) calla();
      pinta();
      if (suena) toca();
    }

    function sienta(cual) {
      const laSilla = papeles.SILLAS.find((una) => una.clave === cual), quienes = sentados(), ahora = quienes[cual];
      const caben = instrumentos().filter((ficha) => papeles.cabe(cual, papeles.timbreDe(ficha)));
      const vale = (ficha) => (papeles.luce(cual, papeles.timbreDe(ficha)) ? 100 : 0) + (ficha.tierra === tierra ? 10 : 0) + ficha.nivel;
      const marco = base.elige({
        titulo: `Silla de ${laSilla.nombre.toLowerCase()}`, clase: 'ts-ventana-orquesta',
        nota: `Quien se sienta aquí ${laSilla.hace}.${cual === 'ritmo' ? ' Es la silla de los tambores, las panderetas y las maracas.' : ''}`,
        fichas: caben.sort((una, otra) => vale(otra) - vale(una) || una.nombre.localeCompare(otra.nombre, 'es')),
        impide: (ficha) => base.fuera(ficha.id),
        detalle: (ficha) => {
          const donde = papeles.SILLAS.find((una) => quienes[una.clave] && quienes[una.clave].id === ficha.id);
          return [papeles.luce(cual, papeles.timbreDe(ficha)) ? 'Luce en esta silla' : 'Toca aquí, aunque luce más en otra', donde ? (donde.clave === cual ? 'ya está aquí' : `ahora está en la de ${donde.nombre.toLowerCase()}`) : ''].filter(Boolean).join(' · ');
        },
        vacio: `Todavía no tienes un instrumento para esta silla. Los venden en <a href="${tiendaDeMusica().enlace}">${escapa(tiendaDeMusica().nombre)}</a> y en las tiendas de cada tierra.`,
        pie: ahora ? '<div class="ts-pie"><span></span><button type="button" class="gris ts-levanta">Dejar la silla libre</button></div>' : '',
        alElegir: (ficha) => {
          for (const { clave } of papeles.SILLAS) if (banda[clave] === ficha.id) delete banda[clave];
          banda[cual] = ficha.id;
          portal.guarda();
          vuelveATocar();
        },
      });
      const levanta = marco.querySelector('.ts-levanta');
      if (levanta) levanta.addEventListener('click', () => { marco.close(); delete banda[cual]; portal.guarda(); vuelveATocar(); });
    }

    /** Dónde venden instrumentos: la tienda que tenga alguno, o la Tienda de Magia si no hay otra. */
    function tiendaDeMusica() {
      for (const id of Object.keys(portal.datos.acc)) {
        const ficha = base.pieza(id);
        const [tienda] = papeles.timbreDe(ficha) ? portal.tiendasDe(id) : [];
        if (tienda && !tienda.deVezEnCuando) return tienda;
      }
      return { nombre: 'Tienda de Magia', enlace: 'tiendas.html?hoja=boutique' };
    }

    function acomodaATodos() {
      const libres = instrumentos().filter((ficha) => !base.fuera(ficha.id));
      if (!libres.length) { sienta('melodia'); return; }
      const mejor = acomoda(libres, tierra, papeles, base.tono);
      for (const { clave } of papeles.SILLAS) if (mejor[clave]) banda[clave] = mejor[clave].id; else delete banda[clave];
      portal.guarda();
      vuelveATocar();
    }

    async function daElConcierto() {
      if (enConcierto || yaToco()) return;
      const nota = laCalificacion(deHoy);
      enConcierto = 1;
      pinta();
      await toca();
      portal.uno('.ts-escenario', zona).classList.add('suena', 'de-gala');
      dice(`Se abre el telón ${portal.enFrase('en', deHoy)}…`);
      setTimeout(() => termina(nota), DURA_EL_CONCIERTO);
    }

    function termina(nota) {
      enConcierto = 0;
      if (yaToco()) return;                       // la misma partida, en otra pestaña
      const antes = gira[deHoy] | 0, llena = nota.estrellas === ESTRELLAS.length && antes < ESTRELLAS.length;
      mio.dia = portal.hoy();
      gira[deHoy] = Math.max(antes, nota.estrellas);
      const pagado = PREMIOS[nota.estrellas] ? portal.cobraDelDia('orquesta', PREMIOS[nota.estrellas]) : 0;
      if (llena) portal.paga(PRIMERA_VEZ);
      const avisos = portal.experiencia(4 + 2 * nota.estrellas);
      portal.diario(`Dimos un concierto ${portal.enFrase('en', deHoy)}${nota.estrellas ? ` y ganamos ${nota.estrellas} ${nota.estrellas === 1 ? 'estrella' : 'estrellas'}` : ''}.`);
      portal.guarda();
      calla();
      pinta();
      const aplauso = ['El público aplaudió con cariño y pide más instrumentos.', 'El público aplaudió con gusto.', '¡Aplausos de pie y dos bises!', '¡Una ovación! Nadie quería irse.'][nota.estrellas];
      base.ventana(`Concierto ${escapa(portal.enFrase('en', deHoy))}`, `<div class="ts-fin-concierto">${lasEstrellas(nota.estrellas)}<p><b>${aplauso}</b></p>` +
        `<p class="ts-eco-premio">${pagado ? `Ganaste ${numero(pagado)} MP.` : nota.estrellas ? 'Tu medidor de hoy ya está lleno: el aplauso es tuyo.' : 'Con 40 puntos ganas la primera estrella y su premio.'}${llena ? ` Y la gente ${escapa(portal.enFrase('de', deHoy))} te regaló ${numero(PRIMERA_VEZ)} MP por tus tres estrellas.` : ''}</p>` +
        `<p class="nota">${avisos.map(escapa).join(' ')} Mañana el concierto es en otra tierra.</p></div>`);
    }

    zona.addEventListener('click', (toque) => {
      const enSilla = toque.target.closest('.ts-sienta'), enTierra = toque.target.closest('.ts-tierra-gira');
      if (enConcierto) return;
      if (enSilla) sienta(enSilla.dataset.silla);
      else if (toque.target.closest('.ts-ensaya')) {
        if (suena) { calla(); pinta(); } else { suena = true; vuelveATocar(); }
      } else if (toque.target.closest('.ts-da')) daElConcierto();
      else if (toque.target.closest('.ts-acomoda')) acomodaATodos();
      else if (enTierra) { tierra = enTierra.dataset.tierra; vuelveATocar(); zona.scrollIntoView({ block: 'start' }); }
    });
    pinta();
    return { pinta };
  };

  tesoros.orquesta.reglas = { PUNTOS, ESTRELLAS, PREMIOS, PRIMERA_VEZ, tierraDelDia, califica, acomoda };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
