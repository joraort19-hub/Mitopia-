import os
import re
import tempfile
import unittest

from comun import datos, hojas, parches
from comun.sitio import Sitio
from pasos import heraldo


def noticia(id_, fecha, hora='10:00', titulo='Titular', cuerpo='<div class="verde"><b>¡Novedad!</b> La entrada.</div><p>Más.</p>'):
    return ('<article class="noticia tema-isla" id="%s"><div class="noticia-cab"><span class="mo"></span><div><h3>%s</h3><small>Publicado '
            'por <b>Don Sabio</b> el <time data-fecha="%s">%s</time> a las %s HM</small></div><button class="meg" data-post="%s">♥</button>'
            '</div><div class="noticia-cuerpo">%s</div></article>' % (id_, titulo, fecha, fecha, hora, id_, cuerpo))


def pagina(noticias):
    aviso = '<div id="aviso" class="aviso" role="status" hidden></div>\n'
    las_dos = (hojas.plantilla_de('noticias', aviso + '<h1>El Heraldo</h1>%s<div class="caja" id=fiestas></div>' % ''.join(noticias))
               + hojas.plantilla_de('novedades', aviso + '<h1>Qué hay de nuevo</h1>\n<section class="de-hoy"></section>'))
    return ('<title>El Heraldo · Mitopía</title><meta name="hoja" content="noticias" data-titulo="El Heraldo">\n'
            '<meta name="hoja" content="novedades" data-titulo="Qué hay de nuevo">\n<meta name="description" content="x">'
            '<meta property="og:title" content="x"><meta property="og:description" content="x"><body data-pagina="noticias" data-id="">'
            '<main id="contenido" tabindex="-1">\n%s</main>\n%s\n<script src="heraldo.js"></script>\n</body>' % (las_dos, hojas.PONE_LA_HOJA))


ENERO = [noticia('n28-0', '2027-01-02', titulo='Año nuevo')]
DICIEMBRE = [noticia('n27-%d' % menor, '2026-12-2%d' % menor) for menor in range(9, -1, -1)]


