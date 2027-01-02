"""El paso «medidor»: sus cambios sobre textos de muestra y lo que dejó en el sitio."""
import os
import re
import unittest

from comun import hojas, parches, portal
from comun.sitio import Sitio

import cambios
from cambios import medidor

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
MODULO_DEL_PORTAL = portal.lee_el_modulo('economia/medidor.js')
TIRA = medidor.la_tira()


# Las páginas, con lo justo.
SALON = ('<div class="titulo-pag"><h1>Salón de juegos</h1><p>27 juegos en 3D · 3 partidas con premio en cada uno al día · y el Gran Tablero</p></div>'
         '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span><a href="records.html">Salón de la fama</a></nav>\n'
         '<figure class="escena22"><img src="img/interiores/jugueteria-1280.webp" alt=""></figure>')
JUEGO = ('<div class="applet"><div id="applet"><div class="portada-juego"><p><button id="jugar">▶ ¡Jugar!</button></p></div></div>'
         '<div class="pie-applet"><span>Mito3D</span><span>70 segundos</span></div></div><div class="caja talento259"><h2>Talento</h2></div>')
AYUDA = ('<div class="caja"><h2>¿Cómo gano Mitopuntos?</h2><div class="in"><p>Jugando (3 partidas con premio por juego al día), explorando las tierras, '
         'con el regalo diario.</p></div></div><div class="caja"><h2>¿Qué son las existencias?</h2><div class="in"><p>Pocas piezas.</p></div></div>')
ESCALADA = '<p class="nota">Tus puntos se vuelven Mitopuntos en tus partidas con premio del día, igual que en los demás juegos.</p>'
AVENTURA = '<p class="nota">Aquí sí cuenta el talento. Los niveles no gastan tus partidas con premio del Salón de juegos ni cambian tus récords.</p>'
TIERRA = '<p class="nota">Cada juego da premio en 3 partidas al día. <a href="juegos.html">Ver los 27 juegos »</a></p>'

# (la muestra, la frase que le toca)
FRASES = (
    (SALON, medidor.FRASE_DEL_SALON), (ESCALADA, medidor.FRASE_DE_LA_ESCALADA), (AVENTURA, medidor.FRASE_DE_UNA_AVENTURA),
    (TIERRA, medidor.FRASE_DE_UNA_TIERRA), (AYUDA, medidor.FRASE_DE_LA_AYUDA),
)
# Lo que el módulo del portal busca dentro de la tira: busca('.md-barra', tira).
_BUSCA_EN_LA_TIRA = re.compile(r"\bbusca\('(\.md-[a-z]+)', tira\)")
_UN_TOPE_ESCRITO = re.compile(r'\d[\d,.]* (?:de )?Mitopuntos al día')
# La noticia de la versión sí dice el tope del día en que se publicó.
NOTICIAS = ('noticias.html', 'index.html', *SITIO.archivos('heraldo-*.html'))


def sin_la_marca(puesto):
    """Lo que el paso pone en una página, sin el comentario que marca dónde termina."""
    return puesto.replace(medidor.CIERRA_LO_PUESTO, '')


