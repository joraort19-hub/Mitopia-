import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { marcasDeHoy } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { fiestasDeLaFecha } from '../mundo/fiestas.js';
import { enElLienzo, leeLosDatosDeLaIsla } from '../mundo/mapas.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { conLugar, consulta, DATOS, dibujoDeTierra, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { comidaAlAzar } from '../partida/objetos.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { precioDeRetirado } from '../partida/retirados.js';
import { sonido } from '../sonido/efectos.js';

export const ANIMALITOS = {
  ardilla:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20q-6-8 1-12q3 2 1 8z" fill="#c98d52" stroke="#3b2416" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="13" cy="15" rx="5" ry="6" fill="#a8703a" stroke="#3b2416" stroke-width="1.6"/><circle cx="15" cy="8" r="4.2" fill="#a8703a" stroke="#3b2416" stroke-width="1.6"/><circle cx="16.6" cy="7.4" r=".9" fill="#3b2416"/><path d="M12.6 4.8l.4-2.6 2 1.8z" fill="#a8703a" stroke="#3b2416" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  pajaro:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="11" cy="13" rx="7" ry="6" fill="#4dabf7" stroke="#3b2416" stroke-width="1.6"/><path d="M4 12l-3 3 4 0z" fill="#4dabf7" stroke="#3b2416" stroke-width="1.3" stroke-linejoin="round"/><path d="M18 12l4 1.4-4 1.6z" fill="#ffd23f" stroke="#3b2416" stroke-width="1.2" stroke-linejoin="round"/><circle cx="14" cy="11.4" r="1" fill="#3b2416"/><path d="M8 14q3 3 6 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></svg>',
  buho: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l2-5 3 3h4l3-3 2 5v6q0 7-7 7t-7-7z" fill="#a8703a" stroke="#3b2416" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="11" r="3.2" fill="#fff7d6" stroke="#3b2416" stroke-width="1.2"/><circle cx="15" cy="11" r="3.2" fill="#fff7d6" stroke="#3b2416" stroke-width="1.2"/><circle cx="9" cy="11" r="1.3" fill="#3b2416"/><circle cx="15" cy="11" r="1.3" fill="#3b2416"/><path d="M12 13l-1.4 2.4h2.8z" fill="#ffd23f" stroke="#3b2416" stroke-width="1"/></svg>',
};

export const DIBUJO_DEL_PUESTO =
  '<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M5 15v17M35 15v17" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"/><path d="M6 22h28v9H6z" fill="#e0b673" stroke="#3b2416" stroke-width="1.8" stroke-linejoin="round"/><circle cx="13" cy="20" r="3" fill="#ff7a5c" stroke="#3b2416" stroke-width="1.2"/><circle cx="20" cy="20" r="3" fill="#ffd23f" stroke="#3b2416" stroke-width="1.2"/><circle cx="27" cy="20" r="3" fill="#8fd14f" stroke="#3b2416" stroke-width="1.2"/><path d="M2 14L8 3h24l6 11q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0z" fill="#fff" stroke="#3b2416" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 3L8 14q3 4 6 0V3zM20 3v11q3 4 6 0V3zM32 3l0 0" fill="#ff6fa5" opacity=".9"/></svg>';
export const DIBUJO_DE_LA_RAMA =
  '<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M-6 8q40 6 70 34" fill="none" stroke="#7c4f24" stroke-width="7" stroke-linecap="round"/><g stroke="#3b2416" stroke-width="2.2" stroke-linejoin="round"><path d="M20 14q14-16 30-6q-8 16-30 6z" fill="#3ecf8e"/><path d="M38 26q18-10 30 4q-14 12-30-4z" fill="#58d68d"/><path d="M12 24q2 18 20 22q4-16-20-22z" fill="#2f9f72"/><path d="M56 40q16-2 22 14q-18 4-22-14z" fill="#3ecf8e"/></g></svg>';
export const RINCONES_DE_ANTES = {};

