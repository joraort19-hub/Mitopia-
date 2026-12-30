"""El puesto de Aldea Aurora: una cabaña de feria con el techo nevado, faroles, chocolate caliente y ropa tejida."""
import math
import sys

import numpy as np

from bosque import malla_np, ondas
from mercado import NADA, Bolas, cajon, foquitos, helice, linterna, lumbre, mostrador, mueve, pintado, poste, retrata, terreno, vidrio_claro
from modelo import TAU, limpia, liso, malla, material, oro, suaviza, torno, tubo
from muebles import Cajas, cojin, lugar, madera

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(8)


def _nieve(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    a, b = k.ruido(c, 1.3, 5, .6), k.ruido(c, 18, 4, .7)
    hueco = k.n('AmbientOcclusion', Distance=.40, _s=1, _p={'samples': 4})
    color = k.mezcla(k.rampa(hueco, (.35, 1.0), (.95, 0.0)), k.rampa(a, (.30, '#d3e4f7'), (.62, '#f7fbff')), '#7fa8e0')
    k.sale(k.principal(Base_Color=color, Roughness=.75, Specular_IOR_Level=.3, Normal=k.relieve(b, .18, .02)))


def tejida(*colores, hileras=1.0):
    """Lana tejida: franjas de color con sus puntos en V."""

    def hace(k):
        x = k.n('SeparateXYZ', k.coord())
        z = x.node.outputs[2]
        franja = k.rampa(k.mat('FRACT', k.mat('MULTIPLY', z, 3.4 * hileras)), *[(i / len(colores), c) for i, c in enumerate(colores)], modo='CONSTANT')
        punto = k.mat('MULTIPLY', k.mat('ABSOLUTE', k.mat('SINE', k.mat('MULTIPLY', z, 120.0))), k.mat('ABSOLUTE', k.mat('SINE', k.mat('MULTIPLY', k.mat('ADD', x, x.node.outputs[1]), 90.0))))
        k.sale(k.principal(Base_Color=franja, Roughness=.95, Sheen_Weight=.6, Normal=k.relieve(punto, .5, .02)))

    return material('lana', hace)


NIEVE = material('nieve', _nieve)
TABLA, VIGA, CLARA = madera('#b57a48', '#8a5732', '#4a2a18'), madera('#8f5c38', '#6b4027', '#37200f'), madera('#dcae74', '#bd8850', '#7a4e2a')
ORO, HIERRO, COBRE = oro('#ffd56e', '#d08a24', .35, .4, .85), liso('#3a3640', .45, .7), oro('#f0a070', '#9c4a24', .3, .4, .9)
ROJO, VERDE_L, CREMA, AZUL = liso('#d8333f', .5), liso('#3d8f63', .55), liso('#fff4e2', .5), liso('#3f6fc4', .5)
TONOS = (('#d8333f', '#fff4e2'), ('#2f6bb8', '#8fe0d8', '#fff4e2'), ('#7a55c0', '#f2b8e0', '#fff4e2'), ('#2f8a6a', '#fff4e2', '#e8b03c'))
LANAS, BUFANDAS = ([tejida(*t, hileras=h) for t in TONOS] for h in (1.0, .72))
CHOCOLATE, GALLETA = liso('#5d2f1c', .35, Coat_Weight=.5), liso('#c07f42', .75)


def _agujas(claro, hondo):
    """Verde de pino, con las agujas que bajan por la rama."""

    def hace(k):
        x = k.n('SeparateXYZ', k.coord())
        y = x.node.outputs[1]
        a = k.mat('ADD', k.mat('MULTIPLY', k.mat('ARCTAN2', y, x), 44.0), k.mat('MULTIPLY', k.ruido(k.coord(), 5, 3), 9.0))
        aguja = k.mat('ADD', k.mat('MULTIPLY', k.mat('SINE', a), .32), k.ruido(k.coord(), 7, 5))
        k.sale(k.principal(Base_Color=k.rampa(aguja, (.22, hondo), (.55, claro), (.86, '#6fc08c')), Roughness=.85, Normal=k.relieve(aguja, .5, .03)))

    return material('pino', hace)


PINO = [_agujas('#2a7a5c', '#134538'), _agujas('#348a66', '#17503f')]
VIDRIO, COLOR, LUMBRE, HILO = vidrio_claro(), pintado(.4, 0, .5), lumbre(), liso('#3b2a22', .8)
BASTON = helice('#fff8ef', '#d8333f', 16.0, .05)
cajas = Cajas('tabla', 7)
bolas = Bolas('bola', COLOR)
M = NADA

# ---------------------------------------------------------------- suelo de nieve
RX, RY = 2.86, 2.0
dentro, altura = terreno(RX, RY, NIEVE, 17, .06, .20, 'nieve')
for x, y, w, d, h, s in ((-1.75, -.85, .62, .40, .20, 1), (1.72, -.72, .60, .42, .24, 2), (-1.95, .75, .70, .5, .26, 3), (2.05, .55, .60, .52, .26, 4), (.2, -1.62, .55, .24, .10, 5), (0, .95, 1.9, .5, .22, 6)):
    f, a = np.meshgrid(np.linspace(0, math.pi / 2, 12), np.linspace(0, TAU, 40, endpoint=False), indexing='ij')
    p = np.stack([np.cos(f) * np.cos(a), np.cos(f) * np.sin(a), np.sin(f)], -1).reshape(-1, 3)
    p *= (1 + .10 * ondas(p, 1.6, s))[:, None]
    v = p * [w, d, h] + [x, y, float(altura(x, y)) - .04]
    i = (np.arange(11)[:, None] * 40 + np.arange(40)[None]).ravel()
    j = (np.arange(11)[:, None] * 40 + (np.arange(40)[None] + 1) % 40).ravel()
    malla_np('nieve', v, np.stack([i, j, j + 40, i + 40], 1), NIEVE)
for q, x in enumerate((-.62, -.30, .02, .34, .66)):            # huellas hacia el mostrador
    y = -1.10 - .10 * (q % 2)
    torno('nieve', [(0, 0), (.05, .0), (.07, .012), (.085, .010), (.10, .0)], NIEVE, 20, donde=(x, y, float(altura(x, y)) + .004), escala=(1, .62, 1))

# ---------------------------------------------------------------- la cabaña
X, Y, ALTO, MURO = 1.40, .78, 1.10, 2.86
mostrador(cajas, M, -X, X, -Y, Y, ALTO, TABLA, CLARA, .09)
for x in (-X + .02, X - .02):
    for y in (-Y + .02, Y - .02):
        poste(cajas, M, x, y, ALTO + .05, MURO, .11, VIGA)
for i in range(16):                                            # pared del fondo
    cajas.pon(M, (-X + .06 + i * (2 * X - .12) / 16, Y - .05, ALTO + .05), ((2 * X - .12) / 16 - .006, .04, MURO - ALTO - .05), TABLA)
for h in (1.68, 2.24):
    cajas.pon(M, (-X + .08, Y - .40, h), (2 * X - .16, .36, .045), CLARA)
    for x in (-1.0, 0, 1.0):
        cajas.pon(M, (x - .02, Y - .30, h - .12), (.04, .26, .12), VIGA)
for y in (-Y + .02, Y - .02):                                  # soleras
    cajas.pon(M, (-X - .20, y - .06, MURO), (2 * X + .40, .12, .11), VIGA)
for s in (-1, 1):                                              # escuadras
    for y in (-Y + .02, ):
        tubo('escuadra', [(s * (X - .06), y, MURO - .42), (s * (X - .16), y, MURO - .16), (s * (X - .42), y, MURO - .02)], .038, VIGA[2], fino=3)
AL, CUMBRE, ALERO = 1.18, .82, MURO + .06                      # el techo: medio fondo, lo que sube y dónde empieza
techo = lambda y: ALERO + CUMBRE * (1 - abs(y) / AL)
for s in (-1, 1):
    n = 6
    for i in range(n):                                         # tejamanil
        y0, y1 = s * AL * i / n, s * AL * (i + 1) / n
        for j in range(15):
            x = -X - .28 + j * (2 * X + .56) / 15
            z0_, z1_ = techo(y0), techo(y1)
            v = [(x, y1, z1_), (x + (2 * X + .56) / 15 - .008, y1, z1_), (x + (2 * X + .56) / 15 - .008, y0, z0_), (x, y0, z0_)]
            v += [(a, b, c + .05) for a, b, c in v]
            malla('tejamanil%d' % ((i + j) % 2), v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], TABLA[1], False)
