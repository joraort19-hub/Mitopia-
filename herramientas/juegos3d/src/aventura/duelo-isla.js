// Centro de Mitopía · Duelo con su guardián: una carrera por el cielo del Gran Árbol. Cada aro de luz da un impulso.
//
// Monedita es el tendero del Gran Árbol: se ve con su retrato de siempre, dentro de un medallón que vuela.
import { paisaje } from '../juegos/vuelohada.js';
import { malla, toon } from '../kit.js';
import { THREE } from '../nucleo.js';
import { dueloDeCarrera } from './duelo-carrera.js';
import { dibujoDelGuardian, nivelDelDuelo } from './duelo.js';

export const meta = {
  titulo: 'Duelo con Monedita',
  ayuda: 'Una carrera por el cielo del Gran Árbol: cada aro de luz te impulsa y cada choque te frena. ¡Cruza la meta antes que Monedita!',
  factor: 10, tope: 30000, musica: 'isla',
};

// Dónde vuela el guardián: a un lado de los carriles, sin estorbar.
const LUGAR = { x: 4.7, y: 2.4, vaiven: 0.35 };
const MEDALLON = { radio: 0.95, marco: '#ffd23f', hoja: '#5cc98a' };

/** El guardián: su retrato en un medallón dorado que planea sobre dos hojas. */
function medallon(retrato) {
  const grupo = new THREE.Group(), { radio } = MEDALLON;
  const cara = new THREE.Mesh(new THREE.CircleGeometry(radio, 40), new THREE.MeshToonMaterial(retrato ? { map: retrato } : { color: MEDALLON.hoja }));
  const marco = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.11, 10, 40), toon(MEDALLON.marco));
  const alas = [-1, 1].map((lado) => malla('esfera', toon(MEDALLON.hoja), [lado * (radio + 0.45), -0.15, -0.05], [0.62, 0.12, 0.34], false));
  grupo.add(cara, marco, ...alas);
  return { grupo, alas };
}

export async function iniciar(J) {
  const guardian = medallon(await dibujoDelGuardian(nivelDelDuelo(J)));
  J.escena.add(guardian.grupo);
  return dueloDeCarrera(J, {
    paisaje: paisaje(J),
    impulsa: 'aro', consejo: '¡Toma los aros para ir más rápido!',
    lado: LUGAR.x,
    mueveAlGuardian(x, z, t) {
      guardian.grupo.position.set(x, LUGAR.y + Math.sin(t * 2.2) * LUGAR.vaiven, z);
      const aleteo = Math.sin(t * 9) * 0.35;
      guardian.alas[0].rotation.z = aleteo;
      guardian.alas[1].rotation.z = -aleteo;
    },
  });
}
