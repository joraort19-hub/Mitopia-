"""El Estadio de la Raíz por fuera: el edificio que se toca en el mapa del Centro, recortado y parado sobre su base."""
import math
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector

from bosque import corteza, flor, follaje, helecho, hoja_fina, hojas, hongo, malla_np, ondas, pasto, piedra, roca, tronco
from enseres import cuerda, enredadera, farol, tela, vidrio_de_farol
from modelo import Nodos, TAU, camara, foco, foto, foto_lineas, limpia, liso, malla, material, objeto, oro, rgb, suaviza, torno, tubo

ruta, ancho, muestras = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
escena = limpia()
az = np.random.default_rng(11)

# ---------------------------------------------------------------- materiales
VERDE = ('#a9c94a', '#4a7a2a')
RAIZ = corteza('#a9784a', '#7a5233', '#38221a', musgo=.40, escala=1.5, verde=VERDE)
ARCO = corteza('#b5834f', '#855a37', '#3a241a', musgo=.16, escala=2.2, verde=VERDE)
POSTE = corteza('#8f6540', '#694629', '#331f16', musgo=.0, escala=3.0)
MIMBRE = [corteza(c, m, '#4a2c18', musgo=.0, escala=3.2) for c, m in (('#d0a066', '#a87542'), ('#c08f58', '#96653a'), ('#dbb078', '#b38250'))]
HOJA_VERDE = follaje('#b4dc50', '#5aa838', '#23703a', .18)
HOJA_DORADA = follaje('#ffe64e', '#fbc21c', '#d18f16', .10, .45)
VENA_VERDE, VENA_DORADA = liso('#2c6b30', .7), liso('#a8620f', .7)
HOJA_COPA = follaje('#c6e060', '#6aa83c', '#22602f', .4)
HELECHO = follaje('#a9d653', '#4f9a3a', '#1c5a30', .4)
PASTO = follaje('#c3dc62', '#7bab3f', '#3a6a28', .4, .6)
PETALO = follaje('#fff6d8', '#ffe27a', '#f0a428', .4, .4)
TALLO = liso('#5f8a2f', .6)
PIEDRA = piedra('#cbc4b4', '#9a9384', '#5b554c', musgo=.0)
ORO = oro('#ffdc6e', '#dc9628', .40, .4, .85)
CENTRO = liso('#c9701f', .6)
SOMBRERO = material(
    'sombrero', lambda k: k.sale(
        k.principal(Base_Color=k.rampa(k.n('TexVoronoi', Vector=k.coord(), Scale=9.0), (.26, '#fff0d2'), (.32, '#c4502f')), Roughness=.45)))
PIE = liso('#f0dfc0', .6)
VIDRIO, CUERDA = vidrio_de_farol(), cuerda()
CENTRO_DEL_ESTADIO = np.array([0, .45, 0])
R, H = 1.95, 2.10                                             # el muro
ENTRADA, ALTO_DE_ENTRADA = .66, 1.62                          # medio ancho y alto del arco
FRENTE = -math.pi / 2


def polar(a, r, z):
    return CENTRO_DEL_ESTADIO + np.array([r * math.cos(a), r * math.sin(a), z])


# ---------------------------------------------------------------- la base de pasto
def orilla(a):
    p = np.stack([np.cos(a), np.sin(a), np.zeros_like(a)], -1)
    return 1 + .045 * ondas(p, 1.3, 3, 3) + .022 * ondas(p, 5, 4, 2)


def altura(x, y):
    p = np.stack([x, y, np.zeros_like(x)], -1)
    return .035 * ondas(p, .6, 5, 3)


RX, RY = 3.42, 2.95


def en_base(x, y):
    a = np.arctan2(y / RY, x / RX)
    return np.hypot(x / RX, y / RY) / orilla(a)


