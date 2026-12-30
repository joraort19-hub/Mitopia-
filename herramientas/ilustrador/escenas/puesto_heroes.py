"""El puesto de la Ciudad de los Héroes: un templete de mármol con laureles, ánforas y yelmos."""
import math
import sys

import numpy as np

from bosque import follaje, fronda, hojas, malla_np, pasto, tronco
from enseres import tela
from mercado import NADA, Bolas, canasta, mueve, pintado, retrata, siembra, terreno, tejido, vidrio_claro
from modelo import TAU, limpia, liso, malla, material, oro, rgb, suaviza, torno, tubo
from muebles import Cajas, lucero, lugar, madera, maceta

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(8)
M = NADA


def _suelo(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    a, b = k.ruido(c, .9, 6, .62), k.ruido(c, 7, 7, .7)
    x = k.n('SeparateXYZ', c)
    verde = k.rampa(k.mat('ADD', k.mat('MULTIPLY', a, .65), k.mat('MULTIPLY', b, .42)), (.34, '#6b8f45'), (.52, '#93b25a'), (.70, '#bccf7e'))
    losa = k.n('TexVoronoi', Vector=c, Scale=2.7, _p={'feature': 'DISTANCE_TO_EDGE'})
    piedra = k.mezcla(k.rampa(losa, (.03, 1.0), (.09, 0.0)), k.rampa(b, (.3, '#dcc8a4'), (.7, '#f8ecd2')), '#b39a6c')
    camino = k.rampa(k.mat('ADD', k.mat('ADD', x.node.outputs[1], 1.34), k.mat('MULTIPLY', k.mat('SUBTRACT', a, .5), .8)), (-.0, 1.0), (.10, 0.0))
    k.sale(k.principal(Base_Color=k.mezcla(camino, verde, piedra), Roughness=.9, Normal=k.relieve(k.mat('ADD', k.mat('MULTIPLY', b, .4), k.rampa(losa, (.0, 0.0), (.12, .8))), .4, .05)))


def marmol(claro='#fffaf0', medio='#ece2d4', veta='#b9a9a4'):

    def hace(k):
        c = k.coord()
        n = k.ruido(c, 2.2, 8, .62, 1.6)
        raya = k.rampa(k.mat('ABSOLUTE', k.mat('SUBTRACT', n, .5)), (.0, .55), (.035, 0.0))
        k.sale(k.principal(Base_Color=k.mezcla(raya, k.rampa(k.ruido(c, 1.6, 4), (.3, medio), (.65, claro)), veta), Roughness=.35, Coat_Weight=.25))

    return material('marmol', hace)


MARMOL, SOMBRA, AZUL_M = marmol(), marmol('#efe4d4', '#d9cab6', '#a5948c'), liso('#2f62b0', .5)
ORO, BRONCE, ACERO = oro('#ffd566', '#c8811f', .28, .35, .9), oro('#f0b068', '#a8602a', .30, .4, .9), liso('#ccd3e4', .25, .75)


def _bronce_de_yelmo(k):
    c = k.coord()
    mancha = k.ruido(c, 7, 6, .6)
    hueco = k.n('Attribute', _p={'attribute_name': 'hueco'}, _s=2)
    k.sale(k.principal(Base_Color=k.mezcla(hueco, k.rampa(mancha, (.3, '#b06a30'), (.7, '#f2b46c')), '#1d1316'), Metallic=k.mat('MULTIPLY', k.mat('SUBTRACT', 1.0, hueco), .85), Roughness=.32))


BRONCE_Y = material('bronce de yelmo', _bronce_de_yelmo)
TABLA, OLIVO = madera('#b98a58', '#8a5f38', '#4f3019'), madera('#a08a6a', '#73604a', '#433526')
CERDA = liso('#9c1f28', .8)
AZUL, CREMA, ROJO = tela('#2f62b0', '#122a5a'), tela('#fff2d8', '#c8a878'), liso('#d83a3a', .75)
BARRO, NEGRO = liso('#d9763f', .55), liso('#33231f', .5)
COLOR, LONA = pintado(.4, 0, .5), pintado(.75, 0, .1)
LAUREL, OLIVA = follaje('#c8e27a', '#6fa544', '#33662c', .35), follaje('#dbe6b0', '#8fae72', '#4a6a48', .35)
LAUREL_ORO = material('hoja de oro', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.n('Attribute', _p={'attribute_name': 'tono'}, _s=2), (.1, '#c8861f'), (.6, '#ffd052'), (1.0, '#fff0a8')), Roughness=.35, Coat_Weight=.6, Emission_Color='#e8a02c', Emission_Strength=.12)))
MIMBRE, VARA, TALLO = tejido('#e8c68a', '#bd8f52', '#6f4a26'), liso('#a87a44', .8), liso('#6b8a3f', .7)
MIEL, VIDRIO = liso('#f2a41f', .15, Coat_Weight=1.0, Emission_Color='#e88a10', Emission_Strength=.25), vidrio_claro('#fff6dc', .24)
cajas, bolas = Cajas('piedra', 7), Bolas('fruta', COLOR)

