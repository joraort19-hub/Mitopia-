/* Qué se vende en cada tienda, cuántas piezas quedan y cómo se pintan sus estantes y las fichas del Códice. */
import { COMIDAS_ESPECIALES } from '../mitpet/cuidados.js';
import { escudo } from '../mundo/tierras.js';
import { almacen } from '../nucleo/almacen.js';
import { busca, escapa } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { consulta, DATOS, dibujoDeTierra, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { tieneLaClave } from '../nucleo/tablas.js';
import { claveDelDia, claveDeTurno } from '../nucleo/tiempo.js';
import { vacioDibujado } from '../nucleo/vacios.js';
import { icono, nivelPorNombre, pedazoDe, pieza, piezaEnGrande, rarezaDe } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { lasAguas } from '../pociones/aguas.js';
import { sabeHacer, vigente } from '../pociones/estado.js';
import { libro, origenDe } from './libro.js';
import { tarjetaDeObjeto } from './tarjetas.js';

export const MAXIMO_DE_MITPETS = 5;

/* Los puestos de cada tierra (img/puestos), contados para quien no los ve. */
const PUESTOS_DIBUJADOS = {
  isla: 'un carrito de madera con techo de hojas, bajo un árbol lleno de faroles',
  dulce: 'un carrito de toldo rayado con ruedas de menta, frascos de caramelos y una torre de helado',
  aurora: 'una cabaña de feria con el techo nevado, chocolate caliente, gorros y bufandas, y un muñeco de nieve',
  coralina: 'un mostrador de madera de mar bajo una gran concha rosa, con caracoles, perlas y corales',
  draco:
    'una tienda de campaña morada y roja con huevos de dragón, pociones y un cofre de monedas, al pie del castillo',
  heroes: 'un templete de mármol con techo de teja, ánforas, laureles y un yelmo de bronce',
};

export function ajustesDelSitio() {
  const cfgClasico = almacen.get('mitopia_cfg_clasico', {}) || {};
  return {
    bazarDias: Array.isArray(cfgClasico.bazarDias) ? cfgClasico.bazarDias : [2, 4, 6],
    regalo: cfgClasico.regalo !== false,
    aviso: String(cfgClasico.aviso || ''),
  };
}

export function piezasEnVenta(tienda, id, tipo) {
  return surtido.reglas.piezas(tienda, tipo, id);
}

/* «Reparto Nocturno»: esa tienda se surte en este momento. Vale hasta el próximo reabastecimiento, y lo que ya se le
   había comprado no cuenta. */
const SURTIDA = 'surtida';

function seSurtioDeNuevo(tienda) {
  const hoy = partida && partida.clasico.compras[claveDeTurno()];
  return !!hoy && !!hoy[`${tienda}|${SURTIDA}`];
}

export function surteDeNuevo(tienda) {
  const compras = partida.clasico.compras;
  const turno = (compras[claveDeTurno()] = compras[claveDeTurno()] || {});
  Object.keys(turno)
    .filter(clave => clave.startsWith(`${tienda}|`))
    .forEach(clave => delete turno[clave]);
  turno[`${tienda}|${SURTIDA}`] = 1;
}

/* «Pásele, Marchante»: la próxima compra de comida, a mitad de precio, con una rebaja de hasta esto. */
const REBAJA_A_LO_MAS = 10000;

export function precioDeHoy(tipo, id) {
  const precio = surtido.reglas.precio(tipo, id);
  return tipo === 'com' && vigente('marchante') ? precio - Math.min(REBAJA_A_LO_MAS, Math.floor(precio / 2)) : precio;
}

/* «Ojo de Kiko»: [el día de la próxima visita de la caravana, los tesoros que trae]. Null si no hay días de Bazar. */
export function loQueTraeraKiko() {
  const [clave] = surtido.reglas.claves().filter(cual => surtido.reglas.tienda(cual).caravana);
  const { bazarDias } = ajustesDelSitio();
  const dia = new Date();
  for (let faltan = 1; faltan <= 7; faltan++) {
    dia.setDate(dia.getDate() + 1);
    if (bazarDias.includes(dia.getDay()))
      return [new Date(dia), surtido.reglas.delDia(clave, claveDelDia(dia)).leyenda];
  }
  return null;
}

export function hayBazar() {
  return ajustesDelSitio().bazarDias.indexOf(new Date().getDay()) >= 0;
}

/* Qué hay hoy en cada tienda, cuántas piezas quedan, qué se puede comprar y dónde se vende cada cosa. Sin página.
   La tabla (MDAT.surtido) la arma herramientas/surtido: { giros: { giro: [tipo, nombre] }, tiendas: { clave: { nombre,
   tierra, tendero, pagina, forma, vende: { giro: "id id id" }, juego } } }. Tipos: com, acc y pin.
   De los accesorios, los de fuente «t:…» rotan cada día y los de fuente «z» son legendarios; los demás están siempre.
   `mundo`: { tabla, catalogo(), tierra(id), azar(semilla), dia(), turno(tienda), bazarAbierto(), comprado(tienda, id) }. */
export function surtidoDe(mundo) {
  const PIEZAS = {
    com: 12,
    pin: 3,
    siempre: 4,
    rota: 3,
    leyenda: 1,
  };
  const SE_AGOTA = 0.12; /* de cada cien veces, las que algo amanece agotado */
  const ROTAN = {
    parte: 0.6,
    maximo: 12,
    sinRotar: 3,
  }; /* con tres productos o menos, todos están siempre */
  const TESOROS_DE_LA_CARAVANA = 12;
  const tiendas = mundo.tabla.tiendas;
  const giros = mundo.tabla.giros;
  let vendedores = null;
  const delDia = {};
  function tienda(clave) {
    return tieneLaClave(tiendas, clave) ? tiendas[clave] : null;
  }
  function fila(tipo, id) {
    return (mundo.catalogo()[tipo] || {})[id] || null;
  }
  function nombreDe(tipo, id) {
    return fila(tipo, id)[0];
  }

  /* 0: no se vende, o ya no existe (una página vieja puede seguir nombrándolo). */
  function precio(tipo, id) {
    return (
      (fila(tipo, id) || [])[
        {
          com: 5,
          acc: 2,
          pin: 1,
        }[tipo]
      ] || 0
    );
  }

  /* Cómo se vende un producto: «siempre», «rota», «leyenda» o «premio» (no se vende: se gana). */
  function venta(tipo, id) {
    const cual = fila(tipo, id);
    if (precio(tipo, id) <= 0 || (tipo === 'acc' && cual[5])) return 'premio';
    if (tipo !== 'acc') return 'siempre';
    return cual[6] === 'z' ? 'leyenda' : String(cual[6]).indexOf('t:') === 0 ? 'rota' : 'siempre';
  }
  function idsDe(clave, giro) {
    return tiendas[clave].vende[giro].split(' ');
  }

  /* Las tiendas que venden cada producto. Se arma una vez, la primera que alguien pregunta. */
  function donde(tipo, id) {
    if (!vendedores) {
      vendedores = {};
      Object.keys(tiendas).forEach(clave => {
        Object.keys(tiendas[clave].vende).forEach(giro => {
          idsDe(clave, giro).forEach(cual => {
            const producto = `${giros[giro][0]}:${cual}`;
            (vendedores[producto] = vendedores[producto] || []).push(clave);
          });
        });
      });
    }
    return (vendedores[`${tipo}:${id}`] || []).slice();
  }

  /* `cuantos` de `ids`, al azar con esa semilla y en el orden en que venían. */
  function escoge(ids, cuantos, semilla) {
    const quedan = ids.slice();
    const azar = mundo.azar(semilla);
    const salen = {};
    for (let cuenta = 0; cuenta < cuantos && quedan.length; cuenta++)
      salen[quedan.splice(Math.floor(azar() * quedan.length), 1)[0]] = 1;
    return ids.filter(id => salen[id]);
  }

  /* Lo que hay hoy: { cerrado, giros: [{ giro, nombre, tipo, ids }], leyenda: [ids], otroDia: [ids que hoy no llegaron] }. */
  function hoy(clave) {
    if (tiendas[clave].caravana && !mundo.bazarAbierto())
      return {
        cerrado: true,
        giros: [],
        leyenda: [],
        otroDia: [],
      };
    return delDiaQueSea(clave, mundo.dia());
  }

  /* Lo que una tienda abierta tiene ese día. Se calcula una vez por tienda y día. */
  function delDiaQueSea(clave, dia) {
    const esLaCaravana = !!tiendas[clave].caravana;
    const llave = `${clave}|${dia}`;
    if (delDia[llave]) return delDia[llave];
    const rotan = [];
    const leyendas = [];
    const enElEstante = [];
    let faltan = false;
    Object.keys(tiendas[clave].vende).forEach(giro => {
      const tipo = giros[giro][0];
      const quedan = [];
      idsDe(clave, giro).forEach(id => {
        if (!fila(tipo, id)) {
          faltan = true;
          return;
        }
        const como = venta(tipo, id);
        if (como === 'leyenda') leyendas.push(id);
        else if (como !== 'premio') {
          quedan.push(id);
          como === 'rota' && rotan.push(id);
        }
      });
      if (quedan.length)
        enElEstante.push({
          giro: giro,
          nombre: giros[giro][1],
          tipo: tipo,
          ids: quedan,
        });
    });
    const cuantos =
      rotan.length <= ROTAN.sinRotar ? rotan.length : Math.min(ROTAN.maximo, Math.ceil(rotan.length * ROTAN.parte));
    const llegaron = escoge(rotan, cuantos, `surtido${llave}`);
    const otroDia = rotan.filter(id => llegaron.indexOf(id) < 0);
    enElEstante.forEach(estante => {
      if (estante.tipo === 'acc') estante.ids = estante.ids.filter(id => otroDia.indexOf(id) < 0);
    });
    const surtido = {
      cerrado: false,
      giros: enElEstante.filter(estante => estante.ids.length),
      leyenda: escoge(leyendas, esLaCaravana ? TESOROS_DE_LA_CARAVANA : 1, `vitrina${llave}`),
      otroDia: otroDia,
    };
    if (!faltan) delDia[llave] = surtido; /* sin los accesorios (se descargan aparte) aún no está completo */
    return surtido;
  }
  function estaHoy(clave, tipo, id) {
    const surtido = hoy(clave);
    return (
      (tipo === 'acc' && surtido.leyenda.indexOf(id) >= 0) ||
      surtido.giros.some(estante => estante.tipo === tipo && estante.ids.indexOf(id) >= 0)
    );
  }

  /* Piezas que le quedan a la tienda hasta el próximo reabastecimiento. La legendaria del día nunca amanece agotada. */
  function piezas(clave, tipo, id) {
    if (!fila(tipo, id)) return 0;
    const semilla = `${clave}|${id}|${mundo.turno(clave)}`;
    const como = venta(tipo, id);
    const tope = PIEZAS[tipo] || PIEZAS[como];
    const llegan =
      como !== 'leyenda' && mundo.azar(semilla)() < SE_AGOTA ? 0 : 1 + Math.floor(mundo.azar(`${semilla}b`)() * tope);
    return Math.max(0, llegan - mundo.comprado(clave, id));
  }
  function conTierra(clave) {
    return `${tiendas[clave].nombre} (${mundo.tierra(tiendas[clave].tierra)})`;
  }

  /* "" si esa tienda lo vende ahora; si no, por qué no y dónde está. */
  function impide(clave, tipo, id) {
    if (!fila(tipo, id)) return 'Ese objeto no está a la venta.';
    const nombre = nombreDe(tipo, id);
    const venden = donde(tipo, id);
    if (tipo === 'acc' && venta(tipo, id) === 'premio')
      return `${nombre} es un premio especial: no se vende. Sale en la Rueda de la suerte, en los cofres y en el Gran Tablero.`;
    if (!venden.length) return `${nombre} no está a la venta.`;
    if (venden.indexOf(clave) < 0)
      return `${nombre} no se vende aquí: búscalo en ${venden.map(conTierra).join(' o en ')}.`;
    if (hoy(clave).cerrado) return 'La caravana de Kiko no está hoy. Vuelve un día de Bazar.';
    return estaHoy(clave, tipo, id)
      ? ''
      : `${nombre} hoy no llegó a ${tiendas[clave].nombre}. El surtido cambia cada día.`;
  }

  /* La dirección que abre una tienda. Las del Centro son su página; las demás se piden por su clave. */
  function direccion(clave) {
    const pagina = tiendas[clave].pagina;
    return pagina === `${clave}.html` ? pagina : `${pagina}?en=${clave}`;
  }
  function puestoDe(tierra) {
    return Object.keys(tiendas).filter(clave => tiendas[clave].puesto && tiendas[clave].tierra === tierra)[0] || '';
  }
  return {
    claves: function () {
      return Object.keys(tiendas);
    },
    tienda: tienda,
    puestoDe: puestoDe,
    direccion: direccion,
    conTierra: conTierra,
    hoy: hoy,
    delDia: delDiaQueSea,
    estaHoy: estaHoy,
    piezas: piezas,
    impide: impide,
    donde: donde,
    precio: precio,
    venta: venta,
    nombreDe: nombreDe,
  };
}

/* Las tiendas en su página. Un solo pintor para todas: cada página trae un hueco #surtido-dyn y aquí se decide qué
   tienda es, qué hay hoy y cómo se ve («tienda» ocupa la página; «mostrador» y «plegado» van dentro de otra). */
export const surtido = (function () {
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const NOTA_DEL_GIRO = {
    manjar:
      'Kiko los trae del otro lado del mar. Quien los prueba queda con <b>Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles</b>.',
  };
  const FALTAN_QUE_SE_NOMBRAN = 6;
  const TIENDAS_QUE_SE_NOMBRAN = 2;
  const POCOS = 12; /* con pocos productos la tienda no se parte en estantes: van juntos, cada uno con su giro */
  const PAGINA_DE_LA_TIENDA = `${(location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '')}.html`;
  function nombreDeTierra(id) {
    const tierra = TIERRAS[id];
    return id === 'isla' ? 'Centro de Mitopía' : Array.isArray(tierra) ? tierra[0] : tierra || id;
  }

  /* «Aldea Aurora», «el Centro de Mitopía»: el nombre de la tierra como va a media frase. */
  function conArticulo(id) {
    return MITOPIA_VOZ.lugar('', nombreDeTierra(id));
  }

  /* «martes, jueves y sábado» */
  function enSerie(palabras) {
    return palabras.length > 1
      ? `${palabras.slice(0, -1).join(', ')} y ${palabras[palabras.length - 1]}`
      : palabras.join('');
  }
  const reglas = surtidoDe({
    tabla: DATOS.surtido || {
      giros: {},
      tiendas: {},
    },
    /* los datos viejos de una copia guardada no la traen */
    catalogo: function () {
      return DATOS;
    },
    tierra: nombreDeTierra,
    azar: azarDe,
    dia: function () {
      return claveDelDia();
    },
    turno: function (tienda) {
      return claveDeTurno() + (seSurtioDeNuevo(tienda) ? 'otra vez' : '');
    },
    bazarAbierto: hayBazar,
    comprado: function (tienda, id) {
      const hoy = partida && partida.clasico.compras[claveDeTurno()];
      return hoy ? hoy[`${tienda}|${id}`] | 0 : 0;
    },
  });

  /* ---------- qué tienda es esta página ---------- */
  function abreAqui(clave) {
    const tienda = reglas.tienda(clave || '');
    return !!tienda && tienda.pagina === PAGINA_DE_LA_TIENDA;
  }

  /* El lugar que viste la página manda; sin lugar, la del Centro que lleva el nombre de la página o la única que abre en ella. */
  function aqui() {
    const lugar = document.documentElement.getAttribute('data-lugar');
    const pedida = lugar || consulta.get('en');
    if (abreAqui(pedida)) return pedida;
    if (lugar) return '';
    if (PAGINA === 'puesto') return reglas.puestoDe(consulta.get('t')) || reglas.puestoDe('isla');
    if (abreAqui(PAGINA)) return PAGINA;
    const suyas = reglas.claves().filter(clave => reglas.tienda(clave).pagina === `${PAGINA}.html`);
    return suyas.length === 1 ? suyas[0] : '';
  }

  /* Lo que se agrega a una compra para volver a la misma tienda. */
  function regreso() {
    const clave = aqui();
    return clave && reglas.direccion(clave).indexOf('?') > 0 ? `&en=${clave}` : '';
  }

  /* ---------- enlaces ---------- */
  function enlace(clave) {
    return `<a href="${reglas.direccion(clave)}">${escapa(reglas.tienda(clave).nombre)}</a>`;
  }

  /* «Nevería Copo Dulce (Aldea Aurora) o Heladería Nube (Villa Dulce)»: dónde se vende algo, con enlaces. Si son muchas,
     nombra las primeras y dice cuántas más hay. */
  function enlaces(tipo, id) {
    const venden = reglas.donde(tipo, id);
    const sobran = venden.length - TIENDAS_QUE_SE_NOMBRAN;
    return (
      venden
        .slice(0, TIENDAS_QUE_SE_NOMBRAN)
        .map(clave => `${enlace(clave)} (${escapa(nombreDeTierra(reglas.tienda(clave).tierra))})`)
        .join(' o ') + (sobran > 0 ? ` y <a href="${ficha(tipo, id)}">${sobran} más</a>` : '')
    );
  }

  /* La ficha de un producto en el Códice de Mitopía. */
  function ficha(tipo, id) {
    return `codice.html?ver=${tipo}:${encodeURIComponent(id)}`;
  }

  /* ---------- piezas de la página ---------- */
  const icono = nombre => `<i class="ic ic-${nombre}" aria-hidden="true"></i>`;
  function carta(clave, tipo, id, nota) {
    return tarjetaDeObjeto(
      tipo,
      id,
      clave,
      precioDeHoy(tipo, id),
      null,
      tipo === 'acc' ? DATOS.acc[id][3] : nota || '',
    );
  }
  function tarjetas(clave, tipo, ids, nota) {
    return `<div class="tarjetas">${ids.map(id => carta(clave, tipo, id, nota)).join('')}</div>`;
  }
  function estante(clave, giro) {
    return `<section class="surt-giro" id="giro-${giro.giro}"><h2>${escapa(giro.nombre)} <small>${giro.ids.length}</small></h2>${NOTA_DEL_GIRO[giro.giro] ? `<p class="surt-nota">${NOTA_DEL_GIRO[giro.giro]}</p>` : ''}${tarjetas(clave, giro.tipo, giro.ids)}</section>`;
  }
  function vitrina(clave, ids) {
    if (!ids.length) return '';
    const varias = ids.length > 1;
    return `<section class="surt-vitrina" id="giro-leyenda"><h2>${icono('estrella')}${varias ? ' Los tesoros de hoy' : ' Vitrina de leyenda'}</h2><p>${varias ? 'Doce piezas legendarias que cambian cada día, y de cada una llega una sola.' : 'Una pieza legendaria al día, y llega una sola. Mañana habrá otra.'}</p>${tarjetas(clave, 'acc', ids)}</section>`;
  }
  function noLlegaron(clave, ids) {
    if (!ids.length) return '';
    const nombres = ids.slice(0, FALTAN_QUE_SE_NOMBRAN).map(id => escapa(reglas.nombreDe('acc', id)));
    const sobran = ids.length - nombres.length;
    return `<p class="nota surt-faltan">Hoy no llegaron: ${nombres.join(', ')}${sobran ? ` y ${sobran} más` : ''}. El surtido de cada tierra cambia cada día.</p>`;
  }

  /* Las demás tiendas de la misma tierra. */
  function vecinas(clave) {
    const tierra = reglas.tienda(clave).tierra;
    const otras = reglas.claves().filter(otra => otra !== clave && reglas.tienda(otra).tierra === tierra);
    return `<nav class="surt-vecinas" aria-label="Más tiendas"><b>Más tiendas en ${escapa(conArticulo(tierra))}</b>${otras.map(otra => `<a class="btn chico" href="${reglas.direccion(otra)}">${escapa(reglas.tienda(otra).nombre)}</a>`).join('')}<a class="btn chico azul" href="codice.html?ver=tiendas">Todas las tiendas de Mitopía</a></nav>`;
  }

  /* Las tiendas de una tierra con el retrato de quien atiende: la portada de «Explorar tiendas». */
  function retratos(tierra) {
    return `<div class="tarjetas">${reglas
      .claves()
      .filter(clave => reglas.tienda(clave).tierra === tierra && reglas.tienda(clave).escena)
      .map(clave => {
        const tienda = reglas.tienda(clave);
        return `<a class="tarjeta" href="${reglas.direccion(clave)}"><div class="marco-obj"><img src="img/tenderos22/${tienda.escena}-retrato.webp" alt="" width="480" height="480" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:10px"></div><b>${escapa(tienda.nombre)}</b><small>${escapa(tienda.lema)}</small></a>`;
      })
      .join('')}</div>`;
  }

  /* El juego del Salón que se abre desde la tienda (la Juguetería del Dragón guarda la Torre del castillo). */
  function juegoDeLaTienda(id) {
    if (!id) return '';
    const pagina = `juego.html?hoja=${id}`;
    const nombre = escapa(DATOS.juegos[id][0]);
    return `<section class="surt-juego" aria-label="${nombre}"><img src="img/juegos/${id}-2x.webp" width="640" height="360" alt="" loading="lazy"><div><h2>${nombre}</h2><p>También se juega aquí.</p><a class="btn verde-b" href="${pagina}">${icono('control')} Jugar</a></div></section>`;
  }
  function cuantos(surtido) {
    return surtido.giros.reduce((suma, giro) => suma + giro.ids.length, surtido.leyenda.length);
  }
  function resumen(surtido) {
    const total = cuantos(surtido);
    return `<div class="resumen"><span>Hoy hay <b>${total}</b> ${total === 1 ? 'producto' : 'productos'} · <span class="restock">reabastece cada 6 horas</span></span></div>`;
  }

  /* ---------- las formas de una tienda ---------- */
  function cerrada() {
    return vacioDibujado(
      'cerrada',
      `La caravana de Kiko no está hoy. Llega cada <b>${enSerie(ajustesDelSitio().bazarDias.map(dia => DIAS[dia]))}</b>.`,
    );
  }
  function tiendaEntera(clave, surtido) {
    const pocos = cuantos(surtido) - surtido.leyenda.length <= POCOS;
    const indice = surtido.giros.map(
      giro =>
        `<a class="btn chico" href="#giro-${giro.giro}">${escapa(giro.nombre)} <small>${giro.ids.length}</small></a>`,
    );
    if (surtido.leyenda.length)
      indice.push(`<a class="btn chico" href="#giro-leyenda">${icono('estrella')} De leyenda</a>`);
    return (
      resumen(surtido) +
      (indice.length > 1 && !pocos
        ? `<nav class="surt-indice" aria-label="Qué vende esta tienda">${indice.join('')}</nav>`
        : '') +
      (pocos
        ? `<div class="tarjetas">${sinEstantes(clave, surtido.giros)}</div>`
        : surtido.giros.map(giro => estante(clave, giro)).join('')) +
      vitrina(clave, surtido.leyenda) +
      noLlegaron(clave, surtido.otroDia) +
      juegoDeLaTienda(reglas.tienda(clave).juego) +
      vecinas(clave)
    );
  }
  function sinEstantes(clave, giros) {
    const nota = giro => (giros.length > 1 ? giro.nombre : '');
    return giros.map(giro => giro.ids.map(id => carta(clave, giro.tipo, id, nota(giro))).join('')).join('');
  }

  /* El mostrador: todo en una sola fila de tarjetas (en el celular se desliza), con el giro en cada tarjeta. */
  function mostrador(clave, surtido) {
    return `<div class="surt-fila" tabindex="0" role="group" aria-label="Lo que hay en el mostrador"><div class="tarjetas">${sinEstantes(clave, surtido.giros)}${surtido.leyenda.map(id => carta(clave, 'acc', id)).join('')}</div></div>${noLlegaron(clave, surtido.otroDia)}`;
  }
  function titulo(tienda, surtido) {
    const total = cuantos(surtido);
    return `${icono('bolsa')}<b>En el mostrador</b> <small>${escapa(tienda.nombre)} · ${total}${total === 1 ? ' producto' : ' productos'}</small>`;
  }
  const FORMAS = {
    tienda: tiendaEntera,
    caravana: tiendaEntera,
    mostrador: function (clave, surtido) {
      return `<section class="caja surt-mostrador" aria-label="Mostrador"><h2>${titulo(reglas.tienda(clave), surtido)}</h2><div class="in">${mostrador(clave, surtido)}</div></section>`;
    },
    plegado: function (clave, surtido) {
      const acabaDeComprar = consulta.has('dlg') || consulta.get('mal') === '1';
      return `<details class="caja surt-mostrador"${acabaDeComprar ? ' open' : ''}><summary>${titulo(reglas.tienda(clave), surtido)}</summary><div class="in">${mostrador(clave, surtido)}</div></details>`;
    },
  };

  /* El puesto de una tierra se ve en ella, con el mapa de fondo. */
  function alAireLibre(clave, tienda) {
    const tierra = clave.replace(/^puesto-/, '');
    const ensena = PUESTOS_DIBUJADOS[tierra];
    return clave !== tierra && ensena
      ? `<figure class="puesto282"><img class="puesto282-tierra" src="${dibujoDeTierra(tienda.tierra).replace('-480', '')}" width="960" height="640" alt="" decoding="async"><img class="puesto282-puesto" src="img/puestos/${tierra}.webp" width="879" height="900" alt="${escapa(tienda.nombre)}: ${ensena}" decoding="async"></figure>`
      : '';
  }

  /* El puesto de una tierra no es un lugar de su mapa: su nombre, su pastilla y el camino de vuelta se ponen aquí (los de
     los demás los pone lugares.js antes de pintar). */
  function ponElNombre(tienda) {
    const tierra = nombreDeTierra(tienda.tierra);
    const mapa = tienda.tierra === 'isla' ? 'isla.html' : `ciudad-${tienda.tierra}.html`;
    const migaja = busca('.migas [aria-current]');
    const volver = busca('.titulo-pag a.volver');
    const pastilla = busca('.titulo-pag .lugar22 a');
    busca('h1').textContent = migaja.textContent = tienda.nombre;
    migaja.insertAdjacentHTML('beforebegin', `<a href="${mapa}">${escapa(tierra)}</a><i></i>`);
    pastilla.href = volver.href = mapa;
    pastilla.textContent = tierra;
    volver.setAttribute('data-padre', mapa);
    volver.setAttribute('aria-label', MITOPIA_VOZ.lugar('Volver a', tierra));
    document.title = `${tienda.nombre} · Mitopía`;
  }

  /* La Guía de estilo enseña una tarjeta de cada rareza: objetos que hoy están a la venta, en la tienda que los tiene. */
  function pintaLasRarezas() {
    const hueco = busca('#rarezas-dyn');
    const deCada = [];
    if (!hueco) return;
    reglas.claves().forEach(clave => {
      reglas
        .hoy(clave)
        .giros.concat({
          tipo: 'acc',
          ids: reglas.hoy(clave).leyenda,
        })
        .forEach(estante => {
          if (estante.tipo === 'acc')
            estante.ids.forEach(id => {
              const rareza = nivelPorNombre(DATOS.acc[id][3]);
              deCada[rareza] = deCada[rareza] || carta(clave, 'acc', id);
            });
        });
    });
    hueco.innerHTML = deCada.join('');
  }
  function pinta() {
    pintaLasRarezas();
    pintaLaTienda();
  }
  function pintaLaTienda() {
    const hueco = busca('#surtido-dyn');
    const clave = hueco && aqui();
    if (!hueco) return;
    if (!clave) {
      hueco.remove();
      return;
    }
    const tienda = reglas.tienda(clave);
    const surtido = reglas.hoy(clave);
    if (PAGINA === 'puesto' && !document.documentElement.hasAttribute('data-lugar')) ponElNombre(tienda);
    hueco.innerHTML = surtido.cerrado
      ? cerrada() + vecinas(clave)
      : alAireLibre(clave, tienda) + FORMAS[tienda.forma](clave, surtido);
  }
  return {
    reglas: reglas,
    aqui: aqui,
    regreso: regreso,
    enlace: enlace,
    enlaces: enlaces,
    ficha: ficha,
    nombreDeTierra: nombreDeTierra,
    conArticulo: conArticulo,
    retratos: retratos,
    pinta: pinta,
  };
})();

/* Cobra una compra en tienda: lo que venía de esta página se anota antes, y la compra va con las tiendas. */
export function compraEnTienda(monto) {
  libro(partida, origenDe(PAGINA));
  partida.coins -= monto;
  libro(partida, 'tiendas');
}

/* La puerta del Códice de Mitopía: lo que el portal le presta a codice.js para pintar sus fichas (qué es cada cosa, ahí). */
export function pintaCodice() {
  const ficheros = window.MITOPIA_CODICE;
  const tesoros = window.MITOPIA_TESOROS;
  const reglas = surtido.reglas;
  if (!ficheros || !tesoros.maleta || !tesoros.cartas || !tesoros.papeles) return;
  ficheros.pinta({
    consulta: consulta,
    escapa: escapa,
    numero: miles,
    uno: busca,
    datos: DATOS,
    tiendas: reglas,
    rareza: rarezaDe,
    escudo: escudo,
    dibujo: icono,
    pieza: pieza,
    piezaEnGrande: piezaEnGrande,
    frase: function (tipo, id) {
      return window.MITOPIA_HISTORIAS.de(tipo, id, DATOS[tipo][id][0]);
    },
    platillo: function (id) {
      const pedazo = pedazoDe(id);
      return (
        pedazo && {
          clave: pedazo.plato,
          nombre: DATOS.platos[pedazo.plato][0],
        }
      );
    },
    esEspecial: function (id) {
      return !!COMIDAS_ESPECIALES[id];
    },
    tesoros: {
      base: tesoros.base({
        datos: DATOS,
        tierras: DATOS.tierras,
      }),
      maleta: tesoros.maleta.reglas,
      duelo: tesoros.cartas.reglas,
      papeles: tesoros.papeles.reglas,
    },
    pociones: { sabe: sabeHacer, aguas: lasAguas },
  });
}