for x in (-X - .30, X + .24):                                  # tapajuntas del frontón
    for s in (-1, 1):
        a, b = np.array([x, 0, techo(0) - .02]), np.array([x, s * (AL + .04), techo(AL) - .06])
        v = [a, b, b + [0, 0, .13], a + [0, 0, .13]]
        v += [p + [.06, 0, 0] for p in v]
        malla('tapajunta', v, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], CLARA[1], False)
for x in (-X + .02, X - .06):                                  # el triángulo de tablas de cada costado
    for j in range(11):
        y = -Y + .04 + j * (2 * Y - .08) / 11
        w = (2 * Y - .08) / 11
        cajas.pon(M, (x, y, MURO + .08), (.04, w - .006, techo(y + w / 2) - MURO - .10), TABLA)
torno('ventanita', suaviza([(0, 0), (.115, 0), (.13, .02), (.115, .04), (0, .04)], 3), LUMBRE, 30, donde=(-X + .015, 0, MURO + .40), giro=(0, -math.pi / 2, 0))
tubo('marco', [(-X - .01, .13 * math.cos(a), MURO + .40 + .13 * math.sin(a)) for a in np.linspace(0, TAU, 20, endpoint=False)], .024, CLARA[1], cerrado=True, fino=3, vueltas=4)
for a in (0, math.pi / 2):
    tubo('marco', [(-X - .012, -.12 * math.cos(a), MURO + .40 - .12 * math.sin(a)), (-X - .012, .12 * math.cos(a), MURO + .40 + .12 * math.sin(a))], .012, CLARA[1], fino=2)


