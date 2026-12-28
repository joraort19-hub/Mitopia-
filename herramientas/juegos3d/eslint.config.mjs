// Revisión del código de los juegos:  npm run revisa
//
// Dos reglas, las que ningún compilador marca aquí: usar un nombre que nadie definió (una importación que falta
// hace que el juego no abra) y dejar definido uno que nadie usa. Lo que el navegador y Node ya traen se declara
// abajo, nombre por nombre: si el código empieza a usar otro, se agrega a su lista a propósito.

const DEL_NAVEGADOR = [
  'URL', 'URLSearchParams', 'addEventListener', 'console', 'document', 'innerHeight', 'innerWidth', 'location',
  'navigator', 'performance', 'removeEventListener', 'requestAnimationFrame', 'screen', 'setTimeout', 'window',
];
// Las pruebas corren en Node y mandan funciones a la página: por eso también nombran `document`, `window` y, para
// medir lo que suena, las piezas del audio del navegador.
const DE_LAS_PRUEBAS = [
  'AnalyserNode', 'AudioDestinationNode', 'AudioNode', 'KeyboardEvent', 'MessageChannel', 'Node', 'PointerEvent', 'URL', '__dirname', 'console', 'dispatchEvent',
  'Storage', 'document', 'getComputedStyle', 'performance', 'process', 'requestAnimationFrame', 'setTimeout', 'window',
];

const soloLectura = (nombres) => Object.fromEntries(nombres.map((nombre) => [nombre, 'readonly']));

const REGLAS = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
};

export default [
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(DEL_NAVEGADOR) },
    rules: REGLAS,
  },
  {
    files: ['prueba/**/*.cjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs', globals: soloLectura(DE_LAS_PRUEBAS) },
    rules: REGLAS,
  },
];