RX, RY = 2.88, 1.98
dentro, altura = terreno(RX, RY, material('suelo', _suelo), 41, .03, .17)
piso = lambda x, y: float(altura(x, y))
libre = lambda x, y: (np.abs(x) < 1.86) & (np.abs(y) < 1.2) | (y < -1.24 - .10 * np.sin(x * 3))
pasto('pasto', siembra(dentro, altura, 5200, RX, RY, az, libre), .10, follaje('#cfe08a', '#93b45a', '#577a3c', .35, .6), 2, .016)

# ---------------------------------------------------------------- escalones y columnas
for x, y, z, h in ((1.78, 1.12, -.02, .14), (1.62, .97, .12, .12)):
    for i in range(6):                                         # sillares con su junta
        w = 2 * x / 6
        cajas.pon(M, (-x + i * w + .003, -y, z), (w - .006, 2 * y, h), MARMOL if (i + int(h * 100)) % 2 else SOMBRA)
P0, TOPE = .24, 2.36
CX, CY = 1.38, .74


def columna(x, y, z0, z1, r):
    """Columna estriada con basa y capitel de hojas."""
    n, filas = 20 * 8, 14
    a = np.linspace(0, TAU, n, endpoint=False)
    t = np.linspace(0, 1, filas)[:, None]
    estria = 1 - .15 * np.abs(np.sin(a * 10))**.7
    q = r * (1 - .16 * t**1.5) * estria[None]
    abajo, arriba = z0 + .15, z1 - .24
    v = np.stack([x + q * np.cos(a)[None], y + q * np.sin(a)[None], abajo + (arriba - abajo) * t * np.ones_like(a)[None]], -1)
    i = np.arange(filas - 1)[:, None] * n + np.arange(n)[None]
    j = np.arange(filas - 1)[:, None] * n + (np.arange(n)[None] + 1) % n
    malla_np('fuste', v.reshape(-1, 3), np.stack([i, j, j + n, i + n], -1).reshape(-1, 4), MARMOL)
    cajas.pon(M, (x - r * 1.45, y - r * 1.45, z0), (r * 2.9, r * 2.9, .055), SOMBRA)
    torno('basa', suaviza([(r * 1.36, .05), (r * 1.40, .085), (r * 1.18, .11), (r * 1.22, .135), (r * 1.05, .16), (0, .16)], 4), MARMOL, 40, donde=(x, y, z0))
    torno('capitel', suaviza([(r * .86, -.02), (r * .98, 0), (r * .86, .025), (r * .92, .08), (r * 1.28, .165), (r * 1.34, .175), (0, .175)], 4), MARMOL, 40, donde=(x, y, arriba))
    cajas.pon(M, (x - r * 1.42, y - r * 1.42, z1 - .068), (r * 2.84, r * 2.84, .068), SOMBRA)
    for capa, (m, h, l) in enumerate(((10, .0, .15), (10, .055, .13))):  # hojas del capitel
        g = np.arange(m) * TAU / m + capa * TAU / m / 2
        d = np.stack([np.cos(g), np.sin(g), 0 * g], 1)
        hojas('hojas', np.array([x, y, arriba + h]) + d * r * (.92 + .10 * capa), d * .42 + [0, 0, 1.0], d - [0, 0, .4], l, r * .62, LAUREL_ORO, np.full(m, .45 + .2 * capa))


for x in (-CX, CX):
    for y in (CY, -CY):
        columna(x, y, P0, TOPE, .145)

# ---------------------------------------------------------------- entablamento con su greca y techo de teja
EX, EY = 1.62, .98
cajas.pon(M, (-EX, -EY, TOPE), (2 * EX, 2 * EY, .09), MARMOL)
cajas.pon(M, (-EX + .05, -EY + .05, TOPE + .09), (2 * EX - .10, 2 * EY - .10, .20), AZUL_M)
cajas.pon(M, (-EX - .08, -EY - .08, TOPE + .29), (2 * EX + .16, 2 * EY + .16, .08), MARMOL)


def greca(a, b, z, alto, fuera, mat, veces, nombre='greca'):
    """Greca de una sola línea que se enrosca y sigue, entre dos puntos del plano."""
    a, b = np.array(a, float), np.array(b, float)
    paso = (b - a) / veces
    trazo = ((0, 0), (0, 1), (.78, 1), (.78, .30), (.36, .30), (.36, .62))
    for i in range(veces):
        o = a + paso * (i + .06)
        for (u0, w0), (u1, w1) in zip(trazo[:-1], trazo[1:]):
            p, q = o + paso * u0, o + paso * u1
            g = alto * .085
            c0, c1 = np.minimum(p, q), np.maximum(p, q)
            z_, h_ = z + min(w0, w1) * alto, abs(w1 - w0) * alto
            eje = int(abs(paso[1]) > abs(paso[0]))
            lo, tam = np.array([c0[0], c0[1], z_]), np.array([c1[0] - c0[0], c1[1] - c0[1], h_])
            for k in (eje, 2):
                lo[k] -= g
                tam[k] += 2 * g
            k = 1 - eje
            lo[k] += min(0, fuera)
            tam[k] = abs(fuera)
            GRECAS.append((lo, tam, mat))


