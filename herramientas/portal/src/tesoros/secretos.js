/* Los secretos de los interiores: lo que hace falta en todas las páginas y la puerta de la carpeta secretos/ del sitio. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { pintaLaBarra } from '../marco/barra.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa } from '../nucleo/dom.js';
import { laPaginaFallo } from '../nucleo/errores.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { da, icono } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

/* Los edificios del Centro que tienen ilustración, por su tipo de página. Los demás lugares llegan con «?en=…». */
const SECRETOS_EDIFICIOS = {
  banco: 1,
  donaciones: 1,
  pinceles: 1,
  bazar: 1,
  cocina: 1,
  noticias: 1,
  comedor: 1,
  jugadores: 1,
  farmacia: 1,
  jardin: 1,
  criaturas: 1,
  juegos: 1,
  biblioteca: 1,
  boutique: 1,
  adoptar: 1,
  pastel: 1,
  fuente: 1,
  plaza: 1,
  tiendas: 1,
  mercado: 1,
};

/* El título que se gana al completar la historia de cada tierra, y el de las nueve (clave «fin»). */
const SECRETOS_TITULOS = {
  isla: 'Alma de los Primeros Días',
  aurora: 'Amistad de la Aurora',
  caldera: 'Décima Pieza de la Gran Máquina',
  cempasuchil: 'Manos de Cempasúchil',
  coralina: 'Familia de la Abuela',
  draco: 'Confianza de Brasita',
  dulce: 'Ingrediente Secreto de Villa Dulce',
  heroes: 'Cualquiera lo Habría Hecho',
  oasis: 'Vecindad del Espejismo',
  fin: 'Cronista de Mitopía',
};

/* Los títulos que ya ganó el jugador (los suma la lista de títulos de Mundo vivo). */
export function titulosDeSecretos() {
  const mio = partida && partida.clasico && partida.clasico.secretos;
  const ganados = [];
  if (!mio) return ganados;
  for (const tierra in SECRETOS_TITULOS) {
    if (tierra === 'fin' ? mio.fin : (mio.tesoros || {})[tierra]) ganados.push(SECRETOS_TITULOS[tierra]);
  }
  return ganados;
}

export function secretos() {
  const HOJA = 'secretos/secretos.css';
  /* Las páginas que no son un interior y también traen algo de los secretos: el álbum, la repisa del Cuarto y las
     postales del Río y la Orilla, que se abren sobre el mapa del Centro. */
  const OTRAS_PAGINAS = {
    secretos: 1,
    cuarto: 1,
    isla: 1,
  };

  /* El lugar que se está viendo, si tiene historia: el que vistió lugares.js o el edificio de esta página. */
  function lugar() {
    return document.documentElement.getAttribute('data-lugar') || (SECRETOS_EDIFICIOS[PAGINA] ? PAGINA : '');
  }

  /* La hoja de estilos se pide antes de pintar nada, para que nada se vea sin vestir. */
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

  /* La puerta: lo único del portal que ven los módulos de secretos/. */
  function puerta() {
    return {
      pagina: PAGINA,
      partida: function () {
        return partida;
      },
      guarda: function () {
        return guardaLaPartida();
      },
      hoy: function () {
        return claveDelDia();
      },
      escapa: escapa,
      numero: miles,
      uno: busca,
      avisa: avisoDeLaPagina,
      /* Suma Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) {
        partida.coins += mitopuntos;
        pintaLaBarra();
      },
      /* Suma experiencia. Devuelve los avisos de subir de nivel. */
      experiencia: function (puntos) {
        const avisos = [];
        daExperiencia(puntos, avisos);
        return avisos;
      },
      diario: escribeEnElDiario,
      nombreDeComida: function (id) {
        return DATOS.com[id] ? DATOS.com[id][0] : '';
      },
      iconoDeComida: function (id, lado) {
        return icono('com', id, lado);
      },
      daComida: function (id) {
        return DATOS.com[id] ? da(partida, `com:${id}`) : false;
      },
      /* El Mitpet que se está viendo (el de «?i=…» o el activo), o null. */
      mitpet: function () {
        return partida.pets[cualMitpet()] || null;
      },
      /* Le sube una necesidad (h hambre, e energía, f felicidad, l limpieza) a ese Mitpet. */
      hazleBien: function (necesidad, puntos) {
        const criatura = partida.pets[cualMitpet()];
        if (!criatura || !criatura.needs) return false;
        criatura.needs[necesidad] = Math.max(0, Math.min(100, (+criatura.needs[necesidad] || 0) + puntos));
        return true;
      },
    };
  }
  return {
    empieza: function () {
      const clave = lugar();
      if (!cuentaId || !partida || (!clave && !OTRAS_PAGINAS[PAGINA])) return;
      Promise.all([import('./secretos/entrada.js'), pideHoja()])
        .then(listos => listos[0].empieza(puerta(), clave))
        .catch(error => {
          if (PAGINA === 'secretos') laPaginaFallo(error);
          else console.error(error);
        });
    },
  };
}
