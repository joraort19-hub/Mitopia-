// Mitopía · La Trenza: un nudo por dentro.
//
// De arriba abajo: qué pasó y dónde, las tres versiones, las preguntas que lo aprietan, los objetos que se acuerdan, el secreto
// y el cabo que lleva a otro nudo. Se vuelve a pintar entero cada vez que algo cambia; el texto pesado ya está descargado.
import { LUGARES, NUDOS, HILOS as LOS_HILOS, PERSONAJES, TRAMOS } from './indice.js';
import { conArticulo, elIcono, hayDondeGuardar, ic, laCara, laVista, loGanado, loQueCuesta, porPrecio, suena } from './piezas.js';
import { HILOS, PARA_EL_DOBLE, abreLaVersion, aprieta, comoSeAbre, cuantasVersiones, estaApretado, faltanParaElDoble, leeElSecreto, losTuyos, oyeLaMemoria, seAbre,
  seLeeElSecreto, yaConto, yaSeOyo } from './reglas.js';

const DE_ENTRADA = 3;                        // los objetos que se ofrecen para abrir una versión
const A_LA_VISTA = 5;                        // los que se ven de cada hilo antes de «Ver los otros»

const enSerie = (partes) => (partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`);

export async function pinta(comun, zona, nudo) {
  const { portal } = comun, { escapa } = portal, historia = (await import(`./nudos/${nudo.id}.js`)).default;
  const contestadas = {};                    // { 0: true }: las preguntas ya contestadas bien
  const conMitpet = (texto) => escapa(texto).replaceAll('{mitpet}', escapa(portal.mitpet()));
  const lugar = NUDOS.indexOf(nudo), antes = NUDOS[lugar - 1], despues = NUDOS[lugar + 1];

  /* ---------- qué pasó y dónde ---------- */

  function laEntrada() {
    const lugares = nudo.lugares.map((clave) => `<a href="${LUGARES[clave].pagina}">${escapa(LUGARES[clave].nombre)}</a>`);
    const quienes = nudo.quienes.map((id) => `<li><img src="img/personajes/${id}-c.webp" width="52" height="52" alt="" decoding="async"><span>${escapa(PERSONAJES[id])}</span></li>`);
    return `<header class="tz-de-un-nudo"><div class="tz-donde-fue">${laVista(nudo.lugares[0], '(max-width:760px) 92vw, 460px')}</div>
      <div><p class="tz-cuando">${escapa(TRAMOS[nudo.tramo - 1].titulo)}. ${escapa(nudo.cuando)}</p><h2 tabindex="-1">${escapa(nudo.titulo)}</h2><p class="tz-gancho">${escapa(nudo.gancho)}</p>
      <p class="tz-paso">${ic('mapa')} <span>Dónde fue: ${lugares.length > 3 ? `${lugares.slice(0, 3).join(', ')} y ${lugares.length - 3} ${lugares.length === 4 ? 'lugar más' : 'lugares más'}` : enSerie(lugares)}</span></p>
      ${quienes.length ? `<ul class="tz-quienes" aria-label="Estuvieron ahí">${quienes.join('')}</ul>` : ''}</div></header>`;
  }

  /* ---------- las tres versiones ---------- */

  const elEnlace = (id) => `<a class="tz-objeto" href="${portal.ficha(id)}">${portal.icono(id, 40)}<span><b>${escapa(portal.nombre(id))}</b><small>${loQueCuesta(portal, id)}</small></span></a>`;

  /** Lo que se ofrece cuando una versión sigue cerrada: con qué se abre, según lo que tenga quien juega. */
  function comoAbrirla(hilo) {
    const como = comoSeAbre(portal, comun.mio, nudo, hilo), abre = (texto) => `<p><button type="button" class="btn verde-b" data-abre="${hilo}">${texto}</button></p>`;
    if (como === 'prestado') return `<p class="tz-nota">Este objeto te lo prestan, para que veas cómo es.</p>${abre('Oír esta versión')}`;
    if (como === 'objeto') {
      const [mio] = losTuyos(portal, nudo, hilo);
      return `<p class="tz-tuyo">${portal.icono(mio, 48)}<span>Tu objeto <b>${escapa(portal.nombre(mio))}</b> estuvo ahí.</span></p>${abre('Oír lo que recuerda')}`;
    }
    const baratos = nudo.objetos[hilo].filter((id) => portal.precio(id)).sort(porPrecio(portal)).slice(0, DE_ENTRADA);
    return `<p class="tz-nota">Se abre con cualquier objeto ${conArticulo(hilo, true)} que haya estado ahí. Hay ${nudo.objetos[hilo].length}; estos son los más fáciles de conseguir:</p>${baratos.map(elEnlace).join('')}` +
      (como === 'hilito' ? abre('Gastar un hilito') : '');
  }

  function laVersion(hilo) {
    const { quien, cara, texto } = historia[hilo], oida = yaSeOyo(comun.mio, nudo, hilo), { nombre, tema } = LOS_HILOS[hilo];
    return `<article class="tz-version tz-de-${hilo}${oida ? '' : ' tz-por-oir'}" data-version="${hilo}"><h3>${elIcono(hilo)}<span>${nombre}<small>${tema}</small></span></h3>
      <div class="tz-quien">${laCara(cara, hilo, 56)}<b>${escapa(quien)}</b></div>
      ${oida ? `<p class="tz-texto">${escapa(texto)}</p>` : comoAbrirla(hilo)}<div class="tz-dicho" aria-live="polite"></div></article>`;
  }

  /* ---------- apretar el nudo ---------- */

  function lasPreguntas() {
    const faltan = HILOS.length - cuantasVersiones(comun.mio, nudo);
    if (faltan) {
      return `<p class="tz-nota centro">Para apretarlo hay que saber quién hizo qué. Te ${faltan === 1 ? 'falta oír una versión' : `faltan ${faltan} versiones por oír`}.</p>`;
    }
    return `<p>Cada pregunta tiene un solo hilo. Si dudas, vuelve a leer: nada se pierde por fallar.</p><ol class="tz-preguntas">${historia.preguntas.map(([pregunta], cual) => `<li data-pregunta="${cual}"${contestadas[cual] ? ' class="tz-bien"' : ''}><p>${escapa(pregunta)}</p>
      <div>${HILOS.map((hilo) => `<button type="button" data-es="${hilo}"${contestadas[cual] ? ` disabled${historia.preguntas[cual][1] === hilo ? ' class="tz-es"' : ''}` : ''}>${elIcono(hilo)} ${LOS_HILOS[hilo].nombre}</button>`).join('')}</div></li>`).join('')}</ol>`;
  }

  const quienLoApreto = () => `<div class="tz-manos"><h3>${conMitpet(historia.manos.quien)}</h3><p>${conMitpet(historia.manos.texto)}</p><blockquote>${conMitpet(historia.ley)}</blockquote></div>`;

  /* ---------- los objetos que se acuerdan ---------- */

  function unObjeto(id) {
    const tuyo = portal.tiene(id), oido = yaConto(comun.mio, id), pie = tuyo ? 'Oír lo que recuerda' : loQueCuesta(portal, id);
    const dentro = `${portal.icono(id, 48)}<span><b>${escapa(portal.nombre(id))}</b>${tuyo && oido ? `<span class="tz-memoria">${escapa(historia.papeles[id])}</span>` : `<small>${pie}</small>`}</span>`;
    if (tuyo && !oido) return `<li><button type="button" class="tz-objeto tz-por-contar" data-memoria="${id}">${dentro}</button></li>`;
    return `<li><a class="tz-objeto${tuyo ? ' tz-contado' : ' tz-falta'}" href="${portal.ficha(id)}">${dentro}</a></li>`;
  }

  function losObjetos(hilo) {
    const precio = porPrecio(portal), orden = (uno, otro) => portal.tiene(otro) - portal.tiene(uno) || precio(uno, otro);
    const suyos = [...nudo.objetos[hilo]].sort(orden), tuyos = losTuyos(portal, nudo, hilo).length, corte = Math.max(A_LA_VISTA, tuyos), resto = suyos.slice(corte);
    return `<section class="tz-de-${hilo}"><h3>${elIcono(hilo)}<span>${LOS_HILOS[hilo].nombre}<small>Tienes ${tuyos} de ${suyos.length}</small></span></h3><ul>${suyos.slice(0, corte).map(unObjeto).join('')}</ul>
      ${resto.length ? `<details data-resto="${hilo}"><summary>${resto.length === 1 ? 'Ver el que falta' : `Ver los otros ${resto.length}`}</summary><ul>${resto.map(unObjeto).join('')}</ul></details>` : ''}</section>`;
  }

  /* ---------- el nudo doble ---------- */

  function elSecreto() {
    if (comun.mio.secretos[nudo.id]) return `<p class="tz-secreto">${escapa(historia.secreto)}</p>`;
    if (seLeeElSecreto(portal, comun.mio, nudo)) return '<p>Tienes tres objetos de cada hilo y el nudo está apretado. Entre todos se acordaron de algo más.</p><p><button type="button" class="btn verde-b" data-secreto>Leer el secreto</button></p>';
    const faltan = Object.entries(faltanParaElDoble(portal, nudo)).filter(([, cuantos]) => cuantos).map(([hilo, cuantos]) => `${cuantos} ${conArticulo(hilo, true)}`);
    const pasos = [estaApretado(comun.mio, nudo) ? '' : 'apretar el nudo', faltan.length ? `juntar ${enSerie(faltan)}` : ''].filter(Boolean);
    return `<p>Con ${PARA_EL_DOBLE} objetos de cada hilo el nudo se vuelve doble y cuenta su secreto. Te falta ${enSerie(pasos)}.</p>`;
  }

  /* ---------- la página ---------- */

  function pintalo() {
    const { mio } = comun, abierto = seAbre(mio, nudo, NUDOS), apretado = estaApretado(mio, nudo), [otro, frase] = historia.cabo;
    const abiertos = [...zona.querySelectorAll('details[data-resto][open]')].map(({ dataset }) => dataset.resto);
    zona.innerHTML = `<p class="tz-regresa"><a href="#trenza">${ic('flecha')} Toda la trenza</a></p>${laEntrada()}
      ${abierto ? `<div class="tz-versiones">${HILOS.map(laVersion).join('')}</div>
      <section class="caja tz-apretar" id="apretar"><h2 tabindex="-1">${apretado ? 'Quién amarró este nudo' : 'Aprieta el nudo'}</h2><div class="in"><div class="tz-premio"></div>${apretado ? quienLoApreto() : lasPreguntas()}</div></section>`
        : `<section class="caja"><h2>Todavía no pasa</h2><div class="in"><p>Este nudo es la punta de la trenza. Se abre cuando los otros ${NUDOS.length - 1} estén apretados. Sus objetos ya andan por ahí, y si les preguntas dicen que se acuerdan de algo que todavía no pasa.</p></div></section>`}
      <section class="caja tz-se-acuerdan"><h2>Los objetos que se acuerdan</h2><div class="in"><div class="tz-tres-columnas">${HILOS.map(losObjetos).join('')}</div></div></section>
      ${abierto ? `<section class="caja tz-doble"><h2>El secreto del nudo</h2><div class="in"><div class="tz-premio"></div>${elSecreto()}</div></section>` : ''}
      ${apretado ? `<a class="tz-cabo" href="#${otro}"><span>${escapa(frase)}</span><b>Seguir el cabo hasta «${escapa(NUDOS.find(({ id }) => id === otro).titulo)}»</b></a>` : ''}
      <nav class="tz-vecinos" aria-label="Los nudos de junto">${antes ? `<a href="#${antes.id}"><small>Antes</small>${escapa(antes.titulo)}</a>` : '<span></span>'}${despues ? `<a href="#${despues.id}"><small>Después</small>${escapa(despues.titulo)}</a>` : '<span></span>'}</nav>`;
    abiertos.forEach((hilo) => { zona.querySelector(`[data-resto="${hilo}"]`).open = true; });
    atiende();
    comun.alCambiar();
  }

  function atiende() {
    const alTocar = (selector, hace) => zona.querySelectorAll(selector).forEach((boton) => boton.addEventListener('click', () => hace(boton)));

    alTocar('[data-abre]', ({ dataset: { abre: hilo } }) => {
      if (!nudo.primero && !hayDondeGuardar(portal)) return;
      const hecho = abreLaVersion(portal, comun.mio, nudo, hilo);
      if (!hecho.nueva) return;
      pintalo();
      const version = zona.querySelector(`[data-version="${hilo}"]`);
      version.classList.add('tz-recien');
      version.querySelector('.tz-dicho').innerHTML = loGanado(portal, hecho);
      version.querySelector('.tz-texto').tabIndex = -1;
      version.querySelector('.tz-texto').focus({ preventScroll: true });
      suena(portal);
    });

    alTocar('[data-pregunta] button', (boton) => {
      const renglon = boton.closest('[data-pregunta]'), cual = Number(renglon.dataset.pregunta);
      if (historia.preguntas[cual][1] !== boton.dataset.es) {
        boton.disabled = true;
        boton.classList.add('tz-no-es');
        return;
      }
      contestadas[cual] = true;
      renglon.classList.add('tz-bien');
      renglon.querySelectorAll('button').forEach((uno) => { uno.disabled = true; });
      boton.classList.add('tz-es');
      portal.nota(330 + cual * 62, 0.35);
      if (Object.keys(contestadas).length === historia.preguntas.length) quedoApretado();
    });

    alTocar('[data-memoria]', (boton) => {
      const { memoria: id } = boton.dataset, hecho = oyeLaMemoria(portal, comun.mio, id);
      if (!hecho.nueva) return;
      boton.closest('li').outerHTML = unObjeto(id).replace('</a></li>', `</a>${loGanado(portal, hecho)}</li>`);
      portal.nota(440, 0.4);
      comun.alCambiar();
    });

    alTocar('[data-secreto]', () => {
      const hecho = leeElSecreto(portal, comun.mio, nudo);
      pintalo();
      zona.querySelector('.tz-doble .tz-premio').innerHTML = loGanado(portal, hecho);
      zona.querySelector('.tz-doble').classList.add('tz-recien');
      suena(portal);
    });
  }

  function quedoApretado() {
    const hecho = aprieta(portal, comun.mio, nudo, NUDOS);
    if (!hecho.nuevo) return;
    pintalo();
    const caja = zona.querySelector('.tz-apretar'), titulo = caja.querySelector('h2');
    const demas = hecho.fin ? 'La trenza está entera' : hecho.tierra ? `Apretaste todos los nudos ${escapa(portal.enTierra(nudo.tierra, 'de'))}` : '';
    caja.querySelector('.tz-premio').innerHTML = loGanado(portal, hecho, demas);
    caja.classList.add('tz-recien');
    suena(portal, true);
    caja.scrollIntoView({ block: 'start', behavior: portal.quieto() ? 'auto' : 'smooth' });
    titulo.focus({ preventScroll: true });
  }

  pintalo();
}
