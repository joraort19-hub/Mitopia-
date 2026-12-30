/* Los Anillos del Gran Árbol: lo que hace falta en todas las páginas y la puerta de la carpeta anillos/ del sitio. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { ponLaBarraAlDia } from '../marco/barra.js';
import { estampa } from '../nucleo/dibujos.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { laPaginaFallo } from '../nucleo/errores.js';
import { miles } from '../nucleo/numeros.js';
import { conLugar, DATOS, lugarDeHoy, PAGINA, paginaDeTierra, sinMovimiento, TIERRA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { da, icono } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { sonido } from '../sonido/efectos.js';
import DE_LOS_ANILLOS from '../tablas/anillos.js';

/** Lo que se cuenta en esta tierra, para «Hoy por aquí». La tarjeta aparta su lugar; quién habla llega después, de anillos/corrillo.js. */
export function tarjetaDelCorrillo(mapa) {
  if (!cuentaId || mapa === 'central') return null;
  return {
    cual: 'corrillo',
    dibujo: estampa('viajeros/rulito', 96),
    titulo: 'Lo que se cuenta aquí',
    dice: 'Hoy nadie trae un rumor nuevo. Los que ya oíste están en los Anillos.',
    botones: [{ txt: 'Comparar versiones', cls: 'gris', href: 'cuaderno.html?hoja=anillos#rumores' }],
  };
}

/** La hoja que sube por el río del Centro, hasta que se resuelve el primer capítulo del gran misterio. */
export function tarjetaDeLaHoja(mapa) {
  const { resueltos = {} } = (cuentaId && partida.clasico.anillos) || {};
  if (!cuentaId || mapa !== 'isla' || resueltos[DE_LOS_ANILLOS.primero]) return null;
  return {
    cual: 'hoja',
    dibujo: estampa('duelo/hoja', 96),
    titulo: 'Una hoja dorada en el río',
    dice: 'Sale del agua y sube, en vez de irse con la corriente. ¿Las hojas suben?',
    botones: [{ txt: 'Seguir la hoja', cls: 'azul', href: 'cuaderno.html?hoja=anillos#misterios' }],
  };
}

export function anillos() {
  const HOJA = 'anillos/anillos.css';

  /* El renglón «Ahora mismo» aparta su lugar antes de que llegue lo que dice, para que nada se mueva. */
  function apartaLaFranja(tierra) {
    const junto = busca(tierra ? '.tierra240' : '.hoy240-p') || busca(tierra ? '.mapa' : 'main .baldosas');
    if (!junto) return null;
    const elemento = document.createElement('p');
    elemento.className = 'caja hoy240-p an-franja';
    elemento.innerHTML = `${signo('hoja')} <span>Escuchando qué pasa ${tierra ? escapa(conLugar('en', tierra)) : 'en Mitopía'}…</span> <a class="mas" href="cuaderno.html?hoja=anillos">Los Anillos »</a>`;
    junto.after(elemento);
    return elemento;
  }

  /* Qué trae esta página: el nombre de cada parte y lo que necesita (lo reciben los módulos de anillos/). */
  function partes() {
    if (PAGINA === 'anillos') return [['pagina', busca('#anillos-dyn')]];
    const lista = [];
    if (PAGINA === 'portada' || TIERRA) {
      const elemento = apartaLaFranja(TIERRA);
      if (elemento) lista.push(['franja', { elemento, tierra: TIERRA }]);
    }
    if (cuentaId && partida) {
      if (TIERRA) lista.push(['corrillo', { tierra: TIERRA, tarjeta: busca('.por-aqui [data-cual="corrillo"]') }]);
      if (DE_LOS_ANILLOS.conHuella.includes(lugarDeHoy())) lista.push(['huella', lugarDeHoy()]);
      if (DE_LOS_ANILLOS.delRegreso.includes(PAGINA)) lista.push(['regreso']);
    }
    return lista;
  }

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

  /* La puerta: lo único del portal que ven los módulos de anillos/. */
  function puerta() {
    return {
      /* La partida, o null si se entró sin cuenta: casi todo se puede leer así. */
      partida: function () {
        return cuentaId ? partida : null;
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
      quieto: sinMovimiento,
      /* Suma Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) {
        partida.coins += mitopuntos;
        ponLaBarraAlDia();
      },
      /* Suma experiencia y pone al día la cabecera: subir de nivel regala Mitopuntos. Devuelve los avisos de subir de nivel. */
      experiencia: function (puntos) {
        const avisos = [];
        daExperiencia(puntos, avisos);
        ponLaBarraAlDia();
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
      paginaDeTierra: paginaDeTierra,
      /* El nombre de una tierra en una frase: enTierra('aurora') es «Aldea Aurora»; con 'en', «en Aldea Aurora». */
      enTierra: function (tierra, frase) {
        return conLugar(frase || '', tierra);
      },
      /* Una nota de la voz del árbol, si los sonidos están encendidos. */
      nota: function (frecuencia, dura) {
        if (sonido.ok()) sonido.nota(frecuencia, 0, dura, 'sine', 0.09);
      },
    };
  }
  return {
    empieza: function () {
      const lista = partes();
      if (!lista.length) return;
      Promise.all([import('./anillos/entrada.js'), pideHoja()])
        .then(listos => listos[0].empieza(puerta(), lista))
        .catch(error => {
          if (PAGINA === 'anillos') laPaginaFallo(error);
          else console.error(error);
        });
    },
  };
}
