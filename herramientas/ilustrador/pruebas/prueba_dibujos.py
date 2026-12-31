"""Que cada dibujo del Ilustrador esté en el sitio entero, a su tamaño, en uso y fuera de la lista de lo que falta."""
import argparse
import json
import os
import re
import tempfile
import unittest

from PIL import Image

from comun.sitio import Sitio

import pinta
from cambios import dato, dibujos

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
SITIO = Sitio(RAIZ)
DIBUJOS = dibujos.todos()
SUELTOS = {nombre: receta for nombre, receta in DIBUJOS.items() if 'lado' in receta}
ESCENAS = {nombre: receta for nombre, receta in DIBUJOS.items() if 'anchos' in receta}
DE_JROV = {**dato('de-jrov'), **dato('escenas')}
FUENTES = ('*.html', '*.js', '*.css', 'tesoros/**/*.js', 'tesoros/**/*.css', 'pociones/**/*.js')


class EnElSitio(unittest.TestCase):
    def test_cada_suelto_mide_lo_suyo(self):
        for nombre, receta in SUELTOS.items():
            for archivo, lado in dibujos.archivos_de(receta).items():
                with self.subTest(nombre, archivo=archivo), Image.open(SITIO.ruta(archivo)) as imagen:
                    self.assertEqual(max(imagen.size), lado)
                    if receta.get('cuadro'):
                        self.assertEqual(imagen.width, imagen.height)

    def test_ningun_dibujo_de_fondo_transparente_toca_la_orilla_de_lleno(self):
        """Uno cortado tiene un lado entero pintado; uno completo solo lo roza con sus puntas."""
        for nombre, receta in SUELTOS.items():
            with self.subTest(nombre), Image.open(SITIO.ruta(receta['va_a'])) as imagen:
                if imagen.mode != 'RGBA':
                    continue
                opaco = imagen.getchannel('A').point(lambda a: 255 if a > 200 else 0)
                ancho, alto = opaco.size
                for lado, caja in {'arriba': (0, 0, ancho, 1), 'abajo': (0, alto - 1, ancho, alto), 'izquierda': (0, 0, 1, alto), 'derecha': (ancho - 1, 0, ancho, alto)}.items():
                    franja = opaco.crop(caja)
                    pintado = franja.histogram()[255] / (franja.width * franja.height)
                    self.assertLess(pintado, .45, lado)

    def test_cada_escena_esta_en_todos_sus_anchos(self):
        for nombre, receta in ESCENAS.items():
            for ancho in receta['anchos']:
                for tipo in dibujos.formatos(ancho):
                    with self.subTest(nombre, ancho=ancho, tipo=tipo), Image.open(SITIO.ruta('%s-%d.%s' % (receta['va_a'], ancho, tipo))) as imagen:
                        self.assertEqual(imagen.width, ancho)

    def test_todo_se_usa(self):
        todo = ''.join(SITIO.lee(archivo) for patron in FUENTES for archivo in SITIO.archivos(patron))
        for nombre, receta in SUELTOS.items():
            if receta['va_a'].startswith('img/duelo/pose-'):
                self.assertIn('"clave":"%s"' % nombre.removeprefix('pose-'), todo)
            elif receta['va_a'].startswith('img/duelo/'):
                self.assertIn(receta['va_a'], todo, nombre)

    def test_ninguno_se_ve_cuadriculado(self):
        reglas = re.findall(r'([^{}]*)\{[^{}]*image-rendering: ?pixelated', SITIO.lee(SITIO.unico('portal.[0-9a-f]*.css')))
        for regla in reglas:
            self.assertNotIn('img[src', regla)

    def test_nadie_pide_un_dibujo_que_ya_no_existe(self):
        for patron in FUENTES:
            for archivo in SITIO.archivos(patron):
                for ruta in set(re.findall(r'img/duelo/[a-z0-9-]+\.(?:svg|webp|avif)', SITIO.lee(archivo))):
                    with self.subTest(archivo, ruta=ruta):
                        self.assertTrue(SITIO.existe(ruta))

    def test_lo_dibujado_ya_no_se_pide(self):
        with open(SITIO.ruta('herramientas/taller/datos/pendientes.json'), encoding='utf-8') as archivo:
            pedidos = {ruta for grupo in json.load(archivo) for pieza in grupo['piezas'] for ruta in pieza.get('archivos', {})}
        self.assertFalse(pedidos & {receta.get('va_a') for receta in DIBUJOS.values()})


