/* Ajustes: letra, movimiento, noche, sonido, colores y la copia de la partida en un archivo. */
import { almacen } from '../nucleo/almacen.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa } from '../nucleo/dom.js';
import { cuerpo, DATOS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';
import { restauraDesdeTexto } from './copia-en-archivo.js';
import { COLORES_DE_EMBLEMA, emblemaDe, FORMAS_DE_EMBLEMA, SIGNOS_DE_EMBLEMA } from './cuentas.js';
import { clasico } from './diario.js';
import { nombreDeCuenta, tieneCuenta } from './sesion.js';

export function preferencias() {
  return almacen.get('mitopia_pref', {}) || {};
}

const INTERRUPTORES = [
  'quieto',
  'ahorro',
  'sonido',
  'ambiente',
  'comp',
  'sucesos',
  'contraste',
  'musica',
  'dalton',
  'espacio',
  'facil',
  'luci',
  'unamano',
  'acento',
];

const OPCIONES = {
  letra: ['normal', 'grande', 'enorme'],
  noche: ['auto', 'si', 'no'],
  dens: ['comoda', 'compacta', 'lista'],
};

export function guardaLasPreferencias(datos) {
  const gustos = preferencias();
  for (const opcion in OPCIONES) {
    if (datos.has(opcion)) {
      gustos[opcion] = OPCIONES[opcion].indexOf(datos.get(opcion)) >= 0 ? datos.get(opcion) : OPCIONES[opcion][0];
    }
  }
  INTERRUPTORES.forEach(cual => {
    if (datos.has(cual)) {
      gustos[cual] = datos.getAll(cual).indexOf('1') >= 0;
    }
  });
  almacen.set('mitopia_pref', gustos);
  return ['Preferencias guardadas en este dispositivo.'];
}

/* Con cuenta, la nube y la sesión; de visita, dónde está guardado lo que llevas, cómo conservarlo y cómo borrarlo. */
function dondeViveTuPartida() {
  if (tieneCuenta()) {
    return '<fieldset id="copia"><legend>Copia en línea</legend><p>Con tu cuenta conectada, tu partida se guarda sola en la nube de Mitopía mientras juegas.</p></fieldset><fieldset><legend>Sesión</legend><a class="btn gris" href="ajustes.html?accion=salir">Cerrar sesión</a></fieldset>';
  }
  return '<fieldset id="copia"><legend>Tu partida de visita</legend><p>Todo lo que llevas se guarda solo en este dispositivo. Con una cuenta te lo llevas completo y lo abres en cualquiera.</p><p class="fila"><a class="btn verde-b" href="entrar.html#form-crear">Crear cuenta</a><a class="btn gris" href="ajustes.html?accion=olvida" data-confirma="Se borran de este dispositivo tus Mitpets, tus Mitopuntos y tus objetos de visita. No se puede deshacer.">Borrar mi partida de visita</a></p></fieldset>';
}

export function pintaAjustes() {
  const ajustesDyn = busca('#ajustes-dyn');
  if (ajustesDyn) {
    const gustos = preferencias();
    ajustesDyn.innerHTML = `<div class="dos"><fieldset><legend>Sonido de los juegos</legend><p>Ahora está <b>${partida.sound !== false ? 'encendido' : 'apagado'}</b>.</p><a class="btn ${partida.sound !== false ? 'gris' : 'verde-b'}" href="ajustes.html?accion=sonido&v=${partida.sound !== false ? '0' : '1'}">${partida.sound !== false ? 'Apagar sonido' : 'Encender sonido'}</a></fieldset><fieldset><legend>Letra y movimiento</legend><form action="ajustes.html" method="get"><input type="hidden" name="accion" value="pref"><p class="fila"><label><input type="radio" name="letra" value="normal"${!gustos.letra || gustos.letra === 'normal' ? ' checked' : ''}> Normal</label><label><input type="radio" name="letra" value="grande"${gustos.letra === 'grande' ? ' checked' : ''}> Grande</label><label><input type="radio" name="letra" value="enorme"${gustos.letra === 'enorme' ? ' checked' : ''}> Enorme</label></p><p><label><input type="checkbox" name="quieto" value="1"${gustos.quieto ? ' checked' : ''}> Menos movimiento (sin marquesinas ni brincos)</label><input type="hidden" name="quieto" value="0"></p><button class="chico azul">Guardar</button></form></fieldset></div><fieldset><legend>Copia de tu partida en un archivo</legend><p class="fila"><button class="azul" id="exportar">Descargar mi partida</button> <label for="importar">o cargar una copia (.json):</label> <input type="file" id="importar" accept="application/json,.json"></p><p class="nota">Cargar una copia reemplaza la partida actual de <b>${escapa(nombreDeCuenta)}</b>.</p></fieldset>${dondeViveTuPartida()}`;
    busca('#exportar').addEventListener('click', () => {
      const texto = `mitopia-${nombreDeCuenta.replace(/[^\w-]+/g, '_')}-${claveDelDia()}.json`;
      const contenido = JSON.stringify(
        {
          mitopia: 'partida',
          v: DATOS.ver,
          nick: nombreDeCuenta,
          fecha: new Date().toISOString(),
          estado: partida,
        },
        null,
        1,
      );
      if (window.MitopiaApp && MitopiaApp.guardarArchivo) {
        MitopiaApp.guardarArchivo(texto, contenido);
        return;
      }
      const archivo = new Blob([contenido], {
        type: 'application/json',
      });
      const enlace = document.createElement('a');
      enlace.href = URL.createObjectURL(archivo);
      enlace.download = texto;
      cuerpo.appendChild(enlace);
      enlace.click();
      setTimeout(() => {
        URL.revokeObjectURL(enlace.href);
        enlace.remove();
      }, 1000);
    });
    busca('#importar').addEventListener('change', evento => {
      const fil = evento.target.files[0];
      if (fil) {
        if (fil.size > 4000000) {
          avisoDeLaPagina('Ese archivo es demasiado grande.', true);
          return;
        }
        const lector = new FileReader();
        lector.onload = () => {
          restauraDesdeTexto(lector.result);
        };
        lector.readAsText(fil);
      }
    });
  }
}

export function ponAjustesDeNoche() {
  const ajustesDyn = busca('#ajustes-dyn');
  if (ajustesDyn) {
    const gustos = preferencias();
    const noche = gustos.noche || 'auto';
    busca('fieldset', ajustesDyn).insertAdjacentHTML('afterend', '');
    ajustesDyn.insertAdjacentHTML(
      'afterbegin',
      `<fieldset><legend>Modo noche y datos</legend><form action="ajustes.html" method="get" class="fila"><input type="hidden" name="accion" value="pref"><label>Modo noche: <select name="noche"><option value="auto"${noche === 'auto' ? ' selected' : ''}>Automático (de 8 p. m. a 6 a. m.)</option><option value="si"${noche === 'si' ? ' selected' : ''}>Siempre</option><option value="no"${noche === 'no' ? ' selected' : ''}>Nunca</option></select></label><input type="hidden" name="ahorro" value="0"><label><input type="checkbox" name="ahorro" value="1"${gustos.ahorro ? ' checked' : ''}> Ahorrar datos (sin fondos ilustrados)</label><button class="chico azul">Guardar</button></form></fieldset>`,
    );
  }
}

export function ponAjustesDeSonido() {
  const ajustesDyn = busca('#ajustes-dyn');
  if (ajustesDyn) {
    const gustos = preferencias();
    function casilla(clave, suClave) {
      return `<input type="hidden" name="${clave}" value="0"><label><input type="checkbox" name="${clave}" value="1"${(clave === 'ambiente' ? gustos[clave] === true : gustos[clave] !== false) ? ' checked' : ''}> ${suClave}</label>`;
    }
    ajustesDyn.insertAdjacentHTML(
      'afterbegin',
      `<fieldset><legend>Sonido y compañía</legend><form action="ajustes.html" method="get" class="fila"><input type="hidden" name="accion" value="pref">${casilla('sonido', 'Sonidos de botones y compras')}${casilla('ambiente', 'Ambiente de cada lugar')}${casilla('comp', 'Que mi Mitpet me acompañe en todas las páginas')}${casilla('sucesos', 'Sucesos sorpresa mientras paseo')}<button class="chico azul">Guardar</button></form><p class="nota">El sonido empieza con tu primer toque en cada página (los navegadores no dejan sonar antes).</p></fieldset>`,
    );
  }
}

export function ponAjustesDeVista() {
  const ajustesDyn = busca('#ajustes-dyn');
  if (ajustesDyn) {
    const gustos = preferencias();
    const dens = gustos.dens || 'comoda';
    ajustesDyn.insertAdjacentHTML(
      'afterbegin',
      `<fieldset><legend>Vista</legend><form action="ajustes.html" method="get" class="fila"><input type="hidden" name="accion" value="pref"><label>Tarjetas: <select name="dens">${[
        ['comoda', 'Cómodas'],
        ['compacta', 'Compactas'],
        ['lista', 'En lista'],
      ]
        .map(cada => `<option value="${cada[0]}"${dens === cada[0] ? ' selected' : ''}>${cada[1]}</option>`)
        .join(
          '',
        )}</select></label><input type="hidden" name="contraste" value="0"><label><input type="checkbox" name="contraste" value="1"${gustos.contraste ? ' checked' : ''}> Alto contraste</label><button class="chico azul">Guardar</button></form></fieldset>`,
    );
  }
}

export function ponAjusteParaDaltonismo() {
  const formFila = busca('#ajustes-dyn fieldset form.fila');
  if (formFila && !busca('[name=dalton]', formFila)) {
    busca('button', formFila).insertAdjacentHTML(
      'beforebegin',
      `<input type="hidden" name="dalton" value="0"><label><input type="checkbox" name="dalton" value="1"${preferencias().dalton ? ' checked' : ''}> Colores para daltonismo</label>`,
    );
  }
}

export function ponAjustesDeComodidad() {
  const formFila = busca('#ajustes-dyn fieldset form.fila');
  const gustos = preferencias();
  const ajustesDyn = busca('#ajustes-dyn');
  if (formFila && !busca('[name=espacio]', formFila)) {
    function prende(clave, boton) {
      return `<input type="hidden" name="${clave}" value="0"><label><input type="checkbox" name="${clave}" value="1"${gustos[clave] ? ' checked' : ''}> ${boton}</label>`;
    }
    busca('button', formFila).insertAdjacentHTML(
      'beforebegin',
      prende('espacio', 'Más espacio entre líneas') +
        prende('facil', 'Letra de fácil lectura') +
        prende('luci', 'Noche de luciérnagas') +
        prende('unamano', 'Modo de una mano') +
        prende('acento', 'Acento del color de mi Mitpet'),
    );
  }
  if (ajustesDyn && !busca('#emblema-ed')) {
    const emblema = clasico().emblema || {
      f: 'escudo',
      c: COLORES_DE_EMBLEMA[0],
      g: 'huella',
    };
    function marca(lista, boton, hace) {
      return lista
        .map(uno => `<option value="${uno}"${uno === boton ? ' selected' : ''}>${hace ? hace(uno) : uno}</option>`)
        .join('');
    }
    const lista = ['Rosa', 'Coral', 'Mandarina', 'Sol', 'Lima', 'Menta', 'Turquesa', 'Cielo', 'Añil', 'Lavanda', 'Uva'];
    ajustesDyn.insertAdjacentHTML(
      'beforeend',
      `<fieldset id="emblema-ed"><legend>Tu emblema</legend><form class="fila" action="ajustes.html" method="get"><input type="hidden" name="accion" value="emblema">${emblemaDe(emblema, 44)}<label>Forma <select name="f">${marca(
        Object.keys(FORMAS_DE_EMBLEMA),
        emblema.f,
        clave =>
          ({
            escudo: 'Escudo',
            circulo: 'Círculo',
            hoja: 'Hoja',
            estrella: 'Estrella',
          })[clave],
      )}</select></label><label>Color <select name="c">${marca(COLORES_DE_EMBLEMA, emblema.c, boton => lista[COLORES_DE_EMBLEMA.indexOf(boton)])}</select></label><label>Figura <select name="g">${marca(SIGNOS_DE_EMBLEMA, emblema.g, boton => boton.charAt(0).toUpperCase() + boton.slice(1))}</select></label><button class="btn chico" type="submit">Guardar emblema</button></form></fieldset>`,
    );
  }
}
