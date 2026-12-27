import math
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

import cambios
from cambios import aventura

_HERRAMIENTAS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITIO = Sitio(os.path.dirname(_HERRAMIENTAS))

AVENTURAS = aventura.lee_las_aventuras()
SENDEROS = {tierra: sendero for tierra, sendero in cambios.dato('senderos').items() if tierra != 'nota'}

# Lo que portal.js trae en los lugares que toca el paso, con lo justo alrededor.
PORTAL = (
    'Ca={portada:1,mapa:1,tiendas:1,records:1,juegos:1,juego:1};function ee(){}'
    'M.juegos=function(){x||$visita().salon()},M.juego=function(){var a=p("#applet"),e=A;if(a){$escalada().pagina(e)}},'
    '/* visita257 */\nfunction $visita() {\n  function invita(texto, volverA) {}\n  function mitpetDeMuestra() {}\n\n'
    '  return {\n    /* Página de un juego. `marco` es el recuadro donde se abre. */\n    juego: function (marco, juego) {},\n'
    '    salon: function () {}\n  };\n}\n/* fin visita257 */\n'
    'window.MITOPIA_CLASICA={retrato:be,ico:K};'
)

# Una página de juego como las del sitio: de ella la Aventura toma el marco y los archivos con huella.
MOLDE = (
    '<!DOCTYPE html>\n<html lang="es-MX">\n<head>\n<title>Vuelo de hadas · Mitopía</title>\n'
    '<meta name="description" content="Juego de Centro de Mitopía">\n'
    '<meta property="og:title" content="Vuelo de hadas · Mitopía"><meta property="og:description" content="Juego de Centro de Mitopía">'
    '<meta property="og:image" content="compartir.jpg">\n'
    '<link rel="stylesheet" href="portal.401d75d6.css">\n</head>\n'
    '<body class="tema-isla tema-emb-estrella" data-pagina="juego" data-id="vuelohada">\n<main id="contenido" tabindex="-1">\n'
    '<div id="aviso" class="aviso" role="status" hidden></div>\n'
    '<nav class="migas"><span aria-current="page">Vuelo de hadas</span></nav>\n'
    '<div class="applet"><div id="applet"><div class="portada-juego"><img src="img/juegos/vuelohada-2x.webp"></div></div></div>\n'
    '</main>\n<footer id="pie"></footer>\n<script src="portal.js"></script>\n</body>\n</html>\n')

MAPA = ('<nav class="ir-a"><a href="arbol.html">Dentro del árbol</a></nav><p class="puesto243"><a class="btn verde-b" href="puesto.html?t=isla">'
        'Puesto de Centro de Mitopía</a></p>\n<div class="mapa isla-m" data-vivo="isla"></div>')

SALON = ('<div class="caja destacado-escalada"><h2>★ La Escalada del Gran Árbol</h2></div><!--/escalada260-->'
         '<p class="centro nota tal-leyenda">Cada juego dice qué <b>talento</b> le conviene.</p><div class="caja"><h2>Centro de Mitopía</h2></div>')

PIDEN = (0, 0, 0, 4, 4, 4, 10, 10, 10, 18)
NIVELES = [{'juego': 'vuelohada', 'titulo': 'Nivel "%d" & más' % numero, 'di': 'Llega a la <meta>', 'pide': pide}
           for numero, pide in enumerate(PIDEN, start=1)]
AVENTURA = {'guardian': {'nombre': 'Monedita', 'retrato': 'img/tenderos22/arbol-retrato.webp'}, 'niveles': NIVELES}
PREMIOS = {'porEstrella': 1000, 'porGuardian': 10000}
SENDERO = {
    'pagina': 'aventura-isla.html', 'molde': 'juego-vuelohada.html', 'nombre': 'Aventura del Centro de Mitopía', 'descripcion': 'Diez niveles por el Centro de Mitopía',
    'tierra': 'Centro de Mitopía', 'enElMapa': 'isla.html',
    'mapa': {'imagen': 'img/isla.webp', 'tamanos': 'img/isla-480.webp 480w, img/isla.webp 960w', 'chico': 'img/isla-480.webp', 'ancho': 960, 'alto': 720},
    'paradas': [[96 * numero, 72 * numero] for numero in range(1, 11)],
    'portadaDelDuelo': {'imagen': 'img/duelo.webp', 'tamanos': 'img/duelo.webp 800w'},
}
DE_CADA_NIVEL = [{'nombre': 'Vuelo de hadas', 'portada': 'img/juegos/vuelohada-2x.webp', 'tamanos': 'img/juegos/vuelohada.webp 320w'}] * 9 \
    + [{'nombre': '', 'portada': 'img/duelo.webp', 'tamanos': 'img/duelo.webp 800w'}]

