// Mitopía · pociones: tu Botiquín (página pociones.html?hoja=botiquin).
//
// Arriba, las pociones que están haciendo efecto y cuánto les queda; abajo, las dosis listas. Para usar una se elige, paso a
// paso, lo que haga falta (a qué Mitpet, en qué tierra, qué misión…). Si ya hay otra de su clase, pregunta antes de cambiarla.
// Tomarla es la acción «pocion» del portal (portal/src/pociones/usa.js): aquí solo se escoge.
//
// Con «?ver=<poción>» la página baja hasta ella.
(function (tesoros) {
  'use strict';

  const DEL_MITPET = ['remedio', 'filtro'];    // las que toma un Mitpet; las demás son de quien juega
  const BARRAS = [['h', 'Hambre'], ['e', 'energía'], ['f', 'felicidad'], ['l', 'limpieza']];
  const PREGUNTA = {
    mitpet: '¿A quién se la das?', viajero: '¿A quién traes de vuelta?', talento: '¿A quién le prestas un talento?', tierra: '¿En qué tierra?',
    tienda: '¿Qué tienda se surte?', mision: '¿Qué misión cambias?', platillo: '¿De cuál platillo?',
  };
  const DE_LOS_TALENTOS = '¿Qué talento le prestas?', LA_PAREJA = ['¿Quién la toma primero?', '¿Y con quién la comparte?'];

  tesoros.botiquin = function (portal, base, { recetario, alacena, trazos, lista }) {
    const zona = portal.uno('#botiquin-dyn');
    if (!zona) return true;
    const { escapa, pociones, tierras } = portal, mitpets = () => portal.partida().pets || [], pedida = portal.consulta.get('ver') || '';

    // ------------------------------------------------------------ las que hacen efecto

    /** [{ una: lo anotado de esa poción, de: el lugar del Mitpet que la tomó, o -1 }] */
    function activas() {
      const deQuienJuega = recetario.CLASES.filter(({ clave }) => !DEL_MITPET.includes(clave)).map(({ clave }) => ({ una: pociones.activa(clave), de: -1 }));
      return [...deQuienJuega, ...mitpets().flatMap((mitpet, de) => DEL_MITPET.map((clave) => ({ una: pociones.activa(clave, mitpet), de })))].filter(({ una }) => una);
    }

    /** Lo que se eligió al tomarla, cuando importa para saber qué está haciendo. */
    function loElegido({ p, t, quedan }) {
      if (quedan) return quedan === 1 ? 'Le queda una partida.' : `Le quedan ${quedan} partidas.`;
      const { pide } = pociones.ficha(p), elegido = t && (pociones.opciones(pide).find(([clave]) => clave === t) || [])[1];
      return !elegido ? '' : pide === 'talento' ? `Talento prestado: ${escapa(elegido)}.` : `En ${escapa(elegido)}.`;
    }

    function laActiva({ una, de }) {
      const { nombre, hace, dura } = pociones.ficha(una.p), quien = mitpets()[de], falta = una.hasta - Date.now();
      const parte = Math.round(100 * falta / (una.hasta - una.desde)), espera = dura === 'uso';
      return `<li class="po-activa">${quien ? `<span class="po-de">${portal.retrato(de, 56, quien.name)}</span>` : ''}${trazos.frasco(una.p, 72)}<div><b class="ts-nombre">${escapa(nombre)}${quien ? ` en ${escapa(quien.name)}` : ''}</b><p>${escapa(hace)} ${loElegido(una)}</p>` +
        `<span class="po-queda" role="img" aria-label="Le queda el ${parte} %"><i style="width:${parte}%"></i></span><small>${espera ? 'Espera su momento' : 'Hace efecto'}: quedan ${base.cuantoFalta(falta)}</small></div></li>`;
    }

    /** Lo que se vio con «Ojo de Kiko», hasta el día en que llega. */
    function loDeKiko() {
      const { kiko } = pociones.lee();
      if (!kiko) return '';
      const [ano, mes, dia] = kiko.d.split('-'), llega = new Date(+ano, mes - 1, +dia, 23, 59);
      if (llega < Date.now()) return '';
      const piezas = kiko.l.map(base.pieza).filter(Boolean);
      return `<div class="caja po-kiko"><h2>Lo que trae Kiko</h2><div class="in"><p class="ts-nota">Llega el ${llega.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })} con estos tesoros. De cada uno trae uno solo.</p>` +
        `<ul>${piezas.map((ficha) => `<li>${portal.icono(ficha.id, 56)}<span>${escapa(ficha.nombre)}</span><small>${portal.numero(ficha.precio)} MP</small></li>`).join('')}</ul></div></div>`;
    }

    // ------------------------------------------------------------ las dosis listas

    function laDosis(id) {
      const { nombre, clase, hace } = pociones.ficha(id), cuantas = pociones.dosis(id), espera = pociones.porQueGuardarla(id);
      const mejor = alacena.seMide(id) ? Math.max(...pociones.lee().dosis[id]) : 0, { color, nombre: suClase } = recetario.claseDe(clase);
      return `<li class="po-dosis-lista${id === pedida ? ' pedida' : ''}" data-id="${id}" style="--clase:${color}">${trazos.frasco(id, 96, { gala: trazos.conGala(id) })}<div><b class="ts-nombre">${escapa(nombre)}</b><small>${trazos.signo(clase, 16)} ${suClase}. ${cuantas === 1 ? 'Una dosis' : `${cuantas} dosis`}${mejor ? `. Bien medida: dura ${mejor} % más` : ''}</small><p>${escapa(hace)}</p>` +
        `${espera ? `<p class="po-espera">${escapa(espera)}</p>` : `<button type="button" class="verde-b po-usa">Usarla</button>`}</div></li>`;
    }

    function pinta() {
      const orden = recetario.CLASES.map(({ clave }) => clave), activos = activas();
      const listas = pociones.todas().filter(pociones.dosis).sort((una, otra) => orden.indexOf(pociones.ficha(una).clase) - orden.indexOf(pociones.ficha(otra).clase));
      zona.innerHTML = `${activos.length ? `<div class="caja"><h2>Haciendo efecto</h2><div class="in"><ul class="po-activas">${activos.map(laActiva).join('')}</ul></div></div>` : ''}${loDeKiko()}` +
        `<div class="caja"><h2>Tus dosis</h2><div class="in">${listas.length ? `<p class="ts-nota">De cada poción puedes usar una dosis al día.</p><ul class="po-dosis-listas">${listas.map(laDosis).join('')}</ul>` :
          `<div class="ts-vacio"><p>${alacena.conocidas().length ? 'No te queda ninguna dosis.' : 'Tu Botiquín está vacío. Doña Ruda te enseña a preparar la primera poción.'}</p><p><a class="btn verde-b" href="pociones.html">Ir al caldero</a></p></div>`}</div></div>`;
      portal.pintaRetratos();
      const laPedida = zona.querySelector('.pedida');
      if (laPedida) laPedida.scrollIntoView({ block: 'center' });
    }

    // ------------------------------------------------------------ usar una

    const delMitpet = (id, lugar) => {
      const { name, needs } = mitpets()[lugar], conBarras = pociones.ficha(id).clase === 'remedio';
      return { valor: `${lugar}`, dibujo: portal.retrato(lugar, 48, name), nombre: name, dice: conBarras ? BARRAS.map(([clave, barra]) => `${barra} ${Math.round(needs[clave])}`).join(', ') : '' };
    };
    const deLoDemas = (id, valor) => {
      const { clase, pide } = pociones.ficha(id), [, nombre] = pociones.opciones(pide).find(([clave]) => clave === valor);
      return { valor, dibujo: tierras[valor] ? trazos.agua(valor, 48) : trazos.signo(clase, 34), nombre };
    };

    /** Lo que sigue por elegir: { parte, titulo, filas de la lista, con: lo elegido más esa fila }; null si ya está todo. */
    function loQueSigue(id, elegido) {
      const { pide } = pociones.ficha(id), elecciones = pociones.elecciones(id);
      if (pide === 'pareja') {
        const primero = elegido.i, otros = [...new Set(elecciones.flatMap(({ i, j }) => (primero === undefined ? [i, j] : primero === i ? [j] : primero === j ? [i] : [])))];
        if (elegido.j !== undefined) return null;
        return { titulo: LA_PAREJA[primero === undefined ? 0 : 1], valores: otros, fila: (lugar) => delMitpet(id, lugar),
          con: (lugar) => (primero === undefined ? { i: +lugar } : { i: Math.min(primero, +lugar), j: Math.max(primero, +lugar) }) };
      }
      const posibles = elecciones.filter((una) => Object.keys(elegido).every((parte) => una[parte] === elegido[parte]));
      const parte = ['i', 't'].find((cual) => cual in posibles[0] && !(cual in elegido));
      if (!parte) return null;
      const titulo = parte === 't' && pide === 'talento' ? DE_LOS_TALENTOS : PREGUNTA[pide];
      return { titulo, valores: [...new Set(posibles.map((una) => una[parte]))], fila: (valor) => (parte === 'i' ? delMitpet(id, valor) : deLoDemas(id, valor)),
        con: (valor) => ({ ...elegido, [parte]: parte === 'i' ? +valor : valor }) };
    }

    /** Por qué no sirve lo elegido hasta ahora, sea lo que sea lo que falte; '' si sirve. */
    function porQueNo(id, elegido) {
      const sigue = loQueSigue(id, elegido);
      if (!sigue) return pociones.impide(id, elegido);
      const razones = sigue.valores.map((valor) => porQueNo(id, sigue.con(valor)));
      return razones.includes('') ? '' : razones[0] || 'No hay con quién compartirla.';
    }

    function toma(id, elegido, cambia) {
      const enlace = document.createElement('a');            // como enlace, para que el portal recuerde a qué altura estabas
      enlace.href = pociones.direccion(id, elegido, cambia);
      zona.append(enlace);
      enlace.click();
    }

    function confirma(id, elegido, otra) {
      const { nombre } = pociones.ficha(id), quien = mitpets()[elegido.i], laMisma = otra.id === id;
      const marco = base.ventana('¿La cambias?', `<div class="po-frascos">${trazos.frasco(otra.id, 96)}${trazos.frasco(id, 130)}</div><p class="po-hace">${quien ? `En ${escapa(quien.name)} t` : 'T'}odavía hace efecto ${laMisma ? 'otra dosis de' : ''} ${escapa(otra.nombre)}: le quedan ${otra.falta}. ${laMisma ? 'Si tomas otra, empieza a contar de nuevo.' : `Dos de la misma clase no se mezclan: si tomas ${escapa(nombre)}, la otra se pierde.`}</p>` +
        '<p class="po-pie"><button type="button" class="ts-cierra">Mejor espero</button><button type="button" class="verde-b po-cambia">Tomarla ya</button></p>', 'po-ventana-ficha');
      marco.querySelector('.po-cambia').addEventListener('click', () => toma(id, elegido, true));
    }

    /** Da el siguiente paso: pregunta lo que falte, avisa si se pierde otra o la toma. Con una sola opción, no pregunta. */
    function usa(id, elegido = {}) {
      const sigue = loQueSigue(id, elegido);
      if (!sigue) {
        const otra = pociones.laQueSePierde(id, elegido);
        if (otra) confirma(id, elegido, otra);
        else toma(id, elegido);
        return;
      }
      const filas = sigue.valores.map((valor) => ({ ...sigue.fila(valor), impide: escapa(porQueNo(id, sigue.con(valor))) }));
      if (filas.length === 1) {
        usa(id, sigue.con(sigue.valores[0]));
        return;
      }
      lista.elige({ titulo: sigue.titulo, nota: escapa(pociones.ficha(id).hace), filas, alElegir: (valor) => usa(id, sigue.con(valor)) });
      portal.pintaRetratos();
    }

    zona.addEventListener('click', ({ target }) => {
      if (target.closest('.po-usa')) usa(target.closest('[data-id]').dataset.id);
    });
    pinta();
    return { usa };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
