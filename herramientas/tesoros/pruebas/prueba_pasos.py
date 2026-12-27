"""Los pasos de la herramienta de los tesoros sobre textos de muestra: el bloque del portal, las páginas, las entradas
y el cierre. Lo que debe coincidir entre archivos (qué módulos pide cada página, qué páginas existen, qué versión se
cierra) se revisa aquí contra los archivos de verdad."""
import os
import re
import unittest

from comun import parches
from pasos import cierre

import cambios
from cambios import modulos, paginas

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(cambios.CARPETA))
CATALOGO = 'datos-obj.b6dae286.js'

# Lo que portal.js trae en los lugares que toca el paso «modulos», con lo justo alrededor.
PORTAL = (
    'function vuelve(t,e,d,msg){t.needs&&(t.needs.f=de((t.needs.f|0)+20,0,100));sumaVin(t,d[6],msg);fe(4,msg);'
    'Te({titulo:"¡Volvió!",texto:"Trajo: "+out.join(", ")+".","")});}'
    'window.MITOPIA_V237={gustos:gustos,nivelDeVinculo:function(t){return nivelVin(t.vin|0)+1}};'
    'M.mochila=function(){a.innerHTML="<p>Son piezas de colección para comerciar: ponlas a la venta en tu tienda o cámbialas en un trueque.</p>"};\n'
    'var listo=function(){var esp=[];h.__cat&&typeof h.__cat.then==="function"&&'
    'esp.push(h.__cat.then(function(){return new Promise(function(r){setTimeout(r,0)})}));Promise.all(esp).then(quieto,quieto)};\n'
    '(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{var paisaje=$paisaje();'
    'paisaje.empieza()}catch(e){}});\n')

# Una página como las del sitio: de ella las páginas nuevas toman el marco y los archivos con huella.
MOLDE = (
    '<!DOCTYPE html>\n<html lang="es-MX">\n<head>\n<title>Expediciones · Mitopía</title>\n'
    '<meta name="description" content="Manda a tu Mitpet de viaje">\n'
    '<meta property="og:title" content="Expediciones · Mitopía"><meta property="og:description" content="Manda a tu Mitpet de viaje">\n'
    '<link rel="stylesheet" href="portal.401d75d6.css">\n<link rel="stylesheet" href="pieles.css">\n</head>\n'
    '<body class="tema-isla" data-pagina="expediciones" data-id="">\n<main id="contenido" tabindex="-1">\n'
    '<div id="aviso" class="aviso" role="status" hidden></div>\n'
    '<div class="titulo-pag"><h1>Expediciones</h1></div><div id="exp-dyn">los viajes</div>\n'
    '</main>\n<footer id="pie"></footer>\n<script src="datos.62d30c79.js"></script>\n<script src="portal.js"></script>\n</body>\n</html>\n')

SALON = ('<div class="caja destacado-escalada"><h2>Escalada</h2></div><!--/escalada260-->'
         '<div class="caja destacado-aventura" id="aventuras"><h2>Aventuras</h2></div>')
ENTRADA_DE_MUESTRA = ('<div class="caja ts-destacado" id="duelo-de-tesoros">', '<!--/tesoros-duelo-->')

AYUDA = ('<div class="caja" id="medidor-de-hoy"><p>Es la cuenta de los Mitopuntos que los juegos te dan en un día, '
         'entre los 27 juegos del Salón y la Escalada del Gran Árbol. Lo ves, con su tope, en el Salón.</p>'
         '<p>El Cofre del Gran Tablero y las estrellas de las Aventuras se premian aparte: no lo llenan.</p></div><!--/medidor268-->')

DE_LAS_PAGINAS = cambios.dato('paginas')
NUEVAS = [pagina['archivo'] for pagina in DE_LAS_PAGINAS['paginas']]


def modulos_que_pide_el_bloque() -> dict[str, list[str]]:
    """Lo que dice ``DE_LA_PAGINA`` en el bloque del portal: { tipo de página: [módulos] }."""
    tabla = re.search(r'var DE_LA_PAGINA = \{(.*?)\};', cambios.recurso('arranque.portal.js'), re.S).group(1)
    return {tipo: re.findall(r'"(\w+)"', lista) for tipo, lista in re.findall(r'(\w+): \[([^\]]*)\]', tabla)}


