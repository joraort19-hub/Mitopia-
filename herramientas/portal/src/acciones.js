/* Lo que se puede hacer en Mitopía: cada `?accion=…` de una dirección con la función que la hace, lo que se revisa antes
   y lo que sigue si salió bien. Una acción que no está en estas tablas no existe. */
import { apuntaElCuidado, apuntaEnElDiario } from './cuenta/diario.js';
import { cambiaElAvatar } from './cuenta/avatares.js';
import { cambiaElMarco } from './cuenta/marcos.js';
import { guardaElEmblema } from './cuenta/pasaporte.js';
import { guardaLasPreferencias } from './cuenta/preferencias.js';
import { saleDeLaCuenta } from './cuenta/sesion.js';
import { dejaALosDeLaVisita, olvidaLaVisita, traeALosDeLaVisita } from './cuenta/visita.js';
import { cobraLosIntereses, deposita, retira } from './economia/banco.js';
import { abreUnCofre, compraUnaCuriosidad } from './economia/curiosidades.js';
import { giraLaRueda } from './economia/rueda.js';
import {
  almacenRapido,
  ampliaLaTienda,
  compraleAUnJugador,
  cuelgaEnLaGaleria,
  guardaLaTienda,
  ponLosPrecios,
  retiraLaCaja,
  sacaDeLaCajaFuerte,
  sacaDelMostrador,
} from './economia/tienda-propia.js';
import { compraAlVendedor } from './economia/ambulante.js';
import { anotaLaCompraRegional, compra, entregaElEncargo } from './economia/tiendas.js';
import { daMeGusta } from './marco/me-gusta.js';
import { pideTuEstatua } from './enlinea/estatuas.js';
import { guardaEnElMundo } from './enlinea/mundo.js';
import { pideLaVueltaEnSuPagina } from './enlinea/rueda.js';
import { recuerdaLoQueComio } from './marco/adornos.js';
import { cambiaElSonido } from './marco/barra.js';
import { llenaConComidaEspecial } from './mitpet/cuidados.js';
import { noEstaEnCasa, saleDeExpedicion } from './mitpet/expediciones.js';
import {
  adopta,
  cambiaDeCompania,
  cuentaElCuidado,
  cuida,
  daDeComer,
  lavaElColor,
  pinta,
  reaccionaALaComida,
  reaccionaAlCuidado,
  recuerdaElPincel,
  recuerdaLoUltimo,
  renombra,
} from './mitpet/fichas.js';
import { estrechaElVinculoAlComer, estrechaElVinculoAlCuidar } from './mitpet/vinculo.js';
import { cobraLaColeccion, usaElTitulo } from './mundo/coleccion.js';
import { cuentaLoCocinado, cuentaLoComprado, empiezaElEncargo } from './mundo/encargos.js';
import { daFamaPorElHallazgo } from './mundo/fama.js';
import { celebraLaFiesta } from './mundo/fiestas.js';
import { encuentraElSecreto } from './mundo/hallazgos.js';
import {
  buscaEnLaPlaya,
  comeElFruto,
  cuelgaUnListon,
  descuelgaElListon,
  miraEnElRincon,
  pideAlManantial,
} from './mundo/isla.js';
import { plantaLaSemilla, resuelveElCapitulo } from './mundo/misterio.js';
import { pideUnDeseo } from './mundo/noches.js';
import { daAlgoDeMas, excava } from './mundo/tesoro-enterrado.js';
import { completaLaVitrina, descubreElSecreto, recogeElHuevo } from './mundo/tierras.js';
import { saludaAlViajero } from './mundo/vivo.js';
import { cocina } from './paginas/cocina.js';
import {
  abreLaPuertaDeHoy,
  anotaLaMordida,
  dona,
  recogeElRegalo,
  rompeLaPinata,
  tomaDelArbol,
  tomaUnPedazo,
} from './paginas/diarias.js';
import { usaLaPieza } from './paginas/jardin-piezas.js';
import { abonaConPosos, cosecha, siembra } from './paginas/jardin.js';
import {
  mandaAviso,
  mandaBazar,
  mandaBloquear,
  mandaDesbloqueo,
  mandaMonedas,
  mandaPerdona,
  mandaRegalo,
} from './paginas/mando.js';
import { anotaElSabor, anotaLoCocinado, anotaLoComprado } from './paginas/misiones.js';
import { llenaUnFrasco } from './pociones/aguas.js';
import { usaLaPocion } from './pociones/usa.js';

