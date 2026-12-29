"""Eclipse Dorado, modelado: cristal facetado, aro de reloj labrado, eclipse vivo dentro y garra de piedra."""
import math
import random
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Vector

from comun import *

random.seed(28)
ruta, lado, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()

# --- materiales
ORO = oro('#ffcf5c', '#c47a1c', .34, .5)
ORO_FINO = oro('#ffe28f', '#e09a35', .28, .2)
PLATA = material('plata', lambda k: k.sale(k.principal(Base_Color='#c9ccd8', Metallic=1.0, Roughness=.24)))


def _vidrio(k):
    capa = k.n('LayerWeight', .32, _s=1)
    cara = k.n('Attribute', _p={'attribute_name': 'cara'}, _s=2)
    tinte = k.mezcla(k.rampa(capa, (.0, 0.0), (.70, 1.0)), '#ddd0ff', '#5f38c4')
    tinte = k.mezcla(k.mat('MULTIPLY', cara, .50), tinte, '#7a4fd8')
    claro = k.n('BsdfTransparent', tinte)
    brillo = k.principal(Base_Color='#7a4fe0', Roughness=.07, Specular_IOR_Level=.9, Coat_Weight=.6, Coat_Roughness=.03, Emission_Color='#6a35e0', Emission_Strength=k.mat('MULTIPLY', capa, .22))
    mezcla = k.n('MixShader', k.mat('ADD', .05, k.mat('ADD', k.mat('MULTIPLY', capa, .5), k.mat('MULTIPLY', cara, .20))), claro, brillo)
    k.sale(mezcla)


VIDRIO = material('vidrio', _vidrio)


def _liquido(k):
    c = k.coord()
    xyz = k.n('SeparateXYZ', c)
    x, z = xyz, xyz.node.outputs[2]
    zz = k.mat('ADD', z, .03)
    r = k.mat('SQRT', k.mat('ADD', k.mat('MULTIPLY', x, x), k.mat('MULTIPLY', zz, zz)))
    # nebulosa: ruido torcido en dos colores
    tuerce = k.ruido(k.coord(escala=(1.6, 1.6, 2.4)), 1.5, 5, .55, 2.2)
    fina = k.ruido(k.coord(escala=(1, 1, 1.8), mueve=(3, 1, 2)), 4.2, 8, .62, 1.4)
    fondo = k.rampa(tuerce, (.32, '#07021a'), (.52, '#1c0a4a'), (.66, '#4b1a9c'), (.80, '#b650d8'))
    vela = k.rampa(k.mat('MULTIPLY', k.mat('ABSOLUTE', k.mat('SUBTRACT', fina, .5)), 9.0), (.0, '#c9812a'), (.07, '#5a2408'), (.2, '#000000'))
    color = k.mezcla(1.0, fondo, vela, 'ADD')
    # corona: resplandor que se deshace en rayos
    direccion = k.n('VectorMath', k.n('CombineXYZ', x, 0.0, zz), _p={'operation': 'NORMALIZE'})
    rayo = k.ruido(k.n('Mapping', direccion, Scale=(5, 5, 5)), 2.2, 4, .65)
    ancho = k.mat('ADD', .05, k.mat('MULTIPLY', k.mat('POWER', rayo, 1.9), .85))
    corona = k.mat('POWER', k.mat('MAXIMUM', 0.0, k.mat('SUBTRACT', 1.0, k.mat('DIVIDE', k.mat('SUBTRACT', r, .255), ancho))), 1.7)
    halo = k.mat('POWER', k.mat('MAXIMUM', 0.0, k.mat('SUBTRACT', 1.0, k.mat('DIVIDE', r, .58))), 2.0)
    luz = k.rampa(corona, (.0, '#000000'), (.25, '#c4500a'), (.6, '#ffb52e'), (1.0, '#fff4c4'))
    color = k.mezcla(1.0, color, luz, 'ADD')
    color = k.mezcla(k.mat('MULTIPLY', halo, .9), color, '#ff9a2e', 'ADD')
    # estrellas
    puntos = k.n('TexVoronoi', _s=0, Vector=k.coord(escala=(11, 11, 11)), Scale=1.0, _p={'feature': 'F1'})
    estrella = k.rampa(puntos, (.0, 1.0), (.035, 1.0), (.07, 0.0))
    color = k.mezcla(k.mat('MULTIPLY', estrella, .9), color, '#fff2c0', 'ADD')
    k.sale(k.principal(Base_Color='#12062e', Roughness=.18, Emission_Color=color, Emission_Strength=1.3))