def existe_en_el_sitio(archivo: str) -> bool:
    return archivo in NUEVAS or os.path.isfile(os.path.join(RAIZ_DEL_SITIO, archivo))


def enlaces_de(texto: str) -> set[str]:
    """Las páginas a las que lleva un trozo de HTML, sin el ancla."""
    return {enlace.split('#')[0] for enlace in re.findall(r'href="([^"#][^"]*)"', texto)}


class ElBloqueDelPortal(unittest.TestCase):
    def setUp(self):
        self.portal = modulos.cambia_el_portal(PORTAL, CATALOGO)

    def test_el_bloque_queda_antes_de_que_arranque_el_paisaje_sonoro(self):
        self.assertLess(self.portal.index('/* tesoros */'), self.portal.index('function $tesoros()'))
        self.assertLess(self.portal.index('/* fin tesoros */'), self.portal.index('var paisaje=$paisaje();'))

    def test_el_bloque_sabe_como_se_llama_hoy_el_catalogo_de_objetos(self):
        self.assertIn('var CATALOGO = "%s";' % CATALOGO, self.portal)
        self.assertNotIn(modulos.CATALOGO_EN_EL_BLOQUE, self.portal)

    def test_al_volver_de_una_expedicion_se_entrega_lo_que_dejo_la_maleta(self):
        self.assertIn('$tesorosAlVolver(t,e);sumaVin(t,d[6]+(e.vin|0),msg);', self.portal)
        self.assertIn('"Trajo: "+out.join(", ")+"."+(e.relato?" "+e.relato:""),"")', self.portal)

    def test_el_portal_publica_el_vinculo_y_las_duraciones_de_los_viajes(self):
        self.assertIn('sumaVinculo:sumaVin,duraciones:DUR};', self.portal)

    def test_la_mochila_dice_para_que_sirven_los_accesorios(self):
        self.assertIn('<a href="tesoros.html">Ver tus tesoros</a>', self.portal)
        self.assertNotIn('para comerciar: ponlas a la venta', self.portal)

    def test_la_pagina_espera_a_los_tesoros_para_mostrarse(self):
        """La espera va fuera de la condición del catálogo: cuenta también en las páginas que no lo piden."""
        self.assertIn('setTimeout(r,0)})}));esp.push($tesorosYaPintaron);Promise.all(esp).then(quieto,quieto)', self.portal)
        self.assertIn('var $tesorosYaPintaron = new Promise(', self.portal)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        self.assertEqual(modulos.cambia_el_portal(self.portal, CATALOGO), self.portal)

    def test_si_el_catalogo_cambia_de_nombre_el_bloque_se_renueva_donde_esta(self):
        renovado = modulos.cambia_el_portal(self.portal, 'datos-obj.0a1b2c3d.js')
        self.assertEqual(renovado.count('function $tesoros()'), 1)
        self.assertIn('var CATALOGO = "datos-obj.0a1b2c3d.js";', renovado)
        self.assertNotIn(CATALOGO, renovado)

    def test_si_el_portal_no_trae_lo_esperado_el_paso_dice_cual_cambio_fallo(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'la mochila dice para qué sirven'):
            modulos.cambia_el_portal(PORTAL.replace('piezas de colección para comerciar', 'otra cosa'), CATALOGO)

    def test_el_bloque_usa_el_medidor_del_dia_con_los_nombres_que_tiene_en_la_v268(self):
        """El premio diario del Duelo entra al medidor de la v26.8: si allá cambian de nombre, aquí se sabe."""
        medidor = os.path.join(os.path.dirname(cambios.CARPETA), 'v268', 'recursos', 'medidor.portal.js')
        with open(medidor, encoding='utf-8') as fuente:
            del_medidor = fuente.read()
        for nombre in ('function $medidorCuentas(reglas)', 'function $topeDelDia()'):
            self.assertIn(nombre, del_medidor)
            self.assertIn(nombre.split(' ')[1].split('(')[0] + '(', modulos.el_bloque(CATALOGO))


