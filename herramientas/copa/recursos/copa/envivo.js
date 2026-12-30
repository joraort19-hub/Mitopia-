// Mitopía · la Copa del Gran Árbol: el duelo estelar (página copa.html?hoja=estelar).
//
// Durante la Copa, cada hora dos de Los Diez juegan en vivo: todo el mundo ve la misma ronda a la misma hora. Antes de que
// empiece se puede decir a quién le vas; si le atinas, son Mitopuntos (gratis: no se apuesta nada). Lo que ya pasó se puede
// ver otra vez, más aprisa. Ver un duelo hasta el final da las estampas de quienes lo jugaron.
//
// Usa de `portal`: copa, consulta, guarda, cobraDelDia, escapa, numero, uno, quieto y tarjeta. Funciona también sin cuenta.
(function (tesoros) {
  'use strict';

  const CADA = 1000;               // milisegundos entre una mirada al reloj y la siguiente
  const MAS_APRISA = 8;            // cuántas veces más rápido corre una repetición
  const A_LA_VISTA = 6;            // los próximos duelos que se enseñan
  const RECIENTES = 6;             // las repeticiones que se enseñan sin abrir la lista completa
  const EN_EL_MEDIDOR = 'pronosticos-de-la-copa';

  tesoros.envivo = function (portal, base, publicado) {
    const zona = portal.uno('#estelar-dyn');
    if (!zona) return null;
    const { copa, escapa } = portal, { datos } = copa, { comun, combatientes, partidos, tabla, campos, mesa, transmision } = publicado;
    const { DURA } = transmision, conCuenta = copa.conCuenta();
    let puesto = null;             // el duelo que está en pantalla: { duelo, partido, desde, aprisa, pausa, llevaba, visto }

    // --- el tablero

    /** La banda de alguien de Los Diez, para la mesa. */
    const banda = (clave) => {
      const quien = combatientes.por(clave);
      return { nombre: quien.nombre, cara: (lado) => combatientes.cara(quien, lado), bajo: `<b>${quien.firma.nombre}</b>` };
    };

    /** Lo que hay que dibujar en el tablero en ese momento del duelo. */
    function elTablero({ duelo, partido: { rondas, gana } }, { fase, ronda, abierta }) {
      const yo = banda(duelo.yo), el = banda(duelo.el), actual = rondas[Math.max(0, ronda)];
      const jugadas = rondas.slice(0, abierta ? ronda + 1 : Math.max(0, ronda)).map(({ fallo }) => fallo), tapada = publicado.cartas.reves();
      let titulo = 'A punto de empezar';
      if (fase === 'final') titulo = gana === 'empate' ? 'Empate' : `Gana ${escapa({ yo, el }[gana].nombre)}`;
      else if (fase === 'ronda' && abierta) titulo = actual.fallo.gana ? `La ronda es de ${escapa({ yo, el }[actual.fallo.gana].nombre)}` : 'Empate';
      else if (fase === 'ronda') titulo = `Ronda ${ronda + 1} de ${rondas.length}`;
      return { duelo: abierta ? actual.despues : actual.antes, jugadas, yo, el, titulo, recien: abierta && fase === 'ronda', ...(abierta ? {} : { suya: tapada, mia: tapada }) };
    }

    const enQueSegundo = ({ desde, aprisa, pausa, llevaba }) => (pausa ? llevaba : llevaba + (Date.now() - desde) / 1000 * aprisa);

    function elLetrero({ duelo, aprisa }) {
      const quienes = `${escapa(combatientes.por(duelo.yo).nombre)} contra ${escapa(combatientes.por(duelo.el).nombre)}`;
      return `<h2 class="co-letrero">${aprisa === 1 ? '<b class="co-vivo">En vivo</b>' : '<b class="co-rep">Repetición</b>'} ${duelo.final ? 'Gran Final: ' : ''}${quienes} <small>${escapa(campos.por(duelo.campo).nombre)}</small></h2>`;
    }

    /** Pinta el duelo desde cero. */
    function pon(duelo, enVivo) {
      const completo = tabla.completo(duelo);
      puesto = { duelo: completo, partido: partidos.partido(completo), desde: Date.now(), aprisa: enVivo ? 1 : MAS_APRISA, pausa: false, llevaba: enVivo ? (Date.now() - duelo.empieza) / 1000 : 0, visto: '' };
      const toca = transmision.momento(enQueSegundo(puesto), puesto.partido.rondas.length);
      portal.uno('.co-pantalla', zona).innerHTML = `${elLetrero(puesto)}<div class="ts-mesa co-mesa">${mesa.tablero({ ...elTablero(puesto, toca), recien: false })}</div>` +
        `${enVivo ? '' : '<p class="co-mandos"><button type="button" class="chico gris co-pausa">Pausa</button><button type="button" class="chico gris co-otra-vez">Desde el principio</button><button type="button" class="chico azul co-cierra-rep">Cerrar la repetición</button></p>'}<ul class="co-voces" aria-live="polite"></ul>`;
      alDia(true);
    }

    /** Deja el tablero y los comentarios como van en este segundo; solo toca la página si algo cambió. */
    function alDia(desdeCero = false) {
      const segundo = enQueSegundo(puesto), { rondas } = puesto.partido, toca = transmision.momento(segundo, rondas.length), cual = `${toca.fase}${toca.ronda}${toca.abierta}`;
      if (cual !== puesto.visto) {
        const nodo = portal.uno('.co-pantalla .ts-tablero', zona);
        if (!desdeCero) mesa.alDia(nodo, elTablero(puesto, toca));
        portal.uno('.co-voces', zona).innerHTML = transmision.comentarios(puesto.duelo, puesto.partido, toca).map(([quien, texto]) => comun.dice(quien, texto)).join('');
        puesto.visto = cual;
        if (toca.fase === 'final') yaLoViste();
      }
      return segundo;
    }

    /** Las estampas de quienes jugaron, por ver su duelo hasta el final mientras dura la Copa. */
    function yaLoViste() {
      const { yo, el } = puesto.duelo;
      if (!conCuenta || copa.enQueVa().fase !== 'abierta') return;
      const nuevas = [yo, el].filter((clave) => copa.estampa(clave, false)).map((clave) => combatientes.por(clave).nombre);
      if (!nuevas.length) return;
      portal.guarda();
      portal.tarjeta('estrella', nuevas.length > 1 ? 'Dos estampas nuevas' : 'Estampa nueva', `Por ver el duelo: ${base.enSerie(nuevas)}. Se guardan en Los Diez.`);
    }

    // --- a quién le vas

    /** Los pronósticos de duelos que ya terminaron: se cuentan una vez y se pagan los que atinaron. */
    function cobraLosPronosticos() {
      if (!conCuenta) return;
      const { pronosticos, cobrados } = copa.lee(), porContar = copa.duelos().fueron.filter(({ numero }) => pronosticos[numero] && !cobrados[numero]);
      if (!porContar.length) return;
      const mio = copa.apunta();
      let atinados = 0, pagado = 0;
      for (const duelo of porContar) {
        const { yo, el, gana } = tabla.resultado(duelo);
        mio.cobrados[duelo.numero] = 1;
        if ({ yo, el }[gana] !== pronosticos[duelo.numero]) continue;
        mio.cobrados[duelo.numero] = 2;
        atinados++;
        pagado += portal.cobraDelDia(EN_EL_MEDIDOR, datos.pronostico);
      }
      portal.guarda();
      if (atinados) portal.tarjeta('trofeo', atinados === 1 ? '¡Le atinaste!' : `¡Atinaste ${atinados}!`, 'Tus pronósticos de los duelos en vivo.', pagado ? `${portal.numero(pagado)} MP` : 'Tu medidor de hoy ya está lleno');
    }

    function tuPronostico({ numero, yo, el }) {
      if (!conCuenta) return '<small><a href="entrar.html">Entra a tu cuenta</a> para decir a quién le vas.</small>';
      const mio = copa.lee().pronosticos[numero];
      return `<span class="co-le-voy" role="group" aria-label="¿A quién le vas?">${[yo, el].map((clave) => `<button type="button" class="chico ${mio === clave ? 'verde-b' : 'gris'} co-pronostica" data-duelo="${numero}" data-clave="${clave}" aria-pressed="${mio === clave}">Le voy a ${escapa(combatientes.por(clave).nombre)}</button>`).join('')}</span>`;
    }

    // --- las listas

    const contra = ({ yo, el }) => `${combatientes.cara(combatientes.por(yo), 52)}<b class="co-vs">contra</b>${combatientes.cara(combatientes.por(el), 52)}`;
    const suNombre = ({ yo, el }) => `${escapa(combatientes.por(yo).nombre)} y ${escapa(combatientes.por(el).nombre)}`;

    function losQueVienen() {
      const { vienen } = copa.duelos(), lista = vienen.slice(0, A_LA_VISTA);
      if (!lista.length) return '';
      const renglones = lista.map((duelo) => {
        // La Gran Final la juegan quienes queden arriba en la tabla: hasta que termine el último duelo no se sabe quiénes son.
        if (duelo.final) return `<li class="co-duelo final"><img src="img/duelo/emblema.webp" width="56" height="56" alt=""><div><b>La Gran Final</b><small>${comun.cuando(duelo.empieza)} · la juegan los dos primeros lugares de la tabla</small></div></li>`;
        return `<li class="co-duelo"><span class="co-caras">${contra(duelo)}</span><div><b>${suNombre(duelo)}</b><small>${comun.cuando(duelo.empieza)} · ${escapa(campos.por(duelo.campo).nombre)}</small>${tuPronostico(duelo)}</div></li>`;
      }).join('');
      return comun.caja('calendario', 'Los próximos duelos', `<p class="ts-nota">Di a quién le vas antes de que empiece. Es gratis y, si le atinas, ganas ${portal.numero(datos.pronostico)} MP para tu medidor de hoy.</p><ul class="co-duelos">${renglones}</ul>`);
    }

    function losQueFueron() {
      const { fueron } = copa.duelos(), { pronosticos, cobrados } = copa.lee();
      if (!fueron.length) return '';
      const renglones = [...fueron].reverse().map((duelo) => {
        const resultado = tabla.resultado(duelo), { yo, el, gana } = resultado, quien = { yo, el }[gana], le = pronosticos[duelo.numero];
        const dicho = le ? (cobrados[duelo.numero] === 2 ? ' · le atinaste' : ` · le ibas a ${escapa(combatientes.por(le).nombre)}`) : '';
        return `<li class="co-duelo"><span class="co-caras">${contra({ yo, el })}</span><div><b>${duelo.final ? 'Gran Final: ' : ''}${quien ? `Ganó ${escapa(combatientes.por(quien).nombre)}` : 'Empate'}, ${comun.marcador(resultado)}</b><small>${suNombre({ yo, el })} · ${comun.cuando(duelo.empieza)}${dicho}</small>` +
          `<button type="button" class="chico gris co-repite" data-duelo="${duelo.numero}">Ver la repetición</button></div></li>`;
      });
      const lista = (unos) => `<ul class="co-duelos">${unos.join('')}</ul>`, anteriores = renglones.slice(RECIENTES);
      return comun.caja('libro', 'Los que ya se jugaron', lista(renglones.slice(0, RECIENTES)) + (anteriores.length ? `<details class="co-anteriores"><summary>Ver los ${anteriores.length} anteriores</summary>${lista(anteriores)}</details>` : ''), '', `${fueron.length}`);
    }

    /** Lo que se ve cuando no hay duelo: cuánto falta para el siguiente. */
    function laEspera() {
      const [sigue] = copa.duelos().vienen;
      if (!sigue) return '<div class="co-falta"><p>La primera edición ya terminó. Las repeticiones se quedan aquí.</p></div>';
      const quienes = sigue.final ? '<p><b>La Gran Final</b></p>' : `<p class="co-caras">${contra(sigue)}</p><p><b>${suNombre(sigue)}</b>, en ${escapa(campos.por(sigue.campo).nombre)}</p>`;
      return `<div class="co-falta"><p>El siguiente duelo en vivo empieza en</p>${copa.reloj(sigue.empieza)}${quienes}${sigue.final ? '' : tuPronostico(sigue)}</div>`;
    }

    function pintaLasListas() {
      portal.uno('.co-listas', zona).innerHTML = losQueVienen() + losQueFueron();
      if (!puesto) portal.uno('.co-pantalla', zona).innerHTML = laEspera();
    }

    // --- el reloj

    let estabaVivo = null;         // el duelo en vivo la última vez que se miró

    function mira() {
      const { vivo } = copa.duelos();
      if (vivo !== estabaVivo) {
        const terminoElPuesto = puesto && puesto.aprisa === 1 && !vivo;
        estabaVivo = vivo;
        cobraLosPronosticos();
        // Una repetición a medias no se interrumpe: el duelo en vivo se anuncia y se pone al cerrarla.
        if (vivo && (!puesto || puesto.aprisa === 1)) pon(vivo, true);
        else if (terminoElPuesto) puesto = null;
        pintaLasListas();
      }
      if (puesto) alDia();
    }

    function pausa(boton) {
      if (puesto.pausa) puesto.desde = Date.now();
      else puesto.llevaba = enQueSegundo(puesto);
      puesto.pausa = !puesto.pausa;
      boton.textContent = puesto.pausa ? 'Seguir' : 'Pausa';
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('button');
      if (!boton) return;
      const duelo = copa.programa[+boton.dataset.duelo];
      if (boton.matches('.co-pausa')) pausa(boton);
      else if (boton.matches('.co-otra-vez')) pon(puesto.duelo, false);
      else if (boton.matches('.co-cierra-rep')) {
        puesto = null;
        estabaVivo = null;
        pintaLasListas();
        mira();
      } else if (boton.matches('.co-repite')) {
        pon(duelo, false);
        portal.uno('.co-pantalla', zona).scrollIntoView({ block: 'start', behavior: portal.quieto() ? 'auto' : 'smooth' });
      } else if (boton.matches('.co-pronostica') && Date.now() < duelo.empieza) {
        copa.apunta().pronosticos[duelo.numero] = boton.dataset.clave;
        portal.guarda();
        for (const uno of zona.querySelectorAll(`.co-pronostica[data-duelo="${duelo.numero}"]`)) {
          const mio = uno.dataset.clave === boton.dataset.clave;
          uno.setAttribute('aria-pressed', mio);
          uno.classList.toggle('verde-b', mio);
          uno.classList.toggle('gris', !mio);
        }
      }
    });

    zona.innerHTML = '<div class="co-pantalla"></div><div class="co-listas"></div>';
    pintaLasListas();
    mira();
    setInterval(mira, CADA);
    return { pon };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
