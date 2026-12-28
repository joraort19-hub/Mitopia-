// Mitopía · pociones: las reglas del caldero.
//
// Una receta son tres cosas: el AGUA de una tierra, un FRUTO (una comida) y un TESORO (cualquier objeto de la familia
// correcta, que se presta). Aquí está cómo se compara una mezcla con una receta, cuántas dosis salen, cómo se remueve cada
// clase, qué se gana en la Botica y a quién le toca consulta. No pinta nada: lo usan las cuatro páginas de las pociones.
//
// Las recetas, los acertijos y los cuentos llegan en libro.js, que se arma con herramientas/pociones/datos/.
(function (tesoros) {
  'use strict';

  const HORA = 3600000;

  // Las seis clases. `abre`: cuántas pociones hay que descubrir para que Doña Ruda enseñe ese cuaderno; `trazo`: el signo
  // de la clase (24 × 24), el mismo que se dibuja en la espuma del caldero.
  const CLASES = [
    { clave: 'remedio', nombre: 'Remedio', plural: 'Remedios', para: 'curan y cuidan a un Mitpet', abre: 0, color: '#d93a4e',
      trazo: 'M12 21C5.5 16 2.5 12.4 2.5 8.6A5 5 0 0 1 12 6.4a5 5 0 0 1 9.5 2.2c0 3.8-3 7.4-9.5 12.4z' },
    { clave: 'filtro', nombre: 'Filtro de amistad', plural: 'Filtros de amistad', para: 'acercan a un Mitpet contigo y despiertan su talento', abre: 2, color: '#c93f86',
      trazo: 'M12 11.5c3.6 0 6.5 3 6.5 6 0 2-1.4 3.3-3.3 3.3-1.2 0-2-.6-3.2-.6s-2 .6-3.2.6c-1.9 0-3.3-1.3-3.3-3.3 0-3 2.9-6 6.5-6zM5 8.2a2.1 2.6 0 1 1 0 5.2 2.1 2.6 0 0 1 0-5.2zm14 0a2.1 2.6 0 1 1 0 5.2 2.1 2.6 0 0 1 0-5.2zM9 3.2a2.1 2.8 0 1 1 0 5.6 2.1 2.8 0 0 1 0-5.6zm6 0a2.1 2.8 0 1 1 0 5.6 2.1 2.8 0 0 1 0-5.6z' },
    { clave: 'tonico', nombre: 'Tónico de viaje', plural: 'Tónicos de viaje', para: 'ayudan en las expediciones y en las nueve tierras', abre: 5, color: '#1f7f4c',
      trazo: 'M12 2.5 21 12h-5v9H8v-9H3z' },
    { clave: 'brebaje', nombre: 'Brebaje de oficio', plural: 'Brebajes de oficio', para: 'sirven en tiendas, Banco, Cocina y Jardín', abre: 9, color: '#8f6206',
      trazo: 'M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm0 3.4a6.1 6.1 0 1 0 0 12.2 6.1 6.1 0 0 0 0-12.2zM12 8l1.2 2.7 2.9.3-2.2 2 .6 2.9-2.5-1.5-2.5 1.5.6-2.9-2.2-2 2.9-.3z' },
    { clave: 'esencia', nombre: 'Esencia de sorpresa', plural: 'Esencias de sorpresa', para: 'repiten lo que solo se puede una vez al día', abre: 14, color: '#6f45c9',
      trazo: 'M12 2l2.9 6.4 7 .8-5.2 4.7 1.4 6.9L12 17.3l-6.1 3.5 1.4-6.9L2.1 9.2l7-.8z' },
    { clave: 'elixir', nombre: 'Gran Elixir', plural: 'Grandes Elixires', para: 'se hacen con tres pociones terminadas y una reliquia', abre: Infinity, color: '#a35a00',
      trazo: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1.5h2v4h-2zM11 18.5h2v4h-2zM1.5 11h4v2h-4zM18.5 11h4v2h-4zM3.9 5.3l1.4-1.4 2.8 2.8-1.4 1.4zM15.9 17.3l1.4-1.4 2.8 2.8-1.4 1.4zM5.3 20.1l-1.4-1.4 2.8-2.8 1.4 1.4zM17.3 8.1l-1.4-1.4 2.8-2.8 1.4 1.4z' },
  ];
  const claseDe = (clave) => CLASES.find((clase) => clase.clave === clave);

  // Lo que sabe hacer quien trabaja en la Botica, según su reputación. Se gana descubriendo pociones y curando pacientes.
  const RANGOS = [
    { desde: 0, nombre: 'Aprendiz', da: 'Un caldero cada 4 horas.' },
    { desde: 8, nombre: 'Ayudante', da: 'Una pista gratis al día.' },
    { desde: 30, nombre: 'Alquimista', da: 'El cuaderno de los Grandes Elixires, y el caldero se enfría en 3 horas.' },
    { desde: 90, nombre: 'Gran alquimista', da: 'Un segundo caldero.' },
    { desde: 200, nombre: 'Leyenda del caldero', da: 'Una dosis más en cada poción.' },
  ];
  const AYUDANTE = 1, ALQUIMISTA = 2, GRAN_ALQUIMISTA = 3, LEYENDA = 4;
  const REPUTACION = { descubre: 2, cura: 2, curaTarde: 1 };

  const rangoDe = (reputacion) => RANGOS.filter(({ desde }) => reputacion >= desde).length - 1;
  const cuantosCalderos = (rango) => (rango >= GRAN_ALQUIMISTA ? 2 : 1);
  const loQueSeEnfria = (rango) => (rango >= ALQUIMISTA ? 3 : 4) * HORA;
  const pistaGratis = (rango) => rango >= AYUDANTE;

  /** ¿Ya está abierto el cuaderno de esa clase? `descubiertas` son las pociones que ya se saben hacer. */
  function cuadernoAbierto(clave, descubiertas, rango) {
    return clave === 'elixir' ? rango >= ALQUIMISTA : descubiertas >= claseDe(clave).abre;
  }

  // ------------------------------------------------------------ la mezcla

  /** Qué acertó una mezcla ({ agua: tierra, fruto: comida, tesoro: ficha de la pieza }) de una receta. */
  function compara(receta, { agua, fruto, tesoro }) {
    return { agua: agua === receta.tierra, fruto: fruto === receta.fruto, tesoro: tesoro.familia === receta.familia };
  }
  const aciertos = (respuesta) => ['agua', 'fruto', 'tesoro'].filter((parte) => respuesta[parte]).length;

  /**
   * La receta con la que se compara una mezcla: la del acertijo que se está resolviendo o, si se mezcla a ver qué sale, la
   * que más se le parece entre las cinco de la tierra del agua (`sirven` son las recetas de los cuadernos abiertos).
   */
  function recetaQueBusca(sirven, mezcla, elegida) {
    if (elegida) return elegida;
    const suyas = sirven.filter((receta) => receta.tierra === mezcla.agua);
    return suyas.reduce((mejor, receta) => (!mejor || aciertos(compara(receta, mezcla)) > aciertos(compara(mejor, mezcla)) ? receta : mejor), null);
  }

  const DOSIS_A_LO_MAS = 5;

  /**
   * Las dosis que salen y de dónde: [[cuántas, por qué]]. `agua`: la tierra del agua viva de hoy; `caldero`, lo que suma el
   * utensilio (0, 1 o 2).
   */
  function dosisDe(receta, { tesoro, exacto, caldero = 0, agua = '', rango = 0 }) {
    const partes = [[1, 'Por la poción']];
    if (receta.tierra && (!tesoro.tierra || tesoro.tierra === receta.tierra)) partes.push([1, tesoro.tierra ? 'El tesoro es de la tierra del agua' : 'El tesoro es de todas las tierras']);
    if (exacto) partes.push([1, 'La soltaste en su punto']);
    if (caldero) partes.push([caldero, 'Por tu caldero']);
    if (receta.tierra && receta.tierra === agua) partes.push([1, 'Con el agua viva de hoy']);
    if (rango >= LEYENDA) partes.push([1, 'Por ser Leyenda del caldero']);
    return { partes, total: Math.min(DOSIS_A_LO_MAS, partes.reduce((suma, [cuantas]) => suma + cuantas, 0)) };
  }

  // ------------------------------------------------------------ remover

  const HORARIO = 1, AL_REVES = -1;

  // Cómo se remueve cada clase. `lado`: hacia dónde; `vueltas`: las que pide; `ritmo`: vueltas por segundo que le gustan;
  // `cambia`: en qué partes del camino suena la campana y hay que girar al otro lado; `salpica`: más rápido no avanza.
  const RITMOS = {
    remedio: { lado: HORARIO, vueltas: 5, ritmo: [0.4, 1.4], dice: 'Parejito, como las manecillas del reloj.' },
    filtro: { lado: AL_REVES, vueltas: 5, ritmo: [0.4, 1.4], dice: 'Al revés del reloj: los recuerdos se buscan hacia atrás.' },
    tonico: { lado: HORARIO, vueltas: 8, ritmo: [1, 3], dice: 'Rápido y sin miedo. Es para salir corriendo.' },
    brebaje: { lado: HORARIO, vueltas: 6, ritmo: [0.4, 1.6], cambia: [0.25, 0.5, 0.75], dice: 'Cuando suene la campana, cambia de lado.' },
    esencia: { lado: HORARIO, vueltas: 3, ritmo: [0.1, 0.55], salpica: true, dice: 'Despacito. Si la apuras, salpica y no avanza.' },
  };
  const TOLERANCIA = 0.06;                   // qué tan cerca del punto cuenta como exacto
  const YA_ES = 0.85, SE_PASO = 1.35;        // desde dónde se puede soltar, y dónde el caldero se cansa de esperar
  const VUELTA = Math.PI * 2;
  const DE_UN_ELIXIR = 0.45;                 // la parte de sus vueltas que lleva cada una de sus tres pociones

  /**
   * Lo que toca hacer en ese momento: { clase, lado, ritmo, vueltas, salpica }. `clases` trae la de la poción o, si es un
   * elixir, las de sus tres pociones: se remueven una tras otra.
   */
  function loQueToca(clases, avance) {
    const cual = Math.min(clases.length - 1, Math.floor(avance * clases.length)), clase = clases[cual];
    const { lado, vueltas, cambia = [], ...resto } = RITMOS[clase], suyo = avance * clases.length - cual;
    const vecesQueCambia = cambia.filter((parte) => suyo >= parte).length;
    return { ...resto, clase, lado: vecesQueCambia % 2 ? -lado : lado, vueltas: clases.length > 1 ? vueltas * DE_UN_ELIXIR : vueltas };
  }

  /**
   * Un paso de cucharón: `giro` en radianes (positivo, como el reloj) en `segundos`. Devuelve { avance, bien: ¿va hacia el lado
   * que toca?, salpica, lento, cambio: ¿acaba de sonar la campana? }.
   */
  function remueve(clases, avance, giro, segundos) {
    const toca = loQueToca(clases, avance), [lento, rapido] = toca.ritmo, vueltas = Math.abs(giro) / VUELTA, ritmo = segundos > 0 ? vueltas / segundos : 0;
    const bien = !vueltas || Math.sign(giro) === toca.lado, salpica = Boolean(toca.salpica) && ritmo > rapido;
    if (!bien || salpica) return { avance, bien, salpica, lento: false, cambio: false };
    const rinde = ritmo > rapido ? rapido / ritmo : 1;       // más rápido de lo que le gusta, no se adelanta
    const nuevo = avance + (vueltas * rinde) / (toca.vueltas * clases.length);
    return { avance: nuevo, bien, salpica: false, lento: vueltas > 0 && ritmo < lento, cambio: loQueToca(clases, nuevo).lado !== toca.lado };
  }

  /** Cómo quedó al soltar el cucharón: 'falta' (sigue removiendo), 'exacto' o 'listo'. */
  const alSoltar = (avance) => (avance < YA_ES ? 'falta' : Math.abs(avance - 1) <= TOLERANCIA ? 'exacto' : 'listo');

  // ------------------------------------------------------------ las pistas

  const PRECIO_DE_PISTA = 2000;
  const PISTAS = ['agua', 'tesoro', 'fruto'];

  // ------------------------------------------------------------ la consulta

  const PACIENTES = 3, OPCIONES = 5, INTENTOS = 2;
  const PARA_CONSULTAR = 3;                  // las pociones que hay que saber hacer para atender
  const PAGA = { remedio: 3000, filtro: 3500, tonico: 4000, brebaje: 4500, esencia: 5000 };

  function baraja(azar, lista) {
    return lista.map((cada) => [azar(), cada]).sort((una, otra) => una[0] - otra[0]).map(([, cada]) => cada);
  }

  /**
   * Quién viene hoy: [{ quien, receta: id, opciones: [ids] }]. Se quejan de algo que se cura con una receta que ya se conocía
   * ayer, para que la fila no cambie a media jornada. Las demás opciones también son de las que ya se saben (si no, el mostrador
   * enseñaría las que faltan por descubrir), con las que más se le parecen.
   */
  function pacientesDe(azar, vecinos, recetas, conocidas) {
    const sabe = recetas.filter((receta) => receta.queja && conocidas.includes(receta.id));
    if (sabe.length < PARA_CONSULTAR) return [];
    const quejas = baraja(azar, sabe).slice(0, PACIENTES);
    return baraja(azar, vecinos).slice(0, PACIENTES).map((quien, turno) => {
      const receta = quejas[turno], otras = baraja(azar, sabe.filter((una) => una.id !== receta.id));
      const parecidas = otras.filter((una) => una.clase === receta.clase).slice(0, 2);
      const resto = otras.filter((una) => !parecidas.includes(una)).slice(0, OPCIONES - 1 - parecidas.length);
      return { quien, receta: receta.id, opciones: baraja(azar, [receta, ...parecidas, ...resto]).map(({ id }) => id) };
    });
  }

  const VECES_PARA_LA_GALA = 3;              // las veces que hay que hacer una poción para que estrene su frasco de gala

  const reglas = {
    CLASES, claseDe, RANGOS, ALQUIMISTA, REPUTACION, rangoDe, cuantosCalderos, loQueSeEnfria, pistaGratis, cuadernoAbierto,
    compara, aciertos, recetaQueBusca, DOSIS_A_LO_MAS, dosisDe,
    RITMOS, HORARIO, AL_REVES, TOLERANCIA, YA_ES, SE_PASO, loQueToca, remueve, alSoltar,
    PRECIO_DE_PISTA, PISTAS, PACIENTES, OPCIONES, INTENTOS, PARA_CONSULTAR, PAGA, pacientesDe, VECES_PARA_LA_GALA,
  };
  tesoros.recetario = () => reglas;
  tesoros.recetario.reglas = reglas;
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
