/* Arma portal.js, el archivo que cargan las páginas de Mitopía, a partir de los módulos de src/.

     npm run arma      escribe portal.js en la raíz del sitio
     npm run coincide  no escribe nada: falla si portal.js no es lo que sale de src/ (lo usan el cierre y las pruebas) */
import { readFile, writeFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const FUENTE = fileURLToPath(new URL('./src/', import.meta.url));
const ENTRADA = `${FUENTE}principal.js`;
const PORTAL = fileURLToPath(new URL('../../portal.js', import.meta.url));
const AVISO = '/* Se arma solo desde herramientas/portal/src. No se edita a mano: ver herramientas/portal/LEEME.md */';

/* Lo que el portal pide con import(…) mientras se juega (tesoros/, secretos/) son archivos del sitio, no de esta carpeta. */
const lasDescargasSonDelSitio = {
  name: 'descargas-del-sitio',
  setup(armado) {
    armado.onResolve({ filter: /.*/ }, ({ kind, path }) =>
      kind === 'dynamic-import' ? { path, external: true } : null,
    );
  },
};

/* Los módulos de src/tablas/ sacan de los datos de otras herramientas solo lo que el portal necesita. Se calculan aquí y al
   portal llega el resultado, no los datos enteros. */
const lasTablasLleganHechas = {
  name: 'tablas-hechas',
  setup(armado) {
    armado.onLoad({ filter: /[\\/]src[\\/]tablas[\\/][^\\/]+\.js$/ }, async ({ path }) => ({
      contents: JSON.stringify((await import(pathToFileURL(path))).default),
      loader: 'json',
    }));
  },
};

/* Para las pruebas que necesitan un portal distinto, por ejemplo uno con una página que falla al dibujarse. */
const conModulosRetocados = retoques => ({
  name: 'modulos-retocados',
  setup(armado) {
    armado.onLoad({ filter: /[\\/]src[\\/].+\.js$/ }, async ({ path }) => {
      const modulo = relative(FUENTE, path).replaceAll('\\', '/');
      if (!retoques[modulo]) {
        return null;
      }
      const codigo = await readFile(path, 'utf8');
      const retocado = retoques[modulo](codigo);
      if (retocado === codigo) {
        throw new Error(`El retoque de ${modulo} no cambió nada: el módulo ya no dice lo que la prueba busca.`);
      }
      return { contents: retocado, loader: 'js' };
    });
  },
});

/** El portal armado. `retoques`, solo para pruebas: { 'paginas/jardin.js': codigo => codigo } cambia un módulo al armarlo. */
export async function arma(retoques = {}) {
  const { outputFiles } = await build({
    entryPoints: [ENTRADA],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2020',
    charset: 'utf8',
    legalComments: 'none',
    banner: { js: AVISO },
    plugins: [conModulosRetocados(retoques), lasDescargasSonDelSitio, lasTablasLleganHechas],
    write: false,
  });
  return outputFiles[0].text;
}

const [orden, destino = PORTAL] = process.argv.slice(2);
if (orden === 'arma') {
  await writeFile(destino, await arma());
} else if (orden === 'coincide') {
  if ((await readFile(destino, 'utf8')) !== (await arma())) {
    console.error('portal.js no coincide con herramientas/portal/src: corre «npm run arma» en herramientas/portal.');
    process.exit(1);
  }
}