_PARADA = re.compile(r'<button type="button" class="(av-parada[^"]*)" style="left:([\d.]+)%;top:([\d.]+)%"((?: data-[a-z]+="[^"]*")+)>(.*?)</button>')
_DATO = re.compile(r' data-([a-z]+)="([^"]*)"')
# Cómo busca el módulo del portal por identificador: p("#av-barra i"), ponTexto("#av-meta", …) o p("#jugar", caja).
MODULO_DEL_PORTAL = cambios.recurso('aventura.portal.js')
_BUSCA_POR_ID = re.compile(r'\b(?:p|ponTexto)\("#([a-z-]+)')
_BUSCA_EN_LA_CAJA = re.compile(r'\bp\("#([a-z-]+)[^"]*", caja\)')
_DIV = re.compile(r'<(/?)div\b')


def _el_div_que_abre_en(pagina: str, inicio: int) -> str:
    """El `<div>` que abre en `inicio`, completo, con todo lo que lleva dentro."""
    abiertos = 0
    for marca in _DIV.finditer(pagina, inicio):
        abiertos += -1 if marca.group(1) else 1
        if abiertos == 0:
            return pagina[inicio:marca.end()]
    raise AssertionError('el <div> que abre en %d no cierra' % inicio)


def paradas_de(sendero: str) -> list[dict]:
    """Las paradas que trae un sendero armado: sus clases, su lugar, lo que dicen y lo que llevan dentro."""
    return [{'clases': clases.split(), 'x': float(x), 'y': float(y), 'dice': dict(_DATO.findall(datos)), 'dentro': dentro}
            for clases, x, y, datos, dentro in _PARADA.findall(sendero)]


class LaPlantilla(unittest.TestCase):
    def test_cada_hueco_se_cambia_por_su_valor_todas_las_veces(self):
        self.assertEqual(aventura.llena('<b><!--a--></b> y <!--b-->, <!--a-->', {'a': 'uno', 'b': 'dos'}), '<b>uno</b> y dos, uno')

    def test_un_hueco_que_la_plantilla_no_tiene_avisa(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, '<!--b-->'):
            aventura.llena('<!--a-->', {'a': 'uno', 'b': 'dos'})

    def test_un_hueco_que_queda_sin_llenar_avisa(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, '<!--por-llenar-->'):
            aventura.llena('<!--a--> <!--por-llenar-->', {'a': 'uno'})

    def test_un_comentario_de_cierre_no_es_un_hueco(self):
        self.assertEqual(aventura.llena('<!--a--><!--/aventura261-->', {'a': 'uno'}), 'uno<!--/aventura261-->')


class LosTramos(unittest.TestCase):
    def test_los_niveles_seguidos_que_piden_lo_mismo_forman_un_tramo(self):
        self.assertEqual(aventura.tramos_de(NIVELES), [(1, 3, 0), (4, 6, 4), (7, 9, 10), (10, 10, 18)])

    def test_la_pagina_cuenta_como_se_abre_el_camino(self):
        self.assertEqual(aventura.cuenta_los_tramos(NIVELES, 'Monedita'),
                         'Los niveles 1 a 3 están abiertos desde el principio. Después, los niveles 4 a 6 piden 4 estrellas, '
                         'los niveles 7 a 9 piden 10 y el duelo con Monedita pide 18.')

    def test_un_nivel_solo_va_en_singular(self):
        niveles = [{'pide': pide} for pide in (0, 2, 5)]
        self.assertEqual(aventura.cuenta_los_tramos(niveles, 'Kiko & Cía'),
                         'El nivel 1 está abierto desde el principio. Después, el nivel 2 pide 2 estrellas y el duelo con Kiko &amp; Cía pide 5.')

    def test_si_todo_esta_abierto_no_hay_nada_que_pedir(self):
        self.assertEqual(aventura.cuenta_los_tramos([{'pide': 0}, {'pide': 0}], 'Monedita'), 'Los niveles 1 a 2 están abiertos desde el principio.')


