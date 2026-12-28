// Revisión del código de las pociones:  node ../portal/node_modules/eslint/bin/eslint.js .   (desde esta carpeta)
//
// Las mismas dos reglas que los tesoros (herramientas/tesoros/eslint.config.mjs): no usar un nombre que nadie definió y no
// dejar definido uno que nadie usa.
const soloLectura = (nombres) => Object.fromEntries(nombres.map((nombre) => [nombre, 'readonly']));

const REGLAS = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
};

export default [
  {
    files: ['recursos/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'script',
      globals: soloLectura(['Image', 'IntersectionObserver', 'Path2D', 'ResizeObserver', 'URL', 'URLSearchParams', 'cancelAnimationFrame', 'clearTimeout', 'console', 'devicePixelRatio', 'document', 'history', 'innerHeight', 'location', 'matchMedia', 'performance', 'requestAnimationFrame', 'setTimeout', 'window']),
    },
    rules: REGLAS,
  },
  {
    files: ['pruebas/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'commonjs',
      globals: soloLectura(['URL', '__dirname', 'console', 'document', 'getComputedStyle', 'innerWidth', 'localStorage', 'process', 'require', 'window']),
    },
    rules: REGLAS,
  },
  {
    files: ['pruebas/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: soloLectura(['URL', 'console', 'process']) },
    rules: REGLAS,
  },
];
