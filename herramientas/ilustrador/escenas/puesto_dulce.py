"""El puesto de Villa Dulce: un carrito de dulces con toldo rayado, ruedas de menta y postes de bastón."""
import math
import sys

import bpy
import numpy as np

from bosque import follaje, malla_np, pasto
from mercado import Bolas, foquitos, helice, lumbre, pintado, retrata, siembra, terreno, toldo, vidrio_claro
from modelo import TAU, limpia, liso, malla, material, oro, suaviza, torno, tubo
from muebles import Cajas, lugar

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(5)
CARAMELO = dict(Coat_Weight=.7, Coat_Roughness=.12)

ROSA, CREMA, FRESA = liso('#f6a2bf', .5, **CARAMELO), liso('#fff1dc', .55), liso('#e8557f', .4, **CARAMELO)
MENTA, CHOCOLATE = liso('#9fe0cd', .45, **CARAMELO), liso('#7a4128', .5, **CARAMELO)
GALLETA = material('galleta', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 9, 5), (.3, '#b9793c'), (.7, '#e7b274')), Roughness=.8, Normal=k.relieve(k.ruido(k.coord(), 40, 3), .3, .01))))
BARQUILLO = material(
    'barquillo', lambda k: k.sale(
        k.principal(Base_Color=k.rampa(
            k.mat('MULTIPLY', k.mat('ABSOLUTE', k.mat('SINE', k.mat('MULTIPLY', k.mat('ADD', k.n('SeparateXYZ', k.coord()), k.n('SeparateXYZ', k.coord(), _s=2)), 34.0))),
                  k.mat('ABSOLUTE', k.mat('SINE', k.mat('MULTIPLY', k.mat('SUBTRACT', k.n('SeparateXYZ', k.coord()), k.n('SeparateXYZ', k.coord(), _s=2)), 34.0)))), (.05, '#b97732'), (.30, '#f0be76')),
                    Roughness=.7)))
ORO = oro('#ffdc7a', '#e09a2c', .35, .3, .85)
BASTON, PALITO = helice('#fff8ef', '#e8415f', 15.0, .06), liso('#fff8ef', .5)
VIDRIO, COLOR, TELA = vidrio_claro(), pintado(.32, 0, .8), pintado(.8, .12)
PASTEL = ('#ff9ec4', '#ffd36e', '#9fe3c9', '#b9a3f5', '#8fd0ff', '#ffb27a', '#ff6f8f')
dulces = Bolas('dulce', COLOR)
cajas = Cajas('tabla')
M = lugar(giro=math.radians(0))

# ---------------------------------------------------------------- suelo: pasto de azúcar con su orilla de crema


def _pasto_de_azucar(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    a, b = k.ruido(c, .9, 6, .62), k.ruido(c, 7, 7, .7)
    x = k.n('SeparateXYZ', c)
    verde = k.rampa(k.mat('ADD', k.mat('MULTIPLY', a, .65), k.mat('MULTIPLY', b, .42)), (.34, '#7fbf6a'), (.52, '#a9d982'), (.70, '#cdeb9e'))
    vereda = k.rampa(k.mat('ADD', k.mat('ADD', x.node.outputs[1], 1.34), k.mat('MULTIPLY', k.mat('SUBTRACT', a, .5), .9)), (-.0, 1.0), (.10, 0.0))
    k.sale(k.principal(Base_Color=k.mezcla(vereda, verde, k.rampa(b, (.3, '#e6b27a'), (.7, '#f8d9a8'))), Roughness=.9, Normal=k.relieve(b, .4, .05)))


RX, RY = 2.86, 1.95
dentro, altura = terreno(RX, RY, material('suelo', _pasto_de_azucar), 7)
libre = lambda x, y: (np.abs(x) < 1.6) & (np.abs(y) < .8) | (y < -1.18 - .12 * np.sin(x * 3))
P = siembra(dentro, altura, 5200, RX, RY, az, libre)
pasto('pasto', P, .10, follaje('#dcf5a8', '#a6db7c', '#69ab5c', .4, .6), 2, .016)
grageas = Bolas('gragea', COLOR)
for x, y, z in siembra(dentro, altura, 150, RX, RY, az, lambda x, y: (np.abs(x) < 1.5) & (np.abs(y) < .7)):
    grageas.pon((x, y, z + .02), az.uniform(.030, .052), PASTEL[az.integers(7)], (1, 1, .62))
grageas.cierra()

# ---------------------------------------------------------------- el carro
X, Y = 1.38, .60
for x0, x1, y0, y1 in ((-X, X, -Y, -Y + .06), (-X, X, Y - .06, Y), (-X, -X + .06, -Y + .06, Y - .06), (X - .06, X, -Y + .06, Y - .06)):
    cajas.pon(M, (x0, y0, .66), (x1 - x0, y1 - y0, .50), ROSA)
for x in (-X - .03, X - .05):                                  # esquineros
    for y in (-Y - .03, Y - .05):
        cajas.pon(M, (x, y, .66), (.08, .08, .50), CREMA)
for z in (.62, 1.10):                                          # molduras de crema
    cajas.pon(M, (-X - .04, -Y - .04, z), (2 * X + .08, 2 * Y + .08, .07), CREMA)
for i in range(4):                                             # tableros del frente, con su corazón
    x = -X + .10 + i * (2 * X - .20) / 4
    w = (2 * X - .20) / 4
    cajas.pon(M, (x + .03, -Y - .018, .75), (w - .06, .03, .31), CREMA)
    cajas.pon(M, (x + .065, -Y - .026, .785), (w - .13, .03, .24), MENTA if i % 2 else FRESA)
    t = np.linspace(0, TAU, 40, endpoint=False)
    c = np.stack([.0052 * 16 * np.sin(t)**3, np.zeros(40), .0052 * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))], 1)
    malla('corazon', [tuple(q) for q in c + [x + w / 2, -Y - .036, .91]], [tuple(range(39, -1, -1))], CREMA, False)
