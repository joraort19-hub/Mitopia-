"""El Estadio de la Raíz: once asientos tallados en raíces alrededor de la mesa viva, al pie del Gran Árbol."""
import math
import sys

import bpy
import numpy as np
from mathutils import Vector

from modelo import Nodos, TAU, camara, foco, foto, foto_lineas, limpia, liso, luz_propia, malla, material, objeto, oro, rgb, suaviza, torno, tubo
from bosque import corteza, flor, follaje, fronda, helecho, hojas, hongo, malla_np, ondas, pasto, piedra, roca, tronco

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(29)

# ---------------------------------------------------------------- materiales
VERDE = ('#a9bd4a', '#4a6a26')
CORTEZA = corteza(musgo=.42, verde=VERDE)
CORTEZA_CERCA = corteza(musgo=.26, escala=1.6, verde=VERDE)
CORTEZA_LISA = corteza('#b58a5a', '#7d5636', '#3a2418', musgo=.0, escala=2.2)
CORTEZA_SILLA = corteza('#bf9767', '#86603f', '#3c261a', musgo=.14, escala=3.0, verde=VERDE)
CORTEZA_VIEJA = corteza('#8b8478', '#5b544d', '#231f20', musgo=.30, escala=3.0, verde=('#7f9a55', '#33502c'))
CORTEZA_LEJOS = corteza('#8f7a4a', '#5f5a34', '#33401f', musgo=.5, escala=.6, verde=VERDE)
GRAN_ARBOL = corteza('#a98659', '#765a3a', '#3d2a1c', musgo=.34, escala=.55, verde=VERDE)
HOJAS_SOL = follaje('#e6e76a', '#93b13e', '#3a6428', .5)
HOJAS_COPA = follaje('#dfe266', '#7c9f38', '#244d24', .5)
HOJAS_SOMBRA = follaje('#8fbf4a', '#3f7d33', '#143f27', .4)
HELECHO = follaje('#cfe35c', '#5f9c33', '#1d4f26', .45)
BROTE = follaje('#eaf27a', '#a4d048', '#5f9c33', .5, .35)
PASTO = follaje('#dbe06a', '#8aa53c', '#38561f', .4, .6)
PETALO = follaje('#fff0a0', '#ffcb3e', '#e8890f', .4, .4)
POLEN = luz_propia('#ffe07a', 1.6)
TALLO = liso('#5f8a2f', .6)
PIEDRA = piedra('#cfc6b0', '#9a927f', '#565046', musgo=.10, verde=VERDE)
ORO = oro('#ffcf5c', '#b56a18', .36, .4)
SOMBRERO = material(
    'sombrero', lambda k: k.sale(
        k.principal(Base_Color=k.rampa(k.n('TexVoronoi', Vector=k.coord(), Scale=12.0), (.30, '#fbe6bd'), (.36, '#b9653a')), Roughness=.45)))
PIE = liso('#f0dfc0', .6)


def tela(color, hondo=None):

    def hace(k):
        c = k.coord()
        trama = k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', c), 260.0)),
                      k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', c, _s=2), 260.0)))
        base = k.mezcla(k.rampa(k.ruido(c, 4, 4), (.3, .35), (.7, 0.0)), color, hondo or '#2a1830')
        k.sale(k.principal(Base_Color=base, Roughness=.85, Sheen_Weight=.5, Sheen_Roughness=.4, Normal=k.relieve(trama, .15, .01)))

    return material('tela', hace)


# ---------------------------------------------------------------- el suelo
def altura(x, y):
    p = np.stack([x, y, np.zeros_like(x)], -1)
    return .05 * ondas(p, .5, 3, 3) + .10 * ondas(p, .16, 4, 2) * np.clip(np.hypot(x, y) / 4 - .7, 0, 1)


def _suelo(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    a, b = k.ruido(c, .55, 6, .62), k.ruido(c, 5, 7, .7)
    verde = k.rampa(k.mat('ADD', k.mat('MULTIPLY', a, .65), k.mat('MULTIPLY', b, .42)), (.34, '#3f5f1e'), (.52, '#6f9230'), (.70, '#a9c247'))
    tierra = k.rampa(b, (.3, '#5a4020'), (.7, '#a98348'))
    r = k.n('VectorMath', c, _p={'operation': 'LENGTH'}, _s=1)
    pisado = k.rampa(k.mat('ADD', k.mat('DIVIDE', r, 9.0), k.mat('MULTIPLY', k.mat('SUBTRACT', a, .5), .7)), (.22, .72), (.46, 0.0))
    k.sale(k.principal(Base_Color=k.mezcla(pisado, verde, tierra), Roughness=.9, Specular_IOR_Level=.2, Normal=k.relieve(b, .6, .06)))


n = 260
gx, gy = np.meshgrid(np.linspace(-14, 14, n), np.linspace(-11, 17, n))
i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)[None]).ravel()
malla_np('suelo', np.stack([gx, gy, altura(gx, gy)], -1).reshape(-1, 3), np.stack([i, i + 1, i + n + 1, i + n], 1), material('suelo', _suelo))


def losa(r0, r1, a0, a1, z, semilla):
    """Losa de piedra en arco, con los cantos gastados."""
    r = np.random.default_rng(semilla)
    m = 7
    borde = [(r0, a) for a in np.linspace(a0, a1, m)] + [(r1, a) for a in np.linspace(a1, a0, m)]
    centro = ((r0 + r1) / 2, (a0 + a1) / 2)
    p = []
    for q, (rr, aa) in enumerate(borde):
        esquina = q in (0, m - 1, m, 2 * m - 1)
        f = (.80 if esquina else .93) + r.uniform(-.045, .03)
        p.append((centro[0] + (rr - centro[0]) * f, centro[1] + (aa - centro[1]) * f))
    v = []
    for alto, enc in ((-.12, 1.0), (.035, 1.0), (.062, .965), (.072, .90)):
        v += [((centro[0] + (rr - centro[0]) * enc) * math.cos(centro[1] + (aa - centro[1]) * enc),
               (centro[0] + (rr - centro[0]) * enc) * math.sin(centro[1] + (aa - centro[1]) * enc), z + alto + r.uniform(-.004, .004))
              for rr, aa in p]
    k = len(p)
    v.append((centro[0] * math.cos(centro[1]), centro[0] * math.sin(centro[1]), z + .075))
    c = [(f * k + i, f * k + (i + 1) % k, (f + 1) * k + (i + 1) % k, (f + 1) * k + i) for f in range(3)
         for i in range(k)] + [(3 * k + i, 3 * k + (i + 1) % k, 4 * k) for i in range(k)]
    o = malla('losa', v, [tuple(reversed(f)) for f in c], PIEDRA)
    o.rotation_euler = (r.uniform(-.012, .012), r.uniform(-.012, .012), 0)


