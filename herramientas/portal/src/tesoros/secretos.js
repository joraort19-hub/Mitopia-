/* Los secretos de los interiores: lo que hace falta en todas las páginas y la puerta de la carpeta secretos/ del sitio. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { ponLaBarraAlDia } from '../marco/barra.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa } from '../nucleo/dom.js';
import { laPaginaFallo } from '../nucleo/errores.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS, lugarDeHoy, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { da, icono } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import DE_LOS_SECRETOS from '../tablas/secretos.js';

/* Los títulos que ya ganó el jugador (los suma la lista de títulos de Mundo vivo). */
export function titulosDeSecretos() {
  const mio = partida && partida.clasico && partida.clasico.secretos;
  const ganados = [];
  if (!mio) return ganados;
  for (const tierra in DE_LOS_SECRETOS.titulos) {
    if (tierra === 'fin' ? mio.fin : (mio.tesoros || {})[tierra]) ganados.push(DE_LOS_SECRETOS.titulos[tierra]);
  }
  return ganados;
}

export function secretos() {
  const HOJA = 'secretos/secretos.css';
  /* Las páginas que no son un interior y también traen algo de los secretos: el álbum y las postales del Río y la
     Orilla, que se abren sobre el mapa del Centro. */
  const OTRAS_PAGINAS = {
    secretos: 1,
    isla: 1,
  };

  /* El lugar que se está viendo, si tiene historia. */
  function lugar() {
    const aqui = lugarDeHoy();
    return document.documentElement.hasAttribute('data-lugar') || DE_LOS_SECRETOS.edificios.includes(aqui) ? aqui : '';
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
      /* El pie donde irá la invitación se aparta desde ahora, para que nada se mueva cuando llegue. */
      if (clave) document.documentElement.classList.add('con-secreto');
      Promise.all([import('./secretos/entrada.js'), pideHoja()])
        .then(listos => listos[0].empieza(puerta(), clave))
        .catch(error => {
          if (PAGINA === 'secretos') laPaginaFallo(error);
          else console.error(error);
        });
    },
  };
}
