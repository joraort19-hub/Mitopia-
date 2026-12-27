"""Las reglas de la app (Rutas.java) y la lista de archivos que se empacan. No arma un APK ni necesita Android.

    python3 -m unittest discover -s herramientas/ensayo-apk/pruebas -t herramientas/ensayo-apk -p "prueba_*.py"
"""
import subprocess
import tempfile
import unittest
from pathlib import Path

from fabrica import android, contenido

AQUI = Path(__file__).resolve().parent
PAQUETE = Path('com', 'jrov', 'mitopia', 'ensayo')
SERVIDOR = 'abc.supabase.co'


class LasReglasDeLaApp(unittest.TestCase):
    def test_rutas(self):
        with tempfile.TemporaryDirectory() as clases:
            subprocess.run(['javac', '--release', android.JAVA, '-encoding', 'UTF-8', '-d', clases,
                            contenido.ANDROID / 'java' / PAQUETE / 'Rutas.java', AQUI / 'java' / PAQUETE / 'RutasPrueba.java'],
                           check=True, capture_output=True)
            salida = subprocess.run(['java', '-cp', clases, 'com.jrov.mitopia.ensayo.RutasPrueba'], capture_output=True, text=True)
        self.assertEqual(salida.stdout.strip(), 'bien', salida.stderr)


class LoQueSeEmpaca(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Path(carpeta.name)
        self.pon('index.html', '<p>Mitopía</p>')
        self.pon('version.json', '{"version": "1.0", "huella": "x"}')
        self.pon('social-config.js', f'window.MITOPIA_SOCIAL = {{\n  url: "https://{SERVIDOR}",\n}};')

    def pon(self, ruta, texto=''):
        archivo = self.sitio / ruta
        archivo.parent.mkdir(parents=True, exist_ok=True)
        archivo.write_text(texto, encoding='utf-8')

    def test_va_el_sitio_y_no_las_notas_del_repositorio(self):
        for ruta in ('juegos3d/juego.html', 'img/a.png', 'sw.js', 'README.md', 'LEEME.txt', '_headers', '.git/config.json',
                     'herramientas/x.js', 'supabase/v1.sql', 'lib/LICENCIA.txt'):
            self.pon(ruta)
        self.assertEqual(set(contenido.elige(self.sitio)),
                         {'index.html', 'version.json', 'social-config.js', 'juegos3d/juego.html', 'img/a.png', 'lib/LICENCIA.txt'})

    def test_de_un_dibujo_repetido_solo_va_el_avif(self):
        for ruta in ('img/dos.webp', 'img/dos.avif', 'img/uno.webp'):
            self.pon(ruta)
        self.assertEqual([ruta for ruta in contenido.elige(self.sitio) if ruta.startswith('img/')], ['img/dos.avif', 'img/uno.webp'])

    def test_el_mundo_en_linea_va_apagado(self):
        elegidos = contenido.elige(self.sitio)
        self.assertIn('url: ""', elegidos['social-config.js'].read_text(encoding='utf-8'))
        servidor = contenido.servidor_de_los_jugadores(self.sitio)
        self.assertEqual(servidor, SERVIDOR)
        contenido.revisa_que_quede_aislada(elegidos, servidor)

    def test_no_se_arma_si_otra_pagina_nombra_al_servidor(self):
        self.pon('plaza.js', f'fetch("https://{SERVIDOR}/rest")')
        with self.assertRaisesRegex(contenido.SitioInvalido, 'plaza.js'):
            contenido.revisa_que_quede_aislada(contenido.elige(self.sitio), SERVIDOR)

    def test_una_carpeta_cualquiera_no_es_el_sitio(self):
        with self.assertRaises(contenido.SitioInvalido):
            contenido.elige(self.sitio / 'nada')


if __name__ == '__main__':
    unittest.main()
