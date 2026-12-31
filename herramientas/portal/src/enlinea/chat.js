/* El chat de los clubes, con reportes y silencios. Lo que se puede decir lo decide el servidor. */
import { enPalabras, laNube, llamaAlServidor } from './nube.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { horaEnFrase } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { conCalcomanias, ponLasCalcomanias } from '../viajeros/calcomanias.js';
import { nombreQueSeToca } from '../viajeros/tarjeta.js';

/* ---------- chat del club ---------- */
const MOTIVOS_DE_REPORTE = [
  ['groserias', 'Groserías'],
  ['datos_personales', 'Pide o comparte datos personales'],
  ['acoso', 'Me molesta o molesta a alguien'],
  ['spam', 'Spam'],
  ['otro', 'Otra cosa'],
];

export function chatDelClub(box, ctx) {
  let ultimo = 0;
  let vivo = true;
  let espera = null;
  const ids = {};
  box.innerHTML = `<h3>${signo('nube')} Chat del club</h3><div class="chat-reglas"><b>Antes de escribir:</b> sé amable. No compartas tu nombre completo, teléfono, dirección, escuela, redes ni contraseñas, y no quedes de verte en persona. Si algo te incomoda, repórtalo y cuéntale a un adulto. <a href="ayuda.html?hoja=reglamento">Leer el Reglamento</a></div><ol class="chat-lista" aria-live="polite" aria-label="Mensajes del club"><li class="chat-vacio">Cargando mensajes…</li></ol><form class="chat-form"><label class="vh" for="chat241-t">Tu mensaje</label><input id="chat241-t" name="t" maxlength="200" autocomplete="off" placeholder="Escribe algo amable…"><span class="chat-cuenta" aria-hidden="true">0/200</span><button class="btn verde-b">Enviar</button></form><p class="chat-msg" role="status"></p>`;
  const chatLista = busca('.chat-lista', box);
  const chatForm = busca('.chat-form', box);
  const elemento = chatForm.elements.t;
  const chatCuenta = busca('.chat-cuenta', box);
  ponLasCalcomanias(chatForm, elemento);
  function msg(texto, mal) {
    const chatMsg = busca('.chat-msg', box);
    chatMsg.textContent = texto || '';
    chatMsg.className = `chat-msg${mal ? ' mal' : ''}`;
  }
  laNube().respeta(
    'silencio',
    chatForm,
    [chatForm],
    'Por ahora nadie puede escribir, pero puedes leer y seguir jugando.',
  );
  laNube().respeta('clubes', chatForm, [chatForm], 'El tuyo sigue aquí, y puedes leer lo que platicaron.');
  function pinta(lista) {
    let chatVacio = busca('.chat-vacio', chatLista);
    lista.forEach(uno => {
      if (ids[uno.id]) {
        return;
      }
      ids[uno.id] = 1;
      ultimo = Math.max(ultimo, uno.id);
      if (chatVacio) {
        chatVacio.remove();
        chatVacio = null;
      }
      const elemento = document.createElement('li');
      elemento.className = `chat-m${uno.mio ? ' mio' : ''}${uno.oculto ? ' oculto' : ''}`;
      elemento.dataset.id = uno.id;
      elemento.innerHTML = `${nombreQueSeToca(uno.nick)} <time>${escapa(horaEnFrase(uno.creado))}</time>${uno.oculto ? ' <small class="nota">(en revisión: lo reportaron y solo tú lo ves)</small>' : ''}<p>${conCalcomanias(laNube().amable(uno.texto, 200))}</p><span class="chat-acc">${uno.mio ? '<button type="button" class="chat-borra" aria-label="Borrar mi mensaje">Borrar</button>' : `<button type="button" class="chat-rep" aria-label="Reportar el mensaje de ${escapa(uno.nick)}">Reportar</button>`}</span>`;
      chatLista.appendChild(elemento);
    });
    if (!busca('.chat-m', chatLista)) {
      chatLista.innerHTML = '<li class="chat-vacio">Todavía no hay mensajes. ¡Saluda a tu barrio!</li>';
    }
    chatLista.scrollTop = chatLista.scrollHeight;
  }
  function trae() {
    if (!vivo) {
      return;
    }
    if (!box.isConnected) {
      vivo = false;
      return;
    }
    if (document.visibilityState === 'hidden') {
      espera = setTimeout(trae, 8000);
      return;
    }
    llamaAlServidor(ctx, 'club_chat', {
      p_desde: ultimo,
    })
      .then(respuesta => {
        if (!respuesta.ok) {
          vivo = false;
          box.innerHTML = `<h3>${signo('nube')} Chat del club</h3><p class="nota">${respuesta.motivo === 'familiar' ? 'El chat de los clubes está apagado por la cuenta familiar. Un adulto lo puede prender en <a href="ajustes.html?hoja=familia">Cuenta familiar</a>.' : 'Únete a un club para platicar con tu barrio.'}</p>`;
          return;
        }
        if (respuesta.pausa) {
          msg(`Tu cuenta está en pausa hasta el ${respuesta.pausa}: puedes leer, pero no escribir.`, 1);
        }
        pinta(respuesta.mensajes || []);
        espera = setTimeout(trae, 6000);
      })
      .catch(error => {
        const chatVacio = busca('.chat-vacio', chatLista);
        if (chatVacio && !ultimo) {
          MITOPIA_ESTADO.fallo(chatVacio, error, {
            chica: true,
            alReintentar: function () {
              clearTimeout(espera);
              trae();
            },
          });
        }
        espera = setTimeout(trae, 15000);
      });
  }
  elemento.addEventListener('input', () => {
    chatCuenta.textContent = `${elemento.value.length}/200`;
  });
  chatForm.addEventListener('submit', evento => {
    evento.preventDefault();
    const texto = elemento.value.trim();
    if (!texto) {
      msg('Escribe algo antes de enviar.', 1);
      return;
    }
    const button = busca('.verde-b', chatForm);
    button.disabled = true;
    msg('Enviando…');
    llamaAlServidor(ctx, 'club_chat_enviar', {
      p_texto: texto,
    })
      .then(() => {
        elemento.value = '';
        chatCuenta.textContent = '0/200';
        msg('');
        clearTimeout(espera);
        trae();
      })
      .catch(error => {
        msg(enPalabras(error), 1);
      })
      .then(() => {
        button.disabled = false;
        elemento.focus();
      });
  });
  chatLista.addEventListener('click', evento => {
    const cercano = evento.target.closest('button');
    if (!cercano) {
      return;
    }
    const renglon = cercano.closest('li');
    const id = +renglon.dataset.id;
    if (cercano.classList.contains('chat-borra')) {
      ventana({
        titulo: '¿Borrar tu mensaje?',
        texto: 'Se borra para todo el club.',
        botones: [
          {
            txt: 'Sí, borrar',
            cls: 'rosa',
            fn: function () {
              llamaAlServidor(ctx, 'club_chat_borrar', {
                p_id: id,
              })
                .then(() => {
                  renglon.remove();
                  msg('Borraste tu mensaje.');
                })
                .catch(error => {
                  msg(enPalabras(error), 1);
                });
            },
          },
          {
            txt: 'No',
            cls: 'gris',
          },
        ],
      });
    } else {
      ventana({
        titulo: '¿Por qué lo reportas?',
        texto:
          'El reporte llega a quien cuida Mitopía. Si dos personas reportan el mismo mensaje, se oculta solo mientras lo revisan.',
        botones: MOTIVOS_DE_REPORTE.map(motivo => ({
          txt: motivo[1],
          cls: 'chico',
          fn: function () {
            llamaAlServidor(ctx, 'club_chat_reportar', {
              p_id: id,
              p_motivo: motivo[0],
            })
              .then(respuesta => {
                if (respuesta.oculto) {
                  renglon.remove();
                }
                msg(
                  respuesta.repetido
                    ? 'Ya habías reportado ese mensaje.'
                    : 'Gracias por avisar. Lo vamos a revisar y aquí mismo te contestaremos.',
                );
              })
              .catch(error => {
                msg(enPalabras(error), 1);
              });
          },
        })).concat([
          {
            txt: 'Cancelar',
            cls: 'gris',
          },
        ]),
      });
    }
  });
  trae();
}
