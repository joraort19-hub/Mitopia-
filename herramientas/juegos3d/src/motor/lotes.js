// Mitopía · lotes: todo lo repetido (árboles, fichas, obstáculos) se dibuja junto, en una sola llamada por figura.
//
// Los juegos siguen armando sus decorados con mallas sueltas y moviéndolas como siempre. Las que comparten
// figura y material quedan marcadas (`marcaParaLote`): el renderizador las salta y, antes de cada cuadro, este
// módulo copia su posición a un `InstancedMesh` que las dibuja todas de una vez.
import * as THREE from 'three/webgpu';

/** Capa donde viven las mallas que se dibujan por lote: la cámara no la ve, así que no se dibujan dos veces. */
const CAPA_DE_LOTE = 1;
const CAPACIDAD_INICIAL = 32;

/** Deja una malla lista para dibujarse por lote. Solo sirve con geometría y material compartidos y opacos. */
export function marcaParaLote(malla) {
  malla.layers.set(CAPA_DE_LOTE);
  malla.userData.enLote = true;
  return malla;
}

class Lote {
  constructor(grupo, malla) {
    this.grupo = grupo;
    this.geometria = malla.geometry;
    this.material = malla.material;
    this.proyecta = malla.castShadow;
    this.recibe = malla.receiveShadow;
    this.usados = 0;
    this.instancias = null;
    this._creaInstancias(CAPACIDAD_INICIAL);
  }

  _creaInstancias(capacidad) {
    const anterior = this.instancias;
    const nueva = new THREE.InstancedMesh(this.geometria, this.material, capacidad);
    nueva.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    nueva.castShadow = this.proyecta;
    nueva.receiveShadow = this.recibe;
    nueva.frustumCulled = false; // las instancias están regadas por toda la escena
    nueva.matrixAutoUpdate = false;
    nueva.count = 0;
    if (anterior) {
      nueva.instanceMatrix.array.set(anterior.instanceMatrix.array);
      this.grupo.remove(anterior);
      anterior.dispose();
    }
    this.grupo.add(nueva);
    this.instancias = nueva;
    this.capacidad = capacidad;
  }

  sirvePara(malla) {
    return this.geometria === malla.geometry && this.material === malla.material
      && this.proyecta === malla.castShadow && this.recibe === malla.receiveShadow;
  }

  apunta(malla) {
    if (this.usados === this.capacidad) this._creaInstancias(this.capacidad * 2);
    malla.matrixWorld.toArray(this.instancias.instanceMatrix.array, this.usados * 16);
    this.usados++;
  }

  cierraCuadro() {
    const instancias = this.instancias;
    instancias.count = this.usados;
    instancias.visible = this.usados > 0;
    if (this.usados > 0) instancias.instanceMatrix.needsUpdate = true;
  }
}

export class Lotes {
  constructor(escena) {
    this.escena = escena;
    this.lista = [];
    /** material → (geometría → lotes con esa pareja; puede haber varios si difieren en sombras) */
    this._porMaterial = new Map();
    this._creaGrupo();
  }

  _creaGrupo() {
    this.grupo = new THREE.Group();
    this.grupo.name = 'lotes';
    this.grupo.matrixAutoUpdate = false;
    this.escena.add(this.grupo);
  }

  _loteDe(malla) {
    const guardado = malla.userData.lote;
    if (guardado && guardado.sirvePara(malla)) return guardado;
    let porGeometria = this._porMaterial.get(malla.material);
    if (!porGeometria) this._porMaterial.set(malla.material, (porGeometria = new Map()));
    let candidatos = porGeometria.get(malla.geometry);
    if (!candidatos) porGeometria.set(malla.geometry, (candidatos = []));
    let lote = candidatos.find((candidato) => candidato.sirvePara(malla));
    if (!lote) {
      lote = new Lote(this.grupo, malla);
      candidatos.push(lote);
      this.lista.push(lote);
    }
    malla.userData.lote = lote;
    return lote;
  }

  _recorre(objeto) {
    if (!objeto.visible) return;
    if (objeto.userData.enLote === true) this._loteDe(objeto).apunta(objeto);
    const hijos = objeto.children;
    for (let i = 0; i < hijos.length; i++) this._recorre(hijos[i]);
  }

  /** Copia a los lotes la posición de cada malla visible. La escena ya debe tener sus matrices al día. */
  sincroniza() {
    const lista = this.lista;
    for (let i = 0; i < lista.length; i++) lista[i].usados = 0;
    this._recorre(this.escena);
    for (let i = 0; i < lista.length; i++) lista[i].cierraCuadro();
  }

  /** Entre partidas: la escena ya se vació y liberó; aquí solo se olvidan los lotes y se repone su grupo. */
  reinicia() {
    this.lista = [];
    this._porMaterial.clear();
    this._creaGrupo();
  }
}
