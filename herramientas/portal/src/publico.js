/* Lo que el portal les presta a los demás archivos del sitio (en-linea.js, tesoros/, secretos/, biblia.js, borrar-cuenta.js).
   Lo que no está aquí es de adentro y puede cambiar sin avisar. */
import { medallonDeAvatar } from './cuenta/avatares.js';
import { CUENTA } from './cuenta/cuentas.js';
import { esAdmin, tieneLlaveDeMando } from './cuenta/sesion.js';
import { libro } from './economia/libro.js';
import { piezasEnVenta, surtido } from './economia/surtido.js';
import { retrato } from './mitpet/retrato.js';
import { avisoDeAccion, rincon } from './nucleo/avisos.js';
import { escribePartidaDe, firmaDe, leePartidaDe } from './partida/almacen.js';
import { icono } from './partida/objetos.js';
import { vistaAlAbrir } from './partida/partida.js';
import { conCalcomanias, ponLasCalcomanias } from './viajeros/calcomanias.js';
import { loQueSeComparte } from './viajeros/tarjeta.js';

export function publica() {
  /* Los objetos de colección con uso: la maleta de expedición, los sueños del Mitpet, los rincones donde despierta cada
     pieza, el Duelo de tesoros, las botellas al mar, las cápsulas del tiempo y la bitácora de las piezas legendarias.
  
     Aquí va solo lo que hace falta en todas las páginas: cuánto más vale una pieza por lo que ha vivido, la limpieza
     de las marcas de las piezas que ya no son tuyas y quién pide qué. Lo demás vive en la carpeta tesoros/ del sitio
     (fuente: herramientas/tesoros/recursos/tesoros/) y se descarga solo en las páginas que lo usan. */

  /* La señal de que este sitio ya da uso a los objetos de colección: existe en todas las páginas desde que corre el
     portal. Los módulos de la carpeta tesoros/ se cuelgan de este mismo nombre cuando se descargan. */
  window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {};

  /* Los secretos de los interiores: cada ilustración cuenta la historia de su lugar y esconde un secreto en uno de sus
     detalles. Aquí va solo lo que hace falta en todas las páginas: qué lugares tienen historia, los títulos que se ganan
     al completar cada tierra y la puerta por la que los módulos usan el portal. Lo demás vive en la carpeta secretos/ del
     sitio (fuente: herramientas/secretos/recursos/secretos/) y se descarga solo donde hace falta. */

  /* La señal de que este sitio ya tiene secretos en sus interiores: existe en todas las páginas desde que corre el portal. */
  window.MITOPIA_SECRETOS = window.MITOPIA_SECRETOS || {};
  window.MITOPIA_CUENTA = CUENTA;
  window.MITOPIA_SURTIDO = surtido;
  /* Lo que usan los demás archivos (en-linea.js, tesoros/) para poner algo en el rincón. */
  window.MITOPIA_AVISOS = {
    mensaje: function (elemento, opciones) {
      rincon().mensaje(elemento, opciones);
    },
    quita: function (elemento) {
      rincon().quita(elemento);
    },
    base: function () {
      return rincon().base();
    },
    cuandoSeDesocupe: function (accion) {
      rincon().cuandoSeDesocupe(accion);
    },
    lugarDelAviso: function () {
      return avisoDeAccion().lugar();
    },
  };
  window.MITOPIA_CLASICA = {
    retrato: retrato,
    ico: icono,
    existencias: piezasEnVenta,
    firma: firmaDe,
    tarjeta: loQueSeComparte,
    medallon: medallonDeAvatar,
    calcomanias: { enTexto: conCalcomanias, pon: ponLasCalcomanias },
    lee: function (id) {
      return leePartidaDe(id);
    },
    escribe: function (id, suPartida) {
      return escribePartidaDe(id, suPartida);
    },
    admin: function () {
      try {
        return esAdmin();
      } catch (error) {
        return false;
      }
    },
    llave: function () {
      try {
        return tieneLlaveDeMando();
      } catch (error) {
        return false;
      }
    },
    alAbrir: function () {
      return Math.max(0, vistaAlAbrir);
    },
    anota: libro,
  };
}