for i in range(3):
    x = -Y + .06 + i * (2 * Y - .12) / 3
    cajas.pon(M, (-X - .018, x + .03, .75), (.03, (2 * Y - .12) / 3 - .06, .31), CREMA)
    cajas.pon(M, (-X - .026, x + .06, .785), (.03, (2 * Y - .12) / 3 - .12, .24), (FRESA, MENTA, FRESA)[i])
cajas.pon(M, (-X - .10, -Y - .12, 1.17), (2 * X + .20, 2 * Y + .24, .06), GALLETA)
crema = []                                                     # crema que escurre de la cubierta
for lado, (a, b) in enumerate((((-X - .10, -Y - .125), (X + .10, -Y - .125)), ((-X - .105, Y + .12), (-X - .105, -Y - .12)))):
    a, b = np.array(a), np.array(b)
    n = 200
    t = np.linspace(0, 1, n)
    s = t * np.linalg.norm(b - a) * 5.2
    gota = .055 + .075 * np.abs(np.sin(s * math.pi / 1.0 + lado))**2.2 * (.55 + .45 * np.sin(np.floor(s + lado / math.pi) * 2.4))
    f = a + (b - a) * t[:, None]
    sale = np.array([0, -1]) if lado == 0 else np.array([-1, 0])
    filas = []
    for h, d in ((0, -.03), (0, .012), (.35, .028), (.75, .028), (1.0, .010), (1.02, -.006)):
        filas.append(np.column_stack([f + sale * d, 1.236 - gota * h]))
    v = np.stack(filas, 1).reshape(-1, 3)
    i = (np.arange(n - 1)[:, None] * 6 + np.arange(5)[None]).ravel()
    malla_np('crema', v, np.stack([i, i + 1, i + 7, i + 6], 1), CREMA)
cajas.pon(M, (-X - .13, -Y - .15, 1.232), (2 * X + .26, 2 * Y + .30, .018), CREMA)

# ruedas de menta, eje y pata
MENTA_ROJA = material(
    'menta', lambda k: k.sale(
        k.principal(Base_Color=k.rampa(
            k.mat('SINE', k.mat('ADD', k.mat('MULTIPLY', k.mat('ARCTAN2', k.n('SeparateXYZ', k.coord(), _s=1), k.n('SeparateXYZ', k.coord())), 6.0),
                                k.mat('MULTIPLY', k.n('VectorMath', k.coord(), _p={'operation': 'LENGTH'}, _s=1), 7.0))), (.48, '#fff8ef'), (.52, '#ee5a7c')),
                    Roughness=.25, Coat_Weight=.8, Coat_Roughness=.08)))
