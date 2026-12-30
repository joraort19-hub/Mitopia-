"""El puesto de Ciudad Coralina: conchas y perlas bajo una gran venera, a la orilla del arrecife."""
import math
import sys

import bpy
import numpy as np

from bosque import follaje, hojas, malla_np, roca
from mercado import NADA, Bolas, canasta, mostrador, mueve, pintado, retrata, siembra, tejido, terreno, vidrio_claro
from modelo import TAU, limpia, liso, malla, material, objeto, oro, rgb, suaviza, torno, tubo
from muebles import Cajas, lugar, madera

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(12)


def _arena(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    a, b = k.ruido(c, 1.1, 5, .6), k.ruido(c, 24, 4, .7)
    x = k.n('SeparateXYZ', c)
    surco = k.mat('SINE', k.mat('ADD', k.mat('MULTIPLY', x.node.outputs[1], 22.0), k.mat('MULTIPLY', a, 16.0)))
    k.sale(k.principal(Base_Color=k.mezcla(k.rampa(surco, (.30, .30), (.62, 0.0)), k.rampa(k.mat('ADD', k.mat('MULTIPLY', a, .8), k.mat('MULTIPLY', b, .2)), (.34, '#e3bd84'), (.66, '#fbe6bd')), '#c89a62'),
                       Roughness=.9, Normal=k.relieve(k.mat('ADD', k.mat('MULTIPLY', surco, .4), b), .35, .04)))


def nacar(orilla='#f8a8b8', medio='#ffe0dc', centro='#fff6ee', brillo=.5):
    """Concha: el tono cambia a lo largo del radio (atributo ``tono``), con brillo de perla."""

    def hace(k):
        t = k.n('Attribute', _p={'attribute_name': 'tono'}, _s=2)
        reflejo = k.rampa(k.n('LayerWeight', .4, _s=1), (.2, '#ffffff'), (.6, '#e6d8ff'), (.95, '#a8e6ee'))
        k.sale(k.principal(Base_Color=k.mezcla(.35, k.rampa(t, (.0, centro), (.45, medio), (.95, orilla)), reflejo, 'MULTIPLY'), Roughness=.35, Coat_Weight=brillo, Coat_Roughness=.12))

    return material('nacar', hace)


def poroso(claro, medio, hondo):
    """Coral: puntitos claros sobre la rama."""

    def hace(k):
        punto = k.rampa(k.n('TexVoronoi', Vector=k.coord(), Scale=26.0), (.10, 1.0), (.30, 0.0))
        k.sale(k.principal(Base_Color=k.mezcla(k.mat('MULTIPLY', punto, .7), k.rampa(k.ruido(k.coord(), 5, 4), (.3, hondo), (.65, medio)), claro), Roughness=.6, Normal=k.relieve(punto, .5, .03)))

    return material('coral', hace)


ARENA = material('arena', _arena)
TABLA, CLARA = madera('#c8a27c', '#94704f', '#543a28'), madera('#e2c8a4', '#b8936a', '#735338')
VENERA, VENERA_DENTRO = nacar('#f58fa8', '#ffc6c4', '#fff0dc', .3), nacar('#ff9fc0', '#ffd9cf', '#a9ece6', .8)
CONCHAS = [nacar('#ff9e7a', '#ffd2b4', '#fff2dc'), nacar('#c79af0', '#e8d2ff', '#fff6ff'), nacar('#6fcfd0', '#c6f2ea', '#fffbe8'), nacar('#f7c95c', '#ffe9a8', '#fffbe8'), nacar('#ff8fb0', '#ffd0dc', '#fff4ee')]
CORAL = [poroso('#fff0e2', '#f2705f', '#b93a48'), poroso('#ffe2f4', '#d063c0', '#8a2f92'), poroso('#fff6c8', '#f3b536', '#c07a1c'), poroso('#e6ddff', '#8d6be0', '#5a3aa8')]
ORO, RED, CUERDA = oro('#ffd972', '#d6922a', .32, .4, .85), liso('#d9c49a', .9), liso('#a98a5c', .85)
PERLA, PERLA_ROSA = (liso(c, .16, Coat_Weight=1.0, Coat_Roughness=.05, Sheen_Weight=.3) for c in ('#fff6f0', '#ffc9da'))
ALGA, TALLO = follaje('#c8f08a', '#5cc884', '#2a8a72', .45), liso('#3fa87a', .6)
BRILLA = material('pelota de luz', lambda k: k.sale(k.n('Emission', k.rampa(k.n('LayerWeight', .5, _s=1), (.0, '#eaffff'), (.5, '#7fe9ee'), (1.0, '#2f9fc4')), 1.25)))
MIMBRE, VARA = tejido('#e8c68a', '#bd8f52', '#6f4a26'), liso('#a87a44', .8)
VIDRIO, COLOR = vidrio_claro('#e4fbff', .26), pintado(.35, 0, .6)
cajas, bolas = Cajas('tabla', 7), Bolas('perla', COLOR)
M = NADA

RX, RY = 2.86, 1.98
dentro, altura = terreno(RX, RY, ARENA, 23, .05, .18)
piso = lambda x, y: float(altura(x, y))

# ---------------------------------------------------------------- formas del mar


def venera(m, r, mat, medio=62, costillas=11, comba=.30, fondo=.12, nombre='venera', gruesa=.0, filas=26):
    """Concha de abanico: la bisagra en el origen, abre hacia -y y se comba hacia arriba (z). Devuelve su orilla."""
    n = costillas * 10 + 1
    g = np.radians(np.linspace(-medio, medio, n))
    t = np.linspace(fondo, 1, filas)
    G, T = np.meshgrid(g, t)
    fase = (np.degrees(G) + medio) / (2 * medio) * costillas
    lomo = np.abs(np.sin(np.pi * fase))**.75
    R = r * T * (1 - .16 * (G / math.radians(medio))**2) * (1 + .055 * (lomo - .5) * T**3)
    z = r * comba * np.sin(np.pi * np.minimum(T * .80, 1)) * (1 - .55 * (G / math.radians(medio))**2) + r * .035 * lomo * T
    v = np.stack([R * np.sin(G), -R * np.cos(G), z], -1)
    q = v.reshape(-1, 3)
    i = (np.arange(filas - 1)[:, None] * n + np.arange(n - 1)[None]).ravel()
    c = np.stack([i, i + n, i + n + 1, i + 1], 1)
    tono = np.clip(T + .10 * np.sin(T * 34) * T - .12 * (1 - lomo), 0, 1).ravel()
    malla_np(nombre, mueve(m, q), c, mat, puntos={'tono': tono})
    if gruesa:
        malla_np(nombre + ' por dentro', mueve(m, q - [0, 0, gruesa]), c[:, ::-1], VENERA_DENTRO if mat is VENERA else mat, puntos={'tono': T.ravel()})
    for s in (-1, 1):                                          # las orejas de la bisagra
        w = np.array([(0, .05 * r, 0), (s * .24 * r, .05 * r, .0), (s * .26 * r, -.10 * r, .03 * r), (s * .10 * r, -.16 * r, .06 * r), (0, -.10 * r, .06 * r)])
        malla(nombre, [tuple(p) for p in np.concatenate([mueve(m, w), mueve(m, w - [0, 0, .03 * r])])],
              [(0, 1, 2, 3, 4)[::s], (5, 6, 7, 8, 9)[::-s]] + [(a, (a + 1) % 5, 5 + (a + 1) % 5, 5 + a)[::-s] for a in range(5)], mat, False)
    return mueve(m, v[-1]), mueve(m, v[:, [0, -1]].reshape(-1, 3))


def caracol(donde, tam, mat, giro=0.0, acuesta=.0, vueltas=4.2, alto=1.5, abre=.52):
    """Caracol: un tubo que da vueltas y crece hasta su boca."""
    n, lados = 190, 18
    t = np.linspace(0, 1, n)
    k = np.exp((t - 1) * 3.1)
    a = t * vueltas * TAU
    eje = np.stack([k * .56 * np.cos(a), k * .56 * np.sin(a), alto * (1 - k)], 1)
    r = k * abre
    b = np.linspace(0, TAU, lados, endpoint=False)
    rad = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
    v = eje[:, None] + (rad[:, None] * np.cos(b)[None, :, None] + np.array([0, 0, 1.0]) * np.sin(b)[None, :, None] * .92) * (r * (1 + .07 * np.abs(np.sin(a * 3))))[:, None, None]
    v = v.reshape(-1, 3) * tam
    c, s = math.cos(acuesta), math.sin(acuesta)
    v = v @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]])
    v[:, 2] -= v[:, 2].min()
    i = np.arange(lados)
    caras = np.concatenate([np.stack([f * lados + i, f * lados + (i + 1) % lados, (f + 1) * lados + (i + 1) % lados, (f + 1) * lados + i], 1) for f in range(n - 1)])
    m = lugar(*donde, giro)
    malla_np('caracol', mueve(m, v), caras, mat, puntos={'tono': np.repeat(.5 + .5 * np.sin(a * 6.0) * .55 + .2 * t, lados).clip(0, 1)})