GRECAS = []
greca((-EX + .09, -EY + .05), (EX - .07, -EY + .05), TOPE + .125, .13, -.022, ORO, 13)
greca((-EX + .05, EY - .09), (-EX + .05, -EY + .09), TOPE + .125, .13, -.022, ORO, 8)
ZC, ALTO_F = TOPE + .37, .68
f0, f1 = -EY - .08, EY + .08
perfil = lambda x: ZC + ALTO_F * (1 - abs(x) / (EX + .08))
malla('fronton', [(-EX + .02, f0 + .10, ZC), (EX - .02, f0 + .10, ZC), (0, f0 + .10, ZC + ALTO_F - .07), (-EX + .02, f1 - .1, ZC), (EX - .02, f1 - .1, ZC), (0, f1 - .1, ZC + ALTO_F - .07)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], SOMBRA, False)
for s in (-1, 1):                                              # cornisas inclinadas
    p = np.array([(s * (EX + .10), 0, ZC), (0, 0, ZC + ALTO_F), (0, 0, ZC + ALTO_F - .10), (s * (EX - .12), 0, ZC)])
    v = [tuple(q + [0, y, 0]) for y in (f0 - .02, f0 + .12) for q in p]
    malla('cornisa%d' % (s > 0), v, [(0, 1, 2, 3)[::s], (4, 5, 6, 7)[::-s], (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4)], MARMOL, False)

# tejas de barro: canales de media caña, unas sobre otras
TEJAS = pintado(.75)
largo_ = math.hypot(EX + .16, ALTO_F * (EX + .16) / (EX + .08))
for s in (-1, 1):
    baja = np.array([s * (EX + .16), 0, -ALTO_F * (EX + .16) / (EX + .08)]) / largo_
    arriba = np.array([s * -baja[2], 0, abs(baja[0])])
    filas, cols = 8, 13
    paso, w = largo_ / filas, (f1 - f0 + .10) / cols
    lotes = {}
    for i in range(filas):
        for j in range(cols):
            g = np.linspace(-.12, math.pi + .12, 11)
            col = np.array(rgb(('#d8703c', '#c85c30', '#e58a50', '#cf6638', '#b9502c')[az.integers(5)])[:3])
            v = []
            for q, r, sube in ((0, w * .46, .012), (1.18, w * .54, .034)):
                c = np.array([0, f0 - .05 + (j + .5) * w, ZC + ALTO_F + .008]) + baja * paso * (i + q) + arriba * sube
                v.append(c + np.stack([0 * g, np.cos(g) * r, 0 * g], 1) + np.sin(g)[:, None] * arriba * r * .72)
            v.append(v[1] - np.sin(g)[:, None] * arriba * w * .12 - arriba * .004)
            lotes.setdefault((i % 2) * 2 + j % 2, []).append((np.concatenate(v), col))
    k = np.arange(10)
    c = np.concatenate([np.stack([f * 11 + k, f * 11 + k + 1, (f + 1) * 11 + k + 1, (f + 1) * 11 + k], 1) for f in range(2)])
    for q, l in lotes.items():
        malla_np('teja%d' % (q + (s > 0) * 4), np.concatenate([v for v, _ in l]), np.concatenate([c + i * 33 for i in range(len(l))]), TEJAS, puntos={'color': np.repeat(np.array([x for _, x in l]), 33, 0)})
tubo('caballete', [(0, f0 - .07, ZC + ALTO_F + .05), (0, 0, ZC + ALTO_F + .05), (0, f1 + .05, ZC + ALTO_F + .05)], .062, liso('#cf6638', .75), fino=4)


def corona_de_laurel(donde, r, mat, hoja=.13, plano=True, abre=.42, pares=11, tallo=ORO):
    """Dos ramas de laurel que suben desde un moño y casi se tocan arriba. ``plano``: de frente a -y; si no, acostada."""
    x, y, z = donde
    E = (np.array([1, 0, 0.0]), np.array([0, 0, 1.0]), np.array([0, -1.0, 0])) if plano else (np.array([1, 0, 0.0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0]))
    for s in (-1, 1):
        g = np.linspace(-math.pi / 2, math.pi / 2 - abre, pares + 1)
        p = np.array(donde) + r * (s * np.cos(g)[:, None] * E[0] + np.sin(g)[:, None] * E[1])
        t = s * -np.sin(g)[:, None] * E[0] + np.cos(g)[:, None] * E[1]
        n = s * np.cos(g)[:, None] * E[0] + np.sin(g)[:, None] * E[1]
        tubo('rama', [tuple(q) for q in p], r * .035, tallo, fino=2, vueltas=4)
        for lado, d in ((1, .75), (-1, .75), (0, .18)):
            q = p[1:] + E[2] * (.012 + .010 * (lado == 0))
            hojas('hojas', q, t[1:] + n[1:] * lado * d, np.tile(E[2], (pares, 1)) + n[1:] * lado * .3, hoja * (1 - .35 * np.linspace(0, 1, pares)), hoja * .42, mat, np.clip(.55 + .3 * lado + az.normal(0, .1, pares), 0, 1))


