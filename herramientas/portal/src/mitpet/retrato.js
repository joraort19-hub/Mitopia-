/* Los retratos de los Mitpets en las páginas: cuál toca, con qué gesto y los trucos que hace al tocarlo. */
import { CLAVE_DE_LOS_RETRATOS } from '../version.js';
import { preferencias } from '../cuenta/preferencias.js';
import {
  aDireccion,
  anotaElUso,
  enMemoria,
  guardaRetrato,
  leeRetrato,
  pendientes,
  svgAImagen,
} from './almacen-de-retratos.js';
import { enEspera, pideDibujo, svgADireccion, traeAlDibujante } from './dibujante.js';
import { cualMitpet } from './fichas.js';
import { enUnRato } from '../nucleo/arranque.js';
import { busca, escapa, PIXEL_VACIO, signo, todos } from '../nucleo/dom.js';
import { azarDe, huellaDe } from '../nucleo/numeros.js';
import { DATOS, PAGINA, QUIETO } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { especieDeHoy } from '../partida/retirados.js';
import { sonido } from '../sonido/efectos.js';

let pedidosHechos = 0;

/* Un Mitpet en una pose de su hoja (0 a 4). Cada una es su propio archivo, en dos tallas: «c» para los que miden 80 px o menos
   y «m» para los demás. Los saca herramientas/velocidad, paso `imagenes`; ahí se dice cuáles hay en grande. */
export function mascotaDePapel(especie, pose, ancho) {
  const suya = especieDeHoy(especie);
  const nombre = escapa((DATOS.esp[suya] || [''])[0]);
  return `<img class="mo" src="img/criaturas/cuadros/${ancho <= 80 ? 'c' : 'm'}-${suya}-${pose}.webp" width="${ancho}" height="${ancho}" alt="${nombre}" decoding="async">`;
}

export function crecimiento(mitpet) {
  if (mitpet.growth != null) {
    return mitpet.growth;
  }
  if (!mitpet.born) {
    return 999;
  }
  const dias = (Date.now() - mitpet.born) / 86400000;
  if (dias < 2) {
    return 0;
  } else if (dias < 6) {
    return 100;
  } else {
    return 999;
  }
}

export function etapa(mitpet) {
  const talla = crecimiento(mitpet);
  if (talla < 60) {
    return 'Bebé';
  } else if (talla < 200) {
    return 'Joven';
  } else {
    return 'Mayor';
  }
}

export function claveDeRetrato(mitpet, opciones) {
  const necesidades = mitpet.needs || {};
  return (
    huellaDe(
      [
        CLAVE_DE_LOS_RETRATOS,
        mitpet.species,
        mitpet.c1,
        mitpet.c2,
        mitpet.c3,
        mitpet.eye,
        mitpet.pattern,
        mitpet.eyes,
        mitpet.mouth,
        mitpet.cheeks,
        mitpet.size,
        mitpet.build,
        mitpet.paint || '',
        JSON.stringify(mitpet.acc || {}),
        opciones.expr || '',
        opciones.pose || '',
        crecimiento(mitpet),
        mitpet.uid20 || 0,
        necesidades.e < 25 ? 1 : 0,
        necesidades.l < 20 ? 2 : necesidades.l < 30 ? 1 : 0,
      ].join('|'),
    ) + (mitpet.tinte ? huellaDe(JSON.stringify(mitpet.tinte)) : '')
  );
}

/* Los Mitpets ya no llevan ropa ni objetos puestos. Toda criatura que se manda a dibujar pasa por aquí, venga de la partida, de otra jugadora o de una estatua. */
export function sinNadaPuesto(mitpet) {
  return Object.assign({}, mitpet, {
    acc: {},
  });
}

export function retrato(mitpet, opciones) {
  const valor = PAGINA === 'foto' && busca('#f-vis') && busca('#f-vis').value;
  if (!valor) {
    return retratoDeSiempre(mitpet, opciones);
  }
  return pideDibujo({
    tipo: 'criatura',
    pet: JSON.parse(
      JSON.stringify(
        Object.assign({}, mitpet, {
          growth: crecimiento(mitpet),
          uid20: numeroUnico(mitpet),
        }),
      ),
    ),
    o: {
      expr: (opciones || {}).expr,
      pose: (opciones || {}).pose,
      vista: valor,
    },
  }).then(svg => (svg ? svgADireccion(svg) : retratoDeSiempre(mitpet, opciones)));
}

