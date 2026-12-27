import re
import unittest

from comun import parches

import cambios
from cambios import talentos

TABLA = talentos.lee_la_tabla()

# Lo que portal.js trae en los lugares que toca el paso, con lo justo alrededor.
PORTAL = (
    'M.juegos=function(){x||$visita().salon();var a=c?c.clasico.premios[D()]||{}:{};},'
    'M.juego=function(){var a=p("#applet"),e=A;if(a){if(!x){$visita().juego(a,e);return}var t=3,'
    'r=function(){var i=c.clasico.records[e];wt("#record",i?q(i.p)+" puntos":"aún no tienes récord")};'
    'Jm(s.contentWindow,i,{tipo:"jugar",juego:e,pet:JSON.parse(JSON.stringify(i)),sonido:c.sound!==!1,musica:c.music!==!1});'
    'var j=c.clasico.records,L=!j[e]||g>j[e].p;L&&(j[e]={p:g,t:Date.now()});L&&g>0&&y.push("¡Nuevo récord personal!")}};'
    'M.criatura=function(){l=(t.paint?"x":"colores originales")+"</p>"+pr(t)};'
    'M.records=function(){s=i&&i.clasico&&i.clasico.records&&i.clasico.records[n];};'
    'var r=M.records;M.records=function(){r();w=E&&E.clasico&&E.clasico.records&&E.clasico.records[m];'
    'v.insertAdjacentHTML("afterbegin",k.length?"":Re("mono",4,"El podio está vacío. ¡Juega y sube al primer lugar!"))}};'
    'window.MITOPIA_V237={gustos:function(i){return c&&c.pets[i]&&gustos(c.pets[i])}};'
    "h1='<p>según qué tan cerca estés de la mejor marca de la semana.</p>';"
    'ts=\'<select class="sel239"></select></label></p><div class="ts239"></div>\';'
    'var sel=p(".sel239",e),out=p(".ts239",e),pinta=function(){llama("tabla_semanal",{p_juego:sel.value}).then(function(d){'
    'out.innerHTML=\'<p class="vacio">Nadie ha jugado \'+b(NOMJ[sel.value])+\' esta semana.</p>\'})};'
    'sel.addEventListener("change",pinta);pinta();'
    'H="Un <b>reto</b> es invitar a alguien a superar tu marca en un juego: si lo logra gana.";'
    'F="La meta es tu mejor marca (de la semana o de siempre). Hasta 5 retos al día.";'
    'window.MITOPIA_CLASICA={retrato:be,ico:K};'
)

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


class TalentosEnElPortal(unittest.TestCase):
    def setUp(self):
        self.portal = talentos.cambia_el_portal(PORTAL, TABLA)

    def test_el_modulo_queda_definido_antes_de_la_interfaz_publica(self):
        self.assertLess(self.portal.index('function $talentos()'), self.portal.index('window.MITOPIA_CLASICA='))

    def test_el_modulo_lleva_la_tabla_y_no_el_hueco(self):
        self.assertNotIn(talentos.HUECO_DE_LA_TABLA, self.portal)
        self.assertIn('"aeris":"alas"', self.portal)
        self.assertIn('"trineo":{"talento":"alas"}', self.portal)

    def test_al_portal_no_viajan_los_textos_de_cada_juego(self):
        """Ya van escritos en la página de cada juego: repetirlos solo engordaría portal.js."""
        self.assertNotIn(TABLA['juegos']['trineo']['efecto'], self.portal)

    def test_el_mensaje_jugar_lleva_el_vinculo_y_si_se_entra_sin_talento(self):
        self.assertIn('musica:c.music!==!1},$talentos().alJugar(i)))', self.portal)

    def test_el_record_se_guarda_y_se_muestra_por_categoria(self):
        self.assertIn('var j=$talentos().marcasDeLaPartida(l.talento),', self.portal)
        self.assertIn('wt("#record",$talentos().recordDe(e))', self.portal)

    def test_el_salon_de_la_fama_lee_la_categoria_en_la_tabla_y_en_el_podio(self):
        self.assertEqual(self.portal.count('$talentos().marcasDelSalon('), 2)
        self.assertNotIn('clasico.records[n]', self.portal)
        self.assertNotIn('clasico.records[m]', self.portal)

    def test_las_tablas_de_la_semana_piden_la_categoria_elegida(self):
        self.assertIn('llama("tabla_semanal",{p_juego:sel.value,p_con_talento:cat.value==="1"})', self.portal)
        self.assertIn('cat.addEventListener("change",pinta)', self.portal)

    def test_el_vinculo_se_puede_consultar_desde_fuera_de_su_modulo(self):
        self.assertIn('nivelDeVinculo:function(t){return nivelVin(t.vin|0)+1}', self.portal)

    def test_correr_dos_veces_deja_lo_mismo(self):
        self.assertEqual(talentos.cambia_el_portal(self.portal, TABLA), self.portal)

    def test_si_el_portal_cambio_de_forma_el_error_dice_que_cambio_no_entro(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'ficha de la criatura: su talento'):
            talentos.cambia_el_portal(PORTAL.replace('"colores originales")+"</p>"+pr(t)', '"colores originales")+pr(t)'), TABLA)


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
        """`etiqueta` de recursos/talentos.portal.js arma lo mismo: si una cambia, cambia la otra."""
        modulo = cambios.recurso('talentos.portal.js')
        for trozo in ('<span class="tal-chip" style="--tal:', '<img class="tal-ico" src="', '" width="18" height="18" alt="">'):
            self.assertIn(trozo, modulo)
            self.assertIn(trozo, talentos.ETIQUETA)


class LosOtrosGuiones(unittest.TestCase):
    def test_los_cambios_se_pueden_volver_a_correr(self):
        """Cada cambio, aplicado sobre su propio resultado, lo deja igual."""
        for cambios_del_guion in (talentos.CAMBIOS_EN_EL_PORTAL, talentos.CAMBIOS_EN_LINEA, talentos.CAMBIOS_EN_JUGADORES, talentos.CAMBIOS_EN_EL_MANDO):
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

    def test_cada_talento_tiene_su_icono_en_los_recursos(self):
        for talento, ficha in TABLA['talentos'].items():
            self.assertEqual(ficha['icono'], 'img/talentos/%s.svg' % talento)
            self.assertIn('<svg', cambios.recurso('talentos/%s.svg' % talento))

    def test_el_codigo_de_los_talentos_es_una_sola_funcion(self):
        """Va al nivel principal de portal.js: fuera de ``$talentos`` no puede quedar nada suelto."""
        codigo = cambios.recurso('talentos.portal.js')
        renglones = codigo[codigo.index('*/') + 2:].strip().splitlines()
        self.assertEqual(renglones[0], 'function $talentos() {')
        self.assertEqual(renglones[-1], '}')
        self.assertEqual([renglon for renglon in renglones[1:-1] if renglon.strip() and not renglon.startswith('  ')], [])


if __name__ == '__main__':
    unittest.main()
