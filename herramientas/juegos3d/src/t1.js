import * as THREE from 'three/webgpu';
async function prueba(r){
  const rt=new THREE.RenderTarget(4,4); const sc=new THREE.Scene(); sc.background=new THREE.Color(1,0,0);
  const cam=new THREE.PerspectiveCamera();
  r.setRenderTarget(rt); r.render(sc,cam); r.setRenderTarget(null);
  const px=await Promise.race([r.readRenderTargetPixelsAsync(rt,0,0,1,1), new Promise(res=>setTimeout(()=>res(null),2000))]);
  rt.dispose(); return px?Array.from(px):null;
}
const gl=location.search.includes('gl');
const r = new THREE.WebGPURenderer({antialias:true, forceWebGL:gl});
r.setSize(320,240); document.body.appendChild(r.domElement);
await r.init();
window.__backend = r.backend.isWebGPUBackend?'webgpu':'webgl2';
window.__px = await prueba(r).catch(e=>'err '+e);
const sc=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(50,4/3,.1,100); cam.position.set(0,1,4);
sc.add(new THREE.HemisphereLight(0xffffff,0x8866aa,2)); const d=new THREE.DirectionalLight(0xffffff,2); d.position.set(2,3,2); sc.add(d);
const m=new THREE.Mesh(new THREE.TorusKnotGeometry(.8,.25,120,16), new THREE.MeshStandardMaterial({color:0xff6fa5,roughness:.4}));sc.add(m);
r.setAnimationLoop(t=>{m.rotation.y=t/1000;r.render(sc,cam)});
window.__ok=1;