class ElCamino(unittest.TestCase):
    PARADAS = [[100, 600], [300, 500], [500, 550], [700, 300]]

    def test_hay_un_paso_entre_cada_dos_paradas_seguidas_y_va_de_una_a_la_otra(self):
        pasos = aventura.pasos_del_camino(self.PARADAS)
        self.assertEqual(len(pasos), len(self.PARADAS) - 1)
        for paso, sale, llega in zip(pasos, self.PARADAS, self.PARADAS[1:]):
            self.assertTrue(paso.startswith('M%d %d C' % tuple(sale)), paso)
            self.assertTrue(paso.endswith(' %d %d' % tuple(llega)), paso)

    def test_la_curva_no_hace_esquina_en_las_paradas(self):
        """En cada parada, el control con que llega un paso y el control con que sale el siguiente quedan en línea con ella."""
        numeros = [[float(n) for n in re.findall(r'-?[\d.]+', paso)] for paso in aventura.pasos_del_camino(self.PARADAS)]
        for (antes, despues), (x, y) in zip(zip(numeros, numeros[1:]), self.PARADAS[1:]):
            llega = (x - antes[4], y - antes[5])              # del segundo control del paso que llega, a la parada
            sale = (despues[2] - x, despues[3] - y)           # de la parada, al primer control del paso que sale
            self.assertAlmostEqual(llega[0] * sale[1] - llega[1] * sale[0], 0, delta=1.0)


class ElSendero(unittest.TestCase):
    def setUp(self):
        self.sendero = aventura.arma_el_sendero(AVENTURA, SENDERO, DE_CADA_NIVEL)
        self.paradas = paradas_de(self.sendero)

    def test_va_sobre_el_mapa_de_la_tierra_que_ya_esta_en_el_sitio(self):
        self.assertTrue(self.sendero.startswith('<img src="img/isla.webp" srcset="img/isla-480.webp 480w, img/isla.webp 960w"'))
        self.assertIn('width="960" height="720" alt="">', self.sendero)
        self.assertIn('<svg viewBox="0 0 960 720" aria-hidden="true">', self.sendero)

    def test_hay_una_parada_por_nivel_y_un_paso_entre_cada_dos(self):
        self.assertEqual([parada['dice']['nivel'] for parada in self.paradas], [str(numero) for numero in range(1, 11)])
        self.assertEqual(self.sendero.count('<path class="av-paso"'), 9)

    def test_cada_parada_va_en_su_lugar_del_mapa(self):
        self.assertEqual([(parada['x'], parada['y']) for parada in self.paradas], [(10.0 * numero, 10.0 * numero) for numero in range(1, 11)])

    def test_cada_parada_dice_lo_que_el_portal_necesita_de_su_nivel(self):
        self.assertEqual(self.paradas[3]['dice'], {
            'nivel': '4', 'pide': '4', 'juego': 'vuelohada', 'nombre': 'Vuelo de hadas', 'titulo': 'Nivel &quot;4&quot; &amp; más',
            'meta': 'Llega a la &lt;meta&gt;', 'portada': 'img/juegos/vuelohada-2x.webp', 'tamanos': 'img/juegos/vuelohada.webp 320w'})

    def test_lo_que_piden_las_paradas_sale_de_la_tabla_de_niveles(self):
        self.assertEqual([int(parada['dice']['pide']) for parada in self.paradas], list(PIDEN))

    def test_las_que_piden_estrellas_nacen_cerradas(self):
        """Así la página no las pinta abiertas un instante antes de que el portal lea la partida."""
        self.assertEqual(['cerrada' in parada['clases'] for parada in self.paradas], [pide > 0 for pide in PIDEN])

    def test_la_ultima_parada_es_la_del_guardian_con_su_retrato(self):
        *niveles, duelo = self.paradas
        self.assertIn('av-guardian', duelo['clases'])
        self.assertIn('<img src="img/tenderos22/arbol-retrato.webp"', duelo['dentro'])
        self.assertEqual(duelo['dice']['portada'], 'img/duelo.webp')
        for numero, parada in enumerate(niveles, start=1):
            self.assertNotIn('av-guardian', parada['clases'])
            self.assertIn('<b>%d</b>' % numero, parada['dentro'])

    def test_todas_llevan_su_candado_y_el_hueco_de_sus_estrellas(self):
        for parada in self.paradas:
            self.assertIn('<i class="av-candado" aria-hidden="true"></i><span class="av-estrellas" aria-hidden="true"></span>', parada['dentro'])

    def test_un_sendero_con_otro_numero_de_paradas_que_de_niveles_avisa(self):
        with self.assertRaisesRegex(ValueError, '9 paradas y la Aventura 10 niveles'):
            aventura.arma_el_sendero(AVENTURA, {**SENDERO, 'paradas': SENDERO['paradas'][:9]}, DE_CADA_NIVEL)


