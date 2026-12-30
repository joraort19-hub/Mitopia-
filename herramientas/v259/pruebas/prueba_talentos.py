import pathlib
import re
import unittest

from comun import parches, portal

import cambios
from cambios import talentos

TABLA = talentos.lee_la_tabla()
SITIO = pathlib.Path(__file__).resolve().parents[3]


PAGINA_DE_UN_JUEGO = ('<div class="applet"><div id="applet"></div></div>'
                      '<div class="dos"><div class="caja"><h2>Cómo se juega</h2><div class="in"></div></div></div>')
SALON = ('<p><a class="btn verde-b" href="juego-tablero.html">🎲 Jugar al Gran Tablero</a></p></div></div></div>'
         '<a class="tarjeta maquina" href="juego-trineo.html"><b>Trineo veloz</b><small class="premio-juego" data-j="trineo">&nbsp;</small></a>'
         '<a class="tarjeta maquina" href="juego-nado.html"><b>Nado entre corales</b><small class="premio-juego" data-j="nado">&nbsp;</small></a>')
REFUGIO = ('<p class="centro nota">Las criaturas llegan <b>bebés</b>: a los 2 días son jóvenes y al sexto día, adultas.</p>'
           '<a class="tarjeta cuna" href="adoptar.html?especie=aeris#adoptar-form" data-esp="aeris"><b>Aeris</b><small>Criatura de Mitopía</small></a>'
           '<a class="tarjeta cuna" href="adoptar.html?especie=burbu#adoptar-form" data-esp="burbu"><b>Burbu</b><small>Criatura de Mitopía</small></a>')
ENCICLOPEDIA = ('<a class="mp245" id="aeris" href="#aeris" data-busca="Aeris"><span class="mp245-arte"></span><span class="mp245-txt"><b>Aeris</b>'
                '<small>Dragoncito + Alas de pluma</small><span class="mp245-dia">Su día: 1 de enero</span></span>'
                '<span class="mp245-ver" aria-hidden="true">Ver ficha</span></a>')
NOMBRES = {especie: especie.capitalize() for especie in TABLA['especies']}