for x in (-.82, .82):
    for y, frente in ((-.74, True), (.74, False)):
        o = torno('rueda', suaviza([(0, -.055), (.40, -.055), (.455, -.03), (.455, .03), (.40, .055), (0, .055)], 4), MENTA_ROJA, 72, donde=(x, y, .50), giro=(math.pi / 2, 0, .2))
        tubo('llanta', [(x + .475 * math.cos(a), y, .50 + .475 * math.sin(a)) for a in np.linspace(0, TAU, 40, endpoint=False)], .036, ORO, cerrado=True, fino=3, vueltas=4)
        if frente:
            torno('maza', suaviza([(.13, 0), (.13, .035), (.08, .07), (0, .08)], 4), ORO, 32, donde=(x, y - .055, .50), giro=(math.pi / 2, 0, 0))
    tubo('eje', [(x, -.74, .50), (x, .74, .50)], .035, ORO, fino=3)
    for y in (-.45, .45):
        tubo('muelle', [(x, y, .50), (x - .10, y, .57), (x, y, .64)], .028, ORO, fino=3)
for y in (-.42, .42):                                          # manerales
    tubo('maneral', [(-X, y, .98), (-X - .34, y, 1.02), (-X - .62, y, .96), (-X - .80, y, .84)], .036, BASTON, fino=4)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=.058, location=(-X - .82, y, .825))
    bpy.context.object.data.materials.append(ORO)
tubo('travesano', [(-X - .60, -.42, .965), (-X - .60, .42, .965)], .026, ORO, fino=3)

# ---------------------------------------------------------------- postes y toldo
ALTO = 2.05                                                    # de la cubierta al toldo
for x in (-X + .06, X - .06):
    for y in (-Y + .02, Y - .02):
        torno('baston', [(0, 0), (.046, 0), (.046, ALTO), (0, ALTO)], BASTON, 28, donde=(x, y, 1.24))
        torno('perilla', suaviza([(0, 0), (.075, .0), (.085, .03), (.06, .06), (.05, .07)], 4), ORO, 24, donde=(x, y, 1.24))
T = 1.24 + ALTO - .20
perfil = [(.98, T), (.62, T + .27), (.22, T + .43), (0, T + .46), (-.22, T + .43), (-.62, T + .27), (-.98, T)]
toldo(M, -1.72, 1.72, perfil, ('#fffaf5', '#f2688f'), 13, TELA, .27, ORO, .02, fondo=True)
p = np.array(suaviza(perfil, 8))
for x, lado in ((-1.655, -1), (1.655, 1)):                      # los costados del toldo, con su orilla de ondas
    n = len(p)
    base = np.stack([p[:, 0] * .99, T - .16 * np.abs(np.sin(np.linspace(0, 5 * math.pi, n)))**.6], 1)
    v = np.concatenate([np.column_stack([np.full(n, x), p]), np.column_stack([np.full(n, x), base])])
    i = np.arange(n - 1)
    malla_np('costado', v, np.stack([i, i + 1, i + n + 1, i + n], 1), TELA, puntos={'color': np.tile([.82, .36, .52], (2 * n, 1))})
    tubo('galon', [(x + lado * .008, a, b) for a, b in base[::2]], .017, ORO, fino=2, vueltas=4)
for x in (-1.72, 1.72):                                        # remates: caramelos envueltos en las puntas de la cumbrera
    s = 1 if x > 0 else -1
    torno('caramelo', suaviza([(0, -.12), (.085, -.10), (.13, 0), (.085, .10), (0, .12)], 5), MENTA_ROJA, 40, donde=(x + s * .13, 0, T + .47), giro=(0, math.pi / 2, 0))
    torno('papel', suaviza([(.03, .0), (.05, .03), (.13, .13), (.10, .12), (0, .06)], 4), FRESA, 24, donde=(x + s * .235, 0, T + .47), giro=(0, s * math.pi / 2, 0))
tubo('cumbrera', [(-1.76, 0, T + .47), (1.76, 0, T + .47)], .032, ORO, fino=3)

# ---------------------------------------------------------------- la mercancía
z0 = 1.25


def tarro(x, y, z, r, alto, colores, semilla, tapa=FRESA):
    """Tarro de vidrio lleno de dulces, con su tapa de perilla."""
    for piso in range(int((alto * .80) / (r * .30))):
        h = z + r * .20 + piso * r * .30
        for q, n in ((.72, 11), (.38, 6), (0, 1)):
            for i in range(n):
                a = TAU * i / n + piso * .8 + q
                dulces.pon((x + r * q * math.cos(a), y + r * q * math.sin(a), h + az.uniform(-.01, .01)), r * az.uniform(.17, .21), colores[az.integers(len(colores))])
    torno('tarro', [(q * r, h * alto) for q, h in suaviza([(0, 0), (.80, .0), (.98, .06), (1.0, .5), (.98, .84), (.80, .94), (.80, 1.0)], 4)], VIDRIO, 40, donde=(x, y, z)).visible_shadow = False
    torno('tapa de tarro', [(q * r, h * r) for q, h in suaviza([(.86, 0), (.92, .06), (.90, .20), (.60, .34), (.20, .40), (.14, .46), (.22, .58), (.12, .70), (0, .72)], 4)], tapa, 36, donde=(x, y, z + alto))


