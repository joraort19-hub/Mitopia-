// Un contexto de audio de mentira para las pruebas sin navegador: anota en `programados` cada sonido que se
// manda a sonar (si es ruido, su frecuencia y para cuándo) y no hace nada más. El reloj (`currentTime`) lo mueve la
// prueba. Lo usan las pruebas del reproductor del portal y las del sonido de los juegos (../../juegos3d/prueba).
export function contextoDeMentira() {
  const programados = [];
  const parametro = (valor = 0) => ({ value: valor, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  const nodo = (extra) => ({ connect() {}, ...extra });
  return {
    programados, state: 'running', currentTime: 0, sampleRate: 8000, destination: nodo(),
    createGain: () => nodo({ gain: parametro() }),
    createBiquadFilter: () => nodo({ type: '', frequency: parametro() }),
    createBuffer: (canales, muestras) => ({ getChannelData: () => new Float32Array(muestras) }),
    createOscillator() {
      const sonido = { ruido: false, frecuencia: 0, cuando: 0 };
      return nodo({
        type: '', frequency: { ...parametro(), setValueAtTime(frecuencia) { sonido.frecuencia = frecuencia; } },
        start(cuando) { sonido.cuando = cuando; programados.push(sonido); }, stop() {},
      });
    },
    createBufferSource() {
      return nodo({ buffer: null, start(cuando) { programados.push({ ruido: true, frecuencia: 0, cuando }); } });
    },
  };
}
