/* Qué pinta cada página (por el `data-pagina` de su <body>, en orden) y lo que se pone en todas. */
import { ponLaPrueba } from './cuenta/prueba.js';
import { ofreceALosDeLaVisita, ofreceGuardarlo } from './cuenta/visita.js';
import { laCampana } from './copa/en-el-mundo.js';
import { pintaEntrar } from './cuenta/entrar.js';
import { pintaAvatares } from './cuenta/avatares.js';
import { pintaPasaporte, ponLaCredencial } from './cuenta/pasaporte.js';
import {
  pintaAjustes,
  ponAjusteParaDaltonismo,
  ponAjustesDeComodidad,
  ponAjustesDeNoche,
  ponAjustesDeSonido,
  ponAjustesDeVista,
} from './cuenta/preferencias.js';
import { ponTusConteos } from './cuenta/tus-conteos.js';
import { llenaLaPila, pintaBanco, ponLaGraficaDelBanco } from './economia/banco.js';
import { pintaCuriosidades, ponRecuerdosEnElPasaporte } from './economia/curiosidades.js';
import { pintaAmbulante } from './economia/ambulante.js';
import { pintaRueda, ponLosSignosDeLaRueda } from './economia/rueda.js';
import { pintaCodice } from './economia/surtido.js';
import {
  pintaCajaFuerte,
  pintaGaleria,
  pintaTienda,
  pintaTiendaAlmacen,
  pintaTiendaCaja,
  pintaTiendaEditar,
  pintaTiendaExistencias,
  pintaTiendaVentas,
  ponElLetreroDeLaTienda,
  ponVistaPrevia,
} from './economia/tienda-propia.js';
import { pintaTiendas } from './economia/tiendas.js';
import { pintaClubes } from './enlinea/clubes.js';
import { ponLaEstatuaPublica } from './enlinea/estatuas.js';
import { atiendeALaFamilia, pintaFamilia } from './enlinea/familia.js';
import { conectaElMundo } from './enlinea/mundo.js';
import { pintaTorneo } from './enlinea/torneo.js';
import { pintaTrueques } from './enlinea/trueques.js';
import { pintaAventura } from './juegos/aventura.js';
import { pintaJuego, pintaJuegos } from './juegos/puente.js';
import { pintaBuscar, pintaLasRamasDelSitio } from './marco/buscador.js';
import { ensenaLaCartaDeHoy } from './mitpet/cartas.js';
import { anotaLaEspecieVista } from './mitpet/especies.js';
import { pintaExpediciones } from './mitpet/expediciones.js';
import {
  pintaAdoptar,
  pintaCriatura,
  pintaCriaturas,
  pintaElAguaDeLaPiscina,
  pintaLaVidaDelMitpet,
  pintaPiscina,
  ponLaConvivencia,
} from './mitpet/fichas.js';
import { ponLosTrucos } from './mitpet/retrato.js';
import { pintaElVinculo } from './mitpet/vinculo.js';
import { pintaAlbum } from './mundo/coleccion.js';
import { pintaEncargos } from './mundo/encargos.js';
import { pintaHallazgos } from './mundo/hallazgos.js';
import { cuelgaLoTuyo } from './mundo/arbol-por-dentro.js';
import { acercaElCentro, pintaArbol, pintaElDiaEnElCentro } from './mundo/isla.js';
import { ponElCieloDeHoy } from './mundo/cielo-de-hoy.js';
import { ambientaLaTierra } from './mundo/mapas.js';
import { pintaMirador } from './mundo/mirador.js';
import { pintaMisterio } from './mundo/misterio.js';
import { esperaLosSucesos } from './mundo/sucesos.js';
import { ponElMapaDelTesoro } from './mundo/tesoro-enterrado.js';
import { pintaLoDeHoyPorAqui } from './mundo/por-aqui.js';
import { ponElSecretoDelDia } from './mundo/tierras.js';
import { vistelaTierra } from './mundo/fiesta-aqui.js';
import { pintaElMundoVivo, pintaMundo } from './mundo/vivo.js';
import { pantallaDeArranque } from './marco/adornos.js';
import { respondeALosGestos } from './marco/gestos.js';
import {
  ambientaLaPagina,
  animaLaPagina,
  muestraLosAvisosPendientes,
  ponAvisosYGuia,
  ponElEncargo,
  ponLuzYVitrinas,
  ponMotivosYComida,
  ponTablasYRotulos,
} from './nucleo/pasos.js';
import { pintaBiblioteca } from './paginas/biblioteca.js';
import { pintaCielo } from './paginas/cielo.js';
import { eligeLosIngredientes, pintaCocina } from './paginas/cocina.js';
import {
  pintaAdviento,
  pintaCalendario,
  pintaComedor,
  pintaDiarias,
  pintaDonaciones,
  pintaLasMordidas,
  pintaPinata,
  pintaPlatillo,
  pintaRegalo,
} from './paginas/diarias.js';
import { pintaCuaderno } from './paginas/cuaderno.js';
import { pintaColorear, pintaFondos, pintaFoto, ponLaPoseSentada, ponLasVistas } from './paginas/foto.js';
import { ponInsigniasEnElPasaporte, ponInsigniasEnLogros, ponInsigniasEnMisiones } from './paginas/insignias.js';
import { pintaEstampas } from './paginas/estampas.js';
import { pintaInstalar } from './paginas/instalar.js';
import { pintaJardin } from './paginas/jardin.js';
import { pintaElResumenDelMando, pintaLaRespuestaAlToque, pintaLasVitales, pintaMando } from './paginas/mando.js';
import { pintaLogros, pintaMisiones, pintaSabores } from './paginas/misiones.js';
import { pintaLaMochilaConFiltros, pintaMochila } from './paginas/mochila.js';
import { pintaElSalon, pintaLosRetratosDelSalon, pintaRecords } from './paginas/records.js';
import { pintaLasReliquias } from './paginas/reliquias.js';
import { pintaPortada } from './portada/portada.js';
import { animaElSorbo, ponLaTiraDePociones } from './pociones/tira.js';
import { ponElRetratoDeFamilia } from './viajeros/retrato-de-familia.js';

