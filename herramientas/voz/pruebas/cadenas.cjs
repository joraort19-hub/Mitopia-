// Dónde están las cadenas de cada guion, según un analizador de JavaScript de verdad: lo usa prueba_textos.py para
// comprobar que ninguna corrección caiga en el código.
//   NODE_PATH=/opt/node-tools/node_modules node cadenas.cjs <guion>...    escribe {"<guion>": [[inicio, fin, texto], ...]}
const fs = require('node:fs');
const acorn = require('acorn');

const ES_UN_MODULO = /^\s*(?:import|export)\b/m;

const cadenas = (codigo) => {
  const halladas = [];
  const alHallar = ({ type: { label }, start, end }) => {
    if (label === 'string') halladas.push([start + 1, end - 1, codigo.slice(start + 1, end - 1)]);
    else if (label === 'template') halladas.push([start, end, codigo.slice(start, end)]);
  };
  acorn.parse(codigo, { ecmaVersion: 'latest', sourceType: ES_UN_MODULO.test(codigo) ? 'module' : 'script', onToken: alHallar });
  return halladas;
};

const guiones = process.argv.slice(2);
process.stdout.write(JSON.stringify(Object.fromEntries(guiones.map((guion) => [guion, cadenas(fs.readFileSync(guion, 'utf8'))]))));
