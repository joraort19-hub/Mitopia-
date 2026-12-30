/* La portada: tu resumen, el Heraldo y lo destacado. */
import { clasico } from '../cuenta/diario.js';
import { cuantoFaltaHoy } from '../mundo/tu-dia.js';
import { cuentaId, nombreDeCuenta } from '../cuenta/sesion.js';
import { juegosDelSalonCon } from '../juegos/puente.js';
import { sinMitpets } from '../mitpet/fichas.js';
import { etapa, expresion, quejas } from '../mitpet/retrato.js';
import { diaEspecialDeHoy, FECHAS_DEL_ANO } from '../mundo/fiestas.js';
import { busca, escapa } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { cuantasTierras, DATOS, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, estacion, HOY, MES } from '../nucleo/tiempo.js';
import { mitpetActivo, partida } from '../partida/partida.js';

function noticia(clave, especie, firma, titulo, texto) {
  return `<article class="noticia"><div class="noticia-cab"><img src="img/especies/${especie}.svg" alt=""><div><h3>${escapa(titulo)}</h3><small>Publicado por <b>${escapa(firma)}</b> hoy</small></div><button class="meg" data-post="${clave}" aria-label="Me gusta"><i>♥</i><span>3</span></button></div><div class="noticia-cuerpo">${texto}</div></article>`;
}

export function pintaPortada() {
  const noticiasHoy = busca('#noticias-hoy');
  if (noticiasHoy) {
    let html = '';
    const clave = diaEspecialDeHoy();
    const fecha = new Date();
    if (clave) {
      html += noticia(
        `dia-${clave}`,
        clave,
        'Celeste',
        `¡Feliz Día del ${DATOS.esp[clave][0]}!`,
        `<div class="verde"><b>¡Hoy es el Día del ${escapa(DATOS.esp[clave][0])}!</b> Si adoptas uno hoy, recibes 10,000 Mitopuntos de regalo.</div><p><a class="btn verde-b" href="adoptar.html?especie=${clave}#adoptar-form">Adoptar un ${escapa(DATOS.esp[clave][0])}</a></p>`,
      );
    }
    if (cuentaId) {
      const falta = cuantoFaltaHoy();
      html += noticia(
        `hola-${claveDelDia()}`,
        mitpetActivo() ? mitpetActivo().species : 'plumas',
        'El Gran Árbol',
        `¡Hola de nuevo, ${nombreDeCuenta}!`,
        `<p>Tienes <b>${miles(partida.coins)}</b> Mitopuntos, ${partida.pets.length} Mitpet${partida.pets.length === 1 ? '' : 's'} y ${partida.owned.length} accesorios. ${falta ? `De las cinco cosas de <a href="diarias.html">tu día</a>, te ${falta === 1 ? 'queda' : 'quedan'} <b>${falta}</b>.` : 'Ya hiciste las cinco cosas de tu día.'}</p>${partida.pets.length ? '' : sinMitpets()}${partida.tienda && partida.tienda.caja > 0 ? `<p>💰 Tu tienda tiene <b>${miles(partida.tienda.caja)}</b> Mitopuntos en la caja. <a href="tienda.html?hoja=caja">Recógelos</a>.</p>` : ''}`,
      );
    } else {
      html +=
        '<div class="verde"><b>¡Te damos la bienvenida a Mitopía!</b> Un mundo virtual de criaturas míticas kawaii. <a class="btn verde-b chico" href="entrar.html">Crea tu cuenta gratis</a> <a class="btn azul chico" href="juegos.html">Prueba un juego</a></div>';
    }
    if (fecha.getMonth() === 11 && fecha.getDate() <= 24) {
      html += `<div class="azulito"><img src="img/especies/brinco.svg" width="56" height="56" alt=""><span>🎄 Hoy se abre la puertita <b>${fecha.getDate()}</b> del <a href="diarias.html?hoja=adviento">Calendario de adviento</a>.</span></div>`;
    }
    noticiasHoy.innerHTML = html;
  }
}

export function heraldoTuyo() {
  if (PAGINA === 'portada') {
    const deTuHeraldo = busca('#heraldo-tuyo .in');
    if (!!cuentaId && !!partida && !!deTuHeraldo) {
      const avance = clasico();
      const mitpet = mitpetActivo();
      const lista = [];
      const texto = `${`0${MES + 1}`.slice(-2)}-${`0${HOY.getDate()}`.slice(-2)}`;
      lista.push(
        `En Mitopía es <b>${
          {
            invierno: 'invierno',
            primavera: 'primavera',
            verano: 'verano',
            otono: 'otoño',
          }[estacion()]
        }</b>.`,
      );
      if (mitpet) {
        lista.push(
          `<b>${escapa(mitpet.name)}</b> es ${etapa(mitpet).toLowerCase()} y ${
            expresion(mitpet) === 'happy'
              ? 'está feliz'
              : quejas(mitpet)
                  .map(queja => queja[1])
                  .join(' y ')
          }.`,
        );
      }
      const juegos = juegosDelSalonCon(avance.records);
      if (juegos) {
        lista.push(`Llevas récord en <b>${juegos}</b> de 27 juegos.`);
      }
      if (partida.tienda) {
        lista.push(`Tu tienda tiene <b>${miles(partida.tienda.caja | 0)} MP</b> en la caja.`);
      }
      const sorpresas = cuantasTierras(avance.huevos);
      lista.push(
        `Sorpresas encontradas: <b>${sorpresas}</b> de ${Object.keys(TIERRAS).length}. <a href="album.html?hoja=pasaporte">Ver tu pasaporte</a>.`,
      );
      const fiestas = FECHAS_DEL_ANO.map(fecha => {
        const cuando = new Date(HOY.getFullYear(), +fecha[0].slice(0, 2) - 1, +fecha[0].slice(3));
        if (fecha[0] < texto) {
          cuando.setFullYear(cuando.getFullYear() + 1);
        }
        return [Math.round((cuando - new Date(HOY.getFullYear(), MES, HOY.getDate())) / 86400000), fecha[1]];
      }).sort((una, otra) => una[0] - otra[0])[0];
      lista.push(
        fiestas[0] === 0 ? `¡Hoy es <b>${fiestas[1]}</b>!` : `Faltan <b>${fiestas[0]}</b> días para ${fiestas[1]}.`,
      );
      deTuHeraldo.innerHTML = `<ul>${lista.map(uno => `<li>${uno}</li>`).join('')}</ul>`;
    }
  }
}
