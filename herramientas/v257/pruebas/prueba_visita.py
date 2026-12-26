import unittest

from comun import parches

import cambios
from cambios import visita

# Lo que portal.js trae en los cuatro lugares que toca el paso, con lo justo alrededor.
PORTAL = (
    'Ca={portada:1,tiendas:1,records:1};function ee(){}'
    'M.juegos=function(){var a=c?c.clasico.premios[D()]||{}:{};},'
    'M.juego=function(){var a=p("#applet"),e=A;if(a){var t=3,n=0}};'
    'e+=\'<div class="verde"><a class="btn verde-b chico" href="entrar.html">Crea tu cuenta gratis</a></div>\';'
    'window.MITOPIA_CLASICA={retrato:be,ico:K};'
)


class JugarDeVisita(unittest.TestCase):
    def setUp(self):
        self.portal = visita.cambia_el_portal(PORTAL)

    def test_el_salon_y_los_juegos_se_ven_sin_cuenta(self):
        self.assertIn('records:1,juegos:1,juego:1};', self.portal)

    def test_sin_cuenta_las_dos_paginas_las_atiende_la_visita(self):
        self.assertIn('if(a){if(!x){$visita().juego(a,e);return}var t=3,', self.portal)
        self.assertIn('M.juegos=function(){x||$visita().salon();', self.portal)

    def test_la_visita_queda_definida_antes_de_la_interfaz_publica(self):
        self.assertLess(self.portal.index('function $visita()'), self.portal.index('window.MITOPIA_CLASICA='))

    def test_la_portada_ofrece_probar_un_juego(self):
        self.assertIn('href="juegos.html">Prueba un juego</a></div>', self.portal)

    def test_correr_dos_veces_deja_lo_mismo(self):
        self.assertEqual(visita.cambia_el_portal(self.portal), self.portal)

    def test_si_el_portal_cambio_de_forma_el_error_dice_que_cambio_no_entro(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'página de un juego, de visita'):
            visita.cambia_el_portal(PORTAL.replace('e=A;if(a){', 'e=A;if(a&&1){'))


class DatosYRecursos(unittest.TestCase):
    def test_la_version_que_se_cierra_esta_en_los_datos(self):
        self.assertEqual(cambios.dato('version')['version'], '25.7')

    def test_los_juegos_recien_compilados_entran_a_la_copia_sin_conexion(self):
        self.assertIn('juegos3d/*', cambios.dato('version')['al_manifiesto'])

    def test_la_noticia_trae_los_huecos_que_llena_el_cierre(self):
        noticia = cambios.recurso('noticia.html')
        for hueco in ('{id}', '{fecha}', '{hora}'):
            self.assertIn(hueco, noticia)

    def test_el_codigo_de_la_visita_es_una_sola_funcion(self):
        """Va al nivel principal de portal.js: fuera de ``$visita`` no puede quedar nada suelto."""
        codigo = cambios.recurso('visita.portal.js')
        renglones = codigo[codigo.index('*/') + 2:].strip().splitlines()
        self.assertEqual(renglones[0], 'function $visita() {')
        self.assertEqual(renglones[-1], '}')
        self.assertEqual([renglon for renglon in renglones[1:-1] if renglon.strip() and not renglon.startswith('  ')], [])


if __name__ == '__main__':
    unittest.main()
