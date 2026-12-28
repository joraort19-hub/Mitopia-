// Mitopía · tesoros: la Casa de Subastas de Barnaby (página subastas.html).
//
// Cada día salen tres piezas a subasta y los tenderos pujan contra quien juega. Ninguno dice hasta dónde llega, pero se le
// nota: mientras más cerca está de su tope, más se le ve en la cara. Barnaby cuenta «a la una, a las dos» y quien va
// ganando se la lleva. También se puede vender una pieza propia al día: se elige en cuánto empieza y qué se dice de ella, y
// los tenderos pujan entre ellos. Abajo, en la misma página, sigue el mostrador de precio fijo (lo pinta el portal).
//
// Los tenderos y sus gustos son los de rivales.js. Con quien hay amistad (prestamos.js) se avisa cuando ya no va más.
//
// Se guarda en `clasico.tesoros.subastas`: `dia`, `lotes` ([ids]), `hechos` ({ id: 'mia' o clave del tendero que se la
// llevó }), `vendio` (el último día que se vendió una) y `sinReloj` (1 si Barnaby espera a quien juega).
//
// Usa de `portal`: partida, guarda, hoy, azar, tierras, paga, pon, quita, valor, experiencia, diario, avisa, dialogo, icono,
// escapa, numero y uno. De `base`: pieza, mias, tengo, ocupada, tesoroDe, guardado, anota, elige, rareza y los textos.
(function (tesoros) {
  'use strict';

  const LOTES = 3, POSTORES = 3, POSTORES_AL_VENDER = 4;
  const SALIDA = 50;                                  // por ciento del valor en que empieza un lote
  const PASOS = [5, 10];                              // por ciento del valor que sube cada puja
  // Hasta dónde llega un tendero, en por ciento del valor: de [mínimo, máximo], más lo que le suma cada gusto suyo.
  const AL_COMPRAR = { tope: [70, 100], familia: 15, tierra: 10, alguienLlegaA: 85 };
  const AL_VENDER = { tope: [52, 84], acierto: 14, nuncaMasDe: 98 };
  const SALIDAS = [
    { por: 50, nombre: 'Empezar bajo', dice: 'Se animan más tenderos, pero puede quedarse en poco.' },
    { por: 65, nombre: 'Empezar en medio', dice: 'Ni mucho ni poco.' },
    { por: 80, nombre: 'Empezar alto', dice: 'Si alguien puja, sacas bastante. Puede que nadie se anime.' },
  ];
  const PRESENTACIONES = [
    { clave: 'tierra', nombre: 'De dónde viene', dice: 'Le gusta a quien es de esa tierra.' },
    { clave: 'familia', nombre: 'Para qué sirve', dice: 'Le gusta a quien junta piezas como esa.' },
    { clave: 'rareza', nombre: 'Lo rara que es', dice: 'Le gusta un poco a todos.' },
  ];
  const TIEMPOS = { responde: [900, 2300], cuenta: 2300 };      // milisegundos
  const CUENTA = ['A la una…', 'A las dos…', '¡Vendido!'];

  const aCientos = (puntos) => Math.round(puntos / 100) * 100;
  const entre = (azar, [minimo, maximo]) => minimo + azar() * (maximo - minimo);
  const baraja = (azar, lista) => lista.map((cada) => [azar(), cada]).sort((una, otra) => una[0] - otra[0]).map(([, cada]) => cada);

  /** Quiénes pujan por una pieza que sale a subasta y hasta dónde llegan: [{ clave, tope }]. Alguno siempre va en serio. */
  function postoresDe(ficha, valor, rivales, azar) {
    const suTope = (rival) => entre(azar, AL_COMPRAR.tope) + (rival.familias.includes(ficha.familia) ? AL_COMPRAR.familia : 0) + (rival.tierra === ficha.tierra ? AL_COMPRAR.tierra : 0);
    const postores = baraja(azar, rivales).slice(0, POSTORES).map((rival) => ({ clave: rival.clave, por: suTope(rival) }));
    const alto = postores.reduce((mayor, uno) => (uno.por > mayor.por ? uno : mayor));
    alto.por = Math.max(alto.por, AL_COMPRAR.alguienLlegaA);
    return postores.map(({ clave, por }) => ({ clave, tope: aCientos(valor * por / 100) }));
  }

  /** Quiénes pujan por una pieza que vende quien juega, según lo que se dijo de ella. */
  function compradoresDe(ficha, valor, rivales, presentacion, azar) {
    const leGusta = { tierra: (rival) => rival.tierra === ficha.tierra, familia: (rival) => rival.familias.includes(ficha.familia), rareza: () => false }[presentacion];
    return baraja(azar, rivales).sort((una, otra) => Number(leGusta(otra)) - Number(leGusta(una))).slice(0, POSTORES_AL_VENDER).map((rival) => {
      const por = entre(azar, AL_VENDER.tope) + (leGusta(rival) ? AL_VENDER.acierto : 0) + (presentacion === 'rareza' ? AL_VENDER.acierto / 3 : 0);
      return { clave: rival.clave, tope: aCientos(valor * Math.min(AL_VENDER.nuncaMasDe, por) / 100) };
    });
  }

  /**
   * Una subasta: lleva el precio y quién va ganando. `postores` son los tenderos ([{ clave, tope }]). Quien juega puja con
   * `sube('yo', paso)`; `contesta(azar)` hace pujar a un tendero que todavía llegue, o devuelve null si ya nadie va más.
   */
  function abreLaSubasta({ valor, salida, postores }) {
    const estado = { precio: aCientos(salida), va: '', pujas: 0 };
    /** Lo que costaría la siguiente puja: la primera es el precio de salida. */
    const siguiente = (paso) => (estado.va ? estado.precio + Math.max(100, aCientos(valor * paso / 100)) : estado.precio);
    function sube(quien, paso) {
      estado.precio = siguiente(paso);
      estado.va = quien;
      estado.pujas++;
      return estado.precio;
    }
    function contesta(azar) {
      const pueden = postores.filter(({ clave, tope }) => clave !== estado.va && tope >= siguiente(PASOS[0]));
      if (!pueden.length) return null;
      const quien = pueden[Math.floor(azar() * pueden.length)];
      const paso = azar() < 0.35 && quien.tope >= siguiente(PASOS[1]) ? PASOS[1] : PASOS[0];
      sube(quien.clave, paso);
      return quien.clave;
    }
    /** Cómo se le ve a un tendero ahora: 'tranquilo', 'duda', 'apurado' o 'fuera' (ya no llega a la siguiente puja). */
    function gesto({ clave, tope }) {
      if (tope < siguiente(PASOS[0]) && clave !== estado.va) return 'fuera';
      const queda = (tope - estado.precio) / valor;
      return queda > 0.25 ? 'tranquilo' : queda > 0.1 ? 'duda' : 'apurado';
    }
    return { estado, siguiente, sube, contesta, gesto };
  }

  /** Los lotes de un día: piezas que no se tienen, casi todas legendarias. */
  function lotesDelDia(fichas, azar) {
    const enVenta = fichas.filter((ficha) => ficha.precio > 0), legendarias = enVenta.filter((ficha) => ficha.conHistoria), demas = enVenta.filter((ficha) => !ficha.conHistoria && ficha.nivel >= 4);
    const lotes = [];
    for (const lista of [demas, legendarias, legendarias]) {
      const libres = lista.filter((ficha) => !lotes.includes(ficha.id));
      if (libres.length) lotes.push(libres[Math.floor(azar() * libres.length)].id);
    }
    return lotes.slice(0, LOTES);
  }

  tesoros.subastas = function (portal, base, publicado) {
    const zona = portal.uno('#subastas-dyn');
    if (!zona) return null;
    const { escapa, numero } = portal, mio = base.guardado().subastas, amistad = base.guardado().prestamos.amistad || {};
    const RIVALES = publicado.rivales.RIVALES.filter((uno) => uno.clave !== 'subastas'), elDe = (clave) => RIVALES.find((uno) => uno.clave === clave);
    const CONFIANZA = 9;                              // puntos de amistad para que un tendero avise que ya no va más
    let sala = null;                                  // la subasta abierta, o null si se está en la entrada

    if (mio.dia !== portal.hoy()) {
      mio.dia = portal.hoy();
      mio.hechos = {};
      mio.lotes = lotesDelDia(Object.keys(portal.datos.acc).map(base.pieza).filter((ficha) => !base.tengo(ficha.id) && portal.tiendasDe(ficha.id).length), portal.azar(`subastas${portal.cuenta}${mio.dia}`));
      portal.guarda();
    }
    const lotes = () => mio.lotes.map(base.pieza).filter(Boolean);
    const barnaby = (lado) => `<img class="ts-retrato" src="img/tenderos22/subastas-retrato.webp" width="${lado}" height="${lado}" alt="Barnaby">`;

    // ------------------------------------------------------------ la entrada

    function lote(ficha) {
      const quien = mio.hechos[ficha.id];
      const pie = quien === 'mia' ? '<small class="ts-vencido">Te la llevaste.</small>' : quien ? `<small>Se la llevó ${escapa(elDe(quien).nombre)}.</small>` : base.tengo(ficha.id) ? '<small>Ya tienes una igual.</small>' :
        `<button type="button" class="verde-b ts-entra-lote" data-id="${escapa(ficha.id)}">Entrar a la subasta</button>`;
      return `<li class="ts-lote${quien ? ' cerrado' : ''}"><span class="ts-pedestal">${portal.deCerca(ficha.id, 112)}</span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${base.rareza(ficha)}${ficha.tierra ? ` · ${escapa(portal.tierras[ficha.tierra])}` : ''}</small>` +
        `<small>Vale ${numero(portal.valor(ficha.id))} MP. Empieza en <b>${numero(aCientos(portal.valor(ficha.id) * SALIDA / 100))}</b>.</small>${pie}</li>`;
    }

    function pintaLaEntrada() {
      const yaVendio = mio.vendio === portal.hoy();
      zona.innerHTML = `<div class="caja ts-subastas"><h2>${base.ic('campana')} Las piezas de hoy</h2><div class="in">` +
        '<p class="ts-nota">Puja contra los tenderos. Nadie dice hasta dónde llega, pero se le nota: fíjate en las caras. Quien va ganando cuando Barnaby termina de contar se lleva la pieza.</p>' +
        `<ul class="ts-lotes">${lotes().map(lote).join('')}</ul><p class="nota">Mañana hay otras tres. Cada pieza se subasta una sola vez.</p>` +
        `<label class="ts-sin-reloj"><input type="checkbox"${mio.sinReloj ? ' checked' : ''}> Subasta sin prisa: Barnaby me espera antes de seguir contando</label></div></div>` +
        `<div class="caja ts-vende"><h2>${base.ic('tienda')} Vende una de las tuyas</h2><div class="in"><p class="ts-nota">Una al día. Eliges en cuánto empieza y qué dice Barnaby de ella; los tenderos pujan entre ellos y te llevas lo que salga.</p>` +
        `<p class="centro"><button type="button" class="azul ts-saca-pieza"${yaVendio ? ' disabled' : ''}>${yaVendio ? 'Mañana puedes vender otra' : 'Elegir qué vender'}</button></p>` +
        '<p class="nota">¿Prefieres poner tú el precio? Véndela en <a href="tienda.html">tu tienda</a>, o mira qué hay en <a href="tiendas.html">las de otros jugadores</a>.</p></div></div>';
    }

    // ------------------------------------------------------------ la sala

    const GESTOS = { tranquilo: 'Sonríe', duda: 'Se rasca la cabeza', apurado: 'Cuenta sus Mitopuntos', fuera: 'Baja la paleta' };

    function postor(uno) {
      const { clave } = uno, quien = elDe(clave), gesto = sala.subasta.gesto(uno), va = sala.subasta.estado.va === clave;
      const avisa = gesto === 'apurado' && !va && (amistad[clave] | 0) >= CONFIANZA ? ' Te hace una seña: ya casi no va más.' : '';
      return `<li class="ts-postor ${gesto}${va ? ' va' : ''}"><img class="ts-retrato" src="img/tenderos22/${clave}-retrato.webp" width="72" height="72" alt=""><b>${escapa(quien.nombre)}</b><small>${va ? (sala.fin ? 'Se la llevó' : 'Va ganando') : GESTOS[gesto]}${avisa}</small></li>`;
    }

    function pintaLaSala() {
      const { ficha, subasta, postores, dicho, vende, fin } = sala, { precio, va } = subasta.estado, tengo = portal.partida().coins;
      const quienVa = !va ? 'Nadie ha pujado' : va === 'yo' ? (fin ? 'Es tuya' : 'Vas ganando') : `${fin ? 'Se la llevó' : 'Va ganando'} ${escapa(elDe(va).nombre)}`;
      const boton = (paso) => {
        const cuesta = subasta.siguiente(paso);
        return `<button type="button" class="verde-b ts-puja" data-paso="${paso}"${va === 'yo' || cuesta > tengo ? ' disabled' : ''}>${va ? 'Subir a' : 'Pujar'} ${numero(cuesta)}</button>`;
      };
      const mandos = fin ? '<button type="button" class="azul ts-sale-de-la-sala">Volver a las piezas de hoy</button>' : vende ? '<button type="button" class="azul ts-adelanta">Adelantar</button>' :
        `${va ? PASOS.map(boton).join('') : boton(PASOS[0])}<button type="button" class="gris ts-se-retira">${mio.sinReloj && va !== 'yo' ? 'Dejarla ir' : 'Retirarme'}</button>`;
      zona.innerHTML = `<div class="caja ts-sala"><h2>${base.ic('campana')} ${vende ? 'Tu pieza a subasta' : 'En subasta'}</h2><div class="in">` +
        `<div class="ts-tarima">${barnaby(120)}<p class="ts-dicho ts-martillo" role="status" aria-live="polite">«${escapa(dicho)}»</p><span class="ts-pedestal">${portal.deCerca(ficha.id, 128)}</span></div>` +
        `<p class="ts-lote-nombre"><b class="ts-nombre">${escapa(ficha.nombre)}</b> ${base.rareza(ficha)}<small>Vale ${numero(sala.valor)} MP</small></p>` +
        `<p class="ts-precio${va === 'yo' ? ' mio' : ''}"><b>${numero(precio)} MP</b><small>${quienVa}</small></p>` +
        `<ul class="ts-postores">${postores.map(postor).join('')}</ul><div class="ts-mandos">${mandos}</div>${vende || fin ? '' : `<p class="nota centro">Tienes ${numero(tengo)} MP.</p>`}</div></div>`;
    }

    const espera = (hace, cuanto) => { clearTimeout(sala.reloj); sala.reloj = setTimeout(hace, cuanto); };
    const dice = (texto) => { sala.dicho = texto; pintaLaSala(); };

    /** El turno de los tenderos: contesta uno o, si ninguno sube (a veces le ceden el turno a quien juega), Barnaby cuenta. */
    function siguen() {
      const { subasta } = sala;
      sala.cuenta = 0;
      const leCedenElTurno = subasta.estado.va !== 'yo' && !sala.vende && subasta.estado.pujas > 0 && sala.azar() < 0.5;
      espera(() => {
        const quien = leCedenElTurno ? null : subasta.contesta(sala.azar);
        if (quien) { dice(`${numero(subasta.estado.precio)} de ${elDe(quien).nombre}. ¿Quién da más?`); siguen(); } else cuenta();
      }, sala.rapido ? 60 : entre(sala.azar, TIEMPOS.responde));
    }

    function cuenta() {
      const { subasta } = sala, { va } = subasta.estado;
      if (!va && sala.vende) { cierra(); return; }
      if (mio.sinReloj && va !== 'yo' && !sala.vende) { dice(va ? `${numero(subasta.estado.precio)} de ${elDe(va).nombre}. ¿Vas más? Te espero.` : `Empieza en ${numero(subasta.estado.precio)}. ¿Quién abre? Te espero.`); return; }
      const paso = CUENTA[sala.cuenta];
      sala.cuenta++;
      if (sala.cuenta === CUENTA.length) { cierra(); return; }
      dice(va ? paso : `¿Nadie? ${paso}`);
      espera(() => {
        // mientras se cuenta, todavía puede animarse otro tendero
        const quien = sala.cuenta === 1 ? subasta.contesta(sala.azar) : null;
        if (quien) { dice(`¡${numero(subasta.estado.precio)} de ${elDe(quien).nombre}! ¿Quién da más?`); siguen(); } else cuenta();
      }, sala.rapido ? 60 : TIEMPOS.cuenta);
    }

    /** La experiencia de cerrar un trato, con su aviso si subió de nivel. */
    function gana() {
      const avisos = portal.experiencia(6);
      if (avisos.length) portal.avisa(avisos.join(' '));
    }

    function cierra() {
      clearTimeout(sala.reloj);
      const { ficha, vende, subasta } = sala, { va, precio } = subasta.estado;
      sala.fin = true;
      if (vende) {
        mio.vendio = portal.hoy();
        if (va && portal.quita(ficha.id)) {
          portal.paga(precio);
          gana();
          portal.diario(`Vendimos ${base.enFrase(ficha.nombre)} en la Casa de Subastas.`);
          sala.dicho = `¡Vendido a ${elDe(va).nombre} por ${numero(precio)}! Los Mitopuntos ya son tuyos.`;
        } else sala.dicho = 'Hoy nadie se animó. La pieza vuelve a tu mochila: mañana hay otra gente.';
      } else if (va === 'yo') {
        mio.hechos[ficha.id] = 'mia';
        portal.pon(ficha.id);
        portal.paga(-precio);
        gana();
        portal.diario(`Ganamos ${base.enFrase(ficha.nombre)} en una subasta.`);
        const menos = Math.round((sala.valor - precio) * 100 / sala.valor);
        sala.dicho = `¡Vendido! ${base.conMayuscula(base.enFrase(ficha.nombre))} se va contigo por ${numero(precio)}.${menos > 0 ? ` Un ${menos} % menos de lo que vale.` : ''}`;
      } else {
        const quien = va || subasta.contesta(sala.azar) || sala.postores[0].clave;
        mio.hechos[ficha.id] = quien;
        sala.dicho = `¡Vendido a ${elDe(quien).nombre} por ${numero(subasta.estado.precio)}! Gracias por venir.`;
      }
      portal.guarda();
      pintaLaSala();
    }

    function entraALaSala(ficha, opciones) {
      sala = { ficha, cuenta: 0, dicho: '', reloj: 0, fin: false, rapido: false, vende: false, ...opciones };
      sala.subasta = abreLaSubasta(sala);
      zona.scrollIntoView({ block: 'start' });
    }

    function entraAlLote(ficha) {
      const azar = portal.azar(`lote${portal.cuenta}${mio.dia}${ficha.id}`), valor = portal.valor(ficha.id);
      entraALaSala(ficha, { valor, salida: valor * SALIDA / 100, azar, postores: postoresDe(ficha, valor, RIVALES, azar) });
      dice(`Empezamos en ${numero(sala.subasta.estado.precio)}. ¿Quién abre?`);
      siguen();
    }

    // ------------------------------------------------------------ vender

    function porQueNoSeVende(ficha) {
      const guardian = base.tesoroDe(ficha.id);
      return base.fuera(ficha.id) || (guardian ? `es el tesoro de ${guardian.name}` : '') || (ficha.precio ? '' : 'es un premio, y los premios no se venden');
    }

    function eligeQueVender() {
      base.elige({
        titulo: 'Vender en la subasta', nota: '¿Qué pieza sale hoy?',
        fichas: base.mias().sort((una, otra) => portal.valor(otra.id) - portal.valor(una.id)),
        impide: porQueNoSeVende,
        detalle: (ficha) => `Vale ${numero(portal.valor(ficha.id))} MP`,
        vacio: 'Todavía no tienes objetos de colección que vender.', alElegir: preparaLaVenta,
      });
    }

    function preparaLaVenta(ficha) {
      const valor = portal.valor(ficha.id);
      const opcion = (grupo, clave, nombre, dice, marcada) => `<li><label class="ts-opcion"><input type="radio" name="${grupo}" value="${clave}"${marcada ? ' checked' : ''}><span><b>${nombre}</b><small>${dice}</small></span></label></li>`;
      const marco = base.ventana(`Vender ${escapa(base.enFrase(ficha.nombre))}`, `<div class="ts-capsula-pieza">${portal.icono(ficha.id, 72)}<p><b>${escapa(ficha.nombre)}</b><br><small>${base.rareza(ficha)} · vale ${numero(valor)} MP</small></p></div>` +
        `<h3>¿En cuánto empieza?</h3><ul class="ts-opciones">${SALIDAS.map(({ por, nombre, dice }, lugar) => opcion('ts-salida', por, `${nombre}: ${numero(aCientos(valor * por / 100))} MP`, dice, lugar === 1)).join('')}</ul>` +
        `<h3>¿Qué dice Barnaby de ella?</h3><ul class="ts-opciones">${PRESENTACIONES.filter(({ clave }) => clave !== 'tierra' || ficha.tierra).map(({ clave, nombre, dice }, lugar) => opcion('ts-presenta', clave, nombre, dice, lugar === 0)).join('')}</ul>` +
        '<div class="ts-pie"><small>Si alguien se la lleva, ya no hay vuelta atrás.</small><button type="button" class="verde-b ts-empieza-venta">Que empiece</button></div>', 'ts-ventana-venta');
      marco.querySelector('.ts-empieza-venta').addEventListener('click', () => {
        const por = +marco.querySelector('[name="ts-salida"]:checked').value, presentacion = marco.querySelector('[name="ts-presenta"]:checked').value;
        marco.close();
        const azar = portal.azar(`venta${portal.cuenta}${portal.hoy()}${ficha.id}${por}${presentacion}`);
        entraALaSala(ficha, { valor, salida: valor * por / 100, azar, vende: true, postores: compradoresDe(ficha, valor, RIVALES, presentacion, azar) });
        dice(`Una pieza de casa: ${base.enFrase(ficha.nombre)}. Empezamos en ${numero(sala.subasta.estado.precio)}.`);
        siguen();
      });
    }

    zona.addEventListener('click', (toque) => {
      const enLote = toque.target.closest('.ts-entra-lote'), enPuja = toque.target.closest('.ts-puja');
      if (enLote) entraAlLote(base.pieza(enLote.dataset.id));
      else if (toque.target.closest('.ts-saca-pieza')) eligeQueVender();
      else if (enPuja && !sala.fin) {
        const precio = sala.subasta.sube('yo', +enPuja.dataset.paso);
        dice(`¡${numero(precio)} por acá! ¿Quién da más?`);
        siguen();
      } else if (toque.target.closest('.ts-se-retira') && !sala.fin) {
        // quien va ganando no se puede ir: ya dio su palabra. Si no, los tenderos terminan entre ellos.
        if (sala.subasta.estado.va === 'yo') { portal.avisa('Vas ganando: ya diste tu palabra. Si alguien sube, ahí te puedes retirar.', true); return; }
        while (sala.subasta.contesta(sala.azar));
        cierra();
      } else if (toque.target.closest('.ts-adelanta')) { sala.rapido = true; siguen(); }
      else if (toque.target.closest('.ts-sale-de-la-sala')) { sala = null; pintaLaEntrada(); }
    });
    zona.addEventListener('change', (cambio) => {
      if (!cambio.target.closest('.ts-sin-reloj')) return;
      mio.sinReloj = cambio.target.checked ? 1 : 0;
      portal.guarda();
    });
    pintaLaEntrada();
    return { pinta: pintaLaEntrada };
  };

  tesoros.subastas.reglas = { LOTES, SALIDA, PASOS, AL_COMPRAR, AL_VENDER, SALIDAS, PRESENTACIONES, postoresDe, compradoresDe, abreLaSubasta, lotesDelDia };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
