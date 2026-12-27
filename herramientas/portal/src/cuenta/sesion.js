import { ADMIN, bloqueados, cuentas } from './cuentas.js';
import { almacen, almacenDePestana } from '../nucleo/almacen.js';

export function esAdmin() {
  try {
    const datos = JSON.parse(almacenDePestana.get('mitopia_adm') || 'null');
    const otroDatos = JSON.parse(almacenDePestana.get('mitopia_nube') || 'null');
    const user = otroDatos && (otroDatos.user || (otroDatos.currentSession && otroDatos.currentSession.user));
    return !!datos && !!user && typeof datos.u == 'string' && !!/^[0-9a-f-]{36}$/.test(datos.u) && user.id === datos.u;
  } catch (error) {
    return false;
  }
}

export function tieneLlaveDeMando() {
  if (!soyAdmin) {
    return false;
  }
  const admLlave = +almacenDePestana.get('mitopia_adm_llave') || 0;
  return Date.now() - admLlave < 10800000;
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

export function empiezaLaSesion() {
  if (esAdmin()) {
    cuentaId = 'admin-jrov';
    nombreDeCuenta = ADMIN;
    soyAdmin = true;
    return;
  }
  almacenDePestana.del('mitopia_adm');
  almacenDePestana.del('mitopia_adm_llave');
  almacenDePestana.del('mitopia_nube');
  const sesionTmp = almacenDePestana.get('mitopia_sesion_tmp') || almacen.raw('mitopia_sesion');
  const lasCuentas = cuentas();
  if (sesionTmp && lasCuentas[sesionTmp] && bloqueados().indexOf(sesionTmp) < 0) {
    cuentaId = sesionTmp;
    nombreDeCuenta = lasCuentas[sesionTmp].nick;
  }
}

export function saleDeLaCuenta() {
  almacenDePestana.del('mitopia_sesion_tmp');
  almacenDePestana.del('mitopia_adm');
  almacenDePestana.del('mitopia_adm_llave');
  almacenDePestana.del('mitopia_nube');
  almacen.del('mitopia_sesion');
  cuentaId = null;
  return ['Cerraste tu sesión. ¡Vuelve pronto!', 0, 'index.html'];
}
