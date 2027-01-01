"""Los dibujos de las tablas están en el sitio, enteros y con la forma de su marco, y los estilos son los de recursos/."""
import base64
import glob
import io
import json
import os
import re
import unittest

from PIL import Image

from comun import catalogo, parches
from comun.sitio import Sitio

from cambios import CARPETA, acomodo, dato, recurso

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
DEL_PORTAL = os.path.join(os.path.dirname(CARPETA), 'portal', 'src', 'datos')
OBJETOS = dato('objetos')
ESTILOS = {
    'portal.*.css': {'avatares': 'avatares.css', 'dibujos del mundo': 'mundo.css', 'acomodo': 'acomodo.css'},
    'extras.*.css': {'jardin': 'jardin.css', 'fiestas y foto': 'fiestas.css'},
}


def del_portal(nombre: str):
    with open(os.path.join(DEL_PORTAL, nombre + '.json'), encoding='utf-8') as datos:
        return json.load(datos)


def medidas(ruta: str) -> tuple[int, int]:
    with Image.open(SITIO.ruta(ruta)) as dibujo:
        return dibujo.size


class CadaDibujoEstaEnElSitio(unittest.TestCase):
    def test_los_objetos_nuevos(self):
        for id_ in (*OBJETOS['piezas'], *OBJETOS['accesorios'], *OBJETOS['redibujadas'], *OBJETOS['redibujados']):
            with self.subTest(id_):
                self.assertTrue(SITIO.existe('img/objetos/arte/%s.webp' % id_))

    def test_las_piezas_son_objetos_de_coleccion_con_su_resplandor(self):
        coleccion, resplandores = SITIO.lee(SITIO.unico('datos-obj.*.js')), del_portal('resplandores')
        for id_ in OBJETOS['piezas']:
            with self.subTest(id_):
                self.assertIn('"%s"' % id_, coleccion)
                self.assertIn(id_, resplandores)
                self.assertTrue(SITIO.existe('img/objetos/fx/%s.webp' % id_))

    def test_los_accesorios_estan_en_el_catalogo(self):
        texto = json.dumps(catalogo.lee(SITIO.lee(SITIO.unico('catalogo.*.js'))))
        for id_ in OBJETOS['accesorios']:
            with self.subTest(id_):
                self.assertIn('"%s"' % id_, texto)

    def test_cada_objeto_cuenta_por_que_existe(self):
        historias = SITIO.lee('historias.js')
        for id_ in (*OBJETOS['piezas'], *OBJETOS['accesorios']):
            with self.subTest(id_):
                self.assertIn(id_, historias)

    def test_los_dibujos_del_mundo(self):
        for ruta in dato('dibujos'):
            if ruta.startswith('img/'):
                with self.subTest(ruta):
                    self.assertTrue(SITIO.existe(ruta))

    def test_los_completados(self):
        for grupo in dato('completos')['grupos']:
            for id_ in grupo['objetos']:
                with self.subTest(id_):
                    self.assertTrue(SITIO.existe('img/%s/%s.webp' % ('especies/pintados' if 'carpeta' in grupo else 'objetos/arte', id_)))

    def test_las_piezas_del_jardin_existen_y_caben_en_la_escena(self):
        for pieza in del_portal('jardin'):
            with self.subTest(pieza['id']):
                self.assertIn(pieza['id'], OBJETOS['piezas'])
                ancho, alto = medidas('img/objetos/arte/%s.webp' % pieza['id'])
                medio = pieza['alto'] * ancho / alto / 2 * 9 / 16       # la escena mide 16:9 y todo va en % de ella
                self.assertGreaterEqual(pieza['x'] - medio, 0)
                self.assertLessEqual(pieza['x'] + medio, 100)