LOSAS = []
for fila, (r0, r1, cuantas) in enumerate(((3.55, 4.15, 26), (4.22, 4.80, 30), (1.95, 2.45, 17))):
    giro = az.uniform(0, 1)
    cortes = np.cumsum(az.uniform(.7, 1.3, cuantas))
    cortes = np.concatenate([[0], cortes / cortes[-1]]) * TAU + giro
    for q in range(cuantas):
        medio, rr = (cortes[q] + cortes[q + 1]) / 2, (r0 + r1) / 2
        if az.uniform() < .08:
            continue
        losa(r0, r1, cortes[q], cortes[q + 1], float(altura(np.array(rr * math.cos(medio)), np.array(rr * math.sin(medio)))), fila * 100 + q)
        LOSAS.append((r0, r1, cortes[q], cortes[q + 1]))


def en_losa(x, y):
    r, a = np.hypot(x, y), np.arctan2(y, x)
    dentro = np.zeros(len(x), bool)
    for r0, r1, a0, a1 in LOSAS:
        g, m, h = (r1 - r0) * .10, (a0 + a1) / 2, (a1 - a0) / 2 * .90
        dentro |= (r > r0 + g) & (r < r1 - g) & (np.abs((a - m + np.pi) % TAU - np.pi) < h)
    return dentro


# ---------------------------------------------------------------- la mesa viva
def _tablero(k):
    c = k.coord()
    xyz = k.n('SeparateXYZ', c)
    x, y = xyz, xyz.node.outputs[1]
    r = k.mat('SQRT', k.mat('ADD', k.mat('MULTIPLY', x, x), k.mat('MULTIPLY', y, y)))
    ond = k.ruido(c, 1.6, 5, .6)
    anillo = k.mat('SINE', k.mat('MULTIPLY', k.mat('ADD', r, k.mat('MULTIPLY', ond, .28)), 46.0))
    veta = k.ruido(k.n('Mapping', c, Scale=(1, 1, 1)), 14, 7, .7, 1.5)
    color = k.rampa(k.mat('ADD', k.mat('MULTIPLY', anillo, .16), k.mat('ADD', k.mat('MULTIPLY', veta, .45), k.mat('MULTIPLY', ond, .35))),
                    (.20, '#432512'), (.42, '#6f431f'), (.68, '#9c6632'))
    orilla = k.rampa(r, (.0, 0.0), (.86, 0.0), (1.0, .8))
    orilla.node.inputs[0].links[0]
    k.sale(
        k.principal(Base_Color=k.mezcla(k.rampa(k.mat('DIVIDE', r, 1.75), (.80, 0.0), (1.0, .85)), color, '#5f3a1e'),
                    Roughness=.72,
                    Specular_IOR_Level=.12,
                    Normal=k.relieve(k.mat('ADD', anillo, veta), .16, .02)))


ALTO = .98
g = 180
perfil = [(0, ALTO), (.9, ALTO), (1.55, ALTO - .003), (1.68, ALTO - .02), (1.74, ALTO - .06), (1.75, ALTO - .12), (1.68, ALTO - .20),
          (1.45, ALTO - .24), (.6, ALTO - .30)]
v = []
for r, z in perfil:
    a = np.linspace(0, TAU, g, endpoint=False)
    p = np.stack([np.cos(a), np.sin(a), np.zeros(g)], 1)
    rr = r * (1 + (.05 * ondas(p, 1.6, 6, 3) + .012 * ondas(p, 9, 7, 2)) * np.clip(r / 1.5, 0, 1)**3)
    v.append(np.stack([rr * np.cos(a), rr * np.sin(a), np.full(g, z)], 1))
i = np.arange(len(perfil) - 1)[:, None] * g + np.arange(g)[None]
j = np.arange(len(perfil) - 1)[:, None] * g + (np.arange(g)[None] + 1) % g
malla_np('mesa', np.concatenate(v), np.stack([i, i + g, j + g, j], -1).reshape(-1, 4), material('tablero', _tablero))
# canto de corteza
a = np.linspace(0, TAU, 60, endpoint=False)
p = np.stack([np.cos(a), np.sin(a), np.zeros(60)], 1)
R = 1.74 * (1 + .05 * ondas(p, 1.6, 6, 3))
aro = [(R[q] * math.cos(a[q]), R[q] * math.sin(a[q]), ALTO - .13 + .012 * math.sin(q * 1.3)) for q in range(60)]
tronco(aro + aro[:2], [.085 + .02 * math.sin(q * 2.1) for q in range(62)], CORTEZA_SILLA, 16, .05, .22, .2, semilla=4)
# pie de raíces trenzadas
for q in range(15):
    a0 = q / 15 * TAU + az.uniform(-.1, .1)
    gira, largo = az.uniform(-.55, .55), az.uniform(1.9, 3.1)
    camino = [(1.20 * math.cos(a0 - gira), 1.20 * math.sin(a0 - gira), ALTO - .22),
              (.80 * math.cos(a0 - gira * .6), .80 * math.sin(a0 - gira * .6), .66), (.62 * math.cos(a0), .62 * math.sin(a0), .42),
              (.90 * math.cos(a0 + gira * .3), .90 * math.sin(a0 + gira * .3), .20),
              (1.45 * math.cos(a0 + gira * .4), 1.45 * math.sin(a0 + gira * .4), .07),
              (largo * math.cos(a0 + gira * .3 + .1), largo * math.sin(a0 + gira * .3 + .1), -.03)]
    tronco(camino, [.10, .13, .17, .155, .10, .02], CORTEZA_SILLA, 18, .05, .2, .2, semilla=20 + q)
tronco([(0, 0, -.1), (0, 0, .4), (0, 0, .8)], [.62, .50, .75], CORTEZA_SILLA, 40, .06, .25, .2, semilla=5)

# venas de oro: salen del centro, se abren y bajan por el canto
VENA = luz_propia('#ffbe2e', 4.0)