# la nieve del techo: gruesa, de orilla redonda y con carámbanos
def nevada():
    nx, ny = 90, 70
    u, w = np.linspace(-1, 1, nx), np.linspace(-1, 1, ny)
    U, W = np.meshgrid(u, w)
    p = np.stack([U * 3, W * 2.4, 0 * U], -1).reshape(-1, 3)
    borde = np.clip((1 - np.maximum(np.abs(U), np.abs(W))) / .10, 0, 1)
    grueso = (.20 + .055 * ondas(p, 1.0, 4).reshape(U.shape)) * np.sqrt(1 - (1 - borde)**2) + .012
    caida = (.055 + .045 * ondas(np.stack([U * 5, np.sign(W), 0 * U], -1).reshape(-1, 3), 1.5, 9).reshape(U.shape)) * np.clip((np.abs(W) - .88) / .12, 0, 1)
    x = U * (X + .36 + .02 * np.sin(W * 9))
    y = W * (AL + .10)
    z = ALERO + CUMBRE * (1 - np.sqrt((y / AL)**2 + .012) * .985) + .05
    arriba, abajo = np.stack([x, y, z + grueso - caida], -1), np.stack([x, y, z - caida - .01], -1)
    n = nx * ny
    i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel()
    q = np.stack([i, i + 1, i + nx + 1, i + nx], 1)
    malla_np('nieve', np.concatenate([arriba.reshape(-1, 3), abajo.reshape(-1, 3)]), np.concatenate([q, q[:, ::-1] + n]), NIEVE)


nevada()
HIELO = material('hielo', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.n('LayerWeight', .4, _s=1), (.1, '#eafaff'), (.8, '#8cc8ee')), Roughness=.08, Coat_Weight=1.0)))
for i in range(23):
    x = -X - .26 + i * (2 * X + .52) / 22 + az.uniform(-.03, .03)
    h = az.uniform(.12, .34)
    torno('caramano', [(.040, .05), (.036, 0), (.018, -h * .6), (0, -h)], HIELO, 12, donde=(x, -AL - .03, techo(AL) - .05))
# chimenea con su humo de nieve
for i in range(4):
    cajas.pon(M, (.62, .28, techo(.4) - .1 + i * .15), (.34, .34, .143), liso('#b8604a' if i % 2 else '#a34f3e', .85))
cajas.pon(M, (.59, .25, techo(.4) + .50), (.40, .40, .06), liso('#8d8a92', .8))
cojin(M, (.79, .45, techo(.4) + .61), (.44, .44, .16), NIEVE, .6, 'nieve')

# ---------------------------------------------------------------- guirnalda de pino, moños y foquitos


