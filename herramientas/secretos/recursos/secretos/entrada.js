// Mitopía · secretos de los interiores: lo que pide cada página.
//
// En un interior pone sobre la ilustración la invitación a explorarla; lo demás (el mirador y la historia del lugar)
// se descarga hasta que alguien la toca. En el álbum y en el Cuarto pinta lo suyo.
import { guardadoDe } from './reglas.js';
import { elMedallon, ic } from './piezas.js';

const LUGAR_DE_LA_POSTAL = /\/int-(.+)-\d+\.webp/;

/** Pone (o renueva) la invitación sobre la ilustración `figura` del lugar `clave`. */
function invita(portal, figura, clave) {
  const hallado = Boolean(guardadoDe(portal.partida()).hallados[clave]);
  let boton = figura.querySelector('.sc-invita');
  if (!boton) {
    boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'sc-invita';
    boton.addEventListener('click', async () => {
      boton.disabled = true;
      try {
        const { abreElMirador } = await import('./mirador.js');
        await abreElMirador(portal, clave, () => invita(portal, figura, clave));
      } catch (error) {
        console.error(error);
        portal.avisa('No se pudo abrir la ilustración. Revisa tu conexión y vuelve a intentarlo.', true);
      } finally {
        boton.disabled = false;
      }
    });
    figura.classList.add('sc-con-secreto');
    figura.append(boton);
  }
  boton.classList.toggle('sc-ya', hallado);
  boton.innerHTML = hallado
    ? `${elMedallon(clave, 40)}<span><b>Encontraste su secreto</b><small>Volver a mirar</small></span>`
    : `${ic('lupa')}<span><b>Aquí hay un secreto</b><small>Explorar la ilustración</small></span>`;
}

/** El Río y la Orilla no tienen página: su ilustración sale en una postal al tocarlos en el mapa del Centro. */
function esperaLaPostal(portal) {
  const busca = () => {
    const figura = document.querySelector('dialog.postal254 .escena22'), imagen = figura && figura.querySelector('img');
    const lugar = imagen && LUGAR_DE_LA_POSTAL.exec(imagen.getAttribute('src') || '');
    if (lugar) invita(portal, figura, lugar[1]);
    return Boolean(lugar);
  };
  if (busca()) return;
  const vigia = new MutationObserver(() => { if (busca()) vigia.disconnect(); });
  vigia.observe(document.body, { childList: true });
}

/** Lo llama el portal (bloque «secretos») cuando la página ya está pintada. */
export async function empieza(portal, clave) {
  if (portal.pagina === 'secretos') return (await import('./album.js')).pintaElAlbum(portal);
  if (portal.pagina === 'cuarto') return (await import('./repisa.js')).pintaLaRepisa(portal);
  if (portal.pagina === 'isla' && !clave) return esperaLaPostal(portal);
  const figura = [...document.querySelectorAll('main .escena22')].find((candidata) => candidata.offsetParent);
  if (figura) invita(portal, figura, clave);
  return undefined;
}