def estrella(donde, r, color, giro=0.0, inclina=0.0):
    """Estrella de mar regordeta: una hilera de granitos claros por brazo, pintada en su propia piel."""
    n, filas = 200, 26
    a = np.linspace(0, TAU, n, endpoint=False)
    punta = .42 + .58 * np.abs(np.cos((a - math.pi / 2) * 2.5))**2.6
    Q, A = np.meshgrid(np.linspace(0, 1, filas), a, indexing='ij')
    R = Q * punta[None]
    v = np.stack([np.cos(A) * R, np.sin(A) * R, .22 * np.sqrt(np.maximum(0, 1 - Q**2.4)) * (1 - .45 * Q)], -1).reshape(-1, 3)
    tinte = np.tile(rgb(color)[:3], (len(v), 1))
    for b in range(5):
        g = math.pi / 2 + b * TAU / 5
        for q in np.arange(.14, .86, .125):
            d = np.hypot(v[:, 0] - math.cos(g) * q, v[:, 1] - math.sin(g) * q)
            cerca = np.clip(1.6 - d / .036, 0, 1)[:, None]
            tinte = tinte * (1 - cerca) + np.array(rgb('#fff3d0')[:3]) * cerca
    v = v * r
    if inclina:
        c, s = math.cos(inclina), math.sin(inclina)
        v = v @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]])
    i = np.arange(n)
    caras = np.concatenate([np.stack([f * n + i, (f + 1) * n + i, (f + 1) * n + (i + 1) % n, f * n + (i + 1) % n], 1) for f in range(filas - 1)])
    malla_np('estrella', mueve(lugar(*donde, giro), v), caras, COLOR, puntos={'color': tinte})


