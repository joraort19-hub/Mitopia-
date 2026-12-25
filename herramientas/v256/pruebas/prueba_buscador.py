import unittest

from comun import parches

from cambios import buscador


def catalogo() -> dict:
    return {'acc': {'mago': ['Sombrero de mago']},
            'pags': [['index.html', 'Mitopía'], ['bosque.html', 'Bosque'], ['isla.html', 'Isla'], ['vestidor.html?i=0', 'Vestidor'], ['mapa.html#norte', 'Mapa']],
            'idx': {'pag': [[0, 'mitopia'], [1, 'bosque'], [2, 'isla'], [3, 'vestidor'], [4, 'mapa']], 'obj': [[0, 'mago']]}}


def existe(archivo: str) -> bool:
    return archivo in ('index.html', 'isla.html', 'mapa.html')


class PaginasQueFaltan(unittest.TestCase):
    def test_salen_las_paginas_que_no_existen_y_dice_cuales_eran(self):
        datos = catalogo()
        self.assertEqual(buscador.quita_las_paginas_que_faltan(datos, existe), ['bosque.html', 'vestidor.html?i=0'])
        self.assertEqual(datos['pags'], [['index.html', 'Mitopía'], ['isla.html', 'Isla'], ['mapa.html#norte', 'Mapa']])

    def test_cada_texto_de_busqueda_sigue_apuntando_a_su_pagina(self):
        datos = catalogo()
        buscador.quita_las_paginas_que_faltan(datos, existe)
        self.assertEqual(datos['idx']['pag'], [[0, 'mitopia'], [1, 'isla'], [2, 'mapa']])

    def test_lo_demas_del_catalogo_no_se_toca(self):
        datos = catalogo()
        buscador.quita_las_paginas_que_faltan(datos, existe)
        self.assertEqual((datos['acc'], datos['idx']['obj']), (catalogo()['acc'], catalogo()['idx']['obj']))

    def test_con_todo_al_dia_no_cambia_nada(self):
        datos = catalogo()
        buscador.quita_las_paginas_que_faltan(datos, existe)
        al_dia = repr(datos)
        self.assertEqual(buscador.quita_las_paginas_que_faltan(datos, existe), [])
        self.assertEqual(repr(datos), al_dia)


class ArchivoDelCatalogo(unittest.TestCase):
    def test_lo_que_se_escribe_se_lee_igual(self):
        self.assertEqual(buscador.lee_el_catalogo(buscador.escribe_el_catalogo(catalogo())), catalogo())

    def test_el_mismo_catalogo_da_siempre_el_mismo_archivo(self):
        self.assertEqual(buscador.escribe_el_catalogo(catalogo()), buscador.escribe_el_catalogo(catalogo()))

    def test_un_archivo_con_otra_forma_es_un_error(self):
        with self.assertRaises(parches.ParcheNoAplica):
            buscador.lee_el_catalogo('var catalogo = {};')


class ClaveDeLaCopia(unittest.TestCase):
    DATOS = 'window.MDAT={"ver":"25.1","ran":{"cabeza":"Cabeza"}};'

    def test_la_clave_pasa_a_la_version_nueva(self):
        self.assertEqual(buscador.pon_la_clave_de_la_copia(self.DATOS, '25.6'), 'window.MDAT={"ver":"25.6","ran":{"cabeza":"Cabeza"}};')

    def test_correr_dos_veces_deja_lo_mismo(self):
        una_vez = buscador.pon_la_clave_de_la_copia(self.DATOS, '25.6')
        self.assertEqual(buscador.pon_la_clave_de_la_copia(una_vez, '25.6'), una_vez)

    def test_sin_clave_o_con_dos_es_un_error(self):
        for datos in ('window.MDAT={};', self.DATOS + self.DATOS):
            with self.assertRaises(parches.ParcheNoAplica):
                buscador.pon_la_clave_de_la_copia(datos, '25.6')


if __name__ == '__main__':
    unittest.main()
