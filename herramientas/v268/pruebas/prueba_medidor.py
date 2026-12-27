"""El paso «medidor»: sus cambios sobre textos de muestra y lo que dejó en el sitio."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

import cambios
from cambios import medidor

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
REGLAS = cambios.dato('medidor')
MODULO_DEL_PORTAL = cambios.recurso('medidor.portal.js')
TIRA = medidor.la_tira()

# Lo que portal.js trae en los lugares que toca el paso, con lo justo alrededor.
PORTAL = (
    'M.juegos=function(){x||$visita().salon();$talentos().salon();var a=c?c.clasico.premios[D()]||{}:{};'
    'O(".premio-juego").forEach(function(e){var t=a[e.dataset.j]|0;e.textContent=x?t>=3?"✔ premios de hoy":3-t+" premios hoy":""})},'
    'M.juego=function(){var a=p("#applet"),e=A;if(a){$talentos().juego(e);'
    'var t=3,n=function(){return oe("premios")[e]|0},r=function(){wt("#premios-hoy",e==="tablero"?Tt():n()<t?'
    '"Te quedan <b>"+(t-n())+"</b> partidas con premio.":"Ya ganaste los premios de hoy. ¡Sigue jugando por diversión!");'
    'wt("#record",$talentos().recordDe(e))};r();'
    'addEventListener("message",function(d){var l=d.data||{};if(l.tipo==="listo"){Jm(s.contentWindow,i,Object.assign({tipo:"jugar",juego:e,'
    'musica:c.music!==!1},$talentos().alJugar(i))),s.focus()}'
    'if(l.tipo==="fin"&&l.juego===e){kt();var f=n(),g=Math.max(0,Math.floor(+l.puntos||0)),m=l.mitopuntos!=null?de(Math.floor(+l.mitopuntos||0),0,6e4):'
    'de(Math.floor(+l.monedas||0)*100,0,6e4),y=[];(+(c.clasico.efectos||{}).doble||0)>Date.now()&&(m*=2,'
    'y.push("Poción de la fortuna: Mitopuntos dobles.")),c.stats.games=(c.stats.games|0)+1;'
    'var j=$talentos().marcasDeLaPartida(l.talento),L=!j[e]||g>j[e].p;'
    'L&&(j[e]={p:g,t:Date.now()}),f<t&&m>0?(oe("premios")[e]=f+1,c.coins+=m,fe(6,y),y.unshift("¡Bien jugado! Hiciste "+q(g)+'
    '" puntos y ganaste "+q(m)+" Mitopuntos.")):y.unshift(m>0?"Hiciste "+q(g)+" puntos. Hoy ya no hay premio en este juego.":'
    '"Hiciste "+q(g)+" puntos. Esta vez no hubo premio, pero tus partidas con premio de hoy siguen completas."),L&&g>0&&'
    'y.push("¡Nuevo récord personal!"),Le(),se(y.join(" ")),r(),qe(),Wa(),ke()}}}),s.style.visibility="hidden"}},'
    'M.diarias=function(){var e=c.clasico,t=D(),n=new Date,r=e.premios[t]||{},o=0,i=Object.keys(e.explora[t]||{}).length;'
    'for(var s in r)o+=r[s];var u=[["regalo.html","Regalo diario","regalo",e.regalo===t],'
    '["juegos.html","Juegos con premio","control",o>=84,o+"/84 partidas con premio"],["mapa.html","Visitar las tierras","mapa",!1,i+" lugares"]]};'
    '/* aventura261 */\nfunction $aventura() {}\n/* fin aventura261 */\n'
    'window.MITOPIA_CLASICA={retrato:be,ico:K};'
)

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
# Lo que el módulo del portal busca dentro de la tira: p(".md-barra", tira) o p("i", barra).
_BUSCA_EN_LA_TIRA = re.compile(r'\bp\("(\.md-[a-z]+)", tira\)')
_UN_TOPE_ESCRITO = re.compile(r'\d[\d,.]* (?:de )?Mitopuntos al día')
# La noticia de la versión sí dice el tope del día en que se publicó.
NOTICIAS = ('noticias.html', 'index.html', *SITIO.archivos('heraldo-*.html'))


def sin_la_marca(puesto):
    """Lo que el paso pone en una página, sin el comentario que marca dónde termina."""
    return puesto.replace(medidor.CIERRA_LO_PUESTO, '')


class ElMedidorEnElPortal(unittest.TestCase):
    def setUp(self):
        self.portal = medidor.cambia_el_portal(PORTAL, REGLAS)

    def test_el_modulo_queda_definido_antes_de_la_interfaz_publica(self):
        for nombre in ('function $topeDelDia()', 'function $medidorCuentas(reglas)', 'function $medidor()'):
            self.assertEqual(self.portal.count(nombre), 1, nombre)
            self.assertLess(self.portal.index(nombre), self.portal.index(medidor.ANCLA_EN_EL_PORTAL), nombre)

    def test_lleva_las_reglas_de_la_carpeta_de_datos(self):
        self.assertIn('var $REGLAS_DEL_MEDIDOR = %s;' % parches.json_compacto(REGLAS), self.portal)
        self.assertNotIn(medidor.HUECO_DE_LAS_REGLAS, self.portal)

    def test_el_tope_lo_dice_un_solo_lugar(self):
        """El cobro, la tira y los textos se lo piden a $topeDelDia, que atiende la palanca del Centro de mando."""
        self.assertEqual(MODULO_DEL_PORTAL.count('$REGLAS_DEL_MEDIDOR.tope'), 1)
        de_la_funcion = MODULO_DEL_PORTAL[MODULO_DEL_PORTAL.index('function $topeDelDia()'):MODULO_DEL_PORTAL.index('function $medidorCuentas(')]
        self.assertIn('return $palanca("tope", $REGLAS_DEL_MEDIDOR.tope) * $porDoble("juegos");', de_la_funcion)
        self.assertEqual(MODULO_DEL_PORTAL.count('$topeDelDia()'), 2, 'se define una vez y se pide en un solo lugar: al armar las cuentas')

    def test_el_premio_de_una_partida_lo_cobra_el_medidor(self):
        self.assertIn('L&&(j[e]={p:g,t:Date.now()}),t.cobra(e,g,m,y),L&&g>0&&', self.portal)
        self.assertEqual(self.portal.count('.cobra(e,g,m,y)'), 1, 'el premio pasa por un solo lugar')
        self.assertNotIn('c.coins+=m', self.portal)

    def test_ya_no_se_cuentan_partidas_con_premio(self):
        del_portal = self.portal[:self.portal.index('/* medidor268 */')]          # lo que ya estaba, sin el módulo nuevo
        for viejo in ('oe("premios")[e]', 'partidas con premio', 'premios hoy', 'Hoy ya no hay premio en este juego', 'e.premios[t]', 'var t=3,'):
            self.assertNotIn(viejo, del_portal)

    def test_ya_no_se_busca_la_pocion_que_se_retiro(self):
        self.assertNotIn('Poción', self.portal)
        self.assertNotIn('m*=2', self.portal)

    def test_el_juego_sabe_cuanto_queda_al_empezar_y_despues_de_cada_partida(self):
        self.assertIn('$talentos().alJugar(i),t.alJugar())),s.focus()}', self.portal)
        self.assertIn('r(),t.avisa(s.contentWindow),qe()', self.portal)

    def test_la_pagina_de_un_juego_pinta_el_medidor_y_la_del_tablero_su_cofre(self):
        self.assertIn('var t=$medidor(),r=function(){e==="tablero"?wt("#premios-hoy",Tt()):t.juego();', self.portal)

    def test_el_salon_y_las_diarias_muestran_el_medidor(self):
        self.assertIn('M.juegos=function(){x||$visita().salon();$talentos().salon();$medidor().salon()},', self.portal)
        self.assertIn('["regalo.html","Regalo diario","regalo",e.regalo===t],$medidor().diaria(),["mapa.html"', self.portal)
        self.assertIn('n=new Date,i=Object.keys(e.explora[t]||{}).length,u=[[', self.portal)

    def test_volver_a_correr_el_paso_no_cambia_nada(self):
        self.assertEqual(medidor.cambia_el_portal(self.portal, REGLAS), self.portal)

    def test_cambiar_las_reglas_y_volver_a_correr_las_pone_al_dia(self):
        otras = dict(REGLAS, tope=REGLAS['tope'] * 2)
        con_otras = medidor.cambia_el_portal(self.portal, otras)
        self.assertIn('var $REGLAS_DEL_MEDIDOR = %s;' % parches.json_compacto(otras), con_otras)
        self.assertEqual(con_otras.count('function $medidor()'), 1)

    def test_si_el_portal_no_trae_lo_esperado_el_paso_dice_cual_cambio_fallo(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'diarias: el renglón de los juegos es el medidor'):
            medidor.cambia_el_portal(PORTAL.replace('o>=84', 'o>=81'), REGLAS)

    def test_lo_que_el_modulo_busca_en_la_tira_esta_en_la_tira(self):
        buscados = set(_BUSCA_EN_LA_TIRA.findall(MODULO_DEL_PORTAL))
        self.assertEqual(buscados, {'.md-barra', '.md-cuenta', '.md-nota'})
        for clase in buscados:
            self.assertEqual(TIRA.count('class="%s"' % clase[1:]), 1, clase)
        self.assertIn('p("#medidor-dia")', MODULO_DEL_PORTAL)
        self.assertIn('<span class="md-barra" role="progressbar"', TIRA)
        self.assertRegex(TIRA, r'<span class="md-barra"[^>]*><i></i></span>')


class LaTira(unittest.TestCase):
    def test_nace_escondida_y_sin_numeros_el_portal_la_llena(self):
        self.assertTrue(TIRA.startswith(medidor.ABRE_LA_TIRA + ' id="medidor-dia" hidden>'))
        self.assertTrue(TIRA.endswith(medidor.CIERRA_LO_PUESTO))
        self.assertIsNone(re.search(r'\d{2,}', sin_la_marca(TIRA)))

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
        self.assertIn('el Gran Tablero, con su Cofre aparte', subtitulo)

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
            texto = SITIO.lee(pagina)
            self.assertEqual(texto.count(medidor.ABRE_LA_TIRA), 1, pagina)
            self.assertRegex(texto, r'<div class="pie-applet">(?:<span>[^<]*</span>)+</div></div>' + re.escape(TIRA), pagina)
        self.assertIn(TIRA + medidor.ANTES_EN_EL_SALON, SITIO.lee(medidor.SALON))

    def test_el_gran_tablero_no_lleva_tira(self):
        for pagina in medidor.SIN_MEDIDOR:
            self.assertNotIn(medidor.ABRE_LA_TIRA, SITIO.lee(pagina))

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

    def test_el_portal_y_la_hoja_de_estilo_llevan_su_bloque_una_vez(self):
        for archivo in ('portal.js', SITIO.unico('portal.*.css')):
            texto = SITIO.lee(archivo)
            self.assertEqual(texto.count('/* medidor268 */'), 1, archivo)
            self.assertEqual(texto.count('/* fin medidor268 */'), 1, archivo)

    def test_volver_a_correr_el_paso_no_cambia_el_sitio(self):
        portal = SITIO.lee('portal.js')
        self.assertEqual(medidor.cambia_el_portal(portal, REGLAS), portal)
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
