/* Las cuentas guardadas en este dispositivo: crearlas, entrar, cambiar la contraseña y borrarlas. */
import { clasico } from './diario.js';
import { cierraLaCuenta, cuentaId, soyAdmin } from './sesion.js';
import { derivaLaClave } from './sha256.js';
import { almacen } from '../nucleo/almacen.js';
import { marcaElAviso } from '../nucleo/direccion.js';
import { escapa, signo } from '../nucleo/dom.js';

export const ADMIN = 'JROV';
export const huellaDeLaClave = (clave, sal, pimienta) => derivaLaClave(clave, sal, pimienta, 20000);
export const LLAVE_DE_CUENTAS = 'mitopia_cuentas';

export function cuentas() {
  return almacen.get(LLAVE_DE_CUENTAS, {}) || {};
}

export function cuentaPorNombre(apodo) {
  apodo = String(apodo || '')
    .trim()
    .toLowerCase();
  const lasCuentas = cuentas();
  for (const clave in lasCuentas) {
    if (lasCuentas[clave] && String(lasCuentas[clave].nick).toLowerCase() === apodo) {
      return lasCuentas[clave];
    }
  }
  return null;
}

export function esElNombreDelAdmin(apodo) {
  return (
    String(apodo || '')
      .trim()
      .toUpperCase() === ADMIN
  );
}

export function esNombreValido(apodo) {
  return /^[\p{L}\p{N} _.-]{3,20}$/u.test(String(apodo).trim()) && !esElNombreDelAdmin(apodo);
}

export function bloqueados() {
  return almacen.get('mitopia_bloqueados', []) || [];
}

export const FORMAS_DE_EMBLEMA = {
  escudo: 'M24 4l17 6v13q0 14-17 21Q7 37 7 23V10z',
  circulo: 'M24 4a20 20 0 1 0 .1 0z',
  hoja: 'M24 3q20 10 17 26q-3 12-17 16q-14-4-17-16Q4 13 24 3z',
  estrella: 'M24 3l6.2 12.8 14 2-10.2 9.8 2.5 14L24 35l-12.5 6.6 2.5-14L3.8 17.800l14-2z',
};

export const COLORES_DE_EMBLEMA = [
  '#ff6fa5',
  '#ff7a5c',
  '#ff9f1c',
  '#ffd23f',
  '#8fd14f',
  '#3ecf8e',
  '#22b8cf',
  '#4dabf7',
  '#5c6bf2',
  '#9b7bea',
  '#c264d9',
];
export const SIGNOS_DE_EMBLEMA = [
  'huella',
  'estrella',
  'corazon',
  'hoja',
  'luna',
  'sol',
  'rayo',
  'trofeo',
  'pluma',
  'pincel',
  'gota',
  'foco',
];

export function emblemaDe(emblema, ancho) {
  emblema = emblema || (clasico() || {}).emblema;
  if (!emblema || !FORMAS_DE_EMBLEMA[emblema.f]) {
    return '';
  } else {
    ancho = ancho || 22;
    return `<span class="emblema" style="width:${ancho}px;height:${ancho}px" title="Tu emblema"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${FORMAS_DE_EMBLEMA[emblema.f]}" fill="${escapa(emblema.c)}" stroke="#3b2416" stroke-width="3" stroke-linejoin="round"/></svg>${signo(emblema.g)}</span>`;
  }
}

export function esNombreReservado(apodo) {
  const datos = {
    á: 'a',
    é: 'e',
    í: 'i',
    ó: 'o',
    ú: 'u',
    ü: 'u',
    ñ: 'n',
    0: 'o',
    1: 'i',
    3: 'e',
    4: 'a',
    5: 's',
    7: 't',
    '@': 'a',
    $: 's',
    '!': 'i',
    '|': 'i',
  };
  const texto = String(apodo || '')
    .toLowerCase()
    .replace(/[áéíóúüñ013457@$!|]/g, todo => datos[todo])
    .replace(/[^a-z]/g, '');
  return (
    /(jrov|^admin|admin$|administra|moderador|soporte|^staff|staff$|mitopiaoficial|equipomitopia|equipodemitopia|oficialmitopia)/.test(
      texto,
    ) || ['mitopia', 'sistema', 'oficial', 'mod', 'mods', 'donsabio', 'elgranarbol'].indexOf(texto) >= 0
  );
}