class LaTira(unittest.TestCase):
    def test_nace_escondida_y_sin_numeros_el_portal_la_llena(self):
        self.assertTrue(TIRA.startswith(medidor.ABRE_LA_TIRA + ' id="medidor-dia" hidden>'))
        self.assertTrue(TIRA.endswith(medidor.CIERRA_LO_PUESTO))
        self.assertIsNone(re.search(r'\d{2,}', sin_la_marca(TIRA)))

    def test_lo_que_el_portal_busca_en_la_tira_esta_en_la_tira(self):
        buscados = set(_BUSCA_EN_LA_TIRA.findall(MODULO_DEL_PORTAL))
        self.assertEqual(buscados, {'.md-barra', '.md-cuenta', '.md-nota'})
        for clase in buscados:
            self.assertEqual(TIRA.count('class="%s"' % clase[1:]), 1, clase)
        self.assertIn("busca('#medidor-dia')", MODULO_DEL_PORTAL)
        self.assertRegex(TIRA, r'<span class="md-barra" role="progressbar"[^>]*><i></i></span>')

    def test_en_el_salon_va_arriba_de_la_ilustracion(self):
        salon = medidor.pon_la_tira_en_el_salon(SALON, TIRA)
        self.assertIn('</nav>\n' + TIRA + medidor.ANTES_EN_EL_SALON, salon)

    def test_en_un_juego_va_justo_debajo_de_su_recuadro(self):
        juego = medidor.pon_la_tira_bajo_el_juego(JUEGO, TIRA)
        self.assertIn('<span>70 segundos</span></div></div>' + TIRA + '<div class="caja talento259">', juego)

    def test_volver_a_correr_el_paso_deja_una_sola_tira(self):
        for pon, pagina in ((medidor.pon_la_tira_en_el_salon, SALON), (medidor.pon_la_tira_bajo_el_juego, JUEGO)):
            una_vez = pon(pagina, TIRA)
            self.assertEqual(pon(una_vez, TIRA), una_vez)
            self.assertEqual(una_vez.count(medidor.ABRE_LA_TIRA), 1)

    def test_una_tira_anterior_se_reemplaza(self):
        vieja = TIRA.replace('Medidor de hoy', 'Medidor')
        self.assertEqual(medidor.pon_la_tira_bajo_el_juego(medidor.pon_la_tira_bajo_el_juego(JUEGO, vieja), TIRA), medidor.pon_la_tira_bajo_el_juego(JUEGO, TIRA))

    def test_una_pagina_sin_recuadro_de_juego_avisa(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'se esperaba un recuadro de juego y hay 0'):
            medidor.pon_la_tira_bajo_el_juego(SALON, TIRA)


class LosTextos(unittest.TestCase):
    def test_cada_frase_de_la_regla_anterior_se_cambia_por_la_nueva(self):
        for muestra, frase in FRASES:
            _, vieja, nueva = frase
            cambiada = medidor.pon_la_frase(muestra, frase)
            self.assertNotIn(vieja, cambiada)
            self.assertEqual(cambiada.count(nueva), 1)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        for muestra, frase in FRASES:
            cambiada = medidor.pon_la_frase(muestra, frase)
            self.assertEqual(medidor.pon_la_frase(cambiada, frase), cambiada)

    def test_ninguna_frase_nueva_dice_el_tope(self):
        """El número solo lo dice el portal: así el tope puede cambiar sin tocar las páginas."""
        for texto in [nueva for _, (_, _, nueva) in FRASES] + [cambios.recurso('ayuda.html'), TIRA]:
            self.assertIsNone(re.search(r'\d{2,}', sin_la_marca(texto).replace('27 juegos', '')), texto[:60])

    def test_el_salon_dice_que_el_gran_tablero_no_llena_el_medidor(self):
        _, _, subtitulo = medidor.FRASE_DEL_SALON
        self.assertLess(subtitulo.index('llenan tu medidor'), subtitulo.index('Gran Tablero'))
        self.assertIn('El Gran Tablero tiene su propio Cofre', subtitulo)

    def test_si_la_pagina_no_trae_la_frase_el_paso_dice_cual_fallo(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'la Escalada: cómo premia'):
            medidor.pon_la_frase(TIERRA, medidor.FRASE_DE_LA_ESCALADA)

    def test_la_ayuda_explica_el_medidor_despues_de_como_se_ganan_mitopuntos(self):
        ayuda = medidor.pon_la_explicacion(medidor.pon_la_frase(AYUDA, medidor.FRASE_DE_LA_AYUDA), cambios.recurso('ayuda.html'))
        self.assertLess(ayuda.index('¿Cómo gano Mitopuntos?'), ayuda.index('¿Qué es el medidor de hoy?'))
        self.assertLess(ayuda.index('¿Qué es el medidor de hoy?'), ayuda.index('¿Qué son las existencias?'))
        self.assertIn('<a href="#medidor-de-hoy">medidor de hoy</a>', ayuda)
        self.assertEqual(ayuda.count('id="medidor-de-hoy"'), 1)
        self.assertEqual(medidor.pon_la_explicacion(ayuda, cambios.recurso('ayuda.html')), ayuda)

    def test_los_mitopuntos_se_escriben_con_comas(self):
        self.assertEqual(medidor.con_comas(150000), '150,000')


