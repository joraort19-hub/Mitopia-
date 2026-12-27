// Isla del Gran Árbol · Duelo con su guardián: una carrera por el cielo del Gran Árbol.
//
// Es el último nivel de la Aventura de la Isla y tiene mecánica propia: los dos vuelan la misma pista fija, cada
// aro de luz da un impulso y cada choque frena. El guardián vuela a paso parejo, un poco más rápido que quien no
// toma ningún aro. Gana quien cruza antes el arco de meta.
//
// El guardián se ve con su retrato de siempre, el que ya está en el sitio, dentro de un medallón: no hay dibujo nuevo.
// Solo se juega desde su nivel: la pista y la ventaja del rival vienen en `J.nivel` (datos/aventuras.json).
import { paisaje } from '../juegos/vuelohada.js';
import { malla, texImagen, toon } from '../kit.js';
import { THREE } from '../nucleo.js';
import { corredor } from '../plantillas/corredor.js';
import { largoDelRecorrido } from '../plantillas/recorrido.js';

export const meta = {
  titulo: 'Duelo con Monedita',
  ayuda: 'Una carrera por el cielo del Gran Árbol: cada aro de luz te impulsa y cada choque te frena. ¡Cruza la meta antes que Monedita!',
  factor: 10, tope: 30000, musica: [[0, 4, 7, 9, 12, 9, 7, 4], 440, 132],
};

const RETRATO_DEL_GUARDIAN = '../img/tenderos22/arbol-retrato.webp';
// Lo que cambia la rapidez de quien juega: fracción que suma o resta y segundos que tarda en apagarse.
const IMPULSO = { porAro: 0.4, porChoque: -0.5, dura: 1.6 };
const PUNTOS_POR_UNIDAD_DE_VENTAJA = 6;
const UNIDADES_POR_METRO = 2;                 // para decir la distancia entre los dos en metros redondos
// Dónde vuela el guardián: a un lado de los carriles, sin estorbar, y nunca tan lejos que se pierda de vista.
const RIVAL = { x: 4.7, y: 2.4, vaiven: 0.35, zMasLejos: -72, zMasCerca: 4.5, radio: 0.95 };
const COLORES = { marco: '#ffd23f', hoja: '#5cc98a' };

/** El guardián: su retrato en un medallón dorado que planea sobre dos hojas. */
function medallon(retrato) {
  const grupo = new THREE.Group();
  const cara = new THREE.Mesh(new THREE.CircleGeometry(RIVAL.radio, 40), new THREE.MeshToonMaterial(retrato ? { map: retrato } : { color: COLORES.hoja }));
  const marco = new THREE.Mesh(new THREE.TorusGeometry(RIVAL.radio, 0.11, 10, 40), toon(COLORES.marco));
  const alas = [-1, 1].map((lado) => {
    const hoja = malla('esfera', toon(COLORES.hoja), [lado * (RIVAL.radio + 0.45), -0.15, -0.05], [0.62, 0.12, 0.34], false);
    grupo.add(hoja);
    return hoja;
  });
  grupo.add(cara, marco);
  return { grupo, alas };
}

export async function iniciar(J) {
  const pista = J.nivel;
  if (!pista || !pista.recorrido || !(pista.rival > 0)) throw new Error('El duelo se juega desde su nivel de Aventura');
  const largo = largoDelRecorrido(pista.recorrido), rapidezDelRival = pista.recorrido.rapidez * pista.rival;
  const guardian = medallon(await texImagen(RETRATO_DEL_GUARDIAN));
  guardian.grupo.position.set(RIVAL.x, RIVAL.y, RIVAL.zMasLejos);
  J.escena.add(guardian.grupo);

  let impulso = 0;                 // fracción de más (o de menos) sobre la rapidez de la pista
  let delRival = 0, mia = 0;       // unidades recorridas por cada quien
  let metrosVistos = null;

  /** Cuánto va adelante quien juega, en metros (negativo: va atrás). */
  const ventajaEnMetros = () => Math.round((mia - delRival) / UNIDADES_POR_METRO);

  function pintaLaCarrera() {
    J.hud.avanceDelReto(mia / largo);
    J.hud.rivalEnElReto(delRival / largo);
    const metros = ventajaEnMetros();
    if (metros === metrosVistos) return;
    metrosVistos = metros;
    J.hud.extra(metros >= 0 ? 'Vas ' + metros + ' m adelante' : 'Monedita va ' + -metros + ' m adelante');
  }

  const paisajeDelVuelo = paisaje(J);
  const carrera = corredor(J, {
    ...paisajeDelVuelo,
    carrera: {
      factor: () => 1 + impulso,
      alRecoger(tipo) {
        if (tipo !== 'aro') return;
        impulso = IMPULSO.porAro;
        J.cine.acerca(3, 0.35);
      },
      alChocar() { impulso = IMPULSO.porChoque; },
      /** Quien juega cruzó el arco: si la partida sigue, es que Monedita todavía no llegaba. El molde la termina. */
      alLlegar() {
        J.sumar(Math.round((largo - delRival) * PUNTOS_POR_UNIDAD_DE_VENTAJA));
        J.paso();
      },
    },
    update(partida, dt, t, estado) {
      paisajeDelVuelo.update(partida, dt, t, estado);
      mia = estado.distancia;
      if (J.jugando) {
        // El impulso se apaga solo, hacia cero, venga de un aro o de un choque.
        const apaga = ((impulso > 0 ? IMPULSO.porAro : -IMPULSO.porChoque) / IMPULSO.dura) * dt;
        impulso = impulso > 0 ? Math.max(0, impulso - apaga) : Math.min(0, impulso + apaga);
        delRival += rapidezDelRival * dt;
        pintaLaCarrera();
        if (delRival >= largo) { J.hud.aviso('Monedita llegó primero', 'mal'); J.fin(); }
      }
      const z = Math.max(RIVAL.zMasLejos, Math.min(RIVAL.zMasCerca, mia - delRival));
      guardian.grupo.position.set(RIVAL.x, RIVAL.y + Math.sin(t * 2.2) * RIVAL.vaiven, z);
      const aleteo = Math.sin(t * 9) * 0.35;
      guardian.alas[0].rotation.z = aleteo;
      guardian.alas[1].rotation.z = -aleteo;
    },
  });

  return {
    empieza() {
      carrera.empieza();
      J.hud.aviso('¡Toma los aros para ir más rápido!', 'oro');
    },
    update: carrera.update,
  };
}
