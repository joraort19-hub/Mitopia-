/* La página Entrar: iniciar sesión, crear cuenta y el acceso de JROV. */
import {
  bloqueados,
  cuentaPorNombre,
  cuentas,
  esElNombreDelAdmin,
  esNombreReservado,
  esNombreValido,
  huellaDeLaClave,
  LLAVE_DE_CUENTAS,
} from './cuentas.js';
import { cuentaId, esperaALaNube, nombreDeCuenta } from './sesion.js';
import { almacen, almacenDePestana } from '../nucleo/almacen.js';
import { marcaElAviso } from '../nucleo/direccion.js';
import { busca, escapa, llena, todos } from '../nucleo/dom.js';
import { consulta } from '../nucleo/pagina.js';
import TEXTOS_LEGALES from '../tablas/textos-legales.js';

export function pintaEntrar() {
  let volver = consulta.get('volver') || 'index.html';
  if (!/^[\w.-]+\.html(\?(en|hoja)=[\w-]+(&en=[\w-]+)?)?$/.test(volver)) {
    volver = 'index.html';
  }
  function volverA(selector, pagina) {
    const elemento = busca(selector);
    if (elemento) {
      elemento.textContent = pagina;
      elemento.hidden = !pagina;
    }
  }
  function falla(dentroDe, texto) {
    todos('button', dentroDe).forEach(elemento => {
      elemento.disabled = texto;
    });
  }
  if (cuentaId) {
    llena(
      '#entrar-dyn',
      `<div class="aviso">Ya entraste como <b>${escapa(nombreDeCuenta)}</b>. <a href="${escapa(volver)}">Continuar</a> o <a href="ajustes.html?accion=salir">cerrar sesión</a>.</div>`,
    );
  }
  const formEntrar = busca('#form-entrar');
  if (formEntrar) {
    formEntrar.addEventListener('submit', evento => {
      evento.preventDefault();
      const texto = formEntrar.nick.value.trim();
      const valor = formEntrar.clave.value;
      const checked = formEntrar.mantener.checked;
      volverA('#msg-entrar', 'Revisando…');
      falla(formEntrar, true);
      setTimeout(() => {
        try {
          if (esElNombreDelAdmin(texto)) {
            const admLock = almacen.get('mitopia_adm_lock', {
              n: 0,
              until: 0,
            }) || {
              n: 0,
              until: 0,
            };
            formEntrar.clave.value = '';
            if (admLock.until > Date.now()) {
              return volverA('#msg-entrar', 'Demasiados intentos. Espera 5 minutos.');
            }
            volverA('#msg-entrar', 'Verificando con el servidor de Mitopía…');
            Promise.resolve().then(() => {
              falla(formEntrar, true);
            });
            esperaALaNube()
              .then(respuesta => {
                if (!respuesta || !respuesta.activo) {
                  throw new Error('sin-nube');
                }
                return respuesta.entrarAdmin(valor);
              })
              .then(respuesta => {
                almacen.set('mitopia_adm_lock', {
                  n: 0,
                  until: 0,
                });
                almacenDePestana.del('mitopia_sesion_tmp');
                almacen.del('mitopia_sesion');
                almacenDePestana.set(
                  'mitopia_adm',
                  JSON.stringify({
                    u: respuesta,
                    t: Date.now(),
                  }),
                );
                marcaElAviso();
                location.href = `index.html?aviso=${encodeURIComponent('Hola, JROV. Tu sesión de administración está iniciada.')}`;
              })
              .catch(error => {
                const message = (error && error.message) || '';
                if (message === 'clave' || message === 'no-admin') {
                  almacen.set('mitopia_adm_lock', {
                    n: admLock.n + 1,
                    until: admLock.n + 1 >= 5 ? Date.now() + 300000 : 0,
                  });
                }
                volverA(
                  '#msg-entrar',
                  message === 'sin-nube'
                    ? 'El acceso de JROV necesita la conexión con el Mundo en línea, y esta copia de Mitopía no la tiene.'
                    : message === 'servidor'
                      ? 'El servidor todavía no tiene activada la administración. Falta correr el SQL de la versión 22.4 en Supabase.'
                      : message === 'https'
                        ? 'El acceso de JROV necesita abrir Mitopía con https.'
                        : message === 'red'
                          ? 'No se pudo conectar con el servidor. Revisa tu internet e intenta de nuevo.'
                          : 'Nombre o contraseña incorrectos.',
                );
                falla(formEntrar, false);
              });
            return;
          }
          const cuenta = cuentaPorNombre(texto);
          const candado = `mitopia_lock:${texto.toLowerCase()}`;
          const datos = almacen.get(candado, {
            n: 0,
            until: 0,
          }) || {
            n: 0,
            until: 0,
          };
          if (datos.until > Date.now()) {
            return volverA('#msg-entrar', 'Demasiados intentos. Espera 5 minutos.');
          }
          if (!cuenta || huellaDeLaClave(cuenta.uid, valor, cuenta.salt) !== cuenta.hash) {
            almacen.set(candado, {
              n: datos.n + 1,
              until: datos.n + 1 >= 5 ? Date.now() + 300000 : 0,
            });
            formEntrar.clave.value = '';
            return volverA('#msg-entrar', 'Nombre o contraseña incorrectos.');
          }
          almacen.del(candado);
          if (bloqueados().indexOf(cuenta.uid) >= 0) {
            return volverA('#msg-entrar', 'Esta cuenta está bloqueada en este dispositivo.');
          }
          almacenDePestana.del('mitopia_adm');
          if (checked) {
            localStorage.setItem('mitopia_sesion', cuenta.uid);
            almacenDePestana.del('mitopia_sesion_tmp');
          } else {
            almacen.del('mitopia_sesion');
            almacenDePestana.set('mitopia_sesion_tmp', cuenta.uid);
          }
          marcaElAviso();
          location.href = `${volver + (volver.indexOf('?') < 0 ? '?' : '&')}aviso=${encodeURIComponent(`¡Hola, ${cuenta.nick}! Qué gusto verte.`)}`;
        } finally {
          falla(formEntrar, false);
        }
      }, 40);
    });
  }
  const formCrear = busca('#form-crear');
  if (formCrear) {
    formCrear.addEventListener('submit', evento => {
      evento.preventDefault();
      const texto = formCrear.nick.value.trim();
      const valor = formCrear.clave.value;
      const repetida = formCrear.clave2.value;
      if (!esNombreValido(texto)) {
        return volverA(
          '#msg-crear',
          esElNombreDelAdmin(texto)
            ? 'Ese nombre está reservado.'
            : 'Escribe un nombre de jugador de 3 a 20 letras o números.',
        );
      }
      if (esNombreReservado(texto)) {
        return volverA('#msg-crear', 'Ese nombre está reservado para el equipo de Mitopía. Elige otro nombre.');
      }
      if (cuentaPorNombre(texto)) {
        return volverA('#msg-crear', 'Ya existe una cuenta con ese nombre en este dispositivo.');
      }
      if (valor.length < 4) {
        return volverA('#msg-crear', 'La contraseña debe tener al menos 4 caracteres.');
      }
      if (valor !== repetida) {
        return volverA('#msg-crear', 'Las contraseñas no coinciden.');
      }
      if (!formCrear.reglas.checked) {
        return volverA('#msg-crear', 'Marca la casilla de las reglas para continuar.');
      }
      if (formCrear.permiso && !formCrear.permiso.checked) {
        return volverA('#msg-crear', 'Marca la casilla del permiso y los Términos para continuar.');
      }
      volverA('#msg-crear', 'Creando tu cuenta…');
      falla(formCrear, true);
      setTimeout(() => {
        try {
          const nuevaCuenta = `L${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
          const suma = Math.random().toString(36).slice(2) + Date.now().toString(36);
          const lasCuentas = cuentas();
          lasCuentas[nuevaCuenta] = {
            uid: nuevaCuenta,
            nick: texto,
            salt: suma,
            hash: huellaDeLaClave(nuevaCuenta, valor, suma),
            creado: Date.now(),
            terminos: TEXTOS_LEGALES.desde,
          };
          if (!almacen.set(LLAVE_DE_CUENTAS, lasCuentas)) {
            return volverA('#msg-crear', 'No se pudo guardar la cuenta: el almacenamiento está lleno.');
          }
          almacenDePestana.del('mitopia_adm');
          localStorage.setItem('mitopia_sesion', nuevaCuenta);
          formCrear.clave.value = formCrear.clave2.value = '';
          marcaElAviso();
          location.href = `adoptar.html?aviso=${encodeURIComponent(`¡Cuenta creada! Te damos la bienvenida a Mitopía, ${texto}. Adopta tu primer Mitpet.`)}`;
        } finally {
          falla(formCrear, false);
        }
      }, 40);
    });
  }
}
