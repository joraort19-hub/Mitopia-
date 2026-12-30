"""El revisor de coherencia: cada regla con un caso chico que cumple y otro que no, y el sitio de hoy completo."""
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from dataclasses import replace

from comun.sitio import Sitio

import cambios
from cambios import dato
from pruebas.copia_del_sitio import RAIZ_DEL_SITIO
from pruebas.prueba_reparto import accesorio, comida, reparto
from reglas import coherencia
from reglas.coherencia import Dibujo, Letrero, Objeto
from reglas.tabla import tabla_del_sitio


def cosas(fallas):
    return [falla.cosa for falla in fallas]


class Dibujos(unittest.TestCase):
    def test_un_dibujo_pintado_pasa(self):
        self.assertEqual(coherencia.sin_dibujo([Dibujo('Farol', 'img/farol.webp', .3)]), [])

    def test_sin_archivo_no_hay_dibujo(self):
        falla, = coherencia.sin_dibujo([Dibujo('Farol', 'img/farol.webp', None)])
        self.assertEqual((falla.regla, falla.cosa), (coherencia.DIBUJO, 'Farol'))
        self.assertIn('img/farol.webp', falla.que)

    def test_un_dibujo_borrado_no_cuenta_como_dibujo(self):
        self.assertEqual(cosas(coherencia.sin_dibujo([Dibujo('Alas de libélula pixeladas', 'img/espalda.webp', .001)])), ['Alas de libélula pixeladas'])


class Usos(unittest.TestCase):
    FAMILIAS = {'papeleria': ['guias', 'oficios'], 'joyas': ['joyas']}
    EFECTOS = {'maleta': {'guias', 'oficios', 'joyas'}, 'duelo': {'guias', 'oficios', 'joyas'}}

    def objetos(self, *objetos, efectos=None):
        return coherencia.objetos_sin_uso([Objeto(*objeto) for objeto in objetos], self.FAMILIAS, efectos or self.EFECTOS)

    def test_un_objeto_de_una_familia_que_va_con_su_giro_sirve_para_algo(self):
        self.assertEqual(self.objetos(('Mapa', 'papeleria', 'guias'), ('Anillo', 'joyas', 'joyas')), [])

    def test_un_sello_de_cera_no_es_una_joya(self):
        falla, = self.objetos(('Sello de cera', 'papeleria', 'joyas'))
        self.assertEqual((falla.regla, falla.cosa), (coherencia.USO, 'Sello de cera'))

    def test_un_objeto_que_nadie_reconoce_no_tiene_uso(self):
        self.assertEqual(cosas(self.objetos(('Trasto', '', 'joyas'))), ['Trasto'])

    def test_una_familia_que_no_hace_nada_en_la_maleta_o_en_el_duelo_deja_a_sus_objetos_sin_uso(self):
        falla, = self.objetos(('Mapa', 'papeleria', 'guias'), efectos={'maleta': {'guias'}, 'duelo': set()})
        self.assertIn('duelo', falla.que)

    def test_una_comida_alimenta(self):
        self.assertEqual(cosas(coherencia.comidas_sin_uso({'Pan': True, 'Piedra': False})), ['Piedra'])

    def test_un_pincel_pinta_de_un_color(self):
        self.assertEqual(cosas(coherencia.pinceles_sin_uso({'Pincel Nieve': '#fff', 'Pincel Nada': ''})), ['Pincel Nada'])

    def test_la_familia_escrita_en_el_catalogo_no_se_compara_con_el_giro(self):
        reloj = Objeto('Reloj de papel', 'papeleria', 'joyas', escrita=True)
        self.assertEqual(coherencia.objetos_sin_uso([reloj], {'papeleria': ['guias']}, {'la maleta': {'joyas'}}), [])


