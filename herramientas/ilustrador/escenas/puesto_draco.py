"""El puesto del Castillo de Draco: una tienda de campaña real con sus tesoros de dragón, bajo el castillo."""
import math
import sys

import bpy
import numpy as np

from bosque import follaje, malla_np, pasto, roca
from enseres import banderines, tela
from mercado import NADA, Bolas, barril, linterna, lumbre, mostrador, mueve, pintado, retrata, siembra, terreno, vidrio_claro
from modelo import TAU, limpia, liso, malla, material, objeto, oro, rgb, suaviza, torno, tubo
from muebles import Cajas, cojin, cristal, lucero, lugar, madera

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(31)
M = NADA


def _empedrado(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    piedra = k.n('TexVoronoi', Vector=c, Scale=3.1, _p={'feature': 'DISTANCE_TO_EDGE'})
    tono = k.n('SeparateColor', k.n('TexVoronoi', Vector=c, Scale=3.1, _s=1))
    grano = k.ruido(c, 9, 5, .6)
    cuerpo = k.mezcla(k.mat('MULTIPLY', grano, .5), k.rampa(tono, (.1, '#8d7fa6'), (.5, '#a497b8'), (.9, '#7a6f97')), '#5b4f78')
    junta = k.rampa(piedra, (.03, 1.0), (.085, 0.0))
    k.sale(k.principal(Base_Color=k.mezcla(junta, cuerpo, '#4c4a3f'), Roughness=.85, Normal=k.relieve(k.mat('ADD', k.rampa(piedra, (.0, 0.0), (.16, 1.0)), k.mat('MULTIPLY', grano, .3)), .55, .05)))


def _escamas(claro, medio, hondo):
    """Cascarón de dragón: escamas en hileras, claras en la orilla."""

    def hace(k):
        x = k.n('SeparateXYZ', k.coord())
        y, z = x.node.outputs[1], x.node.outputs[2]
        fila = k.mat('MULTIPLY', z, 21.0)
        paso = k.mat('ADD', k.mat('MULTIPLY', k.mat('ARCTAN2', y, x), 12 / TAU), k.mat('MULTIPLY', k.mat('FLOOR', fila), .5))
        u = k.mat('SUBTRACT', k.mat('FRACT', paso), .5)
        v = k.mat('FRACT', fila)
        d = k.mat('SQRT', k.mat('ADD', k.mat('POWER', k.mat('MULTIPLY', u, 1.7), 2.0), k.mat('POWER', k.mat('SUBTRACT', 1.0, v), 2.0)))
        k.sale(k.principal(Base_Color=k.rampa(d, (.15, claro), (.55, medio), (.86, hondo)), Roughness=.28, Coat_Weight=.9, Coat_Roughness=.1, Normal=k.relieve(k.rampa(d, (.2, 1.0), (.9, 0.0)), .5, .02)))

    return material('escamas', hace)


ROCA = material('roca', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 3, 6, .62), (.3, '#4e4569'), (.55, '#7a6d97'), (.75, '#a89cc0')), Roughness=.85, Normal=k.relieve(k.ruido(k.coord(), 9, 6), .6, .05))))
SILLAR = material('sillar', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 6, 5), (.3, '#8f86a8'), (.7, '#c4bcd6')), Roughness=.8, Normal=k.relieve(k.ruido(k.coord(), 14, 4), .3, .02))))
TABLA, CLARA = madera('#8a5836', '#5f3922', '#321b10'), madera('#b07c4e', '#7f5030', '#472916')
ORO, HIERRO, BRONCE = oro('#ffd566', '#c8811f', .28, .35, .9), liso('#4a4458', .45, .6), oro('#e8a45a', '#9a5a24', .32, .4, .9)
ACERO = liso('#ccd3e4', .25, .75)
PANO, FORRO = pintado(.82, .10), tela('#6a2c7e', '#2c1140')
GRANA, MORADO, CREMA = tela('#c22a3e', '#5a0f22'), tela('#7038a0', '#2f1450'), tela('#fbe9c6', '#b08a58')
HUEVOS = [_escamas('#d9b0ff', '#8f4fd0', '#4a2080'), _escamas('#ffb49a', '#d8364a', '#7a1228'), _escamas('#a8f4dc', '#2fa39a', '#0f4f5c'), _escamas('#fff0a8', '#e8a52c', '#8f5010')]
AMATISTA, VIDRIO, COLOR = material('cristal', lambda k: k.sale(
    k.principal(Base_Color=k.rampa(k.n('LayerWeight', .45, _s=1), (.0, '#7a34d0'), (.5, '#b06af0'), (1.0, '#f0d4ff')), Roughness=.12, Coat_Weight=1.0, Emission_Color='#8a3fe0', Emission_Strength=.22))), vidrio_claro('#eee4ff', .28), pintado(.3, 0, .7)
