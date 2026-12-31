// Revisión del código del portal:  npm run revisa
//
// Lo que ningún compilador marca aquí: usar un nombre que nadie definió, dejar definido uno que nadie usa y tocar una
// constante o una función antes de que exista. Lo que el navegador y Node ya traen se declara abajo, nombre por nombre:
// si el código empieza a usar otro, se agrega a su lista a propósito.

const DEL_NAVEGADOR = [
  'Blob',
  'CustomEvent',
  'DOMParser',
  'DecompressionStream',
  'Event',
  'File',
  'FileReader',
  'HTMLElement',
  'Image',
  'MutationObserver',
  'Notification',
  'PerformanceObserver',
  'ResizeObserver',
  'Response',
  'TextDecoder',
  'TextEncoder',
  'URL',
  'URLSearchParams',
  'Worker',
  'addEventListener',
  'atob',
  'btoa',
  'caches',
  'clearInterval',
  'clearTimeout',
  'console',
  'crypto',
  'dispatchEvent',
  'document',
  'fetch',
  'getComputedStyle',
  'history',
  'indexedDB',
  'innerHeight',
  'innerWidth',
  'localStorage',
  'location',
  'matchMedia',
  'navigator',
  'performance',
  'print',
  'removeEventListener',
  'requestAnimationFrame',
  'requestIdleCallback',
  'scrollBy',
  'scrollTo',
  'scrollX',
  'scrollY',
  'sessionStorage',
  'setInterval',
  'setTimeout',
  'window',
];
// Lo que ponen otros archivos del sitio: pref.js, estados.js, conteos.js, la app de Android y las ruedas.
const DEL_SITIO = [
  'MITOPIA_CLASICA',
  'MITOPIA_ESTADO',
  'MITOPIA_HOJA',
  'MITOPIA_MUNDO',
  'MITOPIA_VOZ',
  'MitopiaApp',
  'Rueda22',
];
const DE_LAS_PRUEBAS = [
  'Buffer',
  'Response',
  'URL',
  'console',
  'document',
  'localStorage',
  'process',
  'setTimeout',
  'structuredClone',
  'window',
];

const soloLectura = nombres => Object.fromEntries(nombres.map(nombre => [nombre, 'readonly']));

const REGLAS = {
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'none' }],
  'no-var': 'error',
  'prefer-const': 'error',
};

export default [
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: soloLectura([...DEL_NAVEGADOR, ...DEL_SITIO]),
    },
    rules: REGLAS,
  },
  {
    files: ['prueba/**/*.mjs', '*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(DE_LAS_PRUEBAS) },
    rules: REGLAS,
  },
];
