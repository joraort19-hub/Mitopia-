// Sirve el sitio desde esta computadora igual que GitHub Pages: HTTP/2, comprimido, con diez minutos de caché y en el orden que pide el
// navegador. Con otro servidor los tiempos salen distintos.
//   const { sirve } = require('./como_en_linea.cjs');   const { origen, banderas, salio, cierra } = await sirve(carpeta, { baja, retraso });
//     banderas, salio   con qué abrir el navegador para que confíe en este servidor (si no, no guarda nada para la segunda visita), y los bytes
//                     y los pedidos que van saliendo
//     baja, retraso   la señal: bytes por segundo y milisegundos de ida y vuelta. Va aquí y no en el navegador, que al hacerse el lento reparte
//                     parejo entre todo lo que pidió: las imágenes le quitarían la señal al portal, y en línea no pasa
const crypto = require('node:crypto'), fs = require('node:fs'), http2 = require('node:http2'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain',
};
const SE_COMPRIME = /\.(html|js|css|json|svg|txt)$/;
const TROZO = 4096, URGENCIA_NORMAL = 3, SALUDO = 2;                     // idas y vueltas antes del primer pedido: TCP y TLS
const espera = (ms) => new Promise((listo) => { setTimeout(listo, ms); });

/** Un certificado que solo sirve aquí y se borra enseguida: sin él no hay HTTP/2 en el navegador. */
function certificado() {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'mitopia-')), llave = path.join(carpeta, 'llave.pem'), firma = path.join(carpeta, 'firma.pem');
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost', '-keyout', llave, '-out', firma], { stdio: 'ignore' });
  const suyo = { key: fs.readFileSync(llave), cert: fs.readFileSync(firma) };
  fs.rmSync(carpeta, { recursive: true });
  return suyo;
}

/** La fila de la señal: sale primero lo más urgente y, entre iguales, lo que se pidió antes. */
class Fila {
  constructor(baja) { this.baja = baja; this.libre = 0; this.esperan = []; this.ocupada = false; this.turno = 0; }

  /** Lo que tarda en pasar un trozo; si el reloj se atrasa, el siguiente lo repone. */
  async pasa(trozo) {
    if (!this.baja) return;
    const ahora = performance.now();
    this.libre = Math.max(ahora - 20, this.libre) + trozo.length / this.baja * 1000;
    if (this.libre > ahora + 1) await espera(this.libre - ahora);
  }

  pon(hilo, cuerpo, urgencia) { this.esperan.push({ hilo, cuerpo, va: 0, urgencia, turno: this.turno++ }); this.sigue(); }

  sigue() {
    if (this.ocupada) return;
    this.esperan = this.esperan.filter(({ hilo, va, cuerpo }) => !hilo.destroyed && va < cuerpo.length).sort((a, b) => a.urgencia - b.urgencia || a.turno - b.turno);
    const [uno] = this.esperan;
    if (!uno) return;
    const trozo = uno.cuerpo.subarray(uno.va, uno.va + TROZO);
    uno.va += trozo.length;
    this.ocupada = true;
    let avisado = false;
    const listo = () => { if (!avisado) { avisado = true; this.ocupada = false; this.sigue(); } };
    uno.hilo.once('close', listo);
    this.pasa(trozo).then(() => {
      if (uno.hilo.destroyed) listo();
      else if (uno.va >= uno.cuerpo.length) uno.hilo.end(trozo, listo);
      else uno.hilo.write(trozo, listo);
    });
  }
}

/** Sirve una carpeta en un puerto libre. Devuelve su dirección y cómo cerrarla. */
function sirve(carpeta, { baja = 0, retraso = 0 } = {}) {
  const raiz = path.resolve(carpeta), yaListos = new Map(), fila = new Fila(baja), conocidas = new WeakSet(), salio = { bytes: 0, pedidos: 0 };
  const suyo = certificado(), huella = crypto.createHash('sha256').update(new crypto.X509Certificate(suyo.cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
  const lee = (archivo) => {
    if (!yaListos.has(archivo)) { const suyo = fs.readFileSync(archivo); yaListos.set(archivo, SE_COMPRIME.test(archivo) ? zlib.gzipSync(suyo) : suyo); }
    return yaListos.get(archivo);
  };
  const servidor = http2.createSecureServer(suyo);
  servidor.on('stream', async (hilo, pide) => {
    hilo.on('error', () => {});
    hilo.setMaxListeners(0);
    const esNueva = !conocidas.has(hilo.session);
    conocidas.add(hilo.session);
    if (retraso) await espera(retraso * (esNueva ? 1 + SALUDO : 1));
    if (hilo.destroyed) return;
    const camino = decodeURIComponent(pide[':path'].split('?')[0]);
    let archivo = path.join(raiz, camino.endsWith('/') ? `${camino}index.html` : camino);
    const existe = archivo.startsWith(raiz + path.sep) && fs.existsSync(archivo) && fs.statSync(archivo).isFile();
    if (!existe) archivo = path.join(raiz, '404.html');
    const cuerpo = lee(archivo);
    hilo.respond({
      ':status': existe ? 200 : 404, 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream', 'cache-control': 'max-age=600',
      'content-length': cuerpo.length, ...(SE_COMPRIME.test(archivo) ? { 'content-encoding': 'gzip' } : {}),
    });
    salio.bytes += cuerpo.length;
    salio.pedidos += 1;
    fila.pon(hilo, cuerpo, Number(/u=(\d)/.exec(pide.priority || '')?.[1] ?? URGENCIA_NORMAL));
  });
  return new Promise((listo) => servidor.listen(0, () => listo({
    origen: `https://localhost:${servidor.address().port}`, banderas: [`--ignore-certificate-errors-spki-list=${huella}`], salio, cierra: () => servidor.close(),
  })));
}

module.exports = { sirve };
