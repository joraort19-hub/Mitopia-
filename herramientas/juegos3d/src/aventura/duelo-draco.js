// Isla Draco · Duelo con Draco: una subida a la torre del castillo.
//
// Quien juega sube saltando de plataforma en plataforma y Draco, volando alrededor de la torre a paso parejo
// (`J.nivel.rival`: metros por segundo). Gana quien llega primero a los metros que pide la meta del nivel.
import { torre } from '../juegos/ascenso.js';
import { criaturaDelGuardian, marcadorDelDuelo, nivelDelDuelo } from './duelo.js';

export const meta = {
  titulo: 'Duelo con Draco',
  ayuda: 'Una carrera a lo alto de la torre: tú, saltando de plataforma en plataforma; Draco, volando a tu alrededor. ¡Llega arriba antes que Draco!',
  factor: 10, tope: 30000, musica: 'draco',
};

const PUNTOS_POR_METRO_DE_VENTAJA = 10;
const VUELO = { alto: 2, radio: [5.4, 5], centroZ: -3.2, vueltaCada: 7, aleteo: 0.35 };   // el óvalo que hace alrededor de la torre
const GUARDIAN_A_LA_VISTA = { arriba: 3.2, abajo: 3.9 };   // metros desde el centro de la pantalla: se ve siempre, y entero
const LETRERO = {
  ganando: (metros) => (metros ? 'Vas ' + metros + ' m arriba' : 'Van parejos'),
  perdiendo: (metros, nombre) => nombre + ' va ' + metros + ' m arriba',
};

export async function iniciar(J) {
  const nivel = nivelDelDuelo(J), { nombre } = nivel.guardian, meta = J.reto.cuanto;
  const marcador = marcadorDelDuelo(J, nombre, LETRERO);
  const guardian = await criaturaDelGuardian(J, VUELO.alto);
  let suyos = 0;                      // metros que lleva Draco
  return torre(J, {
    alAvanzar({ dt, t, cima, alturaDeLaVista }) {
      if (J.jugando) {
        suyos += nivel.rival * dt;
        marcador.pinta(cima / meta, suyos / meta, Math.floor(cima) - Math.floor(suyos));
        if (J.reto.logrado) { J.sumar((cima - suyos) * PUNTOS_POR_METRO_DE_VENTAJA); J.fin('meta'); }
        else if (suyos >= meta) { J.hud.aviso(nombre + ' llegó primero', 'mal'); J.fin(); }
      }
      const angulo = (t / VUELO.vueltaCada) * Math.PI * 2;
      const y = Math.max(alturaDeLaVista - GUARDIAN_A_LA_VISTA.abajo, Math.min(alturaDeLaVista + GUARDIAN_A_LA_VISTA.arriba, suyos));
      guardian.g.position.set(Math.cos(angulo) * VUELO.radio[0], y + Math.sin(t * 5) * VUELO.aleteo, VUELO.centroZ + Math.sin(angulo) * VUELO.radio[1]);
      guardian.mira = Math.sin(angulo) > 0 ? -1 : 1;
    },
  });
}