LLAMA = material('llama', lambda k: k.sale(k.n('Emission', k.rampa(k.mat('ADD', k.mat('MULTIPLY', k.n('SeparateXYZ', k.n('TexCoord', _s=0), _s=2), .72), k.mat('MULTIPLY', k.n('LayerWeight', .5, _s=1), .38)), (.12, '#fff3b0'), (.42, '#ffc23a'), (.72, '#ff8a24'), (1.0, '#e8481c')), 1.35)))
CERA, HILO = liso('#fff0d2', .5), liso('#5a4030', .8)
LUZ = lumbre('#fff0b0', '#ffc04a', '#e8801c', 1.4)
cajas, bolas = Cajas('tabla', 7), Bolas('moneda', COLOR)

RX, RY = 2.90, 1.98
dentro, altura = terreno(RX, RY, material('suelo', _empedrado), 17, .03, .18)
piso = lambda x, y: float(altura(x, y))

# ---------------------------------------------------------------- la tienda
XT, YT, ALERO, PICO = 1.66, 1.06, 2.36, 3.52
GAJOS = 14
borde = lambda a, r=1.0: np.array([XT * r * math.cos(a), YT * r * math.sin(a)])
COLORES = ('#b8263c', '#6d2f96')


def cubierta():
    """El techo: gajos de dos colores que caen en curva desde la punta y rematan en una falda de picos."""
    nx, nf = 9, 22
    V, C, K = [], [], []
    for g in range(GAJOS):
        a = (g + np.linspace(0, 1, nx)) * TAU / GAJOS
        hueco = np.sin(np.pi * np.linspace(0, 1, nx))
        t = np.linspace(.035, 1, nf)[:, None]
        r = t * (1.055 - .022 * hueco[None] * t)
        z = ALERO + (PICO - ALERO) * (1 - t)**1.42 - .045 * hueco[None] * t**2
        s = np.linspace(0, 1, 8)[1:, None]
        largo = .17 + .13 * (1 - np.abs(2 * np.linspace(0, 1, nx) - 1))
        r = np.concatenate([r, r[-1:] + .012 * np.ones((7, 1))])
        z = np.concatenate([z, z[-1:] - largo[None] * s])
        filas = len(r)
        v = np.stack([XT * r * np.cos(a)[None], YT * r * np.sin(a)[None], z], -1)
        i = (np.arange(filas - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel() + g * filas * nx
        V.append(v.reshape(-1, 3)), C.append(np.stack([i, i + nx, i + nx + 1, i + 1], 1)), K.append(np.tile(rgb(COLORES[g % 2])[:3], (filas * nx, 1)))
        tubo('galon', [tuple(p) for p in v[-1] + [0, 0, -.004]], .021, ORO, fino=3, vueltas=4)
        tubo('vivo', [tuple(p) for p in v[nf - 1] * [1.012, 1.012, 1]], .016, ORO, fino=2, vueltas=4)
        tubo('costura', [tuple(p + [0, 0, .008]) for p in v[:nf:3, 0]] + [tuple(v[nf - 1, 0] + [0, 0, .006])], .013, ORO, fino=2, vueltas=4)
        m = v[-1, nx // 2]
        bolas.pon(m + [0, 0, -.045], .036, '#ffcf52')
    malla_np('techo', np.concatenate(V), np.concatenate(C), PANO, puntos={'color': np.concatenate(K)})


cubierta()
# la pared de tela, abierta al frente; y su forro oscuro por dentro
a = np.linspace(math.radians(-24), math.radians(204), 240)
for nombre, r, mat in (('pared', 1.0, None), ('forro', .975, FORRO)):
    h = np.linspace(0, 1, 9)[:, None]
    q = r * (1 + .016 * np.sin(a * 34))[None] * (1 + .035 * (1 - h))
    v = np.stack([XT * q * np.cos(a)[None], YT * q * np.sin(a)[None], .02 + (ALERO - .12) * h * np.ones_like(a)[None]], -1)
    n = len(a)
    i = (np.arange(8)[:, None] * n + np.arange(n - 1)[None]).ravel()
    raya = np.floor(a / (TAU / GAJOS)).astype(int) % 2
    malla_np(nombre, v.reshape(-1, 3), np.stack([i, i + 1, i + n + 1, i + n], 1), mat or PANO, puntos={'color': np.tile(np.array([rgb(COLORES[j])[:3] for j in raya]), (9, 1))})
tubo('orla', [(XT * 1.04 * math.cos(x), YT * 1.04 * math.sin(x), .10) for x in a[::6]], .022, ORO, fino=3, vueltas=4)
FRENTE = [(borde(math.radians(g), .985)) for g in (-24, 204)]
for x, y in FRENTE:                                            # postes de la entrada
    torno('mastil', suaviza([(0, 0), (.085, 0), (.09, .05), (.05, .10), (.046, ALERO * .5), (.044, ALERO)], 4), CLARA[2], 24, donde=(x, y, piso(x, y)))


def cortina(x, y, lado, tam=.78):
    """Cortina recogida: ancha arriba, apretada en su alzapaño y suelta abajo."""
    nx, nz = 170, 60
    u, w = np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, nz))
    s = np.clip(w / .56, 0, 1)
    ancha = np.where(w < .56, tam * (1 - s**1.6) + .13 * s**1.6, .13 + .20 * np.clip((w - .56) / .44, 0, 1)**.8)
    X_ = x + lado * (ancha * u - .03)
    Y_ = y - .09 - (.16 * u * (1 - s)) - .030 * np.sin(u * TAU * 4.5 + w * 2) * np.clip(ancha / .42, .30, 1)
    v = np.stack([X_, Y_, ALERO - .02 - w * (ALERO - .10)], -1)
    i = (np.arange(nz - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel()
    malla_np('cortina', v.reshape(-1, 3), np.stack([i, i + 1, i + nx + 1, i + nx], 1), CREMA)
    p = v[int(nz * .56)]
    c = p.mean(0)
    tubo('alzapano', [(c[0] + .100 * math.cos(b), c[1] + .035 + .110 * math.sin(b), c[2] + .01 * math.sin(b)) for b in np.linspace(0, TAU, 16, endpoint=False)], .026, ORO, cerrado=True, fino=3, vueltas=4)
    torno('borla', suaviza([(0, -.17), (.030, -.17), (.024, -.06), (.018, -.03), (.024, -.01), (0, .01)], 3), ORO, 16, donde=(c[0] + lado * .02, c[1] - .085, c[2] - .02))


cortina(*FRENTE[1], 1)
cortina(*FRENTE[0], -1)
# remate y banderola
torno('remate', suaviza([(0, 0), (.10, 0), (.12, .05), (.05, .10), (.045, .15), (.095, .22), (.075, .30), (.018, .36), (.014, .74), (0, .76)], 4), ORO, 32, donde=(0, 0, PICO - .07))


def banderola(x, y, z, largo, alto, mat, lado=1):
    t, w = np.meshgrid(np.linspace(0, 1, 26), np.linspace(-1, 1, 9), indexing='ij')
    h = alto * (1 - .10 * t) * np.where(np.abs(w) < .001, 1, 1)
    muesca = .22 * np.clip((t - .8) / .2, 0, 1) * (1 - np.abs(w))
    v = np.stack([x + lado * (t - muesca) * largo, y + .05 * np.sin(t * 7) * t, z + w * h / 2 + .045 * np.sin(t * 6.4) * t], -1).reshape(-1, 3)
    i = (np.arange(25)[:, None] * 9 + np.arange(8)[None]).ravel()
    malla_np('banderola', v, np.stack([i, i + 9, i + 10, i + 1], 1), mat)


banderola(.012, 0, PICO + .53, .62, .22, GRANA)

# ---------------------------------------------------------------- el mostrador con su paño y su escudo
X, Y0, Y1, ALTO = 1.20, -1.10, -.52, 1.0
mostrador(cajas, M, -X, X, Y0, Y1, ALTO, TABLA, CLARA, .09)
z0 = ALTO + .058
yp = Y0 - .10
n = 90
u, w = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, 16))
orilla = .62 + .12 * np.cos(u * math.pi) + .03 * np.cos(u * math.pi * 8)
v = np.concatenate([np.stack([u[0] * .74, np.full(n, Y1 + .05), np.full(n, z0 + .006)], 1)[None], np.stack([u[0] * .74, np.full(n, yp), np.full(n, z0 + .008)], 1)[None],
                    np.stack([u * .74, yp - .015 - .018 * np.sin(u * 17) * w, z0 - w * orilla], -1)])
i = (np.arange(17)[:, None] * n + np.arange(n - 1)[None]).ravel()
malla_np('pano', v.reshape(-1, 3), np.stack([i, i + n, i + n + 1, i + 1], 1), MORADO)
for q in (v[-1] + [0, -.012, 0], v[2:, 0] + [0, -.008, 0], v[2:, -1] + [0, -.008, 0]):
    tubo('galon', [tuple(p) for p in q[::2]], .020, ORO, fino=3, vueltas=4)
# el escudo: dos alas de dragón, un blasón y su corona
ye = yp - .055
ala = [(.06, .10), (.16, .24), (.36, .30), (.52, .22), (.47, .12), (.50, -.02), (.39, .02), (.36, -.12), (.26, -.05), (.20, -.17), (.12, -.06), (.06, -.10)]
for s in (-1, 1):
    p = [(s * x, ye, .68 + z) for x, z in ala]
    f = [(s * x, ye + .03, .68 + z) for x, z in ala]
    k = len(ala)
    malla('ala', p + f, [tuple(range(k))[::s], tuple(range(k, 2 * k))[::-s]] + [(j, (j + 1) % k, k + (j + 1) % k, k + j)[::-s] for j in range(k)], ORO, False)
    for x, z in ((.36, .30), (.52, .22), (.50, -.02), (.36, -.12), (.20, -.17)):
        tubo('nervio', [(s * .10, ye - .008, .68 + .06), (s * x * .72, ye - .010, .68 + (z + .04) * .72), (s * x * .96, ye - .008, .68 + z * .96)], [.013, .010, .006], BRONCE, fino=2, vueltas=4)
B = [(-.15, .17), (0, .13), (.15, .17), (.15, -.02), (.09, -.15), (0, -.24), (-.09, -.15), (-.15, -.02)]
for esc, d, mat in ((1.0, .0, ORO), (.80, -.02, GRANA)):
    p = [(x * esc, ye - .03 + d, .68 + z * esc) for x, z in B] + [(x * esc, ye + .02, .68 + z * esc) for x, z in B]
    malla('blason%d' % int(esc * 10), p, [tuple(range(8))[::-1], tuple(range(8, 16))] + [(j, (j + 1) % 8, 8 + (j + 1) % 8, 8 + j) for j in range(8)], mat, False)
lucero(M, (0, ye - .058, .665), .085, ORO)


def corona(x, y, z, r, h, mat, puntas=5, joyas=('#e8364f', '#3fb8e8')):
    v, c = [], []
    n = puntas * 8
    for j in range(n):
        a = j * TAU / n
        alto = h * (.42 + .58 * abs(math.cos(a * puntas / 2))**1.5)
        v += [(x + r * math.cos(a), y + r * math.sin(a), z), (x + r * 1.16 * math.cos(a), y + r * 1.16 * math.sin(a), z + alto)]
        c.append((2 * j, 2 * ((j + 1) % n), 2 * ((j + 1) % n) + 1, 2 * j + 1))
    o = malla('corona', v, c, mat)
    g = o.modifiers.new('grueso', 'SOLIDIFY')
    g.thickness = r * .10
    for q in (0, .30):
        tubo('aro', [(x + r * (1.03 + q * .1) * math.cos(a), y + r * (1.03 + q * .1) * math.sin(a), z + h * q) for a in np.linspace(0, TAU, 24, endpoint=False)], r * .085, mat, cerrado=True, fino=3, vueltas=3)
    for j in range(puntas):
        a = j * TAU / puntas
        bolas.pon((x + r * 1.17 * math.cos(a), y + r * 1.17 * math.sin(a), z + h * 1.06), r * .13, '#ffd75e')
        bolas.pon((x + r * 1.10 * math.cos(a), y + r * 1.10 * math.sin(a), z + h * .16), r * .12, joyas[j % 2])


# ---------------------------------------------------------------- la mercancía
def huevo(x, y, z, r, mat):
    torno('pie', suaviza([(0, 0), (r * .72, 0), (r * .76, r * .10), (r * .40, r * .22), (r * .36, r * .34), (r * .78, r * .58), (r * .84, r * .70), (r * .70, r * .66), (0, r * .5)], 4), ORO, 36, donde=(x, y, z))
    f = np.linspace(-math.pi / 2, math.pi / 2, 26)
    torno('huevo', [(r * math.cos(q) * (1 - .17 * math.sin(q)) + (1e-4 if abs(q) > 1.5 else 0), r * 1.36 * math.sin(q)) for q in f], mat, 60, donde=(x, y, z + r * 1.80))
    for q in range(4):
        a = q * TAU / 4 + .5
        tubo('garra', [(x + r * .60 * math.cos(a), y + r * .60 * math.sin(a), z + r * .52), (x + r * .98 * math.cos(a), y + r * .98 * math.sin(a), z + r * .86), (x + r * 1.02 * math.cos(a), y + r * 1.02 * math.sin(a), z + r * 1.40)],
             [r * .10, r * .085, r * .03], ORO, fino=3, vueltas=5)


def pocion(x, y, z, r, color, forma=0):
    p = [[(0, 0), (.80, 0), (1, .25), (1, .75), (.62, 1.25), (.30, 1.5), (.30, 2.0), (.42, 2.1)], [(0, 0), (.95, 0), (.95, .12), (.40, 1.45), (.30, 1.7), (.30, 2.1), (.42, 2.2)]][forma]
    p = suaviza(p, 4)
    q = [(a * .88, b + .08) for a, b in p if b < 1.12]
    torno('agua%d' % (int(x * 50) % 3), [(a * r, b * r) for a, b in q] + [(0, q[-1][1] * r)], liso(color, .2, Coat_Weight=1.0, Emission_Color=color, Emission_Strength=.18), 30, donde=(x, y, z))
    torno('frasco', [(a * r, b * r) for a, b in p], VIDRIO, 30, donde=(x, y, z)).visible_shadow = False
    torno('corcho', [(0, 1.9 * r), (.27 * r, 1.9 * r), (.33 * r, 2.45 * r), (0, 2.47 * r)], CLARA[2], 18, donde=(x, y, z))


def vela(x, y, z, h, r=.045):
    torno('vela', suaviza([(0, 0), (r * 1.25, 0), (r * 1.05, .02), (r, h * .9), (r * .8, h), (0, h * .97)], 3), CERA, 20, donde=(x, y, z))
    torno('llama', suaviza([(0, 0), (r * .55, r * .7), (r * .62, r * 1.3), (r * .28, r * 2.4), (0, r * 3.2)], 4), LLAMA, 16, donde=(x, y, z + h + .015)).visible_shadow = False


huevo(-.92, -.80, z0, .150, HUEVOS[0])
huevo(-.52, -.84, z0, .172, HUEVOS[1])
huevo(-.12, -.80, z0, .150, HUEVOS[2])
pocion(.18, -.94, z0, .105, '#3fd0a0')
pocion(.34, -.70, z0, .105, '#ff5f8a', 1)
pocion(.50, -.94, z0, .105, '#5f9dff')
cojin(M, (.86, -.80, z0 + .06), (.40, .36, .13), GRANA, .55)
for sx in (-1, 1):
    for sy in (-1, 1):
        bolas.pon((.86 + sx * .185, -.80 + sy * .165, z0 + .055), .030, '#ffcf52')
corona(.86, -.80, z0 + .115, .125, .17, ORO)
# estante del fondo: yelmos, cristales, pociones y velas
ze = 1.20
cajas.pon(M, (-1.10, .16, ze), (2.20, .34, .05), CLARA)
for x in (-1.06, -.02, 1.02):
    cajas.pon(M, (x, .20, 0), (.05, .26, ze), TABLA)


def yelmo(x, y, z, r, metal, pluma):
    torno('yelmo', suaviza([(r * .86, 0), (r * .92, r * .10), (r * .90, r * .9), (r * .74, r * 1.5), (r * .40, r * 1.86), (0, r * 1.96)], 5), metal, 40, donde=(x, y, z))
    tubo('aro', [(x + r * .96 * math.cos(a), y + r * .96 * math.sin(a), z + r * .10) for a in np.linspace(0, TAU, 24, endpoint=False)], r * .09, ORO, cerrado=True, fino=3, vueltas=3)
    visera = [(a, h) for h in (.55, 1.02) for a in np.linspace(-2.5, -.64, 15)]
    malla('visera', [(x + r * 1.00 * math.cos(a), y + r * 1.02 * math.sin(a), z + r * h) for a, h in visera], [(i, i + 1, i + 16, i + 15) for i in range(14)], NEGRO)
    for h in (.52, .78, 1.05):
        tubo('reja', [(x + r * 1.04 * math.cos(a), y + r * 1.06 * math.sin(a), z + r * h) for a in np.linspace(-2.6, -.54, 12)], r * .055, metal if h == .78 else ORO, fino=2, vueltas=3)
    for q in range(5):
        a = (q - 2) * .20
        tubo('pluma', [(x + a * r * .4, y, z + r * 1.9), (x + r * a * 1.6, y + .02, z + r * (2.7 - .2 * abs(q - 2))), (x + r * (a * 3.2 + .35), y + .05, z + r * (2.75 - .35 * abs(q - 2)))], [r * .06, r * .24, r * .05], pluma, fino=3, vueltas=6)


NEGRO = liso('#241a30', .7)
yelmo(-.72, .33, ze + .05, .155, ACERO, liso('#d8364a', .7))
yelmo(.10, .33, ze + .05, .155, BRONCE, liso('#8f4fd0', .7))
for i, (x, h, w, l) in enumerate(((.66, .40, .15, 0), (.55, .28, .11, -.30), (.78, .30, .11, .28), (.68, .22, .10, .1))):
    cristal((x, .33 - .03 * i, ze + .03), h, w, AMATISTA, giro=i, ladeo=(-.05, l))
pocion(-.30, .33, ze + .05, .11, '#ffb83c', 1)
vela(-1.0, .33, ze + .05, .24), vela(.96, .30, ze + .05, .20), vela(.42, .36, ze + .05, .16)
linterna((0, -.45, 2.08), .17, 2.62, LUZ, ORO, HILO, vatios=60)

# ---------------------------------------------------------------- a los lados
# antorchas y banderines
for x, y, h in ((-2.30, -.42, 1.95), (2.02, -.92, 1.75)):
    z = piso(x, y)
    torno('antorcha', suaviza([(0, 0), (.15, 0), (.13, .05), (.045, .10), (.036, h * .6), (.040, h - .16), (.12, h), (.135, h + .10), (.11, h + .10), (0, h + .05)], 4), HIERRO, 28, donde=(x, y, z))
    for q, (r, l, dx) in enumerate(((.125, .42, 0), (.075, .28, -.055), (.07, .24, .06))):
        torno('llama', suaviza([(0, 0), (r * .8, l * .16), (r, l * .34), (r * .55, l * .66), (r * .12, l * .92), (0, l)], 5), LLAMA, 20, donde=(x + dx, y - .02 * q, z + h + .07), giro=(0, dx * 1.6, 0)).visible_shadow = False
    d = bpy.data.lights.new('luz', 'POINT')
    d.energy, d.color, d.shadow_soft_size = 40, rgb('#ffa040')[:3], .15
    objeto('luz', d, donde=(x, y - .1, z + h + .35))
MASTIL = (-2.42, .52)
torno('mastil', suaviza([(0, 0), (.10, 0), (.09, .06), (.05, .12), (.042, 2.80), (0, 2.80)], 4), CLARA[2], 24, donde=(*MASTIL, piso(*MASTIL)))
torno('remate', suaviza([(0, 0), (.06, .01), (.075, .07), (.02, .15), (0, .20)], 4), ORO, 24, donde=(*MASTIL, 2.80 + piso(*MASTIL)))
TELAS, BORDADOS = [GRANA, liso('#f3c14a', .8), MORADO, CREMA], [follaje('#ffe9a0', '#f0b840', '#b87a1c', .1), follaje('#c88af0', '#8a45c0', '#4f2080', .1)]
banderines((MASTIL[0], MASTIL[1] - .04, 2.72), (-1.735, .03, 2.37), .07, 2, .20, TELAS, BORDADOS, HILO)
banderines((MASTIL[0], MASTIL[1] - .06, 2.72), (0, -.05, PICO + .21), .16, 7, .20, TELAS[::-1], BORDADOS, HILO)

# el castillo sobre su peña
CX, CY = 2.28, .72
roca((CX, CY, .52), (.72, .60, .95), ROCA, 3), roca((CX - .42, CY - .26, .26), (.42, .34, .50), ROCA, 5), roca((CX + .40, CY - .30, .20), (.36, .32, .40), ROCA, 8), roca((CX - .1, CY + .1, 1.02), (.52, .46, .46), ROCA, 12)
zc = 1.36


def torre(x, y, z, r, h, techo, mat):
    torno('torre', [(r * 1.08, -.30), (r, .0), (r * .96, h), (r * 1.18, h + .05), (r * 1.18, h + .14), (0, h + .14)], SILLAR, 28, donde=(x, y, z))
    for q in range(9):
        a = q * TAU / 9
        cajas.pon(lugar(x + r * 1.10 * math.cos(a), y + r * 1.10 * math.sin(a), z + h + .13, a), (-.028, -.036, 0), (.056, .072, .07), SILLAR)
    torno('chapitel', suaviza([(r * 1.02, h + .14), (r * .60, h + .14 + techo * .38), (r * .22, h + .14 + techo * .78), (0, h + .14 + techo)], 4), mat, 28, donde=(x, y, z))
    torno('remate', suaviza([(0, 0), (.022, .01), (.026, .04), (.008, .07), (.006, .22), (0, .22)], 3), ORO, 12, donde=(x, y, z + h + .13 + techo))
    banderola(x + .006, y, z + h + .13 + techo + .17, .20, .085, GRANA)
    for q, (a, k) in enumerate(((-2.3, .62), (-1.2, .40))):
        n = np.array([math.cos(a), math.sin(a), 0])
        s = np.array([-n[1], n[0], 0])
        c = np.array([x, y, z + h * k]) + n * r * 1.005
        w = r * .26
        malla('ventana', [tuple(c + s * u * w + np.array([0, 0, t * w])) for u, t in ((-1, -1.3), (1, -1.3), (1, .8), (.55, 1.5), (0, 1.8), (-.55, 1.5), (-1, .8))], [tuple(range(7))], LUZ, False)


PIZARRA = [liso('#5a3a9c', .55), liso('#8f2a4a', .55)]
torre(CX + .02, CY + .12, zc, .24, .98, .62, PIZARRA[0])
torre(CX - .34, CY - .06, zc - .04, .165, .56, .44, PIZARRA[1])
torre(CX + .38, CY - .10, zc - .08, .175, .66, .46, PIZARRA[1])
cajas.pon(M, (CX - .30, CY - .22, zc - .22), (.62, .20, .52), SILLAR)
for q in range(5):
    cajas.pon(M, (CX - .28 + q * .13, CY - .235, zc + .30), (.075, .05, .075), SILLAR)
malla('puerta', [(CX + x, CY - .226, zc - .10 + z) for x, z in ((-.10, -.12), (.12, -.12), (.12, .14), (.08, .24), (.01, .28), (-.06, .24), (-.10, .14))], [tuple(range(7))], LUZ, False)

# barril de espadas, escudo, cofre y amatistas
barril(M, (-1.80, -.94, piso(-1.8, -.94)), .25, .52, TABLA[2], HIERRO)
for i, (dx, dy, l, g) in enumerate(((-.09, .02, -.16, .3), (.09, .05, .14, -.4), (0, -.09, -.02, .9))):
    b = np.array([-1.80 + dx, -.94 + dy, piso(-1.8, -.94) + .30])
    e = np.array([l, .02 * i, 1.0])
    e /= np.linalg.norm(e)
    P = lambda t, s=0: tuple(b + e * t + np.array([math.cos(g), math.sin(g), 0]) * s)
    s = np.array([math.cos(g), math.sin(g), 0])
    malla('hoja de espada', [P(0, -.035), P(0, .035), P(.50, .035), P(.50, -.035), tuple(np.array(P(.25)) + np.cross(e, s) * .016), tuple(np.array(P(.25)) - np.cross(e, s) * .016)],
          [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], ACERO, False)
    tubo('guarda', [P(.50, -.13), P(.485, 0), P(.50, .13)], [.026, .030, .026], ORO, fino=3, vueltas=5)
    tubo('puño', [P(.50), P(.60), P(.68)], .026, (GRANA, MORADO, liso('#2f7a7a', .7))[i], fino=3, vueltas=3)
    bolas.pon(P(.715), .042, ('#e8364f', '#ffcf52', '#3fb8e8')[i])
E_ = lugar(-1.02, -1.42, piso(-1.02, -1.42), .10)
c, s = math.cos(-.30), math.sin(-.30)
E_ = E_ @ np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])
for r, d, mat in ((.34, .0, ORO), (.295, .022, GRANA), (.115, .05, ORO)):  # rodela recargada en el mostrador
    p = suaviza([(0, d + .055), (r * .6, d + .045), (r, d), (r, d - .03), (0, d - .03)], 4)
    v = np.array([(q * math.cos(a), -h, .345 + q * math.sin(a)) for q, h in p for a in np.linspace(0, TAU, 48, endpoint=False)])
    i = (np.arange(len(p) - 1)[:, None] * 48 + np.arange(48)[None])
    j = (np.arange(len(p) - 1)[:, None] * 48 + (np.arange(48)[None] + 1) % 48)
    malla_np('rodela%d' % int(r * 100), mueve(E_, v), np.stack([i, i + 48, j + 48, j], -1).reshape(-1, 4), mat)