/* Qué versión de los Términos y del Aviso de privacidad está vigente. */
export const TEXTOS_LEGALES = '2026-12-27';

/* Qué versión de los textos aceptó quien juega y lo que hace falta para borrar su cuenta de este dispositivo. Lo usan
   «Crear cuenta», la portada y borrar-cuenta.js. */
export const CUENTA = {
  FALLAS_SEGUIDAS: 5,
  CASTIGO: 3e5,
  /* lo que se guarda de quien tiene la sesión abierta sin llevar su clave en el nombre */
  DE_LA_SESION: [
    'mitopia_sesion',
    'mitopia_sesion_tmp',
    'mitopia_marco',
    'mitopia_lugar',
    'mitopia_nube',
    'mitopia_nube_perfil',
    'mitopia_nube_pend',
    'mitopia_heraldo',
    'mitopia_pos246',
  ],
  /* la cuenta abierta; JROV no tiene una en el dispositivo */
  abierta: function () {
    return (cuentaId && !soyAdmin && cuentas()[cuentaId]) || null;
  },
  /* «si», «no» o «espera»: lleva la misma cuenta de fallas que «Entrar» */
  esSuClave: function (clave) {
    const cuenta = this.abierta();
    const cerrojo = `mitopia_lock:${cuenta.nick.toLowerCase()}`;
    const fallas = almacen.get(cerrojo, null) || {
      n: 0,
      until: 0,
    };
    if (fallas.until > Date.now()) return 'espera';
    if (huellaDeLaClave(cuenta.uid, clave, cuenta.salt) === cuenta.hash) {
      almacen.del(cerrojo);
      return 'si';
    }
    fallas.n++;
    almacen.set(cerrojo, {
      n: fallas.n,
      until: fallas.n >= this.FALLAS_SEGUIDAS ? Date.now() + this.CASTIGO : 0,
    });
    return 'no';
  },
  /* Quita la cuenta y todo lo suyo de este dispositivo. `idDeLaNube` es el que tenía en el servidor, si tenía. */
  olvida: function (idDeLaNube) {
    const cuenta = this.abierta();
    if (!cuenta) return;
    const suyas = [cuenta.uid].concat(idDeLaNube || []);
    const deLaSesion = this.DE_LA_SESION;
    const lasCuentas = cuentas();
    cierraLaCuenta(null); /* desde aquí el portal ya no guarda nada */
    delete lasCuentas[cuenta.uid];
    almacen.set(LLAVE_DE_CUENTAS, lasCuentas);
    almacen.del(`mitopia_lock:${cuenta.nick.toLowerCase()}`);
    [localStorage, sessionStorage].forEach(memoria => {
      Object.keys(memoria).forEach(clave => {
        if (deLaSesion.indexOf(clave) >= 0 || suyas.some(id => clave.indexOf(id) >= 0)) memoria.removeItem(clave);
      });
    });
    almacen.set(
      'mitopia_visitas',
      (almacen.get('mitopia_visitas', []) || []).filter(firma => firma.u !== cuenta.uid),
    );
    almacen.set(
      'mitopia_arbol',
      (almacen.get('mitopia_arbol', []) || []).filter(regalo => regalo.de !== cuenta.nick),
    );
  },
  despide: function () {
    marcaElAviso();
    location.replace(
      `index.html?aviso=${encodeURIComponent('Tu cuenta se borró. Gracias por haber cuidado de Mitopía.')}`,
    );
  },
  alDia: function () {
    const cuenta = this.abierta();
    return !cuenta || cuenta.terminos === TEXTOS_LEGALES;
  },
  acepta: function () {
    const lasCuentas = cuentas();
    if (!lasCuentas[cuentaId]) return;
    lasCuentas[cuentaId].terminos = TEXTOS_LEGALES;
    almacen.set(LLAVE_DE_CUENTAS, lasCuentas);
  },
};

export function cierraSiLaBorraron() {
  /* si la cuenta se borró en otra pestaña, ésta deja de guardar y regresa a la portada */
  addEventListener('storage', evento => {
    if (evento.key === LLAVE_DE_CUENTAS && cuentaId && !soyAdmin && !cuentas()[cuentaId]) {
      cierraLaCuenta(null);
      location.replace('index.html');
    }
  });
}