class LosPasos(unittest.TestCase):
    def test_cada_dibujo_sale_de_una_receta_o_de_uno_de_jrov_y_nunca_de_los_dos(self):
        constelaciones = {pinta.CONSTELACION + especie for especie in dato('constelaciones') if especie != '_'}
        recortados = {nombre for nombre, receta in DIBUJOS.items() if receta['original'] in DE_JROV}
        pintados = {*pinta.RECETAS, *pinta.LUGARES, *pinta.DE_JROV, *constelaciones}
        self.assertFalse(recortados & pintados)
        self.assertEqual({*DIBUJOS, *pinta.DE_LAS_TIERRAS}, recortados | pintados)

    def test_cada_dibujo_que_se_recorta_llega_a_algun_lado(self):
        with open(SITIO.ruta('herramientas/ilustraciones/datos/objetos.json'), encoding='utf-8') as archivo:
            objetos = json.load(archivo)
        grupos = [objetos[grupo] for grupo in ('piezas', 'accesorios', 'redibujadas', 'redibujados')]
        with open(SITIO.ruta('herramientas/ilustraciones/datos/dibujos.json'), encoding='utf-8') as archivo:
            grupos.append({donde: receta for donde, receta in json.load(archivo).items() if donde != '_'})
        de_las_ilustraciones = {pieza['archivo'] + '.png' for grupo in grupos for pieza in grupo.values()}
        with open(SITIO.ruta('herramientas/pociones/datos/dibujos.json'), encoding='utf-8') as archivo:
            de_las_pociones = {receta['gala'] for receta in json.load(archivo).values() if 'gala' in receta}
        self.assertFalse({*DE_JROV} - {receta['original'] for receta in DIBUJOS.values()} - de_las_ilustraciones - de_las_pociones)

    def test_los_objetos_de_las_tierras_tienen_quien_los_pinte_y_estan_en_el_catalogo(self):
        with open(SITIO.ruta('herramientas/ilustraciones/datos/objetos.json'), encoding='utf-8') as archivo:
            piezas = json.load(archivo)['piezas']
        for nombre, (archivo, funcion, _) in pinta.DE_LAS_TIERRAS.items():
            with self.subTest(nombre):
                self.assertIn('\ndef %s(px=' % funcion, SITIO.lee('herramientas/ilustrador/dibujos/%s.py' % archivo))
                self.assertEqual(piezas[nombre.removeprefix('objeto-')]['archivo'], 'objetos/' + nombre.removeprefix('objeto-'))

    def test_se_sabe_de_donde_sale_cada_dibujo_de_jrov_que_se_usa(self):
        with open(SITIO.ruta('herramientas/portal/src/datos/estudios-de-foto.json'), encoding='utf-8') as archivo:
            del_modo_foto = {clave for clave, _ in json.load(archivo) if clave.startswith(('cuartito-', 'escenario-'))}
        usados = {clave for *_, cuales in pinta.DE_JROV.values() for clave in cuales} | del_modo_foto
        self.assertEqual(usados, {*dato('personajes'), *dato('fichas'), *dato('tal-cual')} - {'_'})

    def test_del_original_salen_los_tamanos_del_sitio(self):
        with tempfile.TemporaryDirectory() as arte, tempfile.TemporaryDirectory() as raiz:
            suelto = Image.new('RGBA', (900, 900), (0, 0, 0, 0))
            suelto.paste((200, 120, 40, 255), (100, 200, 800, 700))
            suelto.save(os.path.join(arte, DIBUJOS['emblema']['original']))
            Image.new('RGB', (2688, 1536), '#345').save(os.path.join(arte, DIBUJOS['estadio']['original']))
            dibujos.ejecuta(argparse.Namespace(sitio=raiz, arte=arte, solo=['emblema', 'estadio']))
            with Image.open(os.path.join(raiz, DIBUJOS['emblema']['va_a'])) as imagen:
                lado = DIBUJOS['emblema']['lado']
                self.assertEqual(imagen.size, (lado, lado))
                _, arriba, _, abajo = imagen.getbbox()
                self.assertAlmostEqual(arriba, lado - abajo, delta=2, msg='centrado en su cuadro')
            self.assertEqual(sorted(os.listdir(os.path.join(raiz, 'img/duelo'))),
                             ['emblema.webp', *sorted('estadio-%d.%s' % (ancho, tipo) for ancho in (1280, 1920, 640) for tipo in ('avif', 'webp'))])

    def test_el_ancho_de_las_pantallas_densas_sale_solo_en_avif(self):
        with tempfile.TemporaryDirectory() as arte, tempfile.TemporaryDirectory() as raiz:
            receta = DIBUJOS['vitrales']
            Image.new('RGB', (2688, 1512), '#345').save(os.path.join(arte, receta['original']))
            dibujos.ejecuta(argparse.Namespace(sitio=raiz, arte=arte, solo=['vitrales']))
            hechos = os.listdir(os.path.dirname(os.path.join(raiz, receta['va_a'])))
            self.assertEqual({nombre.rsplit('.')[-1] for nombre in hechos if '-2688' in nombre}, {'avif'})
            self.assertEqual(len(hechos), 7)

    def test_sin_el_dibujo_de_jrov_se_dice_que_falta(self):
        with tempfile.TemporaryDirectory() as arte, self.assertRaisesRegex(SystemExit, 'mechas.png'):
            pinta.pinta('pose-mechas', os.path.join(arte, 'x.png'))


if __name__ == '__main__':
    unittest.main()