for q in range(8):
    a = q * TAU / 8 + .2
    bolas.pon(mueve(E_, [(.318 * math.cos(a), -.022, .345 + .318 * math.sin(a))])[0], .021, '#fff0b8')
    tubo('nervio', [tuple(p) for p in mueve(E_, [(.12 * math.cos(a), -.080, .345 + .12 * math.sin(a)), (.27 * math.cos(a), -.050, .345 + .27 * math.sin(a))])], .011, ORO, fino=2)

C = lugar(.98, -1.42, piso(.98, -1.42) + .005, -.10)
cajas.pon(C, (-.30, -.18, 0), (.60, .36, .26), TABLA)
for x in (-.305, -.03, .245):
    cajas.pon(C, (x, -.19, 0), (.06, .38, .27), ORO)
cajas.pon(C, (-.045, -.215, .13), (.09, .03, .11), ORO)
g = np.linspace(0, math.pi, 13)
arco = np.stack([.19 + .16 * np.sin(g), .27 + .16 * (1 - np.cos(g))], 1)
for nombre, xs, mat, sale in (('tapa', (-.30, .30), CLARA[0], 0), ('banda1', (-.31, -.25), ORO, .012), ('banda2', (-.03, .03), ORO, .012), ('banda3', (.25, .31), ORO, .012)):
    f = np.concatenate([np.stack([np.full(13, x), arco[:, 0] + sale * np.sin(g), arco[:, 1] - sale * np.cos(g)], 1) for x in xs])
    malla(nombre, [tuple(p) for p in mueve(C, f)], [(i, i + 1, 14 + i, 13 + i) for i in range(12)] + [tuple(range(13))[::-1], tuple(range(13, 26)), (0, 13, 25, 12)], mat, False)
