import unittest

import cambios


class DatosYRecursos(unittest.TestCase):
    def test_la_version_que_se_cierra_esta_en_los_datos(self):
        self.assertEqual(cambios.dato('version')['version'], '25.7')

    def test_los_juegos_recien_compilados_entran_a_la_copia_sin_conexion(self):
        self.assertIn('juegos3d/*', cambios.dato('version')['al_manifiesto'])

    def test_la_noticia_trae_los_huecos_que_llena_el_cierre(self):
        noticia = cambios.recurso('noticia.html')
        for hueco in ('{id}', '{fecha}', '{hora}'):
            self.assertIn(hueco, noticia)


if __name__ == '__main__':
    unittest.main()