class LaPaginaDeLaAventura(unittest.TestCase):
    def setUp(self):
        self.pagina = aventura.arma_la_pagina(MOLDE, cambios.recurso('pagina.html'), 'isla', AVENTURA, PREMIOS, SENDERO, DE_CADA_NIVEL)

    def test_lleva_su_titulo_y_su_descripcion(self):
        self.assertIn('<title>Aventura del Centro de Mitopía · Mitopía</title>', self.pagina)
        self.assertIn('<meta name="description" content="Diez niveles por el Centro de Mitopía">', self.pagina)
        self.assertIn('<h1>Aventura del Centro de Mitopía</h1>', self.pagina)

    def test_el_portal_la_reconoce_como_la_aventura_de_esa_tierra(self):
        self.assertIn('<body class="tema-isla tema-emb-estrella" data-pagina="aventura" data-id="isla">', self.pagina)

    def test_conserva_el_marco_y_los_archivos_con_huella_del_molde(self):
        for parte in ('<link rel="stylesheet" href="portal.401d75d6.css">', '<div id="aviso" class="aviso" role="status" hidden></div>',
                      '<footer id="pie"></footer>', '<script src="portal.js"></script>'):
            self.assertIn(parte, self.pagina)

    def test_no_se_trae_el_contenido_del_juego_que_sirvio_de_molde(self):
        self.assertNotIn('portada-juego', self.pagina)
        self.assertNotIn('<span aria-current="page">Vuelo de hadas</span>', self.pagina)

    def test_no_queda_ningun_hueco_sin_llenar(self):
        self.assertIsNone(re.search(r'<!--[a-z0-9-]+-->', self.pagina))

    def test_los_premios_y_el_guardian_van_escritos_para_el_portal_y_para_quien_lee(self):
        self.assertIn('<div id="aventura" class="av" data-guardian="Monedita" data-por-estrella="1000" data-por-guardian="10000">', self.pagina)
        self.assertIn('Cada estrella nueva vale 1,000 Mitopuntos, y vencer a Monedita por primera vez, 10,000 más.', self.pagina)
        self.assertIn('0 de 30 estrellas', self.pagina)

    def test_vuelve_al_mapa_de_su_tierra(self):
        self.assertIn('<a class="volver" href="isla.html" aria-label="Volver">', self.pagina)

    def test_tiene_una_vez_cada_hueco_que_llena_el_portal(self):
        buscados = set(_BUSCA_POR_ID.findall(MODULO_DEL_PORTAL))
        self.assertGreaterEqual(len(buscados), 12, 'la prueba ya no reconoce cómo busca el módulo')
        for hueco in sorted(buscados):
            self.assertEqual(self.pagina.count('id="%s"' % hueco), 1, hueco)

    def test_lo_que_el_portal_busca_dentro_de_la_caja_esta_dentro_de_la_caja(self):
        caja = _el_div_que_abre_en(self.pagina, self.pagina.index('<div id="aventura"'))
        dentro = set(_BUSCA_EN_LA_CAJA.findall(MODULO_DEL_PORTAL))
        self.assertGreaterEqual(len(dentro), 6, 'la prueba ya no reconoce cómo busca el módulo')
        for hueco in sorted(dentro):
            self.assertIn('id="%s"' % hueco, caja, hueco + ' se busca dentro de #aventura y la página lo tiene fuera')

    def test_el_juego_no_se_ve_hasta_que_se_pulsa_jugar(self):
        self.assertIn('<div class="applet" id="av-marco" hidden>', self.pagina)

    def test_queda_bien_cerrada(self):
        for etiqueta in ('div', 'p', 'button', 'nav', 'svg', 'main'):
            self.assertEqual(len(re.findall(r'<%s[\s>]' % etiqueta, self.pagina)), self.pagina.count('</%s>' % etiqueta), etiqueta)