def paleta(donde, r, colores, alto, ladeo=(0, 0)):
    """Paleta de espiral: un cordón de dos colores enrollado sobre sí, y su palito."""
    x, y, z = donde
    punta = np.array([x + ladeo[0], y + ladeo[1], z + alto])
    tubo('palito', [(x, y, z), tuple(punta)], .014 + r * .05, PALITO, fino=2)
    n = 150
    t = np.linspace(0, 1, n)
    a = t * TAU * 2.6
    q = r * (.06 + .86 * t)
    e = np.stack([punta[0] + q * np.cos(a), np.full(n, punta[1]), punta[2] + q * np.sin(a)], 1)
    for i, c in enumerate(colores):
        ang = a + math.pi * i
        e = np.stack([punta[0] + q * np.cos(ang), np.full(n, punta[1] - .01), punta[2] + q * np.sin(ang)], 1)
        tubo('paleta', [tuple(w) for w in e[::3]], r * .125, c, fino=4, vueltas=5)


def panquecito(x, y, z, r, betun, capa):
    torno('capacillo', [(r * .62, 0), (r * .86, r * .72), (0, r * .72)], capa, 18, False, donde=(x, y, z))
    torno('betun', [(q * r, h * r) for q, h in suaviza([(.98, .66), (1.06, .82), (.94, .98), (.80, 1.00), (.84, 1.14), (.68, 1.28), (.52, 1.30), (.54, 1.42), (.34, 1.58), (.12, 1.74), (0, 1.78)], 4)], betun, 30,
          donde=(x, y, z))
    dulces.pon((x, y, z + r * 1.88), r * .22, '#e02848')


# atrás: dos repisas
for x in (-1.20, -.02, 1.16):
    cajas.pon(M, (x, .14, z0), (.045, .40, 1.02), GALLETA)
for h in (.48, 1.0):
    cajas.pon(M, (-1.24, .10, z0 + h), (2.50, .46, .04), GALLETA)
SABORES = (('#ff7fa8', '#ffc2d8', '#fff1f5'), ('#ffd45e', '#ffb03c', '#fff0b0'), ('#8fe0c0', '#c9f5e2', '#5cc79e'), ('#a88cf0', '#d8caff', '#7d5fd8'), ('#7cc6ff', '#c4e6ff', '#4f9ee8'), ('#ff8a5c', '#ffc19c', '#ff5f4a'))
for i in range(5):
    tarro(-.98 + i * .49, .32, z0 + 1.04, .18, .36, SABORES[i], i, (FRESA, MENTA, ROSA)[i % 3])
for i in range(3):
    tarro(-.98 + i * .40, .32, z0 + .52, .155, .30, SABORES[(i + 3) % 6], 20 + i, (ROSA, FRESA, MENTA)[i])
for i, x in enumerate((.22, .56, .90)):                        # donas apiladas
    for q in range(3):
        torno('dona', [(w * 1.22, h * 1.22) for w, h in suaviza([(.045, 0), (.075, -.035), (.115, -.03), (.13, 0), (.115, .03), (.075, .035), (.045, 0)], 4)], GALLETA, 32, donde=(x, .32, z0 + .575 + q * .088))
        torno('glaseado', [(w * 1.22, h * 1.22) for w, h in suaviza([(.050, .012), (.075, .040), (.112, .036), (.130, .010)], 4)], (FRESA, CHOCOLATE, MENTA)[(i + q) % 3], 32, donde=(x, .32, z0 + .579 + q * .088))
# enfrente: tarros grandes, charola, paletas y un platón
tarro(-1.02, -.26, z0, .23, .46, PASTEL, 11)
tarro(1.02, -.22, z0, .24, .50, SABORES[0] + SABORES[2], 12, MENTA)
tarro(.50, .02, z0, .19, .38, SABORES[1] + SABORES[5], 13, ROSA)
torno('charola', [(q * 1.32, h * 1.3) for q, h in suaviza([(0, 0), (.13, 0), (.05, .03), (.045, .12), (.25, .15), (.27, .175), (.24, .165), (0, .16)], 4)], ORO, 48, donde=(-.46, -.26, z0))
for i, (q, n) in enumerate(((.235, 7), (.095, 3))):
    for j in range(n):
        a = TAU * j / n + i
        panquecito(-.46 + q * math.cos(a), -.26 + q * math.sin(a), z0 + .215 + i * .135, .094, (FRESA, CREMA, MENTA, ROSA)[(j + i) % 4], CHOCOLATE)