LIQUIDO = material('liquido', _liquido)


def _piedra(k):
    c = k.coord()
    grano = k.ruido(c, 9, 9, .68)
    grieta = k.n('TexVoronoi', Vector=k.n('VectorMath', c, k.n('VectorMath', k.ruido(c, 4, 4, color=True), (.3, .3, .3), _p={'operation': 'MULTIPLY'}), _p={'operation': 'ADD'}), Scale=3.6, _p={'feature': 'DISTANCE_TO_EDGE'})
    hueco = k.n('AmbientOcclusion', Distance=.12, _s=1, _p={'samples': 6})
    color = k.rampa(grano, (.25, '#565064'), (.52, '#8f88a0'), (.78, '#d6d0e0'))
    color = k.mezcla(k.rampa(grieta, (.0, 1.0), (.05, 0.0)), color, '#2a2236')
    color = k.mezcla(k.rampa(hueco, (.2, .8), (.8, 0.0)), color, '#2c1d47')
    alto = k.mat('ADD', k.mat('MULTIPLY', grano, .7), k.mat('MULTIPLY', k.rampa(grieta, (.0, 0.0), (.09, 1.0)), .5))
    k.sale(k.principal(Base_Color=color, Roughness=.62, Normal=k.relieve(alto, .7, .035)))


PIEDRA = material('piedra', _piedra)


def _gema(claro, medio, hondo, luz=.5):
    def hace(k):
        capa = k.n('LayerWeight', .4, _s=1)
        cara = k.n('Attribute', _p={'attribute_name': 'cara'}, _s=2)
        base = k.mezcla(cara, medio, claro)
        base = k.mezcla(k.mat('MULTIPLY', capa, .8), base, hondo)
        k.sale(k.principal(Base_Color=base, Roughness=.05, Specular_IOR_Level=1.0, Coat_Weight=1.0, Coat_Roughness=.02, Emission_Color=base, Emission_Strength=luz))
    return hace


AMATISTA = material('amatista', _gema('#d9bfff', '#7d45e0', '#2c0f78', .42))
ESMERALDA = material('esmeralda', _gema('#8dffb0', '#1fae5c', '#06502e', .45))


def caras_al_azar(o, desde=0.0, hasta=1.0):
    a = o.data.attributes.new('cara', 'FLOAT', 'FACE')
    a.data.foreach_set('value', [random.uniform(desde, hasta) for _ in o.data.polygons])


# --- el cristal: hileras de triángulos, planas, con el canto redondeado
def cristal():
    gajos, filas, v, c = 14, [], [], []
    for i, fi in enumerate(np.linspace(-.41 * math.pi, .385 * math.pi, 9)):
        r, z = math.cos(fi) * 1.0, math.sin(fi) * 1.0
        filas.append(len(v))
        v += [(r * math.cos(a), r * math.sin(a), z) for a in ((g + (i % 2) / 2) * TAU / gajos for g in range(gajos))]
    for i in range(len(filas) - 1):
        a, b, s = filas[i], filas[i + 1], i % 2
        for g in range(gajos):
            h = (g + 1) % gajos
            c += [(a + g, a + h, b + (h if s else g)), (b + (h if s else g), b + ((g + 2) % gajos if s else h), a + h)] if s else [(a + g, a + h, b + g), (b + g, a + h, b + h)]
    medio = lambda f: np.mean([v[i] for i in f], axis=0)
    c = [f for f in c if not (medio(f)[1] < 0 and math.hypot(medio(f)[0], medio(f)[2]) < .68)]
    o = malla('cristal', v, c, VIDRIO, suave=False)
    caras_al_azar(o)
    modifica(o, 'BEVEL', width=.012, segments=2, limit_method='ANGLE', angle_limit=.05)
    return o


cristal()


def _ventana(k):
    capa = k.n('LayerWeight', .25, _s=1)
    brillo = k.principal(Base_Color='#8f6cf0', Roughness=.04, Coat_Weight=1.0, Coat_Roughness=.02)
    k.sale(k.n('MixShader', k.mat('ADD', .035, k.mat('MULTIPLY', capa, .35)), k.n('BsdfTransparent', '#f3edff'), brillo))


