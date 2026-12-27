"""Los pasos que cambian portal.js, la portada y las hojas de estilo, sobre textos de muestra.

Cada paso debe caer donde se esperaba, poderse correr dos veces sin duplicar nada y, si el sitio ya no trae el texto
de partida, fallar diciendo qué cambio no encontró su lugar.
"""
import unittest

from comun import parches

from cambios import ANCLA_EN_EL_PORTAL, al_cargar, cabecera, instante, mirado, mudanza, portada, recurso

FINAL_DEL_PORTAL = ANCLA_EN_EL_PORTAL + 'ico:K};'


def lo_de_antes(cambios: tuple[parches.Cambio, ...]) -> str:
    """El texto que cada cambio exacto espera encontrar, uno tras otro."""
    return ''.join(viejo for _, viejo, _ in cambios)


def marcas(bloque: str) -> tuple[str, str]:
    return '/* %s */' % bloque, '/* fin %s */' % bloque


class PasoSobreElPortal:
    """Lo que debe cumplir todo paso que cambia portal.js. Cada prueba concreta dice su módulo y su portal de muestra."""
    paso = None
    PORTAL = ''
    FUNCIONES: tuple[str, ...] = ()

    def test_el_bloque_queda_antes_del_ancla_con_sus_funciones(self):
        portal = self.paso.cambia_el_portal(self.PORTAL)
        abre, cierra = marcas(self.paso.BLOQUE)
        self.assertEqual(portal.count(abre), 1)
        self.assertLess(portal.index(abre), portal.index(cierra))
        self.assertLess(portal.index(cierra), portal.index(ANCLA_EN_EL_PORTAL))
        bloque = portal[portal.index(abre):portal.index(cierra)]
        for funcion in self.FUNCIONES:
            self.assertIn('function %s(' % funcion, bloque)

    def test_correrlo_dos_veces_deja_lo_mismo(self):
        una_vez = self.paso.cambia_el_portal(self.PORTAL)
        self.assertEqual(self.paso.cambia_el_portal(una_vez), una_vez)

    def test_sin_el_ancla_falla_en_vez_de_adivinar(self):
        with self.assertRaises(parches.ParcheNoAplica):
            self.paso.cambia_el_portal(self.PORTAL.replace(ANCLA_EN_EL_PORTAL, ''))


class Cabecera(PasoSobreElPortal, unittest.TestCase):
    paso = cabecera
    PORTAL = 'var Fr=ee;' + lo_de_antes(cabecera.CAMBIOS_EN_EL_PORTAL) + FINAL_DEL_PORTAL
    FUNCIONES = ('$pestanasDeAbajo', '$menuCompleto', '$barraDeAbajoNoVa', '$barraDeAbajo')

    def test_la_barra_de_antes_deja_su_lugar_a_la_nueva(self):
        portal = cabecera.cambia_el_portal(self.PORTAL)
        self.assertIn('function Ar(){$barraDeAbajo()}', portal)
        self.assertNotIn('id="abre-menu" role="button"', portal[portal.index(marcas('cabecera')[1]):])

    def test_si_la_barra_de_antes_cambio_el_error_dice_cual(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'la barra de abajo'):
            cabecera.cambia_el_portal('function Ar(){otraCosa()}' + FINAL_DEL_PORTAL)

    def test_la_hoja_pierde_el_menu_largo_de_antes_y_gana_el_bloque(self):
        hoja = 'a{color:red}\n' + ''.join(cabecera.ESTILOS_DE_ANTES) + 'b{color:blue}\n'
        nueva = cabecera.cambia_la_hoja(hoja)
        for regla in cabecera.ESTILOS_DE_ANTES:
            self.assertNotIn(regla, nueva)
        self.assertIn('a{color:red}', nueva)
        self.assertEqual(nueva.count(marcas('cabecera')[0]), 1)
        self.assertEqual(cabecera.cambia_la_hoja(nueva), nueva)


class Portada(PasoSobreElPortal, unittest.TestCase):
    paso = portada
    PORTAL = lo_de_antes(portada.CAMBIOS_EN_EL_PORTAL) + FINAL_DEL_PORTAL
    FUNCIONES = ('$hoyTarjetas', '$hoySaludo', '$hoyEnMitopia', '$avisosPendientes', '$avisosDeHoy')
    INDEX = '<main><h1>Mitopía</h1>' + portada.EL_HERALDO + '<h2>Tu Heraldo de hoy</h2></div></main>'

    def test_las_misiones_del_dia_quedan_a_la_mano(self):
        self.assertIn('misiones:function(){var m=m236()', portada.cambia_el_portal(self.PORTAL))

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


