"""La tabla de correcciones: qué alcanza cada cambio, qué respeta y que correrla otra vez no cambie nada."""
import unittest
from collections import Counter

from cambios import dato
from cambios.textos import corregido
from reglas import correcciones
from reglas.correcciones import ESPACIO_DURO, corrige_texto, de_que_version, lee


def tabla(*cambios, **del_tema):
    return lee([{'regla': 'de prueba', 'porque': 'para probar', 'cambios': list(cambios), **del_tema}])


class UnCambio(unittest.TestCase):
    def test_la_frase_suelta_y_no_un_pedazo_de_otra_palabra(self):
        cambio = tabla(['tu criatura', 'tu Mitpet'])
        self.assertEqual(corrige_texto('Mira a tu criatura.', cambio), 'Mira a tu Mitpet.')
        self.assertEqual(corrige_texto('Mira a tu criaturas.', cambio), 'Mira a tu criaturas.')

    def test_entero_solo_si_es_todo_el_texto(self):
        cambio = tabla(['Mercado', 'Supermercado', {'entero': True}])
        self.assertEqual(corrige_texto(' Mercado ', cambio), ' Supermercado ')
        self.assertEqual(corrige_texto('Mercado techado', cambio), 'Mercado techado')

    def test_en_un_archivo_y_no_en_los_demas(self):
        cambio = tabla(['Mercado', 'Supermercado', {'en': r'portal\.js'}])
        self.assertEqual(corregido('portal.js', 'di("Mercado nuevo")', cambio), 'di("Supermercado nuevo")')
        self.assertEqual(corregido('mapas.js', 'di("Mercado nuevo")', cambio), 'di("Mercado nuevo")')

    def test_las_llaves_de_una_tabla_solo_si_se_pide(self):
        guion = 'var t = {"Saltar criatura": 1};'
        self.assertEqual(corregido('portal.js', guion, tabla(['Saltar criatura', 'Saltar'])), guion)
        self.assertEqual(corregido('portal.js', guion, tabla(['Saltar criatura', 'Saltar', {'llaves': True}])), 'var t = {"Saltar": 1};')

    def test_el_codigo_no_se_toca(self):
        pagina = '<a class="criatura" href="criatura.html">Tu criatura</a><script>if(p==="criatura")abre("criatura.html")</script>'
        self.assertEqual(corregido('index.html', pagina, tabla(['criatura', 'Mitpet'])), pagina.replace('Tu criatura', 'Tu Mitpet'))

    def test_la_hora_no_se_parte_entre_dos_renglones(self):
        self.assertEqual(corrige_texto('a las 07:12 HM', tabla(['a las 07:12 HM', 'a las 7:12 a. m.'])),
                         'a las 7:12%sa.%sm.' % (ESPACIO_DURO, ESPACIO_DURO))


class LasNoticiasViejas(unittest.TestCase):
    PAGINA = ('<article class="noticia tema-isla" id="n24-4"><p>Tu criatura crece</p></article>'
              '<article class="archivada tema-isla" id="n24-5"><p>Tu criatura crece</p></article><p>Tu criatura crece</p>'
              '<ol><li><b class="version">24.4</b><p>Tu criatura crece</p></li><li><b class="version">24.5</b><p>Tu criatura crece</p></li></ol></details>')

    def test_se_quedan_como_se_contaron_hasta_la_version_que_diga_el_tema(self):
        cambio = tabla(['Tu criatura', 'Tu Mitpet'], noticias_desde='24.5')
        como_queda = corregido('noticias.html', self.PAGINA, cambio)
        self.assertEqual([parte[:13] for parte in como_queda.split('<p>')[1:]], ['Tu criatura c', 'Tu Mitpet cre', 'Tu Mitpet cre', 'Tu criatura c', 'Tu Mitpet cre'])

    def test_lo_que_no_es_noticia_es_de_hoy(self):
        version_en = de_que_version(self.PAGINA, correcciones.HOY)
        self.assertEqual(version_en(self.PAGINA.index('crece')), (24, 4))
        self.assertEqual(version_en(self.PAGINA.index('</article><p>') + 14), correcciones.HOY)


class LaTabla(unittest.TestCase):
    def setUp(self):
        self.temas = dato('correcciones')

    def test_cada_tema_dice_su_regla_y_su_porque(self):
        for tema in self.temas:
            self.assertTrue(tema['regla'] and tema['porque'] and tema['cambios'])

    def test_nada_se_corrige_dos_veces(self):
        repetidas = [cambio for cambio, veces in Counter((c[0], str(c[2:])) for tema in self.temas for c in tema['cambios']).items() if veces > 1]
        self.assertEqual(repetidas, [])

    def test_lo_corregido_ya_no_cambia(self):
        toda = lee(self.temas)
        for correccion in toda:
            aqui = [otra for otra in toda if (otra.en is None) or (correccion.en and otra.en.pattern == correccion.en.pattern)]
            with self.subTest(correccion.dice):
                self.assertEqual(corrige_texto(correccion.queda, aqui), correccion.queda)


if __name__ == '__main__':
    unittest.main()
