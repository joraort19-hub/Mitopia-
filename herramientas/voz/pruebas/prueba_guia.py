"""El revisor de la voz: cada regla con lo que debe marcar y lo que no, sus excepciones y el sitio de hoy completo."""
import contextlib
import io
import os
import unittest
from types import SimpleNamespace
from unittest import mock

from comun.sitio import Sitio

import cambios
from cambios import dato, revisa
from cambios.revisa import APARTE
from cambios.textos import DEL_SITIO
from reglas import guia
from reglas.textos import CLAVE, de_guion, de_html, del_archivo

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(cambios.CARPETA))

# regla: (lo que marca, lo que deja pasar)
CASOS = {
    'Quien vive contigo es un Mitpet': (('Tu criatura duerme', 'Dos criaturas'), ('Tu Mitpet duerme', 'Mundo virtual de criaturas míticas kawaii')),
    '«Mitpet» es masculino': (('La Mitpet', 'nuestras Mitpets'), ('El Mitpet', 'La casa de tu Mitpet')),
    'El mismo saludo para todas las personas': (('¡Bienvenida a mi tienda!', 'Bienvenido, amigo'), ('Te damos la bienvenida', 'El regalo de bienvenida', 'Bienvenida')),
    'De tú, nunca de usted': (('Pase usted', 'Siéntese'), ('Siéntate', 'Pásale')),
    'Los Mitopuntos se escriben MP': (('Cuesta 1,500 M', 'Ganas 20M'), ('Cuesta 1,500 MP', '20 Mitpets', '3 Meses')),
    'Los miles llevan coma': (('Llegaste a 15000 puntos',), ('Llegaste a 15,000 puntos', 'En 2026', '#123456')),
    'Las fechas se dicen con palabras': (('El 2026-12-27', '27/12/2026'), ('El 27 de diciembre', '3/5')),
    'Las horas se dicen como se platican': (('a las 07:12', 'a las 19:30', '7:12 pm', 'a las 9 HM'), ('a las 7:12 a. m.', '10:30 p. m.', '9 hermanos')),
    'Los lugares, con su artículo': (('Leyenda de Centro de Mitopía', 'en Caldera de Engranes'), ('Leyenda del Centro de Mitopía', 'en la Caldera de Engranes', 'en Villa Dulce')),
    'Cada cosa, con su nombre de hoy': (('Los íconos', 'un minijuego', 'Isla del Gran Árbol'), ('Los iconos', 'un juego', 'el Gran Árbol')),
    'Las rarezas, con un solo nombre': (('Común', 'de Común a Legendario'), ('Poco común', 'Normal', 'Es de uso común')),
    'Sin rayas a media frase': (('Tu Mitpet — el tuyo — come',), ('Tu Mitpet, el tuyo, come', '—')),
    'Los signos, completos y de los nuestros': (('Espera...', 'Dijo “hola”', 'Listo para salir?', 'Vamos ya!'), ('Espera…', 'Dijo «hola»', '¿Todo listo? ¡Vamos!')),
    'Los ordinales llevan punto': (('El 1er lugar', 'la 2da vez', '3º'), ('El 1.er lugar', 'la 2.ª vez', '3 da la vuelta')),
}


class CadaRegla(unittest.TestCase):
    def setUp(self):
        self.guia = guia.lee(dato('guia'))

    def marca(self, regla: guia.Regla, texto: str) -> list[guia.Falla]:
        return list(guia.fallas('ayuda.html', texto, de_html(texto), [regla]))

    def test_todas_tienen_su_caso(self):
        self.assertEqual([regla.regla for regla in self.guia], list(CASOS))

    def test_marca_lo_que_no_va_y_deja_pasar_lo_que_si(self):
        for regla in self.guia:
            no_van, van = CASOS[regla.regla]
            for texto in no_van:
                self.assertTrue(self.marca(regla, texto), '%s debía marcar «%s»' % (regla.regla, texto))
            for texto in van:
                self.assertEqual(self.marca(regla, texto), [], regla.regla)

    def test_dice_que_es_donde_esta_y_que_va_en_su_lugar(self):
        (falla,) = self.marca(self.guia[0], '<p>Hoy tu criatura estrena casa.</p>')
        self.assertEqual(str(falla), 'Quien vive contigo es un Mitpet · ayuda.html: «Hoy tu criatura estrena casa.». Va: el Mitpet, los Mitpets')


class LasExcepciones(unittest.TestCase):
    def test_cada_una_dice_su_porque(self):
        for regla in dato('guia'):
            for excepcion in regla.get('permitido', ()):
                self.assertTrue(excepcion['porque'])
                self.assertTrue('en' in excepcion or 'texto' in excepcion)

    def test_ninguna_sobra(self):
        """Si lo que permitía ya no está en el sitio, la excepción se quita de la guía: así no tapa una falla nueva."""
        sitio = Sitio(RAIZ_DEL_SITIO)
        textos = {archivo: del_archivo(archivo, sitio.lee(archivo)) for patron in DEL_SITIO for archivo in sitio.archivos(patron) if archivo not in APARTE}
        for regla in guia.lee(dato('guia')):
            for numero, excepcion in enumerate(regla.excepciones):
                sirve = any(excepcion.cubre(archivo, texto.texto, *hallado.span()) for archivo, del_suyo in textos.items() if excepcion.en.search(archivo)
                            for texto in del_suyo if texto.clase != CLAVE for hallado in regla.patron.finditer(texto.texto))
                self.assertTrue(sirve, 'la excepción %d de «%s» ya no hace falta' % (numero + 1, regla.regla))

    def test_vale_solo_en_su_archivo(self):
        (raya,) = [regla for regla in guia.lee(dato('guia')) if regla.regla.startswith('Sin rayas')]
        guion = 'di("— ¿Quién anda ahí? — preguntó Nube");'
        self.assertEqual(list(guia.fallas('secretos/historias/dulce.js', guion, de_guion(guion), [raya])), [])
        self.assertEqual(len(list(guia.fallas('portal.js', guion, de_guion(guion), [raya]))), 2)


class ElPaso(unittest.TestCase):
    def corre(self, noticia: str | None) -> tuple[int, str]:
        opciones, dicho = SimpleNamespace(sitio=RAIZ_DEL_SITIO, con_noticia=noticia is not None), io.StringIO()
        with contextlib.redirect_stdout(dicho), mock.patch('sys.stdin', io.StringIO(noticia or '')):
            try:
                revisa.ejecuta(opciones)
            except SystemExit as salida:
                return salida.code, dicho.getvalue()
        return 0, dicho.getvalue()

    def test_el_sitio_de_hoy_sigue_la_guia(self):
        self.assertEqual(self.corre(None), (0, 'voz: todos los textos siguen la guía.\n'))

    def test_la_noticia_que_va_a_entrar_tambien_se_revisa(self):
        codigo, dicho = self.corre('<article><p>Tu criatura estrena casa</p></article>')
        self.assertEqual(codigo, 1)
        self.assertIn('la noticia nueva: «Tu criatura estrena casa»', dicho)

    def test_la_fecha_de_una_noticia_se_lee_como_la_deja_el_cierre(self):
        self.assertEqual(self.corre('<small>el <time data-fecha="2026-12-28">2026-12-28</time> a las 14:55 HM</small>')[0], 0)


if __name__ == '__main__':
    unittest.main()