class LasEntradas(unittest.TestCase):
    HUECOS = {'nombre': 'Aventura del Centro de Mitopía', 'guardian': 'Monedita', 'cuantos': '10', 'pagina': 'aventura-isla.html'}

    def setUp(self):
        self.entrada = aventura.llena(cambios.recurso('entrada.html'), self.HUECOS)
        self.recuadro = aventura.llena(cambios.recurso('salon.html'), {**self.HUECOS, 'tierra': 'Centro de Mitopía', 'mapa-chico': 'img/isla-480.webp'}).strip('\n')

    def test_el_boton_del_mapa_queda_arriba_del_de_su_puesto(self):
        mapa = aventura.pon_la_entrada_del_mapa(MAPA, self.entrada)
        self.assertLess(mapa.index('</nav>'), mapa.index('href="aventura-isla.html"'))
        self.assertLess(mapa.index('href="aventura-isla.html"'), mapa.index('<p class="puesto243">'))
        self.assertIn('<div class="mapa isla-m" data-vivo="isla"></div>', mapa)

    def test_volver_a_correr_el_paso_deja_un_solo_boton_en_el_mapa(self):
        una_vez = aventura.pon_la_entrada_del_mapa(MAPA, self.entrada)
        self.assertEqual(aventura.pon_la_entrada_del_mapa(una_vez, self.entrada), una_vez)
        self.assertEqual(una_vez.count('class="av-entrada"'), 1)

    def test_el_recuadro_del_salon_queda_entre_la_escalada_y_la_lista_de_juegos(self):
        salon = aventura.pon_el_recuadro_del_salon(SALON, self.recuadro)
        self.assertLess(salon.index('<!--/escalada260-->'), salon.index('destacado-aventura'))
        self.assertLess(salon.index('destacado-aventura'), salon.index('tal-leyenda'))
        self.assertEqual(salon.count('href="aventura-isla.html"'), 2)      # la imagen y el botón

    def test_volver_a_correr_el_paso_deja_los_mismos_recuadros(self):
        dos_tierras = self.recuadro + self.recuadro.replace('aventura-isla', 'aventura-aurora')
        una_vez = aventura.pon_el_recuadro_del_salon(SALON, dos_tierras)
        self.assertEqual(aventura.pon_el_recuadro_del_salon(una_vez, dos_tierras), una_vez)
        self.assertEqual(una_vez.count('destacado-aventura'), 2)


class LaAventuraEnElPortal(unittest.TestCase):
    def setUp(self):
        self.portal = aventura.cambia_el_portal(PORTAL)

    def test_el_modulo_queda_definido_antes_de_la_interfaz_publica(self):
        for funcion in ('function $aventuraAvance(', 'function $aventura()'):
            self.assertLess(self.portal.index(funcion), self.portal.index('window.MITOPIA_CLASICA='))

    def test_la_pagina_de_una_aventura_tiene_quien_la_atienda(self):
        self.assertIn('M.aventura=function(){$aventura().pagina(A)},M.juego=function(){', self.portal)

    def test_la_aventura_se_ve_sin_cuenta(self):
        self.assertIn('juegos:1,juego:1,aventura:1};function ee(){', self.portal)

    def test_la_visita_presta_su_criatura_de_muestra_y_su_invitacion(self):
        self.assertIn('    invita: invita,\n    mitpet: mitpetDeMuestra,\n', self.portal)
        modulo = cambios.recurso('aventura.portal.js')
        self.assertIn('$visita().mitpet()', modulo)
        self.assertIn('$visita().invita(', modulo)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        self.assertEqual(aventura.cambia_el_portal(self.portal), self.portal)

    def test_si_el_portal_no_trae_lo_esperado_el_paso_dice_cual_cambio_fallo(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'sin cuenta'):
            aventura.cambia_el_portal(PORTAL.replace('juegos:1,juego:1}', 'juegos:1}'))


