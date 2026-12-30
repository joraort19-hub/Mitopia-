/* El torneo de la semana y la meta de la comunidad. */
import { estaAbierto } from './en-pausa.js';
import { aplicaLoDelServidor, conectaConLaNube, enPalabras, llamaAlServidor, subeLaPartida } from './nube.js';
import { cajaAbierta } from './trueques.js';
import { copaDelLugar, corona } from '../mundo/copas.js';
import { escudo } from '../mundo/tierras.js';
import { avisaJunto, avisaYa, avisoDeLaPagina, muestraLosAvisos } from '../nucleo/avisos.js';
import { busca, escapa } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { pintaLaPagina } from '../nucleo/registro.js';
import { fechaConDias } from '../nucleo/tiempo.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

export const NOMBRES_DE_JUEGOS = {
  ascenso: 'Torre del castillo',
  asteroides: 'Estrellas fugaces',
  calaveritas: 'Calaveritas traviesas',
  coco: 'Ritmo de tambores',
  coro: 'Coro de caracolas',
  dunas: 'Carrera de dunas',
  espiritus: 'Espíritus de colores',
  fantasmas: 'Linterna valiente',
  guardianes: 'Guardianes del castillo',
  juguetes: 'Bolas de nieve',
  lava: 'Carrera de lava',
  luciernagas: 'Luciérnagas del castillo',
  memoplaza: 'Memorama de la plaza',
  memorama: 'Memorama del oasis',
  meteoritos: 'Lluvia de meteoritos',
  nado: 'Nado entre corales',
  patinaje: 'Patinaje en la laguna',
  pelota: 'Gol de héroe',
  petalos: 'Lluvia de dulces',
  rebotecoco: 'Pelota de la aldea',
  rebotelago: 'Conchas saltarinas',
  ritmo: 'Ritmo de caramelo',
  saltos: 'Saltos de héroe',
  torre: 'Torre de gelatina',
  trineo: 'Trineo veloz',
  vagoneta: 'Vagoneta de engranes',
  vuelohada: 'Vuelo de hadas',
};

const METAS_DE_LA_COMUNIDAD = {
  partidas: ['Partidas en los juegos', 'juega cualquier juego con tu cuenta'],
  regalos: ['Regalos entre jugadores', 'manda un regalo a alguien del Mundo en línea'],
  trueques: ['Trueques cerrados', 'haz un trueque con otro jugador'],
};

/* ---------- Torneo de la semana ---------- */

/* Lo que se gana en el torneo: [lugar, a quién le toca, cuánto]. */
const PREMIOS = [
  [1, '1.er lugar', '+100,000 MP'],
  [2, '2.º lugar', '+60,000 MP'],
  [3, '3.er lugar', '+40,000 MP'],
  [4, 'Lugares 4 a 10', '+15,000 MP'],
  [11, 'Todos los que jueguen', '5,000 MP'],
];

const listaDePremios = () =>
  PREMIOS.map(([lugar, quien, cuanto]) => `<li>${copaDelLugar(lugar, 44)}${quien}: <b>${cuanto}</b></li>`).join('');

/* El lugar de cada quien en la tabla: los tres primeros, con su copa. */
const suLugar = lugar =>
  lugar <= 3 ? `<span class="con-copa">${copaDelLugar(lugar, 36)}${lugar}</span>` : String(lugar);

