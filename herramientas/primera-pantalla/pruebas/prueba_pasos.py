"""Los pasos que cambian la portada, las hojas de estilo y la nube, sobre textos de muestra.

Cada paso debe caer donde se esperaba, poderse correr dos veces sin duplicar nada y, si el sitio ya no trae el texto
de partida, fallar diciendo qué cambio no encontró su lugar.
"""
import unittest

from comun import parches, portal

from cambios import cabecera, mirado, portada, recurso


def marcas(bloque: str) -> tuple[str, str]:
    return '/* %s */' % bloque, '/* fin %s */' % bloque


class Cabecera(unittest.TestCase):
    def test_la_hoja_pierde_el_menu_largo_de_antes_y_gana_el_bloque(self):
        hoja = 'a{color:red}\n' + ''.join(cabecera.ESTILOS_DE_ANTES) + 'b{color:blue}\n'
        nueva = cabecera.cambia_la_hoja(hoja)
        for regla in cabecera.ESTILOS_DE_ANTES:
            self.assertNotIn(regla, nueva)
        self.assertIn('a{color:red}', nueva)
        self.assertEqual(nueva.count(marcas('cabecera')[0]), 1)
        self.assertEqual(cabecera.cambia_la_hoja(nueva), nueva)


class Portada(unittest.TestCase):
    INDEX = '<main><h1>Mitopía</h1>' + portada.EL_HERALDO + '<h2>Tu Heraldo de hoy</h2></div></main>'

    def test_el_hueco_de_hoy_va_arriba_del_heraldo_con_el_de_los_destacados(self):
        pagina = portada.pon_el_hueco(self.INDEX)
        self.assertLess(pagina.index('<section id="hoy"'), pagina.index(portada.DESTACADOS))
        self.assertLess(pagina.index(portada.DESTACADOS), pagina.index(portada.EL_HERALDO))
        self.assertEqual(portada.pon_el_hueco(pagina), pagina)

    def test_el_hueco_nace_escondido_para_que_de_visita_la_portada_sea_la_de_siempre(self):
        pagina = portada.pon_el_hueco(self.INDEX)
        self.assertRegex(pagina, r'<section id="hoy"[^>]* hidden')
        self.assertRegex(pagina, r'<div id="destacados-hoy" class="hoy-tarjetas" hidden>')

    def test_si_otro_modulo_ya_puso_los_destacados_no_se_duplican(self):
        con_destacados = self.INDEX.replace(portada.EL_HERALDO, '<div id="destacados-hoy" class="hoy-tarjetas" hidden></div>' + portada.EL_HERALDO)
        pagina = portada.pon_el_hueco(con_destacados)
        self.assertEqual(pagina.count('id="destacados-hoy"'), 1)
        self.assertLess(pagina.index('<section id="hoy"'), pagina.index(portada.DESTACADOS))
        self.assertEqual(portada.pon_el_hueco(pagina), pagina)

    def test_una_portada_sin_heraldo_es_un_error(self):
        with self.assertRaises(parches.ParcheNoAplica):
            portada.pon_el_hueco('<main><h1>Mitopía</h1></main>')


class Instante(unittest.TestCase):
    FUENTES = {'marco/instante.js, del portal': portal.lee_el_modulo('marco/instante.js'), 'instante.pref.js': recurso('instante.pref.js')}

    def test_no_dibuja_la_pagina_siguiente_por_adelantado(self):
        """Cada página cuenta su visita y ejecuta su acción al cargar: solo se baja, nunca se dibuja antes de tiempo."""
        for nombre, fuente in self.FUENTES.items():
            self.assertNotIn('prerender', fuente, nombre)
            self.assertNotIn('speculationrules', fuente, nombre)

    def test_la_pagina_y_el_arranque_usan_la_misma_llave_para_el_marco(self):
        for nombre, fuente in self.FUENTES.items():
            self.assertRegex(fuente, r'["\']mitopia_marco["\']', nombre)
            self.assertRegex(fuente, r'["\']mitopia_sesion["\']', nombre)


class LoMirado(unittest.TestCase):
    """Lo que se anota con solo mirar una página: un solo lugar en la partida, y fuera de la huella de la nube."""
    HUELLA = 'if (c.clasico) { delete c.clasico.visitas; delete c.clasico.visReg; }'

    def test_la_nube_no_lo_cuenta_como_un_cambio_de_la_partida(self):
        nube = mirado.cambia_la_nube(self.HUELLA)
        self.assertIn('delete c.clasico.mirado; delete c.clasico.visitas;', nube)
        self.assertEqual(mirado.cambia_la_nube(nube), nube)

    def test_si_la_huella_de_la_nube_cambio_el_error_lo_dice(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'huella'):
            mirado.cambia_la_nube('function huella(S){}')


class LosBloques(unittest.TestCase):
    def test_cada_fuente_dice_de_donde_viene(self):
        for fuente in ('avisos.sw.js', 'instante.pref.js'):
            self.assertIn('herramientas/primera-pantalla/recursos/' + fuente, recurso(fuente), fuente)

    def test_el_trabajador_solo_atiende_sus_avisos_y_no_escucha_mensajes_del_servidor(self):
        trabajador = recurso('avisos.sw.js')
        self.assertIn("addEventListener('periodicsync'", trabajador)
        self.assertIn("/^hoy-/.test(e.notification.tag||'')", trabajador)
        self.assertNotIn("addEventListener('push'", trabajador)

    def test_las_hojas_de_estilo_no_dejan_reglas_a_medias(self):
        for hoja in ('cabecera.css', 'cabecera.pieles.css', 'moverse.css', 'portada.css', 'mudanza.css', 'instante.css'):
            texto = recurso(hoja)
            self.assertEqual(texto.count('{'), texto.count('}'), hoja)


if __name__ == '__main__':
    unittest.main()
