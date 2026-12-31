// Mitopía · tesoros: lo que todos los usos de los objetos comparten.
//
// Los accesorios del catálogo dejaron de vestirse el 25 de diciembre de 2026. Desde entonces cada pieza sirve por
// lo que ya trae escrito: su FAMILIA (qué clase de cosa es: unas alas, una mochila, un farol), su RAREZA (qué tan
// difícil es de conseguir) y su TIERRA de origen. Con esos tres datos trabajan la maleta de expedición, los sueños
// del Mitpet, los rincones donde despierta, el Duelo de tesoros, las botellas, las cápsulas y la bitácora.
//
// Este archivo no pinta nada: clasifica las piezas y lleva lo que se guarda de ellas en la partida
// (`clasico.tesoros`). Lo cargan los demás módulos de esta carpeta; la fuente es
// herramientas/tesoros/recursos/tesoros/ (ver su LEEME.md).
//
// `portal` es la puerta por la que estos módulos usan el portal (la arma `$tesoros` en portal.js). De ella, este
// archivo usa: datos (el catálogo: datos.acc y datos.tierras), partida() y hoy().
(function (tesoros) {
  'use strict';

  const MINUTO = 60000, HORA = 60 * MINUTO, DIA = 24 * HORA;

  // De la más común a la más escasa, según lo que cuestan en el catálogo (un Ultra raro cuesta menos que un
  // Legendario). El lugar en la lista, contado desde 1, es el NIVEL de la pieza.
  const RAREZAS = ['Normal', 'Poco común', 'Raro', 'Muy raro', 'Súper raro', 'Mega raro', 'Mágico', 'Ultra raro',
    'Legendario', 'Ultra legendario', 'Único en su tipo'];
  // El tono de cada nivel, de 0 a 4: los cinco colores de rareza del portal (sus clases «rz0» a «rz4»).
  const TONOS = [0, 0, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4];
  // Las piezas legendarias son las que llevan bitácora.
  const CON_HISTORIA = /legend|único/i;      // Legendario, Ultra legendario y Único en su tipo

  // La rueda de las nueve tierras: cada una vence a la que le sigue, y la última a la primera.
  const RUEDA = [
    ['coralina', 'el mar apaga la lava'],
    ['caldera', 'la lava derrite el hielo'],
    ['aurora', 'el frío endurece el caramelo'],
    ['dulce', 'lo dulce alegra a los espíritus'],
    ['cempasuchil', 'los espíritus atraviesan las armaduras'],
    ['heroes', 'los héroes doman a los dragones'],
    ['draco', 'las alas del dragón barren las dunas'],
    ['oasis', 'el sol del desierto seca las hojas'],
    ['isla', 'las raíces del Gran Árbol beben el mar'],
  ];

  // Cada familia: cómo se llama, con qué empieza el nombre de sus piezas, y lo que hace en la maleta y en el duelo
  // (lo cuentan maleta.js y duelo.js; aquí va solo el letrero). El orden importa: gana la primera que reconoce el
  // nombre, y «joyas» se queda con lo que nadie reconoció. Las piezas que antes decoraban el Cuarto (v28.3) traen su
  // familia escrita en el catálogo, en el lugar de la ranura, porque su nombre no siempre la dice.
  const FAMILIAS = [
    { clave: 'relojes', nombre: 'Relojes', una: 'un reloj', empieza: 'reloj' },
    { clave: 'alas', nombre: 'Alas y vehículos', una: 'unas alas o un vehículo', empieza: 'alas|jetpack|cometa|hoja planeadora|h[eé]lice' },
    { clave: 'mochilas', nombre: 'Mochilas y cofres', una: 'una mochila', empieza: 'mochila|cesta|cofre|ba[uú]l|monedero|aljaba|carcaj|porta-pergaminos|regalo|cantimplora|cantarito' },
    { clave: 'luces', nombre: 'Luces', una: 'una luz', empieza: 'farol|linterna|l[aá]mpara|candelabro|faro|halo|orbe|esfera|bola de cristal|cristal' },
    { clave: 'guias', nombre: 'Guías', una: 'una guía', empieza: 'br[uú]jula|mapa|catalejo|binoculares|astrolabio|lupa|gafas|lentes|anteojos|mon[oó]culo|pergamino|llave' },
    { clave: 'instrumentos', nombre: 'Instrumentos', una: 'un instrumento', empieza: 'la[uú]d|arpa|flauta|tambor|maracas|caja de m[uú]sica|campanilla|caracola|silbato|cuerno|pandero|guitarr[oó]n' },
    { clave: 'defensas', nombre: 'Escudos y armas', una: 'un escudo o un arma', empieza: 'escudo|yelmo|casco|estandarte|bander[ií]n|funda|arco|guantelete|espada|daga|hoz de luz|navaja celestial|fragmento' },
    { clave: 'juguetes', nombre: 'Juguetes', una: 'un juguete', empieza: 'peluche|globos|trompo|rehilete|canicas|bal[oó]n|ovillo|bola de nieve|dados|pipa de burbujas|m[aá]scaras?|antifaz|cuernitos' },
    { clave: 'abrigos', nombre: 'Abrigo y descanso', una: 'un abrigo o un descanso', empieza: 'capa|bufanda|caparaz[oó]n|concha|botas|sombrero|paraguas|guantes|abanico|sandalias|bata|turbante|velo' },
    { clave: 'oficios', nombre: 'Herramientas y cocina', una: 'una herramienta', empieza: 'regadera|pala|red|ca[nñ]a|mortero|escoba|paleta|bote|tijeras|alfiletero|tintero|libro|varita|poci[oó]n|frasco|elixir|tetera|hoz de hierbas|pluma y sello|sello|martillo|navaja multiusos|tenazas|cuchar[oó]n' },
    { clave: 'joyas', nombre: 'Joyas y obras de arte', una: 'una joya o una obra de arte', empieza: '' },
  ];
  for (const familia of FAMILIAS) familia.reconoce = familia.empieza ? new RegExp(`^(?:${familia.empieza})(?![a-záéíóúñ])`, 'i') : /^/;
  const POR_CLAVE = Object.fromEntries(FAMILIAS.map((familia) => [familia.clave, familia]));

  // El dibujito de cada familia (24 × 24, de un solo color). Hechos por código: no son ilustraciones de JROV.
  const TRAZOS = {
    alas: 'M2 9c5-5 12-7 20-4-1 2-3 3-5 3 2 .3 3 1 4 2-2 2-4 2.5-6 2 1 .8 2 1.3 3 2-3 2-6 1.5-8.5-.5C7 16 6 18.5 6 22H2z',
    mochilas: 'M9 2h6a2 2 0 0 1 2 2v1.3A4.5 4.5 0 0 1 20 9.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.5A4.5 4.5 0 0 1 7 5.3V4a2 2 0 0 1 2-2zm0 3h6V4H9zm-1 8v5h8v-5zm2 1.5h4v2h-4z',
    abrigos: 'M8.5 2h7l1.2 2.8C19 9.5 20.3 15 21 22H3c.7-7 2-12.5 4.3-17.2zM10 4.5 12 7l2-2.5z',
    luces: 'M10 1.5h4V4h1.5l1 2.5H7.5l1-2.5H10zM7 8h10v9l-1.5 3h-7L7 17zm3 2.5v5.5h4v-5.5zM9 21.5h6V23H9z',
    guias: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15zm3.8 3.7-2.3 5.3-5.3 2.3 2.3-5.3z',
    instrumentos: 'M9 4.5 20 2v13.5a3.2 3.2 0 1 1-2-3V7.2L11 8.8V18a3.2 3.2 0 1 1-2-3z',
    defensas: 'M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5zm0 3.2L7 7v4c0 3.3 2 6 5 7.6z',
    juguetes: 'M6.5 3a3 3 0 0 1 2.8 1.9 7.3 7.3 0 0 1 5.4 0A3 3 0 1 1 18.6 9c.3.9.4 1.8.4 2.7 0 4.6-3.1 8.3-7 8.3s-7-3.7-7-8.3c0-.9.1-1.8.4-2.7A3 3 0 0 1 6.5 3zM9.5 11a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm5 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM10 15.5q2 1.6 4 0v1q-2 1.6-4 0z',
    relojes: 'M6 2h12v2h-1.5v3.5L13.3 12l3.2 4.5V20H18v2H6v-2h1.5v-3.5L10.7 12 7.5 7.5V4H6zm3.5 2v2.9L12 10.4l2.5-3.5V4zM12 15l-2.5 3.5V20h5v-1.5z',
    oficios: 'M3 4.5A1.5 1.5 0 0 1 4.5 3H14l4 3v3.5h-4V8h-2.5v12.5a1.5 1.5 0 0 1-3 0V8h-4A1.5 1.5 0 0 1 3 6.5z',
    joyas: 'M7 3h10l5 6-10 12L2 9zm1 2L5 8.5h4.5zm8 0-1.5 3.5H19zM12 5l-1.7 3.5h3.4zM5.5 10.5l5 6-1.5-6zm13 0H15l-1.5 6zm-5.5 0h-2l1 5z',
  };

  /** El dibujito de una familia, del color del texto que lo rodea. */
  function dibujo(clave, lado = 18) {
    return `<svg class="ts-dibujo" viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${TRAZOS[clave] || TRAZOS.joyas}"/></svg>`;
  }

  /** «3 h 20 min», «2 días»: cuánto falta, dicho corto. */
  function cuantoFalta(milisegundos) {
    const minutos = Math.max(1, Math.ceil(milisegundos / MINUTO));
    if (minutos < 60) return `${minutos} min`;
    if (minutos < 48 * 60) return `${Math.floor(minutos / 60)} h${minutos % 60 ? ` ${minutos % 60} min` : ''}`;
    const dias = Math.ceil(minutos / (24 * 60));
    return `${dias} días`;
  }

  /** «27 de diciembre de 2026», a partir de una fecha «AAAA-MM-DD» o de un momento en milisegundos. */
  function fechaLarga(cuando) {
    const fecha = typeof cuando === 'string' ? new Date(`${cuando}T12:00:00`) : new Date(cuando);
    return fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // Lo que se anota en la bitácora de una pieza legendaria: cómo se cuenta cada suceso (`dato` es lo que guardó
  // quien lo anotó) y si suma un viaje a la cuenta de la pieza.
  const SUCESOS = {
    viaje: { viaje: true, cuenta: (tierra, tierras) => `Fue de expedición a ${tierras[tierra] || 'Mitopía'}.` },
    duelo: { cuenta: (rival) => `Ganó un duelo${rival ? ` contra ${rival}` : ''}.` },
    eco: { cuenta: (lugar) => `Despertó en ${lugar || 'su rincón'}.` },
    sueno: { cuenta: (criatura) => (criatura ? `${criatura} soñó con ella y ahora es su tesoro.` : 'Un Mitpet soñó con ella y fue su tesoro.') },
    anejo: { cuenta: (dias) => `Salió de una cápsula del tiempo después de ${dias} días bajo tierra.` },
    mar: { viaje: true, cuenta: (quien) => `Cruzó el mar en una botella${quien ? ` que lanzó ${quien}` : ''}.` },
  };
  const RENGLONES = 40;                      // los que guarda cada bitácora: los más nuevos
  const SIN_BUSCADOR = 12;                   // hasta cuántas piezas caben en una ventana sin que haga falta buscarlas

  // Los nombres que van en plural («sus alas», no «su alas»).
  const EN_PLURAL = /^(alas|globos|campanas|farolitos|audífonos|botas|guantes|maracas|canicas|dados|gafas|binoculares|tijeras|lentes|anteojos|cuernitos|tenazas|aretes|sandalias|zapatos|orejeras|patines|goggles|aletas)(?![a-záéíóúñ])/i;

  /** «su» o «sus», según el nombre de la pieza. */
  function su(nombre) {
    return EN_PLURAL.test(nombre) ? 'sus' : 'su';
  }

  /** «tu» o «tus», según el nombre de la pieza. */
  function tu(nombre) {
    return EN_PLURAL.test(nombre) ? 'tus' : 'tu';
  }

  /**
   * Dónde se consigue una pieza: { texto: «Sastrería de Tuercas, en Caldera de Engranes», enlace } (sin enlace si es un
   * premio). `tiendas` son las que la venden, como las da la puerta del portal.
   */
  function dondeSeConsigueCon([tienda], ficha) {
    if (tienda) return { texto: `${tienda.nombre}, en ${tienda.tierra}${tienda.deVezEnCuando ? ', el día que llegue a su vitrina' : ''}`, enlace: tienda.enlace };
    if (ficha.fuente === 'g:arbol') return { texto: 'el misterio del Gran Árbol', enlace: 'cuaderno.html?hoja=misterio' };
    return { texto: 'los premios de explorar, del adviento y de la rueda', enlace: '' };
  }

  /** El nombre de una pieza para ir a media frase: «Brújula dorada» → «brújula dorada». */
  function enFrase(nombre) {
    return nombre.charAt(0).toLowerCase() + nombre.slice(1);
  }

  /** Un icono de la interfaz del portal (los de la clase «ic»). */
  function ic(nombre) {
    return `<i class="ic ic-${nombre}" aria-hidden="true"></i>`;
  }

  /**
   * Abre una ventana sobre la página y la devuelve. Se cierra con su botón, con Esc o tocando fuera, y al cerrarse
   * desaparece. `titulo` y `contenido` son HTML: quien llama escapa lo que venga de fuera.
   */
  function ventana(titulo, contenido, clase = '') {
    const marco = document.createElement('dialog');
    marco.className = `ts-ventana ${clase}`.trim();
    marco.innerHTML = `<div class="ts-ventana-caja"><div class="ts-ventana-cab"><h2>${titulo}</h2><button type="button" class="ts-cierra" aria-label="Cerrar">${ic('cerrar')}</button></div>` +
      `<div class="ts-ventana-cuerpo">${contenido}</div></div>`;
    marco.addEventListener('click', (toque) => {
      if (toque.target === marco || toque.target.closest('.ts-cierra')) marco.close();
    });
    marco.addEventListener('close', () => marco.remove());
    document.body.appendChild(marco);
    marco.showModal();
    return marco;
  }

  /** Un número entero a partir de un texto, siempre el mismo (FNV-1a de 32 bits). Sirve para repartir sin azar. */
  function numeroDe(texto) {
    let numero = 0x811c9dc5;
    for (let lugar = 0; lugar < texto.length; lugar++) {
      numero ^= texto.charCodeAt(lugar);
      numero = Math.imul(numero, 0x01000193);
    }
    return numero >>> 0;
  }
  tesoros.numeroDe = numeroDe;

  /** Ese texto con la primera letra en mayúscula. */
  const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

  /** De qué local es un tendero: «del Bazar», «de la Farmacia». */
  const deDonde = (local) => (local.startsWith('el ') ? `del ${local.slice(3)}` : `de ${local}`);

  /** Un texto como lo compara una búsqueda: sin acentos y en minúsculas. */
  const paraBuscar = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  /** «a», «a y b», «a, b y c». */
  function enSerie(partes) {
    return partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`;
  }

  tesoros.base = function (portal) {
    const catalogo = () => portal.datos.acc || {};
    const familiaPorId = new Map();

    /** La ficha de una pieza del catálogo, o null si ese id no existe. */
    function pieza(id) {
      const fila = catalogo()[id];
      if (!fila) return null;
      const [nombre, ranura, precio, rareza, tierras, , fuente] = fila;
      return {
        id, nombre, ranura, precio, rareza, fuente: String(fuente || ''),
        nivel: Math.max(1, RAREZAS.indexOf(rareza) + 1),
        tierra: Array.isArray(tierras) && portal.datos.tierras[tierras[0]] ? tierras[0] : '',
        familia: familiaDe(id, nombre, ranura),
        conHistoria: CON_HISTORIA.test(rareza),
      };
    }

    function familiaDe(id, nombre, ranura) {
      if (!familiaPorId.has(id)) familiaPorId.set(id, POR_CLAVE[ranura] ? ranura : FAMILIAS.find((familia) => familia.reconoce.test(nombre)).clave);
      return familiaPorId.get(id);
    }

    /** ¿La tierra `una` vence a la tierra `otra` en la rueda? Una pieza sin tierra ni vence ni es vencida. */
    function vence(una, otra) {
      const lugar = RUEDA.findIndex(([tierra]) => tierra === una);
      return lugar >= 0 && RUEDA[(lugar + 1) % RUEDA.length][0] === otra;
    }

    // ------------------------------------------------------------ lo guardado

    /** Lo que la partida guarda de los tesoros, con todas sus partes (las crea si faltan). */
    function guardado() {
      const clasico = portal.partida().clasico;
      const mio = clasico.tesoros && typeof clasico.tesoros === 'object' ? clasico.tesoros : (clasico.tesoros = {});
      for (const parte of ['descanso', 'ecos', 'pistas', 'anejo', 'bitacora', 'mazos', 'duelo', 'mar', 'orquesta', 'subastas', 'prestamos', 'ayudante', 'flota']) {
        if (!mio[parte] || typeof mio[parte] !== 'object' || Array.isArray(mio[parte])) mio[parte] = {};
      }
      if (!Array.isArray(mio.capsulas)) mio.capsulas = [];
      for (const lista of ['enCamino', 'diario']) {
        if (!Array.isArray(mio.mar[lista])) mio.mar[lista] = [];
      }
      return mio;
    }

    /** Las piezas del catálogo que el jugador tiene en la mochila, como fichas. */
    function mias() {
      return (portal.partida().owned || []).map(pieza).filter(Boolean);
    }

    function tengo(id) {
      return (portal.partida().owned || []).includes(id);
    }

    /** El Mitpet que se llevó esa pieza (en su maleta, o viaja en ella) y sigue de viaje, o null. */
    function quienLaLleva(id) {
      return (portal.partida().pets || []).find(({ exp }) => exp && (exp.vehiculo === id || (exp.maleta || []).includes(id))) || null;
    }

    /** El Mitpet que esa pieza cuida esta semana como amuleto, o null. */
    function quienLaTrae(id, ahora = Date.now()) {
      return (portal.partida().pets || []).find(({ amuleto }) => amuleto && amuleto.id === id && amuleto.hasta > ahora) || null;
    }

    /** Por qué esa pieza no está a la mano ahora mismo (de viaje, prestada, trabajando o cuidando); '' si lo está. */
    function fuera(id, ahora = Date.now()) {
      const viajera = quienLaLleva(id), { prestamos, ayudante } = guardado();
      if (viajera) return `está de viaje con ${viajera.name}`;
      const prestamo = (prestamos.fuera || []).find((uno) => uno.id === id && uno.vuelve > ahora);
      if (prestamo) return `está en manos de ${prestamo.quien}`;
      if (ayudante.id === id && ayudante.hasta > ahora) return `trabaja y le quedan ${cuantoFalta(ayudante.hasta - ahora)} de cuerda`;
      const cuidada = quienLaTrae(id, ahora);
      return cuidada ? `cuida a ${cuidada.name} ${cuantoFalta(cuidada.amuleto.hasta - ahora)} más` : '';
    }

    /** Hasta cuándo descansa esa pieza después de un viaje (0 si ya puede salir). */
    function descansaHasta(id, ahora = Date.now()) {
      const hasta = +guardado().descanso[id] || 0;
      return hasta > ahora ? hasta : 0;
    }

    /** Por qué esa pieza no puede salir de la mochila ahora mismo; '' si puede. */
    function ocupada(id, ahora = Date.now()) {
      const hasta = descansaHasta(id, ahora);
      return fuera(id, ahora) || (hasta ? `descansa ${cuantoFalta(hasta - ahora)} más` : '');
    }

    /** Olvida los descansos que ya pasaron, para que la lista no crezca sin fin. */
    function limpiaDescansos(ahora = Date.now()) {
      const descanso = guardado().descanso;
      for (const id of Object.keys(descanso)) if (!(descanso[id] > ahora)) delete descanso[id];
    }

    /** El Mitpet que guarda esa pieza como tesoro (porque soñó con ella), o null. */
    function tesoroDe(id) {
      return (portal.partida().pets || []).find((criatura) => (criatura.tesoros || []).includes(id)) || null;
    }

    // ------------------------------------------------------------ la bitácora

    /** La hoja de bitácora de una pieza legendaria (la abre si no existe); null si esa pieza no lleva bitácora. */
    function hoja(id) {
      const ficha = pieza(id);
      if (!ficha || !ficha.conHistoria) return null;
      const bitacora = guardado().bitacora;
      if (!bitacora[id]) bitacora[id] = { desde: portal.hoy(), u: 1, v: 0, g: 0, n: [] };
      return bitacora[id];
    }

    /**
     * Anota un suceso en la bitácora de una pieza legendaria; con las demás no hace nada. Los tipos y lo que cada
     * uno guarda en `dato` están en SUCESOS. Lleva también las cuentas de las que sale el grado de la pieza.
     */
    function anota(id, tipo, dato = '') {
      const laHoja = hoja(id);
      if (!laHoja) return;
      laHoja.n.push([portal.hoy(), tipo, dato]);
      if (laHoja.n.length > RENGLONES) laHoja.n.splice(0, laHoja.n.length - RENGLONES);
      if (SUCESOS[tipo].viaje) laHoja.v++;
      if (tipo === 'duelo') laHoja.g++;
      if (tipo === 'sueno') laHoja.s = 1;
    }

    /** El dibujo grande de una pieza que, al tocarlo, abre la lupa de coleccionista (portal/src/economia/lupa.js). */
    function conLupa(ficha, lado) {
      return `<button type="button" class="ts-lupa" data-lupa="acc:${portal.escapa(ficha.id)}" aria-label="Ver de cerca ${portal.escapa(ficha.nombre)}">` +
        `${portal.deCerca(ficha.id, lado)}${ic('lupa')}</button>`;
    }

    // ------------------------------------------------------------ elegir una pieza

    /**
     * Abre una ventana con piezas para elegir una y la devuelve. `fichas` van en el orden en que llegan; `impide(ficha)`
     * dice por qué no se puede elegir ('' si se puede); `detalle(ficha)`, el renglón de abajo (HTML); `alElegir(ficha)`
     * corre con la ventana ya cerrada. Si no hay piezas, se lee `vacio` (HTML). `pie` es lo que va abajo, si hace falta.
     * Cuando son muchas, arriba de la lista va un buscador.
     */
    function elige({ titulo, nota = '', fichas, impide = () => '', detalle = () => '', alElegir, vacio, clase = '', pie = '' }) {
      const escapa = portal.escapa;
      const filas = fichas.map((ficha) => {
        const porQue = impide(ficha), renglon = porQue ? `No se puede: ${escapa(porQue)}.` : detalle(ficha);
        return `<li><button type="button" class="ts-plano ts-pieza" data-id="${escapa(ficha.id)}"${porQue ? ' disabled' : ''}>${portal.icono(ficha.id, 48)}` +
          `<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(ficha.rareza)}${ficha.tierra ? ` · ${escapa(portal.tierras[ficha.tierra])}` : ''}</small>` +
          `${renglon ? `<small class="ts-efecto">${renglon}</small>` : ''}</span></button></li>`;
      }).join('');
      const buscador = fichas.length > SIN_BUSCADOR ? '<input type="search" class="ts-busca" placeholder="Buscar entre tus objetos" aria-label="Buscar entre tus objetos" autocomplete="off">' : '';
      const marco = ventana(titulo, `${nota ? `<p class="ts-nota">${nota}</p>` : ''}${buscador}${filas ? `<ul class="ts-lista">${filas}</ul>` : `<p class="ts-vacio">${vacio}</p>`}${pie}`, clase);
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-pieza');
        if (!boton || boton.disabled) return;
        marco.close();
        alElegir(pieza(boton.dataset.id));
      });
      if (buscador) filtraLaLista(marco, fichas);
      return marco;
    }

    /** El buscador de una ventana con piezas: deja a la vista las que se llaman o son como lo que se escribe. */
    function filtraLaLista(marco, fichas) {
      const lista = marco.querySelector('.ts-lista'), cuerpo = marco.querySelector('.ts-ventana-cuerpo');
      const renglones = [...lista.children], dicen = fichas.map((ficha) => paraBuscar([ficha.nombre, ficha.rareza, portal.tierras[ficha.tierra] || ''].join(' ')));
      const ninguna = document.createElement('p');
      ninguna.className = 'ts-vacio';
      ninguna.textContent = 'Ninguno de tus objetos se llama así.';
      ninguna.hidden = true;
      lista.insertAdjacentElement('afterend', ninguna);
      marco.querySelector('.ts-busca').addEventListener('input', (escrito) => {
        cuerpo.style.minHeight = cuerpo.style.minHeight || `${cuerpo.offsetHeight}px`;        // que la ventana no brinque
        const palabras = paraBuscar(escrito.target.value).split(/\s+/);
        renglones.forEach((renglon, lugar) => { renglon.hidden = !palabras.every((palabra) => dicen[lugar].includes(palabra)); });
        ninguna.hidden = renglones.some((renglon) => !renglon.hidden);
      });
    }

    const tono = (nivel) => TONOS[nivel] || 0;
    /** La etiqueta de rareza de una pieza, con el color que le da el portal. */
    const rareza = (ficha) => `<span class="rz rz${tono(ficha.nivel)} ts-rareza">${portal.escapa(ficha.rareza)}</span>`;

    return {
      RAREZAS, RUEDA, FAMILIAS, SUCESOS, RENGLONES, DIA, HORA, MINUTO,
      familia: (clave) => POR_CLAVE[clave] || POR_CLAVE.joyas,
      dibujo, ic, conLupa, su, tu, enFrase, cuantoFalta, fechaLarga, enSerie, conMayuscula, deDonde, paraBuscar, ventana, numeroDe,
      tono, rareza,
      dondeSeConsigue: (ficha) => dondeSeConsigueCon(portal.tiendasDe(ficha.id), ficha),
      pieza, vence, guardado, mias, tengo, quienLaLleva, quienLaTrae, fuera, descansaHasta, ocupada, elige, limpiaDescansos, tesoroDe, hoja, anota,
    };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
