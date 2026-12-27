"""El paso «quita» sobre textos de muestra, y lo que el sitio ya cambiado no puede volver a tener."""
import os
import re
import unittest

from comun import catalogo, parches
from comun.sitio import Sitio

from cambios import CARPETA, quita

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
LO_MAS_CARO_QUE_DABA = 4000                            # el pastel daba al azar cualquier comida de hasta este precio
PRECIO = 5                                             # lugar del precio en los datos de una comida
OTROS_GIGANTES = ('omelette.html', 'gelatina.html', 'sopa.html', 'pan.html')
# Páginas que cuentan lo que hubo: ahí el nombre se queda.
HISTORIA = re.compile(r'^(heraldo-|noticias|novedades|index)')


def lo_de_antes(cambios: tuple[parches.Cambio, ...]) -> str:
    """El texto que cada cambio exacto espera encontrar, uno por renglón."""
    return '\n'.join(viejo for _, viejo, _ in cambios)


class Quita(unittest.TestCase):
    PORTAL = '\n'.join(['a;', *('%s…%s' % tramo for tramo in quita.TRAMOS_DEL_PORTAL), quita.EN_LA_CUENTA_DE_PENDIENTES,
                        lo_de_antes(quita.CAMBIOS_EN_EL_PORTAL), 'z;'])
    PANADERIA = ('<h1>Pastel gigante</h1><p>Una rebanada gratis al día</p><nav><a aria-current="page">Pastel gigante</a></nav>'
                 '<span class="frase">%s</span>%s<div id="surtido-dyn"></div>' % (quita.FRASE_DE_LA_REBANADA, quita.RECUADRO_DE_LA_REBANADA))
    COMEDOR = '<a href="pan.html">Pan</a>%s…%s<a href="sopa.html">Sopa</a>' % quita.TARJETA_DEL_COMEDOR

    def test_cada_cambio_se_puede_correr_dos_veces(self):
        for archivo, cambia, texto in (('portal.js', quita.cambia_portal, self.PORTAL),
                                       ('pastel.html', quita.cambia_la_panaderia, self.PANADERIA),
                                       ('comedor.html', quita.cambia_el_comedor, self.COMEDOR),
                                       ('marco.js', quita.cambia_el_menu, quita.EN_DIARIAS + quita.SUPERMERCADO)):
            with self.subTest(archivo):
                una_vez = cambia(texto)
                self.assertNotEqual(una_vez, texto)
                self.assertEqual(cambia(una_vez), una_vez)
                self.assertNotIn('Pastel gigante', una_vez)

    def test_en_la_panaderia_la_tira_usa_el_nombre_corto_y_el_titulo_el_completo(self):
        self.assertEqual(quita.cambia_la_panaderia(self.PANADERIA),
                         '<h1>Panadería de Pompón Dulce</h1><p>Todo recién salido del horno</p><nav><a aria-current="page">Panadería</a></nav>'
                         '<span class="frase">Pasteles, galletas y pan: todo calientito.</span><div id="surtido-dyn"></div>')

    def test_del_comedor_solo_sale_su_tarjeta(self):
        self.assertEqual(quita.cambia_el_comedor(self.COMEDOR), '<a href="pan.html">Pan</a><a href="sopa.html">Sopa</a>')

    def test_en_el_menu_la_panaderia_queda_junto_al_supermercado(self):
        self.assertEqual(quita.cambia_el_menu(quita.EN_DIARIAS + quita.SUPERMERCADO), quita.SUPERMERCADO + quita.EN_TIENDAS)

    def test_si_falta_el_texto_de_partida_dice_que_cambio_fue(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, re.escape(quita.CAMBIOS_EN_EL_PORTAL[0][0])):
            quita.cambia_portal('otra cosa')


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
        self.assertEqual([titulo for archivo, titulo, *_ in paginas if archivo == 'pastel.html'], [quita.PANADERIA])

    def test_nada_pide_ya_la_rebanada(self):
        for archivo in ['portal.js', *SITIO.archivos('*.html')]:
            with self.subTest(archivo):
                self.assertNotRegex(SITIO.lee(archivo), r'accion=pastel\b|pastel-dyn|clasico\.pastel\b|M\.pastel=')

    def test_los_otros_platillos_gigantes_siguen_en_el_comedor(self):
        comedor = SITIO.lee('comedor.html')
        for pagina in OTROS_GIGANTES:
            with self.subTest(pagina):
                self.assertIn('href="%s"' % pagina, comedor)
        self.assertNotIn('class="tarjeta" href="pastel.html"', comedor)


if __name__ == '__main__':
    unittest.main()