export function expresion(mitpet) {
  const necesidades = mitpet.needs || {};
  const malos =
    (necesidades.h < 30 ? 1 : 0) +
    (necesidades.e < 25 ? 1 : 0) +
    (necesidades.f < 30 ? 1 : 0) +
    (necesidades.l < 25 ? 1 : 0);
  if (malos >= 3) {
    return 'sick';
  } else if (necesidades.e < 25) {
    return 'sleep';
  } else if (necesidades.h < 30) {
    return 'eat';
  } else if (necesidades.f < 30) {
    return 'sad';
  } else if (necesidades.l < 25) {
    return 'shy';
  } else {
    return 'happy';
  }
}

export function quejas(mitpet) {
  const necesidades = mitpet.needs || {};
  const lista = [];
  if (necesidades.h < 30) {
    lista.push(['comida', 'tiene hambre']);
  }
  if (necesidades.e < 25) {
    lista.push(['zzz', 'tiene sueño']);
  }
  if (necesidades.f < 30) {
    lista.push(['triste', 'está triste']);
  }
  if (necesidades.l < 25) {
    lista.push(['jabon', 'necesita un baño']);
  }
  return lista;
}

export function pintaLosRetratos() {
  todos('img[data-criatura]').forEach(elemento => {
    const criatura = elemento.dataset.criatura;
    let mitpet = null;
    if (!elemento.dataset.listo) {
      if (criatura === 'activa') {
        mitpet = mitpetActivo();
      } else if (criatura.charAt(0) === '{') {
        try {
          mitpet = JSON.parse(criatura);
        } catch (error) {}
      } else {
        mitpet = partida && partida.pets[+criatura];
      }
      if (mitpet) {
        elemento.dataset.listo = '1';
        retrato(mitpet, {
          expr: elemento.dataset.expr || expresion(mitpet),
          pose: 'stand',
          ch: (+elemento.getAttribute('width') || 99) <= 64,
        }).then(respuesta => {
          if (respuesta) {
            elemento.src = respuesta;
            elemento.dataset.listo2 = '1';
          }
        });
      }
    }
  });
}

export function imagenDe(mitpet, ancho, alterno, extra) {
  return `<img data-criatura="${escapa(typeof mitpet === 'object' ? JSON.stringify(mitpet) : mitpet)}" src="${PIXEL_VACIO}" width="${ancho}" height="${ancho}" alt="${escapa(alterno || 'Retrato de tu Mitpet')}"${extra || ''}>`;
}

export function ponLosTrucos() {
  const criaturaDyn = busca('#criatura-dyn');
  if (!!criaturaDyn && !!partida.pets.length) {
    const mitpet = cualMitpet();
    const otroMitpet = partida.pets[mitpet];
    const totalCuid = partida.clasico.totalCuid | 0;
    const lista = [
      ['saludar', 10],
      ['girar', 30],
      ['bailar', 60],
    ];
    const img = busca('img[data-pet], .retrato img, #criatura-dyn img', criaturaDyn) || busca('#criatura-dyn img');
    const aprendidos = lista.filter(uno => totalCuid >= uno[1]);
    const uno = lista.filter(uno => totalCuid < uno[1])[0];
    let html = `<div class="caja"><h2>Trucos</h2><div class="in"><p>${aprendidos.length ? `${escapa(otroMitpet.name)} ya sabe: <b>${aprendidos.map(cada => cada[0]).join(', ')}</b>. Toca su retrato para verlos.` : `${escapa(otroMitpet.name)} todavía no aprende trucos.`}${uno ? ` Con ${uno[1] - totalCuid} cuidados más aprenderá a <b>${uno[0]}</b>.` : ''}</p>`;
    if (partida.pets.length > 1) {
      const elActivo =
        partida.pets[
          (mitpet + 1 + Math.floor(azarDe(`amiga${claveDelDia()}${mitpet}`)() * (partida.pets.length - 1))) %
            partida.pets.length
        ];
      if (elActivo !== otroMitpet) {
        html += `<p class="conviven"><span>${signo('corazon')} Hoy ${escapa(otroMitpet.name)} ${['jugó a las escondidas con', 'durmió la siesta junto a', 'compartió su comida con', 'le enseñó un truco a'][Math.floor(azarDe(`conv${claveDelDia()}${mitpet}`)() * 4)]} <b>${escapa(elActivo.name)}</b>.</span></p>`;
      }
    }
    criaturaDyn.insertAdjacentHTML('beforeend', `${html}</div></div>`);
    let cuenta = 0;
    if (img && aprendidos.length) {
      img.style.cursor = 'pointer';
      img.addEventListener('click', () => {
        const gesto = aprendidos[cuenta++ % aprendidos.length][0];
        img.classList.remove('t-saludar', 't-girar', 't-bailar');
        img.offsetWidth;
        img.classList.add(`t-${gesto}`);
        sonido.fx('hola');
      });
    }
  }
}

