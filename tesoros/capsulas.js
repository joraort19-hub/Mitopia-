// Mitopía · tesoros: las cápsulas del tiempo (página jardin.html).
//
// En el Jardín hay tres hoyos. En cada uno se entierra un objeto de colección por 30 días, 90 días o un año; al
// cumplirse el plazo sale AÑEJO y vale más (10, 25 o 100 por ciento: la tabla la lleva el portal, que es quien
// calcula el valor). Mientras está bajo tierra la pieza no está en la mochila: no viaja, no pelea y no se vende.
// Si se saca antes de tiempo, vuelve como entró.
//
// Se guarda en `clasico.tesoros`: `capsulas` ([{ id, ini: momento en que se enterró, dias }]) y, al salir,
// `anejo[id]` ({ a: año en que salió, d: días que pasó enterrada }).
//
// Usa de `portal`: partida, guarda, pon, quita, valor, anejo, diario, dialogo, avisa, icono, escapa, numero y uno.
// De `base`: pieza, mias, guardado, quienLaLleva, anota, familia, ventana y los textos.
(function (tesoros) {
  'use strict';

  const HOYOS = 3;
  // Cómo se le dice a cada plazo, de menor a mayor.
  const PLAZOS = [[30, '30 días'], [90, '90 días'], [365, 'Un año']];

  /** Cuánto lleva una cápsula: { falta: milisegundos que le quedan (0 si ya está lista), avance: de 0 a 100 }. */
  function estadoDe(capsula, ahora, dia) {
    const plazo = capsula.dias * dia, pasado = Math.max(0, ahora - capsula.ini);
    return { falta: Math.max(0, plazo - pasado), avance: Math.min(100, Math.floor(pasado * 100 / plazo)) };
  }

  /** La marca de añeja que le queda a una pieza al salir: nunca baja de la que ya tenía. */
  function marcaAlSalir(anterior, dias, anio) {
    return anterior && anterior.d >= dias ? anterior : { a: anio, d: dias };
  }

  tesoros.capsulas = function (portal, base) {
    const jardin = portal.uno('#jardin-dyn');
    if (!jardin) return null;
    const escapa = portal.escapa;
    const zona = document.createElement('div');
    zona.className = 'caja ts-capsulas';
    zona.id = 'capsulas';
    jardin.insertAdjacentElement('afterend', zona);

    const capsulas = () => base.guardado().capsulas;
    const masValor = (dias) => portal.anejo[dias] | 0;
    /** Lo que valdría esa pieza al salir de una cápsula de tantos días (redondeado como lo hace el portal). */
    const valorAnejo = (id, dias) => {
      const ahora = portal.historia(id), deCatalogo = Math.max(1000, base.pieza(id).precio);
      return Math.round(deCatalogo * (100 + ahora.porHistoria + Math.max(ahora.porAnejo, masValor(dias))) / 10000) * 100;
    };

    /** Por qué esa pieza no se puede enterrar ahora; '' si se puede. */
    function noSePuede(ficha) {
      const viajera = base.quienLaLleva(ficha.id);
      if (viajera) return `está de viaje con ${viajera.name}`;
      if (capsulas().some((capsula) => capsula.id === ficha.id)) return 'ya tienes una igual bajo tierra';
      const marca = base.guardado().anejo[ficha.id];
      return marca && marca.d >= PLAZOS[PLAZOS.length - 1][0] ? 'ya es añeja de un año: no puede valer más' : '';
    }

    // ------------------------------------------------------------ lo que se ve

    function hoyo(capsula, lugar, ahora) {
      if (!capsula) {
        return '<li class="ts-hoyo vacio"><span class="ts-tierra" aria-hidden="true"></span><b class="ts-nombre">Hoyo libre</b>' +
          `<button type="button" class="chico verde-b ts-entierra">Enterrar un objeto</button></li>`;
      }
      const ficha = base.pieza(capsula.id), { falta, avance } = estadoDe(capsula, ahora, base.DIA);
      const nombre = ficha ? ficha.nombre : 'Un objeto';
      const sale = base.fechaLarga(capsula.ini + capsula.dias * base.DIA);
      if (!falta) {
        return `<li class="ts-hoyo lista"><span class="ts-tierra" aria-hidden="true">${portal.icono(capsula.id, 56)}</span><b class="ts-nombre">${escapa(nombre)}</b>` +
          `<small>¡Lista! Pasó ${capsula.dias} días bajo tierra.</small><button type="button" class="chico verde-b ts-saca" data-lugar="${lugar}">Desenterrar</button></li>`;
      }
      return `<li class="ts-hoyo"><span class="ts-tierra" aria-hidden="true">${portal.icono(capsula.id, 56)}</span><b class="ts-nombre">${escapa(nombre)}</b>` +
        `<small>Sale el ${sale}: faltan ${base.cuantoFalta(falta)}.</small>` +
        `<span class="ts-avance" role="img" aria-label="Lleva ${avance} por ciento del plazo"><i style="width:${avance}%"></i></span>` +
        `<button type="button" class="chico gris ts-saca" data-lugar="${lugar}">Sacar antes</button></li>`;
    }

    function pinta() {
      const ahora = Date.now(), lista = capsulas();
      const hoyos = Array.from({ length: HOYOS }, (_, lugar) => hoyo(lista[lugar], lugar, ahora)).join('');
      const plazos = base.enSerie(PLAZOS.map(([dias, nombre]) => `${nombre.toLowerCase()} (+${masValor(dias)} %)`));
      zona.innerHTML = `<h2>${base.ic('calendario')} Cápsulas del tiempo</h2><div class="in">` +
        `<p class="ts-nota">Entierra un objeto de tu colección y vuelve por él cuando se cumpla el plazo: sale <b>añejo</b> y vale más. Plazos: ${plazos}.</p>` +
        `<ul class="ts-hoyos">${hoyos}</ul>` +
        '<p class="nota">Mientras está bajo tierra el objeto no está en tu mochila. <a href="tesoros.html">Ver tus tesoros</a></p></div>';
    }

    // ------------------------------------------------------------ enterrar

    function eligePieza() {
      const fichas = base.mias().sort((una, otra) => otra.precio - una.precio || una.nombre.localeCompare(otra.nombre, 'es'));
      if (!fichas.length) {
        base.ventana('Enterrar un objeto', '<p class="ts-vacio">Todavía no tienes objetos de colección. Los consigues en la Tienda de Magia, en las tiendas de cada tierra y en las expediciones.</p>' +
          '<div class="ts-pie"><span></span><a class="btn verde-b" href="boutique.html">Ir a la Tienda de Magia</a></div>');
        return;
      }
      const filas = fichas.map((ficha) => {
        const impide = noSePuede(ficha);
        return `<li><button type="button" class="ts-plano ts-pieza" data-id="${escapa(ficha.id)}"${impide ? ' disabled' : ''}>${portal.icono(ficha.id, 48)}` +
          `<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(ficha.rareza)} · vale ${portal.numero(portal.valor(ficha.id))} MP</small>` +
          `${impide ? `<small class="ts-efecto">No se puede: ${escapa(impide)}.</small>` : ''}</span></button></li>`;
      }).join('');
      const marco = base.ventana('Enterrar un objeto', `<p class="ts-nota">Elige qué vas a enterrar. Después eliges por cuánto tiempo.</p><ul class="ts-lista">${filas}</ul>`, 'ts-ventana-capsula');
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-pieza');
        if (!boton || boton.disabled) return;
        marco.close();
        eligePlazo(base.pieza(boton.dataset.id));
      });
    }

    function eligePlazo(ficha) {
      const yaTiene = (base.guardado().anejo[ficha.id] || {}).d | 0, valeHoy = portal.valor(ficha.id);
      const plazos = PLAZOS.map(([dias, nombre]) => {
        const sirve = dias > yaTiene;
        return `<li><button type="button" class="ts-plano ts-plazo" data-dias="${dias}"${sirve ? '' : ' disabled'}><b class="ts-nombre">${nombre}</b>` +
          `<small>${sirve ? `Sale el ${base.fechaLarga(Date.now() + dias * base.DIA)}` : 'Ya pasó ese tiempo bajo tierra'}</small>` +
          `<span class="ts-sube">+${masValor(dias)} %</span><small>${sirve ? `valdrá ${portal.numero(valorAnejo(ficha.id, dias))} MP` : ''}</small></button></li>`;
      }).join('');
      const marco = base.ventana(`Enterrar ${escapa(ficha.nombre)}`,
        `<div class="ts-capsula-pieza">${portal.icono(ficha.id, 72)}<p><b>${escapa(ficha.nombre)}</b><br><small>Hoy vale ${portal.numero(valeHoy)} MP</small></p></div>` +
        `<p class="ts-nota">¿Cuánto tiempo se queda bajo tierra? Si la sacas antes de tiempo, vuelve como entró.</p><ul class="ts-plazos">${plazos}</ul>`, 'ts-ventana-capsula');
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-plazo');
        if (!boton || boton.disabled) return;
        marco.close();
        entierra(ficha, +boton.dataset.dias);
      });
    }

    function entierra(ficha, dias) {
      if (capsulas().length >= HOYOS || noSePuede(ficha) || !portal.quita(ficha.id)) {
        portal.avisa('No se pudo enterrar ese objeto.', true);
        return;
      }
      capsulas().push({ id: ficha.id, ini: Date.now(), dias });
      portal.diario(`Enterré ${base.enFrase(ficha.nombre)} en una cápsula del tiempo.`);
      portal.guarda();
      pinta();
      portal.avisa(`Enterraste ${base.enFrase(ficha.nombre)}. Vuelve el ${base.fechaLarga(Date.now() + dias * base.DIA)} para sacarla añeja.`);
    }

    // ------------------------------------------------------------ desenterrar

    function saca(lugar) {
      const capsula = capsulas()[lugar];
      if (!capsula) return;
      const ficha = base.pieza(capsula.id), nombre = ficha ? ficha.nombre : 'Ese objeto';
      if (ficha && base.tengo(capsula.id)) {
        portal.dialogo({
          titulo: 'Ya tienes una igual', icono: portal.icono(capsula.id, 96), nombre,
          texto: 'En tu mochila ya hay otra igual y no caben dos. Guárdala en tu caja fuerte o ponla a la venta en tu tienda, y vuelve por esta.',
          botones: [{ txt: 'Entendido', cls: 'azul' }],
        });
        return;
      }
      const { falta } = estadoDe(capsula, Date.now(), base.DIA);
      if (!falta) {
        desentierra(lugar, true);
        return;
      }
      portal.dialogo({
        titulo: '¿Sacarla antes de tiempo?', icono: portal.icono(capsula.id, 96), nombre,
        texto: `Le faltan ${base.cuantoFalta(falta)}. Si la sacas ahora vuelve a tu mochila como entró, sin añejarse.`,
        botones: [{ txt: 'Dejarla enterrada', cls: 'verde-b' }, { txt: 'Sacarla ya', cls: 'gris', fn: () => desentierra(lugar, false) }],
      });
    }

    function desentierra(lugar, aneja) {
      const [capsula] = capsulas().splice(lugar, 1);
      const ficha = base.pieza(capsula.id);
      if (!ficha) {                      // una pieza que ya no existe en el catálogo: solo se libera el hoyo
        portal.guarda();
        pinta();
        return;
      }
      portal.pon(ficha.id);
      if (!aneja) {
        portal.guarda();
        pinta();
        portal.avisa(`${ficha.nombre} volvió a tu mochila como entró.`);
        return;
      }
      const mio = base.guardado(), valiaAntes = portal.valor(ficha.id);
      mio.anejo[ficha.id] = marcaAlSalir(mio.anejo[ficha.id], capsula.dias, new Date().getFullYear());
      base.anota(ficha.id, 'anejo', capsula.dias);
      portal.diario(`Desenterré ${base.enFrase(ficha.nombre)}: salió añeja después de ${capsula.dias} días.`);
      portal.guarda();
      pinta();
      const vale = portal.valor(ficha.id);
      portal.dialogo({
        titulo: '¡Salió añeja!', icono: portal.icono(ficha.id, 96), nombre: ficha.nombre,
        texto: `Pasó ${capsula.dias} días bajo tierra y volvió a tu mochila con el brillo de las cosas antiguas. ` +
          (vale > valiaAntes ? `Antes valía ${portal.numero(valiaAntes)} MP y ahora vale ${portal.numero(vale)} MP.` : `Vale ${portal.numero(vale)} MP.`),
        botones: [{ txt: 'Ver mis tesoros', cls: 'azul', href: `tesoros.html?pieza=${encodeURIComponent(ficha.id)}` }, { txt: '¡Qué bien!', cls: 'verde-b' }],
      });
    }

    zona.addEventListener('click', (toque) => {
      if (toque.target.closest('.ts-entierra')) eligePieza();
      const boton = toque.target.closest('.ts-saca');
      if (boton) saca(+boton.dataset.lugar);
    });
    pinta();
    return { pinta };
  };

  tesoros.capsulas.reglas = { HOYOS, PLAZOS, estadoDe, marcaAlSalir };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