class LosModulos(unittest.TestCase):
    def setUp(self):
        self.archivos = set(modulos._los_modulos())
        self.pedidos = modulos_que_pide_el_bloque()

    def test_van_la_base_y_la_hoja_de_estilos(self):
        self.assertLessEqual({'base.js', 'tesoros.css'}, self.archivos)

    def test_cada_modulo_que_pide_una_pagina_existe(self):
        self.assertTrue(self.pedidos)
        for tipo, nombres in self.pedidos.items():
            for nombre in nombres:
                self.assertIn(nombre + '.js', self.archivos, 'la página «%s» pide un módulo que no está' % tipo)

    def test_ningun_modulo_se_queda_sin_que_alguien_lo_pida(self):
        pedidos = {nombre + '.js' for nombres in self.pedidos.values() for nombre in nombres}
        self.assertEqual(self.archivos - pedidos, {'base.js', 'tesoros.css'})


class LasPaginasNuevas(unittest.TestCase):
    def arma(self, de_la_pagina: dict) -> str:
        return paginas.arma_la_pagina(MOLDE, cambios.recurso('pagina.html'), de_la_pagina, DE_LAS_PAGINAS['ir_a'], CATALOGO)

    def test_son_cuatro_y_cada_una_tiene_quien_la_pinte(self):
        self.assertEqual(NUEVAS, ['tesoros.html', 'resonancias.html', 'duelo.html', 'botellas.html'])
        pedidos = modulos_que_pide_el_bloque()
        for pagina in DE_LAS_PAGINAS['paginas']:
            self.assertIn(pagina['tipo'], pedidos, 'ningún módulo pinta «%s»' % pagina['archivo'])
            self.assertEqual(pagina['archivo'], pagina['tipo'] + '.html')

    def test_cada_una_lleva_su_titulo_su_tipo_y_el_hueco_que_llena_su_modulo(self):
        for de_la_pagina in DE_LAS_PAGINAS['paginas']:
            with self.subTest(de_la_pagina['archivo']):
                pagina = self.arma(de_la_pagina)
                self.assertIn('<title>%s · Mitopía</title>' % de_la_pagina['titulo'], pagina)
                self.assertIn('<meta name="description" content="%s">' % de_la_pagina['descripcion'], pagina)
                self.assertIn('data-pagina="%s" data-id=""' % de_la_pagina['tipo'], pagina)
                self.assertIn('<h1>%s</h1>' % de_la_pagina['titulo'], pagina)
                self.assertEqual(pagina.count('<div id="%s-dyn">' % de_la_pagina['tipo']), 1)
                self.assertIsNone(re.search(r'\{\w+\}', pagina), 'quedó un hueco sin llenar')

    def test_no_se_traen_el_contenido_de_la_pagina_que_sirvio_de_molde(self):
        pagina = self.arma(DE_LAS_PAGINAS['paginas'][0])
        self.assertNotIn('exp-dyn', pagina)
        self.assertNotIn('Expediciones · Mitopía', pagina)

    def test_conservan_el_marco_del_molde_y_suman_la_hoja_y_el_catalogo(self):
        pagina = self.arma(DE_LAS_PAGINAS['paginas'][0])
        self.assertIn('<link rel="stylesheet" href="portal.401d75d6.css">', pagina)
        self.assertLess(pagina.index('href="pieles.css"'), pagina.index(paginas.HOJA))
        self.assertLess(pagina.index('<script src="%s"></script>' % CATALOGO), pagina.index(paginas.GUION_DEL_PORTAL))
        self.assertTrue(pagina.endswith('</body>\n</html>\n'))

    def test_el_ir_a_marca_la_pagina_en_la_que_estas(self):
        pagina = self.arma(DE_LAS_PAGINAS['paginas'][2])
        self.assertIn('<a href="duelo.html" aria-current="page">Duelo de tesoros</a>', pagina)
        self.assertEqual(pagina.count('aria-current="page"'), 2, 'la del «Ir a» y la de las migas')

    def test_todo_a_lo_que_llevan_existe(self):
        for de_la_pagina in DE_LAS_PAGINAS['paginas']:
            for enlace in enlaces_de(self.arma(de_la_pagina).split('<div id="aviso"')[1]):
                self.assertTrue(existe_en_el_sitio(enlace), '%s lleva a %s, que no existe' % (de_la_pagina['archivo'], enlace))

    def test_las_paginas_que_ya_existian_y_usan_los_tesoros_existen(self):
        for archivo in DE_LAS_PAGINAS['con_hoja'] + DE_LAS_PAGINAS['con_catalogo'] + [DE_LAS_PAGINAS['molde']]:
            self.assertTrue(os.path.isfile(os.path.join(RAIZ_DEL_SITIO, archivo)), archivo)


