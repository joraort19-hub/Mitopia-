// Sirve el sitio desde esta computadora igual que GitHub Pages: HTTP/2, comprimido, con diez minutos de caché y en el orden que pide el
// navegador. Con otro servidor los tiempos salen distintos.
//   const { sirve } = require('./como_en_linea.cjs');   const { origen, cierra } = await sirve(carpeta);
const fs = require('node:fs'), http2 = require('node:http2'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain',
};
const SE_COMPRIME = /\.(html|js|css|json|svg|txt)$/;
const TROZO = 4096, URGENCIA_NORMAL = 3;

/** Un certificado que solo sirve aquí y se borra enseguida: sin él no hay HTTP/2 en el navegador. */
function certificado() {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'mitopia-')), llave = path.join(carpeta, 'llave.pem'), firma = path.join(carpeta, 'firma.pem');
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost', '-keyout', llave, '-out', firma], { stdio: 'ignore' });
  const suyo = { key: fs.readFileSync(llave), cert: fs.readFileSync(firma) };
  fs.rmSync(carpeta, { recursive: true });
  return suyo;
}

/** La fila de una conexión: sale primero lo más urgente y, entre iguales, lo que se pidió antes. */
class Fila {
  constructor() { this.esperan = []; this.ocupada = false; this.turno = 0; }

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
    if (uno.va >= uno.cuerpo.length) uno.hilo.end(trozo, listo); else uno.hilo.write(trozo, listo);
  }
}

/** Sirve una carpeta en un puerto libre. Devuelve su dirección y cómo cerrarla. */
function sirve(carpeta) {
  const raiz = path.resolve(carpeta), yaListos = new Map(), filas = new WeakMap();
  const lee = (archivo) => {
    if (!yaListos.has(archivo)) { const suyo = fs.readFileSync(archivo); yaListos.set(archivo, SE_COMPRIME.test(archivo) ? zlib.gzipSync(suyo) : suyo); }
    return yaListos.get(archivo);
  };
  const servidor = http2.createSecureServer(certificado());
  servidor.on('stream', (hilo, pide) => {
    hilo.on('error', () => {});
    hilo.setMaxListeners(0);
    const camino = decodeURIComponent(pide[':path'].split('?')[0]);
    let archivo = path.join(raiz, camino.endsWith('/') ? `${camino}index.html` : camino);
    const existe = archivo.startsWith(raiz + path.sep) && fs.existsSync(archivo) && fs.statSync(archivo).isFile();
    if (!existe) archivo = path.join(raiz, '404.html');
    const cuerpo = lee(archivo);
    hilo.respond({
      ':status': existe ? 200 : 404, 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream', 'cache-control': 'max-age=600',
      'content-length': cuerpo.length, ...(SE_COMPRIME.test(archivo) ? { 'content-encoding': 'gzip' } : {}),
    });
    if (!filas.has(hilo.session)) filas.set(hilo.session, new Fila());
    filas.get(hilo.session).pon(hilo, cuerpo, Number(/u=(\d)/.exec(pide.priority || '')?.[1] ?? URGENCIA_NORMAL));
  });
  return new Promise((listo) => servidor.listen(0, () => listo({ origen: `https://localhost:${servidor.address().port}`, cierra: () => servidor.close() })));
}

module.exports = { sirve };
