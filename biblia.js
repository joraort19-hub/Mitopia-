/* La Biblia de Mitopía: una ficha de cada objeto, comida, tienda y lugar que dice qué es, para qué sirve, quién lo vende
   y por qué. Direcciones:
     biblia.html                      la portada: buscador y capítulos        biblia.html?q=farol     lo que encuentra
     ?ver=com|acc|pin|pz&giro=…       los productos, un giro a la vez         ?ver=tiendas            las tiendas, por tierra
     ?ver=lugares&tierra=…            los lugares de una tierra               ?ver=tierra:<tierra>    la ficha de una tierra
     ?ver=<tipo>:<id>                 la ficha de un producto                 ?ver=lugar:<clave>      la de un lugar o tienda
   Lo que no sabe el sitio está en biblia.datos.js; lo demás se lo presta el portal (herramientas/portal/src/publico.js).

   Quien quiera contar algo más en una ficha registra su apartado antes de que cargue portal.js:
     MITOPIA_BIBLIA.apartado({ id: 'pociones', titulo: 'En el caldero', para: (ficha) => ficha.clase === 'com', pinta: (ficha) => '…' });
   `ficha`: { clase: 'com'|'acc'|'pin'|'pz'|'lugar'|'tierra', id, nombre, tierras: [] }. `pinta` devuelve HTML ya escapado.
   Fuente: herramientas/surtido/recursos/biblia.js */