for i in range(95):
    a, q = az.uniform(0, TAU), az.uniform(0, 1)**.5
    x, y = .26 * q * math.cos(a), .145 * q * math.sin(a)
    bolas.pon(mueve(C, [(x, y, .25 + .12 * (1 - q**1.4) + az.uniform(0, .015))])[0], .042, ('#ffd24a', '#ffe48a', '#f2b02c')[i % 3], (1, 1, .42))
for x, y, col, r in ((-.10, -.05, '#e8364f', .05), (.12, .02, '#3fc49a', .046), (.0, .06, '#5f8dff', .05)):
    bolas.pon(mueve(C, [(x, y, .385)])[0], r, col)
for i in range(9):
    x, y = .98 + az.uniform(-.42, .42), -1.68 + az.uniform(-.05, .04)
    bolas.pon((x, y, piso(x, y) + .012), .042, '#ffd24a', (1, 1, .32))
for i, (x, y, h, w, l, f) in enumerate(((-2.44, -.02, .62, .20, -.12, 0), (-2.22, .08, .44, .16, .20, .1), (-2.62, .06, .40, .15, -.38, 0), (-2.36, -.18, .28, .12, .10, -.3), (2.46, -.30, .46, .16, .12, -.1), (2.62, -.16, .34, .13, .34, 0), (2.30, -.38, .28, .11, -.24, -.2))):
    cristal((x, y, piso(x, y) - .03), h, w, AMATISTA, giro=i * .7, ladeo=(f, l))
P = siembra(dentro, altura, 2600, RX, RY, az, lambda x, y: ((np.hypot(x / 1.9, y / 1.5) < 1) | (np.sin(x * 5.1 + 1) * np.sin(y * 6.3) < .45)))
pasto('pasto', P, .11, follaje('#c9d27a', '#8aa04c', '#556b34', .35, .6), 2, .016)

bolas.cierra()
cajas.cierra()
retrata(escena, ruta, ancho, muestras, cielo=('#7d6c92', '#f2e2ee', '#d8d4f4'), sol='#ffe8c4', fuerza=4.4)
