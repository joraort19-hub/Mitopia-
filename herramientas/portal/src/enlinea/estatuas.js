/* Las estatuas de la Plaza: pedir la tuya y ver las de los demás. */
import { cuentaId } from '../cuenta/sesion.js';
import { elMundo, mundoActivo } from './mundo.js';
import { conectaConLaNube, laNube, llamaAlServidor, tieneSesion } from './nube.js';
import { busca, caja, escapa, signo } from '../nucleo/dom.js';
import { consulta, PAGINA } from '../nucleo/pagina.js';
import { especieDeHoy } from '../partida/retirados.js';

export function pideTuEstatua() {
  return ['Esto necesita tu cuenta del Mundo en línea.', 1];
}

/* ---------- estatuas de la Plaza para todos ---------- */
const NIVELES_DE_ESTATUA = ['bronce', 'plata', 'oro', 'diamante'];

function figuraDeEstatua(estatua, esMia) {
  const pet = estatua.criatura || {};
  const texto = /^[a-z0-9_-]{1,40}$/.test(pet.species || '') ? especieDeHoy(pet.species) : 'pelusi';
  const nom = laNube() ? laNube().texto(pet.name, 16) : String(pet.name || '').slice(0, 16);
  const tope = Math.max(0, Math.min(3, estatua.nivel_col | 0));
  return `<a class="est241${esMia ? ' yo' : ''}" href="jugadores.html?j=${encodeURIComponent(estatua.id)}" aria-label="Estatua de ${escapa(nom || 'Mitpet')}, de ${escapa(estatua.nick)}. Abrir su perfil."><figure class="estatua240 t-${NIVELES_DE_ESTATUA[tope]}"><div class="est-fig"><img src="img/especies/${texto}.webp" alt="" width="120" height="120" loading="lazy" data-i="${escapa(estatua.id)}"></div><div class="est-base"></div><figcaption><b>${escapa(estatua.nick)}</b><br><small>${escapa(MITOPIA_VOZ.conArticulos(estatua.titulo || '') || `Coleccionista de ${NIVELES_DE_ESTATUA[tope]}`)}</small><br><small class="nota">${escapa(nom || '')}</small></figcaption></figure></a>`;
}

export function estatuasDeLaPlaza() {
  if (PAGINA !== 'plaza' || !cuentaId || !tieneSesion()) {
    return;
  }
  conectaConLaNube(9000)
    .then(ctx => {
      if (!ctx) {
        return;
      }
      return llamaAlServidor(ctx, 'estatuas_plaza').then(lista => {
        const ant = busca('.plaza240');
        if (ant) {
          ant.remove();
        }
        const interior = busca('main .interior') || busca('main .titulo-pag');
        if (!interior || busca('.estatuas241')) {
          return;
        }
        interior.insertAdjacentHTML(
          'afterend',
          `${caja('Estatuas de la Plaza', 'trofeo', 'estatuas241') + (lista.length ? `<p class="mini">Cada estatua es de alguien que llegó al bronce de su <a href="coleccion.html">Gran Colección</a>. Toca una para ver su perfil.</p><div class="ests241">${lista.map(uno => figuraDeEstatua(uno, uno.id === ctx.yo.id)).join('')}</div>` : '<p class="nota">Todavía no hay estatuas. Llega al bronce de tu <a href="coleccion.html">Gran Colección</a> y la tuya será la primera.</p>')}</div></div>`,
        );
        const retrato = laNube().retrato;
        if (retrato) {
          lista.forEach(uno => {
            const imagen = busca(`.ests241 img[data-i="${uno.id}"]`);
            if (imagen && uno.criatura) {
              try {
                laNube().retrato(uno.criatura, imagen);
              } catch (error) {}
            }
          });
        }
      });
    })
    .catch(() => {});
}

/* perfil de otro jugador: su título y si tiene estatua */
export function estatuaDelPerfil() {
  if (PAGINA !== 'jugadores' || !consulta.get('j') || !tieneSesion()) {
    return;
  }
  const id = consulta.get('j');
  conectaConLaNube(9000)
    .then(ctx => {
      if (!ctx) {
        return;
      }
      return llamaAlServidor(ctx, 'mundo_perfil', {
        p_id: id,
      }).then(respuesta => {
        if (!respuesta || respuesta.titulo == null) {
          return;
        }
        let cuenta = 0;
        function mira() {
          const jugPerfil = busca('.jug-perfil');
          if (!jugPerfil) {
            if (cuenta++ < 40) {
              setTimeout(mira, 200);
            }
            return;
          }
          if (busca('.perfil241')) {
            return;
          }
          const lista = [];
          if (respuesta.titulo) {
            lista.push(`${signo('trofeo')} <b>«${escapa(MITOPIA_VOZ.conArticulos(respuesta.titulo))}»</b>`);
          }
          if (respuesta.estatua) {
            lista.push(
              `<a href="plaza.html">Tiene estatua en la Plaza</a> (${NIVELES_DE_ESTATUA[respuesta.nivel_col | 0]})`,
            );
          }
          if (respuesta.leyendas) {
            lista.push(`Leyenda en ${respuesta.leyendas} tierra${respuesta.leyendas > 1 ? 's' : ''}`);
          }
          if (respuesta.guardian) {
            lista.push('Guardián del Gran Árbol');
          }
          lista.push(`${respuesta.hallazgos | 0} de 30 secretos`);
          jugPerfil.insertAdjacentHTML('afterend', `<p class="perfil241">${lista.join(' · ')}</p>`);
        }
        mira();
      });
    })
    .catch(() => {});
}

/* colección: con cuenta, la estatua la ven todos (y se puede esconder) */
export function ponLaEstatuaPublica() {
  if (!mundoActivo()) {
    return;
  }
  const mundo = elMundo();
  const coleccionDyn = busca('#coleccion-dyn');
  if (!coleccionDyn || !mundo.col[0]) {
    return;
  }
  let cuenta = 0;
  function mira() {
    const estatua = busca('.estatua240', coleccionDyn);
    if (!estatua) {
      if (cuenta++ < 40) {
        setTimeout(mira, 250);
      }
      return;
    }
    const pMini = estatua.parentNode.querySelector('p.mini');
    if (pMini) {
      pMini.innerHTML = `Tu Mitpet activo posa en la <a href="plaza.html">Plaza</a> y <b>todos los jugadores lo pueden ver</b>, con tu nombre y tu título. ${mundo.estatua === false ? 'Ahora está guardada. <a class="btn verde-b" href="coleccion.html?accion=estatua241&v=1">Volver a mostrarla</a>' : '<a class="btn" href="coleccion.html?accion=estatua241&v=0">Guardarla (que no salga)</a>'}`;
    }
  }
  mira();
}
