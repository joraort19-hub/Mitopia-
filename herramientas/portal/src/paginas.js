/* Qué pinta cada página (por el `data-pagina` de su <body>, en orden) y lo que se pone en todas. */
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
import { pintaRueda, ponLosSignosDeLaRueda } from './economia/ruedas.js';
import { pintaBiblia } from './economia/surtido.js';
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
import { pintaReabastecimiento, pintaTiendas } from './economia/tiendas.js';
import { pintaClubes } from './enlinea/clubes.js';
import { ponLaEstatuaPublica } from './enlinea/estatuas.js';
import { atiendeALaFamilia, pintaFamilia } from './enlinea/familia.js';
import { conectaElMundo } from './enlinea/mundo.js';
import { pintaTorneo } from './enlinea/torneo.js';
import { pintaTrueques } from './enlinea/trueques.js';
import { pintaAventura } from './juegos/aventura.js';
import { pintaJuego, pintaJuegos } from './juegos/puente.js';
import { pintaBuscar, pintaLasRamasDelSitio } from './marco/buscador.js';
import { ponBrillosYCartas } from './mitpet/cartas.js';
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
import { pintaColeccion } from './mundo/coleccion.js';
import { pintaEncargos } from './mundo/encargos.js';
import { pintaHallazgos } from './mundo/hallazgos.js';
import { acomodaElArbolNuevo } from './mundo/arbol-por-dentro.js';
import { pintaArbol, pintaElDiaEnElCentro } from './mundo/isla.js';
import { ponElCieloDeHoy } from './mundo/cielo-de-hoy.js';
import { ambientaLaTierra } from './mundo/mapas.js';
import { pintaMirador } from './mundo/mirador.js';
import { pintaMisterio } from './mundo/misterio.js';
import { ponLaMarcaDelTesoro } from './mundo/tesoro-enterrado.js';
import { ponElSecretoDelDia } from './mundo/tierras.js';
import { pintaElMundoVivo, pintaMundo } from './mundo/vivo.js';
import { pantallaDeArranque } from './marco/adornos.js';
import { respondeALosGestos } from './marco/gestos.js';
import {
  abreLaVentanaDeLaTienda,
  ambientaLaPagina,
  animaLaPagina,
  muestraLosAvisosPendientes,
  ponAvisosYGuia,
  ponEncargoYVendedor,
  ponLuzYVitrinas,
  ponMotivosYComida,
  ponTablasYRotulos,
} from './nucleo/pasos.js';
import { pintaAlbum } from './paginas/album.js';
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
  ponLaCasitaDeAdviento,
} from './paginas/diarias.js';
import { pintaColorear, pintaFondos, pintaFoto, ponLaPoseSentada, ponLasVistas } from './paginas/foto.js';
import { ponInsigniasEnElPasaporte, ponInsigniasEnLogros, ponInsigniasEnMisiones } from './paginas/insignias.js';
import { pintaInstalar } from './paginas/instalar.js';
import { pintaJardin } from './paginas/jardin.js';
import { pintaElResumenDelMando, pintaLaRespuestaAlToque, pintaLasVitales, pintaMando } from './paginas/mando.js';
import { pintaLogros, pintaMisiones, pintaSabores, ponLasMisionesEnDiarias } from './paginas/misiones.js';
import { pintaLaMochilaConFiltros, pintaMochila } from './paginas/mochila.js';
import { pintaCalculadora, pintaElSalon, pintaLosRetratosDelSalon, pintaRecords } from './paginas/records.js';
import { pintaLasReliquias } from './paginas/reliquias.js';
import { pintaCasa, pintaVecinos, pintaVisitas } from './paginas/vecinos.js';
import { pintaPortada } from './portada/portada.js';
import { ponElAguaEnElMapa } from './pociones/aguas.js';
import { animaElSorbo, ponLaTiraDePociones } from './pociones/tira.js';
import { pintaAlPersonaje } from './viajeros/personajes.js';
import { ponElRetratoDeFamilia } from './viajeros/retrato-de-familia.js';

export const PAGINAS = {
  portada: [pintaPortada],
  criaturas: [pintaCriaturas, ponElRetratoDeFamilia],
  adoptar: [pintaAdoptar],
  mochila: [pintaMochila, pintaLaMochilaConFiltros],
  fuente: [pintaPiscina, pintaElAguaDeLaPiscina],
  banco: [pintaBanco, llenaLaPila, ponLaGraficaDelBanco],
  regalo: [pintaRegalo],
  juegos: [pintaJuegos],
  aventura: [pintaAventura],
  juego: [pintaJuego],
  diarias: [pintaDiarias, ponLasMisionesEnDiarias],
  rueda: [pintaRueda, ponLosSignosDeLaRueda],
  comedor: [pintaComedor],
  platillo: [pintaPlatillo, pintaLasMordidas],
  adviento: [pintaAdviento, ponLaCasitaDeAdviento],
  avatares: [pintaAvatares],
  records: [pintaRecords, pintaElSalon, pintaLosRetratosDelSalon],
  calculadora: [pintaCalculadora],
  reabastecimiento: [pintaReabastecimiento],
  tiendas: [pintaTiendas],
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
  vecinos: [pintaVecinos],
  entrar: [pintaEntrar],
  mando: [pintaMando, pintaElResumenDelMando, pintaLasVitales, pintaLaRespuestaAlToque],
  criatura: [pintaCriatura, pintaLaVidaDelMitpet, ponLosTrucos, ponLaConvivencia, pintaElVinculo],
  donaciones: [pintaDonaciones],
  visitas: [pintaVisitas],
  buscar: [pintaBuscar],
  pasaporte: [pintaPasaporte, ponRecuerdosEnElPasaporte, ponLaCredencial, ponInsigniasEnElPasaporte],
  cielo: [pintaCielo],
  isla: [ponElSecretoDelDia, pintaElDiaEnElCentro, ponLaMarcaDelTesoro],
  especies: [anotaLaEspecieVista],
  album: [pintaAlbum],
  jardin: [pintaJardin],
  cocina: [pintaCocina, eligeLosIngredientes],
  foto: [pintaFoto, ponLaPoseSentada, ponLasVistas],
  pinata: [pintaPinata],
  casa: [pintaCasa],
  arbol: [acomodaElArbolNuevo, pintaArbol],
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
  coleccion: [pintaColeccion, ponLaEstatuaPublica],
  mundo: [pintaMundo],
  clubes: [pintaClubes],
  instalar: [pintaInstalar],
  biblia: [pintaBiblia],
};

export const EN_TODAS = [
  animaLaPagina,
  ambientaLaPagina,
  ponEncargoYVendedor,
  abreLaVentanaDeLaTienda,
  ponAvisosYGuia,
  pantallaDeArranque,
  ponMotivosYComida,
  ponLuzYVitrinas,
  ponTablasYRotulos,
  respondeALosGestos,
  muestraLosAvisosPendientes,
  ponBrillosYCartas,
  ambientaLaTierra,
  ponElCieloDeHoy,
  atiendeALaFamilia,
  laCampana,
  pintaElMundoVivo,
  pintaAlPersonaje,
  ponElAguaEnElMapa,
  ponLaTiraDePociones,
  animaElSorbo,
  conectaElMundo,
];
