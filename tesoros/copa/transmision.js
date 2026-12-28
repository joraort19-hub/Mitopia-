// Mitopía · la Copa del Gran Árbol: cómo se cuenta un duelo en vivo.
//
// El duelo ya se sabe entero desde el principio (partidos.js); aquí se dice qué se ve de él en cada segundo, para que todo
// el mundo vea lo mismo a la misma hora, y qué comentan Azulín, Rayitas y Retumbo. Una repetición usa lo mismo, más aprisa.
//
// Usa de `publicado`: combatientes. De `portal`: copa y escapa.
(function (tesoros) {
  'use strict';

  const PREVIA = 40, FINAL = 45;   // segundos antes de la primera ronda y después de la última
  const PIENSAN = 0.4;             // la parte de cada ronda en que las cartas siguen boca abajo

  /**
   * Qué toca en ese segundo: { fase: 'previa' | 'ronda' | 'final', ronda, abierta }. `abierta` dice si las cartas de esa
   * ronda ya están a la vista.
   */
  function momento(segundos, rondas, dura) {
    if (segundos < PREVIA) return { fase: 'previa', ronda: -1, abierta: false };
    if (segundos >= dura - FINAL) return { fase: 'final', ronda: rondas - 1, abierta: true };
    const cadaUna = (dura - PREVIA - FINAL) / rondas, van = (segundos - PREVIA) / cadaUna, ronda = Math.floor(van);
    return { fase: 'ronda', ronda, abierta: van - ronda >= PIENSAN };
  }

  // Lo que comentan. {gana}, {pierde}, {carta}, {otra}, {yo}, {el} y {campo} se llenan con lo que pasó.
  const FRASES = {
    previa: [
      ['azulin', 'Última hora: este duelo ya terminó. Bueno, casi. Falta que empiece.'],
      ['azulin', 'Tengo el resultado aquí apuntado, pero Don Sabio me pidió que no lo diga.'],
      ['rayitas', 'Se sienta {yo}, se sienta {el}, y la raíz se vuelve mantel.'],
      ['rayitas', 'Seis cartas por lado, un árbol mirando: pónganse cómodos, que está empezando.'],
      ['retumbo', '¡Pum, pum, pum! ¡Arriba la Fronda! ¡Que se escuche hasta la última rama!'],
    ],
    piensan: [
      ['azulin', '{yo} ya sabe qué carta va a poner. Yo también, desde ayer.'],
      ['azulin', 'Se confirma: alguien va a ganar esta ronda, a menos que empaten.'],
      ['rayitas', 'Dos cartas dormidas, un suspiro en medio, y nadie en la grada le encuentra remedio.'],
      ['rayitas', '{el} mira el mazo, {yo} mira el techo, y a mí el corazón me brinca en el pecho.'],
      ['retumbo', 'Redoble bajito… bajito… ¡todavía no volteen!'],
    ],
    ronda: [
      ['azulin', '«{carta}» le gana a «{otra}». Lo dije la semana pasada y nadie me hizo caso.'],
      ['azulin', 'La hoja es de {gana}. Exclusiva mundial.'],
      ['rayitas', 'Cayó «{carta}» como cae la lluvia, y la hoja de {gana} brilló de tan rubia.'],
      ['rayitas', '{gana} se la lleva, {pierde} se la aguanta, y toda la Fronda se aclara la garganta.'],
      ['retumbo', '¡Hoja para {gana}! ¡Que retumbe la raíz!'],
      ['retumbo', '{pierde}, arriba ese ánimo: ¡la grada está contigo! ¡Pum!'],
    ],
    empate: [
      ['azulin', 'Empate. La hoja se queda en la mesa y la siguiente ronda vale más. Eso sí no lo vi venir.'],
      ['rayitas', 'Ni tuya ni mía, la hoja se queda; la próxima ronda, que gane quien pueda.'],
      ['retumbo', '¡Se junta, se junta! ¡La que sigue vale más!'],
    ],
    final: [
      ['azulin', 'Gana {gana}, {puntos}. Lo publico mañana, con fecha de ayer.'],
      ['rayitas', 'Llegaron rivales, se van de la mano: así son los duelos en suelo mitopiano.'],
      ['retumbo', '¡{gana}, {gana}, {gana}! ¡Y un aplauso para {pierde}, que también sudó!'],
    ],
    finalEmpate: [
      ['azulin', 'Empate, {puntos}. Dos titulares por el precio de uno.'],
      ['rayitas', 'Quedaron iguales, qué bonito enredo: la Fronda se ríe y no se oye ni un miedo.'],
      ['retumbo', '¡Empate! ¡Pum por aquí y pum por allá!'],
    ],
  };

  tesoros.transmision = function (portal, base, publicado) {
    const { combatientes } = publicado, { escapa } = portal, { en_vivo_dura: DURA } = portal.copa.datos;

    const elegida = (lista, numero) => lista[numero % lista.length];

    function llena(frase, valores) {
      return frase.replace(/\{(\w+)\}/g, (_, cual) => escapa(valores[cual]));
    }

    /**
     * Lo que se ha comentado hasta ese momento, de lo más nuevo a lo más viejo: [[quién, qué dice], …]. Las frases salen del
     * número del duelo y de la ronda: a todo el mundo le tocan las mismas.
     */
    function comentarios({ numero, yo, el }, { rondas, gana, puntos }, { fase, ronda, abierta }) {
      const nombres = { yo: combatientes.por(yo).nombre, el: combatientes.por(el).nombre }, dichas = [];
      const apunta = (cuales, paso, valores = {}) => {
        const [quien, frase] = elegida(FRASES[cuales], numero * 7 + paso * 3);
        dichas.unshift([quien, llena(frase, { ...nombres, ...valores })]);
      };
      apunta('previa', numero);
      for (let cual = 0; cual <= ronda; cual++) {
        const { fallo } = rondas[cual];
        if (cual % 2 === numero % 2) apunta('piensan', cual);
        if (cual === ronda && !abierta) break;
        if (!fallo.gana) apunta('empate', cual);
        else {
          const deQuienGana = fallo.gana === 'yo';
          apunta('ronda', cual, {
            gana: nombres[fallo.gana], pierde: nombres[deQuienGana ? 'el' : 'yo'], carta: (deQuienGana ? fallo.mia : fallo.suya).nombre, otra: (deQuienGana ? fallo.suya : fallo.mia).nombre,
          });
        }
      }
      if (fase === 'final') {
        const marcador = `${Math.max(...puntos)} a ${Math.min(...puntos)}`;
        if (gana === 'empate') apunta('finalEmpate', numero, { puntos: marcador });
        else apunta('final', numero, { gana: nombres[gana], pierde: nombres[gana === 'yo' ? 'el' : 'yo'], puntos: marcador });
      }
      return dichas;
    }

    return { DURA, momento: (segundos, rondas) => momento(segundos, rondas, DURA), comentarios };
  };

  tesoros.transmision.reglas = { momento, FRASES, PREVIA, FINAL };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
