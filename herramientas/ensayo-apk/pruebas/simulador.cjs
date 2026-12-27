// Prueba la app terminada en Android: un simulador ya encendido o un celular conectado con depuración USB.
// Revisa lo que un navegador de computadora no puede: que se instale, abra sin internet, muestre la franja y el panel,
// guarde en la galería y en Descargas, ponga un juego en pantalla completa, conserve la partida al cerrarse y avise si
// una página se cae.
//
//   node herramientas/ensayo-apk/pruebas/simulador.cjs <archivo.apk> [--capturas <carpeta>]
//
// Pide `adb` en marcha. Empieza de cero: desinstala la app de ensayo que hubiera, con su partida.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { _android: android } = require('playwright');

const APP = 'com.jrov.mitopia.ensayo';
const ORIGEN = 'https://appassets.androidplatform.net/';
const CARPETA = 'Mitop*ensayo';                // «Mitopía ensayo»: las órdenes que manda Playwright no aguantan acentos
const CON_CALMA = 240000;                     // un simulador sin aceleración tarda minutos en lo que un celular hace al instante

const [, , APK, bandera, CAPTURAS] = process.argv;
if (!APK || (bandera && bandera !== '--capturas')) throw new Error('Uso: node simulador.cjs <archivo.apk> [--capturas <carpeta>]');

const espera = (milisegundos) => new Promise((listo) => { setTimeout(listo, milisegundos); });

/** Repite `mira` hasta que dé algo. */
async function hasta(que, mira) {
  for (const limite = Date.now() + CON_CALMA; Date.now() < limite; await espera(1500)) {
    const visto = await mira();
    if (visto) return visto;
  }
  throw new Error(`No pasó: ${que}`);
}

class Celular {
  constructor(aparato) {
    this.aparato = aparato;
  }

  async corre(orden) {
    return String(await this.aparato.shell(orden));
  }

  async captura(nombre) {
    if (!CAPTURAS) return;
    fs.mkdirSync(CAPTURAS, { recursive: true });
    await this.aparato.screenshot({ path: path.join(CAPTURAS, `${nombre}.png`) });
  }

  /** Los textos que hay en la pantalla de Android (sin contar la página) y dónde está cada uno. */
  async textos() {
    await this.corre('uiautomator dump /sdcard/pantalla.xml');
    const pantalla = await this.corre('cat /sdcard/pantalla.xml');
    return [...pantalla.matchAll(/text="([^"]+)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)]
      .map(([, texto, x1, y1, x2, y2]) => ({ texto, x: (+x1 + +x2) / 2, y: (+y1 + +y2) / 2 }));
  }

  async toca(texto) {
    const lugar = await hasta(`que aparezca «${texto}»`, async () => (await this.textos()).find((uno) => uno.texto.toLowerCase().startsWith(texto.toLowerCase())));
    await this.corre(`input tap ${Math.round(lugar.x)} ${Math.round(lugar.y)}`);
  }

  /** Abre la app y da la página que muestra. */
  async abre() {
    await this.corre(`am start -W -n ${APP}/.MainActivity`);
    const vista = await this.aparato.webView({ pkg: APP }, { timeout: CON_CALMA });
    const pagina = await vista.page();
    pagina.setDefaultTimeout(CON_CALMA);
    await pagina.waitForFunction(() => window.MITOPIA_CLASICA && document.readyState === 'complete');
    return pagina;
  }

  cierra() {
    return this.corre(`am force-stop ${APP}`);
  }
}

async function seInstala(celular) {
  await celular.corre(`pm uninstall ${APP}`);
  execFileSync('adb', ['-s', celular.aparato.serial(), 'install', APK], { stdio: 'pipe' });
  const permisos = (await celular.corre(`dumpsys package ${APP}`)).match(/android\.permission\.\w+/g) || [];
  assert.deepEqual([...new Set(permisos)], ['android.permission.VIBRATE'], 'solo pide permiso para vibrar');
}

async function abreSinInternet(celular) {
  const pagina = await celular.abre();
  assert.equal(pagina.url(), `${ORIGEN}index.html`);
  const visto = await pagina.evaluate(async () => ({
    rotas: [...document.images].filter((imagen) => imagen.complete && imagen.src && !imagen.naturalWidth).map((imagen) => imagen.src),
    sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    segura: isSecureContext && !!crypto.subtle,
    puente: ['guardarArchivo', 'guardarImagen', 'compartir'].every((uno) => typeof window.MitopiaApp[uno] === 'function'),
    descargas: window.descargasDeEnsayo === true,
    servidor: window.MITOPIA_SOCIAL ? window.MITOPIA_SOCIAL.url : '',
    afuera: await new Promise((listo) => {
      const imagen = new Image();
      imagen.onload = () => listo('entró');
      imagen.onerror = () => listo('no salió');
      imagen.src = 'https://www.google.com/favicon.ico';
    }),
  }));
  assert.deepEqual(visto, { rotas: [], sobra: 0, segura: true, puente: true, descargas: true, servidor: '', afuera: 'no salió' });
  await celular.captura('android-1-portada');
  return pagina;
}

