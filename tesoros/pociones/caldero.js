// Mitopía · pociones: el caldero de la Botica (página pociones.html).
//
// Tres momentos: la mesa (se escoge un acertijo y se elige agua, fruto y tesoro), la respuesta del caldero (vapor, burbujas y
// canto: uno por cada cosa que acertó) y, si es la receta, remover hasta que el signo de la espuma se vea entero. Lo que se
// gasta y se guarda está en alacena.js; el dibujo del caldero, en olla.js; cómo se remueve, en remover.js.
(function (tesoros) {
  'use strict';

  const DE_LA_MESA = { colores: ['#8f7bd8', '#4a3a8a', '#d9c8ff'], nube: '#cdbcff', hervor: 0.25, vapor: 0.55 };
  const ENTRE_RESPUESTAS = 850;                // milisegundos entre una respuesta del caldero y la siguiente
  const CAE = 420;                             // lo que tarda cada cosa en caer
  const HUECOS = {
    agua: { nombre: 'Agua', vacio: 'De una de las nueve tierras' },
    fruto: { nombre: 'Fruto', vacio: 'Una comida de tu mochila' },
    tesoro: { nombre: 'Tesoro', vacio: 'Se presta, no se gasta' },
    utensilio: { nombre: 'Utensilio', vacio: 'Si quieres: mejora la poción' },
  };
  const SENALES = {
    agua: { si: 'El vapor sube derechito: esa es el agua.', no: 'El vapor se apaga: esa agua no es.' },
    fruto: { si: 'Burbujea contento: ese es el fruto.', no: 'Ni una burbuja: ese fruto no es.' },
    tesoro: { si: 'El caldero canta: es un tesoro de los que pide.', no: 'El caldero se queda callado: no es esa clase de tesoro.' },
  };
  const NOTAS = { agua: [392, 523], fruto: [523, 659], tesoro: [659, 988] };

  const espera = (milisegundos) => new Promise((lista) => { setTimeout(lista, milisegundos); });

  tesoros.caldero = function (portal, base, publicado) {
    const zona = portal.uno('#pociones-dyn');
    if (!zona) return true;
    const { recetario, alacena, trazos, lista, cuentos } = publicado, { escapa, pociones, tierras } = portal, quieto = portal.quieto();
    const aguas = pociones.aguas(), { CLASES, claseDe } = recetario;
    // Lo que hay en la mesa. `buscada`: la poción que se quiere (un acertijo, una receta que ya se sabe o un elixir).
    const mesa = { buscada: '', agua: '', fruto: '', tesoro: '', utensilio: '' };
    let cuaderno = 'remedio', ocupado = false;

    const buscada = () => (mesa.buscada ? alacena.receta(mesa.buscada) : null);
    const esElixir = () => Boolean(buscada() && buscada().clase === 'elixir');
    const enlaceDeTierra = (tierra) => `<a href="${portal.paginaDeTierra(tierra)}">${escapa(tierras[tierra])}</a>`;
    const suena = (notas) => {
      if (portal.sonido.ok() && portal.sonido.ctx()) notas.forEach((nota, lugar) => portal.sonido.nota(nota, lugar * 0.09, 0.6, 'sine', 0.09));
    };

    zona.innerHTML = '<div class="po-estado"></div><section class="po-escena" aria-label="El caldero"><div class="po-fondo" aria-hidden="true"></div><div class="po-izq"></div><div class="po-centro"><div class="po-olla"></div></div><div class="po-der"></div></section><div class="po-cuadernos"></div>';
    const [enEstado, enEscena, enIzq, enCentro, enOlla, enDer, enCuadernos] = ['.po-estado', '.po-escena', '.po-izq', '.po-centro', '.po-olla', '.po-der', '.po-cuadernos'].map((cual) => zona.querySelector(cual));
    const olla = publicado.olla.monta(enOlla, { quieto });
    olla.caldo(DE_LA_MESA);

    /** Trae a la vista la escena entera, si cabe; en un celular, desde la orilla de `parte` (el pergamino o la olla). */
    function mira(parte) {
      const cabe = enEscena.offsetHeight < window.innerHeight * 0.8;
      (cabe ? enEscena : parte).scrollIntoView({ block: cabe ? 'center' : 'start', behavior: quieto ? 'auto' : 'smooth' });
    }

    // ------------------------------------------------------------ el estado de la Botica

    function pintaEstado() {
      const rango = alacena.rango(), { nombre, da } = recetario.RANGOS[rango], sigue = recetario.RANGOS[rango + 1], { rep = 0, posos = 0 } = pociones.lee();
      const viva = alacena.aguaViva(), sabe = alacena.conocidas().length;
      const deCada = alacena.calderos().map((hasta) => (hasta ? `se enfría ${base.cuantoFalta(hasta - Date.now())} más` : 'listo'));
      enEstado.innerHTML = '<ul>' +
        `<li><b>${nombre}</b><span>${sigue ? `${rep} de ${sigue.desde} de reputación para ser ${sigue.nombre}` : `${rep} de reputación`}</span><small>${da}</small></li>` +
        `<li><b>${sabe} de ${alacena.recetas.length} pociones</b><span><a href="pocionario.html">Ver tu Pocionario</a></span></li>` +
        `<li class="po-viva" style="--agua:${aguas[viva].color}">${trazos.agua(viva, 38)}<b>Agua viva de hoy</b><span>${escapa(aguas[viva].nombre)}: da una dosis más</span></li>` +
        `<li><b>${deCada.length > 1 ? 'Tus calderos' : 'Tu caldero'}</b><span>${base.conMayuscula(base.enSerie(deCada))}</span>${posos ? `<small>Tienes ${posos === 1 ? 'un poso' : `${posos} posos`}: ${posos === 1 ? 'sirve' : 'sirven'} de abono en tu <a href="jardin.html">Jardín</a>.</small>` : ''}</li></ul>`;
    }

    // ------------------------------------------------------------ la mesa

    /** El pergamino de la izquierda: el acertijo o la receta que se está buscando. */
    function pintaPergamino() {
      const receta = buscada();
      if (!receta) {
        enIzq.innerHTML = `<div class="po-pergamino"><h2>¿Qué saldrá?</h2><p>Elige un acertijo de los cuadernos de abajo, o mezcla lo que quieras y mira qué contesta el caldero.</p></div>`;
        return;
      }
      const sabe = alacena.laConoce(receta.id), elixir = receta.clase === 'elixir', sigue = sabe || elixir ? '' : alacena.loQueSigue(receta.id);
      const gratis = sigue && alacena.laPistaEsGratis(), nombres = { agua: 'el agua', fruto: 'el fruto', tesoro: 'la clase de tesoro' };
      enIzq.innerHTML = `<div class="po-pergamino">${trazos.signo(receta.clase, 26)}` +
        `${sabe || elixir ? `<h2>${escapa(receta.nombre)}</h2><p>${escapa(receta.hace)}</p>` : `<h2>Un ${claseDe(receta.clase).nombre.toLowerCase()}</h2>${trazos.acertijo(receta)}`}` +
        `${sigue ? `<button type="button" class="chico po-pista"${gratis || portal.partida().coins >= recetario.PRECIO_DE_PISTA ? '' : ' disabled'}>Que Doña Ruda te diga ${nombres[sigue]} (${gratis ? 'hoy es gratis' : `${portal.numero(recetario.PRECIO_DE_PISTA)} MP`})</button>` : ''}` +
        '<button type="button" class="po-suelta">Mezclar sin acertijo</button></div>';
    }

    /** Cómo va un hueco: lo que tiene puesto y si los apuntes ya dicen algo de eso. */
    function hueco(parte) {
      const { nombre, vacio } = HUECOS[parte], valor = mesa[parte], receta = buscada();
      let dibujo = '', puesto = '', clave = valor;
      if (valor && parte === 'agua') [dibujo, puesto] = [trazos.agua(valor, 52), aguas[valor].nombre];
      else if (valor && parte === 'fruto') [dibujo, puesto] = [portal.comida(valor, 52), alacena.nombreDelFruto(valor)];
      else if (valor) {
        const ficha = parte === 'tesoro' ? alacena.tesoro(valor) : base.pieza(valor);
        [dibujo, puesto, clave] = [trazos.tesoro(ficha, 52), ficha.nombre, ficha.familia];
      }
      const marca = valor && receta && parte !== 'utensilio' && !alacena.laConoce(receta.id) ? { 1: ' si', 0: ' no' }[alacena.nota(receta.id, parte, clave)] || '' : '';
      return `<li><button type="button" class="po-hueco${valor ? ' puesto' : ''}${marca}" data-parte="${parte}"><span class="po-hueco-dibujo">${dibujo || `<i class="po-mas" aria-hidden="true"></i>`}</span><b>${nombre}</b><small>${escapa(puesto || vacio)}</small></button></li>`;
    }

    /** Por qué todavía no se puede echar la mezcla; '' si ya. */
    function porQueNo() {
      if (!alacena.hayCaldero()) return `Tu caldero se enfría. Le ${alacena.calderos().length > 1 ? 'falta al primero' : 'faltan'} ${base.cuantoFalta(Math.min(...alacena.calderos()) - Date.now())}.`;
      if (esElixir()) {
        const falta = alacena.loQueFalta(buscada());
        return falta.length ? 'Te falta algo de lo que pide.' : '';
      }
      const faltan = ['agua', 'fruto', 'tesoro'].filter((parte) => !mesa[parte]).map((parte) => HUECOS[parte].nombre.toLowerCase());
      if (faltan.length) return `Falta ${base.enSerie(faltan.map((cual) => (cual === 'agua' ? 'el agua' : `el ${cual}`)))}.`;
      if (!mesa.buscada && !alacena.sirven().some(({ tierra }) => tierra === mesa.agua)) return 'Con esa agua todavía no sabes qué buscar. Descubre más pociones para abrir otro cuaderno.';
      return '';
    }

    /** Lo de un elixir: sus tres pociones y su reliquia. */
    function delElixir(receta) {
      const reliquia = base.pieza(receta.reliquia), tengo = base.tengo(receta.reliquia), ocupada = tengo && base.ocupada(receta.reliquia);
      const donde = base.dondeSeConsigue(reliquia);
      return receta.pociones.map((id) => {
        const cuantas = pociones.dosis(id);
        return `<li class="po-hueco puesto ${cuantas ? 'si' : 'no'}"><span class="po-hueco-dibujo">${trazos.frasco(id, 52, { velado: !alacena.laConoce(id) })}</span><b>${alacena.laConoce(id) ? escapa(alacena.receta(id).nombre) : 'Una por descubrir'}</b><small>${cuantas ? `Tienes ${cuantas}` : 'Te falta una dosis'}</small></li>`;
      }).join('') + `<li class="po-hueco puesto ${tengo && !ocupada ? 'si' : 'no'}"><span class="po-hueco-dibujo">${portal.icono(receta.reliquia, 52)}</span><b>${escapa(reliquia.nombre)}</b><small>${ocupada ? escapa(base.conMayuscula(ocupada)) : tengo ? 'Se presta, no se gasta' : `Se consigue en ${donde.enlace ? `<a href="${donde.enlace}">${escapa(donde.texto)}</a>` : escapa(donde.texto)}`}</small></li>`;
    }

    function pintaMesa() {
      const razon = porQueNo(), receta = buscada(), elixir = esElixir();
      zona.dataset.momento = 'mesa';
      pintaPergamino();
      const conUtensilio = alacena.utensilios().length > 0;
      enDer.innerHTML = `<ul class="po-huecos${elixir || conUtensilio ? '' : ' de-tres'}">${elixir ? delElixir(receta) : ['agua', 'fruto', 'tesoro'].map(hueco).join('')}${conUtensilio ? hueco('utensilio') : ''}</ul>` +
        `<button type="button" class="verde-b po-echa"${razon ? ' disabled' : ''}>${receta && (alacena.laConoce(receta.id) || elixir) ? 'Preparar la poción' : 'Echar todo al caldero'}</button><p class="po-razon">${razon}</p>`;
      const color = mesa.agua ? aguas[mesa.agua].color : '';
      olla.caldo(color ? { ...DE_LA_MESA, colores: [color, DE_LA_MESA.colores[1], '#ffffff'], nube: color } : DE_LA_MESA);
    }

    // ------------------------------------------------------------ elegir

    const laNota = (parte, valor) => {
      const donde = mesa.buscada || (mesa.agua && parte !== 'agua' ? alacena.delAgua(mesa.agua) : '');
      return donde && !alacena.laConoce(donde) ? { 1: 'si', 0: 'no' }[alacena.nota(donde, parte, valor)] || '' : '';
    };
    const ELIGE = {
      agua: () => ({
        titulo: 'El agua', nota: 'Cada tierra tiene la suya. En su mapa brota un frasco al día.',
        filas: Object.keys(aguas).map((tierra) => {
          const n = pociones.frascos(tierra), viva = tierra === alacena.aguaViva();
          return { valor: tierra, dibujo: trazos.agua(tierra, 48), nombre: aguas[tierra].nombre, marca: laNota('agua', tierra), impide: n ? '' : 'No te queda ningún frasco.',
            dice: `${escapa(tierras[tierra])}${n ? `. Tienes ${n}` : ''}${viva ? '. <b>Hoy está viva: una dosis más</b>' : ''}` };
        }),
        antes: `<p class="po-donde">Para llenar un frasco, ve a ${base.enSerie(Object.keys(aguas).filter((tierra) => !pociones.frascos(tierra)).slice(0, 3).map(enlaceDeTierra)) || 'cualquiera de sus mapas'} y toca el frasquito que brilla.</p>`,
      }),
      fruto: () => ({
        titulo: 'El fruto', nota: 'Una comida de tu mochila. Se gasta, salga o no salga la poción.',
        filas: alacena.frutos().map(({ id, nombre, cuantos }) => ({ valor: id, dibujo: portal.comida(id, 48), nombre, dice: cuantos > 1 ? `Tienes ${cuantos}` : 'Tienes una', marca: laNota('fruto', id) })),
        vacio: 'Tu mochila no tiene comida. La hay en el <a href="mercado.html">Supermercado</a>, en la <a href="cocina.html">Cocina</a> y en tu <a href="jardin.html">Jardín</a>.',
      }),
      tesoro: () => ({
        titulo: 'El tesoro', nota: 'Cualquiera de esa familia sirve. No se gasta: descansa hasta mañana. Si es de la tierra del agua, sale una dosis más.',
        grupos: base.FAMILIAS.map(({ clave, nombre }) => ({ clave, nombre, dibujo: base.dibujo(clave) })),
        filas: alacena.losTesoros().map((ficha) => ({
          valor: ficha.id, dibujo: trazos.tesoro(ficha, 48), nombre: ficha.nombre, grupo: ficha.familia, marca: laNota('tesoro', ficha.familia), impide: escapa(base.conMayuscula(alacena.impideElTesoro(ficha))),
          dice: `${base.dibujo(ficha.familia, 14)} ${base.familia(ficha.familia).nombre}. ${ficha.id === alacena.PRESTADO ? 'Te lo presta Doña Ruda, por hoy' : ficha.tierra ? escapa(tierras[ficha.tierra]) : 'De todas las tierras'}`,
        })),
      }),
      utensilio: () => ({
        titulo: 'El utensilio', nota: 'No hace falta, pero ayuda. No se gasta ni se cansa.',
        filas: [...(mesa.utensilio ? [{ valor: '', dibujo: '<i class="po-mas" aria-hidden="true"></i>', nombre: 'Sin utensilio' }] : []), ...alacena.utensilios().map((ficha) => ({ valor: ficha.id, dibujo: portal.icono(ficha.id, 48), nombre: ficha.nombre, dice: loQueMejora(ficha) }))],
      }),
    };
    function loQueMejora(ficha) {
      const { dosis, dura, descansa } = alacena.conUtensilio(ficha);
      return dosis ? `${dosis === 1 ? 'Una dosis' : `${dosis} dosis`} más` : dura ? `Lo que dura, dura ${dura} % más` : descansa ? '' : 'Tu tesoro no se cansa: hoy mismo lo puedes usar otra vez';
    }
    function elige(parte) {
      lista.elige({ ...ELIGE[parte](), alElegir: (valor) => {
        mesa[parte] = valor;
        portal.sonido.fx('hoja');
        pintaMesa();
        const boton = enDer.querySelector(`[data-parte="${parte}"]`);
        if (boton) boton.focus();
      } });
    }

    /** Pone en la mesa una poción de los cuadernos: con lo que ya se sabe de ella y con lo que hay a la mano. */
    function busca(id) {
      const receta = alacena.receta(id), sabe = alacena.laConoce(id);
      Object.assign(mesa, { buscada: id, agua: '', fruto: '', tesoro: '' });
      if (receta.clase !== 'elixir') {
        const agua = sabe ? receta.tierra : alacena.confirmado(id, 'agua'), fruto = sabe ? receta.fruto : alacena.confirmado(id, 'fruto');
        const familia = sabe ? receta.familia : alacena.confirmado(id, 'tesoro'), pieza = familia && alacena.elMejorPara({ familia, tierra: agua });
        if (agua && pociones.frascos(agua)) mesa.agua = agua;
        if (fruto && alacena.cuantosFrutos(fruto)) mesa.fruto = fruto;
        if (pieza) mesa.tesoro = pieza.id;
      }
      pintaMesa();
      pintaCuadernos();
    }

    // ------------------------------------------------------------ los cuadernos

    /** Lo que ya se sabe de un acertijo, en una línea. */
    function apuntes(id) {
      const agua = alacena.confirmado(id, 'agua'), fruto = alacena.confirmado(id, 'fruto'), familia = alacena.confirmado(id, 'tesoro');
      const sabe = [agua && aguas[agua].nombre, fruto && alacena.nombreDelFruto(fruto), familia && base.familia(familia).nombre].filter(Boolean);
      return sabe.length ? `<p class="po-apuntes">Ya sabes: ${escapa(base.enSerie(sabe))}.</p>` : '';
    }
    /** Lo que falta para volver a hacer una que ya se sabe, con dónde se consigue. */
    function leFalta(receta) {
      const falta = alacena.loQueFalta(receta), donde = {
        agua: () => `agua ${escapa(portal.enFrase('de', receta.tierra))}`, fruto: () => `${escapa(base.enFrase(alacena.nombreDelFruto(receta.fruto)))} (${portal.vendenLaComida(receta.fruto) || 'se gana jugando'})`, tesoro: () => escapa(base.familia(receta.familia).una),
      };
      return falta.length ? `<p class="po-falta">Te falta ${base.enSerie(falta.map((parte) => donde[parte]()))}.</p>` : '<p class="po-hay">Tienes todo para hacerla.</p>';
    }
    function hoja(receta) {
      const { id } = receta, sabe = alacena.laConoce(id), elegida = mesa.buscada === id, dosis = pociones.dosis(id);
      if (receta.clase === 'elixir') {
        const listo = !alacena.loQueFalta(receta).length;
        return `<li class="po-hoja${elegida ? ' elegida' : ''}">${trazos.frasco(id, 72, { velado: !sabe })}<div><b class="ts-nombre">${escapa(receta.nombre)}</b><p>${escapa(receta.hace)}</p>${listo ? '<p class="po-hay">Tienes todo para hacerlo.</p>' : ''}</div><button type="button" class="chico po-busca" data-id="${id}"${elegida ? ' disabled' : ''}>${elegida ? 'En la mesa' : 'Ver qué pide'}</button></li>`;
      }
      return `<li class="po-hoja${elegida ? ' elegida' : ''}">${trazos.frasco(id, 72, { velado: !sabe, gala: trazos.conGala(id) })}<div>${sabe ? `<b class="ts-nombre">${escapa(receta.nombre)}</b><p>${escapa(receta.hace)}</p>${dosis ? `<p class="po-dosis">Tienes ${dosis === 1 ? 'una dosis' : `${dosis} dosis`}.</p>` : ''}${leFalta(receta)}` : trazos.acertijo(receta) + apuntes(id)}</div>` +
        `<button type="button" class="chico po-busca" data-id="${id}"${elegida ? ' disabled' : ''}>${elegida ? 'En la mesa' : sabe ? 'Hacer otra' : 'Buscarla'}</button></li>`;
    }
    function pintaCuadernos() {
      const sabe = alacena.conocidas().length, clase = claseDe(cuaderno), abierto = alacena.abierto(cuaderno);
      const suyas = alacena.recetas.filter((receta) => receta.clase === cuaderno), cuantas = (clave) => alacena.conocidas().filter((receta) => receta.clase === clave).length;
      const cerrado = cuaderno === 'elixir' ? `Se abre cuando seas ${recetario.RANGOS[2].nombre}. Te falta reputación: se gana descubriendo pociones y atendiendo en la <a href="consulta.html">Consulta</a>.` :
        `Doña Ruda lo abre cuando sepas hacer ${clase.abre} pociones. Ya sabes ${sabe}.`;
      enCuadernos.innerHTML = `<div class="caja"><h2>Los cuadernos de Doña Ruda</h2><div class="in"><div class="po-lomos" role="tablist" aria-label="Cuadernos">${CLASES.map(({ clave, plural }) => {
        const esta = clave === cuaderno, suya = alacena.abierto(clave);
        return `<button type="button" role="tab" class="po-lomo${suya ? '' : ' cerrado'}" id="po-lomo-${clave}" aria-controls="po-hojas" aria-selected="${esta}" tabindex="${esta ? 0 : -1}" data-clase="${clave}" style="--clase:${claseDe(clave).color}">${trazos.signo(clave, 22)}<span>${plural}</span><small>${suya ? `${cuantas(clave)} de ${alacena.recetas.filter((receta) => receta.clase === clave).length}` : 'Cerrado'}</small></button>`;
      }).join('')}</div><div id="po-hojas" role="tabpanel" aria-labelledby="po-lomo-${cuaderno}"><p class="ts-nota">${clase.plural}: ${clase.para}.</p>${abierto ? `<ul class="po-hojas">${suyas.map(hoja).join('')}</ul>` : `<p class="ts-vacio">${cerrado}</p>`}</div></div></div>`;
    }

    // ------------------------------------------------------------ el caldero contesta

    /** Lo que está en la mesa cae adentro, una cosa tras otra. */
    async function queCaiga() {
      for (const dibujo of enDer.querySelectorAll('.po-hueco.puesto .po-hueco-dibujo')) {
        if (!quieto && dibujo.animate) {
          const suyo = dibujo.getBoundingClientRect(), alla = enOlla.getBoundingClientRect();
          const x = alla.left + alla.width / 2 - suyo.left - suyo.width / 2, y = alla.top + alla.height * 0.44 - suyo.top - suyo.height / 2;
          await dibujo.animate([{ transform: 'none' }, { transform: `translate(${x * 0.5}px, ${y * 0.5 - 90}px) scale(1.15) rotate(-20deg)`, offset: 0.5 }, { transform: `translate(${x}px, ${y}px) scale(.35) rotate(30deg)`, opacity: 0.9 }], { duration: CAE, easing: 'ease-in', fill: 'forwards' }).finished;
        }
        dibujo.style.visibility = 'hidden';
        olla.golpe();
        portal.sonido.fx('clic');
      }
    }

    async function contesta({ receta, respuesta, sale, nadaDeEso }) {
      zona.dataset.momento = 'respuesta';
      enDer.innerHTML = '<ul class="po-senales" role="status" aria-live="polite"></ul>';
      const senales = enDer.firstElementChild;
      mira(enCentro);
      for (const parte of ['agua', 'fruto', 'tesoro']) {
        const si = respuesta[parte];
        if (parte === 'agua') olla.caldo({ vapor: si ? 1 : 0.05 });
        if (parte === 'fruto') olla.caldo({ hervor: si ? 0.95 : 0 });
        if (si) suena(NOTAS[parte]);
        senales.insertAdjacentHTML('beforeend', `<li class="${si ? 'si' : 'no'}">${SENALES[parte][si ? 'si' : 'no']}</li>`);
        if (!quieto) await espera(ENTRE_RESPUESTAS);
      }
      if (sale) return;
      const loPenso = !mesa.buscada && !nadaDeEso;
      if (loPenso) {
        mesa.buscada = receta.id;
        cuaderno = receta.clase;
      }
      enDer.insertAdjacentHTML('beforeend', `<p class="po-fallo">${nadaDeEso ? 'Con esta agua no va ni ese fruto ni esa clase de tesoro.' : loPenso ? 'El caldero pensó en un acertijo y te lo dejó en el pergamino.' : 'Ya está apuntado en tu cuaderno.'} El fruto se volvió un poso, que sirve de abono en tu Jardín.</p>` +
        '<button type="button" class="verde-b po-otra">Probar otra mezcla</button>');
      olla.caldo({ colores: ['#8a8f7a', '#4f5346', '#c9cdb8'], vapor: 0.2, hervor: 0.05 });
      if (!alacena.cuantosFrutos(mesa.fruto)) mesa.fruto = '';
      pintaPergamino();
      pintaEstado();
      pintaCuadernos();
      enDer.querySelector('.po-otra').focus();
    }

    async function echa() {
      if (ocupado || porQueNo()) return;
      ocupado = true;
      const mezcla = esElixir() ? { elixir: mesa.buscada, utensilio: mesa.utensilio } : { agua: mesa.agua, fruto: mesa.fruto, tesoro: mesa.tesoro, utensilio: mesa.utensilio };
      const yaLaSabia = mesa.buscada && (esElixir() || alacena.laConoce(mesa.buscada)), dijo = alacena.prueba(mezcla, mesa.buscada);
      enIzq.querySelectorAll('button').forEach((boton) => { boton.disabled = true; });
      mira(enCentro);
      await queCaiga();
      if (!yaLaSabia || !dijo.sale) await contesta(dijo);
      ocupado = false;
      if (dijo.sale) await remueve();
    }

    // ------------------------------------------------------------ remover y embotellar

    async function remueve() {
      const { receta } = alacena.pendiente(), clases = receta.clase === 'elixir' ? receta.pociones.map((id) => alacena.receta(id).clase) : [receta.clase];
      const [uno, otro, claro] = receta.colores;
      zona.dataset.momento = 'remover';
      olla.caldo({ colores: [uno, otro, claro], hervor: 0.5, vapor: 0.75, nube: claro });
      olla.signo(claseDe(receta.clase).trazo);
      enIzq.innerHTML = `<div class="po-pergamino">${trazos.signo(receta.clase, 26)}<h2>¡Esa es la receta!</h2><p>Falta remover. Así va a verse el dibujo de la espuma cuando esté en su punto:</p><p class="po-asi">${trazos.signo(receta.clase, 72)}</p></div>`;
      const soltada = publicado.remover.empieza({ olla, lugar: enOlla, zona: enDer, clases });
      mira(enCentro);                          // ya con todo en su lugar: antes, bajaría a otra altura
      const exacto = await soltada;
      termina(alacena.embotella(exacto), exacto);
    }

    function termina(hecha, exacto) {
      const { receta, partes, total, dura, nueva, gala, cuento, rango, avisos } = hecha, estrena = trazos.conGala(receta.id) && receta.gala;
      zona.dataset.momento = 'lista';
      Object.assign(mesa, { buscada: '', agua: '', fruto: '', tesoro: '' });
      enIzq.innerHTML = `<div class="po-pergamino">${trazos.signo(receta.clase, 26)}<h2>${escapa(receta.nombre)}</h2><p>${escapa(receta.hace)}</p><p class="po-porque">${escapa(receta.porque)}</p></div>`;
      enCentro.insertAdjacentHTML('beforeend', `<div class="po-sale" style="--c:${receta.colores[0]}">${trazos.frasco(receta.id, 220, { gala: estrena })}</div>`);
      enDer.innerHTML = `<div class="po-hecha" role="status"><h2>${exacto ? '¡En su mero punto!' : nueva ? '¡Salió!' : 'Quedó lista'}</h2><p class="po-total"><b>${total}</b> dosis</p><ul>${partes.map(([cuantas, porQue]) => `<li><b>+${cuantas}</b> ${porQue}</li>`).join('')}${dura ? `<li><b>+${dura} %</b> Dura más, por medirla bien</li>` : ''}</ul>` +
        `${rango ? `<p class="po-premio">Ahora eres ${rango.nombre}. ${rango.da}</p>` : ''}${gala && receta.gala ? '<p class="po-premio">Ya la hiciste tres veces: estrena frasco de gala.</p>' : ''}</div>` +
        `<div class="po-botones">${cuento ? '<button type="button" class="verde-b po-oye">Doña Ruda te quiere contar algo</button>' : ''}<a class="btn${cuento ? '' : ' verde-b'}" href="botiquin.html?ver=${receta.id}">Verla en tu Botiquín</a><button type="button" class="po-sigue">Preparar otra</button></div>`;
      const oye = enDer.querySelector('.po-oye');
      if (oye) oye.addEventListener('click', () => cuentos.cuenta(cuento, limpia));
      if (avisos.length) portal.avisa(avisos.join(' '));
      if (nueva) portal.sonido.fx('compra');
      pintaEstado();
      pintaCuadernos();
    }

    /** Se lleva el frasco y deja la mesa como al principio. */
    function limpia() {
      const frasco = enCentro.querySelector('.po-sale');
      if (frasco) frasco.remove();
      olla.avance(0);
      olla.brillo(0);
      pintaMesa();
      pintaCuadernos();
    }

    // ------------------------------------------------------------ lo que se toca

    zona.addEventListener('click', ({ target }) => {
      const toca = (cual) => target.closest(cual);
      if (toca('button.po-hueco')) elige(toca('.po-hueco').dataset.parte);
      else if (toca('.po-echa')) echa();
      else if (toca('.po-otra') || toca('.po-sigue')) limpia();
      else if (toca('.po-lomo')) abreCuaderno(toca('.po-lomo').dataset.clase);
      else if (toca('.po-busca') && !ocupado && zona.dataset.momento !== 'remover') {
        limpia();
        busca(toca('.po-busca').dataset.id);
        mira(enIzq);
      } else if (toca('.po-suelta')) {
        mesa.buscada = '';
        limpia();
      } else if (toca('.po-pista')) {
        const dijo = alacena.pidePista(mesa.buscada);
        if (!dijo) return;
        const { parte, valor } = dijo, es = { agua: () => `el agua es ${aguas[valor].nombre}`, fruto: () => `el fruto es ${base.enFrase(alacena.nombreDelFruto(valor))}`, tesoro: () => `pide ${base.familia(valor).una}` };
        portal.avisa(`Doña Ruda te sopla: ${es[parte]()}.`);
        busca(mesa.buscada);
        pintaEstado();
      } else if (toca('.po-recibe')) {
        const primera = alacena.recibe();
        portal.sonido.fx('hola');
        busca(primera);
        pintaEstado();
        enSaludo();
      }
    });
    function abreCuaderno(clave, conFoco = false) {
      cuaderno = clave;
      pintaCuadernos();
      const lomo = enCuadernos.querySelector(`#po-lomo-${clave}`);
      if (conFoco) lomo.focus();
      const tira = lomo.parentElement;
      tira.scrollLeft = lomo.offsetLeft - (tira.clientWidth - lomo.offsetWidth) / 2;
    }
    enCuadernos.addEventListener('keydown', (tecla) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[tecla.key];
      if (!paso || !tecla.target.closest('.po-lomo')) return;
      tecla.preventDefault();
      const claves = CLASES.map(({ clave }) => clave);
      abreCuaderno(claves[(claves.indexOf(cuaderno) + paso + claves.length) % claves.length], true);
    });

    /** Lo que Doña Ruda dice arriba: la bienvenida, o qué hacer con lo que regaló. */
    function enSaludo() {
      const anterior = zona.querySelector('.po-ruda');
      if (anterior) anterior.remove();
      const { bienvenida } = pociones.lee();
      if (alacena.conocidas().length || alacena.pendiente()) return;
      zona.insertAdjacentHTML('afterbegin', trazos.ruda(bienvenida ? 'Ese es tu primer acertijo. Ya te puse el agua. Falta que adivines qué fruto y qué tesoro pide: si no tienes uno, yo te presto el mío.' :
        '¡Pásale, pásale! Aquí no hay recetas escritas: hay acertijos. Una poción lleva el agua de una tierra, un fruto y un tesoro prestado. Ten, un frasco de mi agua y un pan para que empieces. <button type="button" class="chico verde-b po-recibe">Gracias, Doña Ruda</button>'));
    }

    const pedida = portal.consulta.get('poc') || '';
    pintaEstado();
    if (alacena.pendiente()) {
      pintaCuadernos();
      remueve();
    } else if (alacena.receta(pedida) && (alacena.laConoce(pedida) || alacena.abierto(alacena.receta(pedida).clase))) {
      cuaderno = alacena.receta(pedida).clase;
      busca(pedida);
    } else {
      pintaMesa();
      pintaCuadernos();
    }
    enSaludo();
    return { mesa, busca };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
