// Mitopía · pociones: la alacena.
//
// Lo que quien juega tiene para el caldero (aguas, frutos, tesoros, utensilios) y lo que ya sabe (recetas, apuntes, rango), y
// lo que se gasta y se guarda en cada paso. No pinta nada: lo usan el caldero y las demás páginas de las pociones.
//
// Se guarda en `clasico.pociones` (ver portal/src/pociones/estado.js). Lo que escribe este archivo:
//   recetas, hechas, dosis, ollas, posos, rep   lo que se logró;
//   notas     { poción (o «agua:tierra»): { agua|fruto|tesoro: { valor: 1 si es ese, 0 si no } } }, los apuntes;
//   mezcla    { id, pieza, utensilio }, la que ya se pagó y falta remover (así no se pierde al salir de la página);
//   pistas    { d }, el día de la última pista gratis; ruda: { d }, el día del último objeto que prestó Doña Ruda.
(function (tesoros) {
  'use strict';

  // Lo que Doña Ruda presta de su botica: una cosa distinta cada día, para quien no tiene un tesoro de esa familia. Como es
  // de la casa, no trae la dosis de más que da un tesoro de la tierra del agua.
  const DE_LA_CASA = {
    relojes: 'El reloj cucú de la Botica', alas: 'Unas alas de papel picado', mochilas: 'La canasta del mandado', luces: 'Una veladora',
    guias: 'Los lentes de Doña Ruda', instrumentos: 'Una sonaja', defensas: 'La tapa de la olla', juguetes: 'Un trompo de madera',
    abrigos: 'El rebozo de Doña Ruda', oficios: 'El mortero de la casa', joyas: 'Un prendedor de plata',
  };
  const PRESTADO = 'de-la-casa';
  const LA_PRIMERA = 'ofrenda';                // con esta se enseña a usar el caldero: su agua y su pan son de regalo
  const PRIMER_PRESTAMO = 'luces';
  const PREMIO_POR_LOS_CUENTOS = 25000;
  const EPILOGO = 'todas';                     // así se guarda el último cuento, que no es de una tierra
  const EXPERIENCIA = { nueva: 15, otra: 4 };
  const PARTES = ['agua', 'fruto', 'tesoro'];

  tesoros.alacena = function (portal, base, publicado) {
    const { recetario, libro, papeles } = publicado, { pociones } = portal;
    const recetas = libro.RECETAS, porId = new Map(recetas.map((receta) => [receta.id, receta]));
    const comunes = recetas.filter(({ clase }) => clase !== 'elixir');
    const lee = () => pociones.lee(), escribe = () => pociones.cuaderno();

    // ------------------------------------------------------------ lo que ya sabe

    const laConoce = (id) => Boolean((lee().recetas || {})[id]);
    const conocidas = () => recetas.filter(({ id }) => laConoce(id));
    const rango = () => recetario.rangoDe(lee().rep | 0);
    const abierto = (clase) => recetario.cuadernoAbierto(clase, conocidas().length, rango());
    const sirven = () => comunes.filter(({ clase }) => abierto(clase));
    /** ¿Dura unas horas o unos días? A las de un momento no les sirve medirlas bien. */
    const seMide = (id) => typeof pociones.ficha(id).dura === 'number';
    const vecesHecha = (id) => (lee().hechas || {})[id] | 0;

    /** Donde se apunta lo que no va con ninguna de las pociones de un agua. */
    const delAgua = (tierra) => `agua:${tierra}`;
    /** Lo apuntado de una parte de un acertijo (o de un agua): 1 si ya se sabe que es ese, 0 si ya se descartó, undefined si no se ha probado. */
    const nota = (id, parte, valor) => (((lee().notas || {})[id] || {})[parte] || {})[valor];
    /** Lo que ya se confirmó de esa parte, o ''. */
    function confirmado(id, parte) {
      const suyas = ((lee().notas || {})[id] || {})[parte] || {};
      return Object.keys(suyas).find((valor) => suyas[valor] === 1) || '';
    }
    function apunta(id, parte, valor, es) {
      const suyo = escribe();
      if (!suyo.notas || typeof suyo.notas !== 'object') suyo.notas = {};
      const deEsa = suyo.notas[id] = suyo.notas[id] || {};
      (deEsa[parte] = deEsa[parte] || {})[valor] = es ? 1 : 0;
    }

    // ------------------------------------------------------------ lo que tiene

    const elCatalogo = () => portal.datos.com;
    const nombreDelFruto = (id) => (elCatalogo()[id] || ['?'])[0];
    const cuantosFrutos = (id) => (portal.partida().inv || {})[id] | 0;
    const frutos = () => Object.keys(portal.partida().inv || {}).filter((id) => cuantosFrutos(id) > 0 && elCatalogo()[id])
      .map((id) => ({ id, nombre: nombreDelFruto(id), cuantos: cuantosFrutos(id) })).sort((uno, otro) => uno.nombre.localeCompare(otro.nombre, 'es'));

    /** Lo que Doña Ruda presta hoy, como la ficha de un tesoro. Mientras no se haya hecho ninguna poción, una luz. */
    function prestado() {
      const claves = Object.keys(DE_LA_CASA);
      const familia = conocidas().length ? claves[base.numeroDe(`ruda${portal.hoy()}`) % claves.length] : PRIMER_PRESTAMO;
      return { id: PRESTADO, nombre: DE_LA_CASA[familia], familia, tierra: PRESTADO, nivel: 1, rareza: 'Te lo presta Doña Ruda' };
    }
    const impideElTesoro = (ficha) => (ficha.id !== PRESTADO ? base.ocupada(ficha.id) : (lee().ruda || {}).d === portal.hoy() ? 'hoy ya te lo prestó' : '');
    const tesoro = (id) => (id === PRESTADO ? prestado() : base.pieza(id));
    const losTesoros = () => [prestado(), ...base.mias()];
    const utensilios = () => base.mias().filter(papeles.utensilioDe);

    /** Lo que suma un utensilio: { dosis, dura: por ciento que duran de más, descansa: ¿descansa el tesoro? }. */
    function conUtensilio(ficha) {
      const mejor = papeles.mejoraLaPocion({ dosis: 0, dura: 100, descansa: true }, ficha ? [ficha] : []);
      return { dosis: mejor.dosis, dura: mejor.dura - 100, descansa: mejor.descansa };
    }

    /** El mejor tesoro a la mano para una receta: de la tierra del agua si hay, y de los más comunes, para no cansar a los raros. */
    function elMejorPara({ familia, tierra }) {
      const da = (ficha) => (ficha.tierra === tierra || !ficha.tierra ? 0 : 1);
      return losTesoros().filter((ficha) => ficha.familia === familia && !impideElTesoro(ficha))
        .sort((una, otra) => da(una) - da(otra) || una.nivel - otra.nivel)[0] || null;
    }

    /** Lo que falta para preparar una receta que ya se sabe: ['agua', 'fruto', 'tesoro'] o, si es un elixir, sus pociones y la reliquia. */
    function loQueFalta(receta) {
      if (receta.clase === 'elixir') {
        return [...receta.pociones.filter((id) => !pociones.dosis(id)), ...(base.tengo(receta.reliquia) && !base.ocupada(receta.reliquia) ? [] : [receta.reliquia])];
      }
      return [pociones.frascos(receta.tierra) ? '' : 'agua', cuantosFrutos(receta.fruto) ? '' : 'fruto', elMejorPara(receta) ? '' : 'tesoro'].filter(Boolean);
    }

    /** La tierra del agua que hoy da una dosis más. */
    function aguaViva() {
      const tierras = Object.keys(pociones.aguas());
      return tierras[base.numeroDe(`agua${portal.hoy()}`) % tierras.length];
    }

    // ------------------------------------------------------------ los calderos

    /** Cada caldero: hasta cuándo se enfría (0 si está listo). */
    function calderos(ahora = Date.now()) {
      const { ollas = [] } = lee();
      return Array.from({ length: recetario.cuantosCalderos(rango()) }, (_, lugar) => (ollas[lugar] > ahora ? ollas[lugar] : 0));
    }
    const hayCaldero = () => calderos().includes(0);

    const manana = () => new Date().setHours(24, 0, 0, 0);
    function descansa(id) {
      base.guardado().descanso[id] = manana();
    }

    // ------------------------------------------------------------ probar y preparar

    /**
     * Echa una mezcla al caldero: { agua, fruto, tesoro: id, utensilio: id } o { elixir: id, utensilio }. Si es la receta, cobra
     * y la deja lista para remover; si no, se va el fruto y queda un poso. `elegida`: el id del acertijo que se resuelve, si hay.
     * Devuelve { receta, respuesta: { agua, fruto, tesoro }, sale, nadaDeEso: ¿ni el fruto ni el tesoro van con esa agua? }.
     */
    function prueba(mezcla, elegida) {
      const suyo = escribe();
      if (mezcla.elixir) {
        const receta = porId.get(mezcla.elixir);
        receta.pociones.forEach((id) => {
          suyo.dosis[id].shift();
          if (!suyo.dosis[id].length) delete suyo.dosis[id];
        });
        descansa(receta.reliquia);
        suyo.mezcla = { id: receta.id, pieza: receta.reliquia, utensilio: mezcla.utensilio || '' };
        portal.guarda();
        return { receta, respuesta: { agua: true, fruto: true, tesoro: true }, sale: true, nadaDeEso: false };
      }
      const ficha = tesoro(mezcla.tesoro), echado = { agua: mezcla.agua, fruto: mezcla.fruto, tesoro: ficha };
      const receta = recetario.recetaQueBusca(sirven(), echado, elegida ? porId.get(elegida) : null);
      const respuesta = recetario.compara(receta, echado), sale = recetario.aciertos(respuesta) === PARTES.length;
      const nadaDeEso = !elegida && !respuesta.fruto && !respuesta.tesoro;
      const { inv } = portal.partida(), quedan = cuantosFrutos(mezcla.fruto) - 1;
      if (quedan > 0) inv[mezcla.fruto] = quedan;
      else delete inv[mezcla.fruto];
      // Si nada va con esa agua, se apunta en ella y no en un acertijo: decir en cuál sería regalar la mitad de la respuesta.
      const donde = nadaDeEso ? delAgua(mezcla.agua) : receta.id;
      if (!nadaDeEso) apunta(donde, 'agua', mezcla.agua, respuesta.agua);
      apunta(donde, 'fruto', mezcla.fruto, respuesta.fruto);
      apunta(donde, 'tesoro', ficha.familia, respuesta.tesoro);
      if (sale) {
        const utensilio = mezcla.utensilio ? base.pieza(mezcla.utensilio) : null;
        suyo.aguas[mezcla.agua].n--;
        if (ficha.id === PRESTADO) suyo.ruda = { d: portal.hoy() };
        else if (conUtensilio(utensilio).descansa) descansa(ficha.id);
        suyo.mezcla = { id: receta.id, pieza: ficha.id, utensilio: mezcla.utensilio || '' };
      } else suyo.posos++;
      portal.guarda();
      return { receta, respuesta, sale, nadaDeEso };
    }

    /** La mezcla que se quedó a medias, o null. */
    function pendiente() {
      const { mezcla } = lee();
      return mezcla && porId.has(mezcla.id) ? { ...mezcla, receta: porId.get(mezcla.id) } : null;
    }

    /**
     * La poción quedó: guarda sus dosis y todo lo que se gana con ella. Devuelve { receta, partes: [[cuántas, por qué]], total,
     * dura: por ciento de más, nueva, gala, cuento: la tierra que completó o '', rango: el que se alcanzó o null, avisos }.
     */
    function embotella(exacto) {
      const { receta, pieza, utensilio } = pendiente(), suyo = escribe(), antes = rango();
      const mejora = conUtensilio(utensilio ? base.pieza(utensilio) : null), delPrestamo = pieza === PRESTADO ? prestado() : base.pieza(pieza);
      const { partes, total } = recetario.dosisDe(receta, { tesoro: delPrestamo || { tierra: PRESTADO }, exacto, caldero: mejora.dosis, agua: aguaViva(), rango: antes });
      const nueva = !laConoce(receta.id);
      suyo.dosis[receta.id] = [...(suyo.dosis[receta.id] || []), ...Array(total).fill(mejora.dura)];
      suyo.hechas[receta.id] = vecesHecha(receta.id) + 1;
      if (nueva) {
        suyo.recetas[receta.id] = portal.hoy();
        suyo.rep += recetario.REPUTACION.descubre;
        if (suyo.notas) delete suyo.notas[receta.id];
        portal.diario(`Preparé por primera vez ${receta.nombre} en la Botica de Doña Ruda.`);
      }
      const libre = calderos().indexOf(0), ahora = rango();
      suyo.ollas[Math.max(0, libre)] = Date.now() + recetario.loQueSeEnfria(ahora);
      delete suyo.mezcla;
      const avisos = portal.experiencia(nueva ? EXPERIENCIA.nueva : EXPERIENCIA.otra);
      portal.guarda();
      return {
        receta, partes, total, dura: seMide(receta.id) ? mejora.dura : 0, nueva, gala: vecesHecha(receta.id) === recetario.VECES_PARA_LA_GALA,
        cuento: nueva && puedeOir(receta.tierra) ? receta.tierra : '', rango: ahora > antes ? recetario.RANGOS[ahora] : null, avisos,
      };
    }

    // ------------------------------------------------------------ las pistas

    /** La siguiente parte de un acertijo que se puede preguntar, o '' si ya se sabe todo. */
    const loQueSigue = (id) => recetario.PISTAS.find((parte) => !confirmado(id, parte)) || '';
    const laPistaEsGratis = () => recetario.pistaGratis(rango()) && (lee().pistas || {}).d !== portal.hoy();

    /** Doña Ruda dice una parte de la receta. Devuelve { parte, valor }, o null si no alcanza. */
    function pidePista(id) {
      const parte = loQueSigue(id), receta = porId.get(id), gratis = laPistaEsGratis();
      if (!parte || (!gratis && portal.partida().coins < recetario.PRECIO_DE_PISTA)) return null;
      const valor = { agua: receta.tierra, tesoro: receta.familia, fruto: receta.fruto }[parte];
      if (gratis) escribe().pistas = { d: portal.hoy() };
      apunta(id, parte, valor, true);
      if (gratis) portal.guarda();
      else {
        portal.paga(-recetario.PRECIO_DE_PISTA);
        portal.guarda();
      }
      return { parte, valor };
    }

    // ------------------------------------------------------------ los cuentos

    const deLaTierra = (tierra) => comunes.filter((receta) => receta.tierra === tierra);
    const completa = (tierra) => deLaTierra(tierra).every(({ id }) => laConoce(id));
    const yaLoOyo = (tierra) => Boolean((lee().cuentos || {})[tierra]);
    const puedeOir = (tierra) => (tierra === EPILOGO ? Object.keys(pociones.aguas()).every((una) => completa(una) && yaLoOyo(una)) : completa(tierra));
    /** Apunta que ya se oyó un cuento; el último trae un premio. Devuelve los Mitopuntos que dio. */
    function oye(tierra) {
      if (yaLoOyo(tierra) || !puedeOir(tierra)) return 0;
      escribe().cuentos[tierra] = portal.hoy();
      const premio = tierra === EPILOGO ? PREMIO_POR_LOS_CUENTOS : 0;
      if (premio) portal.paga(premio);
      portal.guarda();
      return premio;
    }

    // ------------------------------------------------------------ la consulta

    /** Quién viene hoy: se cura con lo que ya se sabía ayer (recetario.js, pacientesDe). */
    function pacientes() {
      const hoy = portal.hoy(), deAntes = conocidas().filter(({ id }) => lee().recetas[id] !== hoy).map(({ id }) => id);
      return recetario.pacientesDe(portal.azar(`consulta${hoy}`), pociones.vecinos, recetas, deAntes);
    }
    /** Cómo va la fila de hoy, un renglón por quien ya pasó. */
    const comoVaLaFila = () => ((lee().consulta || {}).d === portal.hoy() ? lee().consulta.l : []);
    /** A quién le toca: el primero al que no se ha terminado de atender. */
    function turnoEnLaFila() {
      const va = comoVaLaFila(), abierto = va.findIndex(({ ok }) => ok === undefined);
      return abierto < 0 ? va.length : abierto;
    }

    // ------------------------------------------------------------ la bienvenida

    const esNuevo = () => !lee().bienvenida && !conocidas().length;
    /** El primer frasco y el pan para la primera poción. */
    function recibe() {
      const suyo = escribe(), { tierra, fruto } = porId.get(LA_PRIMERA), { inv } = portal.partida();
      const { n = 0, d = '' } = suyo.aguas[tierra] || {};
      suyo.bienvenida = 1;
      suyo.aguas[tierra] = { n: Math.min(pociones.frascosPorTierra, n + 1), d };
      inv[fruto] = (inv[fruto] | 0) + 1;
      apunta(LA_PRIMERA, 'agua', tierra, true);
      portal.guarda();
      return LA_PRIMERA;
    }

    return {
      EPILOGO, PRESTADO, recetas, comunes, receta: (id) => porId.get(id),
      laConoce, conocidas, rango, abierto, sirven, seMide, vecesHecha, delAgua, nota, confirmado,
      nombreDelFruto, cuantosFrutos, frutos, prestado, impideElTesoro, tesoro, losTesoros, utensilios, conUtensilio, elMejorPara, loQueFalta, aguaViva,
      calderos, hayCaldero, prueba, pendiente, embotella,
      loQueSigue, laPistaEsGratis, pidePista, deLaTierra, completa, yaLoOyo, puedeOir, oye, pacientes, comoVaLaFila, turnoEnLaFila, esNuevo, recibe,
    };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