def _suelo(k):
    c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    a, b = k.ruido(c, .8, 6, .62), k.ruido(c, 6, 7, .7)
    verde = k.rampa(k.mat('ADD', k.mat('MULTIPLY', a, .65), k.mat('MULTIPLY', b, .42)), (.34, '#47702a'), (.52, '#6c9636'), (.70, '#93b848'))
    tierra = k.rampa(b, (.3, '#7a5a34'), (.7, '#b98f58'))
    x = k.n('SeparateXYZ', c)
    y = x.node.outputs[1]
    vereda = k.rampa(k.mat('ADD', k.mat('ABSOLUTE', x), k.mat('MULTIPLY', k.mat('SUBTRACT', a, .5), .9)), (.50, 1.0), (.78, 0.0))
    vereda = k.mat('MULTIPLY', vereda, k.rampa(k.mat('MULTIPLY', y, -.5), (.35, 0.0), (.5, 1.0)))
    baja = k.rampa(k.mat('ADD', x.node.outputs[2], 1.0), (.93, 1.0), (.965, 0.0))
    color = k.mezcla(k.mat('MAXIMUM', vereda, baja), verde, tierra)
    k.sale(k.principal(Base_Color=color, Roughness=.9, Specular_IOR_Level=.2, Normal=k.relieve(b, .5, .05)))


g, anillos = 220, [(q / 26, 0) for q in range(1, 26)] + [(1.0, -.03), (1.012, -.09), (.985, -.17), (.90, -.22), (.6, -.24)]
a = np.linspace(0, TAU, g, endpoint=False)
v = [np.array([[0, 0, float(altura(np.array(0.), np.array(0.)))]])]
for r, baja in anillos:
    x, y = RX * orilla(a) * r * np.cos(a), RY * orilla(a) * r * np.sin(a)
    v.append(np.stack([x, y, altura(x, y) * (1 if baja == 0 else .5) + baja], 1))
f = np.arange(len(anillos) - 1)[:, None] * g + 1
i, j = f + np.arange(g)[None], f + (np.arange(g)[None] + 1) % g
caras = np.stack([i, i + g, j + g, j], -1).reshape(-1, 4)
k0 = np.arange(g)
centro = np.stack([np.zeros(g, int), k0 + 1, (k0 + 1) % g + 1, (k0 + 1) % g + 1], 1)
malla_np('suelo', np.concatenate(v), np.vstack([caras, centro]), material('suelo', _suelo))


# ---------------------------------------------------------------- muro de mimbre
def radio_del_muro(z):
    return R - .10 + .16 * math.sin(math.pi * min(1, z / H) * .72)


def medio_hueco(z):
    """Medio ancho del arco de entrada a esa altura (0 = ya no hay hueco)."""
    recto = ALTO_DE_ENTRADA - ENTRADA
    if z <= recto:
        return ENTRADA
    return ENTRADA * math.sqrt(max(0, 1 - ((z - recto) / ENTRADA)**2))


POSTES = 26


def libre(a, z, margen=0.0):
    """¿Hay muro en ese punto? Falta en la entrada."""
    d = (a - FRENTE + math.pi) % TAU - math.pi
    return math.cos(d) < 0 or abs(radio_del_muro(z) * math.sin(d)) >= medio_hueco(z) - margen


def tramos(puntos):
    """Parte un camino en los pedazos donde sí hay muro."""
    sale, actual = [], []
    for a, r, z in puntos:
        if libre(a, z):
            actual.append(polar(a, r, z))
        else:
            sale.append(actual)
            actual = []
    sale.append(actual)
    return [t for t in sale if len(t) > 3]


for q in range(POSTES):
    b = FRENTE + (q + .5) / POSTES * TAU
    for t in tramos([(b, radio_del_muro(z), z) for z in np.linspace(-.05, H + .06, 42)]):
        tronco(t, [.062] * len(t), POSTE, 10, .06, .10, .10, semilla=q, nombre='poste')
FILAS = 21
for q in range(FILAS):
    z0 = .05 + q * (H - .08) / (FILAS - 1)
    lado = 1 if q % 2 else -1
    giro = az.uniform(0, .02)
    puntos = [(b, radio_del_muro(z0) + lado * .068 * math.cos((b - FRENTE) * POSTES / 2 - math.pi / 2), z0 + .012 * math.sin(b * 5 + q * 2 + giro))
              for b in np.linspace(FRENTE, FRENTE + TAU, POSTES * 8 + 1)]
    pedazos = tramos(puntos)
    for n, t in enumerate(pedazos):
        tubo('mimbre', t, [.050 * (1 + .10 * math.sin(m * .7 + q)) for m in range(len(t))], MIMBRE[(q + n) % 3], fino=3, vueltas=4)