ventana = torno('ventana', [(1.0 * math.sin(f), 1.0 * math.cos(f)) for f in np.linspace(math.asin(.655), .001, 40)], material('ventana', _ventana), 96)
ventana.rotation_euler = (math.pi / 2, 0, 0)
# aristas de luz: un hilo claro sobre cada unión del facetado
hilos = bpy.data.objects['cristal'].copy()
hilos.data = hilos.data.copy()
malla_hilos = bmesh.new()
malla_hilos.from_mesh(hilos.data)
bmesh.ops.delete(malla_hilos, geom=[f for f in malla_hilos.faces if f.calc_center_median().y > -.05], context='FACES')
malla_hilos.to_mesh(hilos.data)
hilos.name = 'aristas'
hilos.modifiers.clear()
hilos.data.materials.clear()
hilos.data.materials.append(material('arista', lambda k: k.sale(k.n('MixShader', .55, k.n('BsdfTransparent', '#ffffff'), k.principal(Base_Color='#e6d8ff', Roughness=.1, Emission_Color='#b794ff', Emission_Strength=.5)))))
bpy.context.scene.collection.objects.link(hilos)
modifica(hilos, 'WIREFRAME', thickness=.010)

# --- cuello, labio y pie
CUELLO = suaviza([(.42, .90), (.33, .99), (.285, 1.10), (.285, 1.24), (.30, 1.33)], 6)
o = torno('cuello', CUELLO, VIDRIO)
caras_al_azar(o, .2, .3)
o = torno('labio', suaviza([(.24, 1.33), (.36, 1.32), (.405, 1.37), (.405, 1.42), (.36, 1.475), (.25, 1.47)], 6), VIDRIO)
caras_al_azar(o, .75, .85)
CORCHO = material('corcho', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 22, 5), (.35, '#7a4a26'), (.65, '#d9a566')), Roughness=.85, Normal=k.relieve(k.ruido(k.coord(), 40, 4), .5, .02))))
torno('corcho', [(0, 1.12), (.235, 1.12), (.25, 1.5), (0, 1.5)], CORCHO)
torno('pie', suaviza([(.40, -.90), (.41, -.98), (.47, -1.07), (.56, -1.14), (.575, -1.22), (.53, -1.26), (0, -1.26)], 6), oro('#f0b548', '#9a5a1c', .36, .8))
for r, z, g in ((.425, -.965, .022), (.575, -1.155, .024), (.565, -1.245, .02), (.315, 1.015, .02)):
    tubo('filo', [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, TAU, 40, endpoint=False)], g, ORO_FINO, cerrado=True)
# gemas engastadas en el pie
for i in range(14):
    a = i / 14 * TAU + TAU / 28 - math.pi / 2
    mira = Vector((math.cos(a), math.sin(a), .75)).to_track_quat('Z', 'Y').to_euler()
    donde = (math.cos(a) * .50, math.sin(a) * .50, -1.075)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.052, location=donde, rotation=mira)
    g = bpy.context.object
    g.scale = (1.25, .85, .7)
    g.data.materials.append(AMATISTA)
    caras_al_azar(g)
    tubo('engaste', [(math.cos(t) * .070, math.sin(t) * .050, 0) for t in np.linspace(0, TAU, 14, endpoint=False)], .012, ORO_FINO, cerrado=True, fino=4, vueltas=4, donde=donde, giro=mira)

# --- el líquido, con su superficie en ola
NIVEL = .36
perfil = [(.94 * math.cos(f), .94 * math.sin(f)) for f in np.linspace(-1.35, math.asin(NIVEL / .94), 40)]
torno('liquido', perfil, LIQUIDO, 128)
anillos, v, c = 26, [], []
for i in range(anillos + 1):
    r = i / anillos * .850
    for g in range(96):
        a = g / 96 * TAU
        x, y = r * math.cos(a), r * math.sin(a)
        v.append((x, y, NIVEL + .018 * math.sin(x * 7 + y * 3) + .014 * math.sin(y * 9 - x * 4)))
for i in range(anillos):
    for g in range(96):
        h = (g + 1) % 96
        c.append((i * 96 + g, i * 96 + h, (i + 1) * 96 + h, (i + 1) * 96 + g))