class LaHojaYElCatalogo(unittest.TestCase):
    def test_la_hoja_va_despues_de_las_pieles_y_una_sola_vez(self):
        pagina = paginas.con_hoja(MOLDE)
        self.assertIn(paginas.ANTES_DE_LA_HOJA + paginas.HOJA, pagina)
        self.assertEqual(paginas.con_hoja(pagina), pagina)

    def test_el_catalogo_va_antes_del_portal_y_una_sola_vez(self):
        pagina = paginas.con_catalogo(MOLDE, CATALOGO)
        self.assertIn('<script src="%s"></script>\n%s' % (CATALOGO, paginas.GUION_DEL_PORTAL), pagina)
        self.assertEqual(paginas.con_catalogo(pagina, CATALOGO), pagina)

    def test_si_el_catalogo_cambio_de_nombre_la_pagina_pide_el_de_hoy(self):
        pagina = paginas.con_catalogo(paginas.con_catalogo(MOLDE, 'datos-obj.0a1b2c3d.js'), CATALOGO)
        self.assertEqual(pagina.count('<script src="datos-obj.'), 1)
        self.assertIn('<script src="%s"></script>' % CATALOGO, pagina)

    def test_el_guion_de_los_datos_generales_no_se_confunde_con_el_catalogo(self):
        self.assertIn('<script src="datos.62d30c79.js"></script>', paginas.con_catalogo(MOLDE, CATALOGO))


class LasEntradas(unittest.TestCase):
    ANCLA = '<div class="caja destacado-aventura" id="aventuras">'

    def pon(self, pagina: str, texto: str) -> str:
        abre, cierra = ENTRADA_DE_MUESTRA
        return paginas.con_entrada(pagina, paginas.ANTES, self.ANCLA, abre + texto + cierra, abre, cierra)

    def test_la_entrada_queda_pegada_antes_de_su_ancla(self):
        salon = self.pon(SALON, 'Duelo')
        self.assertIn('<!--/escalada260-->%sDuelo%s%s' % (ENTRADA_DE_MUESTRA[0], ENTRADA_DE_MUESTRA[1], self.ANCLA), salon)

    def test_volver_a_correr_el_paso_deja_una_sola(self):
        salon = self.pon(SALON, 'Duelo')
        self.assertEqual(self.pon(salon, 'Duelo'), salon)

    def test_si_el_texto_cambio_la_entrada_se_renueva_en_su_lugar(self):
        salon = self.pon(self.pon(SALON, 'Duelo de ayer'), 'Duelo de hoy')
        self.assertEqual(salon.count(ENTRADA_DE_MUESTRA[0]), 1)
        self.assertNotIn('Duelo de ayer', salon)
        self.assertLess(salon.index('Duelo de hoy'), salon.index(self.ANCLA))

    def test_una_entrada_sin_sus_marcas_no_se_pone(self):
        with self.assertRaises(parches.ParcheNoAplica):
            paginas.con_entrada(SALON, paginas.ANTES, self.ANCLA, '<p>sin marcas</p>', *ENTRADA_DE_MUESTRA)

    def test_las_entradas_de_verdad_traen_sus_marcas_y_llevan_a_paginas_que_existen(self):
        for archivo, que_es, _, _, de_recurso, abre, cierra in paginas.ENTRADAS:
            with self.subTest(que_es):
                entrada = cambios.recurso(de_recurso).strip('\n')
                self.assertTrue(entrada.startswith(abre) and entrada.endswith(cierra))
                self.assertTrue(existe_en_el_sitio(archivo))
                for enlace in enlaces_de(entrada):
                    self.assertTrue(existe_en_el_sitio(enlace), '%s lleva a %s, que no existe' % (de_recurso, enlace))

    def test_la_entrada_del_salon_dice_de_cuantas_cartas_es_el_mazo(self):
        """El texto se escribe a mano: si el mazo cambia de tamaño en duelo.js, tiene que cambiar con él."""
        mazo = int(re.search(r'const MAZO = (\d+)', modulos._los_modulos()['duelo.js']).group(1))
        self.assertEqual(mazo, 6)
        self.assertIn('Arma un mazo de seis', cambios.recurso('entrada-juegos.html'))
        self.assertIn('Arma un mazo de seis', cambios.recurso('noticia.html'))

    def test_los_enlaces_sueltos_se_ponen_una_vez_y_llevan_a_paginas_que_existen(self):
        for archivo, que_es, donde, ancla, nuevo in paginas.ENLACES:
            with self.subTest(que_es):
                pagina = paginas._pon_junto('<ul>%s</ul>' % ancla, donde, ancla, nuevo)
                self.assertEqual(pagina, '<ul>%s%s</ul>' % (ancla, nuevo))
                self.assertEqual(paginas._pon_junto(pagina, donde, ancla, nuevo), pagina)
                self.assertTrue(existe_en_el_sitio(archivo))
                for enlace in enlaces_de(nuevo):
                    self.assertTrue(existe_en_el_sitio(enlace), '%s lleva a %s, que no existe' % (que_es, enlace))


