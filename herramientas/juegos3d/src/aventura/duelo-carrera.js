// Mitopía · duelo de carrera: quien juega y el guardián corren la misma pista fija.
//
// El guardián va a paso parejo, un poco más rápido que quien no toma ningún impulso (`J.nivel.rival`: por cuánto se
// multiplica la rapidez de la pista). A quien juega lo impulsa algo de la pista, distinto en cada tierra, y cada
// choque lo frena. Gana quien cruza antes el arco de meta.
import { corredor } from '../plantillas/corredor.js';
import { largoDelRecorrido } from '../plantillas/recorrido.js';
import { medioAnchoALaVista } from '../motor/pantalla.js';
import { marcadorDelDuelo, nivelDelDuelo } from './duelo.js';

// Lo que cambia la rapidez de quien juega: fracción que suma o resta y segundos que tarda en apagarse.
const IMPULSO = { alTomar: 0.4, porChoque: -0.5, dura: 1.6 };
const PUNTOS_POR_UNIDAD_DE_VENTAJA = 6;
const UNIDADES_POR_METRO = 2;                 // para decir la distancia entre los dos en metros redondos
// Nunca tan adelante, tan atrás ni tan a la orilla que se pierda de vista: si quien juega le saca ventaja, el guardián
// se queda a su lado, un paso atrás, y se arrima al centro lo que haga falta para caber en la pantalla.
const GUARDIAN_A_LA_VISTA = { lejos: -72, cerca: 0.9, orilla: 1.1 };

const LETRERO = {
  ganando: (metros) => (metros ? 'Vas ' + metros + ' m adelante' : 'Van parejos'),
  perdiendo: (metros, nombre) => nombre + ' va ' + metros + ' m adelante',
};

/**
 * @param {object} J la partida
 * @param {object} cfg
 *   paisaje: el terreno, como lo pide el molde de carrera (ver corredor.js); lo da el juego de la tierra
 *   impulsa: qué impulsa a quien juega: 'aro', 'especial' o 'atravesado' (ver `carrera.alTomar` en corredor.js)
 *   consejo: lo que se avisa al empezar
 *   lado: a cuántas unidades del centro de la pista corre el guardián
 *   mueveAlGuardian(x, z, t): lo pone en ese lugar; `z` es la distancia a quien juega (negativa: va adelante)
 */
export function dueloDeCarrera(J, { paisaje, impulsa, consejo, lado, mueveAlGuardian }) {
  const nivel = nivelDelDuelo(J), { nombre } = nivel.guardian;
  const largo = largoDelRecorrido(nivel.recorrido), rapidezDelGuardian = nivel.recorrido.rapidez * nivel.rival;
  const marcador = marcadorDelDuelo(J, nombre, LETRERO);
  let impulso = 0;                 // fracción de más (o de menos) sobre la rapidez de la pista
  let suya = 0, mia = 0;           // unidades recorridas por cada quien

  function poneAlGuardian(ventaja, t) {
    const { camara } = J.m, { lejos, cerca, orilla } = GUARDIAN_A_LA_VISTA;
    const z = Math.max(lejos, Math.min(cerca, ventaja));
    const ultimoVisible = camara.position.x + medioAnchoALaVista(camara, camara.position.z - z) - orilla;
    mueveAlGuardian(Math.min(lado, ultimoVisible), z, t);
  }
  poneAlGuardian(GUARDIAN_A_LA_VISTA.lejos, 0);

  const carrera = corredor(J, {
    ...paisaje,
    carrera: {
      factor: () => 1 + impulso,
      alTomar(que) {
        if (que !== impulsa) return;
        impulso = IMPULSO.alTomar;
        J.cine.acerca(3, 0.35);
      },
      alChocar() { impulso = IMPULSO.porChoque; },
      /** Quien juega cruzó el arco: si la partida sigue, es que el guardián todavía no llegaba. El molde la termina. */
      alLlegar() {
        J.sumar(Math.round((largo - suya) * PUNTOS_POR_UNIDAD_DE_VENTAJA));
        J.paso();
      },
    },
    update(partida, dt, t, ruta) {
      if (paisaje.update) paisaje.update(partida, dt, t, ruta);
      mia = ruta.distancia;
      if (J.jugando) {
        // El impulso se apaga solo, hacia cero, venga de un acierto o de un choque.
        const apaga = ((impulso > 0 ? IMPULSO.alTomar : -IMPULSO.porChoque) / IMPULSO.dura) * dt;
        impulso = impulso > 0 ? Math.max(0, impulso - apaga) : Math.min(0, impulso + apaga);
        suya += rapidezDelGuardian * dt;
        marcador.pinta(mia / largo, suya / largo, Math.round((mia - suya) / UNIDADES_POR_METRO));
        if (suya >= largo) { J.hud.aviso(nombre + ' llegó primero', 'mal'); J.fin(); }
      }
      poneAlGuardian(mia - suya, t);
    },
  });

  return {
    empieza() {
      carrera.empieza();
      J.hud.aviso(consejo, 'oro');
    },
    update: carrera.update,
  };
}
