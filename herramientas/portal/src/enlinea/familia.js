/* La cuenta familiar: el PIN del adulto y el reloj de cuánto se juega al día. */
import { cuentaId } from '../cuenta/sesion.js';
import { conectaConLaNube, enPalabras, llamaAlServidor, tieneSesion } from './nube.js';
import { alineaLasVueltas, giraEnElServidor } from './ruedas.js';
import { cajaAbierta } from './trueques.js';
import { avisaYa } from '../nucleo/avisos.js';
import { busca } from '../nucleo/dom.js';
import { consulta, cuerpo, PAGINA } from '../nucleo/pagina.js';
import { pintaLaPagina } from '../nucleo/registro.js';
import { claveDelDia } from '../nucleo/tiempo.js';

/* ---------- cuenta familiar (lo decide el servidor; aquí solo se guarda una copia para el reloj) ---------- */
function llaveDeFamilia() {
  return `mitopia_familiar:${cuentaId}`;
}

function leeLaFamilia() {
  try {
    return JSON.parse(localStorage.getItem(llaveDeFamilia())) || null;
  } catch (error) {
    return null;
  }
}

function anotaLaFamilia(familia) {
  try {
    localStorage.setItem(llaveDeFamilia(), JSON.stringify(familia));
  } catch (error) {}
}

export function refrescaLaFamilia(ctx, forzar) {
  const familia = leeLaFamilia();
  if (!forzar && familia && Date.now() - (familia.t || 0) < 300000) {
    return Promise.resolve(familia);
  }
  return llamaAlServidor(ctx, 'familiar_estado').then(
    familia => {
      familia.t = Date.now();
      anotaLaFamilia(familia);
      return familia;
    },
    () =>
      familia || {
        activo: false,
      },
  );
}

/* reloj de juego del día: solo si un adulto puso un límite */
function llaveDelReloj() {
  return `mitopia_reloj:${cuentaId}`;
}

export function relojDeHoy() {
  let datos;
  try {
    datos = JSON.parse(localStorage.getItem(llaveDelReloj()));
  } catch (error) {}
  if (datos && datos.d === claveDelDia()) {
    return datos;
  } else {
    return {
      d: claveDelDia(),
      s: 0,
      extra: 0,
    };
  }
}

function anotaElReloj(reloj) {
  try {
    localStorage.setItem(llaveDelReloj(), JSON.stringify(reloj));
  } catch (error) {}
}

function horaDeDescansar(familia) {
  if (busca('.descanso239')) {
    return;
  }
  const recuadro = document.createElement('div');
  recuadro.className = 'descanso239';
  recuadro.setAttribute('role', 'dialog');
  recuadro.setAttribute('aria-modal', 'true');
  recuadro.setAttribute('aria-label', 'Hora de descansar');
  recuadro.innerHTML = `<div class="dc-caja"><div class="dc-luna" aria-hidden="true">🌙</div><h2>¡Hora de descansar!</h2><p>Hoy ya jugaste ${familia.minutos} minutos, el tiempo que acordaron en tu casa. Tus Mitpets se quedan felices y te esperan mañana.</p><form class="dc-pin"><label>Un adulto puede dar 30 minutos más con el PIN:<input type="password" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN"></label><button class="btn" type="submit">Dar 30 minutos</button><p class="dc-msg" role="status"></p></form></div>`;
  cuerpo.appendChild(recuadro);
  const dcPin = busca('.dc-pin', recuadro);
  const inp = busca('input', recuadro);
  const msg = busca('.dc-msg', recuadro);
  dcPin.addEventListener('submit', evento => {
    evento.preventDefault();
    msg.textContent = 'Revisando…';
    conectaConLaNube()
      .then(ctx => {
        if (!ctx) {
          throw new Error('Sin conexión.');
        }
        return llamaAlServidor(ctx, 'familiar_pin', {
          p_pin: inp.value,
        });
      })
      .then(respuesta => {
        if (!respuesta.ok) {
          msg.textContent = 'Ese PIN no es.';
          inp.value = '';
          return;
        }
        const reloj = relojDeHoy();
        reloj.extra += 30;
        anotaElReloj(reloj);
        recuadro.remove();
      })
      .catch(error => {
        msg.textContent = enPalabras(error);
      });
  });
}

