/* Los usos de los objetos de colección: lo que hace falta en todas las páginas y la puerta de la carpeta tesoros/ del sitio. */
import { puertaDeLaCopa } from '../copa/puerta.js';
import { misTrofeos } from '../copa/regalos.js';
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { porDoble } from '../economia/libro.js';
import { medidorCuentas, topeDelDia } from '../economia/medidor.js';
import { surtido } from '../economia/surtido.js';
import { pintaLaBarra } from '../marco/barra.js';
import { VIAJES } from '../mitpet/expediciones.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { gustosDelMitpet, sumaVinculo } from '../mitpet/vinculo.js';
import { avisaJunto, avisoDeLaPagina, muestraLosAvisos } from '../nucleo/avisos.js';
import { lanzaConfeti } from '../nucleo/confeti.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { laPaginaFallo } from '../nucleo/errores.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { consulta, CUAL, DATOS, lugarDeHoy, PAGINA, paginaDeTierra, sinMovimiento, TIERRAS } from '../nucleo/pagina.js';
import { hayPagina, hazAccion, pintaLaPagina } from '../nucleo/registro.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { pideGuion } from '../nucleo/guiones.js';
import { da, dibujoDeCerca, icono, quita, valorDe } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { puertaDeLasPociones } from '../pociones/puerta.js';
import { sonido } from '../sonido/efectos.js';
import CON_HUELLA from '../tablas/archivos-con-huella.js';

/* Lo que el portal espera antes de mostrar la página (junto con las letras y el catálogo): que los módulos de los
   tesoros que cambian su acomodo ya la hayan pintado. Así la maleta, el sueño, las cápsulas o el aviso de un rincón
   no empujan lo que ya se estaba viendo. Se cumple siempre, también si un módulo no llega, y el portal tiene su
   propio límite de espera. */
export let tesorosAvisaQueYaPintaron;

export const tesorosYaPintaron = new Promise(avisa => {
  tesorosAvisaQueYaPintaron = avisa;
});

/* Por ciento que vale de más una pieza añejada en una cápsula del tiempo, según los días que pasó enterrada. */
const TESOROS_ANEJO = {
  30: 10,
  90: 25,
  365: 100,
};

/* Los grados de una pieza con bitácora: [puntos de historia que pide, por ciento que vale de más, cómo se le dice]. */
const TESOROS_GRADOS = [
  [30, 35, 'de leyenda'],
  [15, 20, 'célebre'],
  [5, 10, 'con historia'],
];

/* Los puntos de historia que da cada cosa vivida: un viaje, un duelo ganado, un dueño anterior y cada hito (despertar
   en su rincón, ser el tesoro de un Mitpet, salir de una cápsula del tiempo). */
const TESOROS_PUNTOS = {
  viaje: 1,
  duelo: 2,
  dueno: 2,
  hito: 3,
};

/* Lo que la partida guarda de los tesoros; si aún no guarda nada, una hoja en blanco que no se escribe. */
function tesorosGuardado() {
  return (partida && partida.clasico && partida.clasico.tesoros) || {};
}

/* Cuántos ejemplares de una pieza tienes: en la mochila, en la caja fuerte, en el mostrador de tu tienda y enterrados
   en cápsulas del tiempo. */
export function tesorosEjemplares(id) {
  const clave = `acc:${id}`;
  const enVenta = partida.tienda && partida.tienda.stock && partida.tienda.stock[clave];
  return (
    (partida.owned.indexOf(id) >= 0 ? 1 : 0) +
    ((partida.cajaFuerte || {})[clave] | 0) +
    (enVenta && enVenta.n > 0 ? enVenta.n | 0 : 0) +
    (tesorosGuardado().capsulas || []).filter(capsula => capsula.id === id).length
  );
}

/* La historia de una pieza en números: sus puntos, su grado y cuánto vale de más (en por ciento). Los puntos salen
   de su bitácora, con lo que vale cada cosa en TESOROS_PUNTOS. */