class EnSuTienda(unittest.TestCase):
    def setUp(self):
        self.reparto = reparto(accesorio('Escudo de dragón', 'draco'), accesorio('Varita de fuego', 'isla'), comida('manzana'))
        self.tabla = tabla_del_sitio(self.reparto)

    def test_la_tabla_publicada_es_la_del_reparto(self):
        self.assertEqual(coherencia.fuera_de_su_tienda(self.reparto, tabla_del_sitio(self.reparto)), [])

    def test_un_producto_en_otra_tienda_se_dice_con_las_dos(self):
        del self.tabla['tiendas']['forja']['vende']['armas']
        self.tabla['tiendas']['magia']['vende']['armas'] = 'escudo_de_dragón'
        self.tabla['tiendas']['forja']['nombre'], self.tabla['tiendas']['magia']['nombre'] = 'Forja', 'Magia'
        falla, = coherencia.fuera_de_su_tienda(self.reparto, self.tabla)
        self.assertEqual((falla.regla, falla.cosa), (coherencia.TIENDA, 'Escudo de dragón'))
        self.assertIn('magia', falla.que)
        self.assertIn('forja', falla.que)

    def test_lo_que_se_publica_sin_estar_en_el_catalogo_se_ve(self):
        self.tabla['tiendas']['magia']['vende']['magia'] += ' fantasma'
        self.assertEqual(cosas(coherencia.fuera_de_su_tienda(self.reparto, self.tabla)), ['fantasma'])

    def test_una_tienda_vacia_no_se_publica(self):
        self.assertIn('puesto-isla', cosas(coherencia.tiendas_vacias(self.reparto)))
        self.assertNotIn('forja', cosas(coherencia.tiendas_vacias(self.reparto)))

    def test_lo_que_se_vende_tiene_precio(self):
        self.assertEqual(coherencia.sin_precio(self.reparto), [])
        self.assertEqual(cosas(coherencia.sin_precio(reparto(comida('manzana', precio=0)))), ['manzana'])

    def test_la_casa_de_un_giro_es_una_tienda_que_existe(self):
        self.assertEqual(coherencia.casas_que_no_existen(self.reparto.tablas), [])
        sin_forja = replace(self.reparto.tablas, tiendas=[tienda for tienda in self.reparto.tablas.tiendas if tienda['clave'] != 'forja'])
        self.assertEqual(cosas(coherencia.casas_que_no_existen(sin_forja)), ['Armas'])


class Letreros(unittest.TestCase):
    PROMETEN = {'Juguetería': ['juguetes'], 'Floristería': ['jardineria', 'flores'], 'Fonda': ['guiso']}

    def revisa(self, nombre, vende, clave='lugar'):
        lugares = {clave: {'nombre': nombre}}
        tiendas = {} if vende is None else {clave: {'vende': dict.fromkeys(vende, 'x')}}
        return coherencia.letreros_que_no_cumplen(lugares, tiendas, self.PROMETEN)

    def test_una_jugueteria_vende_juguetes(self):
        self.assertEqual(self.revisa('Juguetería del Dragón', ['juguetes', 'luces']), [])

    def test_una_jugueteria_que_solo_abre_un_juego_no_cumple(self):
        falla, = self.revisa('Juguetería del Dragón', None)
        self.assertEqual((falla.regla, falla.cosa), (coherencia.TIENDA, 'Juguetería del Dragón'))

    def test_le_falta_uno_de_los_dos(self):
        falla, = self.revisa('Floristería', ['flores'])
        self.assertIn('jardineria', falla.que)
        self.assertNotIn('flores', falla.que)

    def test_un_nombre_que_no_promete_nada_no_tiene_que_vender(self):
        self.assertEqual(self.revisa('Mirador de auroras', None), [])
        self.assertEqual(self.revisa('Fondation', None), [])


class ADondeLlevanLosLetreros(unittest.TestCase):
    TIENDAS = {'draco-forja': {'nombre': 'Forja', 'tierra': 'draco', 'pagina': 'puesto.html'}, 'mercado': {'nombre': 'Supermercado', 'tierra': 'isla', 'pagina': 'mercado.html'}}

    def revisa(self, *letrero):
        return coherencia.letreros_que_llevan_a_otra_parte([Letrero(*letrero)], self.TIENDAS)

    def test_el_de_una_tienda_abre_esa_tienda(self):
        self.assertEqual(self.revisa('draco', 'Forja', 'puesto.html?en=draco-forja'), [])
        self.assertEqual(self.revisa('isla', 'Supermercado', 'mercado.html'), [])
        self.assertEqual(self.revisa('draco', 'Castillo', 'juego-guardianes.html'), [])

    def test_si_abre_un_juego_u_otra_tienda_se_dice(self):
        for direccion in ('juego.html?hoja=ascenso', 'puesto.html', 'puesto.html?en=draco-forja-vieja'):
            falla, = self.revisa('draco', 'Forja', direccion)
            self.assertEqual((falla.regla, falla.cosa), (coherencia.TIENDA, 'Forja'))
            self.assertIn(direccion, falla.que)


class Nombres(unittest.TestCase):
    def test_dos_cosas_no_se_llaman_igual(self):
        self.assertEqual(cosas(coherencia.nombres_que_fallan({'acc:a': 'Farol', 'acc:b': 'farol ', 'com:c': 'Pan'})), ['farol'])

    def test_todo_tiene_nombre(self):
        falla, = coherencia.nombres_que_fallan({'acc:a': ' '})
        self.assertEqual((falla.regla, falla.cosa), (coherencia.NOMBRE, 'acc:a'))


