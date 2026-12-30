/* Lo que se va juntando: medallas, avatares, experiencia, niveles y lo que se anota con solo mirar. */
import { clasico } from './diario.js';
import { cuentaId } from './sesion.js';
import { regala } from '../economia/libro.js';
import { RUEDAS, VUELTAS_AL_DIA, vueltasDeHoy } from '../economia/ruedas.js';
import { ajustesDelSitio } from '../economia/surtido.js';
import { juegosDelSalonCon } from '../juegos/puente.js';
import { alVolver } from '../mitpet/expediciones.js';
import { faltanCabos } from '../mundo/trenza.js';
import { intenta } from '../nucleo/intenta.js';
import { miles } from '../nucleo/numeros.js';
import { cuantasTierras, DATOS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { pedazosDeHoy } from '../paginas/diarias.js';
import { revisaElProgreso } from '../paginas/misiones.js';
import { partida } from '../partida/partida.js';
import { faltaLaConsulta } from '../pociones/en-el-mundo.js';

export function experienciaQuePide() {
  return 40 + partida.level * 30;
}

export function daExperiencia(puntos, mensajes) {
  for (partida.xp += puntos; partida.xp >= experienciaQuePide();) {
    partida.xp -= experienciaQuePide();
    partida.level++;
    const monto = partida.level * 2000;
    regala(monto);
    mensajes.push(`¡Subiste al nivel ${partida.level}! Ganaste ${miles(monto)} Mitopuntos.`);
  }
}

export function marcasDeHoy(clave) {
  const hoy = claveDelDia();
  const marcas = partida.clasico[clave];
  marcas[hoy] = marcas[hoy] || {};
  return marcas[hoy];
}

export const LOGROS = [
  [
    'primera',
    'Primer Mitpet',
    'pompon',
    function (partida) {
      return partida.pets.length >= 1;
    },
  ],
  [
    'familia',
    'Familia mítica (3 Mitpets)',
    'aullo',
    function (partida) {
      return partida.pets.length >= 3;
    },
  ],
  [
    'coleccion',
    'Coleccionista (25 accesorios)',
    'pelusi',
    function (partida) {
      return partida.owned.length >= 25;
    },
  ],
  [
    'explorador',
    'Alma exploradora (20 lugares)',
    'pip',
    function (partida) {
      return (partida.clasico.totalExplora | 0) >= 20;
    },
  ],
  [
    'jugador',
    'Hora de jugar (10 partidas)',
    'mono',
    function (partida) {
      return (partida.stats.games | 0) >= 10;
    },
  ],
  [
    'banquero',
    'Gran ahorro (100,000 MP en la bóveda)',
    'zarpon',
    function (partida) {
      return partida.banco.boveda >= 100000;
    },
  ],
  [
    'tendero',
    'Tienda propia (abrir tu tienda)',
    'jabato',
    function (partida) {
      return !!partida.tienda;
    },
  ],
  [
    'vendedor',
    'Comerciante (10 ventas)',
    'kipo',
    function (partida) {
      return partida.tienda && partida.tienda.ventas.length >= 10;
    },
  ],
  [
    'generoso',
    'Corazón generoso (donar)',
    'zumbis',
    function (partida) {
      return (partida.clasico.donados | 0) >= 1;
    },
  ],
  [
    'pintor',
    'Artista (pintar un Mitpet)',
    'brinco',
    function (partida) {
      return partida.pets.some(mitpet => mitpet.paint);
    },
  ],
  [
    'gloton',
    'Buen apetito (50 comidas)',
    'gordis',
    function (partida) {
      return (partida.stats.comidas | 0) >= 50;
    },
  ],
  [
    'afortunado',
    'Golpe de suerte (premio especial de la rueda)',
    'chispita',
    function (partida) {
      return !!partida.clasico.ruedaGrande;
    },
  ],
  [
    'navidad',
    'Espíritu navideño (5 puertas de adviento)',
    'krok',
    function (partida) {
      return Object.keys(partida.clasico.adviento).length >= 5;
    },
  ],
  [
    'fan',
    'Fan de El Heraldo (3 me gusta)',
    'rulito',
    function (partida) {
      return Object.keys(partida.clasico.megusta).length >= 3;
    },
  ],
  [
    'leyenda',
    'Leyenda (récord de 500 puntos)',
    'ignis',
    function (partida) {
      for (const clave in partida.clasico.records) {
        if (partida.clasico.records[clave].p >= 500) {
          return true;
        }
      }
      return false;
    },
  ],
  [
    'nivel5',
    'Nivel 5',
    'flamas',
    function (partida) {
      return partida.level >= 5;
    },
  ],
  [
    'fiel30',
    'Corazón fiel (30 días en Mitopía)',
    'celeste',
    function (partida) {
      return ((partida.clasico.m236 || {}).dias | 0) >= 30;
    },
  ],
  [
    'gourmet',
    'Gourmet (50 sabores)',
    'croac',
    function (partida) {
      const sab = (partida.clasico.m236 || {}).sab || {};
      return Object.keys(sab).length >= 50;
    },
  ],
  [
    'misionero',
    'Misión cumplida (50 misiones)',
    'trompo',
    function (partida) {
      return ((partida.clasico.m236 || {}).misTot | 0) >= 50;
    },
  ],
  [
    'medallista',
    'Medallista (5 medallas de oro)',
    'ruge',
    function (partida) {
      const log = (partida.clasico.m236 || {}).log || {};
      let cuenta = 0;
      for (const clave in log) {
        if (/2$/.test(clave)) {
          cuenta++;
        }
      }
      return cuenta >= 5;
    },
  ],
  [
    'secretos',
    'Buscasecretos (30 secretos de los mapas)',
    'nebulo',
    function (partida) {
      return Object.keys((partida.clasico.m237 || {}).hz || {}).length >= 30;
    },
  ],
  [
    'alma',
    'Alma gemela (vínculo máximo)',
    'nutro',
    function (partida) {
      return partida.pets.some(mitpet => (mitpet.vin | 0) >= 1000);
    },
  ],
  [
    'viajera',
    'Pies viajeros (10 expediciones)',
    'pipin',
    function (partida) {
      return ((partida.clasico.m237 || {}).expTot | 0) >= 10;
    },
  ],
];

export function logrosNuevos() {
  [alVolver, revisaElProgreso].forEach(intenta);
  return LOGROS.filter(logro => {
    if (partida.clasico.logros[logro[0]] || !logro[3](partida)) {
      return false;
    }
    partida.clasico.logros[logro[0]] = Date.now();
    return true;
  });
}

export function cuantoFaltaHoy() {
  if (!cuentaId) {
    return 0;
  }
  const avance = partida.clasico;
  let cuenta = 0;
  const hoy = claveDelDia();
  if (avance.regalo !== hoy && ajustesDelSitio().regalo) {
    cuenta++;
  }
  cuenta += Object.keys(RUEDAS).filter(clave => vueltasDeHoy(clave) < VUELTAS_AL_DIA).length;
  cuenta += Object.keys(DATOS.platos || {}).length - pedazosDeHoy();
  if (partida.banco.interesClasico !== hoy && partida.banco.boveda >= 10000) {
    cuenta++;
  }
  const fecha = new Date();
  if (fecha.getMonth() === 11 && fecha.getDate() <= 24 && !avance.adviento[fecha.getDate()]) {
    cuenta++;
  }
  if (faltaLaConsulta()) {
    cuenta++;
  }
  if (faltanCabos()) {
    cuenta++;
  }
  const misiones = avance.m236 && avance.m236.mis ? avance.m236.mis.l : [];
  return cuenta + misiones.filter(mision => !mision[3]).length;
}

export const TITULOS_POR_NIVEL = [
  [1, 'Aprendiz'],
  [3, 'Caminante'],
  [6, 'Trotamundos'],
  [10, 'Amistad del Gran Árbol'],
  [16, 'Leyenda de Mitopía'],
];

export function tituloDeNivel(nivel = partida.level) {
  let texto = 'Aprendiz';
  TITULOS_POR_NIVEL.forEach(titulo => {
    if (nivel >= titulo[0]) {
      texto = titulo[1];
    }
  });
  return texto;
}

export function medallas() {
  const avance = clasico();
  const tierras = cuantasTierras(avance.visTie);
  const sorpresas = cuantasTierras(avance.huevos);
  const juegos = juegosDelSalonCon(avance.records);
  return [
    ['Primer hogar', 'Adopta a tu primer Mitpet', partida.pets.length >= 1, 'corazon'],
    ['Familia grande', 'Cuida a 3 Mitpets', partida.pets.length >= 3, 'huella'],
    ['Primeros pasos', 'Visita 5 tierras', tierras >= 5, 'mapa'],
    ['Vuelta al mundo', 'Visita las 9 tierras', tierras >= 9, 'isla'],
    ['Buen ojo', 'Encuentra 3 sorpresas escondidas', sorpresas >= 3, 'lupa'],
    ['Vitrina completa', 'Encuentra las 9 sorpresas', sorpresas >= 9, 'estrella'],
    ['A jugar', 'Juega 5 juegos distintos', juegos >= 5, 'control'],
    ['Salón de la fama', 'Juega los 27 juegos', juegos >= 27, 'trofeo'],
    ['Comerciante', 'Abre tu tienda', !!partida.tienda, 'tienda'],
    ['Ahorro', 'Guarda 100,000 Mitopuntos en el banco', (partida.banco && partida.banco.boveda | 0) >= 100000, 'banco'],
    ['Constancia', 'Visita Mitopía 100 veces', (avance.visitas | 0) >= 100, 'calendario'],
    ['Nivel 10', 'Llega al nivel 10', partida.level >= 10, 'trofeo'],
  ];
}

/* Lo que el portal anota con solo mirar una página: la última Aventura que abriste (aventura; la usa «Hoy en
   Mitopía») y hasta qué paso de la mudanza ya se festejó (festejo). Va todo junto en clasico.mirado porque no es
   avance: la nube lo deja fuera de la huella con la que compara partidas (huella() en en-linea.js), así que mirar
   páginas en un aparato nunca le gana a lo que se jugó en otro y todavía no subía. Viaja con la partida en la
   siguiente subida, y lo que se anote aquí debe poder perderse sin que nadie pierda nada. */
export function loMirado(partida) {
  return (partida.clasico.mirado = partida.clasico.mirado || {});
}
