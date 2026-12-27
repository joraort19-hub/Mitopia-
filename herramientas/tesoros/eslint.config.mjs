// Revisión del código de los tesoros:  node /opt/node-tools/node_modules/eslint/bin/eslint.js .   (desde esta carpeta)
//
// Las mismas dos reglas que los juegos (herramientas/juegos3d/eslint.config.mjs): no usar un nombre que nadie
// definió y no dejar definido uno que nadie usa. Lo que trae el navegador se declara nombre por nombre.

const soloLectura = (nombres) => Object.fromEntries(nombres.map((nombre) => [nombre, 'readonly']));

const REGLAS = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
};

// Lo que el bloque toma de portal.js, donde va metido: las variables y funciones del portal (con sus nombres
// cortos) y las del medidor del día de la v26.8. `ft` y `kt` se envuelven, así que el bloque las vuelve a asignar.
const DEL_PORTAL = ['$porDoble', 'c', 'x', 'h', '$tt', '_', 'A', 'R', 'z', 'p', 'O', 'b', 'q', 'D', 'X', 'K', 'ne', 'ke', 'xe', 'qe', 'se', 'Te', 'fe', 'W',
  'je', 'fa', 'Le', 'S', 'M', '$medidorCuentas', '$topeDelDia'];
const QUE_EL_BLOQUE_ENVUELVE = { ft: 'writable', kt: 'writable' };

export default [
  {
    files: ['recursos/tesoros/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: soloLectura(['clearTimeout', 'console', 'document', 'location', 'setInterval', 'setTimeout', 'window']) },
    rules: REGLAS,
  },
  {
    // Sus funciones «$…» las llama el resto de portal.js: por eso no cuenta como descuido definirlas y no usarlas aquí.
    files: ['recursos/arranque.portal.js'],
    languageOptions: {
      ecmaVersion: 5, sourceType: 'script',
      globals: { ...soloLectura([...DEL_PORTAL, 'Promise', 'URLSearchParams', 'console', 'window']), ...QUE_EL_BLOQUE_ENVUELVE },
    },
    rules: { ...REGLAS, 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^\\$' }] },
  },
  {
    files: ['pruebas/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'commonjs',
      globals: soloLectura(['MutationObserver', 'Storage', 'URL', '__dirname', 'console', 'document', 'getComputedStyle', 'localStorage', 'process', 'require', 'window']),
    },
    rules: REGLAS,
  },
  {
    files: ['pruebas/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['URL', 'URLSearchParams', 'console', 'process', 'queueMicrotask']) },
    rules: REGLAS,
  },
];