def vena(a, r, largo, grueso, prof=0, z=ALTO + .003):
    pasos, p = 9, []
    x, y, rumbo = r * math.cos(a), r * math.sin(a), a + az.uniform(-.3, .3)
    for _ in range(pasos):
        if math.hypot(x, y) > 1.6:
            break
        p.append((x, y, z))
        x, y, rumbo = x + math.cos(rumbo) * largo / pasos, y + math.sin(rumbo) * largo / pasos, rumbo + az.uniform(
            -.42, .42) + .22 * math.sin(math.atan2(y, x) - rumbo)
    if len(p) > 3:
        tubo('vena', p, [grueso * (1 - .75 * w / len(p)) for w in range(len(p))], VENA, fino=2, vueltas=4)
        if prof < 2:
            for w in az.choice(range(2, len(p) - 1), min(2, len(p) - 3), False):
                rama_a = math.atan2(p[w][1], p[w][0])
                _rama(p[w], rama_a + az.choice([-1, 1]) * az.uniform(.4, .85), largo * .55, grueso * .62, prof + 1, z)


def _rama(desde, rumbo, largo, grueso, prof, z):
    p, (x, y, _) = [], desde
    for _ in range(7):
        if math.hypot(x, y) > 1.62:
            break
        p.append((x, y, z))
        x, y, rumbo = x + math.cos(rumbo) * largo / 7, y + math.sin(rumbo) * largo / 7, rumbo + az.uniform(-.3, .3)
    if len(p) > 3:
        tubo('vena', p, [grueso * (1 - .8 * w / len(p)) for w in range(len(p))], VENA, fino=2, vueltas=4)


for q in range(11):
    vena(q / 11 * TAU + .15, .30, 1.45, .017)
tubo('vena', [(.30 * math.cos(t), .30 * math.sin(t), ALTO + .003) for t in np.linspace(0, TAU, 24, endpoint=False)], .012, VENA, cerrado=True, fino=2)
tubo('vena', [(.235 * math.cos(t), .235 * math.sin(t), ALTO + .003) for t in np.linspace(0, TAU, 24, endpoint=False)],
     .006,
     VENA,
     cerrado=True,
     fino=2)
hojas('brote', np.array([[0, -.02, ALTO + .01]] * 3), [[0, 1, .15], [-.8, .7, .15], [.8, .7, .15]], [[0, 0, 1.0]] * 3, [.20, .15, .15],
      [.12, .09, .09], PETALO, np.array([.8, .6, .6]))


# ---------------------------------------------------------------- los asientos
def cojin(color, donde, tam, giro=(0, 0, 0), padre=None):
    m = 30
    a, b = np.meshgrid(np.linspace(-1, 1, m), np.linspace(-1, 1, m))
    alto = (1 - np.abs(a)**4)**.5 * (1 - np.abs(b)**4)**.5
    esquina = 1 - .10 * (np.abs(a) * np.abs(b))**2
    arriba = np.stack([a * tam[0] * esquina, b * tam[1] * esquina, alto * tam[2]], -1).reshape(-1, 3)
    abajo = arriba * [1, 1, -.55]
    i = (np.arange(m - 1)[:, None] * m + np.arange(m - 1)[None]).ravel()
    c = np.stack([i, i + 1, i + m + 1, i + m], 1)
    o = malla_np('cojin', np.vstack([arriba, abajo]), np.vstack([c, c[:, ::-1] + m * m]), color, donde=donde, giro=giro, padre=padre)
    e = .985
    borde = [(x * tam[0] * e, y * tam[1] * e, 0)
             for x, y in ((-.88, -1), (0, -1), (.88, -1), (1, -.88), (1, 0), (1, .88), (.88, 1), (0, 1), (-.88, 1), (-1, .88), (-1, 0), (-1, -.88))]
    tubo('ribete', borde, .014, ORO, cerrado=True, fino=3, vueltas=6, donde=donde, giro=giro, padre=padre)
    return o


def silla(x, y, giro, color=None, mat=CORTEZA_SILLA, semilla=0, escala=1.0):
    """Asiento crecido de raíces: patas, brazos, respaldo en arco con costillas y un brote arriba."""
    r = np.random.default_rng(400 + semilla)
    base = bpy.data.objects.new('silla', None)
    escena.collection.objects.link(base)
    base.location, base.rotation_euler, base.scale = (x, y, float(altura(np.array(x), np.array(y)))), (0, 0, giro), (escala, ) * 3
    j = lambda q=.02: r.uniform(-q, q)

    def rama(p, w, lados=12, s=0):
        return tronco([(a + j(), b + j(), c) for a, b, c in p], w, mat, lados, .035, .2, .16, semilla=semilla * 40 + s, padre=base)

    # patas que se abren como raíz
    for q, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        rama([(.26 * sx, .24 * sy, .62), (.33 * sx, .30 * sy, .42), (.32 * sx, .31 * sy, .20), (.40 * sx, .40 * sy, .05), (.56 * sx, .54 * sy, -.02)],
             [.075, .070, .062, .060, .018],
             s=q)
        rama([(.32 * sx, .31 * sy, .22), (.24 * sx, .42 * sy, .07), (.20 * sx, .55 * sy, -.02)], [.040, .034, .010], s=q + 4)
    rama([(-.34, -.30, .36), (0, -.34, .30), (.34, -.30, .36)], [.035, .040, .035], s=8)
    # asiento
    a = np.linspace(0, TAU, 40, endpoint=False)
    borde = 1 + .05 * ondas(np.stack([np.cos(a), np.sin(a), np.full(40, semilla)], 1), 1.5, 8, 2)
    vv = []
    for f, z in ((.0, .66), (.80, .665), (.95, .65), (1.0, .61), (.95, .555), (.70, .53)):
        vv += [(f * .46 * borde[q] * math.copysign(abs(math.cos(a[q]))**.75, math.cos(a[q])),
                f * .42 * borde[q] * math.copysign(abs(math.sin(a[q]))**.75, math.sin(a[q])), z) for q in range(40)]
    o = malla('asiento',
              vv, [(f * 40 + q, (f + 1) * 40 + q, (f + 1) * 40 + (q + 1) % 40, f * 40 + (q + 1) % 40) for f in range(5) for q in range(40)],
              mat,
              padre=base)
    c = np.array(vv)
    at = o.data.attributes.new('corteza', 'FLOAT_VECTOR', 'POINT')
    at.data.foreach_set('vector', (c[:, [1, 2, 0]]).astype(np.float32).ravel())
    # respaldo: arco doble y costillas
    arco = [(-.36, .34, .58), (-.42, .42, .95), (-.40, .50, 1.35), (-.24, .56, 1.68), (0, .58, 1.82), (.24, .56, 1.68), (.40, .50, 1.35),
            (.42, .42, .95), (.36, .34, .58)]
    rama(arco, [.080, .074, .068, .062, .072, .062, .068, .074, .080], 14, 9)
    rama([(px * .90 + .03 * math.sin(q * 2.2), py + .015, pz * .985) for q, (px, py, pz) in enumerate(arco)], [.030] * 9, 9, 10)
    for q, (x0, x1, z1) in enumerate(((-.20, -.30, 1.50), (-.10, -.15, 1.70), (0, 0, 1.78), (.10, .15, 1.70), (.20, .30, 1.50))):
        rama([(x0, .36, .62), (x0 * .72, .46, 1.0), ((x0 + x1) * .42, .51, 1.32), (x1, .56, z1)], [.036, .030, .028, .024], 9, 11 + q)
    rama([(-.38, .47, 1.12), (-.18, .50, 1.22), (0, .50, 1.12), (.18, .50, 1.22), (.38, .47, 1.12)], [.024] * 5, 8, 17)
    # brazos
    for sx in (-1, 1):
        rama([(.41 * sx, .42, 1.02), (.49 * sx, .16, 1.03), (.50 * sx, -.14, .97), (.45 * sx, -.32, .88), (.36 * sx, -.30, .62)],
             [.050, .054, .058, .056, .050], 12, 18 + sx)
    # brote
    if color is not None:
        k = 7
        ang = np.linspace(-1.25, 1.25, k)
        hojas('brote',
              np.tile([0, .58, 1.84], (k, 1)),
              np.stack([np.sin(ang), np.full(k, -.12), np.cos(ang)], 1),
              np.stack([np.zeros(k), np.full(k, -1.0), np.full(k, .35)], 1),
              .30 - .07 * np.abs(ang),
              .17 - .03 * np.abs(ang),
              BROTE,
              r.uniform(.45, 1, k),
              padre=base)
        for sx in (-1, 1):
            for (px, py, pz) in ((.41, .49, 1.36), (.50, -.14, 1.02)):
                hojas('brote',
                      np.tile([px * sx, py, pz], (3, 1)), [[.6 * sx, -.2, .8], [1.0 * sx, -.1, .25], [.15 * sx, -.4, .9]], [[0, -.6, .8]] * 3,
                      .15,
                      .09,
                      BROTE,
                      r.uniform(.4, 1, 3),
                      padre=base)
        t = TELAS[color]
        cojin(t, (0, -.02, .72), (.37, .34, .085), padre=base)
        cojin(t, (0, .39, 1.10), (.27, .27, .075), (math.radians(78), 0, 0), padre=base)
        hojas('bordado', [[0, .295, 1.00]], [[0, .10, 1]], [[0, -1, .1]], .23, .14, PETALO, np.array([.75]), padre=base)
    return base


