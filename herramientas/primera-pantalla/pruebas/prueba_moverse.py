"""La tira corta «Ir a» y los lugares de cada tierra en el Mapa del sitio (mejora 2), sobre páginas de mentira."""
import os
import tempfile
import unittest

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, dato, moverse
from cambios.moverse import Enlace, Lugar

PAGINA = ('<main><nav class="ir-a" aria-label="Ir a"><span>IR A:</span><a href="criaturas.html">Mis criaturas</a>'
          '<a href="jardin.html" aria-current="page">Jardín</a><a class="cel" href="aventura-isla.html">★ Aventura</a></nav>'
          '<h1>Jardín</h1></main>')
SOLA = '<title>Jardín · Mitopía</title><body data-pagina="jardin">' + PAGINA.replace('<main>', '<main id="contenido" tabindex="-1">')
ESENCIALES = [Enlace('criaturas.html', 'Mis criaturas'), Enlace('mochila.html', 'Mochila')]

TIERRA = ('<h1>Aldea Aurora</h1><p class="aventura-de-la-tierra"><a class="btn" href="aventura-aurora.html">Aventura</a></p>'
          '<p class="puesto-de-la-tierra">\n<a href="puesto-aurora.html">Puesto</a></p>'
          '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span><a href="mapa.html">Mapa</a></nav>'
          '<map><area href="tienda.html?en=aurora-mercado" alt="Mercado de la Niebla · comida y dulces">'
          '<area href="tienda.html?en=aurora-mercado" alt="Mercado de la Niebla · comida y dulces">'
          '<area href="banco.html" alt="Banco"><area alt="sin destino"></map>'
          '<p class="lista-zonas"><a href="tienda.html">Mercado</a> · <a href="banco.html">Banco</a></p>')
ACCESOS = [{'clase_del_boton': 'aventura-de-la-tierra', 'texto': '★ Aventura'},
           {'clase_del_boton': 'puesto-de-la-tierra', 'texto': 'Puesto'}]


class LaTiraDeUnaPagina(unittest.TestCase):
    def test_se_leen_sus_destinos_con_la_pagina_actual_y_los_que_son_solo_de_celular(self):
        self.assertEqual(moverse.lee_la_tira(PAGINA), [
            Enlace('criaturas.html', 'Mis criaturas'), Enlace('jardin.html', 'Jardín', actual=True),
            Enlace('aventura-isla.html', '★ Aventura', solo_celular=True)])

    def test_una_pagina_sin_tira_no_tiene_destinos_y_queda_igual(self):
        self.assertEqual(moverse.lee_la_tira('<h1>Sin tira</h1>'), [])
        self.assertEqual(moverse.escribe_la_tira('<h1>Sin tira</h1>', ESENCIALES), '<h1>Sin tira</h1>')

    def test_lo_que_se_escribe_se_vuelve_a_leer_igual(self):
        enlaces = [Enlace('a.html', 'A', actual=True), Enlace('b.html', 'B', solo_celular=True)]
        self.assertEqual(moverse.lee_la_tira(moverse.escribe_la_tira(PAGINA, enlaces)), enlaces)

    def test_la_pagina_actual_se_marca_si_es_un_destino_esencial(self):
        de_antes = [Enlace('mochila.html', 'Mochila', actual=True), Enlace('otra.html', 'Otra')]
        self.assertEqual(moverse.tira_del_grupo(ESENCIALES, de_antes),
                         [Enlace('criaturas.html', 'Mis criaturas'), Enlace('mochila.html', 'Mochila', actual=True)])

    def test_la_pagina_actual_que_no_es_esencial_se_suma_al_final_con_su_nombre(self):
        self.assertEqual(moverse.tira_del_grupo(ESENCIALES, moverse.lee_la_tira(PAGINA)),
                         ESENCIALES + [Enlace('jardin.html', 'Jardín', actual=True)])

    def test_sin_pagina_actual_quedan_los_esenciales(self):
        self.assertEqual(moverse.tira_del_grupo(ESENCIALES, [Enlace('otra.html', 'Otra')]), ESENCIALES)

    def test_acortar_dos_veces_deja_lo_mismo(self):
        def acorta(pagina):
            return moverse.escribe_la_tira(pagina, moverse.tira_del_grupo(ESENCIALES, moverse.lee_la_tira(pagina)))
        una_vez = acorta(PAGINA)
        self.assertEqual(acorta(una_vez), una_vez)