torno('macetita', [(q * 1.15, h * 1.15) for q, h in suaviza([(0, 0), (.13, 0), (.17, .20), (.18, .22), (.16, .22), (0, .18)], 4)], MENTA, 36, donde=(.10, -.30, z0))
for i, (a, q) in enumerate(((0, 0), (.9, .10), (2.0, .11), (3.1, .10), (4.2, .11), (5.3, .10))):
    x, y = .10 + q * math.cos(a), -.30 + q * math.sin(a)
    paleta((x, y, z0 + .18), .118, ((FRESA, CREMA), (MENTA, CREMA), (ORO, CREMA), (ROSA, FRESA))[i % 4], .44 + (.18 if i == 0 else .08 * (i % 2)), (q * 1.5 * math.cos(a), q * .8 * math.sin(a)))
torno('platon', [(q * 1.2, h * 1.2) for q, h in suaviza([(0, 0), (.09, 0), (.12, .02), (.19, .06), (.175, .065), (0, .035)], 4)], CREMA, 40, donde=(.60, -.40, z0))
dulces.monton((.60, -.40, z0 + .05), .18, .052, PASTEL, 3, 3)
# el algodón de azúcar, en su cono, del lado de los manerales
for x, y, c, s in ((-1.30, .16, '#ffb6d6', 1), (-1.33, -.20, '#b5dcff', 2)):
    torno('cono', [(0, 0), (.065, .30), (0, .30)], BARQUILLO, 24, donde=(x + .02, y, z0 - .02))
    nube = Bolas('algodon', pintado(.95), 1)
    for _ in range(26):
        d = np.random.default_rng(s * 50 + _).standard_normal(3)
        d /= np.linalg.norm(d)
        nube.pon(np.array([x + .02, y, z0 + .42]) + d * [.13, .13, .14], .092, c)
    nube.cierra()
dulces.cierra()
cajas.cierra()
foquitos([(-1.62, -1.03, T - .20), (-.81, -1.05, T - .22), (0, -1.05, T - .22), (.81, -1.05, T - .22), (1.62, -1.03, T - .20)], .10, 4, ORO, [lumbre(), lumbre('#ffe3ee', '#ff9ec4', '#e8557f', 1.3)], .036)

# ---------------------------------------------------------------- a los lados: paletas gigantes, bastones y bombones
for x, y, r, h, c in ((-2.10, .72, .44, 2.05, (FRESA, CREMA)), (2.42, .30, .46, 2.10, (MENTA, CREMA)), (2.46, -.42, .29, 1.12, (ORO, ROSA))):
    paleta((x, y, float(altura(x, y)) - .05), r, c, h)
for x, y, h, g in ((1.92, -.74, .95, 1), (2.14, -.92, .68, 1), (-2.28, -.10, .80, -1)):
    z = float(altura(x, y)) - .05
    tubo('baston', [(x, y, z), (x, y, z + h * .5), (x, y, z + h * .82), (x + g * .03, y, z + h * .97), (x + g * .14, y, z + h * 1.03), (x + g * .24, y, z + h * .95), (x + g * .26, y, z + h * .82)], .055, BASTON, fino=5)
bombon = suaviza([(0, 0), (.13, .0), (.155, .03), (.155, .17), (.13, .20), (0, .20)], 4)
for x, y, c, g in ((-1.92, -.78, CREMA, .0), (-1.66, -.96, ROSA, .0), (1.72, -1.06, MENTA, 0)):
    torno('bombon', bombon, c, 32, donde=(x, y, float(altura(x, y)) - .02))
torno('bombon', bombon, CREMA, 32, donde=(-1.80, -.86, float(altura(-1.80, -.86)) + .17), giro=(.1, -.12, 0))
gomitas = Bolas('gomita', COLOR)
for x, y, c in ((-2.40, .28, '#ff6f8f'), (-2.36, -.34, '#ffd36e'), (2.62, .02, '#b9a3f5'), (1.36, -1.22, '#8fd0ff'), (-1.36, -1.14, '#9fe3c9')):
    gomitas.pon((x, y, float(altura(x, y)) + .05), .12, c, (1, 1, .82))
gomitas.cierra()

retrata(escena, ruta, ancho, muestras, cielo=('#9a8a80', '#f6eee6', '#dcebf6'), sol='#fff1d6')