COLORES = {
    'rojo': '#d8432f',
    'azul': '#3f7fd0',
    'morado': '#8a4fc4',
    'verde': '#3f9a4c',
    'crema': '#f3e3bd',
    'turquesa': '#1fa6a0',
    'amarillo': '#f2b62f',
    'naranja': '#ee7a2c',
    'rosa': '#e0609a',
    'lima': '#9cc63c'
}
TELAS = {k: tela(v, '#6b2a4a' if k in ('rojo', 'rosa', 'naranja') else '#2a2450') for k, v in COLORES.items()}
for q, color in enumerate(COLORES):
    a = math.radians(-14 + 208 * q / 9)
    d = 2.98 + .06 * math.sin(q * 2.3)
    silla(d * math.cos(a), d * math.sin(a), a - math.pi / 2, color, semilla=q, escala=1.0)
silla(5.15, .75, math.radians(-62), None, CORTEZA_VIEJA, 77, 1.12)

# ---------------------------------------------------------------- las gradas
for f, (r, z) in enumerate(((6.0, .50), (7.5, 1.02), (9.1, 1.58))):
    m, a = 90, np.linspace(math.radians(-6), math.radians(186), 90)
    rad = [r - .02, r + .05, r + .3, r + 1.0, r + 1.62]
    alt = [z - .75, z - .10, z, z + .02, z + .02]
    v = np.stack([
        np.stack([
            rr * np.cos(a), rr * np.sin(a) + .4,
            np.full(m, zz) + (.05 * ondas(np.stack([np.cos(a) * r, np.sin(a) * r, np.full(m, rr)], 1), .6, 9, 2))
        ], 1) for rr, zz in zip(rad, alt)
    ])
    i = (np.arange(4)[:, None] * m + np.arange(m - 1)[None]).ravel()
    malla_np('grada', v.reshape(-1, 3), np.stack([i, i + 1, i + m + 1, i + m], 1), bpy.data.materials['suelo'])
    # canto: raíces gruesas entrelazadas
    for hebra in range(3):
        camino = [((r + .06 * math.sin(q * 1.1 + hebra * 2.1)) * math.cos(t), (r + .06 * math.sin(q * 1.1 + hebra * 2.1)) * math.sin(t) + .4,
                   z - .10 - .17 * hebra + .09 * math.sin(q * .9 + hebra * 2))
                  for q, t in enumerate(np.linspace(math.radians(-8), math.radians(188), 26))]
        tronco(camino, [.17 - .02 * hebra + .03 * math.sin(q * 1.7 + hebra) for q in range(26)],
               CORTEZA,
               18,
               .10,
               .2,
               .22,
               semilla=60 + f * 5 + hebra)

# ---------------------------------------------------------------- el Gran Árbol
tronco([(0, 15.5, .4), (0, 15.5, 2.4), (.05, 15.45, 4), (.1, 15.4, 6), (.2, 15.3, 9), (.3, 15.2, 14)], [3.3, 2.95, 2.65, 2.45, 2.35, 2.6],
       GRAN_ARBOL,
       90,
       .16,
       .20,
       .16,
       .5,
       semilla=1)
for q, a0 in enumerate(np.linspace(math.radians(188), math.radians(352), 11)):
    l = az.uniform(4.2, 6.6)
    c, s = math.cos(a0), math.sin(a0)
    tronco([(1.95 * c, 15.4 + 1.95 * s, 10.5), (2.12 * c, 15.4 + 2.12 * s, 7.4), (2.38 * c, 15.5 + 2.38 * s, 4.7), (2.95 * c, 15.5 + 2.95 * s, 2.95),
            (3.9 * c, 15.5 + 3.7 * s, 2.15), (l * .95 * c + .3 * math.sin(q), 15.5 + l * .8 * s, 1.85), (l * c * 1.25, 15.5 + l * .95 * s, 1.55)],
           [.34, .42, .55, .66, .52, .34, .08],
           GRAN_ARBOL,
           26,
           .10,
           .2,
           .2,
           semilla=100 + q)

