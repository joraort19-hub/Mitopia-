import json
import re
import unittest

from comun import parches

import cambios
from cambios import escalada

# Lo que portal.js trae en los lugares que toca el paso, con lo justo alrededor.
PORTAL = (
    'M.juego=function(){var a=p("#applet"),e=A;if(a){if(!x){$visita().juego(a,e);return}$talentos().juego(e);var t=3;}},'
    'M.diarias=function(){u=[["juegos.html","Juegos con premio","control",o>=81,o+"/81 partidas con premio"]]};'
    'function $a(){var a=G(),n=Object.keys(a.records||{}).length;return[["Primer hogar","Adopta a tu primera criatura"],'
    '["Salón de la fama","Juega los 27 juegos",n>=27,"trofeo"]]}'
    'function resumen(e){var i=Object.keys(e.records||{}).length;i&&r.push("Llevas récord en <b>"+i+"</b> de 27 juegos.")}'
    'window.MITOPIA_CLASICA={retrato:be,ico:K};'
)

EN_LINEA = (
    '        s0.then(function (id) { if (!id) return; return cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts, '
    'p_talento: typeof d.talento === "string" ? d.talento : "" }).then(function (r) { emite("record", r.data); }); });\n')

DATOS = ('window.MDAT={"reg":{},"juegos":{"vuelohada":["Vuelo de hadas","isla"],"tablero":["El Gran Tablero","isla"]},'
         '"tierras":{"isla":"Isla del Gran Árbol"},"motores":{"arte":1,"juegos":1}};')

# Una página de juego como las del sitio: de ella la Escalada toma el marco y los archivos con huella.
MOLDE = (
    '<!DOCTYPE html>\n<html lang="es-MX">\n<head>\n<title>Vuelo de hadas · Mitopía</title>\n'
    '<meta name="description" content="Juego de Isla del Gran Árbol">\n'
    '<meta property="og:title" content="Vuelo de hadas · Mitopía"><meta property="og:description" content="Juego de Isla del Gran Árbol">'
    '<meta property="og:image" content="compartir.jpg">\n'
    '<link rel="stylesheet" href="portal.401d75d6.css">\n</head>\n'
    '<body class="tema-isla tema-emb-estrella" data-pagina="juego" data-id="vuelohada">\n<main id="contenido" tabindex="-1">\n'
    '<div id="aviso-general" class="aviso" hidden></div>\n<div id="aviso" class="aviso" role="status" hidden></div>\n'
    '<nav class="migas"><span aria-current="page">Vuelo de hadas</span></nav>\n'
    '<div class="applet"><div id="applet"><div class="portada-juego"><img src="img/juegos/vuelohada-2x.webp"></div></div></div>'
    '<div class="caja talento259"><h2>Talento que conviene: Alas</h2></div><!--/talento259-->\n'
    '</main>\n<footer id="pie"></footer>\n<script src="datos.62d30c79.js"></script>\n<script src="portal.js"></script>\n</body>\n</html>\n')

SALON = ('<div class="caja destacado-tablero"><h2>★ El Gran Tablero de Mitopía</h2><p><a class="btn verde-b" href="juego-tablero.html">'
         '🎲 Jugar al Gran Tablero</a></p></div><p class="centro nota tal-leyenda">Cada juego dice qué <b>talento</b> le conviene.</p>'
         '<div class="caja"><h2>Isla del Gran Árbol</h2></div>')


class LaEscaladaEnElPortal(unittest.TestCase):
    def setUp(self):
        self.portal = escalada.cambia_el_portal(PORTAL)

    def test_el_modulo_queda_definido_antes_de_la_interfaz_publica(self):
        self.assertLess(self.portal.index('function $escalada()'), self.portal.index('window.MITOPIA_CLASICA='))
        self.assertLess(self.portal.index('function $juegosDelSalonCon('), self.portal.index('window.MITOPIA_CLASICA='))

    def test_la_pagina_de_un_juego_pinta_la_tabla_antes_de_separar_visitas_y_cuentas(self):
        """La tabla del día tiene algo que decir en los dos casos, así que va antes de la bifurcación."""
        self.assertIn('if(a){$escalada().pagina(e);if(!x){$visita().juego(a,e);return}$talentos().juego(e);', self.portal)

    def test_las_diarias_cuentan_las_partidas_con_premio_de_la_escalada(self):
        self.assertIn('o>=84,o+"/84 partidas con premio"', self.portal)
        self.assertNotIn('/81 ', self.portal)

    def test_los_dos_conteos_de_juegos_con_record_dejan_fuera_los_modos_aparte(self):
        self.assertEqual(self.portal.count('$juegosDelSalonCon('), 3)          # la función y sus dos usos
        self.assertNotIn('Object.keys(a.records||{}).length', self.portal)
        self.assertNotIn('Object.keys(e.records||{}).length', self.portal)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        self.assertEqual(escalada.cambia_el_portal(self.portal), self.portal)

    def test_si_el_portal_no_trae_lo_esperado_el_paso_dice_cual_cambio_fallo(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'diarias'):
            escalada.cambia_el_portal(PORTAL.replace('/81 partidas', '/90 partidas'))