export const PAGINAS = {
  portada: [pintaPortada, ofreceGuardarlo, ofreceALosDeLaVisita],
  criaturas: [pintaCriaturas, ponElRetratoDeFamilia, ofreceALosDeLaVisita],
  adoptar: [pintaAdoptar],
  mochila: [pintaMochila, pintaLaMochilaConFiltros],
  fuente: [pintaPiscina, pintaElAguaDeLaPiscina],
  banco: [pintaBanco, llenaLaPila, ponLaGraficaDelBanco],
  regalo: [pintaRegalo],
  juegos: [pintaJuegos],
  aventura: [pintaAventura],
  juego: [pintaJuego],
  diarias: [pintaDiarias],
  rueda: [pintaRueda, ponLosSignosDeLaRueda],
  comedor: [pintaComedor],
  platillo: [pintaPlatillo, pintaLasMordidas],
  adviento: [pintaAdviento],
  avatares: [pintaAvatares],
  records: [pintaRecords, pintaElSalon, pintaLosRetratosDelSalon],
  tiendas: [pintaTiendas],
  ambulante: [pintaAmbulante],
  tienda: [pintaTienda, ponElLetreroDeLaTienda],
  'tienda-editar': [pintaTiendaEditar, ponVistaPrevia],
  'tienda-existencias': [pintaTiendaExistencias],
  'tienda-caja': [pintaTiendaCaja],
  'tienda-ventas': [pintaTiendaVentas],
  'tienda-almacen': [pintaTiendaAlmacen],
  'caja-fuerte': [pintaCajaFuerte],
  galeria: [pintaGaleria],
  ajustes: [
    pintaAjustes,
    ponAjustesDeNoche,
    ponAjustesDeSonido,
    ponAjustesDeVista,
    ponAjusteParaDaltonismo,
    ponAjustesDeComodidad,
    ponTusConteos,
  ],
  privacidad: [ponTusConteos],
  entrar: [pintaEntrar],
  mando: [pintaMando, pintaElResumenDelMando, pintaLasVitales, pintaLaRespuestaAlToque],
  criatura: [pintaCriatura, pintaLaVidaDelMitpet, ponLosTrucos, ponLaConvivencia, pintaElVinculo, ofreceGuardarlo],
  donaciones: [pintaDonaciones],
  buscar: [pintaBuscar],
  pasaporte: [pintaPasaporte, ponRecuerdosEnElPasaporte, ponLaCredencial, ponInsigniasEnElPasaporte],
  cielo: [pintaCielo],
  isla: [ponElSecretoDelDia, pintaElDiaEnElCentro, ponElMapaDelTesoro, acercaElCentro],
  especies: [anotaLaEspecieVista],
  album: [pintaAlbum, ponLaEstatuaPublica],
  estampas: [pintaEstampas],
  cuaderno: [pintaCuaderno],
  jardin: [pintaJardin],
  cocina: [pintaCocina, eligeLosIngredientes],
  foto: [pintaFoto, ponLaPoseSentada, ponLasVistas],
  pinata: [pintaPinata],
  arbol: [cuelgaLoTuyo, pintaArbol],
  mirador: [pintaMirador],
  curiosidades: [pintaCuriosidades],
  biblioteca: [pintaBiblioteca],
  colorear: [pintaColorear],
  fondos: [pintaFondos],
  calendario: [pintaCalendario],
  sitio: [pintaLasRamasDelSitio],
  misiones: [pintaMisiones, ponInsigniasEnMisiones],
  logros: [pintaLogros, ponInsigniasEnLogros],
  sabores: [pintaSabores],
  expediciones: [pintaExpediciones],
  encargos: [pintaEncargos],
  hallazgos: [pintaHallazgos],
  torneo: [pintaTorneo],
  trueques: [pintaTrueques],
  familia: [pintaFamilia],
  misterio: [pintaMisterio, pintaLasReliquias],
  mundo: [pintaMundo],
  clubes: [pintaClubes],
  instalar: [pintaInstalar],
  codice: [pintaCodice],
};

export const EN_TODAS = [
  animaLaPagina,
  ambientaLaPagina,
  ponElEncargo,
  ponAvisosYGuia,
  pantallaDeArranque,
  ponMotivosYComida,
  ponLuzYVitrinas,
  ponTablasYRotulos,
  respondeALosGestos,
  muestraLosAvisosPendientes,
  ensenaLaCartaDeHoy,
  ambientaLaTierra,
  ponElCieloDeHoy,
  atiendeALaFamilia,
  laCampana,
  pintaElMundoVivo,
  pintaLoDeHoyPorAqui,
  vistelaTierra,
  ponLaTiraDePociones,
  animaElSorbo,
  conectaElMundo,
  esperaLosSucesos,
  ponLaPrueba,
];