# ---------------------------------------------------------------- los troncos que enmarcan
MARCO = [
    [((-6.3, -1.6, -.4), (-6.0, -1.4, 1.2), (-6.2, -1.0, 2.8), (-5.9, -.6, 4.3), (-4.6, -.2, 5.4), (-2.6, .2, 5.85), (-.9, .6, 5.75)),
     (1.05, .78, .66, .58, .44, .26, .07)],
    [((-5.95, -.7, 3.9), (-6.6, 0, 5.2), (-7.4, .4, 6.6)), (.5, .4, .3)],
    [((6.5, -1.4, -.4), (6.2, -1.2, 1.2), (6.35, -.9, 2.9), (6.0, -.5, 4.4), (4.7, -.1, 5.45), (2.9, .3, 5.95), (1.2, .7, 5.9)),
     (1.1, .8, .68, .6, .45, .27, .07)],
    [((6.1, -.6, 4.0), (6.9, 0, 5.4), (7.8, .3, 6.8)), (.5, .4, .3)],
    [((-4.7, -.2, 5.35), (-3.9, .3, 4.95), (-3.1, .7, 5.0)), (.2, .13, .04)],
    [((4.8, -.1, 5.4), (4.0, .4, 5.0), (3.1, .8, 5.1)), (.2, .13, .04)],
]
for q, (camino, radios) in enumerate(MARCO):
    tronco(camino, radios, CORTEZA, 40, .08, .2, .2, semilla=140 + q)
for q, (x, s) in enumerate(((-6.2, -1), (6.4, 1))):                                                                                    # raíces al pie
    for w in range(7):
        a = math.radians(-150 + 50 * w if s < 0 else -30 - 50 * w)
        l = az.uniform(1.6, 2.8)
        tronco([(x + .5 * math.cos(a), -1.5 + .5 * math.sin(a), .9), (x + .95 * math.cos(a), -1.5 + .95 * math.sin(a), .35),
                (x + l * .7 * math.cos(a + .2), -1.5 + l * .7 * math.sin(a + .2), .12),
                (x + l * math.cos(a + .1), -1.5 + l * math.sin(a + .1), -.06)], [.36, .33, .2, .04],
               CORTEZA,
               20,
               .07,
               .2,
               .2,
               semilla=170 + q * 10 + w)
                                                                                                                                       # raíces del primer plano, que cierran la escena por abajo
acerca = lambda x, y, z=0.0: (x * .80, y * .74 + .15, z)
for q, (camino, radios) in enumerate(
    ((((-7.2, -2.6, .5), (-5.6, -4.1, .62), (-4.1, -5.2, .34), (-2.7, -5.7, .12), (-1.4, -5.6, -.08)),
      (.62, .50, .36, .22, .05)), (((-6.2, -4.6, .1), (-4.6, -5.6, .42), (-3.4, -6.5, .26), (-2.2, -7.0, .05)), (.36, .34, .25, .06)),
     (((7.4, -2.4, .5), (5.8, -4.0, .64), (4.3, -5.1, .36), (2.9, -5.65, .13), (1.5, -5.6, -.08)),
      (.64, .52, .37, .23, .05)), (((6.4, -4.4, .1), (4.8, -5.5, .42), (3.6, -6.4, .28), (2.3, -7.0, .05)), (.37, .34, .25, .06)))):
    tronco([acerca(*p) for p in camino], [w * .8 for w in radios], CORTEZA_CERCA, 34, .05, .22, .22, semilla=200 + q)

# árboles del fondo
for q in range(26):
    lado = -1 if q % 2 else 1
    y = az.uniform(12, 30)
    x = lado * az.uniform(5.0 + (y - 12) * .12, 9 + y * .5)
    r = az.uniform(.35, .85)
    tronco([(x, y, 0), (x + az.uniform(-.3, .3), y, 4), (x + az.uniform(-.8, .8), y, 9), (x + az.uniform(-1.4, 1.4), y, 15)],
           [r * 1.7, r, r * .85, r * .7],
           CORTEZA_LEJOS,
           16,
           .5,
           .16,
           .16,
           semilla=230 + q)

# ---------------------------------------------------------------- follaje
copas = [(-6.6, -.4, 5.5, 1.3), (-5.2, .3, 5.75, 1.0), (-4.1, .7, 5.95, .9), (-2.9, .9, 6.1, .8), (-1.7, 1.3, 6.35, .75), (-6.6, 1.5, 4.9, .8),
         (6.8, -.3, 5.6, 1.3), (5.4, .4, 5.85, 1.0), (4.2, .8, 6.05, .9), (3.0, 1.0, 6.2, .8), (1.8, 1.4, 6.45, .75), (6.8, 1.6, 5.0, .8),
         (0, 2.4, 7.0, .8)]
c = np.array(copas)
fronda('copa', c[:, :3], c[:, 3:] * [1.0, 1.0, .62], 15000, .27, HOJAS_COPA, 1)
fronda('ramita', [(-1.3, .5, 5.7), (-2.5, .3, 5.65), (1.5, .6, 5.85), (2.8, .4, 5.8), (-3.3, .7, 4.95), (-3.9, .5, 5.15), (3.3, .8, 5.05),
                  (3.9, .6, 5.25), (-4.6, -.2, 5.3), (4.7, -.1, 5.4)], [(.62, .4, .22)] * 10, 900, .24, HOJAS_SOL, 2)
detras = [(az.uniform(-15, 15), az.uniform(15, 27), az.uniform(6.5, 13), az.uniform(1.6, 3.0)) for _ in range(46)]
c = np.array([d for d in detras if abs(d[0]) > 3.2 or d[2] > 10])
fronda('copa lejana', c[:, :3], c[:, 3:] * [1, 1, .7], 26000, .46, HOJAS_SOL, 3)
arbustos = []
for f, (r, z) in enumerate(((7.1, .55), (8.7, 1.1), (10.9, 1.6), (12.4, 1.6))):
    for t in np.radians(np.linspace(-4, 184, 15 + f * 6)):
        if az.uniform() < (.45 if f < 2 else .95) and abs(math.cos(t)) > (.28 if f < 2 else .40):
            arbustos.append((r * math.cos(t) + az.uniform(-.2, .2), r * math.sin(t) + .4, z + .1, az.uniform(.28, .5) * (1 + .55 * (f > 1))))
