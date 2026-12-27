// Recorre en un navegador el sitio que va dentro del APK, como lo vería un celular: pantalla táctil angosta, sin
// internet y sin lo que al navegador de una app le falta (avisos, compartir). Lo que no puede probar es Android mismo:
// instalarse, la franja, el panel, guardar en la galería.
//
//   node herramientas/ensayo-apk/pruebas/navegador.cjs <archivo.apk> [--capturas <carpeta>]
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { abreNavegador, apartaLosAvisos, esperaElJuego } = require('../../juegos3d/prueba/arnes.cjs');

const ORIGEN = 'https://appassets.androidplatform.net';
const ANDROID = path.resolve(__dirname, '..', 'android');
const PAQUETE = path.join('com', 'jrov', 'mitopia', 'ensayo');
const CELULAR = { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: 'America/Mexico_City' };
const PAGINAS_A_LA_VEZ = 4;
const CLAVE = 'Ensayo-2026x';

const [, , APK, bandera, CAPTURAS] = process.argv;
if (!APK || (bandera && bandera !== '--capturas')) throw new Error('Uso: node navegador.cjs <archivo.apk> [--capturas <carpeta>]');

/** Pone a andar el servidor que lee el APK con las mismas reglas de la app. */
async function sirveElApk() {
  const clases = fs.mkdtempSync(path.join(os.tmpdir(), 'servidor-del-apk-'));
  execFileSync('javac', ['-encoding', 'UTF-8', '-d', clases, path.join(ANDROID, 'java', PAQUETE, 'Rutas.java'),
    path.join(__dirname, 'java', PAQUETE, 'ServidorDelApk.java')], { stdio: 'pipe' });
  const servidor = spawn('java', ['-cp', clases, 'com.jrov.mitopia.ensayo.ServidorDelApk', APK, path.join(ANDROID, 'res', 'raw', 'tipos.properties')],
    { stdio: ['ignore', 'pipe', 'ignore'] });
  const puerto = await new Promise((listo, falla) => {
    servidor.stdout.once('data', (dato) => listo(String(dato).trim()));
    servidor.once('exit', () => falla(new Error('El servidor del APK no arrancó')));
  });
  return { base: `http://127.0.0.1:${puerto}`, para: () => { servidor.kill(); fs.rmSync(clases, { recursive: true }); } };
}

/** Lo que el navegador de una app no tiene, y un puente que apunta lo que la página manda guardar. */
function comoEnLaApp() {
  for (const falta of ['Notification', 'PushManager', 'PeriodicSyncManager']) delete window[falta];
  delete Navigator.prototype.share;
  delete Navigator.prototype.canShare;
  window.guardado = [];
  window.MitopiaApp = {
    guardarArchivo: (nombre, texto) => window.guardado.push({ nombre, texto }),
    guardarImagen: (datos, nombre) => window.guardado.push({ nombre, datos: datos.slice(0, 40), largo: datos.length }),
    compartir: (datos, nombre) => window.guardado.push({ nombre, datos: datos.slice(0, 40), largo: datos.length }),
  };
}

/** Un celular nuevo: todo lo que pide sale del APK; lo de fuera se rechaza y se anota en `aLaRed`. */
async function celular(navegador, base, { estado, densidad = 1 } = {}) {
  const contexto = await navegador.newContext({ ...CELULAR, storageState: estado, deviceScaleFactor: densidad });
  const aLaRed = [];
  await contexto.route(/^https?:/, async (ruta) => {
    const direccion = new URL(ruta.request().url());
    if (direccion.origin !== ORIGEN) { aLaRed.push(direccion.href); return ruta.abort(); }
    const respuesta = await fetch(base + direccion.pathname);
    return ruta.fulfill({ status: respuesta.status, contentType: respuesta.headers.get('content-type'), body: Buffer.from(await respuesta.arrayBuffer()) });
  });
  await contexto.addInitScript(comoEnLaApp);
  const descargas = fs.readFileSync(path.join(ANDROID, 'res', 'raw', 'descargas.js'), 'utf8');

  /** Abre una página, le pone el código de descargas como hace la app y junta sus fallos. */
  async function abre(ruta) {
    const pagina = await contexto.newPage();
    const fallos = [];
    pagina.on('console', (mensaje) => { if (mensaje.type() === 'error') fallos.push(mensaje.text().slice(0, 200)); });
    pagina.on('pageerror', (error) => fallos.push(String(error).slice(0, 200)));
    pagina.on('response', (respuesta) => { if (respuesta.status() >= 400) fallos.push(`falta ${new URL(respuesta.url()).pathname}`); });
    pagina.on('load', () => pagina.evaluate(descargas).catch(() => { /* ya se fue a otra página */ }));
    await pagina.goto(`${ORIGEN}/${ruta}`);
    return { pagina, fallos };
  }
  return { contexto, abre, aLaRed };
}

async function captura(pagina, nombre) {
  if (!CAPTURAS) return;
  fs.mkdirSync(CAPTURAS, { recursive: true });
  await pagina.screenshot({ path: path.join(CAPTURAS, `${nombre}.png`) });
}