class LosSenderosDelSitio(unittest.TestCase):
    """Lo que dice datos/senderos.json, contra la tabla de niveles y contra el sitio."""
    # En un celular el mapa se ve a un tercio de su tamaño y una parada mide 40 px de pantalla, con su renglón de
    # estrellas colgando 21 px más abajo (aventura.css). En px del mapa, eso es lo que hay que dejar libre a cada lado.
    ORILLA = 60                  # medio lado de una parada
    ORILLA_DE_ABAJO = 123        # medio lado más las estrellas: más abajo, el borde del mapa las corta
    SEPARACION = 130             # px del mapa: más juntas se enciman en un celular, donde el mapa mide un tercio

    def test_cada_tierra_con_aventura_tiene_su_sendero_y_al_reves(self):
        self.assertEqual(sorted(SENDEROS), sorted(AVENTURAS['tierras']))

    def test_cada_sendero_tiene_una_parada_por_nivel_dentro_del_mapa(self):
        for tierra, sendero in SENDEROS.items():
            mapa = sendero['mapa']
            self.assertEqual(len(sendero['paradas']), len(AVENTURAS['tierras'][tierra]['niveles']), tierra)
            for x, y in sendero['paradas']:
                self.assertTrue(self.ORILLA <= x <= mapa['ancho'] - self.ORILLA, (tierra, x, y))
                self.assertTrue(self.ORILLA <= y <= mapa['alto'] - self.ORILLA_DE_ABAJO, (tierra, x, y))

    def test_las_paradas_no_se_enciman(self):
        for tierra, sendero in SENDEROS.items():
            paradas = sendero['paradas']
            for i, una in enumerate(paradas):
                for otra in paradas[i + 1:]:
                    self.assertGreaterEqual(math.dist(una, otra), self.SEPARACION, (tierra, una, otra))

    def test_todo_lo_que_usa_la_pagina_ya_esta_en_el_sitio(self):
        """La Aventura no trae dibujos nuevos: el mapa, el retrato del guardián y la portada del duelo son del sitio."""
        for tierra, sendero in SENDEROS.items():
            imagenes = [sendero['mapa']['imagen'], sendero['mapa']['chico'], sendero['portadaDelDuelo']['imagen'], AVENTURAS['tierras'][tierra]['guardian']['retrato']]
            imagenes += [parte.split()[0] for tamanos in (sendero['mapa']['tamanos'], sendero['portadaDelDuelo']['tamanos']) for parte in tamanos.split(', ')]
            for archivo in imagenes + [sendero['molde'], sendero['enElMapa']]:
                self.assertTrue(SITIO.existe(archivo), (tierra, archivo))

    def test_el_molde_es_una_pagina_de_juego_de_esa_tierra(self):
        for tierra, sendero in SENDEROS.items():
            self.assertIn(sendero['molde'], ['juego-%s.html' % nivel['juego'] for nivel in AVENTURAS['tierras'][tierra]['niveles']], tierra)


class LaNoticia(unittest.TestCase):
    """La noticia se escribe a mano: si la tabla de niveles cambia, tiene que cambiar con ella."""

    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')
        self.isla = AVENTURAS['tierras']['isla']

    def test_dice_cuantos_niveles_hay_y_quien_es_el_guardian(self):
        self.assertIn('%d niveles y un duelo con %s' % (len(self.isla['niveles']), self.isla['guardian']['nombre']), self.noticia)
        self.assertIn('un sendero de %d paradas' % len(self.isla['niveles']), self.noticia)

    def test_las_metas_que_pone_de_ejemplo_son_las_de_los_primeros_niveles(self):
        for nivel in self.isla['niveles'][:3]:
            self.assertIn('«%s»' % nivel['di'], self.noticia)

    def test_dice_los_premios_de_la_tabla(self):
        premios = AVENTURAS['premios']
        self.assertIn('Cada estrella nueva vale %s Mitopuntos' % aventura.con_comas(premios['porEstrella']), self.noticia)
        self.assertIn('por primera vez, %s más' % aventura.con_comas(premios['porGuardian']), self.noticia)
        self.assertIn('ganas hasta %d.' % aventura.ESTRELLAS_POR_NIVEL, self.noticia)

    def test_lleva_a_la_pagina_de_la_aventura(self):
        self.assertIn('href="%s"' % SENDEROS['isla']['pagina'], self.noticia)


class LasEstrellas(unittest.TestCase):
    def test_el_total_de_la_pagina_usa_las_estrellas_por_nivel_del_juego(self):
        with open(os.path.join(_HERRAMIENTAS, 'juegos3d', 'src', 'aventura', 'reglas.js'), encoding='utf-8') as archivo:
            del_juego = re.search(r'export const ESTRELLAS_POR_NIVEL = (\d+);', archivo.read())
        self.assertEqual(aventura.ESTRELLAS_POR_NIVEL, int(del_juego.group(1)))

    def test_los_mitopuntos_se_escriben_con_comas(self):
        self.assertEqual([aventura.con_comas(numero) for numero in (500, 1000, 10000)], ['500', '1,000', '10,000'])


if __name__ == '__main__':
    unittest.main()