class ConUnSitio(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        self.sitio.escribe('noticias.html', pagina(ENERO + DICIEMBRE))
        heraldo.al_dia(self.sitio)

    def ids(self, archivo):
        return [una.id for una in heraldo.las_noticias(self.sitio.lee(archivo))]


class PorMeses(ConUnSitio):
    def test_noticias_se_queda_con_las_mas_nuevas_y_no_se_pierde_ninguna(self):
        self.assertEqual(self.ids('noticias.html'), ['n28-0', 'n27-9', 'n27-8', 'n27-7', 'n27-6', 'n27-5'])
        self.assertEqual(self.ids('heraldo-2027-01.html'), ['n28-0'])
        self.assertEqual(self.ids('heraldo-2026-12.html'), ['n27-%d' % menor for menor in range(9, -1, -1)])

    def test_correr_dos_veces_da_lo_mismo(self):
        antes = {archivo: self.sitio.lee(archivo) for archivo in self.sitio.archivos('*.html')}
        self.assertEqual(heraldo.al_dia(self.sitio), 11)
        self.assertEqual({archivo: self.sitio.lee(archivo) for archivo in self.sitio.archivos('*.html')}, antes)

    def test_la_noticia_que_pone_un_cierre_entra_a_su_mes_y_a_las_novedades(self):
        nueva = noticia('n28-1', '2027-01-03', titulo='La de hoy')
        self.sitio.cambia('noticias.html', lambda html: html.replace('<article', nueva + '<article', 1))
        heraldo.al_dia(self.sitio)
        self.assertEqual(self.ids('heraldo-2027-01.html'), ['n28-1', 'n28-0'])
        self.assertEqual(len(self.ids('noticias.html')), heraldo.EN_NOTICIAS)
        self.assertIn('<a href="heraldo-2027-01.html#n28-1">La de hoy</a><p>La entrada.</p>', hojas.hojas_de(self.sitio.lee('noticias.html'))['novedades'])

    def test_una_noticia_corregida_en_noticias_se_corrige_en_su_mes(self):
        self.sitio.cambia('noticias.html', lambda html: html.replace('Año nuevo', 'Feliz año'))
        heraldo.al_dia(self.sitio)
        self.assertIn('Feliz año', self.sitio.lee('heraldo-2027-01.html'))
        self.assertNotIn('Año nuevo', self.sitio.lee('heraldo-2027-01.html'))

    def test_un_enlace_viejo_sabe_a_que_mes_ir(self):
        enlaces = dict(re.findall(r'<a href="([^"]+)" data-notas="([^"]+)"', self.sitio.lee('noticias.html')))
        self.assertIn('n27-0', enlaces['heraldo-2026-12.html'].split())

    def test_las_paginas_de_mes_no_traen_pestanas_ni_la_encuesta_ni_el_buzon(self):
        self.assertIn('heraldo.js', self.sitio.lee('noticias.html'))
        for no_va in ('heraldo.js', 'hojas.js', '<template', 'name="hoja"'):
            self.assertNotIn(no_va, self.sitio.lee('heraldo-2026-12.html'))
        self.assertIn('data-pagina="heraldo" data-id="2026-12"', self.sitio.lee('heraldo-2026-12.html'))

    def test_la_fecha_y_la_hora_se_leen_como_en_todo_el_sitio(self):
        self.sitio.escribe('index.html', noticia('n28-0', '2027-01-02', hora='14:05'))
        heraldo.al_dia(self.sitio)
        self.assertIn('<time data-fecha="2027-01-02" datetime="2027-01-02T14:05">2 de enero, 2:05\u00a0p.\u00a0m.</time></small>',
                      self.sitio.lee('index.html'))
        self.assertIn('datetime="2027-01-02T10:00">2 de enero, 10:00\u00a0a.\u00a0m.</time></small>', self.sitio.lee('noticias.html'))
        self.assertIn('<time datetime="2027-01-02T10:00">10:00\u00a0a.\u00a0m.</time>', self.sitio.lee('heraldo-2027-01.html'))

    def test_una_noticia_con_otra_forma_detiene_el_paso_en_lugar_de_perderse(self):
        self.sitio.cambia('noticias.html', lambda html: html.replace('</time></small>', '</time>, más o menos</small>', 1))
        with self.assertRaises(parches.ParcheNoAplica):
            heraldo.al_dia(self.sitio)


class PorVersion(unittest.TestCase):
    def entregas(self):
        return heraldo.las_entregas(heraldo.las_noticias(''.join([
            noticia('n26-5', '2026-12-27', cuerpo='<p>Cierra los ojos.</p>'), noticia('n26-4', '2026-12-27'),
            noticia('n22-1', '2026-12-12'), noticia('n19-1', '2026-12-05')])))

    def test_van_de_la_mas_nueva_a_la_primera_y_sin_repetir(self):
        numeros = [entrega.version for entrega in self.entregas()]
        self.assertEqual(numeros, sorted(set(numeros), reverse=True))
        self.assertEqual((numeros[0], numeros[-1]), ((26, 5), (7, 0)))

    def test_el_resumen_sale_de_la_noticia_y_se_puede_escribir_uno_mejor(self):
        entregas = {entrega.numero: entrega for entrega in self.entregas()}
        self.assertEqual(entregas['26.4'].resumen, 'La entrada.')
        self.assertEqual(entregas['26.5'].resumen, datos.lee('novedades')['resumenes']['26.5'])

    def test_las_de_antes_de_la_22_1_llevan_su_lista_y_no_un_enlace(self):
        entregas = {entrega.numero: entrega for entrega in self.entregas()}
        self.assertTrue(entregas['19.1'].cambios)
        self.assertFalse(entregas['19.1'].enlace)

    def test_solo_el_grupo_mas_nuevo_viene_abierto_y_los_primeros_van_juntos(self):
        etapas = heraldo._las_etapas(self.entregas())
        self.assertEqual(etapas.count('<details open>'), 1)
        self.assertTrue(etapas.startswith('<details open><summary><b>Versión 26</b>'))
        self.assertIn('<b>Versiones 7 a 17</b><span>Los primeros pasos</span>', etapas)


class LosTextos(unittest.TestCase):
    def test_cada_etapa_tiene_nombre_y_cada_resumen_cabe_en_dos_renglones(self):
        escritas = datos.lee('novedades')
        self.assertLessEqual(set(range(7, 28)), set(map(int, escritas['epocas'])))
        for numero, resumen in escritas['resumenes'].items():
            self.assertLessEqual(len(resumen), 130, numero)
            self.assertTrue(resumen.endswith('.'), numero)

    def test_los_enlaces_de_las_versiones_anteriores_existen(self):
        raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
        for numero, cambios in datos.lee('versiones-anteriores').items():
            for destino in re.findall(r'href="([\w-]+\.html)', ' '.join(cambios)):
                self.assertTrue(os.path.exists(os.path.join(raiz, destino)), '%s: %s' % (numero, destino))


if __name__ == '__main__':
    unittest.main()