class ElSitio(unittest.TestCase):
    """El sitio como quedó después de correr el paso."""

    def test_el_salon_y_cada_juego_que_llena_el_medidor_llevan_una_tira(self):
        con_medidor = medidor.paginas_con_medidor(SITIO)
        self.assertEqual(len(con_medidor), 28, 'los 27 juegos del Salón y la Escalada')
        for pagina in con_medidor:
            texto = hojas.vista(SITIO, pagina).contenido
            self.assertEqual(texto.count(medidor.ABRE_LA_TIRA), 1, pagina)
            self.assertRegex(texto, r'<div class="pie-applet">(?:<span>[^<]*</span>)+</div></div>' + re.escape(TIRA), pagina)
        self.assertIn(TIRA + medidor.ANTES_EN_EL_SALON, SITIO.lee(medidor.SALON))

    def test_el_gran_tablero_no_lleva_tira(self):
        for pagina in medidor.SIN_MEDIDOR:
            self.assertNotIn(medidor.ABRE_LA_TIRA, hojas.vista(SITIO, pagina).contenido)

    def test_ninguna_pagina_cuenta_la_regla_anterior(self):
        viejas = [vieja for _, (_, vieja, _) in FRASES]
        for pagina in SITIO.archivos('*.html'):
            texto = SITIO.lee(pagina)
            for vieja in viejas:
                self.assertNotIn(vieja, texto, pagina)

    def test_ninguna_pagina_trae_escrito_el_tope(self):
        for pagina in SITIO.archivos('*.html'):
            if pagina not in NOTICIAS:
                self.assertIsNone(_UN_TOPE_ESCRITO.search(SITIO.lee(pagina)), pagina)

    def test_las_tarjetas_del_salon_conservan_el_rotulo_que_llena_el_portal(self):
        self.assertEqual(len(re.findall(r'<small class="premio-juego" data-j="[a-z0-9]+">', SITIO.lee(medidor.SALON))), 27)

    def test_la_hoja_de_estilo_lleva_su_bloque_una_vez(self):
        hoja = SITIO.lee(SITIO.unico('portal.*.css'))
        self.assertEqual((hoja.count('/* medidor268 */'), hoja.count('/* fin medidor268 */')), (1, 1))

    def test_volver_a_correr_el_paso_no_cambia_el_sitio(self):
        salon = SITIO.lee(medidor.SALON)
        self.assertEqual(medidor.pon_la_tira_en_el_salon(medidor.pon_la_frase(salon, medidor.FRASE_DEL_SALON), TIRA), salon)

    def test_las_plantillas_de_otras_versiones_cuentan_la_regla_nueva(self):
        """Las páginas de la Escalada y de las Aventuras se vuelven a armar con las plantillas de sus versiones."""
        herramientas = os.path.dirname(cambios.CARPETA)
        for carpeta, frase in (('v260', medidor.FRASE_DE_LA_ESCALADA), ('v266', medidor.FRASE_DE_UNA_AVENTURA)):
            with open(os.path.join(herramientas, carpeta, 'recursos', 'pagina.html'), encoding='utf-8') as archivo:
                plantilla = archivo.read()
            self.assertIn(frase[2], plantilla, carpeta)
            self.assertNotIn(frase[1], plantilla, carpeta)


if __name__ == '__main__':
    unittest.main()