export const COSAS = (function () {
  const texto = 'stroke="#3b2416" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  function e(m, y) {
    return `<path d="${m}" fill="${y || 'none'}" ${texto}/>`;
  }
  function t(m, y, j, L) {
    return `<circle cx="${m}" cy="${y}" r="${j}" fill="${L}" ${texto}/>`;
  }
  function n(m, y, j, L, E, w) {
    return `<rect x="${m}" y="${y}" width="${j}" height="${L}" rx="${E}" fill="${w}" ${texto}/>`;
  }
  function r(m, y, j, L, E) {
    return `<ellipse cx="${m}" cy="${y}" rx="${j}" ry="${L}" fill="${E}" ${texto}/>`;
  }
  function o(m, y) {
    return `<ellipse cx="${m}" cy="${y}" rx="4" ry="2" fill="#fff" opacity=".7" transform="rotate(-30 ${m} ${y})"/>`;
  }
  const otroTexto = '#fffaf0';
  const esteTexto = '#a8703a';
  const textoDeAqui = 'M24 8l4.6 9.6 10.4 1.4-7.6 7.2 1.9 10.4L24 31.6 14.7 36.6l1.9-10.4L9 19l10.4-1.4z';
  const texto2 = 'M24 38C6 26 12 10 24 18c12-8 18 8 0 20z';
  const datos = {
    pelota: function (m, y) {
      return t(24, 25, 15, m) + e('M10 21q14 8 28 0M13 34q11-7 22 0') + e('M24 10v30', null) + o(18, 17);
    },
    cuerda: function (m, y) {
      return e('M12 34q12-34 24 0', 'none') + n(8, 30, 7, 13, 3, m) + n(33, 30, 7, 13, 3, m) + o(11, 33);
    },
    sonaja: function (m, y) {
      return (
        n(21, 26, 6, 16, 3, y) +
        t(24, 17, 11, m) +
        t(20, 15, 1.8, otroTexto) +
        t(27, 19, 1.8, otroTexto) +
        t(25, 12, 1.8, otroTexto) +
        o(19, 12)
      );
    },
    trompo: function (m, y) {
      return n(22, 7, 4, 10, 2, y) + e('M10 17h28l-14 24z', m) + e('M14 23h20', null) + o(17, 20);
    },
    libro: function (m, y) {
      return (
        e('M9 11h25a5 5 0 0 1 5 5v23H14a5 5 0 0 1-5-5z', m) +
        e('M14 34h25v5H14a2.5 2.5 0 0 1 0-5z', otroTexto) +
        n(15, 16, 16, 7, 2, otroTexto) +
        e(
          textoDeAqui.replace(/[\d.]+/g, todo => (+todo * 0.28 + 17.4).toFixed(1)),
          y,
        ) +
        o(13, 14)
      );
    },
    ocarina: function (m, y) {
      return (
        e('M8 26q0-12 16-12q10 0 12 6l5-5 3 5-6 6q0 12-14 12q-16 0-16-12z', m) +
        t(18, 24, 2, '#3b2416') +
        t(25, 22, 2, '#3b2416') +
        t(24, 30, 2, '#3b2416') +
        o(13, 20)
      );
    },
    tambor: function (m, y) {
      return (
        e('M9 16v16q15 9 30 0V16', m) +
        r(24, 16, 15, 6, otroTexto) +
        e('M9 20l8 14M17 22l7 14M24 22l8 13M32 22l7 10', null) +
        e('M30 6l8 9M18 6l-8 9', 'none')
      );
    },
    marimba: function (m, y) {
      return (
        [0, 1, 2, 3, 4]
          .map(clave =>
            n(7 + clave * 7, 14 + clave * 2, 6, 24 - clave * 4, 2, [m, y, '#ffd23f', '#3ecf8e', '#4dabf7'][clave]),
          )
          .join('') + e('M6 12h37', null)
      );
    },
    campana: function (m, y) {
      return e('M24 8q13 2 13 20l3 6H8l3-6q0-18 13-20z', m) + t(24, 38, 3.4, y) + t(24, 7, 2.6, y) + o(17, 16);
    },
    taza: function (m, y) {
      return (
        e('M10 18h24v10q0 10-12 10t-12-10z', otroTexto) +
        e('M34 21q8 0 8 6t-8 6', null) +
        r(22, 18, 12, 3.6, m) +
        e('M18 12q-3-4 0-7M26 12q-3-4 0-7', 'none')
      );
    },
    frasco: function (m, y) {
      return (
        n(17, 7, 14, 7, 2, y) +
        e('M14 16h20l3 6v14a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V22z', m) +
        n(15, 24, 18, 9, 2, otroTexto) +
        o(16, 20)
      );
    },
    hoja: function (m, y) {
      return e('M8 38q-2-26 30-30q4 30-30 30z', m) + e('M10 36q10-16 24-24M18 28l1-9M24 22l8 1', null);
    },
    marco: function (m, y) {
      return (
        n(7, 9, 34, 30, 4, m) + n(13, 15, 22, 18, 2, otroTexto) + e('M13 30l7-7 5 5 4-4 6 6', null) + t(30, 20, 2.4, y)
      );
    },
    chispas: function (m, y) {
      return (
        e(
          textoDeAqui.replace(/[\d.]+/g, todo => (+todo * 0.55 + 2).toFixed(1)),
          m,
        ) +
        e(
          textoDeAqui.replace(/[\d.]+/g, todo => (+todo * 0.36 + 26).toFixed(1)),
          y,
        ) +
        t(36, 14, 2.6, m) +
        t(12, 36, 2.2, y)
      );
    },
    estrella: function (m) {
      return (
        e(textoDeAqui, otroTexto) +
        e(
          textoDeAqui.replace(/[\d.]+/g, todo => (+todo * 0.72 + 6.7).toFixed(1)),
          m,
        )
      );
    },
    corazon: function (m) {
      return (
        e(texto2, otroTexto) +
        e(
          texto2.replace(/[\d.]+/g, todo => (+todo * 0.7 + 7.2).toFixed(1)),
          m,
        )
      );
    },
    nube: function (m) {
      return e('M12 34a8 8 0 0 1 2-15a10 10 0 0 1 19-2a8 8 0 0 1 3 17z', m) + o(18, 20);
    },
    luna: function (m) {
      return e('M30 8a16 16 0 1 0 10 26a13 13 0 0 1-10-26z', m);
    },
    sol: function (m) {
      return (
        [0, 1, 2, 3, 4, 5, 6, 7]
          .map(cada => {
            const j = cada * 0.785;
            return e(
              `M${(24 + Math.cos(j) * 13).toFixed(1)} ${(24 + Math.sin(j) * 13).toFixed(1)}L${(24 + Math.cos(j) * 19).toFixed(1)} ${(24 + Math.sin(j) * 19).toFixed(1)}`,
              null,
            );
          })
          .join('') +
        t(24, 24, 10, m) +
        o(20, 20)
      );
    },
    flor: function (m, y) {
      return (
        [0, 1, 2, 3, 4]
          .map(cada => {
            const L = cada * 1.257 - 1.57;
            return t((24 + Math.cos(L) * 10).toFixed(1), (24 + Math.sin(L) * 10).toFixed(1), 7, m);
          })
          .join('') + t(24, 24, 5.6, y)
      );
    },
    banca: function (m, y) {
      return n(8, 16, 32, 8, 3, m) + n(8, 26, 32, 6, 3, m) + e('M12 32v9M36 32v9M12 24v2M36 24v2', null) + o(13, 19);
    },
    fuente: function (m, y) {
      return (
        r(24, 36, 16, 5, '#d9dde3') +
        n(21, 18, 6, 18, 2, '#d9dde3') +
        r(24, 18, 10, 3.6, '#7fd3ff') +
        e('M24 16q-9-12-12 4M24 16q9-12 12 4', null)
      );
    },
    farol: function (m, y) {
      return n(22, 22, 4, 20, 1, '#3b2416') + e('M16 22h16l-3-12h-10z', m) + e('M13 10q11-9 22 0z', y) + o(21, 15);
    },
    columpio: function (m, y) {
      return e('M8 42L16 8h16l8 34', null) + e('M18 9v18M30 9v18', null) + n(15, 27, 18, 5, 2, m);
    },
    cana: function (m, y) {
      return e('M8 40L38 8', null) + e('M38 8q4 12-4 22', null) + t(34, 33, 3.4, m) + n(9, 34, 8, 5, 2, y);
    },
    regadera: function (m, y) {
      return (
        e('M12 18h18v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z', m) +
        e('M30 24l10-8 2 3-9 13', m) +
        e('M12 20q-8 4 0 12', null) +
        o(16, 22)
      );
    },
    red: function (m, y) {
      return (
        e('M8 42L26 22', null) +
        r(31, 16, 10, 11, otroTexto) +
        e('M24 10l14 12M22 16l14 8M28 6l8 16M34 8l-8 16', null) +
        t(31, 16, 0, m)
      );
    },
    pala: function (m, y) {
      return e('M30 8l8 8L22 32', null) + e('M14 26l8 8-7 8q-9 1-9-8z', m) + n(31, 5, 10, 5, 2, y);
    },
    maceta: function (m, y) {
      return (
        n(22, 18, 4, 14, 1, esteTexto) +
        t(24, 14, 11, '#3ecf8e') +
        t(19, 12, 3, m) +
        t(28, 10, 3, m) +
        t(26, 18, 3, m) +
        e('M14 30h20l-3 12H17z', y) +
        o(19, 10)
      );
    },
    cofre: function (m, y) {
      return (
        e('M8 24q0-14 16-14t16 14z', m) +
        n(8, 24, 32, 16, 3, esteTexto) +
        e('M16 11v29M32 11v29', null) +
        n(20, 20, 8, 10, 2, '#ffd23f') +
        t(24, 25, 1.6, '#3b2416') +
        o(13, 16)
      );
    },
    llave: function (m, y) {
      return t(15, 17, 8, m) + t(15, 17, 3, otroTexto) + e('M21 22l18 18M32 33l5-5M36 37l4-4', null);
    },
    pocion: function (m, y) {
      return (
        n(20, 6, 8, 5, 2, esteTexto) +
        e('M20 11h8v8q10 6 10 14a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8q0-8 10-14z', otroTexto) +
        e('M12 30q12-6 24 0q0 3 0 3a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z', m) +
        t(20, 34, 1.8, otroTexto) +
        t(28, 31, 1.4, otroTexto) +
        o(17, 24)
      );
    },
    tinte: function (m, y) {
      return e('M24 6q14 16 14 24a14 14 0 0 1-28 0q0-8 14-24z', m) + e('M17 30a7 7 0 0 0 7 7', null) + o(19, 24);
    },
    globo_n: function (m, y) {
      return (
        r(24, 38, 13, 4, esteTexto) +
        t(24, 22, 15, '#dff3ff') +
        e('M14 30q4-10 10-6t10-4v8q-8 8-20 2z', m) +
        t(18, 16, 1.4, otroTexto) +
        t(28, 13, 1.4, otroTexto) +
        t(24, 20, 1.2, otroTexto) +
        o(18, 14)
      );
    },
    barquito: function (m, y) {
      return e('M6 30h36l-6 10H12z', esteTexto) + e('M24 30V6l14 20z', otroTexto) + e('M24 8l-10 0 10-5z', m);
    },
    globo: function (m, y) {
      return (
        e('M10 20a14 14 0 0 1 28 0q0 8-10 14h-8q-10-6-10-14z', m) +
        e('M18 14v18M30 14v18', null) +
        n(19, 37, 10, 7, 2, esteTexto) +
        e('M20 34v3M28 34v3', null) +
        o(17, 14)
      );
    },
    patineta: function (m, y) {
      return e('M6 26q18 6 36 0l-3 6H9z', m) + t(14, 36, 4, y) + t(34, 36, 4, y);
    },
    cometa: function (m, y) {
      return e('M24 6l12 14-12 18-12-18z', m) + e('M12 20h24M24 6v32', null) + e('M24 38q-6 2-2 5t-4 3', null);
    },
  };
  const lista = [];
  function f(m, y, j, L, clave, w, k, C) {
    lista.push({
      id: m,
      n: y,
      f: j,
      p: L * 100,
      svg: `<svg viewBox="0 0 48 48" aria-hidden="true">${datos[clave](w, k)}</svg>`,
      x: C || {},
    });
  }
  f('jug-pelota', 'Pelota de colores', 'jug', 60, 'pelota', '#ff6fa5', '#fff');
  f('jug-cuerda', 'Cuerda de saltar', 'jug', 70, 'cuerda', '#4dabf7');
  f('jug-sonaja', 'Sonaja de semillas', 'jug', 55, 'sonaja', '#ffd23f', '#ff7a5c');
  f('jug-trompo', 'Trompo de madera', 'jug', 80, 'trompo', '#3ecf8e', '#a8703a');
  f('lib-raices', 'Las raíces que sostienen', 'lib', 90, 'libro', '#3ecf8e', '#ffd23f', {
    t: 'Cuentan que el Gran Árbol nació de una semilla que nadie quiso. Un Mitpet la regó cada mañana sin saber qué era. Cuando por fin dio sombra, todo el pueblo cupo debajo.',
  });
  f('lib-faro', 'El faro que no dormía', 'lib', 90, 'libro', '#ff7a5c', '#fff', {
    t: 'El faro nunca persiguió a los barcos: solo se quedó encendido. Una noche de bruma, veintiocho barquitos encontraron el camino a casa siguiendo su luz.',
  });
  f('lib-rio', 'Adónde va el riachuelo', 'lib', 90, 'libro', '#4dabf7', '#fff', {
    t: 'Un pez quiso saber adónde iba el agua y la siguió hasta la cascada. Del otro lado no había final: estaba el mar, que es donde el río aprende a ser grande.',
  });
  f('lib-estrellas', 'Nombres para las estrellas', 'lib', 120, 'libro', '#9b7bea', '#ffd23f', {
    t: 'Antes las estrellas no tenían nombre. Cada especie subió al mirador y eligió un puñado: por eso en el cielo hay una constelación para cada una.',
  });
  f('lib-mercado', 'La receta de Nutro', 'lib', 120, 'libro', '#ff9f1c', '#fff', {
    t: 'Nutro nunca apuntó su receta. Dice que el secreto es probar, compartir y volver a probar; y que el pan sale mejor cuando alguien lo espera.',
  });
  f('lib-viento', 'El viento mensajero', 'lib', 120, 'libro', '#22b8cf', '#fff', {
    t: 'El viento lleva noticias de tierra en tierra y por eso El Heraldo siempre sabe todo. A cambio solo pide que alguien, de vez en cuando, le cuente algo bonito.',
  });
  f('ins-ocarina', 'Ocarina de barro', 'ins', 110, 'ocarina', '#c98d52', '', {
    m: [523, 659, 784, 659, 880, 784],
    o: 'sine',
  });
  f('ins-tambor', 'Tambor de fiesta', 'ins', 110, 'tambor', '#ff7a5c', '', {
    m: [147, 147, 196, 147, 196, 220],
    o: 'triangle',
  });
  f('ins-marimba', 'Marimba', 'ins', 140, 'marimba', '#ff6fa5', '#ff9f1c', {
    m: [392, 494, 587, 784, 587, 494, 392],
    o: 'triangle',
  });
  f('ins-campanas', 'Campanas de viento', 'ins', 140, 'campana', '#ffd23f', '#a8703a', {
    m: [1047, 1319, 1568, 1319, 2093],
    o: 'sine',
  });
  f('rem-te', 'Té de hierbas', 'rem', 45, 'taza', '#8fd14f');
  f('rem-unguento', 'Ungüento de miel', 'rem', 60, 'frasco', '#ffd23f', '#a8703a');
  f('rem-cataplasma', 'Cataplasma de hojas', 'rem', 50, 'hoja', '#3ecf8e');
  f('mar-madera', 'Marco de madera', 'mar', 120, 'marco', '#a8703a', '#ffd23f', {
    c: '#a8703a',
  });
  f('mar-rosa', 'Marco de listón rosa', 'mar', 120, 'marco', '#ff6fa5', '#fff', {
    c: '#ff6fa5',
  });
  f('mar-noche', 'Marco de noche estrellada', 'mar', 150, 'marco', '#5c6bf2', '#ffd23f', {
    c: '#5c6bf2',
  });
  f('dec-chispas', 'Decorado de chispas', 'dec', 90, 'chispas', '#ffd23f', '#fff', {
    d: 'chispas',
  });
  f('dec-corazones', 'Decorado de corazones', 'dec', 90, 'corazon', '#ff6fa5', '', {
    d: 'corazones',
  });
  f('dec-nieve', 'Decorado de copos', 'dec', 90, 'chispas', '#fff', '#bfe6ff', {
    d: 'nieve',
  });
  f('cal-estrella', 'Calcomanía de estrella', 'cal', 25, 'estrella', '#ffd23f');
  f('cal-corazon', 'Calcomanía de corazón', 'cal', 25, 'corazon', '#ff6fa5');
  f('cal-nube', 'Calcomanía de nube', 'cal', 25, 'nube', '#fff');
  f('cal-luna', 'Calcomanía de luna', 'cal', 25, 'luna', '#ffe9a8');
  f('cal-sol', 'Calcomanía de sol', 'cal', 25, 'sol', '#ffd23f');
  f('cal-flor', 'Calcomanía de flor', 'cal', 25, 'flor', '#ff6fa5', '#ffd23f');
  f('mja-banca', 'Banca de jardín', 'mja', 150, 'banca', '#e0b673');
  f('mja-fuente', 'Fuentecita de piedra', 'mja', 220, 'fuente', '#7fd3ff');
  f('mja-farol', 'Farol de jardín', 'mja', 130, 'farol', '#ffd23f', '#6b4423');
  f('mja-columpio', 'Columpio', 'mja', 200, 'columpio', '#ff7a5c');
  f('her-cana', 'Caña fina', 'her', 260, 'cana', '#ff7a5c', '#a8703a', {
    d: 'Al pescar, el anzuelo trae 2,000 Mitopuntos más.',
  });
  f('her-regadera', 'Regadera de cobre', 'her', 240, 'regadera', '#e8914a', '', {
    d: 'Cada cosecha del jardín da una comida más.',
  });
  f('her-red', 'Red de mariposas', 'her', 220, 'red', '#fff', '', {
    d: 'En la playa encuentras una concha más.',
  });
  f('her-pala', 'Pala', 'her', 200, 'pala', '#aab1bb', '#a8703a', {
    d: 'Sirve para excavar donde marca el mapa del tesoro.',
  });
  f('esp-vainilla', 'Vainilla', 'esp', 40, 'frasco', '#f6e3b4', '#a8703a');
  f('esp-chile', 'Chile seco', 'esp', 40, 'frasco', '#ff7a5c', '#a8703a');
  f('esp-cacao', 'Cacao', 'esp', 45, 'frasco', '#8a5a3c', '#a8703a');
  f('esp-miel', 'Miel de azahar', 'esp', 45, 'frasco', '#ffb03a', '#a8703a');
  f('sem-naranjo', 'Naranjo en maceta', 'sem', 160, 'maceta', '#ff9f1c', '#ff7a5c');
  f('sem-ciruelo', 'Ciruelo en maceta', 'sem', 160, 'maceta', '#c264d9', '#4dabf7');
  f('sem-manzano', 'Manzano en maceta', 'sem', 180, 'maceta', '#ff6fa5', '#ffd23f');
  [
    ['bosque', '#3ecf8e', 'isla', 'del Centro de Mitopía'],
    ['nieve', '#4dabf7', 'aurora', 'de Aurora'],
    ['desierto', '#ff9f1c', 'oasis', 'del Oasis'],
    ['arrecife', '#22b8cf', 'coralina', 'de Coralina'],
  ].forEach(cada => {
    f(`cof-${cada[0]}`, `Cofre ${cada[3]}`, 'cof', 180, 'cofre', cada[1], '', {
      r: cada[0],
      t: cada[2],
    });
    lista[lista.length - 1].svg =
      `<svg viewBox="0 0 48 48" aria-hidden="true"><image href="img/premios/cofre-cerrado.webp" x="1" y="3" width="46" height="42.5"/><circle cx="40" cy="39" r="5.5" fill="${cada[1]}" stroke="#fff" stroke-width="2"/></svg>`;
    f(`lla-${cada[0]}`, `Llave ${cada[3]}`, 'lla', 90, 'llave', cada[1], '', {
      r: cada[0],
      t: cada[2],
    });
  });
  f('poc-doble', 'Poción de la fortuna', 'poc', 150, 'pocion', '#ffd23f', '', {
    d: 'Durante 10 minutos, los juegos pagan el doble de Mitopuntos.',
  });
  f('poc-brillo', 'Poción de brillo', 'poc', 90, 'pocion', '#ff6fa5', '', {
    d: 'Durante una hora, el retrato de tu Mitpet resplandece.',
  });
  f('poc-suerte', 'Poción de la buena pesca', 'poc', 110, 'pocion', '#3ecf8e', '', {
    d: 'Tu próxima pesca trae 6,000 Mitopuntos extra.',
  });
  [
    ['rojo', 0, '#ff5c5c'],
    ['dorado', 45, '#ffd23f'],
    ['verde', 120, '#3ecf8e'],
    ['azul', 200, '#4dabf7'],
    ['morado', 280, '#c264d9'],
  ].forEach(cada => {
    f(`tin-${cada[0]}`, `Tinte ${cada[0]}`, 'tin', 70, 'tinte', cada[2], '', {
      h: cada[1],
    });
  });
  f('tra-barquito', 'Barquito de vela', 'tra', 0, 'barquito', '#ff7a5c');
  f('tra-globo', 'Globo de colores', 'tra', 300, 'globo', '#ff6fa5');
  f('tra-patineta', 'Patineta voladora', 'tra', 260, 'patineta', '#3ecf8e', '#ffd23f');
  f('tra-cometa', 'Papalote', 'tra', 240, 'cometa', '#4dabf7');
  f('fie-farol', 'Farolito de fiesta', 'fie', 60, 'farol', '#ff6fa5', '#c264d9');
  f('fie-estrella', 'Estrella de piñata', 'fie', 60, 'estrella', '#ff9f1c');
  f('fie-flor', 'Flor de papel', 'fie', 60, 'flor', '#ff9f1c', '#ffd23f');
  f('fie-copo', 'Copo de fiesta', 'fie', 60, 'chispas', '#fff', '#bfe6ff');
  const tabla = {};
  lista.forEach(uno => {
    tabla[uno.id] = uno;
  });
  return {
    L: lista,
    I: tabla,
    D: datos,
    rec: function (tierra) {
      return {
        id: `rec-${tierra}`,
        n: `Recuerdo ${conLugar('de', tierra)}`,
        f: 'rec',
        p: 8000,
        svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="9" width="42" height="31" rx="3" fill="#fffaf0" stroke="#3b2416" stroke-width="2.4" transform="rotate(-4 24 24)"/><image href="${dibujoDeTierra(tierra)}" x="6.5" y="12" width="35" height="22" preserveAspectRatio="xMidYMid slice" transform="rotate(-4 24 24)"/></svg>`,
        x: {
          r: tierra,
        },
      };
    },
    de: function (clave) {
      return tabla[clave] || (clave.indexOf('rec-') === 0 && TIERRAS[clave.slice(4)] ? this.rec(clave.slice(4)) : null);
    },
  };
})();

const FAMILIAS_DE_COSAS = {
  jug: ['Juguetes', 'Tu Mitpet juega con ellos y se pone contento (una vez al día cada uno).'],
  lib: ['Libros', 'Se leen en la Biblioteca y se quedan en tu librero.'],
  ins: ['Instrumentos', 'Tócalos: suenan de verdad y animan a tu Mitpet.'],
  rem: ['Remedios', 'Para cuando tu Mitpet anda sin ánimo o no se siente bien.'],
  mar: ['Marcos de foto', 'Aparecen en el Modo foto.'],
  dec: ['Decorados de foto', 'Chispas, corazones o copos encima de tu foto.'],
  cal: ['Calcomanías', 'Pégalas en tu pasaporte y en tu tienda.'],
  mja: ['Muebles de jardín', 'Decoran tu Jardín.'],
  her: ['Herramientas', 'No se gastan: mejoran la pesca, el jardín y la playa.'],
  esp: ['Especias', 'Sazonan la comida: tu Mitpet queda más satisfecho y más feliz.'],
  sem: ['Frutales', 'Tardan cuatro días y dan tres frutos.'],
  cof: ['Cofres del tesoro', 'Cada cofre abre solo con la llave de su tierra.'],
  lla: ['Llaves', 'Se venden cuando ya visitaste esa tierra.'],
  poc: ['Pociones', 'Un efecto corto, una sola vez.'],
  tin: ['Tintes', 'Cambian el color de un accesorio.'],
  tra: ['Transportes', 'Elige en qué viaja tu Mitpet por el mapa.'],
  fie: ['De fiesta', 'Solo se venden los días de fiesta y llevan su año.'],
  rec: ['Recuerdos', 'Una postal por cada tierra que ya visitaste.'],
};

export function misCosas() {
  const avance = clasico();
  avance.cosas = avance.cosas || {};
  return avance.cosas;
}

export function efectoActivo(clave) {
  const efectos = (clasico() || {}).efectos || {};
  if (clave === 'suerte') {
    return !!efectos.suerte;
  } else {
    return (+efectos[clave] || 0) > Date.now();
  }
}

function pedazoDeMapa() {
  const avance = partida.clasico;
  if ((avance.mapa | 0) >= 4 || Math.random() > 0.25) {
    return '';
  } else {
    avance.mapa = (avance.mapa | 0) + 1;
    return ` Además encontraste un pedazo de mapa del tesoro (${avance.mapa} de 4).`;
  }
}

export function compraLaCosa(datos) {
  const e = COSAS.de(datos.get('k') || '');
  const avance = partida.clasico;
  if (PAGINA !== 'curiosidades' || !e) {
    return ['Ese objeto no existe.', 1];
  }
  const cosas = misCosas();
  if (e.f === 'fie' && !fiestasDeLaFecha().length) {
    return ['Los objetos de fiesta solo se venden los días de fiesta.', 1];
  } else if ((e.f === 'lla' || e.f === 'rec') && !(avance.visTie || {})[e.x.t || e.x.r]) {
    return [`Primero visita ${conLugar('', e.x.t || e.x.r || 'esa tierra')}.`, 1];
  } else if (/^(lib|her|tra|mar|dec|mja|cal|rec|fie)$/.test(e.f) && cosas[e.id]) {
    return [`Ya tienes «${e.n}».`, 1];
  } else if (partida.coins < e.p) {
    return [`Te faltan ${miles(e.p - partida.coins)} Mitopuntos.`, 1];
  } else {
    partida.coins -= e.p;
    cosas[e.id] = (cosas[e.id] | 0) + 1;
    if (e.f === 'fie') {
      avance.cosasAnio = avance.cosasAnio || {};
      avance.cosasAnio[e.id] = new Date().getFullYear();
    }
    return [`Compraste «${e.n}» por ${miles(e.p)} Mitopuntos.`];
  }
}

export function usaLaCosa(datos) {
  const e = COSAS.de(datos.get('k') || '');
  const avance = partida.clasico;
  const cosas = misCosas();
  const mitpet = mitpetActivo();
  const necesidades = mitpet && mitpet.needs;
  function i(clave, L) {
    necesidades[clave] = Math.min(100, (necesidades[clave] | 0) + L);
  }
  if (!e || !(cosas[e.id] > 0)) {
    return ['No tienes ese objeto.', 1];
  }
  if (!mitpet && /^(jug|ins|rem|esp|tin)$/.test(e.f)) {
    return ['Necesitas un Mitpet.', 1];
  }
  if (e.f === 'jug' || e.f === 'ins') {
    const marcas = marcasDeHoy('cuidados');
    if (marcas[`c:${e.id}`]) {
      return [
        e.f === 'jug' ? `${mitpet.name} ya jugó hoy con eso. Mañana otra vez.` : 'Ya tocaron hoy esa melodía juntos.',
        1,
      ];
    } else {
      marcas[`c:${e.id}`] = 1;
      i('f', e.f === 'jug' ? 20 : 10);
      escribeEnElDiario(e.f === 'jug' ? `Jugamos con ${e.n.toLowerCase()}.` : 'Tocamos música.');
      return [
        e.f === 'jug'
          ? `${mitpet.name} jugó con ${e.n.toLowerCase()} y quedó más feliz.`
          : `A ${mitpet.name} le gustó la música.`,
      ];
    }
  }
  if (e.f === 'rem') {
    cosas[e.id]--;
    ['h', 'e', 'f', 'l'].forEach(clave => {
      necesidades[clave] = Math.max(necesidades[clave] | 0, 70);
    });
    escribeEnElDiario('Tomamos un remedio y nos sentimos mejor.');
    return [`${mitpet.name} tomó ${e.n.toLowerCase()} y ya se siente mejor.`];
  }
  if (e.f === 'esp') {
    cosas[e.id]--;
    i('h', 15);
    i('f', 15);
    avance.sazones = avance.sazones || {};
    avance.sazones[e.id] = (avance.sazones[e.id] | 0) + 1;
    return [`Sazonaste la comida de ${mitpet.name} con ${e.n.toLowerCase()}: quedó con la panza llena y más feliz.`];
  }
  if (e.f === 'cal' || e.f === 'mja') {
    const texto = e.f === 'cal' ? 'pegadas' : 'jardinDeco';
    const lista = (avance[texto] = avance[texto] || []);
    const lugar = lista.indexOf(e.id);
    if (lugar >= 0) {
      lista.splice(lugar, 1);
      return [e.f === 'cal' ? 'Despegaste la calcomanía.' : 'Guardaste el mueble.'];
    } else if (lista.length >= (e.f === 'cal' ? 6 : 4)) {
      return [e.f === 'cal' ? 'Caben seis calcomanías.' : 'En el jardín caben cuatro muebles.', 1];
    } else {
      lista.push(e.id);
      return [
        e.f === 'cal'
          ? 'Pegaste la calcomanía: se ve en tu pasaporte y en tu tienda.'
          : `Colocaste «${e.n}» en tu jardín.`,
      ];
    }
  }
  if (e.f === 'sem') {
    avance.frutales = avance.frutales || [];
    if (avance.frutales.length >= 2) {
      return ['Solo caben dos frutales a la vez.', 1];
    } else {
      cosas[e.id]--;
      avance.frutales.push({
        id: e.id,
        t: Date.now(),
      });
      escribeEnElDiario('Sembramos un frutal.');
      return [`Sembraste «${e.n}». En cuatro días dará tres frutos: búscalo en tu Jardín.`, 0, 'jardin.html'];
    }
  }
  if (e.f === 'cof') {
    if (!(partida.clasico.visTie || {})[e.x.t || e.x.r]) {
      return [`Este cofre se abre cuando ya visitaste ${conLugar('', e.x.t || 'su tierra')}.`, 1];
    }
    cosas[e.id]--;
    const suma = 12000 + Math.floor(Math.random() * 10100);
    const comida = comidaAlAzar();
    const otroComida = comidaAlAzar();
    partida.coins += suma;
    partida.inv[comida] = (partida.inv[comida] | 0) + 1;
    partida.inv[otroComida] = (partida.inv[otroComida] | 0) + 1;
    escribeEnElDiario('Abrimos un cofre.');
    return [
      `¡El cofre se abrió! Dentro había ${miles(suma)} Mitopuntos, ${DATOS.com[comida][0]} y ${DATOS.com[otroComida][0]}.`,
      0,
      null,
      {
        cofre: 1,
      },
    ];
  }
  if (e.f === 'poc') {
    cosas[e.id]--;
    avance.efectos = avance.efectos || {};
    if (e.id === 'poc-doble') {
      avance.efectos.doble = Date.now() + 600000;
    } else if (e.id === 'poc-brillo') {
      avance.efectos.brillo = Date.now() + 3600000;
    } else {
      avance.efectos.suerte = 1;
    }
    return [`Bebiste «${e.n}». ${e.x.d}`];
  }
  if (e.f === 'tin') {
    const otroLugar = datos.get('s');
    const accesorios = mitpet.acc || {};
    if (accesorios[otroLugar]) {
      cosas[e.id]--;
      mitpet.tinte = mitpet.tinte || {};
      mitpet.tinte[otroLugar] = e.x.h || 360;
      return [`Teñiste de ${e.n.replace('Tinte ', '')} el accesorio de ${mitpet.name}.`, 0, 'criatura.html'];
    } else {
      return [`Elige un accesorio que ${mitpet.name} lleve puesto.`, 1];
    }
  }
  if (e.f === 'tra') {
    avance.transporte = e.id;
    return [`Ahora ${mitpet ? mitpet.name : 'tu Mitpet'} viaja en ${e.n.toLowerCase()}.`];
  } else {
    return ['Ese objeto no se usa: se colecciona.', 1];
  }
}

export function lee(datos) {
  const e = COSAS.de(datos.get('k') || '');
  const avance = partida.clasico;
  if (PAGINA !== 'biblioteca' || !e || e.f !== 'lib' || !tieneLaCosa(e.id)) {
    return ['Ese libro no está en tu librero.', 1];
  }
  avance.leidos = avance.leidos || {};
  const si = !avance.leidos[e.id];
  avance.leidos[e.id] = claveDelDia();
  if (si && mitpetActivo()) {
    mitpetActivo().needs.f = Math.min(100, (mitpetActivo().needs.f | 0) + 10);
    escribeEnElDiario(`Leímos «${e.n}».`);
  }
  return [
    `Leíste «${e.n}».`,
    0,
    null,
    {
      libro: e.id,
    },
  ];
}

export function cortaDelFrutal(datos) {
  const avance = partida.clasico;
  const frutales = avance.frutales || [];
  const numero = datos.get('n') | 0;
  const frutal = frutales[numero];
  if (!frutal) {
    return ['Ahí no hay frutal.', 1];
  }
  if (Date.now() - frutal.t < 345600000) {
    return ['Todavía no da fruto.', 1];
  }
  frutales.splice(numero, 1);
  const lista = [];
  for (let i = 0; i < 3 + (tieneLaCosa('her-regadera') ? 1 : 0); i++) {
    const comida = comidaAlAzar();
    partida.inv[comida] = (partida.inv[comida] | 0) + 1;
    lista.push(DATOS.com[comida][0]);
  }
  escribeEnElDiario('Cosechamos un frutal.');
  return [`Cosechaste: ${lista.join(', ')}.`];
}

export function excava() {
  const avance = partida.clasico;
  if (PAGINA !== 'isla' || (avance.mapa | 0) < 4) {
    return ['Necesitas los cuatro pedazos del mapa.', 1];
  } else if (tieneLaCosa('her-pala')) {
    avance.mapa = 0;
    avance.tesoros = (avance.tesoros | 0) + 1;
    partida.coins += 20000;
    escribeEnElDiario('¡Desenterramos un tesoro!');
    return ['¡Tesoro! Bajo la equis había un cofrecito con 20,000 Mitopuntos.'];
  } else {
    return ['Hoy no se puede excavar.', 1];
  }
}

export function sumaLoDeLasHerramientas(respuesta, datos, mensajes, accion) {
  const avance = partida.clasico;
  let html = '';
  if (accion === 'manantial') {
    if (tieneLaCosa('her-cana')) {
      partida.coins += 2000;
      html += ' Además pescaste 2,000 Mitopuntos más.';
    }
    if ((avance.efectos || {}).suerte) {
      avance.efectos.suerte = 0;
      partida.coins += 6000;
      html += ' ¡La poción de la buena pesca dio 6,000 Mitopuntos extra!';
    }
  }
  if (accion === 'playa' && tieneLaCosa('her-red')) {
    avance.conchas = (avance.conchas | 0) + 1;
    html += ' Encontraste una concha más.';
  }
  if (accion === 'cosechar' && tieneLaCosa('her-regadera')) {
    const comida = comidaAlAzar();
    partida.inv[comida] = (partida.inv[comida] | 0) + 1;
    html += ` La cosecha dio de más: ${DATOS.com[comida][0]}.`;
  }
  if (accion !== 'cosechar') {
    html += pedazoDeMapa();
  }
  respuesta[0] += html;
}

function tarjetaDeCosa(cosa, botones) {
  return `<div class="tarjeta cosa"><div class="marco-obj">${cosa.svg}</div><b>${escapa(cosa.n)}</b>${cosa.x.d ? `<small>${escapa(cosa.x.d)}</small>` : ''}${botones}</div>`;
}

export function pintaCuriosidades() {
  const curiosidadesDyn = busca('#curiosidades-dyn');
  if (curiosidadesDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(curiosidadesDyn, 'ver las curiosidades');
      return;
    }
    if (consulta.has('cofre')) {
      setTimeout(() => {
        curiosidadesDyn.insertAdjacentHTML(
          'afterbegin',
          '<figure class="premio22 cofre-cur"><img class="abre22" src="img/premios/cofre-abierto.webp" srcset="img/premios/cofre-abierto-2x.webp 2x" width="220" height="227" alt="El cofre del tesoro, abierto y lleno de monedas"></figure>',
        );
      }, 0);
    }
    const avance = clasico();
    const cosas = misCosas();
    const visTie = avance.visTie || {};
    const mitpet = mitpetActivo();
    const vista = FAMILIAS_DE_COSAS[consulta.get('ver')] ? consulta.get('ver') : 'rec';
    let html = '';
    const cumple = fiestasDeLaFecha().length > 0;
    const parte = COSAS.L.slice();
    Object.keys(TIERRAS).forEach(clave => {
      if (visTie[clave]) {
        parte.push(COSAS.rec(clave));
      }
    });
    html += `<nav class="cur-fam" aria-label="Familias de objetos">${Object.keys(FAMILIAS_DE_COSAS)
      .map(
        clave =>
          `<a class="btn chico${clave === vista ? ' activo' : ' gris'}" href="curiosidades.html?ver=${clave}"${clave === vista ? ' aria-current="true"' : ''}>${FAMILIAS_DE_COSAS[clave][0]}</a>`,
      )
      .join(
        '',
      )}</nav><p class="centro"><b>${FAMILIAS_DE_COSAS[vista][0]}.</b> ${FAMILIAS_DE_COSAS[vista][1]}${avance.mapa | 0 ? ` · Mapa del tesoro: ${avance.mapa} de 4 pedazos.` : ''}</p><div class="tarjetas">`;
    parte
      .filter(cada => cada.f === vista)
      .forEach(cosa => {
        const otroCosa = cosas[cosa.id] | 0;
        const otroCumple = /^(lib|her|tra|mar|dec|mja|cal|rec|fie)$/.test(cosa.f);
        let trozo = '';
        const texto = `curiosidades.html?ver=${vista}&accion=cosa_usa&k=${cosa.id}`;
        const renglones =
          cosa.f === 'fie' && !cumple
            ? '<small>Vuelve un día de fiesta</small>'
            : (cosa.f === 'lla' || cosa.f === 'rec') && !visTie[cosa.x.t || cosa.x.r]
              ? `<small>Visita primero ${escapa(conLugar('', cosa.x.t || cosa.x.r || 'esa tierra'))}</small>`
              : otroCumple && otroCosa
                ? ''
                : `<a class="btn chico" href="curiosidades.html?ver=${vista}&accion=cosa_compra&k=${cosa.id}">${cosa.p ? `Comprar · ${miles(cosa.p)} MP` : 'Tomar'}</a>`;
        if (
          otroCosa &&
          ((trozo += `<small class="exist">Tienes ${otroCumple ? 'uno' : otroCosa}${(avance.cosasAnio || {})[cosa.id] ? ` · ${avance.cosasAnio[cosa.id]}` : ''}</small>`),
          cosa.f === 'jug' && (trozo += `<a class="btn chico verde" href="${texto}">Jugar</a>`),
          cosa.f === 'ins' &&
            (trozo += `<button type="button" class="btn chico verde cur-toca" data-k="${cosa.id}" data-u="${texto}">Tocar</button>`),
          cosa.f === 'rem' &&
            (trozo += `<a class="btn chico verde" href="${texto}">Dar a ${escapa(mitpet ? mitpet.name : 'tu Mitpet')}</a>`),
          cosa.f === 'esp' && (trozo += `<a class="btn chico verde" href="${texto}">Sazonar</a>`),
          cosa.f === 'lib' && (trozo += '<a class="btn chico verde" href="biblioteca.html">Ir a leer</a>'),
          cosa.f === 'cal' &&
            (trozo += `<a class="btn chico verde" href="${texto}">${(avance.pegadas || []).indexOf(cosa.id) >= 0 ? 'Despegar' : 'Pegar'}</a>`),
          cosa.f === 'mja' &&
            (trozo += `<a class="btn chico verde" href="${texto}">${(avance.jardinDeco || []).indexOf(cosa.id) >= 0 ? 'Guardar' : 'Poner en el jardín'}</a>`),
          cosa.f === 'sem' && (trozo += `<a class="btn chico verde" href="${texto}">Sembrar</a>`),
          cosa.f === 'cof' && (trozo += `<a class="btn chico verde" href="${texto}">Abrir</a>`),
          cosa.f === 'poc' && (trozo += `<a class="btn chico verde" href="${texto}">Beber</a>`),
          cosa.f === 'tra' &&
            (trozo +=
              (avance.transporte || 'tra-barquito') === cosa.id
                ? '<small>En uso</small>'
                : `<a class="btn chico verde" href="${texto}">Usar</a>`),
          (cosa.f === 'mar' || cosa.f === 'dec') &&
            (trozo += '<a class="btn chico verde" href="foto.html">Ir al Modo foto</a>'),
          cosa.f === 'tin' && mitpet)
        ) {
          const claves = Object.keys(mitpet.acc || {}).filter(clave => mitpet.acc[clave]);
          trozo += claves.length
            ? `<form class="cur-tin" action="curiosidades.html" method="get"><input type="hidden" name="ver" value="tin"><input type="hidden" name="accion" value="cosa_usa"><input type="hidden" name="k" value="${cosa.id}"><label>Teñir <select name="s" aria-label="Accesorio que quieres teñir">${claves.map(clave => `<option value="${clave}">${escapa(DATOS.acc && DATOS.acc[mitpet.acc[clave]] ? DATOS.acc[mitpet.acc[clave]][0] : clave)}</option>`).join('')}</select></label> <button class="btn chico verde" type="submit">Teñir</button></form>`
            : '<small>Viste primero un accesorio</small>';
        }
        html += tarjetaDeCosa(cosa, trozo + renglones);
      });
    curiosidadesDyn.innerHTML = `${html}</div><p class="centro mini">Las curiosidades se pagan con los Mitopuntos de tu bolsa. Tienes ${miles(partida.coins)}.</p>`;
    todos('.cur-toca', curiosidadesDyn).forEach(elemento => {
      elemento.addEventListener('click', () => {
        const k = COSAS.de(elemento.dataset.k);
        if (sonido.ok() && sonido.ctx()) {
          k.x.m.forEach((cada, indice) => {
            sonido.nota(cada, indice * 0.19, 0.34, k.x.o, 0.11);
          });
        }
        elemento.disabled = true;
        setTimeout(
          () => {
            if (marcasDeHoy('cuidados')[`c:${k.id}`]) {
              elemento.disabled = false;
            } else {
              location.href = elemento.dataset.u;
            }
          },
          k.x.m.length * 190 + 250,
        );
      });
    });
  }
}

export function pintaBiblioteca() {
  const bibliotecaDyn = busca('#biblioteca-dyn');
  if (bibliotecaDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(bibliotecaDyn, 'visitar la Biblioteca');
      return;
    }
    const avance = clasico();
    const cosas = misCosas();
    const lista = COSAS.L.filter(cada => cada.f === 'lib');
    const libro = consulta.get('libro');
    let html = '<div class="caja"><h2>Tu librero</h2><div class="in"><div class="librero">';
    lista.forEach((uno, indice) => {
      const cumple = cosas[uno.id] > 0;
      html += cumple
        ? `<a class="libro-l l${indice % 6}${(avance.leidos || {})[uno.id] ? ' leido' : ''}" href="biblioteca.html?accion=leer&k=${uno.id}" title="${escapa(uno.n)}${(avance.leidos || {})[uno.id] ? ' · leído' : ''}"><span>${escapa(uno.n)}</span></a>`
        : '<span class="libro-l hueco" title="Un hueco para un libro que aún no tienes"></span>';
    });
    html += `</div><p class="mini">Tienes ${lista.filter(uno => cosas[uno.id] > 0).length} de ${lista.length} libros y has leído ${Object.keys(avance.leidos || {}).length}.</p></div></div>`;
    if (!lista.length) {
      html = '';
    }
    if (libro && COSAS.I[libro] && cosas[libro] > 0) {
      html += `<div class="caja" id="lectura"><h2>${escapa(COSAS.I[libro].n)}</h2><div class="in lectura-libro"><p>${escapa(COSAS.I[libro].x.t)}</p><p class="mini">Fin. Lo puedes volver a leer cuando quieras.</p></div></div>`;
    }
    const otroLista = (avance.diario || []).slice(-5).reverse();
    html += `<div class="caja"><h2>Tu diario</h2><div class="in">${otroLista.length ? otroLista.map(cada => `<p><b>${MITOPIA_VOZ.dia(cada[0])}</b> ${cada[1].map(escapa).join(' ')}</p>`).join('') : '<p class="mini">El diario se escribe solo con lo que hacen juntos cada día.</p>'}<p><a href="criatura.html">Ver el diario completo en la página de tu Mitpet</a></p></div></div>`;
    bibliotecaDyn.innerHTML = html;
  }
}

function calcomanias() {
  const pegadas = (clasico() || {}).pegadas || [];
  if (pegadas.length) {
    return `<p class="pegadas" aria-label="Tus calcomanías">${pegadas
      .map(pegada => {
        const f = COSAS.de(pegada);
        if (f) {
          return `<i title="${escapa(f.n)}">${f.svg}</i>`;
        } else {
          return '';
        }
      })
      .join('')}</p>`;
  } else {
    return '';
  }
}

export function ponRecuerdosEnElPasaporte() {
  const pasaporteDyn = busca('#pasaporte-dyn');
  if (!!pasaporteDyn && !!cuentaId && !busca('.repisa', pasaporteDyn)) {
    const cosas = misCosas();
    const claves = Object.keys(TIERRAS).filter(clave => cosas[`rec-${clave}`]);
    const pasCab = busca('.pas-cab', pasaporteDyn);
    if (pasCab) {
      pasCab.insertAdjacentHTML('afterend', calcomanias());
    }
    pasaporteDyn.insertAdjacentHTML(
      'beforeend',
      `<div class="caja"><h2>Repisa de viajes</h2><div class="in"><p class="repisa">${
        claves.length
          ? claves
              .map(clave => {
                const y = COSAS.rec(clave);
                return `<i title="${escapa(y.n)}">${y.svg}</i>`;
              })
              .join('')
          : '<span class="mini">Aquí van las postales de las tierras que visitas. Se consiguen con el Capitán Ancla, en el <a href="curiosidades.html?en=coralina-baul-de-las-mareas&ver=rec">Baúl de las mareas</a>.</span>'
      }</p><p class="mini">${claves.length} de ${Object.keys(TIERRAS).length} recuerdos.</p></div></div>`,
    );
  }
}

export function pegaLasCalcomanias() {
  const escaparate = busca('.escaparate');
  if (escaparate && !busca('.pegadas') && (!consulta.get('u') || consulta.get('u') === cuentaId)) {
    escaparate.insertAdjacentHTML('afterend', calcomanias());
  }
}

export function ponLosFrutales() {
  const jardinDyn = busca('#jardin-dyn');
  if (!!jardinDyn && !!cuentaId && !busca('.frutales', jardinDyn)) {
    const avance = clasico();
    const lista = (avance.jardinDeco || []).map(COSAS.de, COSAS).filter(Boolean);
    const frutales = avance.frutales || [];
    let html = '';
    if (lista.length) {
      html += `<p class="jardin-deco" aria-label="Muebles de tu jardín">${lista.map(uno => `<i title="${escapa(uno.n)}">${uno.svg}</i>`).join('')}</p>`;
    }
    if (frutales.length) {
      html += `<div class="caja frutales"><h2>Frutales</h2><div class="in">${
        frutales.length
          ? `<div class="tarjetas">${frutales
              .map((frutal, indice) => {
                const cosa = COSAS.de(frutal.id);
                const tope = Math.max(0, Math.ceil((345600000 - (Date.now() - frutal.t)) / 86400000));
                if (cosa) {
                  return tarjetaDeCosa(
                    cosa,
                    tope
                      ? `<small>Dará fruto en ${tope}${tope === 1 ? ' día' : ' días'}</small>`
                      : `<a class="btn chico verde" href="jardin.html?accion=frutal&n=${indice}">Cosechar</a>`,
                  );
                } else {
                  return '';
                }
              })
              .join('')}</div>`
          : ''
      }</div></div>`;
    }
    jardinDyn.insertAdjacentHTML('beforeend', html);
  }
}

export function ponLaMarcaDelTesoro() {
  const avance = clasico() || {};
  const lienzo = busca('.isla-m .lienzo');
  const f = leeLosDatosDeLaIsla();
  if (cuentaId && lienzo && f && (avance.mapa | 0) >= 4 && !busca('.equis', lienzo)) {
    const azar = azarDe(`tesoro${avance.tesoros | 0}`);
    const m = [
      [236, 372],
      [610, 520],
      [330, 596],
      [690, 392],
    ][Math.floor(azar() * 4)];
    lienzo.insertAdjacentHTML(
      'beforeend',
      `<a class="equis" href="isla.html?accion=excavar" style="${enElLienzo(m[0], m[1])}" aria-label="La equis del mapa del tesoro: excavar aquí" title="Aquí marca el mapa"></a>`,
    );
  }
}

const COSAS_DE_ANTES = COSAS.L.slice();

export function quitaLasRetiradas() {
  COSAS_DE_ANTES.forEach(cosa => {
    precioDeRetirado[cosa.id] = cosa.p | 0;
  });
  COSAS.L.length = 0;
  LAS_QUE_SE_QUEDAN.forEach(cada => {
    COSAS.L.push(cada);
  });
  for (const i244 in COSAS.I) {
    if (!SE_QUEDAN.test(i244)) {
      delete COSAS.I[i244];
    }
  }
  for (const k244 in FAMILIAS_DE_COSAS) {
    if (k244 !== 'rec' && k244 !== 'cof') {
      delete FAMILIAS_DE_COSAS[k244];
    }
  }
  FAMILIAS_DE_COSAS.cof = ['Cofres del tesoro', 'Cada cofre se abre cuando ya visitaste su tierra.'];
  FAMILIAS_DE_COSAS.rec = ['Recuerdos', 'Una postal por cada tierra que ya visitaste.'];
}

/* se quedan los cofres (dibujo de JROV) y los recuerdos; las llaves de dibujo simple se van: el cofre abre al visitar su tierra */
export const SE_QUEDAN = /^(cof|rec)-/;

const LAS_QUE_SE_QUEDAN = COSAS.L.filter(cada => SE_QUEDAN.test(cada.id));

function tieneLaCosa(clave) {
  if (clave.indexOf('her-') === 0) {
    return !!cuentaId;
  } else {
    return cuentaId && clasico() && ((clasico().cosas || {})[clave] | 0) > 0;
  }
}