export function pintaTorneo() {
  const torneoDyn = busca('#torneo-dyn');
  if (!torneoDyn) {
    return;
  }
  MITOPIA_ESTADO.pon(torneoDyn, 'espera', {
    alReintentar: pintaTorneo,
  });
  conectaConLaNube().then(ctx => {
    if (!ctx) {
      MITOPIA_ESTADO.sinMundo(torneoDyn, {
        para: 'competir en el torneo',
        alReintentar: pintaTorneo,
      });
      return;
    }
    function llama(nom, args) {
      return llamaAlServidor(ctx, nom, args);
    }
    Promise.all([llama('torneo_semana'), llama('meta_comunidad')])
      .then(respuesta => {
        const torneo = respuesta[0];
        const marcas = respuesta[1];
        const tierra = torneo.tierra;
        const miLugar = torneo.yo;
        const html = `<div class="torneo239" style="--t239:var(--t-${escapa(tierra.id)},#8a5cd6)">${cajaAbierta(`${escudo(tierra.id, 30)}Torneo de la semana · ${escapa(tierra.nombre)}`, 'trofeo', 'tor-cab')}<p>Del lunes ${escapa(fechaConDias(torneo.semana))} al domingo ${escapa(fechaConDias(torneo.semana, 6))}. Juega los tres juegos de ${escapa(tierra.nombre)} con tu cuenta: en cada uno ganas hasta <b>1,000 puntos</b> según qué tan cerca estés de la mejor marca de la semana. Con talento te mides contra la mejor de todas; sin talento, contra la mejor sin talento.</p><div class="tor-juegos">${tierra.juegos.map(juego => `<a class="tor-j" href="juego.html?hoja=${escapa(juego)}"><img src="img/juegos/${escapa(juego)}.webp" srcset="img/juegos/${escapa(juego)}-2x.webp 2x" alt="" loading="lazy" width="160" height="90"><b>${escapa(NOMBRES_DE_JUEGOS[juego] || juego)}</b><span>Jugar</span></a>`).join('')}</div><p class="tor-yo">${miLugar ? `Vas en el lugar <b>${miLugar.lugar}</b> de ${torneo.jugadores} con <b>${miles(miLugar.puntos)}</b> puntos (${miLugar.juegos} de 3 juegos).` : 'Todavía no juegas esta semana. ¡Cualquier partida cuenta!'}</p><details class="tor-premios"><summary>Premios (se cobran solos el lunes)</summary><ul>${listaDePremios()}</ul><p class="mini">La siguiente semana le toca a <b>${escapa(torneo.siguiente.nombre)}</b>.</p></details></div></div>`;
        const trozo = `${cajaAbierta('Clasificación', 'estrella') + (torneo.tabla.length ? `<table class="tabla239"><thead><tr><th>#</th><th>Jugador</th><th>Nivel</th><th>Juegos</th><th>Puntos</th></tr></thead><tbody>${torneo.tabla.map(cada => `<tr${cada.yo ? ' class="yo"' : ''}><td>${suLugar(cada.lugar)}</td><td>${nombreQueSeToca(cada.nick)}${cada.lugar === 1 ? corona(28) : ''}</td><td>${cada.nivel}</td><td>${cada.juegos}/3</td><td>${miles(cada.puntos)}</td></tr>`).join('')}</tbody></table>` : '<p class="vacio">Nadie ha jugado todavía. ¡Estrena la tabla!</p>')}</div></div>`;
        const tope = marcas.meta > 0 ? Math.min(100, Math.round((marcas.avance * 100) / marcas.meta)) : 0;
        const cumple = marcas.avance >= marcas.meta;
        const meta = METAS_DE_LA_COMUNIDAD[marcas.tipo] || [marcas.tipo, ''];
        /* en pausa solo sale si ya hay un premio tuyo por cobrar */
        const porCobrar = cumple && marcas.mio > 0 && !marcas.cobrado;
        const laMeta = `${cajaAbierta('Meta de la comunidad', 'personas', 'meta239')}<p><b>${escapa(meta[0])}</b>: entre todos, <b>${miles(marcas.meta)}</b> esta semana. Para sumar, ${escapa(meta[1])}.</p><div class="barra239" role="progressbar" aria-valuemin="0" aria-valuemax="${marcas.meta}" aria-valuenow="${marcas.avance}"><i style="width:${tope}%"></i><span>${miles(marcas.avance)} / ${miles(marcas.meta)}</span></div><p>${marcas.gente} jugadores han aportado${marcas.mio > 0 ? `; tú llevas <b>${marcas.mio}</b>` : ''}. Premio para cada quien que aporte: <b>${miles(marcas.premio)} MP</b>.</p>${porCobrar ? `<p><button type="button" class="btn grande verde-b meta-cobra">¡Lo logramos! Cobrar ${miles(marcas.premio)} MP</button></p>` : cumple && marcas.cobrado ? '<p class="verde">¡Lo logramos y ya cobraste tu premio!</p>' : cumple ? '<p class="mini">¡La comunidad lo logró! Aporta una vez esta semana para recibir el premio.</p>' : ''}</div></div>`;
        const tablas = `${cajaAbierta('Tablas de la semana', 'calendario')}<p><label>Juego: <select class="sel239">${Object.keys(
          NOMBRES_DE_JUEGOS,
        )
          .sort((una, otra) => NOMBRES_DE_JUEGOS[una].localeCompare(NOMBRES_DE_JUEGOS[otra]))
          .map(
            clave =>
              `<option value="${clave}"${clave === tierra.juegos[0] ? ' selected' : ''}>${escapa(NOMBRES_DE_JUEGOS[clave])}</option>`,
          )
          .join(
            '',
          )}</select></label> <label>Tabla: <select class="cat259"><option value="">Sin talento</option><option value="1">Con talento</option></select></label></p><div class="ts239"></div><p class="mini">Se reinician cada lunes. Tu récord de siempre sigue en el <a href="records.html">Salón de la fama</a>.</p></div></div>`;
        torneoDyn.innerHTML = html + (estaAbierto('metas') || porCobrar ? laMeta : '') + trozo + tablas;
        const sel = busca('.sel239', torneoDyn);
        const cat = busca('.cat259', torneoDyn);
        const out = busca('.ts239', torneoDyn);
        function pinta() {
          out.innerHTML = '<p class="centro mini">Cargando…</p>';
          llama('tabla_semanal', {
            p_juego: sel.value,
            p_con_talento: cat.value === '1',
          }).then(
            respuesta => {
              out.innerHTML = respuesta.tabla.length
                ? `<table class="tabla239"><tbody>${respuesta.tabla.map(cada => `<tr${cada.yo ? ' class="yo"' : ''}><td>${suLugar(cada.lugar)}</td><td>${nombreQueSeToca(cada.nick)}</td><td>${miles(cada.puntos)}</td></tr>`).join('')}</tbody></table>${respuesta.yo && respuesta.yo.lugar > 20 ? `<p class="mini">Tú: lugar ${respuesta.yo.lugar} con ${miles(respuesta.yo.puntos)}</p>` : ''}`
                : `<p class="vacio">Nadie ha jugado ${escapa(NOMBRES_DE_JUEGOS[sel.value])}${cat.value ? ' con talento' : ' sin talento'} esta semana. <a href="juego.html?hoja=${escapa(sel.value)}">¡Estrena la tabla!</a></p>`;
            },
            respuesta => {
              MITOPIA_ESTADO.fallo(out, respuesta, {
                chica: true,
                alReintentar: pinta,
              });
            },
          );
        }
        sel.addEventListener('change', pinta);
        cat.addEventListener('change', pinta);
        pinta();
        const metaCobra = busca('.meta-cobra', torneoDyn);
        if (metaCobra) {
          metaCobra.addEventListener('click', () => {
            metaCobra.disabled = true;
            subeLaPartida(ctx)
              .then(() => llamaAlServidor(ctx, 'meta_reclamar'))
              .then(respuesta => {
                aplicaLoDelServidor(ctx, respuesta);
                if (respuesta.mp > 0) {
                  avisaYa('personas', '¡Meta de la comunidad!', `+${miles(respuesta.mp)} MP`);
                } else {
                  0;
                }
                pintaLaPagina('torneo');
              })
              .catch(error => {
                metaCobra.disabled = false;
                avisoDeLaPagina(enPalabras(error), true);
              });
          });
        }
        /* premios de semanas pasadas: se cobran solos */
        subeLaPartida(ctx)
          .then(() => llamaAlServidor(ctx, 'torneo_reclamar'))
          .then(respuesta => {
            if (respuesta && respuesta.mp > 0) {
              aplicaLoDelServidor(ctx, respuesta);
              respuesta.premios.forEach(premio => {
                avisaJunto(
                  premio.lugar === 1 ? corona(48) : copaDelLugar(premio.lugar, 48),
                  `Torneo de ${premio.tierra}`,
                  `Lugar ${premio.lugar} · +${miles(premio.premio)} MP`,
                );
              });
              muestraLosAvisos();
            }
          })
          .catch(() => {});
      })
      .catch(error => {
        MITOPIA_ESTADO.fallo(torneoDyn, error, {
          alReintentar: pintaTorneo,
        });
      });
  });
}
