"""Lo que el sitio ya no puede volver a tener, y lo que tiene que conservar."""
import os
import re
import unittest

from comun import catalogo, hojas, parches
from comun.sitio import Sitio

from cambios import CARPETA

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
LO_MAS_CARO_QUE_DABA = 4000                            # el pastel daba al azar cualquier comida de hasta este precio
PRECIO = 5                                             # lugar del precio en los datos de una comida
OTROS_GIGANTES = ('omelette', 'gelatina', 'sopa', 'pan')
# Páginas que cuentan lo que hubo: ahí el nombre se queda.
HISTORIA = re.compile(r'^(heraldo-|noticias|novedades|index)')


class EnElSitio(unittest.TestCase):
    """Del Pastel gigante solo queda su historia; de lo que daba no falta nada."""

    @classmethod
    def setUpClass(cls):
        cls.guion = SITIO.lee(SITIO.unico('datos.[0-9a-f]*.js'))
        cls.comidas = parches.lee_tabla(cls.guion, 'window.MDAT=')['com']
        cls.tiendas = parches.lee_tabla(cls.guion, 'MDAT.surtido=')['tiendas']

    def test_todo_lo_que_daba_se_vende_en_una_tienda(self):
        vendido = {comida for tienda in self.tiendas.values() for de_un_giro in tienda['vende'].values() for comida in de_un_giro.split()}
        daba = {clave for clave, datos in self.comidas.items() if datos[PRECIO] <= LO_MAS_CARO_QUE_DABA}
        self.assertGreater(len(daba), 80)
        self.assertEqual(sorted(daba - vendido), [])

    def test_su_nombre_solo_queda_en_la_historia(self):
        for archivo in SITIO.archivos('*.html') + SITIO.archivos('*.js') + SITIO.archivos('secretos/**/*.js') + SITIO.archivos('tesoros/*.js'):
            if not HISTORIA.match(archivo):
                with self.subTest(archivo):
                    self.assertNotRegex(SITIO.lee(archivo), re.compile('pastel gigante', re.I))

    def test_el_buscador_encuentra_la_panaderia_por_su_nombre(self):
        paginas = catalogo.lee(SITIO.lee(SITIO.unico('catalogo.*.js')))['pags']
        self.assertEqual([titulo for archivo, titulo, *_ in paginas if archivo == 'tiendas.html?hoja=pastel'], ['Panadería de Pompón Dulce'])

    def test_nada_pide_ya_la_rebanada(self):
        for archivo in ['portal.js', *SITIO.archivos('*.html')]:
            with self.subTest(archivo):
                self.assertNotRegex(SITIO.lee(archivo), r'accion=pastel\b|pastel-dyn|clasico\.pastel\b|M\.pastel=')

    def test_los_otros_platillos_gigantes_siguen_en_el_comedor(self):
        comedor = hojas.hojas_de(SITIO.lee('comedor.html'))
        self.assertLessEqual(set(OTROS_GIGANTES), set(comedor))
        self.assertNotIn('hoja=pastel', comedor['comedor'])


if __name__ == '__main__':
    unittest.main()