export function numeroUnico(mitpet) {
  if (mitpet && mitpet.born) {
    return (azarDe(`unica${mitpet.name}${mitpet.born}`)() * 4294967295) >>> 0;
  } else {
    return 0;
  }
}

export function parpadea() {
  if (!QUIETO && !preferencias().ahorro && PAGINA === 'criatura' && !!partida && !!partida.pets.length) {
    const img = busca('#criatura-dyn img[data-criatura]');
    if (img) {
      const mitpet = partida.pets[cualMitpet()];
      const expr = img.dataset.expr || expresion(mitpet);
      let cuenta = 0;
      function sale() {
        if (img.dataset.listo2 === '1' || ++cuenta > 60) {
          entra();
        } else {
          setTimeout(sale, 150);
        }
      }
      function entra() {
        pideDibujo({
          tipo: 'criatura',
          pet: JSON.parse(
            JSON.stringify(
              Object.assign({}, mitpet, {
                growth: crecimiento(mitpet),
                uid20: numeroUnico(mitpet),
              }),
            ),
          ),
          o: {
            expr: expr === 'normal' ? 'normal' : expr,
            vivo: true,
          },
        }).then(svg => {
          if (!!svg && !(svg.indexOf('animateTransform') < 0)) {
            const imgParpadeo = busca('#criatura-dyn img.parpadeo');
            if (imgParpadeo) {
              imgParpadeo.remove();
            }
            img.src = svgADireccion(svg);
            img.dataset.vivo = '1';
            img.dataset.listo2 = '1';
          }
        });
      }
      sale();
    }
  }
}

export function trucosAlTocar() {
  if (PAGINA === 'criatura' && !!partida && !!partida.pets.length) {
    const img = busca('#criatura-dyn img[data-criatura]');
    const totalCuid = partida.clasico.totalCuid | 0;
    const lista = [
      ['wave', 10],
      ['jump', 30],
      ['sit', 60],
    ].filter(cada => totalCuid >= cada[1]);
    let cuenta = 0;
    const mitpet = partida.pets[cualMitpet()];
    if (!!img && !!lista.length) {
      img.addEventListener('click', () => {
        const src = img.src;
        const gesto = lista[cuenta++ % lista.length][0];
        retrato(mitpet, {
          expr: 'happy',
          pose: gesto,
        }).then(respuesta => {
          if (respuesta) {
            img.src = respuesta;
            img.dataset.truco = gesto;
            setTimeout(() => {
              if (img.dataset.truco === gesto) {
                img.src = src;
                delete img.dataset.truco;
              }
            }, 1600);
          }
        });
      });
    }
  }
}

function retratoDeSiempre(mitpet, opciones) {
  opciones = opciones || {};
  mitpet = sinNadaPuesto(
    Object.assign({}, mitpet, {
      growth: crecimiento(mitpet),
    }),
  );
  if (mitpet.born && !mitpet.uid20) {
    mitpet.uid20 = numeroUnico(mitpet);
  }
  const clave = claveDeRetrato(mitpet, opciones);
  const texto = clave + (opciones.ch ? ':s' : '');
  enMemoria[texto] ||= leeRetrato(texto).then(imagen => {
    if (imagen) {
      anotaElUso(clave);
      return aDireccion(imagen);
    }
    return enUnRato()
      .then(traeAlDibujante)
      .then(motor => pideRetrato(motor, mitpet, opciones))
      .then(svg => guardaElRetrato(svg, clave, opciones.ch));
  });
  return enMemoria[texto];
}

function pideRetrato(dibujante, mitpet, opciones) {
  return new Promise(listo => {
    const texto = `c${++pedidosHechos}`;
    pendientes[texto] = listo;
    enEspera[texto] = {
      tipo: 'criatura',
      id: texto,
      pet: JSON.parse(JSON.stringify(mitpet)),
      o: {
        expr: opciones.expr,
        pose: opciones.pose,
      },
    };
    dibujante.contentWindow.postMessage(enEspera[texto], '*');
  });
}

function guardaElRetrato(svg, clave, chico) {
  if (!svg) {
    return '';
  }
  return Promise.all([svgAImagen(svg, 640), svgAImagen(svg, 192)]).then(respuesta => {
    guardaRetrato(clave, respuesta[0] || svg);
    if (respuesta[1]) {
      guardaRetrato(`${clave}:s`, respuesta[1]);
    }
    anotaElUso(clave);
    return aDireccion((chico ? respuesta[1] : respuesta[0]) || svg);
  });
}