class LaPaginaDeLaEscalada(unittest.TestCase):
    def setUp(self):
        self.pagina = escalada.arma_la_pagina(MOLDE, cambios.recurso('pagina.html'))

    def test_lleva_su_titulo_y_su_descripcion(self):
        self.assertIn('<title>La Escalada del Gran Árbol · Mitopía</title>', self.pagina)
        self.assertIn('<meta property="og:title" content="La Escalada del Gran Árbol · Mitopía">', self.pagina)
        self.assertEqual(self.pagina.count(escalada.DESCRIPCION), 2)
        self.assertNotIn('Vuelo de hadas', self.pagina)

    def test_el_portal_la_reconoce_como_la_pagina_de_la_escalada(self):
        self.assertIn('data-pagina="juego" data-id="escalada"', self.pagina)

    def test_conserva_el_marco_y_los_archivos_con_huella_del_molde(self):
        for del_molde in ('<link rel="stylesheet" href="portal.401d75d6.css">', '<script src="datos.62d30c79.js"></script>',
                          '<div id="aviso" class="aviso" role="status" hidden></div>', '<footer id="pie"></footer>'):
            self.assertIn(del_molde, self.pagina)

    def test_no_se_trae_el_contenido_del_juego_que_sirvio_de_molde(self):
        self.assertNotIn('talento259', self.pagina)
        self.assertNotIn('vuelohada', self.pagina)

    def test_la_portada_va_en_todos_sus_tamanos_con_el_boton_de_jugar_encima(self):
        self.assertNotIn(escalada.HUECO_DE_LA_PORTADA, self.pagina)
        for sufijo in ('', '-2x', '-3x', '-4x', '-6x'):
            self.assertIn('img/juegos/escalada%s.webp' % sufijo, self.pagina)
        self.assertRegex(self.pagina, r'<div class="portada-juego"><img [^>]*alt="Portada de La Escalada del Gran Árbol"[^>]*><p><button id="jugar"')

    def test_tiene_los_huecos_que_llena_el_portal(self):
        for hueco in ('id="applet"', 'id="premios-hoy"', 'id="record"', 'id="escalada-dyn"'):
            self.assertEqual(self.pagina.count(hueco), 1, hueco)

    def test_queda_bien_cerrada(self):
        self.assertTrue(self.pagina.rstrip().endswith('</html>'))
        for etiqueta in ('div', 'main', 'table', 'ul', 'nav'):
            self.assertEqual(len(re.findall(r'<%s[\s>]' % etiqueta, self.pagina)), self.pagina.count('</%s>' % etiqueta), etiqueta)


class ElRecuadroDelSalon(unittest.TestCase):
    def setUp(self):
        self.salon = escalada.pon_el_recuadro_del_salon(SALON, cambios.recurso('salon.html'))

    def test_queda_entre_el_gran_tablero_y_la_lista_de_juegos(self):
        tablero, recuadro, leyenda = (self.salon.index(marca) for marca in ('destacado-tablero', 'destacado-escalada', 'tal-leyenda'))
        self.assertLess(tablero, recuadro)
        self.assertLess(recuadro, leyenda)

    def test_lleva_a_la_pagina_de_la_escalada(self):
        self.assertIn('href="juego-escalada.html"', self.salon)

    def test_volver_a_correr_el_paso_deja_un_solo_recuadro(self):
        otra_vez = escalada.pon_el_recuadro_del_salon(self.salon, cambios.recurso('salon.html'))
        self.assertEqual(otra_vez, self.salon)
        self.assertEqual(otra_vez.count(escalada.ABRE_EL_RECUADRO), 1)


class LaListaDeJuegos(unittest.TestCase):
    def setUp(self):
        self.datos = parches.aplica_cambios(DATOS, (escalada.EN_LA_LISTA_DE_JUEGOS,))

    def test_la_escalada_entra_como_juego_de_la_isla(self):
        tabla = json.loads(self.datos[len('window.MDAT='):-1])
        self.assertEqual(tabla['juegos']['escalada'], ['La Escalada del Gran Árbol', 'isla'])
        self.assertEqual(list(tabla['juegos']), ['vuelohada', 'tablero', 'escalada'])

    def test_volver_a_correr_el_paso_no_la_repite(self):
        self.assertEqual(parches.aplica_cambios(self.datos, (escalada.EN_LA_LISTA_DE_JUEGOS,)), self.datos)


class ElRegistroEnLinea(unittest.TestCase):
    def setUp(self):
        self.guion = parches.aplica_cambios(EN_LINEA, escalada.CAMBIOS_EN_LINEA)

    def test_una_escalada_manda_su_registro_y_no_sus_puntos(self):
        de_la_escalada = re.search(r'cliente\.rpc\("escalada_registrar", (\{[^}]*\})\)', self.guion).group(1)
        self.assertIn('p_registro: d.escalada && d.escalada.registro', de_la_escalada)
        self.assertNotIn('p_puntos', de_la_escalada)

    def test_los_demas_juegos_se_registran_como_antes(self):
        self.assertIn('cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts, p_talento: typeof d.talento === "string" ? d.talento : "" })', self.guion)

    def test_en_los_dos_casos_se_avisa_lo_que_contesto_el_servidor(self):
        self.assertEqual(self.guion.count('emite("record", r.data)'), 1)
        self.assertIn('return anota.then(', self.guion)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        self.assertEqual(parches.aplica_cambios(self.guion, escalada.CAMBIOS_EN_LINEA), self.guion)


class LaPortada(unittest.TestCase):
    def test_la_franja_que_se_recorta_mide_16_por_9(self):
        izquierda, arriba, derecha, abajo = escalada.FRANJA_DE_LA_PORTADA
        self.assertEqual((derecha - izquierda) * 9, (abajo - arriba) * 16)


if __name__ == '__main__':
    unittest.main()