class LaAyudaDelMedidor(unittest.TestCase):
    def setUp(self):
        self.ayuda = parches.aplica_cambios(AYUDA, paginas.EN_LA_AYUDA_DEL_MEDIDOR)

    def test_dice_que_las_victorias_repetidas_del_duelo_llenan_el_medidor(self):
        self.assertIn('la Escalada del Gran Árbol y las victorias repetidas del Duelo de tesoros. Lo ves', self.ayuda)

    def test_dice_que_el_premio_de_la_primera_vez_se_paga_aparte(self):
        self.assertIn('y el premio por vencer por primera vez a cada rival del Duelo de tesoros se premian aparte: no lo llenan.', self.ayuda)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        self.assertEqual(parches.aplica_cambios(self.ayuda, paginas.EN_LA_AYUDA_DEL_MEDIDOR), self.ayuda)

    def test_parte_del_texto_que_la_v268_pone_en_la_ayuda(self):
        with open(os.path.join(os.path.dirname(cambios.CARPETA), 'v268', 'recursos', 'ayuda.html'), encoding='utf-8') as fuente:
            de_la_v268 = fuente.read()
        for _, viejo, _ in paginas.EN_LA_AYUDA_DEL_MEDIDOR:
            self.assertEqual(de_la_v268.count(viejo), 1, viejo)


class ElCierre(unittest.TestCase):
    def setUp(self):
        self.de_la_version = cambios.dato('version')
        self.noticia = cambios.recurso('noticia.html')

    def test_cierra_la_26_9(self):
        self.assertEqual(self.de_la_version['version'], '26.9')

    def test_las_reglas_del_servidor_llevan_el_numero_de_la_version(self):
        self.assertTrue(os.path.isfile(os.path.join(RAIZ_DEL_SITIO, 'supabase', 'v%s-botellas.sql' % self.de_la_version['version'])))

    def test_la_copia_sin_conexion_guarda_los_modulos_y_las_paginas_nuevas(self):
        al_manifiesto = self.de_la_version['al_manifiesto']
        self.assertIn(modulos.CARPETA_EN_EL_SITIO + '/*', al_manifiesto)
        for archivo in NUEVAS:
            self.assertIn(archivo, al_manifiesto)

    def test_la_noticia_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, self.de_la_version['version'], '2026-12-28', '09:30')
        self.assertIn('id="n26-9"', llena)
        self.assertIn('<time data-fecha="2026-12-28">2026-12-28</time> a las 09:30 HM', llena)
        self.assertIsNone(re.search(r'\{\w+\}', llena), 'quedó un hueco sin llenar')

    def test_la_noticia_cuenta_los_seis_usos_y_lleva_a_paginas_que_existen(self):
        for uso in ('La maleta de expedición', 'Los sueños de tu Mitpet', 'Cada objeto despierta en un lugar', 'Duelo de tesoros',
                    'Botellas al mar y cápsulas del tiempo', 'Objetos con historia'):
            self.assertIn('<b>%s.</b>' % uso, self.noticia)
        for enlace in enlaces_de(self.noticia):
            self.assertTrue(existe_en_el_sitio(enlace), 'la noticia lleva a %s, que no existe' % enlace)

    def test_el_retrato_de_la_noticia_existe(self):
        retrato = re.search(r'--hoja:url\(([^)]+)\)', self.noticia).group(1)
        self.assertTrue(os.path.isfile(os.path.join(RAIZ_DEL_SITIO, retrato)), retrato)


if __name__ == '__main__':
    unittest.main()