# forro oscuro por dentro, para que no se vea de lado a lado entre las varas
v, caras = [], []
za = np.linspace(0, H, 26)
n = 240
for z in za:
    v += [polar(FRENTE + q / n * TAU, radio_del_muro(z) - .10, z) for q in range(n)]
for f in range(len(za) - 1):
    for q in range(n):
        esquinas = [(q, f), ((q + 1) % n, f), ((q + 1) % n, f + 1), (q, f + 1)]
        if all(libre(FRENTE + i / n * TAU, za[j], .03) for i, j in esquinas):
            caras.append([j * n + i for i, j in esquinas])
malla('forro', v, caras, liso('#4a2c1a', .9))

# ---------------------------------------------------------------- por dentro: la mesa viva y las gradas
def _piso(k):
    c = k.coord()
    r = k.n('VectorMath', c, _p={'operation': 'LENGTH'}, _s=1)
    aro = k.mat('FRACT', k.mat('MULTIPLY', r, 4.2))
    raya = k.rampa(aro, (.0, 1.0), (.045, 0.0))
    color = k.rampa(k.ruido(k.n('Mapping', c, Scale=(3, 3, 1)), 3, 6), (.3, '#a9793f'), (.7, '#e0b46c'))
    k.sale(k.principal(Base_Color=k.mezcla(raya, color, '#5a3619'), Roughness=.8))


torno('piso', [(0, .03), (1.0, .03), (R - .12, .03)], material('piso', _piso), 80, donde=tuple(CENTRO_DEL_ESTADIO))
MADERA = material(
    'grada', lambda k: k.sale(
        k.principal(Base_Color=k.rampa(k.ruido(k.coord(escala=(2, 2, 14)), 3, 6), (.3, '#8a5a30'), (.7, '#c58f55')), Roughness=.7)))
for r0, z in ((1.05, .22), (1.35, .48), (1.62, .74)):
    b = np.linspace(FRENTE + .75, FRENTE + TAU - .75, 60)
    v = [polar(t, r, h) for r, h in ((r0, z - .22), (r0, z), (r0 + .26, z), (r0 + .26, z - .22)) for t in b]
    malla('grada', v, [(f * 60 + q, f * 60 + q + 1, (f + 1) * 60 + q + 1, (f + 1) * 60 + q) for f in range(3) for q in range(59)], MADERA, False)
torno('mesa', suaviza([(.30, .03), (.20, .16), (.18, .30), (.34, .42), (.46, .45), (.46, .52), (.0, .53)], 5), MADERA, 40, donde=tuple(CENTRO_DEL_ESTADIO))
d = bpy.data.lights.new('luz de dentro', 'POINT')
d.energy, d.color, d.shadow_soft_size = 50, rgb('#ffe2ae')[:3], .3
objeto('luz de dentro', d, donde=tuple(polar(FRENTE, .5, 1.25)))
d = bpy.data.lights.new('luz de la boca', 'POINT')
d.energy, d.color, d.shadow_soft_size = 110, rgb('#ffce78')[:3], .4
objeto('luz de la boca', d, donde=tuple(polar(FRENTE, .35, 2.45)))

# ---------------------------------------------------------------- raíces que abrazan el muro y suben a la corona
COSTILLAS = [FRENTE + math.radians(q) for q in (-128, -92, 92, 128, 180, 32, -32)]
for q, b in enumerate(COSTILLAS):
    t = b + az.uniform(-.08, .08)
    pie = 2.95 if abs(math.cos(b)) > .5 else 2.65
    camino = [polar(t + az.uniform(-.12, .12), pie, -.12), polar(t, 2.42, .10), polar(b, 2.10, .60), polar(b, 2.09, 1.30), polar(b, 2.24, 2.02)]
    tronco(camino, [.05, .15, .15, .125, .10], RAIZ, 20, .06, .22, .2, semilla=60 + q, nombre='raiz')
    for s in (-1, 1):                                         # dedos que se hunden en el pasto
        dedo = [polar(t, 2.30, .26), polar(t + s * .10, 2.55, .08), polar(t + s * .26, 2.78 + az.uniform(-.1, .15), -.10)]
        tronco(dedo, [.11, .085, .03], RAIZ, 14, .06, .2, .2, semilla=80 + q * 2 + s, nombre='raiz')