class Mudanza(PasoSobreElPortal, unittest.TestCase):
    paso = mudanza
    PORTAL = (
        mudanza.ABRE_LOS_PASOS + 'var GS=[["Adopta tu primera criatura","…","adoptar.html","Ir a adoptar",function(){return c.pets.length>0}]];\n'
        + mudanza.CIERRA_LOS_PASOS + '"don-sabio";function revisa(){' + lo_de_antes(mudanza.CAMBIOS_EN_EL_PORTAL) + '}'
        + mudanza.ABRE_LA_TARJETA + 'function tarjetaSabio(){ponTarjeta("sabio236")}\n' + mudanza.CIERRA_LA_TARJETA
        + mudanza.ABRE_EL_RECORRIDO + 'if(_==="inicio"){abre("#recorrido")}}' + mudanza.CIERRA_EL_RECORRIDO + FINAL_DEL_PORTAL)
    FUNCIONES = ('$mudanzaGuion', '$mudanzaQueToca', '$mudanzaRegala', '$mudanzaTermina', '$mudanza')

    def test_los_seis_pasos_conservan_cuando_se_cumplen_y_toman_sus_textos_de_la_mudanza(self):
        portal = mudanza.cambia_el_portal(self.PORTAL)
        self.assertIn(mudanza.ABRE_LOS_PASOS + mudanza.PASOS_DE_LA_MUDANZA + mudanza.CIERRA_LOS_PASOS, portal)
        self.assertEqual(mudanza.PASOS_DE_LA_MUDANZA.count('function(){return'), 6)
        self.assertNotIn('"Ir a adoptar"', portal[portal.index(mudanza.ABRE_LOS_PASOS):])

    def test_la_tarjeta_de_don_sabio_y_el_recorrido_de_bienvenida_dejan_su_lugar(self):
        portal = mudanza.cambia_el_portal(self.PORTAL)
        self.assertIn('function tarjetaSabio(){}', portal)
        self.assertNotIn('sabio236', portal)
        self.assertIn('function Ir(){}var Fr=ee;', portal)
        self.assertNotIn('#recorrido', portal)

    def test_los_premios_no_cambian_solo_lo_que_dicen(self):
        portal = mudanza.cambia_el_portal(self.PORTAL)
        self.assertIn('c.coins+=2e3;fe(3,msg);avisa.apply(null,$mudanzaPremio(g.p-1,MP(2e3)))', portal)
        self.assertIn('avisa.apply(null,$mudanzaTermina(g,MP(1e4)))', portal)

    def test_si_la_guia_cambio_el_error_dice_que_parte(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'Primera hora guiada'):
            mudanza.cambia_el_portal(self.PORTAL.replace(mudanza.ABRE_LOS_PASOS, ''))


class Instante(PasoSobreElPortal, unittest.TestCase):
    paso = instante
    PORTAL = lo_de_antes(instante.CAMBIOS_EN_EL_PORTAL) + FINAL_DEL_PORTAL
    FUNCIONES = ('$marcoClave', '$marcoFirma', '$marcoFijo', '$paginaPorPreparar', '$enlaceQueLleva', '$mismoSalvoLaCuenta', '$paginasAlInstante')

    def test_queda_un_solo_preparador_de_paginas(self):
        """Quien ya pedía la página al pasar por su enlace usa el preparador nuevo: cada página se pide una vez."""
        portal = instante.cambia_el_portal(self.PORTAL)
        self.assertIn('function yr(){var e=$alInstante.prepara;var n=', portal)
        self.assertNotIn('rel="prefetch"', portal)
        self.assertEqual(recurso('instante.portal.js').count('$paginasAlInstante()'), 2)      # donde se define y donde se crea la única

    def test_al_volver_de_una_accion_el_boton_se_reconoce_aunque_cambie_su_cuenta(self):
        """Primero por su texto exacto; si no aparece, el que está en su lugar, si solo cambió de cifras."""
        portal = instante.cambia_el_portal(self.PORTAL)
        self.assertLess(portal.index('firma246(e)===v.f'), portal.index('e=e||enSuLugar;if(e&&$mismoSalvoLaCuenta(v.f||"",firma246(e))'))

    def test_si_el_portal_ya_no_adelanta_como_antes_el_error_dice_cual(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'quien adelantaba la página siguiente'):
            instante.cambia_el_portal('function yr(){}' + FINAL_DEL_PORTAL)

    def test_no_dibuja_la_pagina_siguiente_por_adelantado(self):
        """Cada página cuenta su visita y ejecuta su acción al cargar: solo se baja, nunca se dibuja antes de tiempo."""
        for fuente in ('instante.portal.js', 'instante.pref.js'):
            self.assertNotIn('prerender', recurso(fuente))
            self.assertNotIn('speculationrules', recurso(fuente))

    def test_la_pagina_y_el_arranque_usan_la_misma_llave_para_el_marco(self):
        for fuente in ('instante.portal.js', 'instante.pref.js'):
            self.assertIn('"mitopia_marco"', recurso(fuente))
            self.assertIn('"mitopia_sesion"', recurso(fuente))


class LoMirado(PasoSobreElPortal, unittest.TestCase):
    """Lo que se anota con solo mirar una página: un solo lugar en la partida, y fuera de la huella de la nube."""
    paso = mirado
    PORTAL = FINAL_DEL_PORTAL
    FUNCIONES = ('$loMirado',)

    HUELLA = 'if (c.clasico) { delete c.clasico.visitas; delete c.clasico.visReg; }'

    def test_la_nube_no_lo_cuenta_como_un_cambio_de_la_partida(self):
        nube = mirado.cambia_la_nube(self.HUELLA)
        self.assertIn('delete c.clasico.mirado; delete c.clasico.visitas;', nube)
        self.assertEqual(mirado.cambia_la_nube(nube), nube)

    def test_si_la_huella_de_la_nube_cambio_el_error_lo_dice(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'huella'):
            mirado.cambia_la_nube('function huella(S){}')

    def test_la_portada_y_la_mudanza_anotan_ahi_y_en_ningun_otro_lado(self):
        self.assertIn('$loMirado(c).aventura = A', recurso('portada.portal.js'))
        self.assertIn('$loMirado(c).festejo = toca.sigue', recurso('mudanza.portal.js'))


class LosBloques(unittest.TestCase):
    def test_el_arranque_espera_a_que_la_pagina_este_pintada_y_no_tumba_el_portal_si_falla(self):
        arranque = al_cargar('$algo().empieza()')
        self.assertIn('DOMContentLoaded', arranque)
        self.assertIn('try{$algo().empieza()}catch(e){console.error(e)}', arranque)

    def test_cada_fuente_dice_de_donde_viene(self):
        for fuente in ('cabecera.portal.js', 'portada.portal.js', 'avisos.portal.js', 'avisos.sw.js', 'mudanza.portal.js',
                       'instante.portal.js', 'instante.pref.js'):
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