class Paginas(unittest.TestCase):
    PAGINAS = {'mercado.html': '<div id="surtido-dyn"></div>', 'forja.html': '<p>Un juego</p>'}

    def test_la_pagina_de_una_tienda_ensena_su_surtido(self):
        tiendas = {'a': {'nombre': 'Mercado', 'pagina': 'mercado.html', 'forma': 'tienda'}, 'b': {'nombre': 'Forja', 'pagina': 'forja.html', 'forma': 'tienda'},
                   'c': {'nombre': 'Nada', 'pagina': 'no-existe.html', 'forma': 'tienda'}}
        self.assertEqual(cosas(coherencia.paginas_sin_mostrador(tiendas, self.PAGINAS.get)), ['Forja', 'Nada'])


class LaCodice(unittest.TestCase):
    HOY = {'productos': {'com:pan': ('tierra', 'isla')}, 'tierras': {'isla': 'Un árbol.'}}

    def test_la_publicada_es_la_de_hoy(self):
        self.assertEqual(coherencia.codice_atrasado(self.HOY, {'productos': {'com:pan': ['tierra', 'isla']}, 'tierras': {'isla': 'Un árbol.'}}), [])

    def test_si_algo_cambio_y_no_se_volvio_a_escribir_se_dice_que(self):
        falla, = coherencia.codice_atrasado(self.HOY, {'productos': {}, 'tierras': {'isla': 'Un árbol.'}})
        self.assertEqual((falla.regla, falla.cosa), (coherencia.USO, 'El Códice de Mitopía'))
        self.assertIn('productos', falla.que)
        self.assertNotIn('tierras', falla.que)


class ElSitioDeHoy(unittest.TestCase):
    """El paso «revisa» de verdad: sobre este sitio y sobre copias a las que se les descompone una cosa."""

    @classmethod
    def setUpClass(cls):
        cls.carpeta = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.carpeta.cleanup)
        for archivo in os.listdir(RAIZ_DEL_SITIO):
            if archivo.endswith(('.html', '.js')):
                shutil.copy(os.path.join(RAIZ_DEL_SITIO, archivo), cls.carpeta.name)
        for carpeta in ('img', 'tesoros'):
            os.symlink(os.path.join(RAIZ_DEL_SITIO, carpeta), os.path.join(cls.carpeta.name, carpeta))
        cls.sitio = Sitio(cls.carpeta.name)

    def revisa(self, raiz):
        return subprocess.run([sys.executable, '-I', os.path.join(cambios.CARPETA, 'aplica.py'), 'revisa', '--sitio', raiz], capture_output=True, text=True)

    def con_cambio(self, archivo, viejo, nuevo):
        antes = self.sitio.lee(archivo)
        self.assertIn(viejo, antes)
        self.addCleanup(self.sitio.escribe, archivo, antes)
        self.sitio.escribe(archivo, antes.replace(viejo, nuevo, 1))
        return self.revisa(self.carpeta.name)

    def test_este_sitio_es_coherente(self):
        revision = self.revisa(RAIZ_DEL_SITIO)
        self.assertEqual(revision.returncode, 0, revision.stdout + revision.stderr)
        self.assertIn('Todo en su lugar', revision.stdout)

    def test_un_letrero_que_vuelve_a_abrir_un_juego_detiene_la_version(self):
        revision = self.con_cambio('ciudad-draco.html', 'puesto.html?en=draco-jugueteria-del-dragon', 'juego.html?hoja=ascenso')
        self.assertEqual(revision.returncode, 1, revision.stderr)
        self.assertIn('Juguetería del Dragón', revision.stdout)

    def test_una_comida_que_nadie_ha_puesto_en_una_tienda_detiene_la_version(self):
        revision = self.con_cambio(self.sitio.unico('datos.[0-9a-f]*.js'), '"manzana":["Manzana",18,', '"quimera":["Quimera asada",18,0,0,0,1000,"0",0,0],"manzana":["Manzana",18,')
        self.assertEqual(revision.returncode, 1, revision.stderr)
        self.assertIn('Quimera asada', revision.stdout)

    def test_una_pagina_de_tienda_sin_mostrador_detiene_la_version(self):
        revision = self.con_cambio('jardin.html', 'id="surtido-dyn"', 'id="otra-cosa"')
        self.assertEqual(revision.returncode, 1, revision.stderr)
        self.assertIn('Floristería', revision.stdout)


class LasTablasDelRevisor(unittest.TestCase):
    def test_hablan_de_giros_que_existen(self):
        giros = {giro for clase in dato('giros').values() if isinstance(clase, dict) for giro in clase}
        tabla = dato('coherencia')
        self.assertLessEqual({giro for prometidos in tabla['letreros'].values() for giro in prometidos}, giros)
        self.assertEqual(set(tabla['familias']), {giro for giro, _nombres in dato('accesorios')['reglas']})

    def test_cada_giro_de_accesorio_sale_de_un_nombre_o_de_un_id(self):
        tabla = dato('accesorios')
        self.assertEqual({giro for giro, _nombres in tabla['reglas']} | set(tabla['por_id']), set(dato('giros')['accesorio']))


if __name__ == '__main__':
    unittest.main()