malla('superficie', v, c, material('superficie', lambda k: k.sale(k.principal(Base_Color='#6a3fd0', Roughness=.08, Emission_Color=k.rampa(k.ruido(k.coord(), 5, 4, tuerce=2), (.4, '#3a1a90'), (.62, '#ffb52e'), (.75, '#fff0b0')), Emission_Strength=.9))))
orilla = [(.855 * math.cos(a), .855 * math.sin(a), NIVEL + .012 + .016 * math.sin(6.2 * math.cos(a) + 3 * math.sin(a))) for a in np.linspace(0, TAU, 90, endpoint=False)]
tubo('orilla', orilla, .017, luz_propia('#ffc23a', 3.4), cerrado=True)

# --- la luna
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=.262, location=(0, -.90, -.03))
luna = bpy.context.object
luna.scale = (1, .28, 1)
for p in luna.data.polygons:
    p.use_smooth = True


def _luna(k):
    c = k.coord()
    crater = k.n('TexVoronoi', Vector=k.coord(escala=(1, .3, 1)), Scale=9.0, _p={'feature': 'SMOOTH_F1'})
    alto = k.mat('ADD', k.rampa(crater, (.1, 0.0), (.34, 1.0), (.42, .8)), k.mat('MULTIPLY', k.ruido(c, 20, 6), .5))
    canto = k.n('LayerWeight', .25, _s=1)
    k.sale(k.principal(Base_Color=k.rampa(alto, (.2, '#0b0422'), (.9, '#2f1a66')), Roughness=.7, Normal=k.relieve(alto, .8, .05), Emission_Color='#ffb648', Emission_Strength=k.mat('MULTIPLY', k.mat('POWER', canto, 3.0), 3.0)))


luna.data.materials.append(material('luna', _luna))

# --- el aro del reloj, de frente
FRENTE = -.785
marco = bpy.data.objects.new('marco', None)
escena.collection.objects.link(marco)
marco.location, marco.rotation_euler, marco.scale = (0, FRENTE, 0), (math.pi / 2, 0, 0), (.87,) * 3
torno('aro', [(.64, -.10), (.64, .028), (.652, .05), (.672, .058), (.690, .05), (.698, .024), (.806, .024), (.814, .05), (.834, .060), (.856, .05), (.868, .02), (.868, -.12)], ORO, 160, padre=marco)
VIOLETA = material('esmalte', lambda k: k.sale(k.principal(Base_Color='#3b1a8f', Roughness=.12, Coat_Weight=1.0, Emission_Color='#4a1fc0', Emission_Strength=.25)))
torno('esmalte', [(.70, .0275), (.804, .0275)], VIOLETA, 128, padre=marco)


def roleo(giro, espejo):
    """Un roleo de filigrana con su hojita, dentro de la canal del aro."""
    puntos, radios = [], []
    for t in np.linspace(0, 1, 15):
        a = 5.2 * t
        r = .034 * (1 - t) + .004
        puntos.append((.072 - .05 * t + r * math.cos(a) - .034, -.012 + r * math.sin(a) + .006 * t))
        radios.append(.0135 * (1 - .5 * t))
    puntos = [(-.105, .018), (-.07, -.024), (-.03, -.026)] + puntos
    radios = [.004, .010, .013] + radios
    r0 = .752
    lugar = []
    for x, y in puntos:
        a = giro + espejo * x / r0
        lugar.append(((r0 + y) * math.sin(a), (r0 + y) * math.cos(a), .034))
    tubo('roleo', lugar, radios, ORO_FINO, fino=3, vueltas=6, padre=marco)


for i in range(24):
    roleo((i + .5) * TAU / 24, 1 if i % 2 else -1)


def punta(giro, largo, ancho, alto, mat, r0=.754, z=.03):
    """Estrella de cuatro puntas, tallada en facetas."""
    v = [(0, 0, alto)]
    for i in range(8):
        r = (largo if i % 4 == 0 else ancho if i % 2 == 0 else ancho * .46)
        v.append((math.sin(i * TAU / 8) * r, math.cos(i * TAU / 8) * r, 0))
    o = malla('punta', v, [(0, 1 + (i + 1) % 8, 1 + i) for i in range(8)], mat, suave=False, padre=marco)
    o.location, o.rotation_euler = (r0 * math.sin(giro), r0 * math.cos(giro), z), (0, 0, -giro)
    caras_al_azar(o)
    return o