export function tesorosHistoria(id) {
  const mio = tesorosGuardado();
  const hoja = (mio.bitacora || {})[id];
  const anejo = (mio.anejo || {})[id];
  let puntos = 0;
  let grado = null;
  if (hoja) {
    puntos =
      TESOROS_PUNTOS.viaje * (hoja.v | 0) +
      TESOROS_PUNTOS.duelo * (hoja.g | 0) +
      TESOROS_PUNTOS.dueno * Math.max(0, (hoja.u | 0) - 1) +
      TESOROS_PUNTOS.hito * (((mio.ecos || {})[id] ? 1 : 0) + (hoja.s ? 1 : 0) + (anejo ? 1 : 0));
    grado = TESOROS_GRADOS.filter(fila => puntos >= fila[0])[0] || null;
  }
  const porAnejo = anejo ? TESOROS_ANEJO[anejo.d] | 0 : 0;
  return {
    puntos: puntos,
    grado: grado ? grado[2] : '',
    porHistoria: grado ? grado[1] : 0,
    porAnejo: porAnejo,
    masValor: (grado ? grado[1] : 0) + porAnejo,
  };
}

/* Las marcas de una pieza (añejada, bitácora, descanso) son de ese ejemplar: se van con él cuando sale de tus manos.
   Se limpia al leer la partida, que es cuando tu tienda vende: antes de que una compra traiga otro ejemplar. */
export function tesorosLimpia() {
  const mio = partida && partida.clasico && partida.clasico.tesoros;
  if (!mio) return;
  ['anejo', 'bitacora', 'descanso'].forEach(parte => {
    for (const id in mio[parte]) tesorosEjemplares(id) || delete mio[parte][id];
  });
}

/* Lo que la maleta le dejó al Mitpet para cuando vuelva (lo llama el regreso de las expediciones): `animo` trae
   cuánto sube cada necesidad, por ejemplo { f: 20, e: 30 }. */
export function tesorosAlVolver(criatura, expedicion) {
  const animo = expedicion.animo;
  if (!criatura.needs || !animo) return;
  for (const necesidad in animo) {
    if (necesidad in criatura.needs)
      criatura.needs[necesidad] = Math.max(0, Math.min(100, (criatura.needs[necesidad] | 0) + (animo[necesidad] | 0)));
  }
}

/* Cobra un premio que se puede ganar todos los días en un juego de los tesoros (hoy, las victorias repetidas del
   Duelo). Son Mitopuntos de juego, así que entran al medidor del día como los de cualquier partida: se paga lo que
   quepa, y en un día de premio doble, el doble. Devuelve cuánto se pagó. El medidor no reparte aquí experiencia: cada juego de los tesoros da la suya. */
export function tesorosCobraDelDia(juego, premio) {
  const cuentas = medidorCuentas({
    tope: topeDelDia(),
    experienciaPorPartida: 0,
    partidasConExperiencia: 0,
  });
  const cuenta = cuentas.cobra(
    cuentas.delDia(partida.clasico.medidor, claveDelDia()),
    juego,
    premio * porDoble('juegos'),
  );
  partida.clasico.medidor = cuenta.hoy;
  partida.coins += cuenta.pagado;
  return cuenta.pagado;
}