c = np.array(arbustos)
fronda('arbusto', c[:, :3], c[:, 3:] * [1.15, 1.0, .8], 24000, .20, HOJAS_SOL, 4)
cerca = np.array([(-4.9, -2.9, .55, .55), (-4.2, -3.75, .45, .42), (-7.0, -.4, .7, .9), (4.95, -2.85, .55, .55), (4.25, -3.7, .45, .42),
                  (7.2, -.2, .7, .9), (-7.4, 1.6, .8, .8), (7.6, 1.8, .8, .8)])
fronda('mata', cerca[:, :3], cerca[:, 3:] * [1.1, 1, .85], 6500, .23, HOJAS_SOMBRA, 5)

for q, (x, y, t) in enumerate(((-5.15, -4.9, 1.05), (-4.35, -5.75, .8), (-6.1, -3.1, 1.1), (5.25, -4.75, 1.05), (4.5, -5.7, .8), (6.2, -3.0, 1.1),
                               (-5.4, .9, .8), (6.4, 2.4, .8), (-6.9, 4.2, .8), (-2.9, 6.3, .55), (3.4, 6.2, .55), (-5.0, 5.0, .6), (5.4, 4.6, .6))):
    if y < -2:
        x, y, _ = acerca(x, y)
    helecho((x, y, float(altura(np.array(x), np.array(y))) + (.0 if math.hypot(x, y - .4) < 5.9 else .5)), t, HELECHO, TALLO, q)
for q, (x, y, h, t) in enumerate(
    ((-3.75, -5.15, .62, .19), (-4.2, -4.75, .45, .16), (-4.75, -4.35, .78, .18), (3.9, -5.05, .6, .19), (4.35, -4.6, .8, .18),
     (3.45, -5.45, .42, .15), (-5.2, 1.6, .5, .14), (5.9, 3.0, .5, .14), (-3.2, 5.6, .85, .12), (2.6, 5.75, .85, .12), (-5.6, 3.6, .85, .13))):
    if y < -2:
        x, y, _ = acerca(x, y)
    t *= 1.25
    flor((x, y, .0 if math.hypot(x, y - .4) < 5.9 else .5), t, PETALO, POLEN, TALLO, HOJAS_SOMBRA, q, h)
for q, (x, y, t) in enumerate(((-3.05, -5.2, .34), (-2.78, -5.35, .22), (3.0, -5.15, .32), (2.7, -5.3, .2), (-4.7, -3.0, .34), (-4.45, -3.15, .22),
                               (4.75, -2.9, .3), (-5.0, 2.7, .3), (4.9, 3.4, .3))):
    if y < -2:
        x, y, _ = acerca(x, y)
    hongo((x, y, float(altura(np.array(x), np.array(y))) - .01), t, SOMBRERO, PIE, q)
for q, (x, y, t) in enumerate(((-4.95, -2.4, (.42, .34, .28)), (-4.35, -2.75, (.24, .2, .16)), (4.9, -2.3, (.40, .34, .3)),
                               (5.35, -3.1, (.30, .26, .2)), (-5.2, 3.4, (.38, .3, .26)), (-1.6, -6.0, (.26, .2, .14)), (1.9, -6.1, (.2, .18, .12)))):
    roca((x, y, .05), t, PIEDRA, q)

# pasto: tupido afuera, ralo donde se pisa
m = 330000
x, y = az.uniform(-9, 9, m), az.uniform(-7.4, 6.4, m)
r = np.hypot(x, y)
denso = np.clip((r - 3.0) / 2.2, .03, 1) * (.55 + .45 * ondas(np.stack([x, y, 0 * x], 1), .9, 12, 3)) * (r > 1.0) * (np.hypot(x, y - .4) < 6.0 + 9 *
                                                                                                                     (y < .0)) * (np.abs(x) < 3.2 +
                                                                                                                                  (y + 10.5) * .52)
elige = (az.uniform(0, 1, m) < denso * 1.1) & ~en_losa(x, y)
x, y = x[elige], y[elige]
alto = np.clip(.07 + .055 * (np.hypot(x, y) - 3) / 2, .06, .19) * (1 + .4 * ondas(np.stack([x, y, 0 * x], 1), 1.7, 14, 2))
pasto('pasto', np.stack([x, y, altura(x, y) - .01], 1), alto, PASTO, 1, .013)
P, A = [], []
for f, (r, z) in enumerate(((6.0, .50), (7.5, 1.02), (9.1, 1.58))):
    m = 26000
    t, rr = az.uniform(math.radians(-6), math.radians(186), m), r + .12 + 1.45 * az.uniform(0, 1, m)**1.6
    P.append(np.stack([rr * np.cos(t), rr * np.sin(t) + .4, np.full(m, z - .02)], 1)), A.append(np.full(m, .15 + .03 * f))
pasto('pasto', np.concatenate(P), np.concatenate(A), PASTO, 2, .020)


# enredaderas que cuelgan de las ramas
def enredadera(a, b, cae, semilla):
    r = np.random.default_rng(semilla)
    a, b = np.array(a, float), np.array(b, float)
    f = lambda t: a + (b - a) * t + np.array([.05 * math.sin(t * 9), 0, -cae * 4 * t * (1 - t)])
    tubo('enredadera', [f(t) for t in np.linspace(0, 1, 14)], .022, TALLO, fino=2)
    n = int(np.linalg.norm(b - a) * 9 + cae * 12)
    p = np.array([f(t) for t in r.uniform(.02, .98, n)])
    d = r.standard_normal((n, 3)) * [1, .5, .5] + [0, -.3, -.7]
    hojas('hoja de enredadera', p, d,
          np.tile([0, -1.0, .5], (n, 1)) + r.standard_normal((n, 3)) * .3, r.uniform(.10, .17, n), r.uniform(.09, .14, n), HOJAS_COPA)


for q, (a, b, cae) in enumerate(
    (((-5.6, -.5, 4.7), (-3.4, .5, 5.1), .75), ((-3.6, .4, 5.25), (-1.5, .5, 5.75), .55), ((-6.0, -1.2, 3.3), (-5.5, -.6, 4.7), .1),
     ((5.7, -.4, 4.8), (3.5, .6, 5.2), .7), ((3.7, .5, 5.3), (1.7, .6, 5.85), .6), ((6.1, -1.1, 3.4), (5.6, -.5, 4.8), .1),
     ((-4.3, -.1, 5.2), (-4.25, 0, 3.9), 0), ((4.45, 0, 5.3), (4.4, .1, 4.1), 0), ((-2.7, .3, 5.6), (-2.72, .3, 4.75), 0), ((2.9, .4, 5.7),
                                                                                                                            (2.93, .4, 4.9), 0))):
    enredadera(a, b, cae, 500 + q)