for i in range(12):
    a = i / 12 * TAU
    if i % 3 == 0:
        punta(a, .245, .165, .095, ORO_FINO)
    else:
        torno('engaste', suaviza([(.052, .0), (.054, .03), (.044, .045), (.036, .035)], 3), ORO_FINO, 24, padre=marco).location = (.754 * math.sin(a), .754 * math.cos(a), .02)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.043)
        g = bpy.context.object
        g.parent, g.location, g.scale = marco, (.754 * math.sin(a), .754 * math.cos(a), .045), (1, 1, .8)
        g.data.materials.append(AMATISTA)
        caras_al_azar(g)


# --- las manecillas
def manecilla(largo, w, giro, z):
    v = [(0, -.10, 0), (w * .5, -.08, 0), (w * .42, largo * .56, 0), (w * 1.9, largo * .68, 0), (0, largo, 0), (-w * 1.9, largo * .68, 0), (-w * .42, largo * .56, 0), (-w * .5, -.08, 0)]
    eje = [(0, -.09, .02), (0, largo * .56, .02), (0, largo * .70, .03)]
    c = [(0, 1, 8), (1, 2, 9, 8), (2, 3, 10, 9), (3, 4, 10), (4, 5, 10), (5, 6, 9, 10), (6, 7, 8, 9), (7, 0, 8)]
    o = malla('manecilla', v + eje, c, ORO_FINO, suave=False, padre=marco)
    o.location, o.rotation_euler = (0, 0, z), (0, 0, -giro)


manecilla(.53, .030, math.radians(62), .315)
manecilla(.41, .036, math.radians(-48), .335)
torno('eje', suaviza([(.062, .28), (.066, .36), (.05, .395), (0, .40)], 5), ORO, 48, padre=marco)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.032)
g = bpy.context.object
g.parent, g.location = marco, (0, 0, .40)
g.data.materials.append(AMATISTA)
caras_al_azar(g)

# --- la garra de piedra y su cristal
v = [(0, 0, 2.30)] + [(.17 * math.cos(a), .17 * math.sin(a), 2.12) for a in np.linspace(0, TAU, 7, endpoint=False)] + [(.245 * math.cos(a + .45), .245 * math.sin(a + .45), 1.86) for a in np.linspace(0, TAU, 7, endpoint=False)] + [(.16 * math.cos(a), .16 * math.sin(a), 1.58) for a in np.linspace(0, TAU, 7, endpoint=False)] + [(0, 0, 1.5)]
c = []
for i in range(7):
    j = (i + 1) % 7
    c += [(0, 1 + i, 1 + j), (1 + i, 8 + i, 1 + j), (1 + j, 8 + i, 8 + j), (8 + i, 15 + j, 8 + j), (8 + i, 15 + i, 15 + j), (15 + i, 22, 15 + j)]
o = malla('punta de cristal', v, c, AMATISTA, suave=False)
caras_al_azar(o)
modifica(o, 'BEVEL', width=.008, segments=2)

torno('base de garra', suaviza([(.24, 1.45), (.325, 1.47), (.345, 1.53), (.30, 1.60), (.18, 1.62)], 6), PIEDRA, 64)
for i in range(5):
    a = -math.pi / 2 + (i + .5) * TAU / 5
    camino = [(.24, 1.50), (.36, 1.62), (.425, 1.80), (.40, 1.98), (.31, 2.13), (.185, 2.25)]
    fino = suaviza(camino, 5)
    radios = [.115 * (1 - (t / (len(fino) - 1)) ** 1.5) * (1 + .10 * math.cos(t * 2.1)) + .006 for t in range(len(fino))]
    o = a_malla(tubo('garra', [(r * math.cos(a), r * math.sin(a), z) for r, z in fino], radios, PIEDRA, fino=9, vueltas=5))
    modifica(o, 'SUBSURF', levels=1, render_levels=1)
    tx = bpy.data.textures.new('roca', 'CLOUDS')
    tx.noise_scale, tx.noise_depth = .10, 3
    modifica(o, 'DISPLACE', texture=tx, strength=.05, mid_level=.5, texture_coords='GLOBAL')
    for p in o.data.polygons:
        p.use_smooth = True