export function tesoros(elPaisaje) {
  const CARPETA = 'tesoros/';
  const HOJA = `${CARPETA}tesoros.css`;
  /* Lo que usan las cuatro páginas de las pociones: sus datos, sus reglas, lo que se tiene y cómo se dibuja. */
  const DE_LAS_POCIONES = ['papeles', 'pociones/libro', 'pociones/recetario', 'pociones/alacena', 'pociones/trazos'];
  /* El tablero del Duelo: las cartas, los campos, la mesa y Los Diez. Lo comparten la sala del Duelo y la Copa. */
  const EL_TABLERO = ['cartas', 'firmas', 'campos', 'mesa', 'copa/diez', 'copa/combatientes'];
  const DE_LA_COPA = [...EL_TABLERO, 'copa/comun', 'copa/partidos', 'copa/tabla'];
  /* Los módulos de cada página (base.js va siempre). Los de una carpeta se publican con su nombre a secas: «caldero». Las
     que no están aquí solo piden algo si una pieza despierta en ese lugar o si toca contar el sueño de hoy. */
  const DE_LA_PAGINA = {
    expediciones: ['maleta'],
    criatura: ['papeles', 'suenos', 'amuletos'],
    jardin: ['papeles', 'capsulas', 'ayudantes'],
    tesoros: [
      'maleta',
      'papeles',
      'rivales',
      'cartas',
      'ecos',
      'resonancias',
      'orquesta',
      'prestamos',
      'flota',
      'cofre',
    ],
    resonancias: ['ecos', 'resonancias'],
    duelo: ['rivales', ...EL_TABLERO, 'mazos', 'duelo'],
    estadio: [...DE_LA_COPA, 'copa/estadio'],
    copa: [...DE_LA_COPA, 'mazos', 'copa/llave', 'copa/torneo'],
    estelar: [...DE_LA_COPA, 'copa/transmision', 'copa/envivo'],
    'los-diez': ['rivales', ...DE_LA_COPA, 'mazos', 'copa/fichas'],
    campeones: [...DE_LA_COPA, 'copa/campeones'],
    botellas: ['rivales', 'ecos', 'botellas'],
    subastas: ['papeles', 'rivales', 'subastas'],
    prestamos: ['papeles', 'rivales', 'prestamos'],
    orquesta: ['papeles', 'orquesta'],
    flota: ['papeles', 'flota'],
    pociones: [
      ...DE_LAS_POCIONES,
      'pociones/lista',
      'pociones/cuentos',
      'pociones/olla',
      'pociones/remover',
      'pociones/caldero',
    ],
    pocionario: [...DE_LAS_POCIONES, 'pociones/cuentos', 'pociones/pocionario'],
    botiquin: [...DE_LAS_POCIONES, 'pociones/lista', 'pociones/botiquin'],
    consulta: [...DE_LAS_POCIONES, 'pociones/consulta'],
  };
  /* Los de un lugar que comparte su página con otros: su clave de lugares.js. */
  const DEL_LUGAR = { 'cempasuchil-botica-de-pociones': [...DE_LAS_POCIONES, 'pociones/trastienda'] };
  /* Las que se ven también sin cuenta: la Copa se anuncia a quien todavía no tiene una. */
  const SIN_CUENTA = { estadio: 1, estelar: 1, 'los-diez': 1, campeones: 1 };
  /* Donde no se interrumpe: los juegos llenan la pantalla y el Centro de mando es de trabajo. */
  const SIN_AVISOS = {
    juego: 1,
    aventura: 1,
    mando: 1,
    entrar: 1,
  };

  /* La hoja de estilos: las páginas de los tesoros ya la traen; en las demás se pide antes de pintar nada. */
  function pideHoja() {
    if (busca(`link[href="${HOJA}"]`)) return Promise.resolve();
    return new Promise(lista => {
      const hoja = document.createElement('link');
      hoja.rel = 'stylesheet';
      hoja.href = HOJA;
      hoja.onload = hoja.onerror = () => {
        lista();
      };
      document.head.appendChild(hoja);
    });
  }
  function pideCatalogo() {
    return DATOS.acc && Object.keys(DATOS.acc).length ? Promise.resolve() : pideGuion(CON_HUELLA.catalogo);
  }

  /* Pone al día los Mitopuntos y el nivel que se ven arriba. El portal vuelve a pintar su cabecera desde cero y
     cuenta con que la página se recargue: aquí se le devuelven el retrato, el reloj que ya andaba y el título del
     jugador, y se corrige la barra de hasta arriba, que el portal pinta una sola vez. */
  function ponLaCabecera() {
    const cabecera = busca('#jugador');
    const titulo = busca('.titulo-j', cabecera);
    const barra = busca('.enlaces a[href="banco.html"] b');
    const seQuedan = ['.avatar', '#reloj'].map(cual => [cual, busca(cual, cabecera)]);
    pintaLaBarra();
    seQuedan.forEach(par => {
      busca(par[0], cabecera).replaceWith(par[1]);
    });
    if (titulo) busca('.quien small', cabecera).prepend(titulo, ' · ');
    if (barra) barra.textContent = `${miles(partida.coins)} MP`;
  }

  /* La puerta: lo único del portal que ven los módulos de tesoros/. */
  function puerta() {
    return {
      cuenta: cuentaId,
      pagina: PAGINA,
      id: CUAL,
      consulta: consulta,
      datos: DATOS,
      tierras: TIERRAS,
      lugar: lugarDeHoy,
      /* «de la Caldera de Engranes», «al Centro de Mitopía»: el nombre de una tierra dentro de una frase. */
      enFrase: function (preposicion, tierra) {
        return MITOPIA_VOZ.lugar(preposicion, TIERRAS[tierra]);
      },
      conArticulos: function (texto) {
        return MITOPIA_VOZ.conArticulos(texto);
      },
      partida: function () {
        return partida;
      },
      guarda: function () {
        return guardaLaPartida();
      },
      hoy: claveDelDia,
      azar: azarDe,
      escapa: escapa,
      numero: miles,
      uno: busca,
      todos: todos,
      icono: function (id, lado) {
        return icono('acc', id, lado);
      },
      deCerca: dibujoDeCerca,
      /* Una comida: su dibujo y las tiendas que la venden. */
      comida: function (id, lado) {
        return icono('com', id, lado);
      },
      vendenLaComida: function (id) {
        return surtido.enlaces('com', id);
      },
      paginaDeTierra: paginaDeTierra,
      /* ¿Pidió en su equipo que las cosas no se muevan? */
      quieto: sinMovimiento,
      pociones: puertaDeLasPociones,
      copa: puertaDeLaCopa,
      /* las copas ganadas, que también son cartas del Duelo */
      trofeos: misTrofeos,
      sonido: sonido,
      confeti: lanzaConfeti,
      /* Las tiendas que venden una pieza. Las legendarias no están siempre: llegan de una en una a la vitrina. */
      tiendasDe: function (id) {
        return surtido.reglas.donde('acc', id).map(clave => {
          const tienda = surtido.reglas.tienda(clave);
          return {
            nombre: tienda.nombre,
            tierra: surtido.conArticulo(tienda.tierra),
            enlace: surtido.reglas.direccion(clave),
            deVezEnCuando: surtido.reglas.venta('acc', id) === 'leyenda',
          };
        });
      },
      retrato: imagenDe,
      pintaRetratos: pintaLosRetratos,
      /* El índice de la criatura que se está viendo (la de «?i=…» o la activa). */
      criaturaVista: cualMitpet,
      /* Suma (o resta) Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) {
        partida.coins = Math.max(0, partida.coins + mitopuntos);
        ponLaCabecera();
      },
      /* Paga un premio de todos los días por el medidor de los juegos: devuelve lo que cupo. */
      cobraDelDia: function (juego, premio) {
        const pagado = tesorosCobraDelDia(juego, premio);
        ponLaCabecera();
        return pagado;
      },
      /* Empieza o termina una partida de un juego de los tesoros: se suma, sin decir de quién, a «Qué se juega de verdad». */
      empieza: function (juego) {
        if (window.MITOPIA_CONTEOS) window.MITOPIA_CONTEOS.empieza(juego);
      },
      termina: function (juego) {
        if (window.MITOPIA_CONTEOS) window.MITOPIA_CONTEOS.termina(juego);
      },
      avisa: avisoDeLaPagina,
      dialogo: ventana,
      tarjeta: function (icono, titulo, texto, premio) {
        avisaJunto(icono, titulo, texto, premio || '');
        muestraLosAvisos();
      },
      experiencia: function (puntos) {
        const avisos = [];
        daExperiencia(puntos, avisos);
        ponLaCabecera();
        return avisos;
      },
      diario: escribeEnElDiario,
      valor: function (id) {
        return valorDe(`acc:${id}`);
      },
      historia: tesorosHistoria,
      ejemplares: tesorosEjemplares,
      anejo: TESOROS_ANEJO,
      grados: TESOROS_GRADOS,
      puntosDeHistoria: TESOROS_PUNTOS,
      pon: function (id) {
        return da(partida, `acc:${id}`);
      },
      quita: function (id) {
        return quita(partida, `acc:${id}`);
      },
      sumaVinculo: function (criatura, puntos) {
        const avisos = [];
        sumaVinculo(criatura, puntos, avisos);
        return avisos;
      },
      gustos: function (indice) {
        return gustosDelMitpet(indice);
      },
      /* Manda a una criatura de expedición con las reglas de siempre. Devuelve [aviso, 1 si no se pudo]. */
      saleDeExpedicion: function (indice, tierra, duracion) {
        return hazAccion(
          'expedicion',
          new URLSearchParams({
            i: indice,
            tierra: tierra,
            dur: duracion,
          }),
          [],
        );
      },
      /* Las filas de cada viaje: { paseo: [nombre, milisegundos, [MP mínimos, MP máximos], …], … }. */
      duraciones: function () {
        return VIAJES;
      },
      /* Vuelve a pintar lo que el portal pinta en esta página, con sus retratos. */
      pinta: function () {
        pintaLaPagina(PAGINA);
        pintaLosRetratos();
      },
      /* La música por instrumentos: la banda del jugador en lugar de la música de la página. */
      orquesta: {
        /* `timbres`: uno por silla, o ''. Devuelve una promesa que dice si empezó a sonar. */
        toca: function (tierra, timbres) {
          return elPaisaje.tocaLaBanda({ tierra: tierra, timbres: timbres });
        },
        calla: function () {
          elPaisaje.tocaLaBanda(null);
        },
        /* Lo que dura un tiempo de lo que está sonando, en segundos. */
        pulso: function () {
          const estado = window.MitopiaPaisaje && window.MitopiaPaisaje.orquesta.estado();
          return estado ? estado.pulso : 0.5;
        },
      },
      nube: function () {
        return window.MitopiaNube || null;
      },
      pideModulos: pideModulos,
    };
  }

  /* Lo que esta página pide, por grupos: cada grupo se descarga por su cuenta, para que si uno falla sigan los demás. */
  function quePide() {
    const mio = tesorosGuardado();
    const deLaPagina = DE_LA_PAGINA[PAGINA] || DEL_LUGAR[lugarDeHoy()] || [];
    const grupos = deLaPagina.length ? [deLaPagina] : [];
    const falta = nombre => deLaPagina.indexOf(nombre) < 0;
    if (SIN_AVISOS[PAGINA]) return grupos;
    const hayPiezaNueva = (mio.cuenta | 0) !== partida.owned.length;
    const despiertaAqui = (mio.llamadas || []).indexOf(lugarDeHoy()) >= 0;
    if (falta('resonancias') && (hayPiezaNueva || despiertaAqui)) grupos.push(['ecos', 'resonancias']);
    if (falta('suenos') && partida.pets.length && mio.suenoContado !== claveDelDia()) grupos.push(['suenos']);
    return grupos;
  }

  /* Descarga y pone en marcha los módulos pedidos, una vez cada uno. Devuelve una promesa con lo que publican. */
  let enMarcha = null;
  const publicado = {};
  const suNombre = modulo => modulo.split('/').pop();
  function pideModulos(modulos) {
    const nuevos = modulos.filter(modulo => !(suNombre(modulo) in publicado));
    const descargas = [pideHoja(), pideCatalogo(), pideGuion(`${CARPETA}base.js`)].concat(
      nuevos.map(modulo => pideGuion(`${CARPETA + modulo}.js`)),
    );
    const anterior = enMarcha
      ? enMarcha.catch(() => {
          /* lo que falló antes ya se avisó */
        })
      : null;
    enMarcha = Promise.all([anterior].concat(descargas)).then(() => {
      const tesoros = window.MITOPIA_TESOROS;
      const entrada = puerta();
      publicado.base = publicado.base || tesoros.base(entrada);
      nuevos.map(suNombre).forEach(nombre => {
        if (!(nombre in publicado)) publicado[nombre] = tesoros[nombre](entrada, publicado.base, publicado) || true;
      });
      tesoros.enMarcha = Object.keys(publicado);
      return publicado;
    });
    return enMarcha;
  }
  return {
    /* Pide lo de esta página. Devuelve una promesa que se cumple cuando todo lo pedido ya pintó (o no llegó). */
    empieza: function () {
      const deVisita = SIN_CUENTA[PAGINA] ? [DE_LA_PAGINA[PAGINA]] : [];
      const grupos = cuentaId && partida ? quePide() : deVisita;
      return Promise.all(
        grupos.map(modulos =>
          pideModulos(modulos).catch(error => {
            if (modulos === DE_LA_PAGINA[PAGINA] && !hayPagina(PAGINA)) laPaginaFallo(error);
            else console.error(error);
          }),
        ),
      );
    },
  };
}