# hojas doradas en el suelo y cayendo
m = 260
x, y = az.uniform(-6, 6, m), az.uniform(-6.4, 5, m)
z = altura(x, y) + .04 + .05 * en_losa(x, y)
fuera = np.hypot(x, y) > 1.9
f = az.standard_normal((m, 3)) * [1, 1, .12]
hojas('hoja caída', np.stack([x, y, z], 1)[fuera], f[fuera], (az.standard_normal((m, 3)) * .25 + [0, 0, 1])[fuera], .15, .10, PETALO)
m = 60
hojas(
    'hoja al aire', np.stack([az.uniform(-5.5, 5.5, m), az.uniform(-4, 6, m), az.uniform(1.6, 5.0, m)], 1), az.standard_normal((m, 3)),
    az.standard_normal((m, 3)), .17, .11, PETALO)

# ---------------------------------------------------------------- faroles, banderines, tambor
VIDRIO_FAROL = material(
    'farol', lambda k: k.sale(k.n('Emission', k.rampa(k.n('LayerWeight', .5, _s=1), (.0, '#ffd66e'), (.5, '#ffae35'), (1.0, '#c9600f')), 1.45)))
CUERDA = liso('#6d5230', .8)


def farol(x, y, z, r, techo):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=r * .93, location=(x, y, z))
    o = bpy.context.object
    o.name = 'farol'
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    o.data.materials.append(VIDRIO_FAROL)
    o.visible_shadow = False
    for q in range(8):
        a = q / 8 * TAU + .2
        tubo('costilla',
             [(x + r * math.cos(a) * math.cos(f), y + r * math.sin(a) * math.cos(f), z + r * math.sin(f)) for f in np.linspace(-1.35, 1.35, 9)],
             r * .06,
             ORO,
             fino=2,
             vueltas=4)
    for f in (-.45, .45):
        tubo('costilla', [(x + r * math.cos(f) * math.cos(a), y + r * math.cos(f) * math.sin(a), z + r * math.sin(f))
                          for a in np.linspace(0, TAU, 16, endpoint=False)],
             r * .05,
             ORO,
             cerrado=True,
             fino=2,
             vueltas=4)
    torno('tapa', [(q * r, w * r) for q, w in ((.42, .86), (.44, .96), (.26, 1.08), (.12, 1.2), (.10, 1.34), (.0, 1.36))], ORO, 24, donde=(x, y, z))
    torno('base', [(q * r, w * r) for q, w in ((.0, -1.34), (.08, -1.26), (.14, -1.12), (.38, -1.0), (.40, -.90))], ORO, 24, donde=(x, y, z))
    tubo('cuerda', [(x, y, z + r * 1.3), (x + .01, y, (z + techo) / 2), (x, y, techo)], .012, CUERDA, fino=2)
    d = bpy.data.lights.new('luz de farol', 'POINT')
    d.energy, d.color, d.shadow_soft_size = 46 * (r / .24)**2, rgb('#ffb84d')[:3], r
    objeto('luz de farol', d, donde=(x, y, z))


for x, y, z, r in ((-5.05, -2.2, 3.55, .30), (5.1, -2.1, 3.7, .30), (-3.7, .5, 4.05, .25), (3.75, .6, 4.1, .25), (-2.0, 1.0, 4.65, .2),
                   (2.1, 1.1, 4.7, .2), (-4.7, 2.6, 3.1, .22), (4.75, 2.8, 3.2, .22), (-2.9, 6.2, 3.5, .22), (2.95, 6.3, 3.5, .22)):
    farol(x, y, z, r, z + 2.6)

BANDERAS = [tela('#2f8a43', '#123d24'), tela('#f2bb35', '#8a4a10'), tela('#f6ead0', '#a88a5a')]


def banderines(a, b, cae, cuantos, tam):
    a, b = np.array(a, float), np.array(b, float)
    f = lambda t: a + (b - a) * t + np.array([0, 0, -cae * 4 * t * (1 - t)])
    tubo('cuerda', [f(t) for t in np.linspace(0, 1, 16)], .014, CUERDA, fino=2)
    for q in range(cuantos):
        t0, t1 = (q + .5) / cuantos - tam / np.linalg.norm(b - a) / 2, (q + .5) / cuantos + tam / np.linalg.norm(b - a) / 2
        p0, p1 = f(t0), f(t1)
        nx, nz = 8, 12
        v = []
        for j in range(nz + 1):
            for i in range(nx + 1):
                u, w = i / nx, j / nz
                largo = tam * 1.55 * (1 - .24 * (1 - abs(2 * u - 1)) * 1.0)
                p = p0 + (p1 - p0) * u + np.array([0, 0, -largo * w])
                p[1] += .06 * math.sin(u * 5 + q * 1.7) * w + .10 * w * math.sin(q * 2.1)
                p[0] += .03 * math.sin(w * 4 + q) * w
                v.append(p)
        i = (np.arange(nz)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
        malla_np('bandera', np.array(v), np.stack([i, i + 1, i + nx + 2, i + nx + 1], 1), BANDERAS[q % 3])
        m = (p0 + p1) / 2 + np.array([.03 * math.sin(2 + q) * .5, .06 * math.sin(2.5 + q * 1.7) * .55 + .05 * math.sin(q * 2.1) - .035, -tam * .98])
        hojas('bordado', [m], [[0, 0, 1]], [[0, -1, 0]], tam * .55, tam * .34, PETALO if q % 3 != 1 else HOJAS_SOMBRA, np.array([.8]))


banderines((-5.6, -.4, 4.0), (-1.2, 3.4, 4.15), .55, 9, .33)
banderines((5.7, -.3, 4.1), (1.3, 3.5, 4.2), .55, 9, .33)
banderines((-7.0, 6.0, 3.9), (-2.1, 11.6, 4.3), .6, 10, .40)
banderines((7.0, 6.0, 3.9), (2.2, 11.6, 4.3), .6, 10, .40)

# el tambor grande, a la izquierda, sobre su cuna de ramas
tam_ = bpy.data.objects.new('tambor', None)
escena.collection.objects.link(tam_)
tam_.location, tam_.rotation_euler = (-4.95, 1.15, 1.05), (math.radians(74), 0, math.radians(38))
MADERA_T = material(
    'duelas', lambda k: k.sale(
        k.principal(Base_Color=k.mezcla(
            k.rampa(k.mat('ABSOLUTE', k.mat('SINE', k.mat('MULTIPLY', k.n('Attribute', _p={'attribute_name': 'gira'}, _s=2), 9.0))), (.0, 1.0),
                    (.10, 0.0)), k.rampa(k.ruido(k.coord(escala=(6, 6, 1)), 3, 6), (.3, '#7d3f1f'), (.7, '#c67a3c')), '#2f160d'),
                    Roughness=.5,
                    Coat_Weight=.2)))
o = torno('caja', suaviza([(.60, -.62), (.70, -.38), (.75, 0), (.70, .38), (.60, .62)], 8), MADERA_T, 72, padre=tam_)
at = o.data.attributes.new('gira', 'FLOAT', 'POINT')
at.data.foreach_set('value', [math.atan2(q.co.y, q.co.x) for q in o.data.vertices])
PIEL = material('piel', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 3, 5), (.3, '#d9b985'), (.7, '#f7e6c2')), Roughness=.6)))
for s in (-1, 1):
    torno('parche', [(q, s * w) for q, w in ((0, .66), (.50, .655), (.60, .64), (.645, .60), (.655, .50), (.645, .47))][::s], PIEL, 64, padre=tam_)
    tubo('aro', [(.655 * math.cos(a), .655 * math.sin(a), s * .53) for a in np.linspace(0, TAU, 32, endpoint=False)],
         .035,
         ORO,
         cerrado=True,
         fino=3,
         padre=tam_)
