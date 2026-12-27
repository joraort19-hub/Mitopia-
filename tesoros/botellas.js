// Mitopía · tesoros: las botellas al mar (página botellas.html, en el muelle de Ciudad Coralina).
//
// Se lanza al mar un objeto de colección dentro de una botella, para que otro lo pesque. Por cada botella lanzada,
// la marea trae otra unas horas después. Con el Mundo en línea conectado, la botella va a otros jugadores y la que
// vuelve es de un jugador (de rareza parecida y de un objeto que no tengas); si no hay conexión, si el servidor
// todavía no trae las reglas de las botellas o si en el agua no hay ninguna para ti, van y vienen entre los
// habitantes de Mitopía. Así el muelle funciona siempre.
//
// Una botella no lleva texto escrito por nadie: la nota se elige de una lista. Lleva, eso sí, lo que la pieza ha
// vivido (su bitácora, si es legendaria, y su marca de añeja). Lo que llega de otro jugador se revisa renglón por
// renglón contra las listas de este sitio antes de guardarse (`leeLaCarta`): de fuera no entra ningún texto.
//
// Se guarda en `clasico.tesoros.mar`: `enCamino` ([{ id: lo que lanzaste, nivel, llega: cuándo trae la marea la
// otra }]), `dia` y `hoy` (cuántas lanzaste ese día) y `diario` (los últimos sucesos del muelle).
//
// Usa de `portal`: partida, guarda, pon, quita, ejemplares, nube, azar, hoy, diario, dialogo, avisa, icono, escapa,
// numero, uno y datos. De `base`: pieza, mias, guardado, hoja, anota, tesoroDe, quienLaLleva y los textos.
// De lo publicado: los habitantes (rivales.js) y los rincones (ecos.js), para revisar lo que llega.
(function (tesoros) {
  'use strict';

  const AL_DIA = 3;                   // botellas que se pueden lanzar en un día
  const ESPERAN = 3;                  // botellas que la marea te guarda a la vez: hay que pescar para lanzar más
  const MAREA_HORAS = 3;              // lo que tarda la marea en traer la botella de vuelta
  const SUCESOS_DEL_MUELLE = 8;       // los que guarda el diario del muelle
  const ESPERA_AL_MUNDO = 6000;       // milisegundos que se espera al Mundo en línea antes de seguir sin él
  const NOMBRE_A_LO_MAS = 24;         // letras del nombre de quien lanzó o pescó
  const DUENOS_A_LO_MAS = 99;         // lo más que se le cree a una carta: dueños…
  const CUENTA_A_LO_MAS = 999;        // …y viajes o duelos ganados

  // Las notas que puede llevar una botella. La 0 es «sin nota»; el servidor guarda solo el número.
  const NOTAS = [
    '',
    'Que te acompañe en muchas aventuras.',
    'Cuídala mucho: fue mi favorita.',
    '¡Saludos desde el otro lado del mar!',
    'La encontré en una expedición. Ahora es tuya.',
    'Ojalá te traiga suerte.',
    'Para quien la encuentre: ¡que tengas un gran día!',
    'A mi Mitpet le encantaba. Dale un buen hogar.',
    'Mando esta botella con mucho cariño.',
  ];

  // La rareza de la botella de un habitante, comparada con la que lanzaste: [niveles de diferencia, de cada 100].
  const REPARTO = [[0, 60], [-1, 25], [1, 15]];
  const NIVELES = 11;
  // Los sucesos de una bitácora cuyo dato es un nombre que alguien escribió (su Mitpet, su cuenta): no viajan.
  const CON_NOMBRE = ['sueno', 'mar'];
  const FECHA = /^\d{4}-\d{2}-\d{2}$/;

  const entero = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, Math.floor(Number(valor)) || 0));

  /** Lo que viaja con una pieza: su marca de añeja y su bitácora, sin los nombres que alguien escribió. */
  function cartaDe(hoja, marca) {
    const carta = {};
    if (marca) carta.a = [marca.a, marca.d];
    if (hoja) {
      carta.h = {
        u: hoja.u, v: hoja.v, g: hoja.g, s: hoja.s ? 1 : 0,
        n: hoja.n.map(([dia, tipo, dato]) => [dia, tipo, CON_NOMBRE.includes(tipo) ? '' : dato]),
      };
    }
    return carta;
  }

  /**
   * Lo que se guarda de la carta que llegó con una botella: { marca, hoja }, cada una o null.
   * La carta la escribió el sitio de otro jugador, así que aquí no se cree nada: los números se acotan, los
   * sucesos tienen que ser de los que este sitio conoce y sus datos, de sus propias listas. `sabe` trae esas listas:
   * { conHistoria, sucesos, tierras, rivales, lugares, plazos, renglones }.
   */
  function leeLaCarta(carta, sabe) {
    const escrita = carta && typeof carta === 'object' ? carta : {};
    const [anio, dias] = Array.isArray(escrita.a) ? escrita.a : [];
    const marca = sabe.plazos.includes(dias) && Number.isInteger(anio) && anio >= 2026 && anio <= 2200 ? { a: anio, d: dias } : null;
    const h = escrita.h && typeof escrita.h === 'object' ? escrita.h : null;
    if (!sabe.conHistoria || !h) return { marca, hoja: null };
    const delDato = {
      viaje: (dato) => (Object.prototype.hasOwnProperty.call(sabe.tierras, dato) ? dato : ''),
      duelo: (dato) => (sabe.rivales.includes(dato) ? dato : ''),
      eco: (dato) => (sabe.lugares.includes(dato) ? dato : ''),
      anejo: (dato) => (sabe.plazos.includes(dato) ? dato : null),
      sueno: () => '',
      mar: () => '',
    };
    const renglones = (Array.isArray(h.n) ? h.n : []).slice(-sabe.renglones).map((renglon) => {
      const [dia, tipo, dato] = Array.isArray(renglon) ? renglon : [];
      if (typeof dia !== 'string' || !FECHA.test(dia) || !Object.prototype.hasOwnProperty.call(delDato, tipo) || !sabe.sucesos[tipo]) return null;
      const limpio = delDato[tipo](dato);
      return limpio === null ? null : [dia, tipo, limpio];
    }).filter(Boolean);
    const cuenta = (valor) => entero(valor, 0, CUENTA_A_LO_MAS);
    return { marca, hoja: { u: entero(h.u, 1, DUENOS_A_LO_MAS), v: cuenta(h.v), g: cuenta(h.g), s: h.s ? 1 : 0, n: renglones } };
  }

  /** El nivel de la botella de un habitante para quien lanzó una de `nivel`; `tiro` es un número de 0 a 1. */
  function nivelDelVecino(nivel, tiro) {
    let resto = tiro * 100;
    const [cambio] = REPARTO.find(([, parte]) => (resto -= parte) < 0) || REPARTO[0];
    return Math.min(NIVELES, Math.max(1, nivel + cambio));
  }

  /**
   * La pieza que manda un habitante: una de `fichas` del nivel pedido. Si de ese nivel no hay, la del nivel más
   * cercano, primero hacia abajo. Devuelve null si no hay ninguna.
   */
  function eligeDelVecino(fichas, nivel, azar) {
    for (let lejos = 0; lejos < NIVELES; lejos++) {
      for (const buscado of lejos ? [nivel - lejos, nivel + lejos] : [nivel]) {
        const delNivel = fichas.filter((ficha) => ficha.nivel === buscado);
        if (delNivel.length) return delNivel[Math.floor(azar() * delNivel.length)];
      }
    }
    return null;
  }

  /** Cuántas botellas lanzó hoy. */
  function lanzadasHoy(mar, hoy) {
    return mar.dia === hoy ? mar.hoy | 0 : 0;
  }

  // La botella, dibujada por código (no es una ilustración de JROV).
  const BOTELLA = '<svg class="ts-botella" viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-24 24 24)">' +
    '<rect x="20" y="3" width="8" height="7" rx="1.5" fill="#b98447"/>' +
    '<path d="M19 10h10v5c0 2.2 5 5 5 11v14a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V26c0-6 5-8.8 5-11z" fill="#c9f2ea" fill-opacity=".82" stroke="#2f8f86" stroke-width="2" stroke-linejoin="round"/>' +
    '<rect x="19.5" y="24" width="9" height="14" rx="2" fill="#fff6dc" stroke="#c9a45a" stroke-width="1.4"/>' +
    '<path d="M21.5 28h5M21.5 31h5M21.5 34h3" stroke="#c9a45a" stroke-width="1.2" stroke-linecap="round"/>' +
    '<path d="M17 27v10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></g></svg>';

  tesoros.botellas = function (portal, base, publicado) {
    const zona = portal.uno('#botellas-dyn');
    if (!zona) return null;
    const escapa = portal.escapa, numero = portal.numero;
    const vecinos = publicado.rivales.RIVALES;
    const MAREA = MAREA_HORAS * base.HORA;
    const mar = () => base.guardado().mar;
    let mundo = null;                // { nube, cliente } cuando el Mundo en línea está conectado
    let enElMar = null;              // cuántas botellas de otros jugadores hay en el agua (null: no se sabe)
    let ocupado = false;             // hay una botella yendo o viniendo: los botones esperan
    /* Una botella es un trueque a ciegas: si JROV los pone en pausa desde el Centro de mando, el mar vuelve a ser solo de
       los habitantes. */
    let seVio = null;                // si lo pintado cuenta con otros jugadores
    const conOtros = () => mundo !== null && !window.MITOPIA_MUNDO.cerrado('trueques');

    const nombreCorto = (nombre) => String(nombre || '').slice(0, NOMBRE_A_LO_MAS);
    const laPieza = (id) => { const ficha = base.pieza(id); return ficha ? base.enFrase(ficha.nombre) : 'un objeto'; };
    const rareza = (ficha) => `<span class="rz rz${base.tono(ficha.nivel)}">${escapa(ficha.rareza)}</span>`;

    function apunta(tipo, id, quien = '') {
      const diario = mar().diario;
      diario.push([portal.hoy(), tipo, id, nombreCorto(quien)]);
      if (diario.length > SUCESOS_DEL_MUELLE) diario.splice(0, diario.length - SUCESOS_DEL_MUELLE);
    }

    // ------------------------------------------------------------ el Mundo en línea

    const dentroDe = (milisegundos, valor) => new Promise((sigue) => setTimeout(() => sigue(valor), milisegundos));

    /** Espera a que el portal traiga el Mundo en línea (lo carga después de pintar la página). */
    async function esperaLaNube(limite) {
      const SIN_CONFIGURAR = 1500;   // si para entonces no hay configuración del Mundo en línea, no va a llegar
      for (let pasado = 0; pasado < limite; pasado += 100) {
        const nube = portal.nube();
        if (nube) return nube;
        if (!window.MITOPIA_SOCIAL && pasado >= SIN_CONFIGURAR) return null;
        await dentroDe(100);
      }
      return null;
    }

    /** Conecta con el Mundo en línea, si lo hay. Devuelve { nube, cliente } o null. */
    async function conecta() {
      const nube = await esperaLaNube(ESPERA_AL_MUNDO);
      if (!nube || !nube.activo || !nube.listo) return null;
      const sesion = await Promise.race([nube.listo().catch(() => null), dentroDe(ESPERA_AL_MUNDO, null)]);
      const cliente = sesion && nube.cliente && nube.cliente();
      return cliente && nube.yo && nube.yo() ? { nube, cliente } : null;
    }

    /**
     * Pide algo al servidor. Contesta { datos } si todo fue bien; { queja } si el servidor dijo que no (una regla del
     * juego: su mensaje se le enseña al jugador), y { sinMar: true } si no se pudo hablar con él o todavía no trae
     * las reglas de las botellas: entonces la botella va con los habitantes.
     */
    async function pide(funcion, argumentos) {
      const DE_LAS_REGLAS = ['P0001', '22023'];
      try {
        const { data, error } = await mundo.cliente.rpc(funcion, argumentos || {});
        if (!error) return { datos: data };
        return DE_LAS_REGLAS.includes(error.code) ? { queja: error.message || 'El mar no la quiso.' } : { sinMar: true };
      } catch (fallo) {
        return { sinMar: true };
      }
    }

    /** La partida de este dispositivo, al día con la de la nube. Falso si no se pudo. */
    async function alDia() {
      try { return Boolean(await mundo.nube.sincronizaAhora()); } catch (fallo) { return false; }
    }

    /** El servidor ya cambió la partida guardada: aquí se anota que este dispositivo va en esa versión. */
    function alParejoConLaNube(version) {
      portal.guarda();
      if (typeof version === 'number') mundo.nube.anotaVersion(version);
    }

    /** Pregunta quién pescó tus botellas y cuántas hay en el agua. */
    async function noticias() {
      const { datos } = await pide('botellas_noticias');
      if (!datos) return;
      enElMar = entero(datos.en_el_mar, 0, 1e6);
      const pescadas = (Array.isArray(datos.pescadas) ? datos.pescadas : []).filter((botella) => botella && base.pieza(botella.objeto));
      for (const { objeto, por } of pescadas) apunta('llego', objeto, por);
      if (pescadas.length) {
        portal.guarda();
        const [{ objeto, por }] = pescadas.slice(-1);
        portal.avisa(`${nombreCorto(por) || 'Alguien'} pescó tu botella con ${laPieza(objeto)}.`);
      }
      pinta();
    }

    // ------------------------------------------------------------ lo que se ve

    function escena(ahora) {
      const botellas = mar().enCamino.slice(0, ESPERAN).map((turno, lugar) =>
        `<span class="ts-flota${turno.llega <= ahora ? ' llego' : ''}" style="--lugar:${lugar}">${BOTELLA}</span>`).join('');
      return `<div class="ts-mar" aria-hidden="true"><span class="ts-sol"></span><span class="ts-ola una"></span>${botellas}<span class="ts-ola dos"></span></div>`;
    }

    function estadoDelMar() {
      if (!conOtros()) return 'Hoy el mar une a los habitantes de Mitopía: tu botella le llega a uno de ellos, y uno de ellos te manda la suya.';
      const cuantas = enElMar === null ? '' : enElMar === 1 ? ' Ahora hay 1 botella de otro jugador en el agua.' : ` Ahora hay ${numero(enElMar)} botellas de otros jugadores en el agua.`;
      return `El mar está conectado con el Mundo en línea: tus botellas les llegan a otros jugadores.${cuantas}`;
    }

    function turno(deLaMarea, lugar, ahora) {
      const llego = deLaMarea.llega <= ahora;
      const porLaTuya = `Por tu botella con ${escapa(laPieza(deLaMarea.id))}`;
      return `<li class="ts-turno${llego ? ' llego' : ''}">${BOTELLA}<span><b class="ts-nombre">${llego ? '¡La marea trajo una botella!' : 'La marea viene en camino'}</b>` +
        `<small>${porLaTuya}${llego ? '.' : `: llega en ${base.cuantoFalta(deLaMarea.llega - ahora)}.`}</small></span>` +
        (llego ? `<button type="button" class="chico verde-b ts-pesca" data-lugar="${lugar}"${ocupado ? ' disabled' : ''}>Pescar</button>` : '') + '</li>';
    }

    const CUENTA = {
      lanza: (pieza) => `Lanzaste una botella con ${pieza}.`,
      pesca: (pieza, quien) => `Pescaste una botella${quien ? ` de ${quien}` : ''} con ${pieza}.`,
      llego: (pieza, quien) => `${quien || 'Alguien'} pescó tu botella con ${pieza}.`,
    };

    function diario() {
      const sucesos = mar().diario.filter(([, tipo]) => CUENTA[tipo]);
      if (!sucesos.length) return '<p class="ts-vacio">Aquí se va a contar lo que lances y lo que pesques.</p>';
      return `<ol class="ts-bitacora">${[...sucesos].reverse().map(([dia, tipo, id, quien]) =>
        `<li><time datetime="${escapa(dia)}">${base.fechaLarga(dia)}</time><span>${escapa(CUENTA[tipo](laPieza(id), quien))}</span></li>`).join('')}</ol>`;
    }

    /** Por qué no se puede lanzar otra botella ahora; '' si se puede. */
    function noHayLugar() {
      if (mar().enCamino.length >= ESPERAN) return 'La marea ya te guarda tres botellas: pesca alguna para lanzar otra.';
      return lanzadasHoy(mar(), portal.hoy()) >= AL_DIA ? `Hoy ya lanzaste tus ${AL_DIA} botellas. Mañana puedes lanzar más.` : '';
    }

    function pinta() {
      seVio = conOtros();
      const ahora = Date.now(), lleno = noHayLugar(), quedan = AL_DIA - lanzadasHoy(mar(), portal.hoy());
      const turnos = mar().enCamino.map((deLaMarea, lugar) => turno(deLaMarea, lugar, ahora)).join('');
      zona.innerHTML =
        `<div class="caja ts-muelle">${escena(ahora)}<div class="in"><p class="ts-nota" id="ts-estado-mar">${escapa(estadoDelMar())}</p></div></div>` +
        `<div class="caja"><h2>${base.ic('gota')} Lanza una botella</h2><div class="in">` +
        `<p class="ts-nota">Mete en una botella un objeto de tu colección y lánzalo al mar para que alguien más lo pesque. Por cada botella que lanzas, la marea te trae otra ${MAREA_HORAS} horas después, con un objeto de rareza parecida.</p>` +
        `<p class="ts-lanzar"><button type="button" class="btn verde-b ts-lanza"${lleno || ocupado ? ' disabled' : ''}>Elegir qué lanzar</button>` +
        `<span>${escapa(lleno || (quedan === 1 ? 'Hoy puedes lanzar 1 botella más.' : `Hoy puedes lanzar ${quedan} botellas.`))}</span></p></div></div>` +
        `<div class="caja"><h2>${base.ic('regalo')} Lo que trae la marea</h2><div class="in">` +
        (turnos ? `<ul class="ts-marea">${turnos}</ul>` : '<p class="ts-vacio">La marea no te debe ninguna botella. Lanza una y vuelve en un rato.</p>') + '</div></div>' +
        `<div class="caja"><h2>${base.ic('libro')} Diario del muelle</h2><div class="in">${diario()}` +
        '<p class="nota">El objeto que lanzas sale de tu mochila y ya no vuelve. Si era legendario, se lleva su historia. <a href="tesoros.html">Ver tus tesoros</a></p></div></div>';
    }

    // ------------------------------------------------------------ lanzar

    /** Por qué esa pieza no se puede lanzar; '' si se puede. */
    function noSeLanza(ficha) {
      const viajera = base.quienLaLleva(ficha.id);
      if (viajera) return `está de viaje con ${viajera.name}`;
      const guardian = base.tesoroDe(ficha.id);
      return guardian ? `es el tesoro de ${guardian.name} y no quiere soltarla` : '';
    }

    function eligePieza() {
      const fichas = base.mias().sort((una, otra) => una.precio - otra.precio || una.nombre.localeCompare(otra.nombre, 'es'));
      if (!fichas.length) {
        base.ventana('Lanzar una botella', '<p class="ts-vacio">Todavía no tienes objetos de colección. Los consigues en la Tienda de Magia, en las tiendas de cada tierra y en las expediciones.</p>' +
          '<div class="ts-pie"><span></span><a class="btn verde-b" href="boutique.html">Ir a la Tienda de Magia</a></div>');
        return;
      }
      const filas = fichas.map((ficha) => {
        const impide = noSeLanza(ficha);
        return `<li><button type="button" class="ts-plano ts-pieza" data-id="${escapa(ficha.id)}"${impide ? ' disabled' : ''}>${portal.icono(ficha.id, 48)}` +
          `<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(ficha.rareza)} · vale ${numero(portal.valor(ficha.id))} MP</small>` +
          `${impide ? `<small class="ts-efecto">No se puede: ${escapa(impide)}.</small>` : ''}</span></button></li>`;
      }).join('');
      const marco = base.ventana('Lanzar una botella', `<p class="ts-nota">Elige el objeto que va en la botella. Después eliges la nota.</p><ul class="ts-lista">${filas}</ul>`, 'ts-ventana-capsula');
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-pieza');
        if (!boton || boton.disabled) return;
        marco.close();
        eligeNota(base.pieza(boton.dataset.id));
      });
    }

    function eligeNota(ficha) {
      const notas = NOTAS.map((nota, cual) =>
        `<li><label class="ts-nota-botella"><input type="radio" name="ts-nota" value="${cual}"${cual ? '' : ' checked'}><span>${nota ? `«${escapa(nota)}»` : 'Sin nota'}</span></label></li>`).join('');
      const conHistoria = ficha.conHistoria ? ' Como es legendaria, se lleva su bitácora: quien la pesque sabrá lo que ha vivido.' : '';
      const marco = base.ventana(`Lanzar ${escapa(ficha.nombre)}`,
        `<div class="ts-capsula-pieza">${portal.icono(ficha.id, 72)}<p><b>${escapa(ficha.nombre)}</b><br><small>${rareza(ficha)} · vale ${numero(portal.valor(ficha.id))} MP</small></p></div>` +
        `<p class="ts-nota">Sale de tu mochila y ya no vuelve: le va a llegar a alguien más.${conHistoria} ¿Qué nota lleva?</p>` +
        `<ul class="ts-notas">${notas}</ul><div class="ts-pie"><button type="button" class="gris ts-cierra">Mejor no</button><button type="button" class="verde-b ts-al-mar">Lanzar al mar</button></div>`, 'ts-ventana-capsula');
      marco.addEventListener('click', (toque) => {
        if (!toque.target.closest('.ts-al-mar')) return;
        const elegida = marco.querySelector('input[name="ts-nota"]:checked');
        marco.close();
        lanza(ficha, elegida ? +elegida.value : 0);
      });
    }

    /** Lanza la botella por el Mundo en línea. Contesta { version } si se fue, { queja } si no se puede, o null si hoy va con los habitantes. */
    async function lanzaAlMundo(ficha, nota) {
      if (!conOtros() || !(await alDia())) return null;
      const mio = base.guardado();
      const { datos, queja } = await pide('botella_lanzar', {
        p_objeto: ficha.id, p_nivel: ficha.nivel, p_nota: nota, p_historia: cartaDe(mio.bitacora[ficha.id], mio.anejo[ficha.id]),
      });
      if (queja) return { queja };
      return datos && datos.ok ? { version: datos.version } : null;
    }

    async function lanza(ficha, nota) {
      if (ocupado || noHayLugar() || noSeLanza(ficha) || !base.tengo(ficha.id)) return;
      ocupado = true;
      pinta();
      const porElMundo = await lanzaAlMundo(ficha, nota);
      ocupado = false;
      if (porElMundo && porElMundo.queja) {
        pinta();
        portal.avisa(porElMundo.queja, true);
        return;
      }
      portal.quita(ficha.id);
      if (porElMundo) alParejoConLaNube(porElMundo.version);
      const delMar = mar(), hoy = portal.hoy();
      delMar.hoy = lanzadasHoy(delMar, hoy) + 1;
      delMar.dia = hoy;
      delMar.enCamino.push({ id: ficha.id, nivel: ficha.nivel, llega: Date.now() + MAREA });
      apunta('lanza', ficha.id);
      portal.diario(`Lancé al mar una botella con ${base.enFrase(ficha.nombre)}.`);
      portal.guarda();
      if (porElMundo) mundo.nube.sincronizaAhora().catch(() => false);
      pinta();
      portal.avisa(`Tu botella con ${base.enFrase(ficha.nombre)} ya va mar adentro. La marea te trae otra en ${MAREA_HORAS} horas.`);
    }

    // ------------------------------------------------------------ pescar

    /** La botella que manda un habitante a quien lanzó una de ese nivel, o null si ya tienes todo lo que podría mandar. */
    function botellaDeVecino(nivel) {
      const azar = portal.azar(`botella${Date.now()}${mar().enCamino.length}`);
      const catalogo = Object.keys(portal.datos.acc || {}).map(base.pieza).filter((ficha) => ficha && ficha.precio > 0 && !portal.ejemplares(ficha.id));
      const ficha = eligeDelVecino(catalogo, nivelDelVecino(nivel, azar()), azar);
      if (!ficha) return null;
      const vecino = vecinos[Math.floor(azar() * vecinos.length)];
      return { ficha, de: vecino.nombre, retrato: vecino.clave, nota: 1 + Math.floor(azar() * (NOTAS.length - 1)), carta: null, deJugador: false };
    }

    /** Pide al Mundo en línea la botella de otro jugador. Contesta { botella, version }, { queja } o null si no hay. */
    async function botellaDelMundo(nivel) {
      if (!conOtros() || !(await alDia())) return null;
      const { datos, queja } = await pide('botella_pescar', { p_nivel: nivel });
      if (queja) return { queja };
      const llego = datos && datos.ok && datos.botella;
      if (!llego) return null;
      const nota = entero(llego.nota, 0, NOTAS.length - 1);
      return {
        version: datos.version,
        botella: { id: String(llego.objeto), ficha: base.pieza(llego.objeto), de: nombreCorto(llego.de), retrato: '', nota, carta: llego.historia, deJugador: true },
      };
    }

    /** Guarda con la pieza lo que traía su carta: la marca de añeja y, si es legendaria, su bitácora con un dueño más. */
    function guardaLaCarta(ficha, carta) {
      const mio = base.guardado();
      const { marca, hoja } = leeLaCarta(carta, {
        conHistoria: ficha.conHistoria, sucesos: base.SUCESOS, tierras: portal.tierras, renglones: base.RENGLONES,
        rivales: vecinos.map((vecino) => vecino.nombre), lugares: Object.values(publicado.ecos.LUGARES).map((lugar) => lugar[1]),
        plazos: Object.keys(portal.anejo).map(Number),
      });
      if (marca) mio.anejo[ficha.id] = marca;
      if (hoja) mio.bitacora[ficha.id] = { desde: portal.hoy(), ...hoja, u: hoja.u + 1 };
      return hoja;
    }

    function loQueTrae(ficha, hoja) {
      if (!hoja) return '';
      const partes = [];
      if (hoja.v) partes.push(hoja.v === 1 ? '1 viaje' : `${numero(hoja.v)} viajes`);
      if (hoja.g) partes.push(hoja.g === 1 ? '1 duelo ganado' : `${numero(hoja.g)} duelos ganados`);
      partes.push(hoja.u === 1 ? '1 dueño antes que tú' : `${hoja.u} dueños antes que tú`);
      return ` Trae su bitácora: ${base.enSerie(partes)}.`;
    }

    async function pesca(lugar) {
      const deLaMarea = mar().enCamino[lugar];
      if (ocupado || !deLaMarea || deLaMarea.llega > Date.now()) return;
      ocupado = true;
      pinta();
      const delMundo = await botellaDelMundo(deLaMarea.nivel);
      ocupado = false;
      if (delMundo && delMundo.queja) {
        pinta();
        portal.avisa(delMundo.queja, true);
        return;
      }
      const botella = delMundo ? delMundo.botella : botellaDeVecino(deLaMarea.nivel);
      mar().enCamino.splice(mar().enCamino.indexOf(deLaMarea), 1);
      if (!botella) {                   // ya tienes todo lo que un habitante podría mandarte
        portal.guarda();
        pinta();
        portal.avisa('La botella traía solo una nota: «Ya tienes de todo. ¡Qué colección!»');
        return;
      }
      const { ficha } = botella;
      portal.pon(ficha ? ficha.id : botella.id);
      if (delMundo) alParejoConLaNube(delMundo.version);
      if (!ficha) {                     // un objeto que esta copia de Mitopía todavía no conoce: ya está guardado
        portal.guarda();
        pinta();
        portal.avisa('Pescaste un objeto nuevo que tu Mitopía todavía no conoce. Vuelve a abrir la página para verlo en tu mochila.');
        return;
      }
      const hoja = botella.deJugador ? guardaLaCarta(ficha, botella.carta) : null;
      base.anota(ficha.id, 'mar', botella.de);
      apunta('pesca', ficha.id, botella.de);
      portal.diario(`Pesqué una botella con ${base.enFrase(ficha.nombre)}.`);
      portal.guarda();
      if (delMundo) mundo.nube.sincronizaAhora().catch(() => false);
      pinta();
      const nota = NOTAS[botella.nota] ? ` Su nota dice: «${NOTAS[botella.nota]}»` : '';
      portal.dialogo({
        titulo: '¡Pescaste una botella!',
        html: botella.retrato ? `<img class="ts-quien" src="img/tenderos22/${botella.retrato}-retrato.webp" width="72" height="72" alt="">` : '',
        icono: portal.icono(ficha.id, 96), nombre: ficha.nombre,
        texto: `Te la manda ${botella.de || 'alguien del otro lado del mar'}.${nota} Es ${ficha.rareza.toLowerCase()} y vale ${numero(portal.valor(ficha.id))} MP.${loQueTrae(ficha, hoja)}`,
        botones: [{ txt: 'Ver mis tesoros', cls: 'azul', href: `tesoros.html?pieza=${encodeURIComponent(ficha.id)}` }, { txt: '¡Qué bien!', cls: 'verde-b' }],
      });
    }

    zona.addEventListener('click', (toque) => {
      if (toque.target.closest('.ts-lanza')) eligePieza();
      const boton = toque.target.closest('.ts-pesca');
      if (boton) pesca(+boton.dataset.lugar);
    });
    pinta();
    window.addEventListener('mitopia-mundo', () => { if (conOtros() !== seVio) pinta(); });
    conecta().then((conectado) => {
      mundo = conectado;
      if (mundo) return noticias();
      return pinta();
    }).catch((fallo) => console.error(fallo));
    return { pinta };
  };

  tesoros.botellas.reglas = { AL_DIA, ESPERAN, MAREA_HORAS, NOTAS, REPARTO, cartaDe, leeLaCarta, nivelDelVecino, eligeDelVecino, lanzadasHoy };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
