// Mitopía · la Copa del Gran Árbol: lo que comparten sus páginas (estadio, llave, estelar, los diez y campeones).
//
// Quiénes hablan en el Estadio, cómo se dice cuándo es algo, los trofeos y cómo se le pide algo al Mundo en línea. La Copa
// funciona completa sin conexión: el servidor solo guarda el Muro de Campeones y cuántas personas apoyan a cada tierra.
//
// Usa de `portal`: copa, escapa, nube, numero y uno.
(function (tesoros) {
  'use strict';

  const ESPERA_AL_MUNDO = 6000;    // milisegundos que se le esperan al Mundo en línea
  const DE_LAS_REGLAS = ['P0001', '22023'];      // las quejas del servidor que se le pueden enseñar a quien juega

  // Las voces del Estadio.
  const VOCES = {
    azulin: { nombre: 'Azulín', oficio: 'da las noticias antes de que pasen' },
    rayitas: { nombre: 'Rayitas', oficio: 'narra en verso' },
    retumbo: { nombre: 'Retumbo', oficio: 'lleva el tambor de la Fronda' },
  };

  tesoros.comun = function (portal, base, publicado) {
    const { copa, escapa } = portal, { datos } = copa, voz = window.MITOPIA_VOZ;

    // --- cuándo

    const mismoDia = (uno, otro) => new Date(uno).toDateString() === new Date(otro).toDateString();

    /** «hoy, 5:00 p. m.», «mañana, 5:00 p. m.» o «30 dic, 5:00 p. m.», a la hora de este aparato. */
    function cuando(momento, ahora = Date.now()) {
      if (mismoDia(momento, ahora)) return `hoy, ${voz.hora(momento)}`;
      if (mismoDia(momento, ahora + base.DIA)) return `mañana, ${voz.hora(momento)}`;
      return voz.enTabla(momento);
    }

    // --- dibujos

    const trofeo = ({ dibujo, nombre }, lado, clase = '') => `<img class="co-trofeo ${clase}" src="${dibujo}" width="${lado}" height="${lado}" alt="${escapa(nombre)}" loading="lazy">`;

    /** Un renglón de quien narra: su cara y lo que dice. */
    const dice = (quien, texto) => `<li class="co-voz" data-voz="${quien}"><img src="img/personajes/r-${quien}-c.webp" width="48" height="48" alt=""><p><b>${VOCES[quien].nombre}</b> ${texto}</p></li>`;

    /** Una caja del sitio con su título. */
    const caja = (dibujo, titulo, dentro, clase = '', nota = '') => `<section class="caja ${clase}"><h2>${base.ic(dibujo)} ${titulo}${nota ? ` <small>${nota}</small>` : ''}</h2><div class="in">${dentro}</div></section>`;

    // --- el Mundo en línea

    const dentroDe = (milisegundos) => new Promise((sigue) => { setTimeout(sigue, milisegundos, null); });

    /** El Mundo en línea, cuando el portal termina de traerlo, o null si no llega. */
    async function laNube() {
      for (let pasado = 0; pasado < ESPERA_AL_MUNDO; pasado += 100) {
        const nube = portal.nube();
        if (nube) return nube;
        await dentroDe(100);
      }
      return null;
    }

    /** Lo que cualquiera puede ver (el Muro), o null si no se pudo. */
    async function consulta(funcion, argumentos = {}) {
      const nube = await laNube();
      return nube && nube.consulta ? nube.consulta(funcion, argumentos).catch(() => null) : null;
    }

    /** Pide algo con tu cuenta. Contesta { datos }, { queja } si una regla dijo que no, o {} si no se pudo hablar con él. */
    async function pide(funcion, argumentos = {}) {
      const nube = await laNube();
      if (!nube || !nube.activo || !nube.listo) return {};
      await Promise.race([nube.listo().catch(() => null), dentroDe(ESPERA_AL_MUNDO)]);
      const cliente = nube.yo && nube.yo() && nube.cliente();
      if (!cliente) return {};
      try {
        const { data, error } = await cliente.rpc(funcion, argumentos);
        if (!error) return { datos: data };
        return DE_LAS_REGLAS.includes(error.code) ? { queja: error.message } : {};
      } catch (fallo) {
        return {};
      }
    }

    /** «4 a 1», o «3 a 3, en el desempate» si hizo falta. */
    function marcador({ gana, puntos }) {
      const [mas, menos] = [Math.max(...puntos), Math.min(...puntos)];
      return `${mas} a ${menos}${mas === menos && gana !== 'empate' ? ', en el desempate' : ''}`;
    }

    const porClave = (clave) => datos.torneos.find((torneo) => torneo.clave === clave);

    /**
     * Manda al Muro las copas que ganaste y todavía no tienen placa. Se intenta al ganarla y, si no había conexión, cada vez
     * que se abre una página de la Copa. Devuelve si alguna quedó puesta.
     */
    async function ponLasPlacas() {
      const { torneos } = copa.lee(), faltan = Object.keys(torneos).filter((clave) => torneos[clave].ganada && !torneos[clave].placa);
      let puestas = 0;
      for (const clave of faltan) {
        const { datos: placa } = await pide('copa_gana', { p_torneo: clave });
        if (!placa) break;
        copa.torneo(clave).placa = placa;
        puestas++;
      }
      if (puestas) portal.guarda();
      return puestas > 0;
    }

    return { VOCES, cuando, trofeo, dice, caja, consulta, pide, marcador, porClave, ponLasPlacas };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