for q in range(18):
    a0, a1 = q / 18 * TAU, (q + .5) / 18 * TAU
    for x0, x1 in ((a0, a1), (a1, a0 + TAU / 18)):
        s = 1 if x0 == a0 else -1
        tubo('lazo', [(.67 * math.cos(x0), .67 * math.sin(x0), s * .52), (.775 * math.cos((x0 + x1) / 2), .775 * math.sin((x0 + x1) / 2), 0),
                      (.67 * math.cos(x1), .67 * math.sin(x1), -s * .52)],
             .014,
             liso('#f0dcae', .7),
             fino=2,
             vueltas=8,
             padre=tam_)
hojas('emblema', [[0, -.30, .665]], [[0, 1, 0]], [[0, 0, 1]], .62, .36, PETALO, np.array([.35]), padre=tam_)
for s in (-1, 1):
    tronco([(-4.95 + s * .62 - .25, .75, -.05), (-4.95 + s * .5 - .1, 1.0, .35), (-4.95 + s * .30, 1.35, .62), (-4.95 + s * .75, 1.6, .9)],
           [.13, .11, .10, .05],
           CORTEZA_SILLA,
           14,
           .05,
           .2,
           .2,
           semilla=300 + s)

# ---------------------------------------------------------------- luz
if not escena.world.node_tree:
    escena.world.use_nodes = True
mundo = Nodos(escena.world.node_tree)
z = mundo.n('SeparateXYZ', mundo.n('TexCoord', _s=0), _s=2)
cielo = mundo.rampa(mundo.mat('ADD', mundo.mat('MULTIPLY', z, .5), .5), (.0, '#6f7a3a'), (.46, '#cfd98a'), (.56, '#fff3bd'), (.75, '#e9f0b0'),
                    (1.0, '#cfe6c4'))
s = mundo.t.nodes.new('ShaderNodeOutputWorld')
mundo.t.links.new(mundo.n('Background', cielo, .62), s.inputs[0])
sol = bpy.data.lights.new('sol', 'SUN')
sol.energy, sol.angle, sol.color = 5.2, math.radians(2.2), rgb('#ffe3a0')[:3]
o = objeto('sol', sol, donde=(0, 0, 10))
o.rotation_euler = Vector((.42, -.62, -.95)).to_track_quat('-Z', 'Y').to_euler()
foco((-2.5, -9, 6), (0, 0, .8), '#fff0cf', 300, 5)
contra = foco((0, 11.5, 9), (0, 2, .6), '#ffe9a0', 1300, 5)
sin_contra = bpy.data.collections.new('sin contraluz')        # el Gran Árbol queda detrás de este foco: no debe cortarlo
for o in escena.objects:
    if o.type == 'MESH' and o.data.materials and o.data.materials[0] == GRAN_ARBOL:
        sin_contra.objects.link(o)
for enlace in sin_contra.collection_objects:
    enlace.light_linking.link_state = 'EXCLUDE'
contra.light_linking.receiver_collection = sin_contra
foco((-5, 8.0, 12.5), (0, 16, 3.5), '#ffeab0', 900, 3)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 40, 9)) # claro de luz detrás del árbol
o = bpy.context.object
o.name, o.scale, o.rotation_euler = 'claro', (90, 44, 1), (math.pi / 2, 0, 0)
o.data.materials.append(
    material(
        'claro', lambda k: k.sale(
            k.n('Emission', k.rampa(k.ruido(k.coord('Generated', (5, 3, 1)), 1.6, 5), (.35, '#a9bf55'), (.55, '#e6e888'), (.7, '#fff8cf')), 1.15))))
o.visible_diffuse = o.visible_glossy = False
camara((0, -10.8, 3.35), (0, 1.6, 1.78), 31)
alto = round(ancho * 1536 / 2688)
if len(sys.argv) > 4:                                         # solo un pedazo: x0,x1,y0,y1 de 0 a 1, contando desde abajo
    r = escena.render
    r.use_border, r.use_crop_to_border = True, False
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (float(q) for q in sys.argv[4].split(','))
    foto(ruta + '.png', ancho, alto, muestras, False)
    sys.exit()
foto(ruta + '.png', ancho, alto, muestras, False)
foto_lineas(ruta + '.exr',
            ancho,
            alto,
            grupos={
                'suelo': 900,
                'pasto': 900,
                'grada': 900,
                'copa lejana': 901,
                'copa': 902,
                'arbusto': 903,
                'mata': 904,
                'ramita': 905,
                'helecho': 906,
                'claro': 907,
                'mesa': 910,
                'vena': 911,
                'petalo': 912,
                'hoja de enredadera': 905,
                'enredadera': 905,
                'hoja caída': 913,
                'hoja al aire': 913,
                'brote': 914,
                'bordado': 914
            })