def funde(piezas, mat, fino, nombre='coral'):
    """Une varias piezas en una sola piel, para que las ramas nazcan unas de otras sin costura."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in piezas:
        o.select_set(True)
    bpy.context.view_layer.objects.active = piezas[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = nombre
    o.data.materials.clear()
    o.data.materials.append(mat)
    m = o.modifiers.new('piel', 'REMESH')
    m.mode, m.voxel_size, m.use_smooth_shade = 'VOXEL', fino, True
    s = o.modifiers.new('suave', 'SMOOTH')
    s.factor, s.iterations = .5, 7
    return o


def palo(a, b, g0, g1, curva=(0, 0, 0)):
    """Rama con la punta redonda, para fundirla con las demás."""
    a, b = np.array(a, float), np.array(b, float)
    t = tubo('rama', [tuple(a), tuple((a + b) / 2 + curva), tuple(b)], [g0, (g0 + g1) / 2, g1], None, fino=4, vueltas=4)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=9, radius=g1 * 1.02, location=b)
    return [t, bpy.context.object]


def coral(donde, alto, mat, semilla, abre=.75, grueso=.075):
    """Coral de ramas que se parten en dos, con puntas redondas."""
    r = np.random.default_rng(semilla)
    piezas = []

    def rama(a, d, l, g, nivel):
        b = a + d * l
        piezas.extend(palo(a, b, g, g * (.86 if nivel else .92), r.normal(0, .06 * l, 3)))
        if nivel:
            for s in ((-1, 1) if r.uniform() < .7 else (-1, 0, 1)):
                e = d + np.array([s * abre * r.uniform(.7, 1.1), r.normal(0, .35), r.uniform(.0, .3)])
                rama(b, e / np.linalg.norm(e), l * r.uniform(.62, .82), g * .82, nivel - 1)

    for q in range(3):
        e = np.array([(q - 1) * abre * .75, r.normal(0, .2), 1.0])
        rama(np.array(donde, float) + [(q - 1) * grueso * alto * 1.1, 0, 0], e / np.linalg.norm(e), alto * .33, alto * grueso, 2)
    funde(piezas, mat, .016)


def esponja(donde, r, alto, mat, ladeo=(0, 0)):
    torno('esponja', [(q * r, h * alto) for q, h in suaviza([(.62, 0), (.72, .2), (.80, .6), (1.0, .94), (.98, 1.0), (.80, 1.0), (.62, .90), (.55, .5), (0, .45)], 5)], mat, 30, donde=donde, giro=(*ladeo, 0))


def alga(donde, alto, semilla):
    r = np.random.default_rng(semilla)
    P, F, U, L = [], [], [], []
    for q in range(4):
        a, f = r.uniform(0, TAU), r.uniform(0, 6)
        t = np.linspace(0, 1, 8)
        h = alto * r.uniform(.6, 1.05)
        eje = np.stack([donde[0] + .10 * math.cos(a) + .10 * np.sin(t * 5 + f) * t, donde[1] + .07 * math.sin(a) + .05 * np.cos(t * 4 + f) * t, donde[2] + h * t], 1)
        tubo('tallo de alga', [tuple(p) for p in eje], [.020 * (1 - .7 * x) for x in t], TALLO, fino=2, vueltas=4)
        for s in (-1, 1):
            P.append(eje[1:]), F.append(np.tile([s * .9, -.2, .8], (7, 1)) + r.normal(0, .15, (7, 3))), U.append(np.tile([0, -1, .3], (7, 1))), L.append(alto * .30 * np.sin(np.pi * (t[1:] * .8 + .15)))
    L = np.concatenate(L)
    hojas('hojas', np.concatenate(P), np.concatenate(F), np.concatenate(U), L, L * .5, ALGA)


PARADA = np.array([[-1, 0, 0, 0], [0, 0, -1, 0], [0, -1, 0, 0], [0, 0, 0, 1.0]])       # la concha de pie, viendo al frente
COLGADA = np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 1.0]])


def recuesta(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])


# ---------------------------------------------------------------- el mostrador de madera de deriva
X, Y, ALTO = 1.38, .62, 1.06
mostrador(cajas, M, -X, X, -Y, Y, ALTO, TABLA, CLARA, .10)
z0 = ALTO + .058
# la red que cuelga del frente, con su orilla de boyas
nx, nz = 27, 5
red = lambda u, w: (-X - .10 + u * (2 * X + .20), -Y - .10 - .03 * math.sin(w * 3), ALTO + .02 - w * (.34 + .14 * math.sin(u * math.pi * 3)**2))
for i in range(nx):
    for s in (0, 1):
        tubo('red', [red((i + (q + s) % 2) / nx, q / nz) for q in range(nz + 1)], .0085, RED, fino=1, vueltas=2)
tubo('cuerda', [red(u, 1) for u in np.linspace(0, 1, 40)], .018, CUERDA, fino=2)
tubo('cuerda', [red(u, 0) for u in np.linspace(0, 1, 20)], .018, CUERDA, fino=2)
for i, u in enumerate(np.linspace(.06, .94, 7)):
    p = red(u, 1)
    if i % 2:
        estrella((p[0], p[1] - .03, p[2]), .13, ('#ff9a5c', '#f7c04a', '#ff7f92')[i % 3], .3 * i, math.pi / 2 - .1)
    else:
        venera(lugar(p[0], p[1] - .02, p[2] + .09) @ COLGADA, .19, CONCHAS[i % 5], 56, 7, .22, nombre='concha', filas=12)

# ---------------------------------------------------------------- la gran venera: respaldo y techo a la vez
RT, INCLINA = 2.50, 1.08
c_, s_ = math.cos(-INCLINA), math.sin(-INCLINA)
TECHO = lugar(0, Y + .58, 1.02) @ np.array([[1, 0, 0, 0], [0, c_, -s_, 0], [0, s_, c_, 0], [0, 0, 0, 1.0]])
orilla, lados = venera(TECHO, RT, VENERA, 60, 13, .42, .04, 'techo', .05, 44)
tubo('labio', [tuple(p) for p in orilla[::2]], .036, CONCHAS[4], fino=4, vueltas=4)
for s in (-1, 1):                                              # dos corales la sostienen por delante
    x = s * (X - .02)
    k = int(np.argmin(np.abs(orilla[:, 0] - x * 1.16)))
    borde = orilla[k]
    pie, codo = np.array([x, -Y + .04, ALTO + .02]), np.array([x + s * .12, -Y + .20, ALTO + 1.05])
    P = palo(pie, codo, .092, .078, (s * -.03, 0, 0)) + palo(codo, borde + [0, .02, -.03], .078, .060, (s * .05, 0, .02))
    for h, l, d in ((.36, .24, 1), (.66, .28, -1)):
        q = pie + (codo - pie) * h
        P += palo(q, q + np.array([d * s * .62, -.22, .8]) * l, .052, .040, (d * s * .03, 0, 0))
    P += palo(codo, codo + np.array([s * -.30, -.12, .34]), .056, .042, (s * -.03, 0, .02))
    funde(P, CORAL[0], .013, 'poste')
    torno('basa', suaviza([(0, 0), (.15, 0), (.16, .03), (.12, .07), (.08, .09)], 3), CLARA[0], 28, donde=(x, -Y + .04, z0 - .005))
# globos de vidrio con luz, en su red, y tiras de conchas
for i, k in enumerate((14, 40, 91, 117)):
    p = orilla[k]
    r, h = (.15, .115, .115, .15)[i], (.40, .34, .34, .40)[i]
    tubo('cuerda', [tuple(p), tuple(p + [.01, 0, -h / 2]), tuple(p + [0, 0, -h + r * .9])], .011, CUERDA, fino=2)
    c = p + [0, 0, -h - r * .1]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=r, location=c)
    o = bpy.context.object
    o.name, o.visible_shadow = 'pelota de luz', False
    o.data.materials.append(BRILLA)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    for q in range(6):
        for g in (-1, 1):
            tubo('red', [(c[0] + r * 1.03 * math.cos(f) * math.cos(q * TAU / 6 + g * f * .9), c[1] + r * 1.03 * math.cos(f) * math.sin(q * TAU / 6 + g * f * .9), c[2] + r * 1.03 * math.sin(f)) for f in np.linspace(-1.45, 1.45, 10)], .008, CUERDA, fino=1,
                 vueltas=2)
    d = bpy.data.lights.new('luz', 'POINT')
    d.energy, d.color, d.shadow_soft_size = 16, rgb('#8ff0ff')[:3], r
    objeto('luz', d, donde=tuple(c))
for i, k in enumerate((53, 78)):
    p = orilla[k]
    largo = (.46, .46)[i]
    tubo('cuerda', [tuple(p), tuple(p + [.008, 0, -largo * .5]), tuple(p + [0, 0, -largo])], .008, CUERDA, fino=1)
    for j, h in enumerate(np.arange(.10, largo, .11)):
        if j % 2 == 0:
            venera(lugar(p[0], p[1] - .01, p[2] - h + .05) @ COLGADA, .085, CONCHAS[(i + j) % 5], 54, 5, .22, nombre='concha', filas=8)
        else:
            bolas.pon(p + [0, 0, -h], .026, '#fff4ee')

# ---------------------------------------------------------------- la mercancía
# atrás: repisa de coral con caracoles
for x in (-1.16, 1.10):
    cajas.pon(M, (x, .18, z0), (.05, .36, .60), TABLA)
cajas.pon(M, (-1.16, .52, z0), (2.30, .04, .60), TABLA)
cajas.pon(M, (-1.24, .14, z0 + .60), (2.48, .44, .045), CLARA)
for i, (x, t, m_) in enumerate(((-1.0, .20, 0), (-.52, .23, 1), (.0, .21, 2), (.52, .23, 3), (1.0, .20, 4))):
    caracol((x, .36, z0 + .645), t, CONCHAS[m_], (.6, 1.5, 2.4, .9, 1.9)[i], .18 * (-1)**i)
for i, x in enumerate((-.78, -.24, .24, .74)):
    torno('frasco', [(q * .125, h * .34) for q, h in suaviza([(0, 0), (.80, 0), (1, .08), (1, .62), (.72, .80), (.58, .84), (.62, 1.0)], 4)], VIDRIO, 32, donde=(x, .36, z0)).visible_shadow = False
    for p in range(5):
        for q in range(6):
            a = q * TAU / 6 + p * .6
            bolas.pon((x + .068 * math.cos(a), .36 + .068 * math.sin(a), z0 + .03 + p * .042), .030, (('#fff6ee', '#ffe2ea'), ('#ffc6d8', '#ffdfe8'), ('#c9e8ff', '#eaf6ff'), ('#e2d0ff', '#f4ecff'))[i][(p + q) % 2])
    torno('corcho', [(0, .31), (.070, .31), (.078, .40), (0, .405)], VARA, 20, donde=(x, .36, z0))
# adelante: ostras con perla, canastas de conchas y charola de estrellas


def ostra(x, y, z, r, mat, perla, giro=0.0):
    m = lugar(x, y, z, giro)
    baja = m @ lugar(0, r * .48, r * .24) @ np.diag([1, 1, -1, 1.0])
    alta = lugar(x, y, z, giro) @ lugar(0, r * .50, r * .24)
    c, s = math.cos(-1.12), math.sin(-1.12)
    alta = alta @ np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])
    venera(baja, r, mat, 60, 9, .28, .06, 'ostra', 0, 16)
    venera(alta, r, mat, 60, 9, .28, .06, 'ostra', .02, 16)
    p = mueve(m, [(0, -.02 * r, r * .30)])[0]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r * .27, location=p)
    o = bpy.context.object
    o.name = 'perla grande'
    o.data.materials.append(perla)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))


ostra(-.92, -.26, z0, .34, CONCHAS[1], PERLA, .12)
ostra(.10, -.22, z0, .40, CONCHAS[4], PERLA_ROSA, 0)
cx, cy, cz = canasta(M, (-.42, -.38, z0), .21, .15, MIMBRE, VARA)
for i, (x, y, h, g) in enumerate(((-.09, .09, 0, .15), (.09, .09, 0, -.15), (-.11, -.03, -.02, .3), (.11, -.03, -.02, -.3), (0, -.09, -.03, 0))):
    venera(lugar(cx + x, cy + y, cz + h, g) @ recuesta(-.30) @ PARADA, .20, CONCHAS[i % 5], 56, 7, .30, nombre='concha', filas=10)
cx, cy, cz = canasta(M, (.64, -.36, z0), .22, .18, MIMBRE, VARA)
for i in range(5):
    a, q = i * TAU / 4 + .7, .11 if i < 4 else 0
    caracol((cx + q * math.cos(a), cy + q * math.sin(a), cz + (.07 if i == 4 else -.01)), .115, CONCHAS[(i * 2) % 5], a, .5)
torno('charola', suaviza([(0, 0), (.20, 0), (.25, .03), (.24, .035), (0, .02)], 4), CLARA[0], 40, donde=(1.10, -.26, z0))
for i, c in enumerate(('#ff8a5c', '#f7c04a', '#ff7f92', '#8f6fe0')):
    estrella((1.10 + .11 * math.cos(i * TAU / 4 + .5), -.26 + .11 * math.sin(i * TAU / 4 + .5), z0 + .03 + .02 * (i % 2)), .115, c, i * 1.1)

# ---------------------------------------------------------------- el arrecife de alrededor
ROCA = material('roca', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 3, 6, .62), (.3, '#5a7f94'), (.55, '#86aeb8'), (.75, '#b9d8d2')), Roughness=.85, Normal=k.relieve(k.ruido(k.coord(), 9, 6), .5, .05))))
for x, y, t, h, s in ((-2.12, .60, .52, .50, 1), (-2.42, .06, .32, .26, 2), (2.10, .66, .56, .52, 3), (2.46, .10, .34, .28, 4), (0, 1.38, .95, .86, 5), (-1.2, 1.20, .5, .5, 6), (1.25, 1.22, .5, .5, 7)):
    roca((x, y, h * .30), (t, t * .72, h), ROCA, s)
coral((-2.02, .52, .56), 1.55, CORAL[1], 1, .55)
coral((-2.48, .04, .26), .85, CORAL[0], 2, .7)
coral((2.36, .02, .28), .90, CORAL[0], 3, .7)
coral((2.02, .86, .62), 1.70, CORAL[3], 4, .55)
for x, y, z, r, h, l in ((1.92, .42, .48, .13, .70, (.05, .10)), (2.16, .34, .44, .11, .52, (.10, .22)), (1.74, .56, .50, .10, .50, (0, -.12))):
    esponja((x, y, z), r, h, CORAL[2], l)
for x, y, z, r, h, l in ((-1.80, .30, .32, .11, .52, (.08, -.14)), (-2.24, .30, .42, .12, .62, (.05, -.20))):
    esponja((x, y, z), r, h, CORAL[2], l)
for q, (x, y, h) in enumerate(((-1.66, .10, .62), (1.66, .16, .58), (-2.58, .30, .60), (2.66, .34, .64))):
    alga((x, y, piso(x, y) - .02), h, q)
cerebro = material('cerebro', lambda k: k.sale(
    k.principal(Base_Color=k.rampa(k.mat('SINE', k.mat('MULTIPLY', k.ruido(k.coord(), 4.5, 1, .3, 1.5), 60.0)), (.30, '#c9568f'), (.60, '#ffb4d2')), Roughness=.7)))
for x, y, r in ((-1.92, -.62, .26), (2.02, -.66, .23)):
    torno('coral de mar', [(r * math.cos(a) * (1.06 if a < .2 else 1), r * .82 * math.sin(a)) for a in np.linspace(0, math.pi / 2, 16)], cerebro, 40, donde=(x, y, piso(x, y) - .03))
# cofre con perlas
C = lugar(-1.22, -1.14, piso(-1.22, -1.14) + .01, .22)
cajas.pon(C, (-.27, -.17, 0), (.54, .34, .24), TABLA)
for x in (-.275, -.02, .235):
    cajas.pon(C, (x, -.18, 0), (.04, .36, .25), ORO)
g = np.linspace(0, math.pi, 13)                                 # la tapa abierta: media caña con sus testeros
arco = np.stack([.19 + .05 * np.sin(g) * 0 + .15 * np.sin(g) * .95, .25 + .15 * (1 - np.cos(g))], 1)
for nombre, xs, mat, sale in (('tapa', (-.27, .27), TABLA[0], 0), ('banda1', (-.28, -.23), ORO, .012), ('banda2', (-.025, .025), ORO, .012), ('banda3', (.23, .28), ORO, .012)):
    f = np.concatenate([np.stack([np.full(13, x), arco[:, 0] + sale * np.sin(g), arco[:, 1] - sale * np.cos(g)], 1) for x in xs])
    caras = [(i, i + 1, 14 + i, 13 + i) for i in range(12)] + [tuple(range(13))[::-1], tuple(range(13, 26)), (0, 13, 25, 12)]
    malla(nombre, [tuple(p) for p in mueve(C, f)], caras, mat, False)
for i in range(46):
    a, q = az.uniform(0, TAU), az.uniform(0, 1)**.5
    x, y = .23 * q * math.cos(a), .13 * q * math.sin(a)
    bolas.pon(mueve(C, [(x, y, .24 + .07 * (1 - q) + az.uniform(0, .02))])[0], az.uniform(.026, .042), ('#fff6ee', '#ffd9e4', '#e8dcff', '#f7c95c')[az.integers(4)])
caracol((1.30, -1.24, piso(1.3, -1.24)), .25, CONCHAS[0], 2.2, 1.0)
venera(lugar(.62, -1.22, piso(.62, -1.22) + .0, .2) @ recuesta(-.62) @ PARADA, .34, CONCHAS[2], 58, 9, .28, nombre='concha', filas=16)
estrella((-.42, -1.40, piso(-.42, -1.4)), .20, '#ff8a5c', .4)
estrella((1.72, -1.02, piso(1.72, -1.02)), .15, '#f7c04a', 1.4)
for q, (x, y) in enumerate(siembra(dentro, altura, 60, RX, RY, az, lambda x, y: (np.abs(x) < 1.6) & (np.abs(y) < .8))[:, :2]):
    bolas.pon((x, y, piso(x, y) + .008), az.uniform(.018, .036), ('#fff3df', '#d8b487', '#ffd0c8', '#bfe6e6')[q % 4], (1, 1, .55))

bolas.cierra()
cajas.cierra()
retrata(escena, ruta, ancho, muestras, cielo=('#c8b890', '#eaf4f2', '#c8eef4'), sol='#fff4dc', fuerza=4.0)