class LoQueQuedaEscritoEnLasPaginas(unittest.TestCase):
    def test_el_recuadro_dice_que_hace_el_talento_en_cada_nivel_y_quien_lo_tiene(self):
        recuadro = talentos.recuadro_del_juego(TABLA, 'trineo', NOMBRES)
        self.assertIn('Talento que conviene: Alas', recuadro)
        for nivel, texto in ((2, TABLA['juegos']['trineo']['efecto']), (4, TABLA['juegos']['trineo']['mejora'])):
            self.assertIn('<b>Vínculo nivel %d</b> · %s' % (nivel, texto), recuadro)
        con_alas = [especie for especie, suyo in TABLA['especies'].items() if suyo == 'alas']
        self.assertEqual(re.findall(r'especies\.html#([a-z]+)', recuadro), sorted(con_alas))

    def test_el_recuadro_va_antes_de_como_se_juega_y_se_renueva_sin_duplicarse(self):
        una_vez = talentos.pon_el_recuadro(PAGINA_DE_UN_JUEGO, talentos.recuadro_del_juego(TABLA, 'trineo', NOMBRES))
        self.assertLess(una_vez.index('id="talento-dyn"'), una_vez.index('Cómo se juega'))
        otra_vez = talentos.pon_el_recuadro(una_vez, talentos.recuadro_del_juego(TABLA, 'trineo', NOMBRES))
        self.assertEqual(otra_vez, una_vez)
        de_otro_juego = talentos.pon_el_recuadro(una_vez, talentos.recuadro_del_juego(TABLA, 'nado', NOMBRES))
        self.assertEqual(de_otro_juego.count(talentos.ABRE_EL_RECUADRO), 1)
        self.assertIn('Talento que conviene: Aletas', de_otro_juego)

    def test_cada_tarjeta_del_salon_lleva_el_talento_de_su_juego(self):
        salon = talentos.etiqueta_el_salon(SALON, TABLA)
        self.assertEqual(re.findall(r'<small class="tal-linea" data-j="([a-z]+)">.*?</span></small><small class="premio-juego" data-j="\1">', salon),
                         ['trineo', 'nado'])
        self.assertIn('Alas</span>', salon)
        self.assertIn('Aletas</span>', salon)
        self.assertEqual(salon.count('tal-leyenda'), 1)
        self.assertEqual(talentos.etiqueta_el_salon(salon, TABLA), salon)

    def test_cada_tarjeta_del_refugio_lleva_el_talento_de_su_especie(self):
        refugio = talentos.etiqueta_el_refugio(REFUGIO, TABLA)
        self.assertEqual(talentos.nombres_de_las_especies(refugio), {'aeris': 'Aeris', 'burbu': 'Burbu'})
        self.assertEqual(refugio.count('<small class="tal-linea">'), 2)
        self.assertRegex(refugio, r'data-esp="aeris">.*?Alas</span></small></a>')
        self.assertRegex(refugio, r'data-esp="burbu">.*?Aletas</span></small></a>')
        self.assertEqual(talentos.etiqueta_el_refugio(refugio, TABLA), refugio)

    def test_cada_tarjeta_de_la_enciclopedia_lleva_el_talento_despues_de_su_dia(self):
        enciclopedia = talentos.etiqueta_la_enciclopedia(ENCICLOPEDIA, TABLA)
        self.assertRegex(enciclopedia, r'Su día: 1 de enero</span><small class="tal-linea">.*?Alas</span></small></span><span class="mp245-ver"')
        self.assertEqual(talentos.etiqueta_la_enciclopedia(enciclopedia, TABLA), enciclopedia)

    def test_la_etiqueta_es_la_misma_que_escribe_el_portal(self):
        """`etiqueta` de herramientas/portal/src/mitpet/talentos.js arma lo mismo: si una cambia, cambia la otra."""
        modulo = portal.lee_el_modulo('mitpet/talentos.js')
        for trozo in ('<span class="tal-chip" style="--tal:', '<img class="tal-ico" src="', '" width="22" height="22" alt="">'):
            self.assertIn(trozo, modulo)
            self.assertIn(trozo, talentos.ETIQUETA)


class LosOtrosGuiones(unittest.TestCase):
    def test_los_cambios_se_pueden_volver_a_correr(self):
        """Cada cambio, aplicado sobre su propio resultado, lo deja igual."""
        for cambios_del_guion in (talentos.CAMBIOS_EN_LINEA, talentos.CAMBIOS_EN_JUGADORES, talentos.CAMBIOS_EN_EL_MANDO):
            for que_es, viejo, nuevo in cambios_del_guion:
                self.assertEqual(parches.reemplaza(nuevo, viejo, nuevo), nuevo, que_es)

    def test_la_marca_se_registra_con_su_talento(self):
        guion = parches.aplica_cambios('cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts })', talentos.CAMBIOS_EN_LINEA)
        self.assertIn('p_talento: typeof d.talento === "string" ? d.talento : ""', guion)


class DatosYRecursos(unittest.TestCase):
    def test_la_version_que_se_cierra_esta_en_los_datos(self):
        self.assertEqual(cambios.dato('version')['version'], '25.9')

    def test_los_juegos_y_los_iconos_entran_a_la_copia_sin_conexion(self):
        for patron in ('juegos3d/*', 'img/talentos/*'):
            self.assertIn(patron, cambios.dato('version')['al_manifiesto'])

    def test_la_noticia_trae_los_huecos_que_llena_el_cierre(self):
        noticia = cambios.recurso('noticia.html')
        for hueco in ('{id}', '{fecha}', '{hora}'):
            self.assertIn(hueco, noticia)

    def test_cada_talento_tiene_su_icono_en_el_sitio(self):
        for talento, ficha in TABLA['talentos'].items():
            self.assertEqual(ficha['icono'], 'img/talentos/%s.webp' % talento)
            self.assertTrue((SITIO / ficha['icono']).is_file())


if __name__ == '__main__':
    unittest.main()