/** Quien estrena la app: crea su cuenta y adopta. Devuelve lo guardado, para seguir con esa partida. */
async function estrena(navegador, base) {
  const { contexto, abre, aLaRed } = await celular(navegador, base, { densidad: CAPTURAS ? 2 : 1 });
  const { pagina, fallos } = await abre('index.html');
  await pagina.waitForTimeout(2500);
  await captura(pagina, '1-portada');
  await pagina.goto(`${ORIGEN}/entrar.html`);
  await pagina.fill('#form-crear [name=nick]', 'Ensayo1');
  await pagina.fill('#form-crear [name=clave]', CLAVE);
  await pagina.fill('#form-crear [name=clave2]', CLAVE);
  for (const casilla of await pagina.locator('#form-crear [type=checkbox]').all()) await casilla.check();
  await Promise.all([pagina.waitForNavigation(), pagina.click('#form-crear button')]);
  await pagina.waitForFunction(() => localStorage.getItem('mitopia_sesion'));
  await pagina.goto(`${ORIGEN}/adoptar.html?especie=aeris`);
  await apartaLosAvisos(pagina);
  await captura(pagina, '2-adoptar');
  await pagina.fill('#ad-nombre', 'Nube');
  await Promise.all([pagina.waitForNavigation(), pagina.click('#adoptar-form button')]);
  await pagina.waitForFunction(() => window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).pets.length === 1);
  const estado = await contexto.storageState();
  assert.deepEqual(aLaRed, [], 'crear una cuenta no sale a internet');
  assert.deepEqual(fallos, []);
  await contexto.close();
  return estado;
}

/** Todas las páginas abren con esa partida, completas y sin pedir nada a internet. */
async function recorre(navegador, base, estado) {
  const paginas = JSON.parse(execFileSync('python3', ['-I', '-c',
    'import json,re,sys,zipfile; print(json.dumps(sorted(n[11:] for n in zipfile.ZipFile(sys.argv[1]).namelist() if re.fullmatch(r"assets/www/[^/]+\\.html", n))))', APK], { encoding: 'utf8' }));
  const { contexto, abre, aLaRed } = await celular(navegador, base, { estado });
  const malas = {};
  const pendientes = [...paginas];
  await Promise.all(Array.from({ length: PAGINAS_A_LA_VEZ }, async () => {
    for (let ruta = pendientes.shift(); ruta; ruta = pendientes.shift()) {
      const { pagina, fallos } = await abre(ruta);
      await pagina.waitForTimeout(1800);
      const visto = await pagina.evaluate(() => ({
        sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        rotas: [...document.images].filter((imagen) => imagen.complete && imagen.src && !imagen.naturalWidth).map((imagen) => imagen.src),
      }));
      if (visto.sobra > 1) fallos.push(`se sale ${visto.sobra} px a lo ancho`);
      if (visto.rotas.length) fallos.push(`imágenes rotas: ${visto.rotas.slice(0, 3)}`);
      if (fallos.length) malas[ruta] = fallos;
      await pagina.close();
    }
  }));
  await contexto.close();
  assert.deepEqual(malas, {}, 'páginas con fallos');
  assert.deepEqual(aLaRed, [], 'nadie sale a internet');
  return paginas.length;
}

/** La copia de la partida se guarda y se vuelve a cargar; una imagen hecha en la página llega entera a Android. */
async function guardaYCarga(navegador, base, estado) {
  const { contexto, abre } = await celular(navegador, base, { estado });
  const { pagina, fallos } = await abre('ajustes.html');
  await apartaLosAvisos(pagina);
  await pagina.click('#exportar');
  const [copia] = await pagina.evaluate(() => window.guardado);
  assert.match(copia.nombre, /^mitopia-Ensayo1-.*\.json$/);
  const partida = JSON.parse(copia.texto);
  partida.estado.coins = 987654;
  await pagina.setInputFiles('#importar', { name: copia.nombre, mimeType: 'application/octet-stream', buffer: Buffer.from(JSON.stringify(partida)) });
  await pagina.click('.dlg button:has-text("Cargar")');
  await pagina.waitForFunction(() => window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).coins >= 987654, null, { timeout: 10000 });

  await pagina.waitForLoadState('load');
  await pagina.waitForFunction(() => window.descargasDeEnsayo);
  const imagen = await pagina.evaluate(async () => {
    const lienzo = Object.assign(document.createElement('canvas'), { width: 8, height: 8 });
    const hecho = await new Promise((listo) => lienzo.toBlob(listo));
    const enlace = Object.assign(document.createElement('a'), { href: URL.createObjectURL(hecho), download: 'foto.png' });
    window.guardado = [];
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(enlace.href);
    await new Promise((listo) => { setTimeout(listo, 300); });
    return window.guardado;
  });
  assert.equal(imagen.length, 1, 'la imagen se guarda una vez');
  assert.equal(imagen[0].nombre, 'foto.png');
  assert.match(imagen[0].datos, /^data:image\/png;base64,/);
  assert.deepEqual(fallos, []);
  await contexto.close();
}

/** Un juego 3D arranca dentro del portal con los archivos del APK. */
async function juega(navegador, base, estado) {
  const { contexto, abre } = await celular(navegador, base, { estado, densidad: CAPTURAS ? 2 : 1 });
  const { pagina, fallos } = await abre('juegos3d/juego.html?j=trineo&demo&rapido&mudo&gl');
  await esperaElJuego(pagina);
  assert.equal(await pagina.evaluate(() => window.__mj.error || ''), '');
  await pagina.waitForTimeout(1500);
  await captura(pagina, '3-juego');
  assert.deepEqual(fallos, []);
  await contexto.close();
}

async function main() {
  const { base, para } = await sirveElApk();
  const navegador = await abreNavegador();
  try {
    const estado = await estrena(navegador, base);
    console.log('✓ se estrena: portada, cuenta nueva y adopción, sin internet');
    await Promise.all([
      guardaYCarga(navegador, base, estado).then(() => console.log('✓ la copia de la partida se guarda y se carga; las imágenes llegan a Android')),
      juega(navegador, base, estado).then(() => console.log('✓ un juego 3D arranca')),
      recorre(navegador, base, estado).then((cuantas) => console.log(`✓ las ${cuantas} páginas abren completas y ninguna pide nada a internet`)),
    ]);
  } finally {
    await navegador.close();
    para();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
