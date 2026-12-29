"""La Sala de los Vitrales: el taller de la Maga Prisma, hecho a la medida del dibujo de JROV para tomar el lugar de las bancas y el altar.

x va a la derecha, y hacia el fondo y z hacia arriba, en metros; la cámara es la de ese dibujo (vitrales_planos.py).
"""
import math
import os
import sys

import bpy
import cv2
import numpy as np

import vitrales_planos as planos
from bosque import follaje, hojas, malla_np
from enseres import tela
from modelo import TAU, foco, foto, foto_lineas, limpia, liso, malla, material, objeto, oro, rgb, suaviza, torno, tubo
from muebles import Cajas, cojin, cristal, frasco, libros, lucero, lugar, maceta, madera, mueve, sillon, telescopio, tornea, vidrio

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(17)

# ---------------------------------------------------------------- materiales
NOGAL = madera('#86624b', '#6b4b39', '#3c271c')
ROBLE = madera('#987658', '#7a5b43', '#483122')
OSCURA = madera('#6e4a35', '#533626', '#2e1c13')
LATON = oro('#f2c768', '#9a6420', .34, .4, .8)
CORCHO, HIERRO = liso('#c99a62', .9), liso('#4a4038', .5)
TELAS = [liso(c, .75) for c in ('#2f6f74', '#8c3246', '#c08a2c', '#5f7a3a', '#5b4a8c', '#a8562c', '#2f4f7c', '#d9c49a', '#7a3a6a')]
FILETE = liso('#e8c46a', .45, .3)
VIDRIOS = {
    'azul': vidrio('#6fc4ff', '#1f5fc0'), 'violeta': vidrio('#c79aff', '#6a36b8'), 'oro': vidrio('#ffe07a', '#d98a1c'), 'rosa': vidrio('#ff9ac2', '#c03a78'),
    'verde': vidrio('#a6ec9a', '#2f8f56'), 'agua': vidrio('#9af0e6', '#1f9a9a'), 'brasa': vidrio('#ffb07a', '#c8481c')}
COLORES = list(VIDRIOS.values())


def _facetas(k):
    """Cada cara del cristal toma su tono según a dónde mira: clara hacia la ventana, honda del otro lado."""
    n = k.n('SeparateXYZ', k.t.nodes.new('ShaderNodeNewGeometry').outputs['Normal'], _s=2)
    x = k.n('SeparateXYZ', k.t.nodes.new('ShaderNodeNewGeometry').outputs['Normal'], _s=0)
    tono = k.rampa(k.mat('ADD', k.mat('MULTIPLY', x, .5), k.mat('ADD', k.mat('MULTIPLY', n, -.18), .5)), (.0, '#e9ffff'), (.30, '#a9ecff'), (.52, '#5cc0f4'), (.74, '#4a86e2'), (1.0, '#8a6ae6'))
    k.sale(k.n('AddShader', k.principal(Base_Color=tono, Roughness=.08, Coat_Weight=.6), k.n('Emission', tono, .30)))


