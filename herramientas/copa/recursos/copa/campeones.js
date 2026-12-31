// Mitopía · la Copa del Gran Árbol: el Muro de Campeones (página copa.html?hoja=campeones), tu vitrina y el Heraldo Deportivo.
//
// El Muro lo guarda el servidor: una placa numerada por cada copa ganada. Si no contesta, se ve tu placa y se dice por qué
// faltan las demás. La numeración empieza en el 1 y antes hay un hueco (#hueco-del-muro): ver estadio.js.
//
// Usa de `portal`: copa, escapa, numero y uno. Funciona también sin cuenta.
(function (tesoros) {
  'use strict';

  const CRONICAS_A_LA_VISTA = 9;

  // Cómo se cuenta un duelo en el Heraldo Deportivo. {gana}, {pierde}, {marcador}, {carta} y {campo} se llenan con lo que pasó.
  const TITULARES = {
    apretado: ['{gana} lo decidió en la última carta', '{gana} y {pierde} dejaron sin uñas a la grada', 'Por una hoja: {gana}'],
    claro: ['{gana} no soltó la mesa', 'Tarde redonda de {gana}', '{gana} se llevó las hojas a carretadas'],
    empate: ['Ni para allá ni para acá', 'La mesa se partió a la mitad'],
  };
  const NOTAS = {
    apretado: ['Quedaron {marcador}. «{carta}» puso el punto final cuando la Fronda ya no quería ver.', 'El {marcador} se definió con «{carta}» sobre la raíz. {pierde} pidió la revancha antes de levantarse.'],
    claro: ['Marcador final: {marcador}. «{carta}» fue la carta del duelo y {pierde} la aplaudió de pie.', 'Un {marcador} sin discusión en {campo}. Al final compartieron la merienda, como manda la costumbre.'],
    empate: ['{marcador} en {campo}. Don Sabio cerró el libro, lo volvió a abrir y confirmó que sí, empataron.'],
  };

  tesoros.campeones = function (portal, base, publicado) {
    const zona = portal.uno('#campeones-dyn');
    if (!zona) return null;
    const { copa, escapa } = portal, { datos } = copa, { comun, combatientes, tabla, campos } = publicado, voz = window.MITOPIA_VOZ;
    const { trofeo } = comun, COPAS = datos.torneos;
    let muro = null, contesto = false;

    // --- tu vitrina

    function laVitrina() {
      if (!copa.conCuenta()) return '';
      const { torneos, corona, estampas } = copa.lee(), jugo = Object.values(torneos).some(({ intentos }) => intentos);
      const repisa = (tiene, dibujo, falta) => `<li class="${tiene ? '' : 'falta'}">${dibujo}<b>${escapa(falta.nombre)}</b><small>${tiene ? falta.lograda : falta.como}</small></li>`;
      const lasCopas = COPAS.map((torneo) => {
        const mia = torneos[torneo.clave] || {};
        return repisa(mia.ganada, trofeo(torneo.trofeo, 96), { nombre: torneo.nombre, lograda: `Ganada el ${voz.dia(mia.ganada)}${mia.placa ? ` · placa ${mia.placa}` : ''}`, como: 'Tres duelos seguidos' });
      }).join('');
      const cuantas = Object.keys(estampas).length;
      return comun.caja('trofeo', 'Tu vitrina', `<ul class="co-vitrina">${lasCopas}${repisa(corona, trofeo(datos.corona.trofeo, 96), { nombre: datos.corona.trofeo.nombre, lograda: `Tuya desde el ${voz.dia(corona)}`, como: 'Las tres copas' })}` +
        `${repisa(jugo, trofeo({ dibujo: 'img/duelo/banderin.webp', nombre: 'Banderín de la Primera Copa' }, 96), { nombre: 'Banderín', lograda: 'Estuviste en la primera edición', como: 'Entra a una llave' })}</ul>` +
        `<p class="ts-nota">Llevas <a href="copa.html?hoja=los-diez">${cuantas} de ${combatientes.DIEZ.length} estampas</a>.${copa.enQueVa().fase === 'despues' ? '' : ' Todo esto solo se gana en la primera edición.'}</p>`);
    }

    // --- el Muro

    const placa = ({ numero, nombre, copa: clave, cuando, corona }) => `<li class="co-la-placa${corona ? ' con-corona' : ''}"><small>N.º ${portal.numero(numero)}</small>${trofeo(comun.porClave(clave).trofeo, 48)}<b>${escapa(nombre)}</b><small>${escapa(comun.porClave(clave).nombre)}<br>${voz.enTabla(cuando)}</small></li>`;
    const ELHUECO = '<li id="hueco-del-muro" class="co-hueco-del-muro"><span aria-hidden="true"></span><small>Aquí hubo una placa. La marca es más vieja que el Estadio.</small></li>';

    function elMuro() {
      const placas = (muro && muro.placas) || [];
      const nota = !contesto ? '<div data-espera></div>' : !muro ? '<p class="ts-novedad">Ahora no se puede leer el Muro completo: falta conexión con el Mundo en línea. Las placas están a salvo.</p>' :
        placas.length ? '' : '<p class="ts-nota">Todavía no hay placas. La número 1 puede llevar tu nombre.</p>';
      return comun.caja('cuadro', 'El Muro de Campeones', `<p>Cada copa ganada deja una placa en la raíz, con su número. No se borran.</p>${nota}<ol class="co-muro">${ELHUECO}${placas.map(placa).join('')}</ol>`, 'co-el-muro', muro && muro.total ? `${portal.numero(muro.total)} ${muro.total === 1 ? 'placa' : 'placas'}` : '');
    }

    // --- el Heraldo Deportivo

    function cronica(duelo) {
      const resultado = tabla.resultado(duelo), { yo, el, gana, puntos, rondas } = resultado, nombres = { yo: combatientes.por(yo).nombre, el: combatientes.por(el).nombre };
      const tono = gana === 'empate' ? 'empate' : Math.abs(puntos[0] - puntos[1]) <= 1 ? 'apretado' : 'claro';
      const decisiva = [...rondas].reverse().map(({ fallo }) => fallo).find((fallo) => fallo.gana && (gana === 'empate' || fallo.gana === gana));
      const valores = {
        gana: nombres[gana] || '', pierde: nombres[gana === 'yo' ? 'el' : 'yo'], marcador: `${Math.max(...puntos)} a ${Math.min(...puntos)}`,
        carta: decisiva ? (decisiva.gana === 'yo' ? decisiva.mia : decisiva.suya).nombre : '', campo: campos.por(duelo.campo).nombre,
      };
      const llena = (lista) => lista[duelo.numero % lista.length].replace(/\{(\w+)\}/g, (_, cual) => escapa(valores[cual]));
      const portada = combatientes.por({ yo, el }[gana] || yo);
      return `<li class="${duelo.final ? 'final' : ''}">${combatientes.cara(portada, duelo.final ? 96 : 56)}<div><b>${duelo.final && gana !== 'empate' ? `¡${escapa(valores.gana)} gana la Gran Final!` : llena(TITULARES[tono])}</b><p>${llena(NOTAS[tono])}</p><small>${nombres.yo} contra ${nombres.el} · ${comun.cuando(duelo.empieza)}</small></div></li>`;
    }

    function elHeraldo() {
      const { fueron } = copa.duelos();
      if (!fueron.length) return comun.caja('periodico', 'Heraldo Deportivo', `<p>La primera crónica sale con el primer duelo en vivo, ${comun.cuando(copa.programa[0].empieza)}. Azulín dice que ya la tiene escrita.</p>`);
      return comun.caja('periodico', 'Heraldo Deportivo', `<ul class="co-cronicas">${[...fueron].reverse().slice(0, CRONICAS_A_LA_VISTA).map(cronica).join('')}</ul><p class="centro"><a href="copa.html?hoja=estelar">Ver las repeticiones</a></p>`);
    }

    function pinta() {
      zona.innerHTML = elMuro() + laVitrina() + elHeraldo();
    }

    async function traeElMuro() {
      await comun.ponLasPlacas();
      muro = await comun.consulta('copa_muro');
      contesto = true;
      pinta();
    }

    document.addEventListener('mitopia-copa', pinta);
    pinta();
    traeElMuro();
    return { pinta };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