# el tímpano: laurel de oro con una estrella
malla('medallon', [(.225 * math.cos(q), f0 + .085, ZC + .27 + .225 * math.sin(q)) for q in np.linspace(0, TAU, 40, endpoint=False)], [tuple(range(40))], AZUL_M, False)
corona_de_laurel((0, f0 + .06, ZC + .27), .20, LAUREL_ORO, .12)
lucero(M, (0, f0 + .035, ZC + .275), .115, ORO)
for x, z, e in ((0, ZC + ALTO_F + .06, 1.0), (-EX - .06, ZC + .05, .72), (EX + .06, ZC + .05, .72)):   # palmetas
    m = 7
    g = np.linspace(-1.25, 1.25, m)
    torno('pie de palmeta', suaviza([(0, 0), (.075 * e, 0), (.085 * e, .04 * e), (.05 * e, .07 * e), (.055 * e, .10 * e), (0, .11 * e)], 3), ORO, 20, donde=(x, f0 + .04, z - .01))
    hojas('hojas', np.tile([x, f0 + .03, z + .08 * e], (m, 1)), np.stack([np.sin(g), 0 * g, np.cos(g)], 1), np.tile([0, -1, .1], (m, 1)), .30 * e * (1 - .28 * np.abs(g) / 1.25), .11 * e, LAUREL_ORO, np.linspace(.4, .9, m))

# ---------------------------------------------------------------- lienzos azules recogidos entre columnas


def lienzo(a, b, z, cae, mat, falda=.16):
    """Tela colgada entre dos puntos, con sus pliegues en arco y su orla de oro."""
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    fuera = np.array([d[1], -d[0]]) / np.hypot(*d)
    nu, nw = 60, 26
    u, w = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nw))
    arco = 4 * u * (1 - u)
    h = z - w * (.07 + falda) * (.5 + .5 * arco) - arco * cae * (.35 + .65 * w)
    s = (.03 + .045 * np.sin(w * TAU * 3.2)**2) * (.35 + .65 * arco) + .03 * arco * w
    v = np.stack([a[0] + d[0] * u + fuera[0] * s, a[1] + d[1] * u + fuera[1] * s, h], -1)
    i = (np.arange(nw - 1)[:, None] * nu + np.arange(nu - 1)[None]).ravel()
    malla_np('lienzo', v.reshape(-1, 3), np.stack([i, i + nu, i + nu + 1, i + 1], 1), mat)
    tubo('galon', [tuple(p) for p in v[-1, ::3]] + [tuple(v[-1, -1])], .017, ORO, fino=2, vueltas=4)


def nudo(x, y, z, largo=.52):
    """Remate del lienzo: un nudo de oro con su cola de tela."""
    n, f = 40, 16
    a, t = np.meshgrid(np.linspace(0, TAU, n, endpoint=False), np.linspace(0, 1, f))
    r = (.035 + .060 * t**.8) * (1 + .22 * np.sin(a * 6) * t)
    v = np.stack([x + r * np.cos(a), y + r * .7 * np.sin(a), z - largo * t + .035 * np.sin(a * 2 + 1) * t], -1)
    i = np.arange(f - 1)[:, None] * n + np.arange(n)[None]
    j = np.arange(f - 1)[:, None] * n + (np.arange(n)[None] + 1) % n
    malla_np('cola', v.reshape(-1, 3), np.stack([i, i + n, j + n, j], -1).reshape(-1, 4), AZUL)
    tubo('galon', [tuple(p) for p in v[-1, ::2]], .013, ORO, cerrado=True, fino=2, vueltas=3)
    torno('roseta', suaviza([(0, .03), (.05, .025), (.075, 0), (.05, -.03), (0, -.03)], 4), ORO, 20, donde=(x, y - .035, z + .01), giro=(math.pi / 2, 0, 0))


ZL = TOPE - .005
yf = -CY - .23
lienzo((-CX, yf), (0, yf), ZL, .15, AZUL)
lienzo((0, yf), (CX, yf), ZL, .15, AZUL)
xl = -CX - .22
lienzo((xl, CY), (xl, -CY), ZL, .17, AZUL)
for x in (-CX, 0, CX):
    nudo(x, yf - .03, ZL - .03, .50 if x else .34)
nudo(xl - .02, CY, ZL - .03, .50)

