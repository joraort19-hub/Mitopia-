// Un contexto de audio de mentira para las pruebas sin navegador. Anota en `programados` cada sonido suelto que se manda
// a sonar (si es ruido, su frecuencia y para cuándo) y en `fondos` lo que se queda sonando (un ruido que da vueltas o un
// tono sin final), con el instante en que se le dijo que parara. No hace nada más. El reloj (`currentTime`) lo mueve la
// prueba. Lo usan las pruebas del portal y las del sonido de los juegos (../../juegos3d/prueba).
export function contextoDeMentira() {
  const programados = [], fondos = [];
  const parametro = (valor = 0) => ({ value: valor, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  const nodo = (extra) => ({ connect() {}, ...extra });
  const quedaSonando = (clase) => {
    const fondo = { clase, para: null };
    fondos.push(fondo);
    return fondo;
  };
  return {
    programados, fondos, state: 'running', currentTime: 0, sampleRate: 8000, destination: nodo(),
    createGain: () => nodo({ gain: parametro() }),
    createBiquadFilter: () => nodo({ type: '', frequency: parametro(), Q: parametro() }),
    createBuffer(canales, muestras, porSegundo) {
      const datos = new Float32Array(muestras);
      return { duration: muestras / porSegundo, getChannelData: () => datos };
    },
    // Una nota dice cuándo empieza y a los pocos segundos para. Un tono largo empieza ya y no dice cuándo para.
    createOscillator() {
      const sonido = { ruido: false, frecuencia: 0, cuando: 0 };
      let fondo = null;
      return nodo({
        type: '', frequency: { ...parametro(), setValueAtTime(frecuencia) { sonido.frecuencia = frecuencia; } },
        start(cuando) {
          if (cuando === undefined) fondo = quedaSonando('tono');
          else programados.push(Object.assign(sonido, { cuando }));
        },
        stop(cuando) { if (fondo) fondo.para = cuando; },
      });
    },
    createBufferSource() {
      let fondo = null;
      return nodo({
        buffer: null, loop: false,
        start(cuando) {
          if (this.loop) fondo = quedaSonando('ruido');
          else programados.push({ ruido: true, frecuencia: 0, cuando });
        },
        stop(cuando) { if (fondo) fondo.para = cuando; },
      });
    },
  };
}
