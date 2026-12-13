// Isla del Gran Árbol · Memorama de la plaza (con las criaturas de Mitopía)
import { memoria, caraImagen } from '../plantillas/memoria.js';
import { ESPECIES, nube, arbol, azar, elige, texImagen } from '../kit.js';
export const meta = { titulo: 'Memorama de la plaza', ayuda: 'Encuentra las parejas de criaturas de Mitopía. ¡Mientras más rápido, más puntos!', tiempo: 75, factor: 9, tope: 30000, musica: [[0, 4, 7, 4, 5, 9, 7, 2], 330, 100] };
export async function iniciar(J) {
  const esp = [...ESPECIES].sort(() => Math.random() - 0.5).slice(0, 8);
  const texs = await Promise.all(esp.map((s) => texImagen('../img/especies/' + s + '.webp')));
  const caras = texs.map((t) => caraImagen(t && t.image, '#fff6fb', '#ff8fc5'));
  return memoria(J, {
    caras, mesa: '#ffe3f1',
    ambiente: { cielo: ['#7ec8ff', '#ffe0f0', '#fff6d6'], niebla: '#ffeef6', cerca: 18, lejos: 60 },
    extraEscena: (J) => { for (let i = 0; i < 6; i++) { const n = nube(azar(1.5, 2.5)); n.position.set(azar(-20, 20), azar(-3, -1), azar(-25, -12)); J.escena.add(n); } for (let i = 0; i < 8; i++) { const a = arbol('bola', elige(['#5cc98a', '#ff8fc5', '#7fd17f']), '#8a5a3c', azar(1, 1.6)); a.position.set(elige([-1, 1]) * azar(5.5, 9), -0.4, azar(-6, 6)); J.escena.add(a); } },
  });
}