# --- la cadenita y la flecha
def cadena(camino, cada=.062, tam=.040):
    p = [np.array(x) for x in camino]
    largo = np.concatenate([[0], np.cumsum([np.linalg.norm(b - a) for a, b in zip(p, p[1:])])])
    for k, d in enumerate(np.arange(0, largo[-1], cada)):
        i = min(len(p) - 2, int(np.searchsorted(largo, d, 'right') - 1))
        f = (d - largo[i]) / (largo[i + 1] - largo[i])
        aqui, va = p[i] + (p[i + 1] - p[i]) * f, Vector(p[i + 1] - p[i]).normalized()
        o = tubo('eslabon', [(math.cos(a) * tam * 1.25, math.sin(a) * tam * .78, 0) for a in np.linspace(0, TAU, 12, endpoint=False)], .0125, PLATA, cerrado=True, fino=4, vueltas=4)
        fuera = Vector((aqui[0], aqui[1], 0)).normalized()
        m = Matrix([va, va.cross(fuera), fuera]).transposed().to_4x4()
        o.matrix_world = Matrix.Translation(aqui) @ m @ Matrix.Rotation(math.pi / 2 * .8 * (k % 2), 4, 'X')


for z, cae in ((1.185, .035), (1.105, .055)):
    cadena([(.325 * math.cos(a), .325 * math.sin(a), z + cae * math.sin(a)) for a in np.linspace(0, TAU, 60)])
baja = [(.17, -.285, 1.03)] + [(x, -math.sqrt(max(0, 1.05 - x * x - z * z)) - .02, z) for x, z in ((.23, .95), (.28, .88), (.315, .80))] + [(.332, -.80, .755), (.342, -.90, .715), (.345, -.955, .665)]
cadena(suaviza(baja, 6), .056, .034)
fx, fz = .345, .66
fy = -math.sqrt(1 - fx * fx - .42 ** 2) - .12
FLECHA = [(0, 0), (.055, -.05), (.03, -.075), (.045, -.21), (.115, -.185), (0, -.41), (-.115, -.185), (-.045, -.21), (-.03, -.075), (-.055, -.05)]
eje = [(0, -.02), (0, -.2), (0, -.3)]
v = [(x, 0, z) for x, z in FLECHA] + [(0, -.045, -.05), (0, -.05, -.20), (0, -.06, -.255)]
c = [(0, 1, 10), (1, 2, 10), (2, 3, 11, 10), (3, 4, 12, 11), (4, 5, 12), (5, 6, 12), (6, 7, 11, 12), (7, 8, 10, 11), (8, 9, 10), (9, 0, 10)]
f = malla('flecha', v, [tuple(reversed(x)) for x in c], ESMERALDA, suave=False, donde=(fx, fy, fz))
f.rotation_euler = (math.radians(-12), 0, math.radians(8))
caras_al_azar(f)
o = tubo('filo de flecha', [(x, 0, z) for x, z in FLECHA for _ in range(2)], .0125, PLATA, cerrado=True, fino=4, vueltas=3, donde=f.location)
o.rotation_euler = f.rotation_euler

# --- luces: ventana arriba a la izquierda, relleno tibio y contraluz violeta
mundo = Nodos(escena.world.node_tree if escena.world.node_tree else setattr(escena.world, 'use_nodes', True) or escena.world.node_tree)
altura = mundo.n('SeparateXYZ', mundo.n('TexCoord', _s=0), _s=2)
fondo = mundo.rampa(mundo.mat('ADD', mundo.mat('MULTIPLY', altura, .5), .5), (.0, '#3a1c5c'), (.42, '#8a62a8'), (.62, '#ffe9cf'), (1.0, '#ffffff'))
salida = mundo.t.nodes.new('ShaderNodeOutputWorld')
mundo.t.links.new(mundo.n('Background', fondo, .8), salida.inputs[0])
foco((-3.4, -4.6, 4.4), (0, 0, .2), '#fff4e0', 420, 1.6, 2.4)
foco((-1.2, -6.5, .4), (0, 0, 0), '#ffe9d0', 70, 3)
foco((3.8, 1.6, 1.6), (0, 0, .2), '#c07aff', 460, 1.2, 3.5)
foco((-3.6, 2.4, .2), (0, 0, 0), '#6fa8ff', 260, 1, 3.5)
foco((0, -2.0, 5.2), (0, 0, 1.8), '#fff0d0', 90, 1.4)
camara((0, -13.2, 2.75), (0, 0, .46), 116)
foto(ruta + '.png', lado, round(lado * 1.2), muestras)
foto_lineas(ruta + '.exr', lado, round(lado * 1.2), ('ventana', 'aristas'))