class LosRetratosChicos(unittest.TestCase):
    """Los de img/especies/<especie>.svg, que salen en logros, Adoptar, anfitriones y noticias."""

    def setUp(self):
        self.retratos = glob.glob(SITIO.ruta('img/especies/*.svg'))

    def test_hay_uno_por_especie(self):
        datos = SITIO.lee(SITIO.unico('datos.*.js'))
        especies, _ = json.JSONDecoder().raw_decode(datos, datos.index('"esp":') + len('"esp":'))
        self.assertEqual({os.path.basename(ruta)[:-len('.svg')] for ruta in self.retratos}, set(especies))

    def test_ninguno_llega_cortado_a_la_orilla(self):
        for ruta in self.retratos:
            with self.subTest(os.path.basename(ruta)), open(ruta, encoding='utf-8') as svg:
                dibujo = re.search(r'base64,([^"]+)', svg.read()).group(1)
                with Image.open(io.BytesIO(base64.b64decode(dibujo))) as retrato:
                    izquierda, arriba, derecha, abajo = retrato.convert('RGBA').getchannel('A').point(lambda a: 255 * (a > 128)).getbbox()
                    self.assertGreater(min(izquierda, arriba, retrato.width - derecha, retrato.height - abajo), 0)


class CadaMarcoConSuForma(unittest.TestCase):
    def test_las_portadas_de_los_juegos_miden_16_9(self):
        for ruta in SITIO.archivos('img/juegos/*.webp'):
            with self.subTest(ruta):
                ancho, alto = medidas(ruta)
                self.assertAlmostEqual(ancho / alto, 16 / 9, delta=.01)

    def test_los_mapas_de_los_marcos_compartidos_miden_3_2(self):
        """El Centro mide 4:3 y Ciudad Coralina 16:9: para esos marcos tienen su copia «-3x2»."""
        con_copia = ('img/isla', 'img/ciudad-coralina')
        de_siempre = [ruta for ruta in SITIO.archivos('img/ciudad-*-480.webp') if not ruta.startswith(con_copia)]
        for ruta in [*de_siempre, *(mapa + medida for mapa in con_copia for medida in ('-3x2-480.webp', '-3x2.webp'))]:
            with self.subTest(ruta):
                ancho, alto = medidas(ruta)
                self.assertAlmostEqual(ancho / alto, 3 / 2, delta=.01)

    def test_en_forma_conserva_el_dibujo_entero(self):
        rojo = Image.new('RGB', (1200, 900), (200, 0, 0))
        rojo.paste((0, 0, 200), (0, 870, 1200, 900))                     # la orilla de abajo, que era lo que se perdía
        lista = acomodo.en_forma(rojo, 480, 320)
        self.assertEqual(lista.size, (480, 320))
        self.assertGreater(lista.getpixel((240, 317))[2], 150)
        self.assertGreater(lista.getpixel((240, 2))[0], 150)

    def test_ningun_pie_de_foto_vuelve_a_la_portada_vieja(self):
        for pagina in glob.glob(SITIO.ruta('*.html')):
            with open(pagina, encoding='utf-8') as texto:
                for etiqueta in re.findall(r'<img[^>]*img/juegos/tablero[^>]*>', texto.read()):
                    with self.subTest(os.path.basename(pagina)):
                        ancho, alto = (int(re.search(r'\b%s="(\d+)"' % lado, etiqueta).group(1)) for lado in ('width', 'height'))
                        self.assertAlmostEqual(ancho / alto, 16 / 9, delta=.01)


class LosEstilos(unittest.TestCase):
    def test_las_hojas_estan_al_dia(self):
        for patron, bloques in ESTILOS.items():
            hoja = SITIO.lee(SITIO.unico(patron))
            for bloque, archivo in bloques.items():
                with self.subTest(archivo):
                    self.assertEqual(parches.pon_bloque(hoja, bloque, recurso(archivo)), hoja)

    def test_cada_imagen_de_los_estilos_existe(self):
        for bloques in ESTILOS.values():
            for archivo in bloques.values():
                for ruta in re.findall(r'url\("?(img/[^)"]+)', recurso(archivo)):
                    with self.subTest(archivo=archivo, ruta=ruta):
                        self.assertTrue(SITIO.existe(ruta))


if __name__ == '__main__':
    unittest.main()