# ---------------------------------------------------------------- mostrador de mármol
X, Y0, Y1, ALTO = 1.16, -.94, -.34, P0 + .86
cajas.pon(M, (-X, Y0, P0), (2 * X, Y1 - Y0, .10), SOMBRA)
cajas.pon(M, (-X + .05, Y0 + .05, P0 + .10), (2 * X - .10, Y1 - Y0 - .10, ALTO - P0 - .16), MARMOL)
for i in range(5):                                             # pilastras del frente
    x = -X + .09 + i * (2 * X - .18) / 4
    cajas.pon(M, (x - .055, Y0 + .02, P0 + .10), (.11, .04, ALTO - P0 - .16), SOMBRA)
cajas.pon(M, (-X - .04, Y0 - .04, ALTO - .06), (2 * X + .08, Y1 - Y0 + .08, .06), SOMBRA)
cajas.pon(M, (-X - .10, Y0 - .10, ALTO), (2 * X + .20, Y1 - Y0 + .20, .06), MARMOL)
z0 = ALTO + .062
yp, x0 = Y0 - .112, -.56                                       # camino azul con greca de oro que cae al frente
v = [(x0, Y1 + .1, z0 + .004), (-x0, Y1 + .1, z0 + .004), (x0, yp, z0 + .004), (-x0, yp, z0 + .004), (x0, yp, z0 - .50), (-x0, yp, z0 - .50)]
malla('camino', v, [(0, 2, 3, 1), (2, 4, 5, 3)], AZUL, False)
greca((x0 + .05, yp), (-x0 - .03, yp), z0 - .43, .13, -.012, ORO, 7)
tubo('galon', [(x0, yp - .006, z0 - .50), (0, yp - .006, z0 - .50), (-x0, yp - .006, z0 - .50)], .018, ORO, fino=2)
for i in range(12):
    x = x0 + .03 + i * (-2 * x0 - .06) / 11
    tubo('fleco', [(x, yp - .004, z0 - .51), (x, yp - .006, z0 - .60)], [.016, .020], ORO, fino=2, vueltas=2)
corona_de_laurel((0, yp - .02, z0 - .185), .105, LAUREL_ORO, .075)

# ---------------------------------------------------------------- la mercancía


def anfora(x, y, z, r, dibujo, cuerpo=BARRO, banda=NEGRO):
    """Ánfora de barro con sus dos asas y sus bandas pintadas."""
    p = suaviza([(0, 0), (.42, 0), (.44, .08), (.26, .20), (.62, .62), (.98, 1.25), (1.0, 1.60), (.70, 2.05), (.36, 2.30), (.32, 2.75), (.50, 2.95), (.52, 3.05), (.38, 3.05), (.24, 2.8), (0, 2.75)], 5)
    torno('anfora', [(a * r, b * r) for a, b in p], cuerpo, 48, donde=(x, y, z))
    q = np.array(p)
    alto = q[:, 1]
    k = int(np.argmax(alto))
    radio = lambda h: float(np.interp(h, alto[:k], q[:k, 0]))
    for h0, h1 in ((.62, .72), (.92, .99), (1.78, 1.86), (1.96, 2.08), (2.72, 2.95)):
        torno('banda', [((radio(h) + .012) * r, h * r) for h in np.linspace(h0, h1, 4)], banda, 48, donde=(x, y, z))
    if dibujo == 'greca':                                      # olas que corren alrededor
        n = 9
        for i in range(n):
            a = i * TAU / n
            f = lambda d, h: (x + (radio(h) + .02) * r * math.cos(a + d), y + (radio(h) + .02) * r * math.sin(a + d), z + h * r)
            tubo('dibujo', [f(-.30, 1.12), f(-.05, 1.14), f(.16, 1.32), f(.10, 1.58), f(-.10, 1.60), f(-.14, 1.42), f(-.02, 1.36)], .050 * r, banda, fino=2, vueltas=5)
    else:                                                      # rama de laurel alrededor
        n = 22
        a = np.arange(n) * TAU / n
        for s in (-1, 1):
            h = 1.38
            d = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
            t = np.stack([-np.sin(a), np.cos(a), 0 * a], 1)
            hojas('dibujo de hojas', np.array([x, y, z + h * r]) + d * r * (radio(h) + .03), t + [0, 0, s * .75], d, r * .42, r * .20, banda)
    for s in (-1, 1):
        g = .35
        c, d = s * math.cos(g), s * math.sin(g)
        tubo('asa', [(x + c * w * r, y + d * w * r, z + h * r) for w, h in ((.30, 2.62), (.62, 2.74), (.94, 2.50), (.92, 2.05), (.72, 1.92))], [.075 * r, .085 * r, .085 * r, .080 * r, .10 * r], banda, fino=3, vueltas=6)


