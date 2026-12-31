// Mitopía · tesoros: Se presta (página tesoros.html?hoja=prestamos).
//
// Cada día tres tenderos necesitan algo y no saben cómo se llama: «algo que dé luz sin fuego». Quien juega descubre cuál de
// sus objetos sirve y lo presta por unas horas. El objeto vuelve con un pago y con amistad: mientras más amistad, mejor
// paga ese tendero, y en la Casa de Subastas se le nota más lo que piensa (subastas.js). Lo que sabe hacer cada pieza está en
// papeles.js; quiénes son los tenderos, en rivales.js.
//
// Se guarda en `clasico.tesoros.prestamos`: `dia`, `pedidos` ([{ quien: clave del tendero, cual: lugar en PEDIDOS, fallos,
// listo }]), `fuera` ([{ id, clave, quien: su nombre, vuelve, paga, amistad }]), `amistad` ({ tendero: puntos }) y `n`
// (cuántos objetos se han prestado: lo leen los avatares).
//
// Usa de `portal`: partida, guarda, hoy, azar, tierras, paga, cobraDelDia, experiencia, diario, avisa, icono, escapa, numero y
// uno. De `base`: pieza, mias, tengo, ocupada, guardado, elige, ventana y los textos.
(function (tesoros) {
  'use strict';

  // Lo que piden. `todas`: lo que la pieza tiene que saber hacer (claves de SABERES, en papeles.js); `sin`, lo que no.
  const PEDIDOS = [
    { pide: 'Algo que dé luz sin encender fuego. Es para leer bajo las cobijas.', todas: ['luz'], sin: ['fuego'] },
    { pide: 'Se me apagó la estufa. ¿Tienes algo que traiga su propio fuego?', todas: ['fuego'] },
    { pide: 'Llego tarde a todo. Algo que me diga la hora, por favor.', todas: ['hora'] },
    { pide: 'Algo que dé la hora y que se oiga hasta la bodega.', todas: ['hora', 'fuerte'] },
    { pide: 'Tengo unas cartas que no quiero perder. ¿Dónde las meto?', todas: ['guarda'] },
    { pide: 'Un lugar que guarde cosas y que además luzca bonito en la vitrina.', todas: ['guarda', 'brilla'] },
    { pide: 'Salgo de viaje: algo para guardar y cargar todo de una vez.', todas: ['guarda', 'carga'] },
    { pide: 'El bebé de al lado no se duerme. Algo que suene quedito y lo arrulle.', todas: ['musica', 'suave'] },
    { pide: 'Hoy hay fiesta en la tienda y no tengo con qué hacer música alegre.', todas: ['musica', 'fiesta'] },
    { pide: 'Algo que haga música y se oiga hasta la última fila.', todas: ['musica', 'fuerte'] },
    { pide: 'Quiero música, pero nadie aquí sabe tocar. ¿Hay algo que toque por su cuenta?', todas: ['musica', 'solo'] },
    { pide: 'Extraño la costa. Algo que me la recuerde al escucharlo.', todas: ['mar', 'musica'] },
    { pide: 'Esta noche hay estrellas y quiero verlas bien.', todas: ['cielo'] },
    { pide: 'Está nublado. ¿Algo que ponga un cielo con luz aquí adentro?', todas: ['cielo', 'luz'] },
    { pide: 'Mi aprendiz se pierde de aquí a la esquina. Algo para no perder el rumbo.', todas: ['rumbo'] },
    { pide: 'Viajo de noche. Algo que halle el camino mirando las estrellas.', todas: ['rumbo', 'cielo'] },
    { pide: 'Quiero ver mi tienda desde arriba. ¿Algo que vuele?', todas: ['vuela'] },
    { pide: 'Un paquete tiene que llegar por aire. Algo que vuele y cargue.', todas: ['vuela', 'carga'] },
    { pide: 'Necesito cruzar el río sin mojarme.', todas: ['navega'] },
    { pide: 'Tengo costales que mover y me duele la espalda. Algo que ruede con todo encima.', todas: ['rueda', 'carga'] },
    { pide: 'En la bodega hace un frío que cala. Algo que abrigue.', todas: ['abriga'] },
    { pide: 'El sol me da de lleno en el mostrador. Algo que dé sombra.', todas: ['sombra'] },
    { pide: 'Algo que me caliente las manos, pero sin lumbre: aquí todo es de papel.', todas: ['calor'], sin: ['fuego'] },
    { pide: 'Qué bochorno. ¿Algo para refrescarme?', todas: ['frio'] },
    { pide: 'Me voy a echar una siesta. Algo suavecito para descansar.', todas: ['dormir', 'suave'] },
    { pide: 'Viene una visita que se cansa de estar de pie. ¿Dónde la siento?', todas: ['asiento'] },
    { pide: 'Me relaja el sonido del agua. ¿Algo que la tenga?', todas: ['agua'] },
    { pide: 'Mis macetas tienen sed y se me rompió la cubeta.', todas: ['riega'] },
    { pide: 'Quiero empezar un jardín con algo que ya traiga plantas.', todas: ['jardin', 'planta'] },
    { pide: 'Una planta que también dé luz. ¿Existe?', todas: ['planta', 'luz'] },
    { pide: 'Un pajarito anda buscando dónde quedarse.', todas: ['aves'] },
    { pide: 'Vienen visitas y no tengo postre.', todas: ['postre'] },
    { pide: 'Un postre tan grande que sea él solo una fiesta.', todas: ['postre', 'fiesta'] },
    { pide: 'Algo para servir una bebida bien calientita.', todas: ['sirve', 'calor'] },
    { pide: 'Se me descompuso la cocina a media receta.', todas: ['cocina'] },
    { pide: 'Vendo por kilo y no sé cuánto pesa nada.', todas: ['pesa'] },
    { pide: 'Se quedó aquí un pequeño y se aburre. Algo para jugar.', todas: ['juega'] },
    { pide: 'Un juguete que se mueva por su cuenta, para el escaparate.', todas: ['juega', 'solo'] },
    { pide: 'De noche oigo ruidos. Algo que cuide la puerta.', todas: ['protege'] },
    { pide: 'En la obra de teatro me tocó un papel de la realeza y no tengo con qué.', todas: ['realeza'] },
    { pide: 'Creo que traigo harina en la cara. ¿Algo para verme?', todas: ['refleja'] },
    { pide: 'Quiero recordar a alguien que quise mucho.', todas: ['recuerda'] },
    { pide: 'Algo de lo que salga un cuento para esta noche.', todas: ['cuento'] },
    { pide: 'Tengo que mandar un recado y que llegue bien.', todas: ['carta'] },
    { pide: 'Un truco de magia que no me queme las cortinas.', todas: ['magia'], sin: ['fuego'] },
    { pide: '¿Quién viene por el camino? Algo para ver de lejos.', todas: ['lejos'] },
    { pide: 'Perdí la llave de un cajón. ¿Tendrás algo que abra?', todas: ['abre'] },
    { pide: 'Mañana es la rifa. Algo que me dé suerte.', todas: ['suerte'] },
    { pide: 'Inauguro un estante y no tengo con qué cortar el listón.', todas: ['corta'] },
    { pide: 'Me invitaron a un baile de disfraces. Es hoy.', todas: ['disfraz'] },
    { pide: 'Se vuelan todos mis papeles. Algo pesado que los detenga.', todas: ['pesado'] },
    { pide: 'Quiero saber para dónde sopla el viento.', todas: ['viento'] },
  ];

  const AL_DIA = 3, INTENTOS = 2, HORAS = 4;
  const PAGA = { base: 700, porNivel: 180 };          // lo que paga un préstamo que sirve de todo a todo
  const A_MEDIAS = 0.4;                               // y la parte que paga uno que sirve a medias
  const AMISTAD = { bien: 3, medias: 1 };
  // Desde cuántos puntos se llega a cada nivel de amistad, cómo se dice y cuánto más paga (en por ciento).
  const NIVELES = [
    { desde: 0, nombre: 'Se conocen de vista', mas: 0 },
    { desde: 3, nombre: 'Se saludan', mas: 10 },
    { desde: 9, nombre: 'Hay confianza', mas: 20 },
    { desde: 18, nombre: 'Hay amistad', mas: 35 },
    { desde: 30, nombre: 'Son como familia', mas: 50 },
  ];
  const REGALO_POR_NIVEL = 2500;                      // Mitopuntos al subir, por cada nivel

  /** Qué tan bien le queda una pieza a un pedido: 'bien', 'medias' o ''. `saberes` es lo que la pieza sabe hacer. */
  function comoLeQueda({ todas, sin = [] }, saberes) {
    const cumple = todas.filter((saber) => saberes.includes(saber)).length;
    if (!cumple) return '';
    return cumple === todas.length && !sin.some((saber) => saberes.includes(saber)) ? 'bien' : 'medias';
  }

  const nivelDeAmistad = (puntos) => NIVELES.filter(({ desde }) => puntos >= desde).length - 1;

  /** Lo que paga un préstamo, redondeado a 50. */
  function loQuePaga(ficha, queda, nivel) {
    const entero = (PAGA.base + PAGA.porNivel * ficha.nivel) * (100 + NIVELES[nivel].mas) / 100;
    return Math.round(entero * (queda === 'bien' ? 1 : A_MEDIAS) / 50) * 50;
  }

  /**
   * Los tres pedidos de un día: tres tenderos y tres necesidades distintas. Si con lo que se tiene se puede resolver alguna,
   * al menos la primera se resuelve: `resuelve(pedido)` lo dice.
   */
  function pedidosDelDia(azar, tenderos, resuelve) {
    const baraja = (lista) => lista.map((cada) => [azar(), cada]).sort((una, otra) => una[0] - otra[0]).map(([, cada]) => cada);
    const orden = baraja(PEDIDOS.map((_, lugar) => lugar)), posible = orden.find((lugar) => resuelve(PEDIDOS[lugar]));
    const cuales = (posible === undefined ? orden : [posible, ...orden.filter((lugar) => lugar !== posible)]).slice(0, AL_DIA);
    return baraja(tenderos).slice(0, AL_DIA).map((quien, lugar) => ({ quien, cual: cuales[lugar], fallos: 0, listo: 0 }));
  }

  tesoros.prestamos = function (portal, base, publicado) {
    const zona = portal.uno('#prestamos-dyn'), reglas = tesoros.prestamos.reglas;
    if (!zona) return { reglas };
    const { escapa, numero } = portal, papeles = publicado.papeles, { RIVALES } = publicado.rivales, mio = base.guardado().prestamos;
    if (!Array.isArray(mio.fuera)) mio.fuera = [];
    if (!mio.amistad) mio.amistad = {};
    const elDe = (clave) => RIVALES.find((uno) => uno.clave === clave);
    const libres = () => base.mias().filter((ficha) => !base.ocupada(ficha.id));
    const retrato = (tendero, lado = 88) => `<img class="ts-retrato" src="img/tenderos22/${tendero.clave}-retrato.webp" width="${lado}" height="${lado}" alt="${escapa(tendero.nombre)}">`;

    if (mio.dia !== portal.hoy()) {
      const saberes = libres().map(papeles.sirvePara);
      mio.dia = portal.hoy();
      mio.pedidos = pedidosDelDia(portal.azar(`prestamos${portal.cuenta}${mio.dia}`), RIVALES.map((uno) => uno.clave),
        (pedido) => saberes.some((suyos) => comoLeQueda(pedido, suyos) === 'bien'));
      portal.guarda();
    }

    /** La pieza de un préstamo, dicha a media frase: «tu regadera de latón». */
    function laTuya({ id }) {
      const { nombre } = base.pieza(id);
      return `${base.tu(nombre)} ${base.enFrase(nombre)}`;
    }

    // ------------------------------------------------------------ lo que se ve

    const corazones = (puntos) => {
      const nivel = nivelDeAmistad(puntos), siguiente = NIVELES[nivel + 1];
      return `<span class="ts-amistad" title="${siguiente ? `Faltan ${siguiente.desde - puntos} puntos para «${siguiente.nombre.toLowerCase()}»` : 'Ya no hay más arriba'}"><span aria-hidden="true">${'♥'.repeat(nivel)}<i>${'♡'.repeat(NIVELES.length - 1 - nivel)}</i></span> ${NIVELES[nivel].nombre}</span>`;
    };

    function tarjeta(pedido, lugar) {
      const tendero = elDe(pedido.quien), nivel = nivelDeAmistad(mio.amistad[pedido.quien] | 0), prestamo = mio.fuera.find((uno) => uno.clave === pedido.quien);
      const { pide } = PEDIDOS[pedido.cual];
      let pie;
      if (pedido.listo && prestamo) pie = `<small>Tiene ${portal.icono(prestamo.id, 28)} ${escapa(laTuya(prestamo))}.</small>`;
      else if (pedido.listo) pie = '<small class="ts-vencido">Ya quedó. ¡Gracias!</small>';
      else if (pedido.fallos >= INTENTOS) pie = '<small>«No te preocupes, ya lo resolví de otra manera. Mañana será otro día.»</small>';
      else pie = `<button type="button" class="verde-b ts-presta" data-lugar="${lugar}">Prestarle algo</button>${pedido.fallos ? '<small>Te queda un intento.</small>' : ''}`;
      return `<li class="ts-rival ts-pedido${pedido.listo ? ' vencido' : ''}">${retrato(tendero)}<div><b class="ts-nombre">${escapa(tendero.nombre)}</b><small>${escapa(base.deDonde(tendero.local))}</small>` +
        `<p class="ts-dicho">«${escapa(pide)}»</p><small>${corazones(mio.amistad[pedido.quien] | 0)}${NIVELES[nivel].mas ? ` · paga ${NIVELES[nivel].mas} % más` : ''}</small><p class="ts-rival-pie">${pie}</p></div></li>`;
    }

    function losDeFuera() {
      if (!mio.fuera.length) return '';
      const ahora = Date.now();
      return `<div class="caja ts-fuera"><h2>${base.ic('regalo')} Lo que prestaste</h2><div class="in"><ul class="ts-lista">${mio.fuera.map((prestamo, lugar) => {
        const ficha = base.pieza(prestamo.id), ya = prestamo.vuelve <= ahora;
        return `<li class="ts-prestado${ya ? ' lista' : ''}">${portal.icono(prestamo.id, 56)}<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${ya ? `${escapa(prestamo.quien)} ya lo devolvió y te manda las gracias.` : `Lo tiene ${escapa(prestamo.quien)}. Vuelve en ${base.cuantoFalta(prestamo.vuelve - ahora)} con ${numero(prestamo.paga)} MP.`}</small></span>` +
          `${ya ? `<button type="button" class="verde-b ts-recoge" data-lugar="${lugar}">Recoger ${numero(prestamo.paga)} MP</button>` : ''}</li>`;
      }).join('')}</ul></div></div>`;
    }

    function lasAmistades() {
      const conocidos = RIVALES.filter((uno) => mio.amistad[uno.clave]).sort((una, otra) => mio.amistad[otra.clave] - mio.amistad[una.clave]);
      if (!conocidos.length) return '';
      return `<div class="caja ts-amistades"><h2>${base.ic('corazon')} Tus amistades <small>${conocidos.length} de ${RIVALES.length} tenderos</small></h2><div class="in"><ul>${conocidos.map((uno) =>
        `<li>${retrato(uno, 56)}<b>${escapa(uno.nombre)}</b>${corazones(mio.amistad[uno.clave])}</li>`).join('')}</ul></div></div>`;
    }

    function pinta() {
      zona.innerHTML = `${losDeFuera()}<div class="caja ts-prestamos"><h2>${base.ic('personas')} Hoy necesitan algo</h2><div class="in">` +
        `<p class="ts-nota">Tres tenderos buscan algo y no saben cómo se llama. Descubre cuál de tus objetos sirve y préstaselo: vuelve en ${HORAS} horas con un pago y con amistad. Tienes ${INTENTOS} intentos con cada quien.</p>` +
        `<ul class="ts-rivales">${mio.pedidos.map(tarjeta).join('')}</ul>${base.mias().length ? '<p class="nota">En el <a href="codice.html?ver=objetos">Códice</a> puedes ver para qué sirve cada objeto. Mañana llegan otros tres.</p>' :
          '<p class="ts-vacio">Todavía no tienes objetos que prestar. Los venden en la <a href="tiendas.html?hoja=boutique">Tienda de Magia</a> y en <a href="codice.html?ver=tiendas">las tiendas de cada tierra</a>.</p>'}</div></div>${lasAmistades()}`;
    }

    // ------------------------------------------------------------ prestar y recoger

    function presta(pedido, ficha) {
      const tendero = elDe(pedido.quien), queda = comoLeQueda(PEDIDOS[pedido.cual], papeles.sirvePara(ficha)), nivel = nivelDeAmistad(mio.amistad[pedido.quien] | 0);
      const dice = (titulo, texto) => base.ventana(titulo, `<div class="ts-respuesta">${retrato(tendero, 96)}<div>${texto}</div></div>`);
      if (!queda) {
        pedido.fallos++;
        portal.guarda();
        pinta();
        dice(`${escapa(tendero.nombre)} lo piensa`, `<p class="ts-dicho">«Qué ${papeles.sirvePara(ficha).includes('brilla') ? 'cosa tan bonita' : 'buen detalle'}, pero no es lo que buscaba.»</p><p>${escapa(ficha.nombre)} sirve para ${escapa(base.enSerie(papeles.sirvePara(ficha).map((saber) => papeles.SABERES[saber])))}.${pedido.fallos < INTENTOS ? ' Te queda un intento.' : ' Ya buscará por otro lado.'}</p>`);
        return;
      }
      const paga = loQuePaga(ficha, queda, nivel);
      mio.fuera.push({ id: ficha.id, clave: pedido.quien, quien: tendero.nombre, vuelve: Date.now() + HORAS * base.HORA, paga, amistad: AMISTAD[queda] });
      pedido.listo = 1;
      mio.n = (mio.n | 0) + 1;
      portal.diario(`Le prestamos ${base.enFrase(ficha.nombre)} a ${tendero.nombre}.`);
      portal.guarda();
      pinta();
      dice(queda === 'bien' ? '¡Justo lo que necesitaba!' : 'Sirve a medias', `<p class="ts-dicho">«${queda === 'bien' ? '¡Eso! Eso mero estaba buscando.' : 'No es exactamente lo que pensaba, pero me saca del apuro.'}»</p><p>${escapa(ficha.nombre)} vuelve en ${HORAS} horas con <b>${numero(paga)} MP</b>${queda === 'bien' ? '' : ' (con algo que le quedara bien pagaba más)'} y ${AMISTAD[queda] === 1 ? 'un punto' : `${AMISTAD[queda]} puntos`} de amistad.</p>`);
    }

    function elige(pedido) {
      base.elige({
        titulo: `Para ${escapa(elDe(pedido.quien).nombre)}`, nota: `«${escapa(PEDIDOS[pedido.cual].pide)}» ¿Qué le prestas?`,
        fichas: base.mias().sort((una, otra) => Number(Boolean(base.ocupada(una.id))) - Number(Boolean(base.ocupada(otra.id))) || una.nombre.localeCompare(otra.nombre, 'es')),
        impide: (ficha) => base.ocupada(ficha.id),
        vacio: 'Todavía no tienes objetos que prestar. Los venden en la <a href="tiendas.html?hoja=boutique">Tienda de Magia</a> y en <a href="codice.html?ver=tiendas">las tiendas de cada tierra</a>.',
        alElegir: (ficha) => presta(pedido, ficha),
      });
    }

    function recoge(lugar) {
      const [prestamo] = mio.fuera.splice(lugar, 1), antes = nivelDeAmistad(mio.amistad[prestamo.clave] | 0);
      mio.amistad[prestamo.clave] = (mio.amistad[prestamo.clave] | 0) + prestamo.amistad;
      const ahora = nivelDeAmistad(mio.amistad[prestamo.clave]), regalo = ahora > antes ? ahora * REGALO_POR_NIVEL : 0;
      const pagado = portal.cobraDelDia('prestamos', prestamo.paga), avisos = portal.experiencia(5);
      if (regalo) portal.paga(regalo);
      portal.guarda();
      pinta();
      portal.avisa([`${prestamo.quien} te devolvió ${laTuya(prestamo)}.`, pagado ? `Te pagó ${numero(pagado)} MP.` : 'Tu medidor de hoy ya está lleno, así que esta vez fue un favor.',
        regalo ? `Ahora ${NIVELES[ahora].nombre.toLowerCase()} y te regaló ${numero(regalo)} MP.` : '', ...avisos].filter(Boolean).join(' '));
    }

    zona.addEventListener('click', (toque) => {
      const enPresta = toque.target.closest('.ts-presta'), enRecoge = toque.target.closest('.ts-recoge');
      if (enPresta) elige(mio.pedidos[+enPresta.dataset.lugar]);
      else if (enRecoge) recoge(+enRecoge.dataset.lugar);
    });
    pinta();
    return { pinta, reglas };
  };

  tesoros.prestamos.reglas = { PEDIDOS, AL_DIA, INTENTOS, HORAS, NIVELES, comoLeQueda, nivelDeAmistad, loQuePaga, pedidosDelDia };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
