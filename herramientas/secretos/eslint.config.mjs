// Revisión del código de los secretos:  node /opt/node-tools/node_modules/eslint/bin/eslint.js .   (desde esta carpeta)
//
// Las mismas dos reglas que los juegos (herramientas/juegos3d/eslint.config.mjs): no usar un nombre que nadie
// definió y no dejar definido uno que nadie usa. Lo que trae el navegador se declara nombre por nombre.

const soloLectura = (nombres) => Object.fromEntries(nombres.map((nombre) => [nombre, 'readonly']));

const REGLAS = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
};

// Lo que el bloque toma de portal.js, donde va metido: sus variables y funciones, con sus nombres cortos.
const DEL_PORTAL = ['c', 'x', 'h', '_', 'z', 'p', 'b', 'q', 'D', 'K', 'xe', 'fe', 'je', 'W', 'se', 'qe', 'Le', '$laPaginaFallo'];

export default [
  {
    files: ['recursos/secretos/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['MutationObserver', 'console', 'document', 'location', 'setTimeout', 'window']) },
    rules: REGLAS,
  },
  {
    // Está escrito en ES5, como portal.js, salvo por `import()`, que es lo que pide los módulos (ES2020). Sus funciones
    // «$…» las llama el resto del portal: por eso no cuenta como descuido definirlas y no usarlas aquí.
    files: ['recursos/arranque.portal.js'],
    languageOptions: { ecmaVersion: 2020, sourceType: 'script', globals: soloLectura([...DEL_PORTAL, 'Promise', 'console', 'window']) },
    rules: { ...REGLAS, 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^\\$' }] },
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
