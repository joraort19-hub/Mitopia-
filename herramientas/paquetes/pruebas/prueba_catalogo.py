"""La lista de páginas del buscador: poner una, cambiarla y quitarla."""
import unittest

from comun import catalogo

ANTES = catalogo.escribe({'pags': [['a.html', 'A'], ['b.html', 'B'], ['c.html', 'C']], 'idx': {'pag': [[0, 'a'], [1, 'b'], [2, 'c']], 'acc': [['b.html', 'no es una página']]}})


def buscador(guion: str) -> dict[str, str]:
    """Con qué palabras se encuentra cada página."""
    leido = catalogo.lee(guion)
    return {leido['pags'][numero][0]: palabras for numero, palabras in leido['idx']['pag']}


class ListaDePaginas(unittest.TestCase):
    def test_poner_una_pagina_no_mueve_a_las_demas(self):
        self.assertEqual(buscador(catalogo.con_pagina(ANTES, 'd.html', 'D', 'd nueva')), {'a.html': 'a', 'b.html': 'b', 'c.html': 'c', 'd.html': 'd nueva'})

    def test_poner_otra_vez_la_misma_pagina_no_cambia_nada(self):
        """Así el paso de una versión anterior se puede repetir sobre un sitio que ya tiene páginas más nuevas."""
        self.assertEqual(catalogo.con_pagina(ANTES, 'a.html', 'A', 'a'), ANTES)

    def test_al_quitar_una_pagina_las_demas_se_siguen_encontrando(self):
        despues = catalogo.sin_pagina(ANTES, 'b.html')
        self.assertEqual(buscador(despues), {'a.html': 'a', 'c.html': 'c'})
        self.assertEqual(catalogo.lee(despues)['pags'], [['a.html', 'A'], ['c.html', 'C']])
        self.assertEqual(catalogo.lee(despues)['idx']['acc'], [['b.html', 'no es una página']])

    def test_quitar_una_pagina_que_ya_no_esta_no_cambia_nada(self):
        self.assertEqual(catalogo.sin_pagina(ANTES, 'z.html'), ANTES)


class ClaveDeLaCopia(unittest.TestCase):
    def test_sube_con_la_version_y_nunca_baja(self):
        datos = 'window.MDAT={"ver":"27.1"};'
        nueva = catalogo.con_la_clave_de_la_copia(datos, '27.2')
        self.assertEqual(nueva, 'window.MDAT={"ver":"27.2"};')
        self.assertEqual(catalogo.con_la_clave_de_la_copia(nueva, '27.2'), nueva)
        self.assertIn('"28.0"', catalogo.con_la_clave_de_la_copia(nueva, '28.0'))

    def test_una_version_montada_sobre_otra_mas_alta_tambien_cambia_la_clave(self):
        publicado = 'window.MDAT={"ver":"27.5"};'
        montada = catalogo.con_la_clave_de_la_copia(publicado, '27.2')
        self.assertEqual(montada, 'window.MDAT={"ver":"27.5.27.2"};')
        self.assertEqual(catalogo.con_la_clave_de_la_copia(montada, '27.2'), montada)
        self.assertEqual(catalogo.con_la_clave_de_la_copia(montada, '27.1'), montada, 'repetir un paso más viejo no la mueve')
        self.assertEqual(catalogo.con_la_clave_de_la_copia(montada, '27.5'), montada)
        self.assertIn('"27.5.27.4"', catalogo.con_la_clave_de_la_copia(montada, '27.4'))
        subida = catalogo.con_la_clave_de_la_copia(montada, '27.10')
        self.assertIn('"27.10.27.2"', subida)
        self.assertEqual(catalogo.con_la_clave_de_la_copia(subida, '27.2'), subida, 'los pasos de antes no la mueven')


if __name__ == '__main__':
    unittest.main()