# el arco de entrada: dos raíces gruesas que se cruzan arriba y rematan en rizo
for s in (-1, 1):
    y = -1.56 - .13 * s
    camino = [(s * 1.62, -2.35, -.12), (s * 1.12, -1.92, .10), (s * .88, y - .05, .55), (s * .85, y, 1.15), (s * .62, y - .20, 1.68), (s * .14, y - .42, 1.97),
              (-s * .46, y - .52, 2.14), (-s * .98, y - .50, 2.40), (-s * 1.28, y - .44, 2.84), (-s * 1.14, y - .38, 3.22), (-s * .80, y - .38, 3.26),
              (-s * .72, y - .38, 3.02)]
    tronco(camino, [.05, .19, .20, .175, .16, .15, .135, .12, .095, .075, .055, .03], ARCO, 24, .05, .20, .16, semilla=100 + s, nombre='arco')
    for t, (px, py) in enumerate(((1.30, -2.65), (.86, -2.42))):
        tronco([(s * 1.02, -1.86, .20), (s * (px + 1.0) / 2.05, (py - 1.9) / 2, .09), (s * px, py, -.10)], [.13, .09, .03], ARCO, 14, .05, .2, .2,
               semilla=110 + 3 * t + s, nombre='raiz')

# ---------------------------------------------------------------- techo de hojas verdes y doradas, abierto en el centro
ALERO, BOCA = (2.42, 1.98), (1.16, 3.00)


def techo(t, b=0.0):
    """Perfil del techo: ``t`` va del alero (0) a la boca (1). Sobre la entrada el alero se levanta como una ceja."""
    d = (b - FRENTE + math.pi) % TAU - math.pi
    ceja = math.exp(-(d / .40)**2) * (1 - t)**1.5
    r = ALERO[0] + (BOCA[0] - ALERO[0]) * t
    return r - .20 * ceja, ALERO[1] + (BOCA[1] - ALERO[1]) * (1 - (1 - t)**1.75) + .34 * ceja


v = [polar(q / 160 * TAU, *(np.array(techo(t, q / 160 * TAU)) - [.03, .05])) for t in np.linspace(0, 1, 14) for q in range(160)]
malla('entramado', v, [(f * 160 + q, f * 160 + (q + 1) % 160, (f + 1) * 160 + (q + 1) % 160, (f + 1) * 160 + q) for f in range(13) for q in range(160)],
      liso('#3c5a26', .9))
P, F, U, L, W, T, D = [], [], [], [], [], [], []
HILERAS = 9
for h in range(HILERAS):
    t0 = h / HILERAS * .985
    cuantas = round(TAU * techo(t0)[0] / .235)
    for q in range(cuantas):
        b = (q + .5 * (h % 2)) / cuantas * TAU + az.normal(0, .012)
        (r, z), (r1, z1) = techo(t0, b), techo(min(1, t0 + .06), b)
        baja = np.array([r - r1, z - z1]) / math.hypot(r - r1, z - z1)
        normal = np.array([-baja[1], baja[0]])
        largo = .50 * az.uniform(.92, 1.12) * (1 if h else 1.05)
        fuera, lado = np.array([math.cos(b), math.sin(b), 0]), np.array([-math.sin(b), math.cos(b), 0])
        nace = polar(b, r - baja[0] * .30 + normal[0] * (.05 + .03 * (q % 2)), z - baja[1] * .30 + normal[1] * (.05 + .03 * (q % 2)))
        P.append(nace)
        F.append(fuera * baja[0] + np.array([0, 0, baja[1]]) + lado * az.normal(0, .05) + (fuera * normal[0] + np.array([0, 0, normal[1]])) * az.uniform(.28, .32))
        U.append(fuera * normal[0] + np.array([0, 0, normal[1]]) + lado * az.normal(0, .05))
        L.append(largo), W.append(largo * .74)
        T.append(np.clip(.50 + .05 * h + az.normal(0, .16), .1, 1))
        D.append(1 if az.uniform() < .24 + .30 * (h == HILERAS - 1) + .18 * (h == 0) else 0)