def yelmo(x, y, z, s, metal):
    """Yelmo de héroe con cresta roja, sobre su pie de madera, de tres cuartos."""
    m = lugar(x, y, z + .10 * s, -.98)
    torno('pie', suaviza([(0, 0), (.30 * s, 0), (.30 * s, .05 * s), (.10 * s, .10 * s), (.10 * s, .3 * s), (0, .3 * s)], 3), TABLA[2], 28, donde=(x, y, z))
    n, f = 320, 130
    a, h = np.meshgrid(np.linspace(0, TAU, n, endpoint=False), np.linspace(0, 1, f))
    d = (a + math.pi / 2 + math.pi) % TAU - math.pi             # cero al frente
    R = lambda h: np.where(h > .45, np.sqrt(np.maximum(0, 1 - ((h - .45) / .55)**2)), 1 + .10 * (1 - np.minimum(h, .45) / .45)**2)
    piel = lambda d, h, fuera=1.0: np.stack([R(h) * .36 * fuera * np.sin(d), -R(h) * .44 * fuera * np.cos(d), h * .92 + .12], -1) * s
    ojo = lambda q: (((np.abs(d) - .40) / .27)**2 + ((h - .43 - .10 * (np.abs(d) - .40)) / .085)**2) < q
    boca = (np.abs(d) < .055 + .10 * np.clip(.34 - h, 0, 1)) & (h < .33)
    i, j = np.arange(f - 1)[:, None] * n + np.arange(n)[None], np.arange(f - 1)[:, None] * n + (np.arange(n)[None] + 1) % n
    malla_np('yelmo', mueve(m, piel(d, h).reshape(-1, 3)), np.stack([i, j, j + n, i + n], -1).reshape(-1, 4), metal, puntos={'hueco': (ojo(1.0) | boca).astype(float).ravel()})
    g = np.linspace(0, TAU, 40, endpoint=False)
    for q in (-1, 1):                                          # ribete de los ojos y de la abertura de la boca
        x_, y_ = .40 + .27 * np.cos(g), .43 + .027 * np.cos(g) + .085 * np.sin(g)
        tubo('ribete', [tuple(p) for p in mueve(m, piel(q * x_, y_, 1.012))], .017 * s, ORO, cerrado=True, fino=3, vueltas=3)
    y_ = np.linspace(0, .33, 9)
    x_ = .055 + .10 * (.34 - y_)
    tubo('ribete', [tuple(p) for p in mueve(m, piel(np.concatenate([-x_, x_[::-1]]), np.concatenate([y_, y_[::-1]]), 1.012))], .017 * s, ORO, fino=3, vueltas=3)
    tubo('ribete', [tuple(p) for p in mueve(m, [(.40 * s * math.cos(q), .487 * s * math.sin(q), .125 * s) for q in np.linspace(0, TAU, 40, endpoint=False)])], .026 * s, ORO, cerrado=True, fino=3, vueltas=3)
    g = np.linspace(.62, 3.75, 30)                             # la cresta: un abanico de cerdas de frente a nuca
    base = np.stack([0 * g, -np.cos(g) * .45, .53 + np.sin(g) * .54], 1)
    punta = np.stack([0 * g, -np.cos(g) * .72, .55 + np.sin(g) * .86], 1)
    v = np.concatenate([base + [w, 0, 0] for w in (-.045, .045)] + [punta + [w, 0, 0] for w in (-.06, .06)]) * s
    k = np.arange(29)
    malla_np('cresta', mueve(m, v), np.concatenate([np.stack([k, k + 1, k + 61, k + 60], 1), np.stack([k + 30, k + 90, k + 91, k + 31], 1), np.stack([k + 60, k + 61, k + 91, k + 90], 1), np.array([[0, 60, 90, 30], [29, 59, 119, 89]])]), ROJO, False)
    for i in range(1, 29, 2):
        for w in (-.063, .063):
            tubo('cerda', [tuple(p) for p in mueve(m, np.array([base[i] * .97 + punta[i] * .03 + [w * .8, 0, 0], punta[i] * .985 + [w, 0, 0]]) * s)], .010 * s, CERDA, fino=1, vueltas=2)