let relojAndando = false;

function vigilaElReloj() {
  const familia = leeLaFamilia();
  if (relojAndando || !cuentaId || !familia || !familia.activo || !(familia.minutos > 0) || PAGINA === 'familia') {
    return;
  }
  function tope() {
    const reloj = relojDeHoy();
    return reloj.s >= (familia.minutos + reloj.extra) * 60;
  }
  relojAndando = true;
  if (tope()) {
    horaDeDescansar(familia);
    return;
  }
  let ult = Date.now();
  setInterval(() => {
    const ahora = Date.now();
    const segundos = Math.min(60, (ahora - ult) / 1000);
    ult = ahora;
    if (document.hidden) {
      return;
    }
    const reloj = relojDeHoy();
    reloj.s += segundos;
    anotaElReloj(reloj);
    if (tope()) {
      horaDeDescansar(familia);
    }
  }, 15000);
}

/* ---------- Cuenta familiar ---------- */
export function pintaFamilia() {
  const familiaDyn = busca('#familia-dyn');
  if (!familiaDyn) {
    return;
  }
  MITOPIA_ESTADO.pon(familiaDyn, 'espera', {
    alReintentar: pintaFamilia,
  });
  conectaConLaNube().then(ctx => {
    if (!ctx) {
      MITOPIA_ESTADO.sinMundo(familiaDyn, {
        para: 'ver tu cuenta familiar',
        alReintentar: pintaFamilia,
      });
      return;
    }
    llamaAlServidor(ctx, 'familiar_estado')
      .then(familia => {
        familia.t = Date.now();
        anotaLaFamilia(familia);
        function chk(clave, titulo, texto) {
          return `<label class="fam-op"><input type="checkbox" name="${clave}"${familia.activo ? (familia[clave] ? ' checked' : '') : texto ? ' checked' : ''}> ${titulo}</label>`;
        }
        const mins = [0, 30, 45, 60, 90, 120, 180];
        const html = `<label class="fam-op">Tiempo de juego al día: <select name="minutos">${mins.map(cada => `<option value="${cada}"${(familia.minutos | 0) === cada ? ' selected' : ''}>${cada ? `${cada} minutos` : 'Sin límite'}</option>`).join('')}</select></label>`;
        const ops =
          chk('sin_trueques', 'Apagar los trueques (nadie le propone trueques)', true) +
          chk('sin_retos', 'Apagar los retos entre jugadores') +
          chk('sin_muro', 'Cerrar el muro (nadie le escribe y no escribe en otros muros)') +
          chk('sin_plaza', 'Apagar la Plaza en vivo y los clubes') +
          chk('sin_chat', 'Apagar el chat de los clubes (viene apagado: un adulto decide si lo prende)', true) +
          html;
        familiaDyn.innerHTML = `${cajaAbierta('Para las familias', 'casa', 'fam239')}<p>Mitopía no tiene anuncios ni compras. Con la cuenta familiar, un adulto pone un <b>PIN</b> y decide qué se puede hacer en línea con esta cuenta. Las reglas las cuida el servidor, así que valen en cualquier dispositivo. Los regalos siempre se pueden recibir.</p>${familia.activo ? '<p class="verde">La cuenta familiar está <b>activa</b>.</p>' : ''}<form class="fam-form">${ops}${familia.activo ? '<p><label>PIN actual: <input name="pin" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label></p><p><label>PIN nuevo (opcional): <input name="nuevo" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></label></p><p><button class="btn verde-b" type="submit">Guardar cambios</button> <button class="btn gris fam-quita" type="button">Quitar la cuenta familiar</button></p>' : '<p><label>PIN (4 a 6 números): <input name="pin" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label> <label>Repítelo: <input name="pin2" type="password" inputmode="numeric" maxlength="6" required autocomplete="off"></label></p><p><button class="btn verde-b" type="submit">Activar la cuenta familiar</button></p>'}<p class="fam-msg" role="status"></p></form><p class="mini">Anota el PIN en un lugar seguro: si se olvida, solo quien administra Mitopía puede restablecerlo.</p></div></div>`;
        const famForm = busca('.fam-form', familiaDyn);
        const msg = busca('.fam-msg', familiaDyn);
        function ajusta() {
          const tabla = {};
          ['sin_trueques', 'sin_retos', 'sin_muro', 'sin_plaza', 'sin_chat'].forEach(clave => {
            tabla[clave] = famForm[clave].checked;
          });
          tabla.minutos = +famForm.minutos.value;
          return tabla;
        }
        famForm.addEventListener('submit', evento => {
          evento.preventDefault();
          const pin = famForm.pin.value;
          if (!/^[0-9]{4,6}$/.test(pin)) {
            msg.textContent = 'El PIN debe tener de 4 a 6 números.';
            return;
          }
          if (!familia.activo && pin !== famForm.pin2.value) {
            msg.textContent = 'Los dos PIN no coinciden.';
            return;
          }
          const valor = familia.activo && famForm.nuevo.value ? famForm.nuevo.value : null;
          if (valor && !/^[0-9]{4,6}$/.test(valor)) {
            msg.textContent = 'El PIN nuevo debe tener de 4 a 6 números.';
            return;
          }
          msg.textContent = 'Guardando…';
          llamaAlServidor(ctx, 'familiar_guardar', {
            p_pin: pin,
            p_ajustes: ajusta(),
            p_nuevo_pin: valor,
          })
            .then(respuesta => {
              if (!respuesta.ok) {
                msg.textContent = 'Ese PIN no es.';
                famForm.pin.value = '';
                return;
              }
              const estado = respuesta.estado;
              estado.t = Date.now();
              anotaLaFamilia(estado);
              pintaLaPagina('familia');
              avisaYa('casa', 'Cuenta familiar guardada', '');
            })
            .catch(error => {
              msg.textContent = enPalabras(error);
            });
        });
        const famQuita = busca('.fam-quita', familiaDyn);
        if (famQuita) {
          famQuita.addEventListener('click', () => {
            const pin = famForm.pin.value;
            if (!pin) {
              msg.textContent = 'Escribe el PIN actual para quitarla.';
              famForm.pin.focus();
              return;
            }
            msg.textContent = 'Quitando…';
            llamaAlServidor(ctx, 'familiar_quitar', {
              p_pin: pin,
            })
              .then(respuesta => {
                if (!respuesta.ok) {
                  msg.textContent = 'Ese PIN no es.';
                  return;
                }
                anotaLaFamilia({
                  activo: false,
                  t: Date.now(),
                });
                pintaLaPagina('familia');
              })
              .catch(error => {
                msg.textContent = enPalabras(error);
              });
          });
        }
      })
      .catch(error => {
        MITOPIA_ESTADO.fallo(familiaDyn, error, {
          alReintentar: pintaFamilia,
        });
      });
  });
}

/* ---------- arranque ---------- */
export function atiendeALaFamilia() {
  if (!cuentaId) {
    return;
  }
  if (PAGINA === 'rueda') {
    if (consulta.get('girar') && !consulta.get('aviso')) {
      giraEnElServidor();
    } else if (tieneSesion()) {
      alineaLasVueltas();
    }
  }
  if (PAGINA === 'plaza') {
    const familia = leeLaFamilia();
    if (familia && familia.activo && familia.sin_plaza) {
      const tituloPag = busca('main .titulo-pag');
      if (tituloPag) {
        tituloPag.insertAdjacentHTML(
          'afterend',
          '<p class="aviso-fam caja">La Plaza en vivo está apagada por la cuenta familiar.</p>',
        );
      }
    }
  }
  if (tieneSesion()) {
    conectaConLaNube(12000).then(ctx => {
      if (ctx) {
        refrescaLaFamilia(ctx).then(() => {
          vigilaElReloj();
        });
      }
    });
  }
  vigilaElReloj();
}