class LasTierras(unittest.TestCase):
    def test_la_aventura_y_el_puesto_salen_de_sus_botones_y_solo_van_en_celular(self):
        self.assertEqual(moverse.accesos_de_la_tierra(TIERRA, ACCESOS), [
            Enlace('aventura-aurora.html', '★ Aventura', solo_celular=True), Enlace('puesto-aurora.html', 'Puesto', solo_celular=True)])

    def test_un_boton_grande_que_suma_otro_modulo_tambien_pasa_a_la_tira_con_su_nombre(self):
        """En el celular la hoja de estilo esconde todos los botones con esas clases: ninguno puede quedarse sin su lugar en la tira."""
        con_botellas = TIERRA.replace('<nav class="ir-a"', '<p class="puesto-de-la-tierra ts-entrada"><a class="btn azul" href="botellas.html">'
                                      '<span><i class="ic ic-gota" aria-hidden="true"></i> Botellas al mar</span><small>lanza un objeto</small></a></p>'
                                      '<!--/tesoros-botellas--><nav class="ir-a"')
        self.assertEqual(moverse.accesos_de_la_tierra(con_botellas, ACCESOS), [
            Enlace('aventura-aurora.html', '★ Aventura', solo_celular=True), Enlace('puesto-aurora.html', 'Puesto', solo_celular=True),
            Enlace('botellas.html', 'Botellas al mar', solo_celular=True)])

    def test_un_boton_grande_de_otra_clase_no_es_un_acceso(self):
        con_otro = TIERRA.replace('<nav class="ir-a"', '<p class="centro"><a class="btn" href="otra.html"><span>Otra cosa</span></a></p><nav class="ir-a"')
        self.assertEqual(len(moverse.accesos_de_la_tierra(con_otro, ACCESOS)), 2)

    def test_una_tierra_sin_puesto_no_lo_lleva_en_su_tira(self):
        sin_puesto = TIERRA.replace('puesto-de-la-tierra', 'otra-cosa')
        self.assertEqual([enlace.texto for enlace in moverse.accesos_de_la_tierra(sin_puesto, ACCESOS)], ['★ Aventura'])

    def test_los_lugares_salen_del_mapa_en_orden_sin_repetir_y_sin_los_que_no_llevan_a_nada(self):
        self.assertEqual(moverse.lugares_del_mapa(TIERRA), [
            Lugar('tienda.html?en=aurora-mercado', 'Mercado de la Niebla', 'comida y dulces'), Lugar('banco.html', 'Banco', '')])

    def test_la_clave_y_el_nombre_con_articulo(self):
        self.assertEqual(moverse.clave_de_la_tierra('ciudad-aurora.html'), 'aurora')
        self.assertEqual(moverse.clave_de_la_tierra('isla.html'), 'isla')
        self.assertEqual(moverse.nombre_con_articulo(TIERRA), 'de Aldea Aurora')
        self.assertEqual(moverse.nombre_con_articulo(TIERRA.replace('Aldea Aurora', 'Centro de Mitopía')), 'del Centro de Mitopía')

    def test_la_caja_del_mapa_del_sitio_lista_cada_lugar_con_lo_que_hay(self):
        caja = moverse.caja_de_lugares('aurora', 'de Aldea Aurora', 'ciudad-aurora.html', moverse.lugares_del_mapa(TIERRA))
        self.assertIn('id="lugares-aurora"><h2>Lugares de Aldea Aurora</h2>', caja)
        self.assertIn('<li><a href="tienda.html?en=aurora-mercado">Mercado de la Niebla</a> <small>comida y dulces</small></li>', caja)
        self.assertIn('<li><a href="banco.html">Banco</a></li>', caja)

    def test_bajo_el_mapa_queda_un_solo_enlace_a_esa_caja(self):
        self.assertEqual(moverse.enlace_a_los_lugares('aurora', 'de Aldea Aurora'),
                         '<p class="mas-lugares"><a href="sitio.html#lugares-aurora">Todos los lugares de Aldea Aurora, en lista</a></p>')


class ElMapaDelSitio(unittest.TestCase):
    MAPA = '<h1>Mapa del sitio</h1>' + moverse.CAJA_VACIA + moverse.CAJA_DE_JUEGOS + '<ul></ul></div>'

    def test_las_cajas_van_antes_de_los_juegos_y_se_va_la_caja_vacia(self):
        con_cajas = moverse.pon_las_cajas(self.MAPA, ['<div id="lugares-isla"></div>', '<div id="lugares-aurora"></div>'])
        self.assertNotIn(moverse.CAJA_VACIA, con_cajas)
        self.assertLess(con_cajas.index('lugares-isla'), con_cajas.index('lugares-aurora'))
        self.assertLess(con_cajas.index('lugares-aurora'), con_cajas.index(moverse.CAJA_DE_JUEGOS))

    def test_ponerlas_otra_vez_las_renueva_sin_duplicar(self):
        una_vez = moverse.pon_las_cajas(self.MAPA, ['<div id="lugares-isla"></div>'])
        otra_vez = moverse.pon_las_cajas(una_vez, ['<div id="lugares-isla">nueva</div>'])
        self.assertEqual(otra_vez.count('lugares-isla'), 1)
        self.assertIn('nueva', otra_vez)
        self.assertEqual(moverse.pon_las_cajas(otra_vez, ['<div id="lugares-isla">nueva</div>']), otra_vez)