# sobre el mármol
anfora(-.98, -.62, z0, .115, 'laurel')
anfora(-.72, -.74, z0, .085, 'greca', liso('#f2dfb8', .55), liso('#2f62b0', .5))
corona_de_laurel((-.30, -.62, z0 + .035), .175, LAUREL, .13, False, .30, 12, TALLO)
corona_de_laurel((-.30, -.62, z0 + .075), .165, LAUREL_ORO, .12, False, .30, 12, ORO)
yelmo(.20, -.60, z0, .43, BRONCE_Y)
torno('tazon', suaviza([(0, 0), (.09, 0), (.09, .025), (.06, .04), (.17, .10), (.20, .16), (.185, .16), (0, .09)], 4), SOMBRA, 40, donde=(.62, -.74, z0))
bolas.monton((.62, -.74, z0 + .09), .175, .036, ('#6f8f3a', '#8fae4a', '#4a3a5a', '#7a9a42'), 3, 3, (1, 1, 1.25))
cx, cy, cz = canasta(M, (.98, -.60, z0), .19, .13, MIMBRE, VARA)
bolas.monton((cx - .02, cy, cz - .01), .17, .046, ('#7a4ab8', '#8f5fd0', '#6a3aa0'), 5, 4)
hojas('hojas', [[cx + .02, cy - .05, cz + .20], [cx - .04, cy, cz + .21]], [[.7, -.5, .3], [-.8, -.3, .3]], [[0, -.4, 1]] * 2, .15, .14, LAUREL)
# estante del fondo: rollos, miel y ánforas
ZE = P0 + 1.06
cajas.pon(M, (-1.18, .40, ZE), (2.36, .34, .055), TABLA)
for x in (-1.12, -.02, 1.08):
    cajas.pon(M, (x - .03, .44, P0), (.06, .26, ZE - P0), TABLA)
for i in range(9):
    fila, col = (0, i) if i < 4 else ((1, i - 4) if i < 7 else (2, i - 7))
    x, z = -.66 + .115 * col + .058 * fila, ZE + .055 + .056 + .098 * fila
    torno('rollo', [(0, 0), (.055, 0), (.055, .30), (0, .30)], CREMA, 20, donde=(x, .70, z), giro=(math.pi / 2, 0, 0))
    tubo('cinta', [(x + .058 * math.cos(q), .56, z + .058 * math.sin(q)) for q in np.linspace(0, TAU, 14, endpoint=False)], .011, (ROJO, AZUL_M, ORO)[i % 3], cerrado=True, fino=2, vueltas=3)
    torno('eje', [(0, 0), (.022, 0), (.026, .03), (0, .035)], TABLA[2], 12, donde=(x, .40, z), giro=(math.pi / 2, 0, 0))
for i, x in enumerate((-.10, .15, .40)):
    torno('miel', [(a * .10, b * .10) for a, b in suaviza([(0, .1), (.88, .1), (.94, .3), (.94, 1.7), (0, 1.75)], 4)], MIEL, 28, donde=(x, .56, ZE + .055))
    torno('frasco', [(a * .105, b * .105) for a, b in suaviza([(0, 0), (.95, 0), (1, .2), (1, 1.9), (.8, 2.15), (.8, 2.35)], 4)], VIDRIO, 28, donde=(x, .56, ZE + .055)).visible_shadow = False
    torno('tela de frasco', [(a * .105, b * .105) for a, b in suaviza([(1.05, 2.15), (.90, 2.32), (.86, 2.5), (0, 2.62)], 4)], (AZUL_M, ROJO, AZUL_M)[i], 28, donde=(x, .56, ZE + .055))
anfora(.72, .56, ZE + .055, .115, 'greca')
anfora(1.0, .56, ZE + .055, .100, 'laurel', liso('#f2dfb8', .55), NEGRO)

# ---------------------------------------------------------------- alrededor
anfora(-2.12, -.86, piso(-2.12, -.86), .30, 'greca')
anfora(-1.62, -1.40, piso(-1.62, -1.40), .19, 'laurel', liso('#f2dfb8', .55), AZUL_M)
# olivo en su maceta, a la izquierda; laurel recortado, a la derecha
for x, y, r in ((-2.14, .42, .30), (2.24, .10, .27)):
    maceta(M, (x, y, piso(x, y)), r, BARRO)
    torno('tierra', [(0, r * 1.56), (r * .88, r * 1.56), (r * .88, r * 1.5)], liso('#4a3424', .95), 30, donde=(x, y, piso(x, y)))
x, y = -2.14, .42
b = piso(x, y) + .46
tronco([(x, y, b - .06), (x + .06, y, b + .30), (x - .05, y + .02, b + .62), (x + .04, y, b + .95)], [.095, .070, .064, .040], OLIVO[2], 24, nombre='tronco')
for d, l in (((-.36, -.05, .42), .5), ((.34, -.08, .50), .5), ((.02, .15, .62), .5)):
    tubo('tronco', [(x - .03, y, b + .60), (x + d[0] * .5, y + d[1] * .5, b + .60 + d[2] * .4), (x + d[0], y + d[1], b + .60 + d[2])], [.045, .034, .018], OLIVO[2], fino=3)
C = np.array([(-.34, -.04, 1.08), (.32, -.06, 1.16), (.0, .06, 1.42), (-.08, -.16, 1.00), (.10, .10, 1.10)]) + [x, y, b]
fronda('copa', C, np.array([.30, .29, .33, .24, .27]), 900, .135, OLIVA, 4, .15)
for i in range(26):
    q = az.normal(0, 1, 3)
    q /= np.linalg.norm(q)
    k = az.integers(3)
    bolas.pon(C[k] + q * [.31, .31, .30] * (1 if q[1] < .2 else .9), .030, ('#5a3f6a', '#6f8f3a', '#7a5a86')[i % 3], (1, 1, 1.3))
