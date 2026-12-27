// Revisión del código del portal:  npm run revisa
//
// Lo que ningún compilador marca aquí: usar un nombre que nadie definió, dejar definido uno que nadie usa y tocar una
// constante o una función antes de que exista. Lo que el navegador y Node ya traen se declara abajo, nombre por nombre:
// si el código empieza a usar otro, se agrega a su lista a propósito.

const DEL_NAVEGADOR = [];
const DE_LAS_PRUEBAS = ['URL', 'console', 'process'];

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
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(DEL_NAVEGADOR) },
    rules: REGLAS,
  },
  {
    files: ['prueba/**/*.mjs', '*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(DE_LAS_PRUEBAS) },
    rules: REGLAS,
  },
];