CRISTAL = material('cristal', _facetas)
BARRO, CERAMICA = liso('#b9683f', .8), liso('#e9dcc0', .5)
PAPEL = liso('#f4e8c8', .9)
PIEDRA = material(
    'piedra', lambda k: k.sale(
        k.principal(Base_Color=k.rampa(k.ruido(k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position'], 2.2, 7, .62), (.30, '#a68d68'), (.70, '#cfb68c')), Roughness=.85)))
SOMBRA = liso('#7a6249', .9)                                  # el muro bajo de atrás del barandal
HOJA = follaje('#9ccf58', '#4f9440', '#1f5a34', .3)
TALLO = liso('#5f7a35', .7)


def lamina_de(nombre, imagen, luz=0.0):
    """Material con una imagen (RGB) pegada por sus coordenadas ``uv``."""
    archivo = '%s-%s.png' % (ruta, nombre)
    cv2.imwrite(archivo, imagen[..., ::-1])

    def hace(k):
        nodo = k.t.nodes.new('ShaderNodeTexImage')
        nodo.image, nodo.interpolation, nodo.extension = bpy.data.images.load(os.path.abspath(archivo)), 'Cubic', 'EXTEND'
        k.t.links.new(k.n('Attribute', _p={'attribute_name': 'uv'}, _s=1), nodo.inputs[0])
        frente = k.principal(Base_Color=nodo.outputs[0], Roughness=.85, Specular_IOR_Level=.15)
        k.sale(k.n('AddShader', frente, k.n('Emission', nodo.outputs[0], luz)) if luz else frente)

    return material(nombre, hace)


# ---------------------------------------------------------------- piso y alfombra
x0, x1, f0, f1 = planos.PISO
malla_np('piso', [(x0, f0, 0), (x1, f0, 0), (x1, f1, 0), (x0, f1, 0)], [(0, 1, 2, 3)], lamina_de('lajas', planos.lajas()), puntos={'uv': np.array([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)])})
ax, ay, ar = planos.ALFOMBRA
n = 120
a = np.linspace(0, TAU, n, endpoint=False)
c, s = np.cos(a), np.sin(a)
v = np.concatenate([np.stack([ax + ar * q * c, ay + ar * q * s, np.full(n, z)], 1) for q, z in ((1, 0), (1, .025), (.995, .032))] + [[(ax, ay, .032)]])
uv = np.concatenate([np.stack([.5 + .5 * c, .5 + .5 * s, 0 * c], 1)] * 3 + [[(.5, .5, 0)]])
i = np.arange(n)
j = (i + 1) % n
malla_np('alfombra', v, np.concatenate([np.stack([i + f * n, j + f * n, j + (f + 1) * n, i + (f + 1) * n], 1) for f in (0, 1)] + [np.stack([i + 2 * n, j + 2 * n, np.full(n, 3 * n), np.full(n, 3 * n)], 1)]),
         lamina_de('tapete', planos.alfombra()), puntos={'uv': uv})

# ---------------------------------------------------------------- la tarima del fondo, sus escalones y el barandal
piedras = Cajas('tarima', 4)
AQUI = lugar()
FONDO, TARIMA = 21.0, 1.0
piedras.pon(AQUI, (-6.0, FONDO, 0), (10.4, 8, TARIMA), PIEDRA)
for x in np.arange(-6.0, 4.2, .85):                           # canto de losas
    piedras.pon(AQUI, (x, FONDO - .05, TARIMA - .12), (.835, .4, .14), PIEDRA)
for q in range(4):
    for x, w in ((-2.72, 1.13), (-1.58, 1.16), (-.41, 1.11)):
        piedras.pon(AQUI, (x + .04 * (q % 2), FONDO - .36 * (4 - q), 0), (w - .012, .38 * (4 - q), .25 * (q + 1)), PIEDRA)
piedras.cierra()
reja = Cajas('barandal', 3)
for b0, b1 in ((-5.9, -2.80), (.72, 4.1)):
    reja.pon(AQUI, (b0, FONDO + .06, TARIMA + .74), (b1 - b0, .22, .09), PIEDRA)
    reja.pon(AQUI, (b0, FONDO + .06, TARIMA), (b1 - b0, .22, .08), PIEDRA)
    reja.pon(AQUI, (b0, FONDO + .75, TARIMA), (b1 - b0, .2, .84), SOMBRA)
    for x in np.arange(b0 + .16, b1 - .1, .235):
        torno('balaustre', [(r, TARIMA + .08 + h * .66) for r, h in suaviza([(.055, 0), (.055, .08), (.035, .14), (.072, .36), (.040, .70), (.030, .84), (.055, .92), (.055, 1.0)], 4)], PIEDRA, 14,
              donde=(x, FONDO + .17, 0))
for x in (-2.96, .72):
    reja.pon(AQUI, (x, FONDO, TARIMA), (.26, .34, 1.0), PIEDRA)
    reja.pon(AQUI, (x - .04, FONDO - .04, TARIMA + 1.0), (.34, .42, .10), PIEDRA)
reja.cierra()


# ---------------------------------------------------------------- libreros
def adornos(m, x0, x1, z, alto, fondo, az):
    """Lo que se guarda entre los libros: frascos, cristales, esferas y rollos."""
    x = x0 + .10
    while x < x1 - .08:
        cual, h = az.integers(0, 5), alto * az.uniform(.50, .78)
        if cual <= 2:
            frasco(m, (x, fondo * .45, z), h, ('bola', 'cono', 'tarro', 'alto')[az.integers(4)], COLORES[az.integers(len(COLORES))], CORCHO)
            x += h * .95
        elif cual == 3:
            p = mueve(m, [(x, fondo * .45, z)])[0]
            for q, (dx, k) in enumerate(((0, 1.0), (-.055, .62), (.06, .70))):
                cristal((p[0] + dx * abs(m[0, 0]), p[1] + dx * m[1, 0], p[2] - .02), h * k, h * .34 * k, COLORES[(q + az.integers(7)) % 7], ladeo=(0, dx * 5), giro=q)
            x += .30
        else:
            r = h * .40
            p = mueve(m, [(x + r * .4, fondo * .45, z)])[0]
            torno('pie', [(0, 0), (r * .7, 0), (r * .5, r * .25), (r * .15, r * .5), (0, r * .55)], LATON, 20, donde=tuple(p))
            bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=r, location=(p[0], p[1], p[2] + r * 1.4))
            bpy.context.object.name = 'esfera'
            bpy.context.object.data.materials.append(COLORES[az.integers(len(COLORES))])
            bpy.context.object.data.polygons.foreach_set('use_smooth', [True] * len(bpy.context.object.data.polygons))
            x += r * 2.6


def librero(m, ancho_, alto, fondo, filas, columnas, semilla, vacias=(), zoclo=.14, mat=NOGAL):
    """Librero de frente hacia -y, con la orilla izquierda en x = 0."""
    r = np.random.default_rng(semilla)
    t = Cajas('librero')
    lomos = Cajas('libro', 6)
    g = .055
    t.pon(m, (0, fondo - .02, 0), (ancho_, .02, alto), OSCURA)
    for q in range(columnas + 1):
        t.pon(m, (q * (ancho_ - g) / columnas, 0, 0), (g, fondo - .02, alto), mat)
    paso = (alto - zoclo - g) / filas
    for q in range(columnas):
        x_0, x_1 = q * (ancho_ - g) / columnas + g, (q + 1) * (ancho_ - g) / columnas
        t.pon(m, (x_0, .02, 0), (x_1 - x_0, .03, zoclo), mat)
        for f in range(filas + 1):
            z = zoclo + f * paso
            if q in vacias and 0 < f < filas:
                continue
            t.pon(m, (x_0, .0, z), (x_1 - x_0, fondo - .02, g), mat)
            if f == filas or q in vacias:
                continue
            medio = r.uniform(.45, 1.0)
            fin = libros(lomos, m, x_0 + .01, x_1 - .01, z + g, paso - g, fondo * .85, TELAS, FILETE, r, medio)
            if x_1 - fin > .26:
                adornos(m, fin + .02, x_1, z + g, paso - g, fondo * .85, r)
    t.pon(m, (-.05, -.05, alto), (ancho_ + .10, fondo + .05, .07), mat)
    t.pon(m, (-.02, -.02, alto - .05), (ancho_ + .04, fondo, .05), mat)
    t.cierra(), lomos.cierra()


GX = 63.3                                                     # píxeles por metro a esa distancia
librero(lugar(-5.0, 8.7, 0, math.pi / 2), 11.9, 1.36, .52, 2, 12, 31)
torno('pie del globo', suaviza([(0, 0), (.10, 0), (.10, .02), (.035, .05), (.025, .10), (0, .11)], 4), LATON, 28, donde=(-5.2, 15.2, 1.43))
tubo('arco del globo', [(-5.2 + .17 * math.cos(b), 15.2, 1.43 + .25 + .17 * math.sin(b)) for b in np.linspace(-1.9, 1.3, 14)], .013, LATON, fino=3)
bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=.145, location=(-5.2, 15.2, 1.68))
bpy.context.object.name = 'globo'
bpy.context.object.data.materials.append(material('mundo', lambda k: k.sale(k.principal(
    Base_Color=k.rampa(k.ruido(k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position'], 7, 4, .5, .4), (.47, '#4f8fa6'), (.50, '#d9c48c'), (.62, '#9fae62')), Roughness=.5))))
bpy.context.object.data.polygons.foreach_set('use_smooth', [True] * len(bpy.context.object.data.polygons))
librero(lugar(2.95, 20.4, 0, -math.pi / 2), 10.6, 1.20, .50, 2, 11, 32)
FY, FX, FW, FH = 26.0, -3.87, 5.44, 4.92
librero(lugar(FX, FY, TARIMA), FW, FH, .55, 7, 5, 33, vacias=(2, ))
copete = Cajas('copete')
copete.pon(lugar(FX, FY, TARIMA), (-.10, -.12, FH + .07), (FW + .20, .7, .10), NOGAL)
copete.pon(lugar(FX, FY, TARIMA), (-.16, -.16, FH + .17), (FW + .32, .75, .08), NOGAL)
copete.cierra()
CX = FX + FW / 2
# el medio punto de arriba, con su estrella
for r, y, mat in ((1.02, -.10, NOGAL[0]), (.84, -.15, OSCURA[0])):
    b = np.linspace(0, math.pi, 40)
    v = [(CX + r * math.cos(q), FY + y, TARIMA + FH + .22 + r * .72 * math.sin(q)) for q in b]
    v += [(p[0], FY + .4, p[2]) for p in v]
    malla('medio punto', v, [tuple(range(39, -1, -1))] + [(q, q + 1, q + 41, q + 40) for q in range(39)], mat, False)
q8 = [(.42 * (1 if q % 4 == 0 else .52 if q % 2 == 0 else .20), q / 8 * math.pi) for q in range(16)]
v = [(CX + r * math.cos(b), FY - .19, TARIMA + FH + .52 + r * .82 * math.sin(b)) for r, b in q8] + [(CX, FY - .27, TARIMA + FH + .52)]
malla('estrella', v, [(q, (q + 1) % 16, 16) for q in range(16)], LATON, False)
# el nicho de en medio: cortina de noche con estrellas
nicho0, nicho1 = CX - FW / 10 + .02, CX + FW / 10 - .02
NOCHE = material('noche', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 2, 4), (.3, '#232a66'), (.7, '#39458f')), Roughness=.8)))
nx, nz = 60, 6
v = [(nicho0 + (nicho1 - nicho0) * i / nx, FY + .34 + .05 * math.sin(i / nx * TAU * 6), TARIMA + .16 + (FH - .22) * j / nz) for j in range(nz + 1) for i in range(nx + 1)]
i = (np.arange(nz)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
malla_np('cortina', v, np.stack([i, i + 1, i + nx + 2, i + nx + 1], 1), NOCHE)
for q in range(21):                                           # luceros repartidos en tresbolillo, con algo de vaivén
    f, k = divmod(q, 3)
    lucero(AQUI, (nicho0 + (nicho1 - nicho0) * ((k + (.75 if f % 2 else .35)) / 3.1) + az.uniform(-.04, .04), FY + .27, TARIMA + .75 + f * .62 + az.uniform(-.12, .12)),
           (.095, .055, .075)[(q * 2 + f) % 3], FILETE)
# escalera de mano que corre por el librero
esc = Cajas('escalera', 3)
for s in (0, .52):
    p0, p1 = np.array([FX + 3.72 + s, FY - .75, TARIMA]), np.array([FX + 3.72 + s, FY - .10, TARIMA + 3.9])
    tubo('larguero', [tuple(p0 + (p1 - p0) * t) for t in (0, .5, 1)], .038, ROBLE[2], fino=2)
for q in range(1, 11):
    t = q / 11
    tubo('peldano', [(FX + 3.70 + w, FY - .75 + .65 * t, TARIMA + 3.9 * t) for w in (0, .28, .56)], .026, ROBLE[0], fino=2)

# ---------------------------------------------------------------- la mesa redonda y sus cosas
MX, MY, MZ = -.30, 9.35, .92
torno('mesa', [(0, MZ - .09), (.98, MZ - .09), (1.06, MZ - .06), (1.08, MZ - .02), (1.05, MZ), (0, MZ)], ROBLE[0], 96, donde=(MX, MY, 0))
torno('canto', [(1.0, MZ - .16), (1.02, MZ - .16), (1.02, MZ - .085), (.96, MZ - .085)], NOGAL[0], 96, donde=(MX, MY, 0))
torno('columna', suaviza([(.0, .16), (.20, .16), (.24, .24), (.13, .36), (.17, .52), (.24, .62), (.15, .72), (.22, .80), (.40, .84), (.0, .85)], 6), NOGAL[2], 40, donde=(MX, MY, 0))
for q in range(4):                                            # patas de garra
    b = q / 4 * TAU - math.pi / 4 - .25
    P = lambda r, z: (MX + r * math.cos(b), MY + r * math.sin(b), z)
    tubo('garra', [P(.10, .34), P(.34, .36), P(.56, .20), P(.70, .07), P(.84, .06), P(.88, .10)], [.075, .080, .068, .058, .062, .030], NOGAL[0], fino=5)
    for w in (-.055, 0, .055):
        x, y, z = P(.86, .045)
        tubo('una', [(x - w * math.sin(b), y + w * math.cos(b), .075), (x + .06 * math.cos(b) - w * 1.3 * math.sin(b), y + .06 * math.sin(b) + w * 1.3 * math.cos(b), .06),
                     (x + .10 * math.cos(b) - w * 1.4 * math.sin(b), y + .10 * math.sin(b) + w * 1.4 * math.cos(b), .035)], [.026, .020, .005], CERAMICA, fino=3)
MESA = lugar(MX, MY, MZ)
for x, y, h, forma, color in ((-.80, -.05, .30, 'bola', 'azul'), (-.62, .24, .36, 'alto', 'violeta'), (-.52, -.18, .22, 'cono', 'rosa'), (-.34, .36, .30, 'tarro', 'oro'), (.62, .30, .36, 'cono', 'agua'),
                              (.84, .02, .27, 'tarro', 'verde'), (.42, .52, .34, 'alto', 'brasa')):
    frasco(MESA, (x, y, 0), h, forma, VIDRIOS[color], CORCHO)
# el bote de los pinceles
torno('bote', suaviza([(0, 0), (.075, 0), (.088, .05), (.080, .14), (.092, .19), (.082, .19), (.07, .15), (0, .14)], 4), CERAMICA, 28, donde=tuple(mueve(MESA, [(.60, -.20, 0)])[0]))
for q in range(7):
    b, r = q / 7 * TAU, .10 + .05 * (q % 3)
    p0, p1 = mueve(MESA, [(.60 + .03 * math.cos(b), -.20 + .03 * math.sin(b), .10), (.60 + r * math.cos(b), -.20 + r * .6 * math.sin(b), .36 + .05 * (q % 2))])
    tubo('pincel', [tuple(p0 + (p1 - p0) * t) for t in (0, .5, .84)], .0085, ROBLE[2], fino=2)
    tubo('casquillo', [tuple(p0 + (p1 - p0) * t) for t in (.82, .86, .90)], .012, LATON, fino=2)
    tubo('cerda', [tuple(p0 + (p1 - p0) * t) for t in (.90, .97, 1.04)], [.013, .017, .002], (TELAS * 2)[q], fino=2)


PRISMA = (-.16, -.34, .28)                                    # x, y y lado; en la mesa, con la punta arriba
x, y, w = PRISMA
v = mueve(MESA, [(x + a_ * w, y + b_, .002 + h * w) for b_ in (0, .20) for a_, h in ((-.5, 0), (.5, 0), (0, .866))])
malla('prisma', v, [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], CRISTAL, False)
# vitral chico de la estrella, ya terminado, en su pie
PIE = MESA @ lugar(.24, .20, 0, -.10) @ np.array([[1, 0, 0, 0], [0, 1, .22, 0], [0, 0, 1, 0], [0, 0, 0, 1]])
pie = Cajas('marco', 4)
A, B = .27, .33
for x, z, w, h in ((-A / 2 - .02, .05, .02, B), (A / 2, .05, .02, B), (-A / 2 - .02, .03, A + .04, .02), (-A / 2 - .02, .05 + B, A + .04, .02)):
    pie.pon(PIE, (x, -.012, z), (w, .024, h), OSCURA)
pie.pon(MESA @ lugar(.24, .20, 0, -.10), (-.17, -.05, 0), (.34, .16, .030), OSCURA)
pie.cierra()
v = mueve(PIE, [(-A / 2, 0, .05), (A / 2, 0, .05), (A / 2, 0, .05 + B), (-A / 2, 0, .05 + B)])
malla_np('vitral chico', v, [(0, 1, 2, 3)], lamina_de('estrella', planos.vitral_de_la_estrella(), .55), puntos={'uv': np.array([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)])})
# el cristal que flota y gira sobre la mesa
cristal((MX, MY, 1.62), .92, .40, CRISTAL, 6, .36, .22, (0, .06), 'cristal que flota')
for r, incl, giro in ((.42, .30, .2), (.52, -.34, .9)):
    aro = [(r * math.cos(b), r * math.sin(b), 0) for b in np.linspace(0, TAU, 40, endpoint=False)]
    c1, s1, c2, s2 = math.cos(incl), math.sin(incl), math.cos(giro), math.sin(giro)
    aro = [(x, y * c1 - z * s1, y * s1 + z * c1) for x, y, z in aro]
    tubo('aro', [(MX + x * c2 - y * s2, MY + x * s2 + y * c2, 2.02 + z) for x, y, z in aro], .022, LATON, cerrado=True, fino=4)
    x, y, z = aro[7]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.048, location=(MX + x * c2 - y * s2, MY + x * s2 + y * c2, 2.02 + z))
    bpy.context.object.name = 'cuenta'
    bpy.context.object.data.materials.append(LATON)
for q in range(6):
    b, r, z = q / 6 * TAU + .4, .62 + .14 * (q % 2), 1.62 + .15 * q
    cristal((MX + r * math.cos(b), MY + r * math.sin(b) * .8, z), .17, .075, COLORES[q], 5, .4, q, (.3, .2), 'esquirla')

# banco redondo
for bx, by in ((-1.62, 8.75), (1.02, 8.62)):
    torno('banco', suaviza([(0, .50), (.20, .50), (.235, .53), (.235, .57), (.20, .60), (0, .60)], 4), ROBLE[0], 48, donde=(bx, by, 0))
    cojin(lugar(bx, by), (0, 0, .635), (.40, .40, .10), TELAS[4 if bx < 0 else 0], .7, 'cojin')
    for q in range(3):
        b = q / 3 * TAU + .5
        tubo('pata', [(bx + r * math.cos(b), by + r * math.sin(b), z) for r, z in ((.11, .51), (.16, .27), (.22, .0))], [.026, .024, .020], ROBLE[2], fino=3)

# ---------------------------------------------------------------- rincón de lectura y telescopio
sillon(lugar(-3.62, 8.15, 0, .62), tela('#3d8c7c', '#1d4f48'), OSCURA[2], LATON)
COJ = lugar(-3.60, 7.98, 0, .62) @ lugar(.05, .16, .72, 0, .22)
cojin(COJ, (0, 0, 0), (.36, .15, .34), TELAS[2], .55, 'cojin')
lucero(COJ, (0, -.082, 0), .10, FILETE)
pila = Cajas('pila', 5)
z = .0
for q in range(6):
    h = az.uniform(.05, .085)
    pila.pon(lugar(-2.55, 7.62, z, az.uniform(-.5, .3)), (-.17, -.12, 0), (.34, .25, h - .004), TELAS[(q * 4 + 1) % 9])
    pila.pon(lugar(-2.55, 7.62, z, 0), (-.13, -.10, .012), (.27, .21, h - .024), PAPEL)
    z += h
pila.cierra()
torno('taza', suaviza([(0, 0), (.032, 0), (.05, .03), (.055, .085), (.047, .085), (.04, .03), (0, .02)], 4), CERAMICA, 24, donde=(-2.55, 7.62, z))
telescopio(lugar(-3.05, 12.1, 0, .25) @ np.diag([1.25, 1.25, 1.25, 1]), LATON, ROBLE)

# ---------------------------------------------------------------- caballete con el vitral de la luna
CAB = lugar(1.72, 8.05, 0, -.20)
cab = Cajas('caballete', 4)
RECARGA = CAB @ np.array([[1, 0, 0, 0], [0, 1, .13, 0], [0, 0, 1, 0], [0, 0, 0, 1]])
for x in (-.40, .34):
    cab.pon(RECARGA, (x, .02, 0), (.06, .06, 1.92), ROBLE)
cab.pon(RECARGA, (-.50, -.05, .60), (1.0, .13, .05), ROBLE)
cab.pon(RECARGA, (-.42, .02, 1.70), (.84, .05, .07), ROBLE)
cab.pon(RECARGA, (-.36, .02, .28), (.72, .05, .05), ROBLE)
W, H = .84, 1.02
for x, z, w, h in ((-W / 2 - .04, .65, .05, H + .02), (W / 2 - .01, .65, .05, H + .02), (-W / 2 - .04, .65, W + .08, .05), (-W / 2 - .04, .65 + H, W + .08, .05)):
    cab.pon(RECARGA, (x, -.03, z), (w, .05, h), NOGAL)
cab.cierra()
v = mueve(RECARGA, [(-W / 2, -.005, .69), (W / 2, -.005, .69), (W / 2, -.005, .66 + H), (-W / 2, -.005, .66 + H)])
malla_np('vitral', v, [(0, 1, 2, 3)], lamina_de('luna', planos.vitral_de_la_luna(), .55), puntos={'uv': np.array([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)])})
tubo('pata', [tuple(q) for q in mueve(CAB, [(0, .30, 1.70), (0, .56, .85), (0, .80, .0)])], .030, ROBLE[2], fino=2)

# cajón con hojas de vidrio de colores
RACK = lugar(2.63, 8.05, 0, -.16)
rack = Cajas('cajon', 4)
for q in range(4):
    rack.pon(RACK, (-.44, -.30, .05 + q * .125), (.88, .03, .115), ROBLE)
    rack.pon(RACK, (-.44, .30, .05 + q * .125), (.88, .03, .115), ROBLE)
    for x in (-.44, .41):
        rack.pon(RACK, (x, -.27, .05 + q * .125), (.03, .57, .115), ROBLE)
for x in (-.46, .40):
    for y in (-.32, .29):
        rack.pon(RACK, (x, y, 0), (.06, .06, .60), NOGAL)
rack.cierra()
panos = Cajas('hoja de vidrio', 7)
for q in range(8):
    x, h = -.37 + q * .098, .86 + .12 * math.sin(q * 2.3)
    panos.pon(RACK @ lugar(x, 0, .08, 0, .05 * math.sin(q * 1.7)), (0, -.22 + .02 * (q % 3), 0), (.020, .46, h), COLORES[(q * 3 + 1) % 7])
    panos.pon(RACK @ lugar(x + .02, 0, .08, 0, .05 * math.sin(q * 1.7)), (0, .02, 0), (.075, .012, h * .92), COLORES[(q * 5 + 2) % 7])
panos.cierra()

# tinaja con mapas del cielo enrollados
torno('tinaja', suaviza([(0, 0), (.13, 0), (.20, .16), (.22, .34), (.17, .52), (.14, .58), (.17, .63), (.15, .63), (.12, .57), (0, .50)], 5), BARRO, 40, donde=(3.18, 8.85, 0))
for q in range(9):
    b, r = q / 9 * TAU, .07 * (q % 3) / 2 + .02
    p0, p1 = np.array([3.18 + r * math.cos(b), 8.85 + r * math.sin(b), .40]), np.array([3.18 + (r + .10) * math.cos(b), 8.85 + (r + .06) * math.sin(b), 1.02 + .13 * ((q * 5) % 4) / 3])
    tornea('rollo', tuple(p0), tuple(p1), [(0, 0), (.036, 0), (.036, 1), (.024, 1), (.020, .985), (0, .985)], PAPEL, 20)
    tornea('liston', tuple(p0 + (p1 - p0) * .70), tuple(p0 + (p1 - p0) * .74), [(.0, 0), (.0385, 0), (.0385, 1), (0, 1)], TELAS[(q * 2 + 1) % 9], 20)

# macetas junto a los escalones
for bx, by, t in ((-3.55, 19.9, .30), (1.35, 19.9, .30)):
    maceta(lugar(bx, by), (0, 0, 0), t, BARRO)
    n = 60
    d = az.standard_normal((n, 3)) * [1, 1, .6] + [0, 0, .75]
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    hojas('hoja', np.tile([bx, by, t * 1.6], (n, 1)) + d * .10, d, np.cross(d, [1, 0, 0]) + [0, -.4, .7], az.uniform(.35, .62, n), .16, HOJA, az.uniform(.2, .95, n))

# ---------------------------------------------------------------- luz de tarde, la misma del dibujo
escena.world.use_nodes = True
fondo = escena.world.node_tree.nodes['Background'] if 'Background' in escena.world.node_tree.nodes else escena.world.node_tree.nodes.new('ShaderNodeBackground')
fondo.inputs[0].default_value, fondo.inputs[1].default_value = rgb('#ffe9cc'), .78
foco((-6.5, 5, 7.5), (-.5, 11, .5), '#fff0cc', 620, 5)
foco((5.5, 6, 6.0), (0, 10, .5), '#ffe2a4', 420, 4)
foco((-.8, 24.5, 9.5), (-.6, 12, .5), '#ffe6f0', 900, 4)
foco((-1, 2, 5), (-1, 26, 3), '#ffeccc', 900, 4)
d = bpy.data.lights.new('luz del cristal', 'POINT')
d.energy, d.color, d.shadow_soft_size = 34, rgb('#9fe4ff')[:3], .25
objeto('luz del cristal', d, donde=(MX, MY - .3, 1.75))
cam = bpy.data.cameras.new('camara')
cam.lens, cam.shift_x, cam.shift_y = planos.FOCO / planos.ANCHO * 36, (planos.ANCHO / 2 - planos.FUGA[0]) / planos.ANCHO, (planos.FUGA[1] - planos.ALTO / 2) / planos.ANCHO
o = objeto('camara', cam, donde=(0, 0, planos.OJO))
o.rotation_euler = (math.pi / 2, 0, 0)
escena.camera = o
alto = round(ancho * planos.ALTO / planos.ANCHO)
foto(ruta + '.png', ancho, alto, muestras)
foto_lineas(ruta + '.exr', ancho, alto, grupos={'piso': 900, 'alfombra': 901, 'lucero': 903, 'hoja': 904, 'cristal que flota': 905, 'aro': 906, 'cuenta': 907, 'esquirla': 908})