async function guardaLaPartida(celular, pagina) {
  await pagina.goto(`${ORIGEN}entrar.html`);
  await pagina.fill('#form-crear [name=nick]', 'Ensayo1');
  for (const campo of ['clave', 'clave2']) await pagina.fill(`#form-crear [name=${campo}]`, 'Ensayo-2026x');
  for (const casilla of await pagina.locator('#form-crear [type=checkbox]').all()) await casilla.check();
  await pagina.evaluate(() => document.querySelector('#form-crear button').click());
  await pagina.waitForFunction(() => localStorage.getItem('mitopia_sesion') && window.MITOPIA_CLASICA && document.readyState === 'complete');
  await espera(3000);                         // Android escribe lo guardado un momento después
  await celular.cierra();
  const otraVez = await celular.abre();
  assert.ok(await otraVez.evaluate(() => localStorage.getItem('mitopia_sesion')), 'la cuenta sigue ahí al volver a abrir');
  return otraVez;
}

async function guardaArchivos(celular, pagina) {
  await pagina.evaluate(() => {
    const lienzo = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
    const pincel = lienzo.getContext('2d');
    pincel.fillStyle = '#ffc44d';
    pincel.fillRect(0, 0, 64, 64);
    lienzo.toBlob((hecho) => Object.assign(document.createElement('a'), { href: URL.createObjectURL(hecho), download: 'foto-ensayo.png' }).click());
    window.MitopiaApp.guardarArchivo('partida-ensayo.json', '{"hola":"ñandú"}');
  });
  await hasta('que la foto llegue a la galería', async () => (await celular.corre(`ls /sdcard/Pictures/${CARPETA}`)).includes('foto-ensayo'));
  await hasta('que la copia llegue a Descargas', async () => (await celular.corre(`cat /sdcard/Download/${CARPETA}/*.json`)).includes('ñandú'));
}

async function pantallaCompleta(celular, pagina) {
  await celular.corre('settings put secure immersive_mode_confirmations confirmed');   // si no, Android explica encima cómo salir
  await pagina.evaluate(() => {
    document.body.innerHTML = '<button id="grande" style="position:fixed;inset:0;font-size:40px">Pantalla completa</button>';
    document.querySelector('#grande').onclick = () => document.documentElement.requestFullscreen();
  });
  await celular.corre('input tap 390 900');
  await pagina.waitForFunction(() => document.fullscreenElement && innerWidth > innerHeight);
  await celular.captura('android-3-pantalla-completa');
  await celular.corre('input keyevent BACK');
  await pagina.waitForFunction(() => !document.fullscreenElement && innerWidth < innerHeight);
}

/** Una página que falla se avisa y no se vuelve a abrir sola: si fallara siempre, daría vueltas sin fin. */
async function laPaginaSeCae(celular, pagina) {
  const revisor = await pagina.context().newCDPSession(pagina);
  revisor.send('Page.crash').catch(() => { /* la página se va antes de contestar */ });
  await hasta('que la app avise que la página se cerró', async () => (await celular.textos()).some((uno) => uno.texto === 'La página se cerró sola'));
  await celular.captura('android-4-se-cerro');
  await celular.toca('Volver a abrirla');
  await hasta('que el aviso se quite', async () => !(await celular.textos()).some((uno) => uno.texto === 'La página se cerró sola'));
}

async function elPanel(celular, pagina) {
  await pagina.evaluate(() => { window.antesDelPanel = true; console.error('fallo de prueba'); });
  await celular.toca('Panel');
  await hasta('que el panel cuente el fallo', async () => (await celular.textos()).some((uno) => /\(\d+ fallos?\)/.test(uno.texto)));
  await celular.captura('android-2-panel');
  await celular.toca('Ir a la portada');
  await pagina.waitForFunction((portada) => location.href === portada && !window.antesDelPanel && document.readyState === 'complete', `${ORIGEN}index.html`);
}

async function main() {
  const [aparato] = await android.devices();
  assert.ok(aparato, 'No hay ningún Android conectado (adb devices)');
  aparato.setDefaultTimeout(CON_CALMA);
  const celular = new Celular(aparato);
  await seInstala(celular);
  console.log('✓ se instala y solo pide permiso para vibrar');
  let pagina = await abreSinInternet(celular);
  console.log('✓ abre la portada completa y no sale a internet');
  pagina = await guardaLaPartida(celular, pagina);
  console.log('✓ la cuenta sigue ahí después de cerrar la app');
  await guardaArchivos(celular, pagina);
  console.log('✓ guarda la foto en la galería y la copia en Descargas');
  await elPanel(celular, pagina);
  console.log('✓ la franja abre el panel y el panel cuenta los fallos');
  await pantallaCompleta(celular, pagina);
  console.log('✓ la pantalla completa acuesta el celular y «atrás» la cierra');
  assert.doesNotMatch(await celular.corre('logcat -d -b crash'), new RegExp(APP), 'la app no se cayó');
  await laPaginaSeCae(celular, pagina);
  console.log('✓ una página que falla se avisa y se puede volver a abrir');
  await aparato.close();
}

main().catch((error) => { console.error(error); process.exit(1); });