def guirnalda(a, b, cae, semilla):
    r = np.random.default_rng(semilla)
    a, b = np.array(a, float), np.array(b, float)
    f = lambda t: a + (b - a) * t + np.array([0, 0, -cae * 4 * t * (1 - t)])
    n = int(np.linalg.norm(b - a) * 60)
    t = r.uniform(0, 1, n)
    p = np.array([f(q) for q in t])
    d = r.standard_normal((n, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    for g in range(2):
        q, e = p[g::2], d[g::2]
        lado = np.cross(e, [0, 0, 1.0])
        lado /= np.linalg.norm(lado, axis=1, keepdims=True) + 1e-9
        v = np.stack([q, q + e * .055 + lado * .012, q + e * .115, q + e * .055 - lado * .012], 1).reshape(-1, 3)
        malla_np('hojas', v, np.arange(len(v)).reshape(-1, 4), PINO[g], False, puntos={'tono': np.repeat(r.uniform(0, 1, len(q)), 4)})
    for q in np.linspace(.10, .90, 6):
        c = f(q)
        for dx, dz in ((-.022, 0), (.022, .006), (0, -.032)):
            bolas.pon((c[0] + dx, c[1] - .06, c[2] + dz), .024, '#e0303c')
    return f


frente = -AL - .10


def monyo(x, y, z):
    for s in (-1, 1):
        cojin(lugar(x + s * .062, y, z, 0, s * .35), (0, 0, 0), (.13, .05, .085), ROJO, .7, 'monyo', 12)
        tubo('liston', [(x, y - .01, z - .01), (x + s * .03, y - .015, z - .10), (x + s * .055, y - .01, z - .18)], [.018, .022, .026], ROJO, fino=2)
    cojin(NADA, (x, y - .015, z), (.05, .05, .06), ROJO, .8, 'nudo', 10)


for x in (-X - .22, -.47, .47, X + .22):
    monyo(x, frente - .06, techo(AL) - .05)
foquitos([(-X + .1, -Y - .06, MURO - .06), (-.45, -Y - .06, MURO - .06), (.45, -Y - .06, MURO - .06), (X - .1, -Y - .06, MURO - .06)], .10, 4, HILO,
         [LUMBRE, lumbre('#e6fbff', '#8fe0ff', '#3f9ee0', 1.2), lumbre('#ffe3ee', '#ff9ec4', '#d8558f', 1.2)], .034)
for s in (-1, 1):                                              # faroles en sus ménsulas
    x = s * (X + .02)
    tubo('mensula', [(x, -Y, MURO - .28), (x + s * .12, -Y - .05, MURO - .20), (x + s * .27, -Y - .08, MURO - .24), (x + s * .30, -Y - .08, MURO - .30)], .020, HIERRO, fino=3)
    linterna((x + s * .30, -Y - .08, MURO - .68), .17, MURO - .30, LUMBRE, HIERRO, HIERRO)

# ---------------------------------------------------------------- la mercancía
z0 = ALTO + .06


def taza(x, y, z, r, mat, crema=True):
    torno('taza', [(q * r, h * r) for q, h in suaviza([(0, 0), (.72, .0), (.92, .12), (1.0, .9), (1.0, 1.75), (.90, 1.75), (.88, 1.5), (0, 1.5)], 4)], mat, 32, donde=(x, y, z))
    tubo('asa', [(x + r * .92, y, z + r * 1.4), (x + r * 1.55, y, z + r * 1.35), (x + r * 1.5, y, z + r * .55), (x + r * .90, y, z + r * .45)], r * .15, mat, fino=3)
    torno('chocolate', [(0, 1.56 * r), (r * .9, 1.55 * r)], CHOCOLATE, 24, donde=(x, y, z))
    if crema:
        for dx, dy, h, q in ((-.34, .1, 1.72, .36), (.30, -.12, 1.74, .34), (0, .3, 1.74, .34), (0, 0, 2.02, .36)):
            bolas.pon((x + dx * r, y + dy * r, z + h * r), q * r, '#fffaf0')


def globito(x, y, z, r, base, copa):
    torno('peana', [(q * r, h * r) for q, h in suaviza([(0, 0), (.95, 0), (.98, .16), (.80, .30), (.78, .42), (0, .42)], 4)], base, 32, donde=(x, y, z))
    torno('nieve', [(0, r * .78), (r * .60, r * .70), (r * .74, r * .55)], NIEVE, 24, donde=(x, y, z))
    for q in range(3):
        torno('arbolito', [(r * (.40 - .10 * q), r * (.80 + .26 * q)), (0, r * (1.18 + .26 * q))], copa, 12, donde=(x, y, z))
    torno('esfera', [(r * .92 * math.cos(a), r * (1.18 + .92 * math.sin(a))) for a in np.linspace(-1.0, math.pi / 2, 18)], VIDRIO, 32, donde=(x, y, z)).visible_shadow = False


def gorro(x, y, z, r, lana, pompon):
    torno('gorro', [(q * r, h * r) for q, h in suaviza([(.98, 0), (1.06, .06), (1.06, .34), (.98, .40), (.96, .42), (.90, .80), (.62, 1.18), (.20, 1.34), (0, 1.36)], 4)], lana, 40, donde=(x, y, z))
    bolas.pon((x, y, z + r * 1.52), r * .30, pompon)


def bufanda(x, y, z, w, largo, lana, ladeo=0.0):
    """Bufanda doblada sobre un palo, con sus flecos."""
    nx, nz = 6, 16
    v = []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, h = i / nx - .5, j / nz
            v.append((x + ladeo * h, y + u * w, z - largo * h))
            v[-1] = (x + .018 * math.sin(u * 9 + h * 4) - .05 * (1 if ladeo >= 0 else -1), y + u * w * (1 - .10 * math.sin(h * 3)), z - largo * h)
    i = (np.arange(nz)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
    malla_np('bufanda', np.array(v), np.stack([i, i + nx + 1, i + nx + 2, i + 1], 1), lana)
    for u in np.linspace(-.46, .46, 8):
        tubo('fleco', [(x - .05, y + u * w * .9, z - largo), (x - .055, y + u * w * .92, z - largo - .07)], .010, CREMA, fino=2)


# el frente: tres copos tallados y una guirnalda con sus moños
for x in (-.92, 0, .92):
    t = lugar(x, -Y - .034, .56)
    torno('medallon', suaviza([(0, 0), (.225, 0), (.25, .012), (.225, .03), (0, .03)], 3), CREMA, 48, donde=(x, -Y - .005, .54), giro=(math.pi / 2, 0, 0))
    for g in range(6):
        c, q = math.cos(g * math.pi / 3 + math.pi / 6), math.sin(g * math.pi / 3 + math.pi / 6)
        F = lambda r, l: (x + r * c - l * q, -Y - .042, .54 + r * q + l * c)
        tubo('copo', [F(0, 0), F(.19, 0)], .013, AZUL, fino=2)
        for r in (.08, .13):
            for s_ in (-1, 1):
                tubo('copo', [F(r, 0), F(r + .045, s_ * .045)], .010, AZUL, fino=2)
for a, b, k in ((-X, -.46, 11), (-.46, .46, 12), (.46, X, 13)):
    guirnalda((a, -Y - .10, ALTO - .04), (b, -Y - .10, ALTO - .04), .11, k)
for x in (-X + .02, -.46, .46, X - .02):
    monyo(x, -Y - .13, ALTO - .06)

# costado izquierdo: bufandas en su vara
tubo('vara', [(-X - .10, -Y + .06, MURO - .22), (-X - .10, Y - .06, MURO - .22)], .026, VIGA[1], fino=3)
for y in (-Y + .10, Y - .10):
    tubo('gancho', [(-X, y, MURO - .16), (-X - .10, y, MURO - .20)], .02, HIERRO, fino=2)
for i, (y, l) in enumerate(((-.46, 1.00), (-.12, .82), (.22, 1.04), (.52, .78))):
    bufanda(-X - .09, y, MURO - .20, .26, l, BUFANDAS[i])
# mostrador
torno('olla', [(q * .27, h * .27) for q, h in suaviza([(0, 0), (.80, 0), (1.0, .20), (1.04, .8), (.96, 1.20), (1.06, 1.26), (1.06, 1.32), (.92, 1.30), (.90, 1.02), (0, 1.0)], 4)], COBRE, 48, donde=(-.98, -.30, z0))
torno('chocolate', [(0, .285), (.245, .28)], CHOCOLATE, 32, donde=(-.98, -.30, z0))
for s in (-1, 1):
    tubo('asa', [(-.98 + s * .26, -.36, z0 + .25), (-.98 + s * .36, -.36, z0 + .26), (-.98 + s * .36, -.24, z0 + .26), (-.98 + s * .26, -.24, z0 + .25)], .018, ORO, fino=3)
tubo('cucharon', [(-1.02, -.30, z0 + .27), (-.90, -.22, z0 + .56), (-.84, -.18, z0 + .72), (-.80, -.17, z0 + .70)], .016, CLARA[2], fino=3)
for x, y, mat in ((-.56, -.54, ROJO), (-.24, -.46, AZUL), (-.44, -.14, VERDE_L)):
    taza(x, y, z0, .112, mat)
cajas.pon(M, (-.02, -.60, z0), (.62, .36, .028), CLARA)          # charola de galletas
t = np.linspace(0, TAU, 60, endpoint=False)
munyeco = [(0, .30), (.12, .24), (.10, .12), (.26, .13), (.28, .03), (.12, .0), (.14, -.16), (.17, -.28), (.05, -.30), (0, -.14)]
munyeco = suaviza(munyeco + [(-x, z) for x, z in munyeco[-2:0:-1]] + [(0, .30)], 4)[:-1]
for i in range(5):
    cx, cy = .09 + (i % 3) * .20 + .10 * (i // 3), -.50 + .15 * (i // 3)
    v = [(cx + a * .30, cy + b * .28, z0 + .030) for a, b in munyeco] + [(cx + a * .30, cy + b * .28, z0 + .055) for a, b in munyeco]
    n = len(munyeco)
    malla('galleta', v, [tuple(range(n, 2 * n))] + [(q, (q + 1) % n, n + (q + 1) % n, n + q) for q in range(n)], GALLETA, False)
    for a, b, r, c in ((-.045, .19, .012, '#5d2f1c'), (.045, .19, .012, '#5d2f1c'), (0, .03, .014, '#d8333f'), (0, -.05, .014, '#d8333f')):
        bolas.pon((cx + a * .30, cy + b * .28, z0 + .060), r, c, (1, 1, .5))
globito(.88, -.44, z0, .185, CLARA[0], VERDE_L)
globito(1.14, .16, z0, .20, ROJO, VERDE_L)
globito(.52, .10, z0, .165, AZUL, VERDE_L)
torno('tarro', [(q * .12, h * .26) for q, h in suaviza([(0, 0), (.86, 0), (1, .08), (1, .9), (.92, 1.0), (.84, 1.0), (.84, .3), (0, .3)], 4)], CREMA, 32, donde=(.18, -.06, z0))
for i in range(7):
    a = i * TAU / 7
    x, y, g = .18 + .055 * math.cos(a), -.06 + .055 * math.sin(a), 1 if math.cos(a) >= 0 else -1
    tubo('bastoncito', [(x, y, z0 + .10), (x + .01 * g, y, z0 + .40), (x + .02 * g, y, z0 + .47), (x + .06 * g, y, z0 + .49), (x + .085 * g, y, z0 + .44)], .015, BASTON, fino=3)
# repisas
for i, x in enumerate((-1.08, -.70, -.32)):
    gorro(x, Y - .22, 1.725, .145, LANAS[i], ('#fff4e2', '#d8333f', '#8fe0d8')[i])
for i, x in enumerate((.18, .50, .82, 1.14)):
    c = (('#ff9ec4', '#fff'), ('#8fd0ff', '#fff'), ('#ffd36e', '#fff'), ('#9fe3c9', '#fff'))[i][0]
    for p in range(4):
        for q in range(6):
            a = q * TAU / 6 + p
            bolas.pon((x + .066 * math.cos(a), Y - .22 + .066 * math.sin(a), 1.76 + p * .052), .036, c if (p + q) % 2 else '#fff8f0')
    torno('tarro', [(q * .125, h * .27) for q, h in suaviza([(0, 0), (.80, 0), (.98, .06), (1, .5), (.98, .84), (.8, .94), (.8, 1)], 4)], VIDRIO, 32, donde=(x, Y - .22, 1.725)).visible_shadow = False
    torno('tapa', [(0, .27), (.11, .27), (.115, .32), (.03, .335), (.03, .36), (0, .365)], CLARA[0], 28, donde=(x, Y - .22, 1.725))
REGALOS = ((-1.10, .27, .24, '#3f6fc4', ORO), (-.76, .24, .20, '#d8333f', CREMA), (-.44, .20, .24, '#3d8f63', ORO), (.30, .26, .22, '#7a55c0', CREMA), (.66, .22, .26, '#d8333f', ORO), (1.02, .26, .20, '#3f8fa8', CREMA))


def regalo(m, x, y, z, w, h, color, liston):
    p = liso(color, .55)
    cajas.pon(m, (x - w / 2, y - w / 2, z), (w, w, h), p)
    cajas.pon(m, (x - w / 2 - .012, y - w / 2 - .012, z + h * .74), (w + .024, w + .024, h * .27), p)
    cajas.pon(m, (x - .018, y - w / 2 - .016, z), (.036, w + .032, h * 1.03), liston)
    cajas.pon(m, (x - w / 2 - .016, y - .018, z), (w + .032, .036, h * 1.03), liston)
    for s in (-1, 1):
        q = mueve(m, [(x + s * w * .17, y, z + h * 1.03 + w * .11)])[0]
        cojin(lugar(*q, 0, s * .5), (0, 0, 0), (w * .34, w * .13, w * .22), liston, .7, 'monyo', 10)


for x, w, h, c, l in REGALOS:
    regalo(M, x, Y - .22, 2.285, w, h, c, l)

# ---------------------------------------------------------------- alrededor


def pino(x, y, alto, semilla):
    """Pino nevado: faldas de rama con sus picos, y la nieve encima de cada una."""
    z = float(altura(x, y)) - .05
    torno('tronco', [(alto * .055, 0), (alto * .042, alto * .2)], VIGA[2], 16, donde=(x, y, z))
    pisos = 5
    for p in range(pisos):
        r, h0, h1 = alto * (.30 - .051 * p), alto * (.12 + .165 * p), alto * (.40 + .165 * p) if p < pisos - 1 else alto
        n, filas = 96, 8
        a = np.linspace(0, TAU, n, endpoint=False)
        pico = 1 + .14 * np.abs(np.cos(a * (9 - p) / 2 + semilla + p))**1.4
        V = []
        for q in np.linspace(0, 1, filas):
            rr = r * (1 - q)**.85 * (1 + (pico - 1) * (1 - q)**2)
            zz = h0 + (h1 - h0) * q - alto * .05 * (pico - 1) / .14 * (1 - q)**3
            V.append(np.stack([rr * np.cos(a), rr * np.sin(a), zz * np.ones(n)], 1))
        v = np.concatenate(V) + [x, y, z]
        i = np.arange(n)
        c = np.concatenate([np.stack([f * n + i, f * n + (i + 1) % n, (f + 1) * n + (i + 1) % n, (f + 1) * n + i], 1) for f in range(filas - 1)])
        malla_np('rama%d' % (p % 2), v, c, PINO[p % 2])
        V = []
        for q in np.linspace(.34, 1, filas):                   # nieve sobre la falda
            onda = 1 + .20 * np.cos(a * (7 - p) + semilla * 2 + p) * (1 - (q - .34) / .66)
            q_ = np.clip(1 - (1 - q) * onda, 0, 1)
            rr = r * (1 - q_)**.85 + .012 * alto * (1 if q < .99 else 0) * min(1, (q - .30) * 8)
            V.append(np.stack([rr * np.cos(a), rr * np.sin(a), h0 + (h1 - h0) * q_ + .012 * alto], 1))
        malla_np('nieve de rama', np.concatenate(V) + [x, y, z], c, NIEVE)


pino(-2.04, .58, 2.50, 1)
pino(2.16, .56, 2.20, 2)
pino(2.42, -.14, 1.20, 3)
luces = [LUMBRE, lumbre('#ffe3ee', '#ff9ec4', '#d8558f', 1.2), lumbre('#e6fbff', '#8fe0ff', '#3f9ee0', 1.2)]
hilo = []
for q in np.linspace(0, 1, 90):                                # la serie que sube en espiral por el pino grande
    a, h = q * TAU * 4.2 - 2.0, .42 + 1.72 * q
    r = 2.50 * (.30 - .309 * (h / 2.50 - .12)) + .05
    hilo.append((-2.04 + r * math.cos(a), .58 + r * math.sin(a), h + .02 * math.sin(a * 5)))
tubo('cuerda', hilo, .010, HILO, fino=2, vueltas=3)
for i, (x, y, h) in enumerate(hilo[2::3]):
    torno('foquito', suaviza([(0, -.075), (.028, -.05), (.030, -.02), (0, .01)], 4), luces[i % 3], 14, donde=(x, y, h)).visible_shadow = False
v = [(-2.04 + r * math.sin(a), .52, 2.55 + r * math.cos(a)) for a, r in ((i * math.pi / 5, .15 if i % 2 == 0 else .065) for i in range(10))]
malla('estrella', v + [(-2.04, .46, 2.55), (-2.04, .58, 2.55)], [(i, 10, (i + 1) % 10) for i in range(10)] + [((i + 1) % 10, 11, i) for i in range(10)], ORO, False)

# muñeco de nieve con su gorro y su bufanda
mx, my = 1.98, -.98
mz = float(altura(mx, my)) - .05
for r, h in ((.30, .24), (.215, .60), (.155, .88)):
    f, a = np.meshgrid(np.linspace(-math.pi / 2, math.pi / 2, 18), np.linspace(0, TAU, 36, endpoint=False), indexing='ij')
    v = np.stack([np.cos(f) * np.cos(a), np.cos(f) * np.sin(a), np.sin(f)], -1).reshape(-1, 3) * r * [1, 1, .94] + [mx, my, mz + h]
    i = (np.arange(17)[:, None] * 36 + np.arange(36)[None]).ravel()
    j = (np.arange(17)[:, None] * 36 + (np.arange(36)[None] + 1) % 36).ravel()
    malla_np('nieve de munyeco', v, np.stack([i, j, j + 36, i + 36], 1), NIEVE)
mira = np.array([-.42, -.90, 0]) / np.linalg.norm([-.42, -.90])
lado = np.array([mira[1], -mira[0], 0])
P = lambda r, h, l: tuple(np.array([mx, my, mz]) + mira * r + lado * l + [0, 0, h])
for l in (-.055, .055):
    bolas.pon(P(.138, .93, l), .020, '#2a2230')
for l, h in ((-.06, .835), (-.03, .815), (0, .808), (.03, .815), (.06, .835)):
    bolas.pon(P(.140, h, l), .011, '#2a2230')
for h in (.52, .62, .70):
    bolas.pon(P(.208, h, 0), .020, '#2a2230')
tubo('zanahoria', [P(.13, .89, 0), P(.22, .885, 0), P(.32, .875, 0)], [.030, .020, .004], liso('#f0812c', .6), fino=3)
tubo('bufanda', [(mx + .150 * math.cos(a), my + .150 * math.sin(a), mz + .755 + .010 * math.sin(a * 3)) for a in np.linspace(0, TAU, 20, endpoint=False)], .042, LANAS[0], cerrado=True, fino=4, vueltas=4)
tubo('bufanda', [P(.17, .76, -.06), P(.215, .66, -.09), P(.235, .52, -.10)], [.040, .044, .046], LANAS[0], fino=4)
gorro(mx, my, mz + .955, .125, LANAS[1], '#fff4e2')
for s in (-1, 1):
    tubo('brazo', [P(0, .66, s * .20), P(.06, .76, s * .36), P(.10, .90, s * .46)], [.018, .015, .010], VIGA[2], fino=3)
    tubo('brazo', [P(.075, .80, s * .39), P(.14, .86, s * .42)], .009, VIGA[2], fino=2)

# trineo recargado con regalos, y un farol en la nieve
T = lugar(-1.86, -.92, float(altura(-1.86, -.92)) + .02, math.radians(24))
for y in (-.17, .17):
    tubo('patin', [tuple(q) for q in mueve(T, [(.42, y, .03), (.10, y, .015), (-.34, y, .015), (-.52, y, .08), (-.55, y, .22), (-.44, y, .27)])], .022, ROJO, fino=4)
    for x in (-.22, .22):
        tubo('pata', [tuple(q) for q in mueve(T, [(x, y, .02), (x, y, .18)])], .018, ROJO, fino=3)
for i in range(4):
    cajas.pon(T, (-.40, -.20 + i * .104, .18), (.84, .092, .028), CLARA)
regalo(T, -.14, .02, .21, .30, .24, '#3f6fc4', ORO)
regalo(T, .20, -.02, .21, .26, .32, '#3d8f63', CREMA)
regalo(T, -.12, .02, .47, .20, .16, '#d8333f', CREMA)
tubo('cuerda', [tuple(q) for q in mueve(T, [(-.50, -.17, .26), (-.72, -.05, .14), (-.80, .05, .06), (-.72, .14, .14), (-.50, .17, .26)])], .012, HILO, fino=2)
linterna((-1.10, -1.18, float(altura(-1.10, -1.18)) + .17), .17, None, LUMBRE, HIERRO)
cajon(cajas, M, (.86, -1.22, float(altura(1, -1.1)) - .01), (.46, .34, .26), CLARA)
for i in range(9):
    bolas.pon((.94 + (i % 4) * .10, -1.13 + (i // 4) * .10, float(altura(1, -1.1)) + .25 + .03 * (i % 2)), .062, ('#d8333f', '#e8b03c', '#3f8fa8')[i % 3])

bolas.cierra()
cajas.cierra()
retrata(escena, ruta, ancho, muestras, cielo=('#a8b8d8', '#eaf0fa', '#cfe0f8'), sol='#fff4e4', fuerza=2.9)
