/* Arma lo que cargan las páginas de Mitopía y no se escribe a mano, en la raíz del sitio:

     portal.js              el portal, a partir de los módulos de src/
     portal-<tabla>.js      una tabla que casi nadie necesita (src/aparte/): el portal la pide al usarla
     portal-min.css, …      las copias ligeras (LIGERAS) de lo que toda página espera antes de verse

     npm run arma      lo escribe todo
     npm run coincide  no escribe nada: falla si algo no es lo que sale de su fuente (lo usan el cierre y las pruebas) */
import { readdirSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, transform } from 'esbuild';

const FUENTE = fileURLToPath(new URL('./src/', import.meta.url));
const ENTRADA = `${FUENTE}principal.js`;
const PORTAL = fileURLToPath(new URL('../../portal.js', import.meta.url));
const AVISO = '/* Se arma solo desde herramientas/portal/src. No se edita a mano: ver herramientas/portal/LEEME.md */';
/* Lo que toda página espera antes de verse, y su copia sin comentarios ni espacios, que es la que carga. Se edita el primero. */
const LIGERAS = [
  [/^portal\.[0-9a-f]+\.css$/, 'portal-min.css'],
  [/^pieles\.css$/, 'pieles-min.css'],
  [/^pref\.js$/, 'pref-min.js'],
];
const NAVEGADORES = ['es2020', 'chrome88', 'firefox85', 'safari14'];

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

/* Las tablas de src/aparte/, cada una en su archivo. */
async function lasTablasAparte() {
  const modulos = readdirSync(`${FUENTE}aparte`).filter(archivo => archivo.endsWith('.js'));
  return Promise.all(
    modulos.map(async archivo => {
      const tabla = JSON.stringify((await import(pathToFileURL(`${FUENTE}aparte/${archivo}`))).default);
      const nombre = basename(archivo, '.js');
      return [
        `portal-${nombre}.js`,
        `${AVISO}\n(window.MITOPIA_TABLAS=window.MITOPIA_TABLAS||{}).${nombre}=${tabla};\n`,
      ];
    }),
  );
}

async function lasCopiasLigeras(sitio) {
  return Promise.all(
    LIGERAS.map(async ([deDonde, copia]) => {
      const original = readdirSync(sitio).find(archivo => deDonde.test(archivo));
      const { code } = await transform(await readFile(join(sitio, original), 'utf8'), {
        loader: copia.endsWith('.css') ? 'css' : 'js',
        minify: true,
        charset: 'utf8',
        legalComments: 'none',
        target: NAVEGADORES,
      });
      return [copia, `/* Copia ligera de ${original}: se edita ese y se arma con herramientas/portal */\n${code}`];
    }),
  );
}

/** Todo lo que se arma, como [archivo, contenido]. `sitio` es la carpeta de donde salen las copias ligeras. */
export async function armaTodo(sitio = dirname(PORTAL)) {
  return [['portal.js', await arma()], ...(await lasTablasAparte()), ...(await lasCopiasLigeras(sitio))];
}

const [orden, destino = PORTAL] = process.argv.slice(2);
if (orden === 'arma') {
  const sitio = dirname(destino);
  for (const [archivo, contenido] of await armaTodo(sitio)) await writeFile(join(sitio, archivo), contenido);
} else if (orden === 'coincide') {
  const sitio = dirname(destino);
  for (const [archivo, contenido] of await armaTodo(sitio)) {
    if ((await readFile(join(sitio, archivo), 'utf8').catch(() => '')) === contenido) continue;
    console.error(`${archivo} no coincide con su fuente: corre «npm run arma» en herramientas/portal.`);
    process.exitCode = 1;
  }
}