(function (biblia) {
  'use strict';

  const PRODUCTOS = { com: 'Comidas', acc: 'Objetos', pin: 'Pinceles', pz: 'Piezas para tu cuarto' };
  const PREMIOS = 'premio';

  const tiene = (tabla, clave) => Object.prototype.hasOwnProperty.call(tabla, clave);
  const conMinuscula = (texto) => texto.charAt(0).toLowerCase() + texto.slice(1);
  const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
  const sinAcentos = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const comoClave = (texto) => sinAcentos(texto).replace(/[^a-z0-9]+/g, '-');
  const enSerie = (partes) => (partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`);

  /** Como `enSerie`, pero si algún nombre ya lleva «y» los separa con punto y coma: «escudos y espadas; joyas». */
  const enLista = (partes) => (partes.length > 1 && partes.some((parte) => / y |, /.test(parte)) ? partes.join('; ') : enSerie(partes));

  biblia.sinAcentos = sinAcentos;
  biblia.enLista = enLista;

  // ------------------------------------------------------------------ las reglas, sin página

  /**
   * Lo que la Biblia responde. `mundo` es lo que sabe el sitio:
   * { nombres(): { 'com:pan': 'Pan' }, tierras: { isla: 'Centro de Mitopía' }, enFrase('de', nombre): 'del Centro de Mitopía', tiendas, giros (MDAT.surtido), donde(tipo, id),
   *   precio(tipo, id), hoy(tienda), estaHoy(tienda, tipo, id), piezas(tienda, tipo, id), familia(idDePieza), datos (biblia.datos.js) }.
   */
  biblia.reglasCon = function (mundo) {
    const { tierras, tiendas, giros, datos, enFrase } = mundo;
    const nombreDeTienda = (clave) => tiendas[clave].nombre;
    const unir = (tipo, id) => `${tipo}:${id}`;

    /** «Isla Draco y el Centro de Mitopía», y con `de`: «de Isla Draco y el Centro de Mitopía». */
    function enTierras(claves, de) {
      return enSerie(claves.map((clave, lugar) => enFrase(de && !lugar ? 'de' : '', tierras[clave])));
    }

    // ---- los productos

    const tierrasDe = (clave) => ((datos.productos[clave] || ['', ''])[1] || '').split(' ').filter(Boolean);

    let giroPorProducto = null;
    /** El giro con el que se vende un producto; '' si es un premio. */
    function giroDe(tipo, id) {
      if (!giroPorProducto) {
        giroPorProducto = new Map();
        for (const tienda of Object.values(tiendas)) {
          for (const [giro, ids] of Object.entries(tienda.vende)) ids.split(' ').forEach((cual) => giroPorProducto.set(unir(giros[giro][0], cual), giro));
        }
      }
      return giroPorProducto.get(unir(tipo, id)) || '';
    }

    /** Todo lo de un tipo por giro (las piezas del cuarto, por familia): [{ clave, nombre, ids }], del más barato al más caro. */
    function grupos(tipo) {
      const nombres = mundo.nombres(), porClave = new Map();
      for (const clave of Object.keys(nombres)) {
        if (!clave.startsWith(`${tipo}:`)) continue;
        const id = clave.slice(tipo.length + 1), giro = giroDe(tipo, id);
        const nombre = !giro ? 'Premios que se ganan' : tipo === 'pz' ? mundo.familia(id) : giros[giro][1];
        const grupo = !giro ? PREMIOS : tipo === 'pz' ? comoClave(nombre) : giro;
        if (!porClave.has(grupo)) porClave.set(grupo, { clave: grupo, nombre, ids: [] });
        porClave.get(grupo).ids.push(id);
      }
      const orden = (uno, otro) => mundo.precio(tipo, uno) - mundo.precio(tipo, otro) || nombres[unir(tipo, uno)].localeCompare(nombres[unir(tipo, otro)], 'es');
      return [...porClave.values()].map((grupo) => ({ ...grupo, ids: grupo.ids.sort(orden) }))
        .sort((uno, otro) => (uno.clave === PREMIOS) - (otro.clave === PREMIOS) || uno.nombre.localeCompare(otro.nombre, 'es'));
    }

    const soloLaCaravana = (tipo, id) => mundo.donde(tipo, id).every((tienda) => tiendas[tienda].caravana);

    /** «un helado de Aldea Aurora», «un alimento fresco que hay en todas las tierras», «un manjar del otro lado del mar». */
    function unoDe(tipo, id, susTierras = tierrasDe(unir(tipo, id))) {
      const deDonde = susTierras.length ? enTierras(susTierras, true) : soloLaCaravana(tipo, id) ? 'del otro lado del mar' : 'que hay en todas las tierras';
      return `${datos.giros[giroDe(tipo, id)]} ${deDonde}`;
    }

    const queEs = (tipo, id) => `Es ${unoDe(tipo, id)}.`;

    /** Cómo se cuenta cada motivo del reparto (reglas/reparto.py). `venden`: las tiendas que lo venden por ese motivo. */
    const MOTIVOS = {
      tierra: (tipo, id, venden) => {
        const suyas = [...new Set(venden.map((clave) => tiendas[clave].tierra))];
        return `Es ${unoDe(tipo, id, suyas)}, y allá de eso se ${venden.length > 1 ? 'ocupan las tiendas' : 'ocupa la tienda'} ${enSerie(venden.map(nombreDeTienda))}.`;
      },
      casa: (tipo, id, venden, sinTienda) => (sinTienda.length
        ? `Es ${unoDe(tipo, id, sinTienda)}, y allá ninguna tienda se dedica a eso. Por eso está en ${enSerie(venden.map(nombreDeTienda))}.`
        : `Es ${unoDe(tipo, id)}. Está en ${enSerie(venden.map(nombreDeTienda))}, que se dedica a eso.`),
      puesto: (tipo, id, venden, sinTienda) => `Es ${unoDe(tipo, id, sinTienda)}. Lo que la gente de cada tierra hace con sus manos se vende en su puesto.`,
      comun: (tipo, id, venden) => `Es ${unoDe(tipo, id)}. ${soloLaCaravana(tipo, id) ? 'De allá lo trae la caravana de Kiko' : `Está donde se vende eso: ${enSerie(venden.map(nombreDeTienda))}`}.`,
      leyenda: (tipo, id) => `Es ${unoDe(tipo, id)}, y de las legendarias. Las que no tienen tienda propia las trae la caravana de Kiko.`,
      familia: (tipo, id, venden) => `Es de la familia «${mundo.familia(id)}», y de esas piezas se encarga ${enSerie(venden.map(nombreDeTienda))}.`,
      pieza: (tipo, id) => datos.piezas[id],
      tambien: (tipo, id, venden) => datos.lugares[venden[0]].tambien,
    };

    /** Por qué se vende donde se vende: una frase por motivo. Un premio no tiene. */
    function porQue(tipo, id) {
      const clave = unir(tipo, id), venden = mundo.donde(tipo, id), porMotivo = new Map();
      if (!venden.length || !datos.productos[clave]) return [];
      datos.productos[clave][0].split(' ').forEach((motivo, lugar) => porMotivo.set(motivo, [...(porMotivo.get(motivo) || []), venden[lugar]]));
      const conTienda = (porMotivo.get('tierra') || []).map((tienda) => tiendas[tienda].tierra);
      const sinTienda = tierrasDe(clave).filter((tierra) => !conTienda.includes(tierra));
      return [...porMotivo].map(([motivo, suyas]) => MOTIVOS[motivo](tipo, id, suyas, sinTienda));
    }

    /** Si una tienda lo tiene ahora: { hay, dice }. Las piezas del cuarto no se agotan. */
    function hoyEn(tienda, tipo, id) {
      if (mundo.hoy(tienda).cerrado) return { hay: false, dice: 'La caravana no está hoy' };
      if (!mundo.estaHoy(tienda, tipo, id)) return { hay: false, dice: 'Hoy no llegó: el surtido cambia cada día' };
      if (tipo === 'pz') return { hay: true, dice: 'Hay hoy' };
      const quedan = mundo.piezas(tienda, tipo, id);
      return quedan ? { hay: true, dice: quedan > 1 ? `Quedan ${quedan}` : 'Queda 1' } : { hay: false, dice: 'Agotado: llega más cada 6 horas' };
    }

    // ---- las tiendas

    /** Cómo se cuenta de dónde trae una tienda cada cosa. `que`: los giros, en una frase. Sin motivo aquí, se explica pieza por pieza. */
    const DE_DONDE = {
      tierra: (tienda, que) => `${conMayuscula(enTierras([tiendas[tienda].tierra], true))}: ${que}.`,
      comun: (tienda, que) => `${tiendas[tienda].caravana ? 'Del otro lado del mar' : 'De todas las tierras'}: ${que}.`,
      casa: (tienda, que) => `De las tierras donde ninguna tienda se dedica a eso: ${que}.`,
      puesto: (tienda, que) => `Lo que la gente ${enTierras([tiendas[tienda].tierra], true)} hace con sus manos: ${que}.`,
      leyenda: (tienda, que) => `Las piezas legendarias que no tienen tienda propia: ${que}.`,
      familia: (tienda, que, familias) => `Para tu cuarto, las piezas de ${familias.length > 1 ? 'las familias' : 'la familia'} ${enSerie(familias.map((una) => `«${una}»`))}.`,
    };

    /** Por qué vende lo que vende una tienda: una frase por cada razón que hay en su surtido, en el orden de DE_DONDE. */
    function oficio(tienda) {
      const nombres = mundo.nombres(), porMotivo = new Map(), sueltos = new Map(), familias = new Set();
      const junta = (tabla, clave, valor) => tabla.set(clave, (tabla.get(clave) || new Set()).add(valor));
      for (const [clave, [motivos]] of Object.entries(datos.productos)) {
        const [tipo, id] = clave.split(':'), lugar = mundo.donde(tipo, id).indexOf(tienda);
        if (lugar < 0) continue;
        const motivo = motivos.split(' ')[lugar];
        if (motivo === 'familia') familias.add(mundo.familia(id));
        if (tiene(DE_DONDE, motivo)) junta(porMotivo, motivo, conMinuscula(giros[giroDe(tipo, id)][1]));
        else junta(sueltos, MOTIVOS[motivo](tipo, id, [tienda]), nombres[clave]);
      }
      return [
        ...Object.keys(DE_DONDE).filter((motivo) => porMotivo.has(motivo)).map((motivo) => DE_DONDE[motivo](tienda, enLista([...porMotivo.get(motivo)]), [...familias])),
        ...[...sueltos].map(([porQueEsta, suyos]) => `${enSerie([...suyos])}: ${conMinuscula(porQueEsta)}`),
      ];
    }

    // ---- encontrar una ficha

    /** `acc:farol`, `lugar:mercado` o `tierra:draco` → { clase, id }; null si no existe. */
    function lee(clave) {
      const corte = clave.indexOf(':'), clase = clave.slice(0, corte), id = clave.slice(corte + 1);
      const donde = { lugar: datos.lugares, tierra: tierras }[clase];
      const existe = corte > 0 && (donde ? tiene(donde, id) : tiene(PRODUCTOS, clase) && tiene(mundo.nombres(), clave));
      return existe ? { clase, id } : null;
    }

    let indice = null;
    /** Las fichas cuyo nombre trae todas las palabras (o su principio), sin acentos: primero las que empiezan así. */
    function busca(texto) {
      if (!indice) {
        const lugares = Object.entries(datos.lugares).map(([clave, lugar]) => [`lugar:${clave}`, lugar.nombre]);
        const deTierra = Object.entries(tierras).map(([clave, nombre]) => [`tierra:${clave}`, nombre]);
        indice = [...Object.entries(mundo.nombres()), ...lugares, ...deTierra].map(([clave, nombre]) => ({ clave, nombre, llano: sinAcentos(nombre) }));
      }
      const pedido = sinAcentos(texto), palabras = pedido.split(/\s+/).filter(Boolean);
      if (!palabras.length) return [];
      const empieza = (cual) => cual.llano.startsWith(pedido);
      return indice.filter((cual) => palabras.every((palabra) => ` ${cual.llano}`.includes(` ${palabra}`)))
        .sort((una, otra) => empieza(otra) - empieza(una) || una.nombre.localeCompare(otra.nombre, 'es'));
    }

    return { enTierras, tierrasDe, giroDe, grupos, queEs, porQue, hoyEn, oficio, lee, busca };
  };

  // ------------------------------------------------------------------ la página

  const apartados = [];
  /** Suma un apartado a las fichas (ver arriba). Con un id que ya está, lo sustituye. */
  biblia.apartado = function (nuevo) {
    const lugar = apartados.findIndex(({ id }) => id === nuevo.id);
    if (lugar < 0) apartados.push(nuevo); else apartados[lugar] = nuevo;
  };

  const RESULTADOS = 60;                 // los que se enseñan de una búsqueda
  const LETRAS = 60;                     // las que caben en el buscador
  const DE_ENTRADA = 12;                 // lo que se ve de una tienda antes de «Ver los otros»
  const EFECTOS_DE_COMER = [['Hambre', 'comida'], ['Energía', 'rayo'], ['Felicidad', 'feliz'], ['Limpieza', 'jabon']];
  const SITIO_EN_EL_CUARTO = { piso: 'Va en el piso', techo: 'Cuelga del techo', repisa: 'Va en la repisa', tapete: 'Se extiende en el piso, como tapete' };

  /**
   * Pinta la página en #biblia-dyn. `portal` es la puerta que arma el portal: { consulta, escapa, numero, uno, datos (MDAT),
   * piezas: { id: fila }, tiendas (las reglas del surtido), estaHoy, dibujo(tipo, id, lado), rareza(tipo, id), frase(tipo, id),
   * platillo(id), esEspecial(id), escudo(tierra, lado), tesoros: { base, maleta, duelo } }.
   */
  biblia.pinta = function (portal) {
    const hueco = portal.uno('#biblia-dyn'), datos = window.MITOPIA_BIBLIA_DATOS;
    if (!hueco || !datos) return;
    const { escapa, numero, tiendas: surtido, piezas } = portal, { lugares } = datos;
    const { base, maleta, duelo } = portal.tesoros;
    const tierras = portal.datos.tierras, tabla = portal.datos.surtido, deTodas = Object.keys(tierras);

    let nombres = null;
    function todosLosNombres() {
      if (!nombres) {
        nombres = {};
        for (const tipo of ['com', 'acc', 'pin']) {
          for (const [id, fila] of Object.entries(portal.datos[tipo] || {})) nombres[`${tipo}:${id}`] = fila[0];
        }
        for (const [id, fila] of Object.entries(piezas)) nombres[`pz:${id}`] = fila[1];
      }
      return nombres;
    }

    const reglas = biblia.reglasCon({
      nombres: todosLosNombres, enFrase: window.MITOPIA_VOZ.lugar, tierras, tiendas: tabla.tiendas, giros: tabla.giros, datos,
      donde: surtido.donde, precio: surtido.precio, hoy: surtido.hoy, piezas: surtido.piezas,
      estaHoy: portal.estaHoy, familia: (id) => piezas[id][6],
    });
    const deTierra = (tierra) => escapa(reglas.enTierras([tierra], true));

    // ---- direcciones

    const TODA = 'biblia.html', TIENDAS = `${TODA}?ver=tiendas`;
    const deLaFicha = (clase, id) => `${TODA}?ver=${clase}:${encodeURIComponent(id)}`;
    const deLosProductos = (tipo, giro) => `${TODA}?ver=${tipo}${giro ? `&giro=${giro}` : ''}`;
    const deLosLugares = (tierra) => `${TODA}?ver=lugares&tierra=${tierra}`;
    const delMapa = (tierra) => (tierra === 'isla' ? 'isla.html' : `ciudad-${tierra}.html`);

    // ---- piezas de la página

    const ic = (nombre) => `<i class="ic ic-${nombre}" aria-hidden="true"></i>`;
    const boton = (enlace, texto, clase = '') => `<a class="btn chico ${clase}" href="${escapa(enlace)}">${escapa(texto)}</a>`;
    const parrafos = (textos) => textos.map((texto) => `<p>${escapa(texto)}</p>`).join('');
    const escena = (ruta, resto = '') => `<img src="${ruta}" width="640" height="360" alt="" decoding="async"${resto}>`;
    const mapaDe = (tierra) => (tierra === 'isla' ? 'img/isla-3x2-480.webp' : `img/ciudad-${tierra}-480.webp`);
    const esTienda = (clave) => tiene(tabla.tiendas, clave);
    const seVende = (tipo, id) => surtido.donde(tipo, id).length > 0;
    const nombreDe = (tipo, id) => todosLosNombres()[`${tipo}:${id}`];

    function caja(titulo, cuerpo, id = '') {
      return `<section class="caja bib-apartado"${id && ` id="${id}"`}><h2>${escapa(titulo)}</h2><div class="in">${cuerpo}</div></section>`;
    }

    function tarjeta(tipo, id) {
      const pie = seVende(tipo, id) ? `${numero(surtido.precio(tipo, id))} MP` : 'Premio';
      return `<a class="tarjeta" href="${deLaFicha(tipo, id)}"><div class="marco-obj">${portal.dibujo(tipo, id, 76)}</div>
        <b>${escapa(nombreDe(tipo, id))}</b><small>${pie}</small></a>`;
    }

    function tarjetaDeLugar(clave) {
      const lugar = lugares[clave], pie = esTienda(clave) ? conMayuscula(tabla.tiendas[clave].lema) : lugar.que;
      return `<a class="bib-lugar" href="${deLaFicha('lugar', clave)}">${escena(lugar.imagen, ' loading="lazy"')}
        <b>${escapa(lugar.nombre)}</b><small>${escapa(pie)}</small></a>`;
    }

    const tarjetas = (tipo, ids) => `<div class="tarjetas bib-tarjetas">${ids.map((id) => tarjeta(tipo, id)).join('')}</div>`;

    /** Las tiendas de una tierra, o sus demás lugares. */
    function losDe(tierra, sonTiendas) {
      const suyos = Object.keys(lugares).filter((clave) => lugares[clave].tierra === tierra && esTienda(clave) === sonTiendas);
      return `<div class="bib-lugares">${suyos.map(tarjetaDeLugar).join('')}</div>`;
    }

    /** Las opciones de un capítulo, con la que se está viendo marcada: [{ enlace, texto, cuantos, escudo, abierta }]. */
    function opciones(nombre, lista) {
      return `<nav class="bib-opciones" aria-label="${escapa(nombre)}">${lista.map(({ enlace, texto, cuantos, escudo = '', abierta }) => {
        const marca = abierta ? ' azul" aria-current="page' : '';
        return `<a class="btn chico${marca}" href="${escapa(enlace)}">${escudo}${escapa(texto)}${cuantos ? ` <small>${cuantos}</small>` : ''}</a>`;
      }).join('')}</nav>`;
    }

    /** El título, la pestaña y el camino de lo que se está viendo. `camino`: [[texto, enlace]…] entre la Biblia y esta ficha. */
    function ponElTitulo(titulo, lema, camino = []) {
      const migaja = portal.uno('.migas [aria-current]');
      const antes = [['Biblia de Mitopía', TODA], ...camino].map(([texto, enlace]) => `<a href="${escapa(enlace)}">${escapa(texto)}</a><i></i>`);
      migaja.insertAdjacentHTML('beforebegin', antes.join(''));
      migaja.textContent = portal.uno('.titulo-pag h1').textContent = titulo;
      portal.uno('.titulo-pag h1 + p').textContent = lema;
      document.title = `${titulo} · Biblia de Mitopía`;
    }

    const linkDeTierra = (tierra) => `<a href="${deLaFicha('tierra', tierra)}">${portal.escudo(tierra, 24)} ${escapa(tierras[tierra])}</a>`;
    const alPie = (enlace, texto) => `<p class="fila bib-mas">${boton(enlace, texto, 'azul')}${boton(TODA, 'Toda la Biblia')}</p>`;
    const deOtros = (ficha) => apartados.filter(({ para }) => para(ficha)).map(({ id, titulo, pinta }) => caja(titulo, pinta(ficha), `bib-${id}`)).join('');

    // ---- para qué sirve un producto: [{ dibujo, titulo, texto (HTML ya escapado), enlace, ir }]

    function usosDeUnaComida(id) {
      const efectos = EFECTOS_DE_COMER.map(([nombre, dibujo], lugar) => ({ nombre, dibujo, da: portal.datos.com[id][lugar + 1] })).filter(({ da }) => da);
      const enCifras = efectos.map(({ nombre, dibujo, da }) => `<span>${ic(dibujo)} ${nombre} <b>${da > 0 ? '+' : '−'}${Math.abs(da)}</b></span>`).join('');
      return [
        {
          dibujo: ic('comida'), titulo: 'Para darle de comer a tu Mitpet', enlace: 'mochila.html', ir: 'Mi mochila',
          texto: portal.esEspecial(id)
            ? 'Queda con <b>Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles</b>.'
            : `<span class="bib-efectos">${enCifras}</span>`,
        },
        {
          dibujo: ic('plato'), titulo: 'Para cocinar', enlace: 'cocina.html', ir: 'Cocinar',
          texto: 'En la Cafetería se junta con otra comida de tu mochila y sale un platillo para tu recetario.',
        },
      ];
    }

    function usosDeUnObjeto(id) {
      const ficha = base.pieza(id), { tierra } = ficha, efecto = maleta.EFECTOS[ficha.familia], habilidad = duelo.HABILIDADES[ficha.familia];
      const loQueHace = (destino) => efecto.dice(efecto.valores[maleta.nivelDe(ficha, destino, false) - 1]);
      const enSuTierra = tierra && loQueHace(tierra) !== loQueHace('') ? ` Si viaja a su tierra, ${escapa(reglas.enTierras([tierra]))}, ${loQueHace(tierra)}.` : '';
      const vencida = deTodas.find((otra) => base.vence(tierra, otra));
      const ventaja = vencida ? ` Como es ${deTierra(tierra)}, puede más que las ${deTierra(vencida)}.` : '';
      const usos = [
        {
          dibujo: ic('mochila'), titulo: `En la maleta de una expedición: ${efecto.lema}`, enlace: 'expediciones.html', ir: 'Expediciones',
          texto: `Tu Mitpet ${loQueHace('')}.${enSuTierra}`,
        },
        {
          dibujo: ic('rayo'), titulo: `En el Duelo de tesoros: ${habilidad.nombre}`, enlace: 'duelo.html', ir: 'Duelo',
          texto: `Es una carta de fuerza <b>${ficha.nivel}</b>. ${habilidad.dice}${ventaja}`,
        },
        {
          dibujo: ic('luna'), titulo: 'En los sueños de tu Mitpet', enlace: 'criaturas.html', ir: 'Mis Mitpets',
          texto: 'Una noche puede soñar con esta pieza. Si se la consigues, crece el vínculo entre ustedes.',
        },
        {
          dibujo: ic('mapa'), titulo: 'En un rincón de Mitopía', enlace: 'resonancias.html', ir: 'Rincones',
          texto: 'Despierta en un solo lugar del mundo y ahí te da un regalo. Cuál es, lo descubres tú: tenla en la mochila cuando pasees.',
        },
        {
          dibujo: ic('gota'), titulo: 'En una botella o en una cápsula', enlace: 'botellas.html', ir: 'Botellas',
          texto: 'Puedes mandarla al mar para cambiarla por otra, o enterrarla en una cápsula del tiempo.',
        },
      ];
      if (ficha.conHistoria) {
        usos.push({
          dibujo: ic('libro'), titulo: 'Lleva su bitácora', enlace: 'tesoros.html', ir: 'Mis tesoros',
          texto: 'Como es legendaria, anota los viajes, los duelos y los sueños que vive contigo, y con eso vale más.',
        });
      }
      return usos;
    }

    const usosDeUnPincel = (id) => [{
      dibujo: `<span class="bib-color" style="background:${escapa(portal.datos.pinc[id])}"></span>`, titulo: 'Para pintar a tu Mitpet',
      texto: 'En la Piscina Arcoíris cambia a tu Mitpet a este acabado. Se gasta al usarlo.', enlace: 'fuente.html', ir: 'Piscina Arcoíris',
    }];

    const usosDeUnaPieza = (id) => [{
      dibujo: ic('casa'), titulo: 'Para tu cuarto', enlace: 'cuarto.html', ir: 'Mi cuarto',
      texto: `${SITIO_EN_EL_CUARTO[piezas[id][3]]}. La mueves y la guardas cuando quieras.`,
    }];

    const USOS = { com: usosDeUnaComida, acc: usosDeUnObjeto, pin: usosDeUnPincel, pz: usosDeUnaPieza };

    function paraQueSirve(tipo, id) {
      return `<ul class="bib-usos">${USOS[tipo](id).map(({ dibujo, titulo, texto, enlace, ir }) =>
        `<li><span class="bib-uso-dibujo">${dibujo}</span><div><b>${escapa(titulo)}</b><p>${texto}</p></div>${boton(enlace, ir)}</li>`).join('')}</ul>`;
    }

    // ---- la ficha de un producto

    /** Qué es. Los premios no están en el reparto: se dicen por su familia o por el platillo del que salen. */
    function queEs(tipo, id) {
      if (tipo === 'pz') return `Es una pieza para tu cuarto, de la familia «${piezas[id][6]}».`;
      if (seVende(tipo, id)) return reglas.queEs(tipo, id);
      const platillo = tipo === 'com' && portal.platillo(id);
      if (platillo) return `Es un pedazo de un platillo gigante: ${platillo.nombre}.`;
      return tipo === 'acc' ? `Es un premio de la familia «${base.familia(base.pieza(id).familia).nombre}».` : 'Es un premio.';
    }

    function quienLoVende(tipo, id) {
      const venden = surtido.donde(tipo, id), platillo = tipo === 'com' && portal.platillo(id);
      if (platillo) return `<p>No se vende: se gana. Sale al tomar tu pedazo del platillo gigante, uno al día.</p>${boton(`${platillo.clave}.html`, platillo.nombre, 'verde-b')}`;
      if (!venden.length) {
        return `<p>No se vende: se gana. Sale en la Rueda de la suerte, en los cofres y en el Gran Tablero.</p>
          <p class="fila">${boton('rueda.html', 'Rueda de la suerte')}${boton('juego-tablero.html', 'Gran Tablero')}</p>`;
      }
      const filas = venden.map((tienda) => {
        const { anfitrion, imagen, tierra } = lugares[tienda], hoy = reglas.hoyEn(tienda, tipo, id);
        return `<li><img src="${anfitrion ? anfitrion[1] : imagen}" width="64" height="64" alt="" loading="lazy" decoding="async">
          <div><b><a href="${deLaFicha('lugar', tienda)}">${escapa(tabla.tiendas[tienda].nombre)}</a></b><small>${escapa(tierras[tierra])}</small>
          <small class="bib-hoy${hoy.hay ? ' si' : ''}">${escapa(hoy.dice)}</small></div>${boton(surtido.direccion(tienda), 'Ir a la tienda', hoy.hay ? 'verde-b' : '')}</li>`;
      });
      return `<p class="bib-precio">Cuesta <b>${numero(surtido.precio(tipo, id))} MP</b>${venden.length > 1 ? ' en todas' : ''}.</p><ul class="bib-ventas">${filas.join('')}</ul>`;
    }

    function fichaDeProducto(tipo, id) {
      const nombre = nombreDe(tipo, id), rareza = portal.rareza(tipo, id), frase = portal.frase(tipo, id), porQue = reglas.porQue(tipo, id);
      const tierra = tipo === 'acc' ? base.pieza(id).tierra : reglas.tierrasDe(`${tipo}:${id}`)[0];
      const grupo = reglas.grupos(tipo).find(({ ids }) => ids.includes(id)), delGrupo = deLosProductos(tipo, grupo.clave);
      ponElTitulo(nombre, PRODUCTOS[tipo], [[grupo.nombre, delGrupo]]);
      return `<article class="caja bib-ficha"><div class="bib-dibujo">${portal.dibujo(tipo, id, 144)}</div><div><h2>Qué es</h2><p>${escapa(queEs(tipo, id))}</p>
        <p class="bib-datos">${rareza ? `<span class="rz ${rareza.clase}">${escapa(rareza.nombre)}</span>` : ''}${tierra ? linkDeTierra(tierra) : ''}</p>
        ${frase ? `<p class="bib-frase">«${escapa(frase)}»</p>` : ''}</div></article>` +
        caja('Para qué sirve', paraQueSirve(tipo, id)) + caja('Quién lo vende', quienLoVende(tipo, id)) +
        (porQue.length ? caja('Por qué se vende ahí', parrafos(porQue)) : '') +
        deOtros({ clase: tipo, id, nombre, tierras: tierra ? [tierra] : [] }) + alPie(delGrupo, `Más de: ${grupo.nombre}`);
    }

    // ---- la ficha de un lugar, de una tienda y de una tierra

    function queVende(clave) {
      return Object.entries(tabla.tiendas[clave].vende).map(([giro, escritos]) => {
        const [tipo, nombre] = tabla.giros[giro], ids = escritos.split(' '), faltan = ids.slice(DE_ENTRADA);
        const ver = faltan.length === 1 ? 'Ver el que falta' : `Ver los otros ${faltan.length}`;
        return `<h3>${escapa(nombre)} <small>${ids.length}</small></h3>${tarjetas(tipo, ids.slice(0, DE_ENTRADA))}` +
          (faltan.length ? `<details class="bib-todo"><summary class="btn chico">${ver}</summary>${tarjetas(tipo, faltan)}</details>` : '');
      }).join('');
    }

    function quienAtiende([nombre, retrato, frase]) {
      return `<div class="bib-quien"><img src="${retrato}" height="96" alt="" loading="lazy" decoding="async"><p><b>${escapa(nombre)}</b><br>«${escapa(frase)}»</p></div>`;
    }

    const cabezaDeLugar = (imagen, que, resto) => `<article class="caja bib-ficha bib-de-lugar">${imagen}<div><h2>Qué es</h2><p>${escapa(que)}</p>${resto}</div></article>`;

    function fichaDeLugar(clave) {
      const { nombre, tierra, enlace, imagen, que, para, anfitrion } = lugares[clave], vende = esTienda(clave);
      const capitulo = vende ? ['Tiendas', TIENDAS] : ['Lugares', deLosLugares(tierra)];
      ponElTitulo(nombre, vende ? 'Tienda' : 'Lugar', [capitulo, [tierras[tierra], deLaFicha('tierra', tierra)]]);
      return cabezaDeLugar(escena(imagen), que, `<p class="bib-datos">${linkDeTierra(tierra)}</p>`) +
        caja('Para qué sirve', `<p>${escapa(para)}</p>${boton(enlace, 'Ir a este lugar', 'verde-b')}`) +
        (anfitrion ? caja('Quién atiende', quienAtiende(anfitrion)) : '') +
        (vende ? caja('Por qué vende lo que vende', `<ul class="bib-porque">${reglas.oficio(clave).map((texto) => `<li>${escapa(texto)}</li>`).join('')}</ul>`) : '') +
        (vende ? caja('Qué vende', queVende(clave)) : '') +
        deOtros({ clase: 'lugar', id: clave, nombre, tierras: [tierra] }) + alPie(capitulo[1], vende ? 'Todas las tiendas' : 'Más lugares de esta tierra');
    }

    function fichaDeTierra(tierra) {
      const puedeCon = deTodas.find((otra) => base.vence(tierra, otra)), laVence = deTodas.find((otra) => base.vence(otra, tierra));
      ponElTitulo(tierras[tierra], 'Tierra', [['Lugares', deLosLugares(tierra)]]);
      return cabezaDeLugar(`<img src="${mapaDe(tierra)}" width="480" height="320" alt="" decoding="async">`, datos.tierras[tierra],
        `<p>${portal.escudo(tierra, 40)}</p><p>${boton(delMapa(tierra), 'Ir a esta tierra', 'verde-b')}</p>`) +
        caja('En el Duelo de tesoros', `<p>Sus piezas pueden más que las ${deTierra(puedeCon)}, y las ${deTierra(laVence)} pueden más que ellas.</p>`) +
        caja('Sus tiendas', losDe(tierra, true)) + caja('Sus lugares', losDe(tierra, false)) +
        deOtros({ clase: 'tierra', id: tierra, nombre: tierras[tierra], tierras: [tierra] }) + alPie(deLosLugares(tierra), 'Las demás tierras');
    }

    // ---- los capítulos

    function capituloDeProductos(tipo) {
      const grupos = reglas.grupos(tipo), abierto = grupos.find(({ clave }) => clave === portal.consulta.get('giro')) || grupos[0];
      const lista = grupos.map((grupo) => ({ enlace: deLosProductos(tipo, grupo.clave), texto: grupo.nombre, cuantos: grupo.ids.length, abierta: grupo === abierto }));
      ponElTitulo(PRODUCTOS[tipo], 'Toca uno para ver su ficha');
      return (lista.length > 1 ? opciones(PRODUCTOS[tipo], lista) : '') + caja(abierto.nombre, tarjetas(tipo, abierto.ids));
    }

    function capituloDeTiendas() {
      ponElTitulo('Tiendas', 'Qué vende cada una y por qué, tierra por tierra');
      return deTodas.map((tierra) => caja(tierras[tierra], losDe(tierra, true))).join('');
    }

    function capituloDeLugares() {
      const pedida = portal.consulta.get('tierra') || '', abierta = tiene(tierras, pedida) ? pedida : 'isla';
      ponElTitulo('Lugares', 'Qué es cada lugar de los mapas y para qué sirve');
      const lista = deTodas.map((tierra) => ({ enlace: deLosLugares(tierra), texto: tierras[tierra], escudo: portal.escudo(tierra, 22), abierta: tierra === abierta }));
      return `${opciones('Tierras', lista)}<p class="fila">${boton(deLaFicha('tierra', abierta), `Ficha ${reglas.enTierras([abierta], true)}`, 'verde-b')}</p>${caja(tierras[abierta], losDe(abierta, false))}`;
    }

    // ---- la portada y el buscador

    function capitulos() {
      const cuantos = (tipo) => Object.keys(todosLosNombres()).filter((clave) => clave.startsWith(`${tipo}:`)).length;
      const deTiendas = Object.keys(lugares).filter(esTienda).length;
      return [
        ['com', PRODUCTOS.com, cuantos('com'), lugares.mercado.imagen], ['acc', PRODUCTOS.acc, cuantos('acc'), lugares.boutique.imagen],
        ['pin', PRODUCTOS.pin, cuantos('pin'), lugares.pinceles.imagen], ['pz', PRODUCTOS.pz, cuantos('pz'), lugares.jardin.imagen],
        ['tiendas', 'Tiendas', deTiendas, lugares.tiendas.imagen], ['lugares', 'Lugares', Object.keys(lugares).length - deTiendas, mapaDe('isla')],
      ].map(([ver, titulo, cuenta, imagen]) =>
        `<a class="bib-lugar bib-capitulo" href="${TODA}?ver=${ver}">${escena(imagen)}<b>${escapa(titulo)}</b><small>${numero(cuenta)} fichas</small></a>`).join('');
    }

    function resultado({ clave, nombre }) {
      const { clase, id } = reglas.lee(clave);
      let dibujo, pie;
      if (clase === 'lugar') {
        dibujo = escena(lugares[id].imagen, ' loading="lazy"');
        pie = `${esTienda(id) ? 'Tienda' : 'Lugar'} · ${tierras[lugares[id].tierra]}`;
      } else if (clase === 'tierra') [dibujo, pie] = [portal.escudo(id, 40), 'Tierra'];
      else [dibujo, pie] = [portal.dibujo(clase, id, 48), PRODUCTOS[clase]];
      return `<li><a href="${deLaFicha(clase, id)}"><span class="bib-hallado">${dibujo}</span><span><b>${escapa(nombre)}</b><small>${escapa(pie)}</small></span></a></li>`;
    }

    function resultados(texto) {
      const lista = reglas.busca(texto), cuantas = lista.length === 1 ? 'Hay 1 ficha' : `Hay ${lista.length} fichas`;
      const sobran = lista.length > RESULTADOS ? `; estas son las primeras ${RESULTADOS}. Escribe otra palabra para acercarte más` : '';
      return lista.length
        ? `<p class="bib-cuenta">${cuantas}${sobran}.</p><ul class="bib-lista">${lista.slice(0, RESULTADOS).map(resultado).join('')}</ul>`
        : `<div class="aviso">No hay ninguna ficha con «${escapa(texto)}». Prueba con una sola palabra.</div>`;
    }

    function portada() {
      const pedido = (portal.consulta.get('q') || '').slice(0, LETRAS);
      hueco.innerHTML = `<form class="bib-busca" role="search" action="${TODA}"><label for="bib-q">¿Qué quieres saber?</label><div>
        <input type="search" id="bib-q" name="q" maxlength="${LETRAS}" autocomplete="off" placeholder="Farol, chocolate…" value="${escapa(pedido)}">
        <button type="submit" class="azul">${ic('lupa')} Buscar</button></div></form>
        <div id="bib-hallados" aria-live="polite"></div><div class="bib-lugares" id="bib-capitulos">${capitulos()}</div>`;
      const cuadro = portal.uno('#bib-q');
      const busca = () => {
        const texto = cuadro.value.trim();
        portal.uno('#bib-capitulos').hidden = !!texto;
        portal.uno('#bib-hallados').innerHTML = texto ? resultados(texto) : '';
        history.replaceState(history.state, '', texto ? `${TODA}?q=${encodeURIComponent(texto)}` : TODA);
      };
      cuadro.addEventListener('input', busca);
      portal.uno('.bib-busca').addEventListener('submit', (envio) => { envio.preventDefault(); busca(); });
      if (pedido) busca();
    }

    // ---- qué se pidió

    const FICHAS = { lugar: fichaDeLugar, tierra: fichaDeTierra }, CAPITULOS = { tiendas: capituloDeTiendas, lugares: capituloDeLugares };
    const pedido = portal.consulta.get('ver') || '', cual = reglas.lee(pedido);
    if (cual) hueco.innerHTML = tiene(FICHAS, cual.clase) ? FICHAS[cual.clase](cual.id) : fichaDeProducto(cual.clase, cual.id);
    else if (tiene(PRODUCTOS, pedido)) hueco.innerHTML = capituloDeProductos(pedido);
    else if (tiene(CAPITULOS, pedido)) hueco.innerHTML = CAPITULOS[pedido]();
    else {
      portada();
      if (pedido) hueco.insertAdjacentHTML('afterbegin', '<div class="aviso">Esa ficha no está en la Biblia. Búscala por su nombre.</div>');
    }
  };
})(window.MITOPIA_BIBLIA = window.MITOPIA_BIBLIA || {});
