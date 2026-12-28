"""El paso `paisaje` sobre un portal y una hoja de muestra, y sobre los del sitio."""
import unittest


from cambios import paisaje


HOJA = '.migas{display:flex}\n' + ''.join(paisaje.ESTILOS_DE_ANTES) + '/* paisaje263 */\n.musica263{color:red}\n/* fin paisaje263 */\n.pie{color:blue}\n'


class LaHoja(unittest.TestCase):
    def test_entran_los_botones_y_los_discos_y_salen_los_de_antes(self):
        hoja = paisaje.cambia_la_hoja(HOJA)
        self.assertEqual(hoja.count('/* paisaje */'), 1)
        for clase in ('.sonidos{', '.disco{'):
            self.assertIn(clase, hoja)
        for clase in ('.musica263', '.amb238', '.bajo-mapa256'):
            self.assertNotIn(clase, hoja)
        self.assertTrue(hoja.startswith('.migas{display:flex}\n'))
        self.assertIn('.pie{color:blue}\n', hoja)

    def test_se_puede_volver_a_correr(self):
        hoja = paisaje.cambia_la_hoja(HOJA)
        self.assertEqual(paisaje.cambia_la_hoja(hoja), hoja)


if __name__ == '__main__':
    unittest.main()