export const ACCIONES = {
  salir: {
    hace: saleDeLaCuenta,
  },
  traer: {
    hace: traeALosDeLaVisita,
  },
  dejar: {
    hace: dejaALosDeLaVisita,
  },
  olvida: {
    hace: olvidaLaVisita,
  },
  pocion: {
    hace: usaLaPocion,
  },
  agua: {
    hace: llenaUnFrasco,
  },
  adoptar: {
    hace: adopta,
    siSaleBien: [recuerdaLoUltimo, apuntaEnElDiario],
  },
  activa: {
    hace: cambiaDeCompania,
  },
  renombrar: {
    hace: renombra,
  },
  cuidar: {
    antes: [noEstaEnCasa],
    hace: cuida,
    siSaleBien: [reaccionaAlCuidado, recuerdaLoUltimo, apuntaElCuidado, cuentaElCuidado, estrechaElVinculoAlCuidar],
  },
  comer: {
    antes: [noEstaEnCasa],
    hace: daDeComer,
    siSaleBien: [
      reaccionaALaComida,
      recuerdaLoUltimo,
      apuntaEnElDiario,
      recuerdaLoQueComio,
      anotaElSabor,
      estrechaElVinculoAlComer,
      llenaConComidaEspecial,
    ],
  },
  comprar: {
    hace: compra,
    siSaleBien: [recuerdaLoUltimo, apuntaEnElDiario, anotaLaCompraRegional, anotaLoComprado, cuentaLoComprado],
  },
  pintar: {
    hace: pinta,
    siSaleBien: [recuerdaElPincel, recuerdaLoUltimo, apuntaEnElDiario],
  },
  lavar: {
    hace: lavaElColor,
  },
  depositar: {
    hace: deposita,
  },
  retirar: {
    hace: retira,
  },
  intereses: {
    hace: cobraLosIntereses,
  },
  regalo: {
    hace: recogeElRegalo,
  },
  sonido: {
    hace: cambiaElSonido,
  },
  megusta: {
    hace: daMeGusta,
  },
  rueda: {
    antes: [pideLaVueltaEnSuPagina],
    hace: giraLaRueda,
  },
  platillo: {
    hace: tomaUnPedazo,
    siSaleBien: [anotaLaMordida],
  },
  donar: {
    hace: dona,
  },
  tomar: {
    hace: tomaDelArbol,
  },
  adviento: {
    hace: abreLaPuertaDeHoy,
  },
  avatar: {
    hace: cambiaElAvatar,
  },
  marco: {
    hace: cambiaElMarco,
  },
  tienda_guardar: {
    hace: guardaLaTienda,
  },
  tienda_ampliar: {
    hace: ampliaLaTienda,
  },
  tienda_precios: {
    hace: ponLosPrecios,
  },
  tienda_sacar: {
    hace: sacaDelMostrador,
  },
  tienda_retirar: {
    hace: retiraLaCaja,
  },
  almacen: {
    hace: almacenRapido,
  },
  cf_sacar: {
    hace: sacaDeLaCajaFuerte,
  },
  galeria: {
    hace: cuelgaEnLaGaleria,
  },
  comprar_jugador: {
    hace: compraleAUnJugador,
  },
  huevo: {
    hace: recogeElHuevo,
    siSaleBien: [apuntaEnElDiario, completaLaVitrina],
  },
  encargo: {
    hace: entregaElEncargo,
  },
  ambulante: {
    hace: compraAlVendedor,
  },
  secreto: {
    hace: descubreElSecreto,
  },
  sembrar: {
    hace: siembra,
  },
  cosechar: {
    hace: cosecha,
    siSaleBien: [daAlgoDeMas],
  },
  jardin_usa: {
    hace: usaLaPieza,
  },
  jardin_posos: {
    hace: abonaConPosos,
  },
  cocinar: {
    hace: cocina,
    siSaleBien: [anotaLoCocinado, cuentaLoCocinado],
  },
  pinata: {
    hace: rompeLaPinata,
  },
  fruto: {
    hace: comeElFruto,
    siSaleBien: [daAlgoDeMas],
  },
  manantial: {
    hace: pideAlManantial,
    siSaleBien: [daAlgoDeMas],
  },
  playa: {
    hace: buscaEnLaPlaya,
    siSaleBien: [daAlgoDeMas],
  },
  rincon: {
    hace: miraEnElRincon,
    siSaleBien: [daAlgoDeMas],
  },
  liston: {
    hace: cuelgaUnListon,
  },
  liston_quita: {
    hace: descuelgaElListon,
  },
  cosa_compra: {
    hace: compraUnaCuriosidad,
  },
  cosa_usa: {
    hace: abreUnCofre,
  },
  excavar: {
    hace: excava,
  },
  emblema: {
    hace: guardaElEmblema,
  },
  expedicion: {
    hace: saleDeExpedicion,
  },
  cadena: {
    hace: empiezaElEncargo,
  },
  hallazgo: {
    hace: encuentraElSecreto,
    siSaleBien: [daFamaPorElHallazgo],
  },
  visita240: {
    antes: [guardaEnElMundo],
    hace: saludaAlViajero,
  },
  estrella240: {
    antes: [guardaEnElMundo],
    hace: pideUnDeseo,
  },
  fiesta240: {
    antes: [guardaEnElMundo],
    hace: celebraLaFiesta,
  },
  misterio240: {
    antes: [guardaEnElMundo],
    hace: resuelveElCapitulo,
  },
  plantar240: {
    antes: [guardaEnElMundo],
    hace: plantaLaSemilla,
  },
  coleccion240: {
    antes: [guardaEnElMundo],
    hace: cobraLaColeccion,
  },
  titulo240: {
    antes: [guardaEnElMundo],
    hace: usaElTitulo,
  },
  estatua241: {
    antes: [guardaEnElMundo],
    hace: pideTuEstatua,
  },
};

/* La que no pasa por la partida: guarda lo que se elige en Ajustes. */
export const SIN_PARTIDA = {
  pref: guardaLasPreferencias,
};

export const DE_MANDO = {
  adm_monedas: mandaMonedas,
  adm_bloquear: mandaBloquear,
  adm_desbloqueo: mandaDesbloqueo,
  adm_perdona: mandaPerdona,
  adm_bazar: mandaBazar,
  adm_regalo: mandaRegalo,
  adm_aviso: mandaAviso,
};
