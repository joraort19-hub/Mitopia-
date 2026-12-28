// Revisión del código de los secretos:  node /opt/node-tools/node_modules/eslint/bin/eslint.js .   (desde esta carpeta)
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
    files: ['recursos/secretos/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['MutationObserver', 'console', 'document', 'location', 'setTimeout', 'window']) },
    rules: REGLAS,
  },
  {
    files: ['pruebas/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'commonjs',
      globals: soloLectura(['Event', 'URL', '__dirname', 'console', 'document', 'getComputedStyle', 'innerHeight', 'innerWidth', 'localStorage', 'module', 'process', 'require', 'window']),
    },
    rules: REGLAS,
  },
  {
    files: ['pruebas/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['URL', 'console', 'structuredClone']) },
    rules: REGLAS,
  },
];
