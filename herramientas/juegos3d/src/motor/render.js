// Mitopía · renderizador: WebGPU si el equipo lo dibuja bien y, si no, WebGL2.
import * as THREE from 'three/webgpu';

const CLAVE_SOLO_GL = 'mj_gl';

function almacen() {
  try { return window.localStorage; } catch (error) { return null; }
}

/** Recuerda que en este equipo WebGPU falló, para arrancar directo en WebGL2 la próxima vez. */
export function recuerdaSoloGL() {
  try { almacen() && almacen().setItem(CLAVE_SOLO_GL, '1'); } catch (error) { /* sin almacenamiento */ }
}

/** Dibuja un cuadro rojo y lo vuelve a leer: si no sale rojo, la tarjeta no sirve aunque diga que sí. */
async function dibujaBien(render) {
  const destino = new THREE.RenderTarget(4, 4);
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(1, 0, 0);
  render.setRenderTarget(destino);
  render.render(escena, new THREE.PerspectiveCamera());
  render.setRenderTarget(null);
  const pixeles = await Promise.race([
    render.readRenderTargetPixelsAsync(destino, 0, 0, 1, 1),
    new Promise((resuelve) => setTimeout(() => resuelve(null), 2500)),
  ]);
  destino.dispose();
  return !!(pixeles && pixeles[0] > 200 && pixeles[1] < 60);
}

async function intenta(lienzo, forzarGL) {
  const render = new THREE.WebGPURenderer({ canvas: lienzo, antialias: true, alpha: false, forceWebGL: forzarGL, powerPreference: 'high-performance' });
  await render.init();
  if (!(await dibujaBien(render))) {
    render.dispose();
    throw new Error('El renderizador no pasó la prueba de dibujo');
  }
  return render;
}

export async function creaRender(lienzo, parametros = new URLSearchParams(location.search)) {
  const guardado = almacen();
  const soloGL = parametros.has('gl') || !navigator.gpu || (guardado && guardado.getItem(CLAVE_SOLO_GL) === '1');
  if (!soloGL) {
    try { return await intenta(lienzo, false); } catch (error) { recuerdaSoloGL(); }
  }
  return intenta(lienzo, true);
}
