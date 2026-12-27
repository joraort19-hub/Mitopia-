import { cuentaId, nombreDeCuenta } from './sesion.js';
import { ajustesDelSitio } from '../economia/surtido.js';
import { almacen } from '../nucleo/almacen.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { vuelveA } from '../nucleo/direccion.js';
import { busca, escapa } from '../nucleo/dom.js';
import { DATOS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { cambiaLaPartida, guardaLaPartida, partida, ponAlDia } from '../partida/partida.js';

export function restauraDesdeTexto(texto) {
  try {
    const datos = JSON.parse(texto);
    const estado = datos && datos.estado ? datos.estado : datos;
    if (!estado || typeof estado != 'object' || !Array.isArray(estado.pets) || typeof estado.coins != 'number') {
      throw new Error('formato');
    }
    ventana({
      titulo: '¿Cargar la copia?',
      texto: `Se reemplazará tu partida actual con la del archivo (${datos.nick || 'sin nombre'}).`,
      botones: [
        {
          txt: 'Cancelar',
        },
        {
          txt: 'Cargar',
          cls: 'verde-b',
          fn: function () {
            delete estado.firma;
            cambiaLaPartida(ponAlDia(estado));
            guardaLaPartida();
            vuelveA(null, 'Partida cargada.');
          },
        },
      ],
    });
  } catch (error) {
    avisoDeLaPagina('Ese archivo no es una partida de Mitopía.', true);
  }
}

const LLAVE_DE_COPIA = 'mitopia_copia:';

function aBase64(octetos) {
  let html = '';
  for (let cuenta = 0; cuenta < octetos.length; cuenta++) {
    html += String.fromCharCode(octetos[cuenta]);
  }
  return btoa(html);
}

function deBase64(texto) {
  for (
    var otroTexto = atob(texto), octetos = new Uint8Array(otroTexto.length), cuenta = 0;
    cuenta < otroTexto.length;
    cuenta++
  ) {
    octetos[cuenta] = otroTexto.charCodeAt(cuenta);
  }
  return octetos;
}

function llaveNueva() {
  const texto = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const octetos = new Uint8Array(24);
  crypto.getRandomValues(octetos);
  let html = '';
  for (let cuenta = 0; cuenta < 24; cuenta++) {
    html += texto[octetos[cuenta] % texto.length];
    if (cuenta % 4 === 3 && cuenta < 23) {
      html += '-';
    }
  }
  return html;
}

function cifra(servidor, codigo) {
  return claveDeLlave(codigo).then(respuesta => {
    const octetos = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle
      .encrypt(
        {
          name: 'AES-GCM',
          iv: octetos,
        },
        respuesta.k,
        new TextEncoder().encode(
          JSON.stringify({
            v: DATOS.ver,
            nick: nombreDeCuenta,
            fecha: Date.now(),
            estado: partida,
          }),
        ),
      )
      .then(otroRespuesta =>
        fetch(`${servidor}/api/copia/${respuesta.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Mitopia-Llave': respuesta.llave,
          },
          body: JSON.stringify({
            iv: aBase64(octetos),
            datos: aBase64(new Uint8Array(otroRespuesta)),
          }),
        }).then(respuesta => {
          if (!respuesta.ok) {
            throw new Error(`servidor ${respuesta.status}`);
          }
          return respuesta.json();
        }),
      );
  });
}

function traeLaCopia(servidor, codigo) {
  return claveDeLlave(codigo).then(respuesta =>
    fetch(`${servidor}/api/copia/${respuesta.id}`)
      .then(respuesta => {
        if (respuesta.status === 404) {
          throw new Error('No hay ninguna copia con ese código.');
        }
        if (!respuesta.ok) {
          throw new Error(`servidor ${respuesta.status}`);
        }
        return respuesta.json();
      })
      .then(otroRespuesta =>
        crypto.subtle.decrypt(
          {
            name: 'AES-GCM',
            iv: deBase64(otroRespuesta.iv),
          },
          respuesta.k,
          deBase64(otroRespuesta.datos),
        ),
      )
      .then(respuesta => new TextDecoder().decode(respuesta)),
  );
}

function borraLaCopia(servidor, codigo) {
  return claveDeLlave(codigo).then(respuesta =>
    fetch(`${servidor}/api/copia/${respuesta.id}`, {
      method: 'DELETE',
      headers: {
        'X-Mitopia-Llave': respuesta.llave,
      },
    }).then(respuesta => {
      if (!respuesta.ok && respuesta.status !== 404) {
        throw new Error(`servidor ${respuesta.status}`);
      }
    }),
  );
}

export function pintaLaCopia(servidor) {
  const copiaDyn = busca('#copia-dyn');
  if (copiaDyn) {
    if (!servidor) {
      copiaDyn.innerHTML =
        '<p class="nota">Las copias en línea ahora viajan por la nube de Mitopía: con tu cuenta conectada, tu partida se guarda sola mientras juegas.</p>';
      return;
    }
    if (!window.crypto || !crypto.subtle || !window.fetch) {
      copiaDyn.innerHTML = '<p class="nota">Este navegador no permite copias cifradas.</p>';
      return;
    }
    const copia = almacen.get(LLAVE_DE_COPIA + cuentaId, null);
    function dice(texto, esMalo) {
      const copiaEst = busca('#copia-est');
      if (copiaEst) {
        copiaEst.textContent = texto;
        copiaEst.style.color = esMalo ? '#b4321f' : '#2b7a1f';
      }
    }
    copiaDyn.innerHTML = `<p>Servidor: <b>${escapa(servidor)}</b>. Tu partida se cifra en este dispositivo con tu código antes de enviarse: el servidor no puede leerla.</p>${copia ? `<p>Tu código de copia: <b style="font:1.15rem var(--vt);letter-spacing:1px">${escapa(copia.code)}</b> <span class="nota">(anótalo: sin él no se puede recuperar)</span></p><p class="fila"><button id="cp-sube" class="verde-b">Subir copia ahora</button><button id="cp-baja" class="azul">Bajar copia</button><button id="cp-borra" class="gris">Borrar del servidor</button><button id="cp-olvida" class="gris">Olvidar código</button></p><p><label><input type="checkbox" id="cp-auto"${copia.auto ? ' checked' : ''}> Subir automáticamente una vez al día</label></p>${copia.ult ? `<p class="nota">Última copia: ${MITOPIA_VOZ.diaYHora(copia.ult)}</p>` : ''}` : '<p><label><input type="checkbox" id="cp-ok"> Doy permiso para guardar una copia cifrada de mi partida en este servidor.</label></p><p class="fila"><button id="cp-nuevo" class="verde-b">Crear código y subir</button> o <input type="text" id="cp-cod" placeholder="Código de otra copia" style="width:240px"><button id="cp-usar" class="azul">Bajar con ese código</button></p>'}<p id="copia-est" role="status"></p>`;
    function alTocar(id, hace) {
      const elemento = document.getElementById(id);
      if (elemento) {
        elemento.addEventListener('click', hace);
      }
    }
    alTocar('cp-nuevo', () => {
      if (!busca('#cp-ok').checked) {
        dice('Marca la casilla de permiso primero.', 1);
        return;
      }
      const codigo = llaveNueva();
      dice('Cifrando y subiendo…');
      cifra(servidor, codigo)
        .then(() => {
          almacen.set(LLAVE_DE_COPIA + cuentaId, {
            code: codigo,
            ult: Date.now(),
            auto: false,
          });
          vuelveA(null, `Copia subida. Anota tu código: ${codigo}`);
        })
        .catch(error => {
          dice(`No se pudo subir: ${error.message}`, 1);
        });
    });
    alTocar('cp-usar', () => {
      const texto = String(busca('#cp-cod').value || '').trim();
      if (texto.length < 10) {
        dice('Escribe el código completo.', 1);
        return;
      }
      if (!busca('#cp-ok').checked) {
        dice('Marca la casilla de permiso primero.', 1);
        return;
      }
      dice('Bajando…');
      traeLaCopia(servidor, texto)
        .then(otroTexto => {
          almacen.set(LLAVE_DE_COPIA + cuentaId, {
            code: texto.toUpperCase(),
            ult: Date.now(),
            auto: false,
          });
          restauraDesdeTexto(otroTexto);
        })
        .catch(error => {
          dice(error.message, 1);
        });
    });
    alTocar('cp-sube', () => {
      dice('Cifrando y subiendo…');
      cifra(servidor, copia.code)
        .then(() => {
          copia.ult = Date.now();
          almacen.set(LLAVE_DE_COPIA + cuentaId, copia);
          dice('Copia subida.');
        })
        .catch(error => {
          dice(`No se pudo subir: ${error.message}`, 1);
        });
    });
    alTocar('cp-baja', () => {
      dice('Bajando…');
      traeLaCopia(servidor, copia.code)
        .then(restauraDesdeTexto)
        .catch(error => {
          dice(error.message, 1);
        });
    });
    alTocar('cp-borra', () => {
      borraLaCopia(servidor, copia.code)
        .then(() => {
          dice('Copia borrada del servidor.');
        })
        .catch(error => {
          dice(error.message, 1);
        });
    });
    alTocar('cp-olvida', () => {
      almacen.del(LLAVE_DE_COPIA + cuentaId);
      vuelveA(null, 'Este dispositivo olvidó tu código de copia.');
    });
    const cpAuto = busca('#cp-auto');
    if (cpAuto) {
      cpAuto.addEventListener('change', () => {
        copia.auto = cpAuto.checked;
        almacen.set(LLAVE_DE_COPIA + cuentaId, copia);
      });
    }
  }
}

function copiaDelDia() {
  if (cuentaId) {
    const copia = ajustesDelSitio().copia;
    const suCopia = almacen.get(LLAVE_DE_COPIA + cuentaId, null);
    if (
      !!copia &&
      !!suCopia &&
      !!suCopia.auto &&
      (!suCopia.ult || claveDelDia(new Date(suCopia.ult)) !== claveDelDia()) &&
      !!window.crypto &&
      !!crypto.subtle
    ) {
      cifra(copia, suCopia.code)
        .then(() => {
          suCopia.ult = Date.now();
          almacen.set(LLAVE_DE_COPIA + cuentaId, suCopia);
        })
        .catch(() => {});
    }
  }
}

export function claveDeLlave() {
  const tablero = partida.clasico.tablero || {};
  if (tablero.dia === claveDelDia()) {
    return 'Ya abriste el Cofre del Gran Árbol hoy. ¡Vuelve mañana por otro premio!';
  } else {
    return 'El Cofre del Gran Árbol te espera: <b>1</b> premio hoy (de 10,000 a 100,000 Mitopuntos).';
  }
}
