/* Quién está jugando en esta página: una cuenta de este dispositivo, JROV o nadie. */
import { almacen, almacenDePestana } from '../nucleo/almacen.js';
import { HORA } from '../nucleo/tiempo.js';
import { ADMIN, bloqueados, cuentas } from './cuentas.js';

/* Quien entró como JROV: la nube lo reconoció en esta pestaña y es la misma cuenta que abrió el Centro de mando. */
export function esAdmin() {
  try {
    const mando = JSON.parse(almacenDePestana.get('mitopia_adm') || 'null');
    const nube = JSON.parse(almacenDePestana.get('mitopia_nube') || 'null');
    const usuario = nube?.user || nube?.currentSession?.user;
    return /^[0-9a-f-]{36}$/.test(mando?.u ?? '') && usuario?.id === mando.u;
  } catch (error) {
    return false;
  }
}

/* El Centro de mando se cierra solo después de un rato sin usarlo. */
const LO_QUE_DURA_LA_LLAVE = 3 * HORA;

export function tieneLlaveDeMando() {
  const abierta = +almacenDePestana.get('mitopia_adm_llave') || 0;
  return soyAdmin && Date.now() - abierta < LO_QUE_DURA_LA_LLAVE;
}

export function esperaALaNube() {
  return new Promise(listo => {
    let cuenta = 0;
    function revisa() {
      if (window.MitopiaNube) {
        return listo(window.MitopiaNube);
      }
      if ((window.MITOPIA_SOCIAL && !window.MITOPIA_SOCIAL.url) || ++cuenta > 80) {
        return listo(null);
      }
      setTimeout(revisa, 100);
    }
    revisa();
  });
}

export let cuentaId = null;

export function cierraLaCuenta(valor) {
  cuentaId = valor;
}

export let nombreDeCuenta = '';
export let soyAdmin = false;

function cierraElMando() {
  ['mitopia_adm', 'mitopia_adm_llave', 'mitopia_nube'].forEach(llave => almacenDePestana.del(llave));
}

export function empiezaLaSesion() {
  if (esAdmin()) {
    cuentaId = 'admin-jrov';
    nombreDeCuenta = ADMIN;
    soyAdmin = true;
    return;
  }
  cierraElMando();
  const sesionTmp = almacenDePestana.get('mitopia_sesion_tmp') || almacen.raw('mitopia_sesion');
  const lasCuentas = cuentas();
  if (sesionTmp && lasCuentas[sesionTmp] && bloqueados().indexOf(sesionTmp) < 0) {
    cuentaId = sesionTmp;
    nombreDeCuenta = lasCuentas[sesionTmp].nick;
  }
}

export function saleDeLaCuenta() {
  almacenDePestana.del('mitopia_sesion_tmp');
  cierraElMando();
  almacen.del('mitopia_sesion');
  cuentaId = null;
  return ['Cerraste tu sesión. ¡Vuelve pronto!', 0, 'index.html'];
}