P, F, U, L, W, T, D = (np.array(x) for x in (P, F, U, L, W, T, D))
grupo = np.arange(len(P)) % 7                                 # vecinas en mallas distintas: cada hoja lleva su línea
TEJA, NERVIO = hoja_fina(-.08, .05), hoja_fina(-.08, .05, True) # combada como teja: la de arriba nunca corta a la de abajo
for c, (mat, vena) in enumerate(((HOJA_VERDE, VENA_VERDE), (HOJA_DORADA, VENA_DORADA))):
    for q in range(7):
        m = (D == c) & (grupo == q)
        hojas('teja%d' % q, P[m], F[m], U[m], L[m], W[m], mat, T[m], TEJA)
        hojas('vena', P[m], F[m], U[m], L[m], L[m], vena, T[m], NERVIO)
# el aro de la boca, trenzado
for s in range(3):
    aro = [polar(b, BOCA[0] + .02 + .055 * math.cos(b * 9 + s * TAU / 3), BOCA[1] + .06 + .055 * math.sin(b * 9 + s * TAU / 3))
           for b in np.linspace(0, TAU, 110, endpoint=False)]
    tubo('trenza', aro, .052, (ARCO, MIMBRE[0], MIMBRE[2])[s], cerrado=True, fino=4, vueltas=3)

# la corona: ramas que salen del aro, se juntan arriba y sostienen la hoja de oro
CIMA = CENTRO_DEL_ESTADIO + np.array([0, 0, BOCA[1] + 1.05])
for q in range(7):
    b = FRENTE + (q + .5) / 7 * TAU
    camino = [polar(b + g_, r, BOCA[1] + z) for g_, r, z in ((0, 1.18, -.02), (0, 1.26, .34), (0, 1.00, .74), (.15, .50, .96), (.5, .10, 1.06), (.7, .04, 1.24))]
    tronco(camino, [.085, .08, .07, .062, .05, .03], RAIZ, 16, .05, .18, .18, semilla=130 + q, nombre='corona')
    guia = np.array(suaviza(camino[1:5], 8))
    for m in range(5, 24, 5):                                 # hojas por pares, una a cada lado de la rama
        rumbo = guia[m + 1] - guia[m - 1]
        rumbo /= np.linalg.norm(rumbo)
        lado = np.cross(rumbo, [0, -1.0, .35])
        lado /= np.linalg.norm(lado)
        for s in (-1, 1):
            hojas('hoja de corona', [guia[m] + lado * s * .045], [lado * s + rumbo * .75], [[0, -1, .45]], .27, .17, HOJA_COPA, np.array([az.uniform(.4, .95)]), TEJA)