class LaTablaDeTiras(unittest.TestCase):
    def setUp(self):
        self.carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(self.carpeta.cleanup)
        self.sitio = Sitio(self.carpeta.name)
        for pagina in ('a.html', 'b.html', 'c.html', 'ciudad-aurora.html'):
            self.sitio.escribe(pagina, SOLA)

    def tabla(self, **cambios):
        tabla = {'maximo_de_destinos': 2,
                 'grupos': [{'lugar': 'Uno', 'tira': [['a.html', 'A'], ['b.html', 'B']], 'paginas': ['a.html', 'b.html']}],
                 'tierras': {'tiras': {'ciudad-*.html': [['c.html', 'C']]}}}
        tabla.update(cambios)
        return tabla

    def test_una_tabla_bien_hecha_pasa(self):
        moverse.revisa_la_tabla(self.tabla(), self.sitio)

    def test_avisa_si_una_tira_pasa_del_maximo(self):
        with self.assertRaisesRegex(moverse.TablaMalHecha, '«Uno» tiene 2 destinos y el máximo es 1'):
            moverse.revisa_la_tabla(self.tabla(maximo_de_destinos=1), self.sitio)

    def test_avisa_si_nombra_una_pagina_que_no_existe(self):
        mala = self.tabla(tierras={'tiras': {'ciudad-*.html': [['no-existe.html', 'X']]}})
        with self.assertRaisesRegex(moverse.TablaMalHecha, 'no-existe.html'):
            moverse.revisa_la_tabla(mala, self.sitio)

    def test_avisa_si_una_pagina_esta_en_dos_grupos(self):
        grupos = self.tabla()['grupos'] + [{'lugar': 'Dos', 'tira': [['c.html', 'C']], 'paginas': ['b.html']}]
        with self.assertRaisesRegex(moverse.TablaMalHecha, 'más de un grupo: b.html'):
            moverse.revisa_la_tabla(self.tabla(grupos=grupos), self.sitio)

    def test_los_patrones_de_las_tierras_se_vuelven_paginas_con_el_centro_primero(self):
        self.sitio.escribe('isla.html', PAGINA)
        tiras = moverse.tiras_de_las_tierras(self.sitio, {'tiras': {'ciudad-*.html': [['c.html', 'C']], 'isla.html': [['a.html', 'A']]}})
        self.assertEqual(list(tiras), ['isla.html', 'ciudad-aurora.html'])
        self.assertEqual(tiras['ciudad-aurora.html'], [Enlace('c.html', 'C')])

    def test_una_tierra_sin_la_lista_de_lugares_bajo_su_mapa_es_un_error_que_dice_cual(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'ciudad-aurora.html'):
            moverse.arregla_las_tierras(self.sitio, {'tiras': {'ciudad-*.html': [['c.html', 'C']]}, 'accesos': ACCESOS})

    def test_arreglar_una_tierra_dos_veces_deja_lo_mismo(self):
        self.sitio.escribe('ciudad-aurora.html', TIERRA)
        de_las_tierras = {'tiras': {'ciudad-*.html': [['c.html', 'C']]}, 'accesos': ACCESOS}
        cajas = moverse.arregla_las_tierras(self.sitio, de_las_tierras)
        una_vez = self.sitio.lee('ciudad-aurora.html')
        self.assertIn('class="mas-lugares"', una_vez)
        self.assertNotIn('lista-zonas', una_vez)
        self.assertEqual([enlace.texto for enlace in moverse.lee_la_tira(una_vez)], ['★ Aventura', 'Puesto', 'C'])
        self.assertEqual(moverse.arregla_las_tierras(self.sitio, de_las_tierras), cajas)
        self.assertEqual(self.sitio.lee('ciudad-aurora.html'), una_vez)


class LaTablaDeVerdad(unittest.TestCase):
    """``datos/tiras.json`` contra el sitio de este repositorio."""
    SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))

    def test_la_tabla_del_repositorio_se_puede_cumplir(self):
        moverse.revisa_la_tabla(dato(moverse.TABLA_DE_TIRAS), self.SITIO)

    def test_ninguna_tira_pasa_de_cinco_destinos(self):
        self.assertLessEqual(dato(moverse.TABLA_DE_TIRAS)['maximo_de_destinos'], 5)


if __name__ == '__main__':
    unittest.main()
