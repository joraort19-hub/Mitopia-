// Revisión del código del paisaje sonoro:  node ../juegos3d/node_modules/eslint/bin/eslint.js .
//
// Las mismas dos reglas que los juegos (herramientas/juegos3d/eslint.config.mjs): no usar un nombre que nadie
// definió y no dejar definido uno que nadie usa. Lo que trae el navegador se declara nombre por nombre.

const soloLectura = (nombres) => Object.fromEntries(nombres.map((nombre) => [nombre, 'readonly']));

const REGLAS = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
};

export default [
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['OfflineAudioContext', 'clearInterval', 'setInterval', 'window']) },
    rules: REGLAS,
  },
  {
    files: ['*.cjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs', globals: soloLectura(['Buffer', '__dirname', 'console', 'process', 'require', 'window']) },
    rules: REGLAS,
  },
  {
    files: ['pruebas/**/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['URL', 'console', 'process']) },
    rules: REGLAS,
  },
];
