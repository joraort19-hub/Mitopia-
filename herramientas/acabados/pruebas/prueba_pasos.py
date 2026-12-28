"""Los pasos «ventanas», «tarjetas» y «paginas»: lo que dejan es lo publicado, y nada de lo jubilado regresa."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, HOJA, paginas, recurso, tarjetas, ventanas

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
PORTAL = SITIO.lee(SITIO.unico(HOJA))
# El retrato de quien atiende, el diseño de una tienda propia y quien vive en una casa; gestos.js es el vuelo de la imagen al cambiar de página.
CON_MARCO = {'surtido.js', 'tienda-propia.js', 'vecinos.js', 'gestos.js'}
HOJAS = (HOJA, 'extras.[0-9a-f]*.css', 'nuevo.[0-9a-f]*.css', 'pieles.css')


class LasHojas(unittest.TestCase):
    def test_los_bloques_son_los_de_esta_carpeta(self):
        for nombre in ('ventanas', 'tarjetas', 'paginas'):
            with self.subTest(bloque=nombre):
                self.assertEqual(parches.pon_bloque(PORTAL, nombre, recurso(nombre + '.css')), PORTAL)

    def test_lo_jubilado_no_regresa(self):
        """Ninguna regla de las que se quitaron queda fuera de los bloques nuevos."""
        lineas = PORTAL.split('/* ventanas */')[0].split('\n')
        for principio in ventanas.JUBILADAS + tarjetas.JUBILADAS + paginas.JUBILADAS:
            with self.subTest(regla=principio):
                self.assertFalse([linea for linea in lineas if linea.lstrip().startswith(principio)])

    def test_la_bolsa_con_sello_no_regresa(self):
        """Era el cuadro con un corazón en medio que tapaba lo que se acababa de comprar. (.mpm245.bolsa es la de Mitopuntos.)"""
        fuentes = os.path.join(SITIO.raiz, 'herramientas', 'portal', 'src')
        for carpeta, _, archivos in os.walk(fuentes):
            for archivo in archivos:
                with open(os.path.join(carpeta, archivo), encoding='utf-8') as abierto:
                    self.assertNotRegex(abierto.read(), r'class="(?:[^"]* )?bolsa[ "]', archivo)
        for hoja in HOJAS:
            self.assertNotRegex(SITIO.lee(SITIO.unico(hoja)), r'(?<!\.mpm245)\.bolsa[ {:.,]', hoja)

    def test_los_objetos_no_llevan_marco(self):
        """El marco cuadrado queda para portadas, tiendas y casas; ningún objeto ni ventana lo usa."""
        self.assertNotIn('marco-obj', SITIO.lee('biblia.js'))
        fuentes = os.path.join(SITIO.raiz, 'herramientas', 'portal', 'src')
        con_marco = {archivo for carpeta, _, archivos in os.walk(fuentes) for archivo in archivos
                     if 'marco-obj' in SITIO.lee(os.path.relpath(os.path.join(carpeta, archivo), SITIO.raiz))}
        self.assertEqual(con_marco, CON_MARCO)
        for hoja in HOJAS:
            self.assertNotRegex(SITIO.lee(SITIO.unico(hoja)), r'\.(?:dlg|dlg-cuerpo|de-objeto)[^{},]*\.marco-obj', hoja)

    def test_las_llaves_cierran(self):
        for hoja in HOJAS:
            with self.subTest(hoja=hoja):
                sin_comentarios = re.sub(r'/\*.*?\*/', '', SITIO.lee(SITIO.unico(hoja)), flags=re.S)
                self.assertEqual(sin_comentarios.count('{'), sin_comentarios.count('}'))


class LasPaginas(unittest.TestCase):
    def test_lo_que_cuenta_objetos_trae_su_catalogo(self):
        """Sin él, la Gran Colección decía «Accesorios 0 de 0»."""
        etiqueta = '<script src="%s"></script>' % SITIO.unico('datos-obj.*.js')
        for pagina in paginas.CON_CATALOGO:
            with self.subTest(pagina=pagina):
                texto = SITIO.lee(pagina)
                self.assertEqual(texto.count(etiqueta), 1)
                self.assertLess(texto.index(etiqueta), texto.index(paginas.GUION_DEL_PORTAL))


if __name__ == '__main__':
    unittest.main()