x, y = 2.24, .10
b = piso(x, y) + .40
tubo('tronco', [(x, y, b), (x + .01, y, b + .4), (x, y, b + 1.3)], .036, OLIVO[2], fino=3)
for z, r in ((.40, .33), (.92, .26), (1.32, .18)):
    fronda('copa', np.array([(x, y, b + z)]), np.array([r]), int(3600 * r * r + 90), .115, LAUREL, int(z * 10), .05)
# hiedra que sube por las dos columnas del frente
for cx_, s, vueltas in ((-CX, 1, 1.7), (CX, -1, 1.35)):
    t = np.linspace(0, 1, 60)
    a = -1.2 + s * t * vueltas * TAU
    p = np.stack([cx_ + .150 * np.cos(a), -CY + .150 * np.sin(a), P0 + .16 + t * 1.55], 1)
    tubo('enredadera', [tuple(q) for q in p[::3]], .013, TALLO, fino=2, vueltas=4)
    d = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
    q = np.concatenate([p, p[::2]])
    e = np.concatenate([d, d[::2]])
    n = len(q)
    hojas('hojas', q + e * .01, az.normal(0, .55, (n, 3)) + e * .3 + [0, 0, .1], e + az.normal(0, .25, (n, 3)), az.uniform(.09, .14, n), az.uniform(.085, .12, n), LAUREL)
# escudo con su laurel, recargado en el escalón; panes y rollos en canasta
E_ = lugar(1.72, -1.34, piso(1.72, -1.34), -.12)
c, s = math.cos(-.34), math.sin(-.34)
E_ = E_ @ np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])
for r, d, mat in ((.40, .0, ORO), (.345, .024, AZUL_M), (.14, .052, ORO)):
    p = suaviza([(0, d + .060), (r * .6, d + .048), (r, d), (r, d - .03), (0, d - .03)], 4)
    v = np.array([(q * math.cos(a), -h, .405 + q * math.sin(a)) for q, h in p for a in np.linspace(0, TAU, 56, endpoint=False)])
    i = np.arange(len(p) - 1)[:, None] * 56 + np.arange(56)[None]
    j = np.arange(len(p) - 1)[:, None] * 56 + (np.arange(56)[None] + 1) % 56
    malla_np('rodela%d' % int(r * 100), mueve(E_, v), np.stack([i, i + 56, j + 56, j], -1).reshape(-1, 4), mat)
g = np.linspace(0, TAU, 20, endpoint=False)
p = np.stack([.235 * np.cos(g), 0 * g - .078, .405 + .235 * np.sin(g)], 1)
t = np.stack([-np.sin(g), 0 * g, np.cos(g)], 1)
n_ = np.stack([np.cos(g), 0 * g, np.sin(g)], 1)
giro = lambda q: q @ E_[:3, :3].T
for s in (-1, 1):
    hojas('hojas', mueve(E_, p), giro(t + n_ * s * .7), giro(np.tile([0, -1.0, 0], (20, 1))), .105, .05, LAUREL_ORO, np.full(20, .6 + .2 * s))
cx, cy, cz = canasta(M, (.58, -1.52, piso(.58, -1.52)), .27, .20, MIMBRE, VARA)
PAN = material('pan', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 7, 5), (.3, '#b8702c'), (.7, '#efb566')), Roughness=.7)))
for i, (dx, dy, dz, g) in enumerate(((-.10, .06, .05, .3), (.12, .05, .05, -.3), (0, -.09, .06, .05), (.02, .02, .15, .5))):
    m = lugar(cx + dx, cy + dy, cz + dz, g)
    n, f = 24, 16
    a, q = np.meshgrid(np.linspace(0, TAU, n, endpoint=False), np.linspace(-1, 1, f))
    r = np.sqrt(np.maximum(0, 1 - np.abs(q)**2.6))
    v = np.stack([q * .165, r * .088 * np.cos(a), r * .075 * np.sin(a)], -1).reshape(-1, 3)
    k, j = np.arange(f - 1)[:, None] * n + np.arange(n)[None], np.arange(f - 1)[:, None] * n + (np.arange(n)[None] + 1) % n
    malla_np('pan%d' % i, mueve(m, v), np.stack([k, j, j + n, k + n], -1).reshape(-1, 4), PAN)
    for u in (-.075, 0, .075):
        tubo('corte', [tuple(p) for p in mueve(m, [(u - .02, -.050, .064), (u, 0, .078), (u + .02, .050, .064)])], .013, liso('#fbe0ac', .8), fino=2, vueltas=3)

for lo, tam, mat in GRECAS:
    cajas.pon(M, lo, tam, mat)
bolas.cierra()
cajas.cierra()
retrata(escena, ruta, ancho, muestras, cielo=('#a89a78', '#f4eedc', '#cfe4fa'), sol='#fff0cc', fuerza=3.6, lente=80)