# ---------------------------------------------------------------- la hoja de oro en la cima
def hoja_de_oro(donde, alto, padre=None):
    """Lámina con nervio y venas en relieve, como la del emblema de la Copa."""
    nx, nz = 40, 90
    v = []
    for j in range(nz + 1):
        w = j / nz
        medio = .60 * w**.58 * (1 - w)**.80 * (1 + .05 * ((w * 15) % 1 - .5))
        for i in range(nx + 1):
            u = 2 * i / nx - 1
            onda = .026 * math.cos((w - abs(u) * .17) * 8 * TAU) * (1 - abs(u)**4) * min(1, 6 * (1 - w))
            v.append((u * medio * alto, (-.10 * (1 - abs(u)**1.3) + onda * -.6 + .06 * w * w) * alto, w * alto))
    i = (np.arange(nz)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
    o = malla_np('hoja de oro', np.array(v), np.stack([i, i + 1, i + nx + 2, i + nx + 1], 1), ORO, donde=donde, padre=padre)
    s = o.modifiers.new('grueso', 'SOLIDIFY')
    s.thickness, s.offset = .035 * alto, 1
    tubo('nervio', [(donde[0], donde[1] + (-.115 * (1 - .2 * w) + .06 * w * w) * alto, donde[2] + w * alto) for w in np.linspace(-.12, .90, 9)],
         [.030 * alto * (1 - .85 * w) for w in np.linspace(0, 1, 9)], ORO, fino=3)


hoja_de_oro(tuple(CIMA + [0, -.02, .16]), 1.12)

# ---------------------------------------------------------------- dos cartas de madera cruzadas sobre el arco
def _carta(pinta):

    def hace(k):
        c = k.coord()
        x = k.n('SeparateXYZ', c)
        z = x.node.outputs[2]
        borde = k.mat('MAXIMUM', k.mat('DIVIDE', k.mat('ABSOLUTE', x), .40), k.mat('SUBTRACT', k.mat('DIVIDE', k.mat('ABSOLUTE', z), .40), .45))
        veta = k.ruido(k.n('Mapping', c, Scale=(9, 9, 1.0)), 3.0, 7, .6, .6)
        madera = k.rampa(veta, (.3, '#b98650'), (.7, '#f0cd92'))
        color = k.mezcla(.80, madera, pinta)
        marco = k.rampa(borde, (.80, 0.0), (.815, 1.0))
        filo = k.mat('MULTIPLY', k.rampa(borde, (.68, 0.0), (.69, 1.0)), k.rampa(borde, (.735, 1.0), (.745, 0.0)))
        color = k.mezcla(filo, k.mezcla(marco, color, k.mezcla(.45, madera, '#fff2cf')), '#f2c34a')
        k.sale(k.principal(Base_Color=color, Roughness=.55, Normal=k.relieve(k.mat('ADD', veta, k.mat('MULTIPLY', filo, .8)), .25, .02)))

    return material('carta', hace)


def carta(donde, giro, pinta):
    w, h, r, n = .40, .58, .10, 7
    canto = []
    for cx, cz, a0 in ((w - r, h - r, 0), (r - w, h - r, 1), (r - w, r - h, 2), (w - r, r - h, 3)):
        canto += [(cx + r * math.cos((a0 + q / n) * TAU / 4), cz + r * math.sin((a0 + q / n) * TAU / 4)) for q in range(n + 1)]
    m = len(canto)
    v = []
    for y, enc in ((-.055, .955), (-.038, 1.0), (.038, 1.0), (.055, .955)):
        v += [(x * enc, y, z * enc) for x, z in canto]
    caras = [(f * m + q, f * m + (q + 1) % m, (f + 1) * m + (q + 1) % m, (f + 1) * m + q) for f in range(3) for q in range(m)]
    caras += [tuple(reversed(range(m))), tuple(range(3 * m, 4 * m))]
    o = malla('carta', v, caras, _carta(pinta), False, donde=donde, giro=giro)
    e = Euler(giro).to_matrix()
    sitio = lambda z, y: Vector(donde) + e @ Vector((0, y, z))
    for forma, mat, y in ((hoja_fina(.03, 0), HOJA_DORADA, -.075), (hoja_fina(0, 0, True), VENA_DORADA, -.094)):
        hojas('talla', [sitio(-.25, y)], [e @ Vector((0, 0, 1))], [e @ Vector((0, -1, 0))], .62, .36 if mat is HOJA_DORADA else .75, mat, np.array([.78]), forma)
    tubo('talla', [sitio(q, -.078) for q in (-.36, -.30, -.22)], [.014, .013, .010], VENA_DORADA, fino=2)
    return o


carta((-.27, -2.22, 2.80), (math.radians(-8), math.radians(-19), 0), '#0f6a3c')
carta((.27, -2.35, 2.80), (math.radians(-8), math.radians(19), 0), '#b3202c')

# ---------------------------------------------------------------- estandartes a los lados
def estandarte(x, y, alto, color, hondo, lado):
    palo = [(x, y, -.1), (x + .02 * lado, y, alto * .5), (x + .05 * lado, y, alto)]
    tronco(palo, [.055, .048, .038], POSTE, 12, .06, .08, .10, semilla=int(200 + x * 10), nombre='palo')
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=.075, location=(x + .05 * lado, y, alto + .05))
    bpy.context.object.name = 'perilla'
    bpy.context.object.data.materials.append(ORO)
    ancho_t, z0 = .74, alto - .16
    x0, x1 = x + .05 * lado - .04 * lado, x + .05 * lado + (ancho_t + .10) * lado
    tronco([(x0 - .08 * lado, y - .03, z0 + .01), ((x0 + x1) / 2, y - .03, z0 + .03), (x1, y - .03, z0)], [.026, .026, .022], POSTE, 10, .05, .08, .1, semilla=7,
           nombre='palo')
    nx, nz, largo = 26, 40, 1.34
    v = []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, w = i / nx, j / nz
            pico = 1 - .24 * (1 - abs(2 * u - 1))
            v.append((x + .05 * lado + (.10 + u * ancho_t + .02 * math.sin(w * 4)) * lado,
                      y - .035 + (.045 * math.sin(u * 7.5 + w * 2.2) + .05 * math.sin(w * 3.4 + 1)) * w**.7, z0 - .012 - largo * w * pico))
    i = (np.arange(nz)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
    malla_np('estandarte', np.array(v), np.stack([i, i + 1, i + nx + 2, i + nx + 1], 1), tela(color, hondo))
    orilla_ = [v[q] for q in [m * (nx + 1) for m in range(0, nz + 1, 4)] + [nz * (nx + 1) + m for m in range(1, nx, 3)] +
               [m * (nx + 1) + nx for m in range(nz, -1, -4)]]
    tubo('galon', [(a_, b_ - .008, c_) for a_, b_, c_ in orilla_], .016, ORO, fino=2, vueltas=4)
    medio = np.array(v[int(nz * .72) * (nx + 1) + nx // 2])
    for forma, mat, sale in ((hoja_fina(.04, 0), HOJA_DORADA, -.05), (hoja_fina(0, 0, True), VENA_DORADA, -.075)):
        hojas('bordado', [medio + [0, sale, -.02]], [[0, 0, 1]], [[0, -1, 0]], .62, .36 if mat is HOJA_DORADA else .75, mat, np.array([.7]), forma)
    for u in (.06, .94):                                      # lazos que la amarran al travesaño
        px = x + .05 * lado + (.10 + u * ancho_t) * lado
        tubo('lazo', [(px, y - .03 + .04 * math.cos(t), z0 + .012 + .04 * math.sin(t)) for t in np.linspace(0, TAU, 13)], .011, ORO, fino=2)


estandarte(-2.55, -1.10, 3.15, '#2f8f4e', '#123d24', -1)
estandarte(2.55, -1.10, 3.15, '#2f8f4e', '#123d24', 1)

# ---------------------------------------------------------------- faroles que cuelgan de dos ganchos de rama
for s in (-1, 1):
    gancho = [(s * .86, -1.70, 1.22), (s * 1.02, -1.98, 1.50), (s * 1.26, -2.10, 1.64), (s * 1.46, -2.12, 1.56), (s * 1.44, -2.12, 1.44)]
    tronco(gancho, [.055, .05, .042, .032, .018], ARCO, 12, .04, .12, .12, semilla=150 + s, nombre='gancho')
    farol(s * 1.45, -2.12, 1.04, .20, 1.47, VIDRIO, ORO, CUERDA)

# ---------------------------------------------------------------- vereda, piedras y plantas
for q, (x, y, a_, b_) in enumerate(((.0, -1.72, .40, .24), (-.16, -2.10, .33, .21), (.24, -2.36, .30, .19), (-.20, -2.62, .27, .15))):
    o = roca((x, y, float(altura(np.array(x), np.array(y))) + .0), (a_, b_, .055), PIEDRA, 300 + q)
    o.rotation_euler.z *= .05
for q, (x, y, t) in enumerate(((-3.0, -1.0, .24), (-2.72, -1.42, .15), (3.02, -.85, .26), (2.66, -1.62, .16), (-1.62, -2.42, .17), (1.72, -2.36, .14), (-3.2, .3, .18),
                               (3.22, .5, .16))):
    roca((x, y, t * .30), (t, t * .85, t * .72), PIEDRA, 320 + q)
P = []
for q in range(170):                                           # matas de pasto, más tupidas en la orilla
    b, rr = az.uniform(0, TAU), az.choice([az.uniform(.93, 1.0), az.uniform(.68, .95)])
    x, y = RX * rr * math.cos(b), RY * rr * math.sin(b)
    if abs(x) < .70 and y < -1 or math.hypot(x, y - .45) < 2.25:
        continue
    m = 26
    P.append(np.stack([x + az.normal(0, .07, m), y + az.normal(0, .06, m), np.full(m, float(altura(np.array(x), np.array(y))) - .02)], 1))
for b in np.linspace(0, TAU, 96, endpoint=False):             # y una fila en la orilla misma, para que no se vea el corte
    b += az.normal(0, .02)
    x, y = RX * float(orilla(np.array(b))) * .985 * math.cos(b), RY * float(orilla(np.array(b))) * .985 * math.sin(b)
    if abs(x) > .72 or y > 0:
        m = 16
        P.append(np.stack([x + az.normal(0, .06, m), y + az.normal(0, .03, m), np.full(m, float(altura(np.array(x), np.array(y))) - .03)], 1))
P = np.concatenate(P)
P = P[en_base(P[:, 0], P[:, 1]) < 1.004]
pasto('mata', P, .17, PASTO, 1, .020)
m = 9000
x, y = az.uniform(-RX, RX, m), az.uniform(-RY, RY, m)
dentro = (en_base(x, y) < .97) & (np.hypot(x, y - .45) > 2.0) & ~((np.abs(x) < .62) & (y < -1.2))
pasto('pasto', np.stack([x, y, altura(x, y) - .01], 1)[dentro], .085, PASTO, 2, .015)
for q, (x, y, t) in enumerate(((-2.95, -.35, .52), (2.95, -.25, .52), (-1.98, -1.98, .36), (2.05, -1.92, .38))):
    helecho(np.array([x, y, .0]), t, HELECHO, TALLO, 340 + q, 8)
for q, (x, y, t) in enumerate(((-2.35, -1.82, .20), (-2.18, -1.96, .13), (1.42, -2.55, .16), (2.92, -1.28, .18))):
    hongo((x, y, .0), t, SOMBRERO, PIE, 360 + q)
for q, (x, y) in enumerate(((-1.18, -2.62), (-1.36, -2.52), (2.32, -1.75), (2.46, -1.62), (-3.12, -.62), (1.05, -2.70))):
    flor((x, y, .0), .085, PETALO, CENTRO, TALLO, HELECHO, 380 + q, .24, 6)
enredadera((-1.75, -1.72, 1.98), (-1.05, -1.98, 2.12), .22, 400, HOJA_COPA, TALLO)
enredadera((1.72, -1.72, 2.00), (1.05, -1.98, 2.12), .22, 401, HOJA_COPA, TALLO)

# ---------------------------------------------------------------- luz
escena.world.use_nodes = True
mundo = Nodos(escena.world.node_tree)
z = mundo.n('SeparateXYZ', mundo.n('TexCoord', _s=0), _s=2)
cielo = mundo.rampa(mundo.mat('ADD', mundo.mat('MULTIPLY', z, .5), .5), (.0, '#8a8a5a'), (.5, '#e6e6c0'), (1.0, '#d6e6f2'))
s = mundo.t.nodes.new('ShaderNodeOutputWorld')
mundo.t.links.new(mundo.n('Background', cielo, .78), s.inputs[0])
sol = bpy.data.lights.new('sol', 'SUN')
sol.energy, sol.angle, sol.color = 5.0, math.radians(4), rgb('#ffeec6')[:3]
objeto('sol', sol, donde=(0, 0, 10)).rotation_euler = Vector((.48, .62, -.95)).to_track_quat('-Z', 'Y').to_euler()
foco((-5, -8, 5), (0, 0, 1.2), '#fff4dc', 360, 4)
foco((4.5, 6.5, 6), (0, 0, 2), '#ffe6a4', 420, 4)
camara((0, -15.2, 6.2), (0, -.25, 2.17), 66)
alto = ancho
foto(ruta + '.png', ancho, alto, muestras)
foto_lineas(ruta + '.exr', ancho, alto, grupos={'suelo': 900, 'pasto': 901, 'mata': 902, 'hoja de corona': 903, 'vena': 915, **{'teja%d' % q: 920 + q for q in range(7)}, 'helecho': 904, 'petalo': 905, 'hojas': 906,
                                                'hoja de enredadera': 907, 'talla': 908, 'bordado': 909, 'forro': 911, 'entramado': 911,
                                                'nervio': 912, 'hoja de oro': 912, 'costilla': 913, 'farol': 914})
