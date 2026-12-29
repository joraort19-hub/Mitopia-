"""Las ocho piezas de la Copa del Gran Árbol, modeladas como una sola familia.

uso: copa.py <pieza> <salida sin extensión> <lado> <muestras>"""
import sys

from bosque import *

pieza, ruta, lado, muestras = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
escena = limpia()
az = np.random.default_rng(7)

VERDE = ('#a9c24a', '#456a26')
RAIZ = corteza('#9c7048', '#6b4630', '#2c1a14', musgo=.10, escala=2.6, verde=VERDE)
RAIZ_OSCURA = corteza('#a06c42', '#6e462c', '#2e1b12', musgo=.22, escala=2.2, verde=VERDE)
RAMA = corteza('#e0ae62', '#b87c3a', '#6a3d1a', musgo=0, escala=2.6)
ORO = oro('#ffcb4a', '#cf8420', .32, .6, .78)
ORO_VIVO = oro('#ffe07a', '#eaa531', .26, .3, .70)
ORO_VIEJO = oro('#e8a838', '#9a5a1c', .40, .8, .78)
HOJA_V = follaje('#c8e65a', '#6db33a', '#256b2c', .30, .35)
HOJA_T = follaje('#eef58a', '#a9d84a', '#4f9a35', .35, .35)


def gema(claro, medio, hondo, luz=.22):
    def hace(k):
        capa = k.n('LayerWeight', .4, _s=1)
        cara = k.n('Attribute', _p={'attribute_name': 'cara'}, _s=2)
        base = k.mezcla(k.mat('MULTIPLY', capa, .8), k.mezcla(cara, medio, claro), hondo)
        k.sale(k.principal(Base_Color=base, Roughness=.12, Specular_IOR_Level=.5, Coat_Weight=.25, Coat_Roughness=.05, Emission_Color=base, Emission_Strength=luz))
    return material('gema', hace)


VERDE_G, AMBAR, NOCHE = gema('#63e58e', '#0f9148', '#04432a'), gema('#ffa63a', '#c2560a', '#5a2508'), gema('#5aa2ff', '#1547c4', '#0a1a66')


def al_azar(o, desde=0.0, hasta=1.0):
    r = np.random.default_rng(len(o.data.polygons))
    a = o.data.attributes.new('cara', 'FLOAT', 'FACE')
    a.data.foreach_set('value', r.uniform(desde, hasta, len(o.data.polygons)).astype(np.float32))
    return o


def tallada(nombre, contorno, alto, mat, mesa=.55, canto=.10, **mas):
    """Gema con la silueta que se pida: canto, corona de facetas y mesa. Mira hacia +z."""
    p = np.array(contorno, float)
    n = len(p)
    v = np.vstack([np.c_[p, np.full(n, -canto)], np.c_[p, np.zeros(n)], np.c_[p * ((1 + mesa) / 2) * 1.02, np.full(n, alto * .62)], np.c_[p * mesa, np.full(n, alto)], [[0, 0, alto * 1.02]]])
    c = []
    for i in range(n):
        j = (i + 1) % n
        c += [(i, j, n + j, n + i), (n + i, n + j, 2 * n + i), (n + j, 2 * n + j, 2 * n + i), (2 * n + i, 2 * n + j, 3 * n + i), (2 * n + j, 3 * n + j, 3 * n + i), (3 * n + i, 3 * n + j, 4 * n)]
    return al_azar(malla(nombre, v, c, mat, suave=False, **mas))


def cuenco(perfil, mat, gajos=120, estrias=0.0, bultos=0.0, semilla=0, nombre='cuenco'):
    """Torno con corteza o veta: guarda sus coordenadas de madera."""
    p = np.array(perfil, float)
    a = np.linspace(0, TAU, gajos, endpoint=False)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    v, w = [], []
    for (r, z), q in zip(p, s):
        c = np.stack([r * np.cos(a), r * np.sin(a), np.full(gajos, z)], 1)
        f = 1 + (estrias * (np.abs(np.sin(a * 9 + z * 2.4)) ** .6 - .6) + bultos * ondas(c, 1.8, semilla, 3)) * min(1, r / .3)
        v.append(c * np.stack([f, f, np.ones(gajos)], 1))
        w.append(np.stack([np.cos(a) * r, np.sin(a) * r, np.full(gajos, q)], 1))
    i = np.arange(len(p) - 1)[:, None] * gajos + np.arange(gajos)[None]
    j = np.arange(len(p) - 1)[:, None] * gajos + (np.arange(gajos)[None] + 1) % gajos
    return malla_np(nombre, np.concatenate(v), np.stack([i, j, j + gajos, i + gajos], -1).reshape(-1, 4), mat, puntos={'corteza': np.concatenate(w)})


def aro(r, z, g, mat, nombre='aro', **mas):
    return tubo(nombre, [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, TAU, 48, endpoint=False)], g, mat, cerrado=True, **mas)


def hoja_fina(largo, ancho, mat, vena, donde=(0, 0, 0), giro=(0, 0, 0), padre=None, pliega=.16, comba=.12, dientes=True, vena_g=.022, nombre='hoja', nervios=False, tallo=.16, curva=0.0):
    """Hoja con relieve de verdad: nervio al centro, nervaduras, orilla dentada y tallo. Crece hacia +y, su cara es +z.

    ``nervios``: también lleva las nervaduras en relieve, como alambre fino. ``tallo`` y ``curva``: cuánto baja y se dobla el cabo."""
    fino = 3 if largo > .5 else 1
    nt, ns = 90 * fino, 34 * fino
    GAJOS = 7

    def relieve(S, T):
        medio = ancho * np.sin(np.pi * T ** .82) ** .80 * (1 - .25 * T)
        x = S * medio
        if dientes:                                       # la sierra vive en la orilla, no cruza la hoja
            x = x * (1 + .055 * (1 - 2 * ((T * 9) % 1)) * np.sin(np.pi * T) * np.abs(S) ** 8)
        y = T * largo + .10 * largo * np.abs(S) ** 1.5 * np.sin(np.pi * T)
        venas = np.exp(-(((T * GAJOS - np.abs(S) * 1.5) % 1 - .5) / .10) ** 2) * (1 - np.abs(S) ** 3) * np.sin(np.pi * T) ** .5
        z = pliega * np.abs(x) - comba * largo * T ** 2 + .020 * largo * venas - .025 * largo * np.exp(-(S / .10) ** 2) + .03 * largo * np.sin(T * 5) * np.abs(S)
        return np.stack([x, y, z], -1), venas

    S, T = np.meshgrid(np.linspace(-1, 1, ns), np.linspace(0, .985, nt))
    arriba, venas = relieve(S, T)
    arriba = arriba.reshape(-1, 3)
    abajo = arriba - [0, 0, .022 * largo]
    i = (np.arange(nt - 1)[:, None] * ns + np.arange(ns - 1)[None]).ravel()
    c = np.stack([i, i + 1, i + ns + 1, i + ns], 1)
    n = nt * ns
    lados = []
    for q in range(nt - 1):
        lados += [(q * ns, (q + 1) * ns, (q + 1) * ns + n, q * ns + n), ((q + 1) * ns - 1, (q + 1) * ns - 1 + n, (q + 2) * ns - 1 + n, (q + 2) * ns - 1)]
    tono = np.tile((.5 + .28 * venas + .15 * (1 - np.abs(S)) - .16 * T).ravel().clip(0, 1), 2)
    o = malla_np(nombre, np.vstack([arriba, abajo]), np.vstack([c, c[:, ::-1] + n, np.array(lados)]), mat, donde=donde, giro=giro, padre=padre, puntos={'tono': tono})
    for que, tq in (('tallo', np.linspace(-tallo, .12, 9)), ('vena', np.linspace(-.03, .985, 15))):   # el tallo sí lleva contorno
        gruesos = [vena_g * largo * (1.25 - .95 * max(q, 0)) * (min(1, max(0, .12 - q) / .12) if que == 'tallo' else 1) for q in tq]
        tubo('%s %s' % (nombre, que), [(curva * largo * (min(q, 0) / tallo) ** 2, q * largo, -comba * largo * max(q, 0) ** 2 + .012 * largo) for q in tq], gruesos, vena, fino=3, donde=donde, giro=giro, padre=padre)
    if nervios:
        for k in range(GAJOS - 1):
            for lado in (-1, 1):
                sq = np.linspace(.03, .88, 10)
                tt = (k + .5 + 1.5 * sq) / GAJOS
                dentro = tt < .96
                p, _ = relieve(sq[dentro] * lado, tt[dentro])
                if len(p) > 2:
                    tubo(nombre + ' vena', p + [0, 0, .004 * largo], list(vena_g * largo * np.linspace(.55, .16, len(p))), vena, fino=3, donde=donde, giro=giro, padre=padre)
    return o


def mira(donde, hacia, vuelta=0.0):
    """Giro para que +z apunte ``hacia`` y +y quede hacia arriba."""
    z = Vector(hacia).normalized()
    y = Vector((0, 0, 1)) - z * z.z
    y = y.normalized() if y.length > .01 else Vector((0, 1, 0))
    m = Matrix([y.cross(z), y, z]).transposed() @ Matrix.Rotation(vuelta, 3, 'Z')
    return m.to_euler()


def ramita_hojas(p, n, largo, mat, semilla, abre=.9, rumbo=(0, 0, 1)):
    """Ramillete de hojas que nace en ``p``."""
    r = np.random.default_rng(semilla)
    f = Vector(rumbo).normalized()
    for q in range(n):
        lado = Vector((r.uniform(-1, 1), r.uniform(-.6, .1), r.uniform(-.5, .8))).normalized()
        d = (f + lado * abre).normalized()
        cara = Vector((r.uniform(-.4, .4), -1, r.uniform(.1, .7)))
        y = d
        z = (cara - y * cara.dot(y)).normalized()
        m = Matrix([y.cross(z), y, z]).transposed()
        l = largo * r.uniform(.75, 1.2)
        hoja_fina(l, l * .34, mat[q % len(mat)], mat[q % len(mat)], p, m.to_euler(), vena_g=.018, dientes=False)


def estudio(ambiente=.85):
    if not escena.world.node_tree:
        escena.world.use_nodes = True
    k = Nodos(escena.world.node_tree)
    z = k.n('SeparateXYZ', k.n('TexCoord', _s=0), _s=2)
    c = k.rampa(k.mat('ADD', k.mat('MULTIPLY', z, .5), .5), (.0, '#4a2c3c'), (.42, '#a58a6a'), (.62, '#ffeccb'), (1.0, '#ffffff'))
    s = k.t.nodes.new('ShaderNodeOutputWorld')
    k.t.links.new(k.n('Background', c, ambiente), s.inputs[0])


def luces(medio=(0, 0, 1.4), fuerza=1.0):
    x, y, z = medio
    foco((x - 3.6, y - 5.0, z + 4.0), medio, '#fff2dc', 520 * fuerza, 1.6, 2.4)
    foco((x - .6, y - 7.0, z + .2), medio, '#ffe6c8', 90 * fuerza, 3)
    foco((x + 4.0, y + 1.6, z + 1.2), medio, '#c9b2ff', 380 * fuerza, 1.2, 3.5)
    foco((x - 3.8, y + 2.4, z + .2), medio, '#ffe39a', 260 * fuerza, 1, 3.5)
    foco((x, y - 1.5, z + 5.0), medio, '#fff0d0', 120 * fuerza, 1.6)


# ================================================================ las tres copas
def copa_raiz():
    # pie de tierra, piedritas y pasto
    TIERRA = material('tierra', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(), 7, 7, .7), (.3, '#3a2314'), (.55, '#6e4626'), (.75, '#9a6b3c')), Roughness=.95, Normal=k.relieve(k.ruido(k.coord(), 12, 8, .75), .9, .06))))
    cuenco(suaviza([(.01, .40), (.28, .38), (.55, .27), (.76, .12), (.86, .0), (.80, -.08), (.0, -.08)], 6), TIERRA, 90, 0, .05, 3, 'tierra')
    PIEDRITA = piedra('#cfc8ba', '#968f82', '#544e4a', musgo=.05)
    for q in range(17):
        a, r = q / 17 * TAU + az.uniform(-.1, .1), az.uniform(.68, .84)
        g = az.uniform(.07, .14)
        roca((r * math.cos(a), r * math.sin(a), .03 + g * .3), (g, g * .9, g * .72), PIEDRITA, q)
    m = 1500
    a, r = az.uniform(0, TAU, m), az.uniform(.35, .84, m) ** .8
    x, y = r * np.cos(a), r * np.sin(a)
    z = np.interp(r, [.28, .55, .76, .86], [.38, .27, .12, .0])
    e = ondas(np.stack([x, y, z], 1), 2.2, 3, 2) > .12
    pasto('pasto', np.stack([x, y, z - .01], 1)[e], .15, follaje('#d5e66a', '#7fae35', '#35611f', .3, .5), 4, .016)
    # tallo: cuatro raíces trenzadas que se abren al pie y al cuenco
    for q in range(5):
        a0 = q / 5 * TAU + .3
        c = [(.92 * math.cos(a0 - .5), .92 * math.sin(a0 - .5), .03), (.60 * math.cos(a0 - .3), .60 * math.sin(a0 - .3), .26), (.25 * math.cos(a0 + .2), .25 * math.sin(a0 + .2), .48), (.145 * math.cos(a0 + 1.4), .145 * math.sin(a0 + 1.4), .80), (.20 * math.cos(a0 + 2.6), .20 * math.sin(a0 + 2.6), 1.08), (.42 * math.cos(a0 + 3.1), .42 * math.sin(a0 + 3.1), 1.26), (.76 * math.cos(a0 + 3.4), .76 * math.sin(a0 + 3.4), 1.52), (.91 * math.cos(a0 + 3.75), .91 * math.sin(a0 + 3.75), 1.86), (.955 * math.cos(a0 + 4.05), .955 * math.sin(a0 + 4.05), 2.12)]
        tronco(c, [.03, .11, .13, .115, .12, .11, .085, .06, .018], RAIZ, 22, .035, .20, .14, semilla=q)
    cuenco(suaviza([(.05, 1.06), (.34, 1.14), (.62, 1.32), (.82, 1.60), (.90, 1.95), (.92, 2.32), (.86, 2.33), (.82, 1.95), (.70, 1.62), (.40, 1.35), (.0, 1.28)], 8), RAIZ_OSCURA, 140, .05, .035, 5)
    torno('forro', [(.78, 1.80), (.815, 2.10), (.835, 2.32), (.88, 2.33)], corteza('#8a5c3a', '#573625', '#23140f', escala=2.2, musgo=0), 90)
    _borde(.925, 2.30)
    # asas de raíz enredada
    for s in (-1, 1):
        eje = np.array(suaviza([(.72 * s, 0, 1.36), (1.02 * s, 0, 1.18), (1.38 * s, 0, 1.30), (1.53 * s, 0, 1.66), (1.40 * s, 0, 2.02), (1.12 * s, 0, 2.14), (.86 * s, 0, 2.02)], 5))
        rumbo = np.gradient(eje, axis=0)
        costado = np.stack([-rumbo[:, 2], np.zeros(len(eje)), rumbo[:, 0]], 1) / np.linalg.norm(rumbo, axis=1, keepdims=True)
        vuelta = np.linspace(0, 3.2 * math.pi, len(eje))[:, None]
        for h in range(2):                               # dos raíces que se enroscan entre sí
            c = eje + .062 * (costado * np.cos(vuelta + h * math.pi) + np.array([0, 1.0, 0]) * np.sin(vuelta + h * math.pi))
            tronco(list(map(tuple, c)), list(np.linspace(.078, .056, len(c))), RAIZ, 18, .03, .16, .12, semilla=20 + h + 5 * (s > 0))
        # brotes y rulos
        tronco([(1.46 * s, 0, 1.42), (1.66 * s, -.05, 1.34), (1.78 * s, -.07, 1.46), (1.72 * s, -.08, 1.58), (1.63 * s, -.08, 1.53)], [.055, .045, .034, .024, .008], RAIZ, 14, .025, .16, .12, semilla=40 + s)
        tronco([(1.36 * s, 0, 2.04), (1.50 * s, -.04, 2.22), (1.44 * s, -.06, 2.38), (1.32 * s, -.06, 2.34)], [.052, .042, .026, .008], RAIZ, 14, .025, .16, .12, semilla=44 + s)
        ramita_hojas((1.43 * s, -.06, 2.36), 2, .20, [HOJA_T], 50 + s, .8)
        tronco([(1.00 * s, 0, 1.20), (1.12 * s, -.06, 1.00), (1.04 * s, -.08, .86), (.93 * s, -.08, .92)], [.052, .040, .024, .008], RAIZ, 14, .025, .16, .12, semilla=48 + s)
    # hoja de oro al frente
    d = (0, -.96, 1.60)
    g = mira(d, (0, -1, -.32))
    hoja_fina(.56, .20, ORO_VIVO, ORO_VIEJO, d, g, pliega=.10, comba=.02)


def _borde(r, z, mat=None, hojitas=True):
    """Aro de oro con hojitas en relieve."""
    m = mat or ORO
    torno('borde', suaviza([(r - .07, z - .10), (r + .02, z - .12), (r + .045, z - .08), (r + .03, z - .04), (r + .03, z + .04), (r + .055, z + .075), (r + .02, z + .11), (r - .06, z + .10), (r - .075, z + .02)], 5), m, 140)
    n = 22 if hojitas else 0
    for q in range(n):
        a = q / n * TAU
        if math.sin(a) > .4:                              # las de atrás no se ven y asomarían por el borde
            continue
        for s in (-1, 1):
            b = a + s * .055
            d = ((r + .052) * math.cos(b), (r + .052) * math.sin(b), z - .03)
            hojas('hojita de oro', [d], [[-s * math.sin(b) + .25 * math.cos(b), s * math.cos(b) + .25 * math.sin(b), .75]], [[math.cos(b), math.sin(b), 0]], .125, .090, ORO_VIEJO)


def copa_rama():
    MADERA = material('madera', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.mat('ADD', k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.mat('ADD', k.n('SeparateXYZ', k.coord(), _s=2), k.mat('MULTIPLY', k.ruido(k.coord(), 1.6, 4), .5)), 42.0)), .16), k.ruido(k.coord(escala=(2, 2, 9)), 2.4, 6)), (.25, '#b97a34'), (.5, '#e5ae5c'), (.75, '#ffdc98')), Roughness=.36, Coat_Weight=.4, Coat_Roughness=.15)))
    ANILLOS = material('anillos', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.mat('ADD', k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.mat('ADD', k.n('VectorMath', k.coord(escala=(1, 1, 0)), _p={'operation': 'LENGTH'}, _s=1), k.mat('MULTIPLY', k.ruido(k.coord(), 2, 4), .12)), 62.0)), .2), k.ruido(k.coord(), 5, 5)), (.25, '#b07a3c'), (.5, '#e2b06a'), (.75, '#f7d9a0')), Roughness=.6)))
    # tronco cortado
    cuenco([(.80, -.08), (.84, 0), (.80, .10), (.76, .20), (.765, .30), (.74, .335), (.70, .345)], corteza('#a87a4c', '#74502f', '#38220f', musgo=.18, escala=2.4, verde=VERDE), 110, .09, .06, 8, 'tronco')
    torno('corte', [(0, .345), (.3, .347), (.70, .345)], ANILLOS, 90)
    for q in range(6):
        a = q / 6 * TAU + .35
        tronco([(.70 * math.cos(a), .70 * math.sin(a), .18), (.88 * math.cos(a), .88 * math.sin(a), .06), (1.06 * math.cos(a + .1), 1.06 * math.sin(a + .1), -.07)], [.13, .11, .03], corteza('#a87a4c', '#74502f', '#38220f', musgo=.12, escala=2.4, verde=VERDE), 18, .035, .2, .16, semilla=q + 60)
    cuenco(suaviza([(.0, .33), (.40, .345), (.42, .40), (.24, .50), (.15, .66), (.135, .82), (.21, .92), (.23, .98), (.16, 1.04), (.30, 1.12), (.60, 1.28), (.82, 1.56), (.91, 1.92), (.93, 2.32), (.87, 2.33), (.83, 1.95), (.70, 1.62), (.40, 1.36), (.0, 1.28)], 7), MADERA, 140, 0, .006, 5)
    aro(.235, .95, .035, ORO)
    aro(.41, .375, .03, ORO)
    _borde(.93, 2.30)
    for s in (-1, 1):
        c = [(.60 * s, 0, 1.30), (.98 * s, -.02, 1.14), (1.36 * s, 0, 1.28), (1.50 * s, .02, 1.66), (1.40 * s, 0, 2.04), (1.52 * s, -.02, 2.36), (1.70 * s, -.02, 2.58)]
        tronco(c, [.09, .105, .10, .09, .075, .05, .015], RAMA, 20, .03, .14, .10, semilla=70 + s)
        tronco([(1.44 * s, 0, 1.94), (1.24 * s, -.03, 2.12), (1.02 * s, -.02, 2.12), (.90 * s, 0, 2.02)], [.07, .062, .055, .05], RAMA, 16, .03, .14, .10, semilla=74 + s)
        tronco([(1.48 * s, 0, 1.58), (1.68 * s, -.05, 1.70), (1.80 * s, -.06, 1.88)], [.05, .036, .010], RAMA, 14, .03, .14, .10, semilla=78 + s)
        tronco([(1.30 * s, 0, 1.24), (1.50 * s, -.05, 1.12), (1.66 * s, -.06, 1.16)], [.05, .034, .010], RAMA, 14, .03, .14, .10, semilla=82 + s)
        for q, (p, n, l, rr) in enumerate((((1.69 * s, -.02, 2.56), 4, .34, (.5 * s, 0, 1)), ((1.79 * s, -.06, 1.86), 3, .30, (.8 * s, 0, .8)), ((1.65 * s, -.06, 1.16), 3, .28, (1 * s, 0, .1)), ((1.45 * s, -.05, 2.16), 2, .27, (.9 * s, 0, .3)), ((1.02 * s, -.08, 1.15), 2, .25, (.2 * s, 0, -1)))):
            ramita_hojas(p, n, l, [HOJA_V, HOJA_T, HOJA_V], 90 + q + 10 * (s > 0), .75, rr)
    # la gema verde en su engaste de hojas
    d = Vector((0, -.90, 1.74))
    g = mira(d, (0, -1, -.24))
    base = bpy.data.objects.new('engaste', None)
    escena.collection.objects.link(base)
    base.location, base.rotation_euler = d, g
    t = np.linspace(0, TAU, 10, endpoint=False) + TAU / 20
    tallada('gema', np.stack([.21 * np.cos(t), .26 * np.sin(t)], 1), .12, VERDE_G, padre=base)
    for r, w, z in ((1.12, .032, .0), (1.30, .020, -.015)):
        tubo('engaste', [(.21 * r * math.cos(a), .26 * r * math.sin(a), z) for a in np.linspace(0, TAU, 24, endpoint=False)], w, ORO_VIVO, cerrado=True, padre=base)
    for a in np.linspace(0, TAU, 8, endpoint=False) + TAU / 16:
        hoja_fina(.20, .062, ORO_VIVO, ORO_VIEJO, (.25 * math.cos(a), .31 * math.sin(a), -.02), (0, 0, a - math.pi / 2), padre=base, dientes=False, comba=.10)


def estrella(r, hueco=.46, puntas=5):
    a = np.linspace(0, TAU, puntas * 2, endpoint=False) + TAU / 4
    f = np.where(np.arange(puntas * 2) % 2 == 0, r, r * hueco)
    return np.stack([f * np.cos(a), f * np.sin(a)], 1)


def copa_estrella():
    PULIDO = oro('#ffd75e', '#e39a2a', .20, .25, .80)
    # pie de cristal azul noche
    def _noche(k):
        capa, cara = k.n('LayerWeight', .4, _s=1), k.n('Attribute', _p={'attribute_name': 'cara'}, _s=2)
        cielo = k.rampa(k.n('TexVoronoi', Vector=k.coord(escala=(7, 7, 7)), Scale=1.0), (.0, '#ffffff'), (.05, '#cfe0ff'), (.10, '#000000'))
        base = k.mezcla(k.mat('MULTIPLY', capa, .7), k.mezcla(cara, '#0a1658', '#2a4fc0'), '#6f98f5')
        k.sale(k.principal(Base_Color=base, Roughness=.12, Specular_IOR_Level=.5, Coat_Weight=.25, Coat_Roughness=.05, Emission_Color=k.mezcla(1.0, k.mezcla(.72, base, '#000000'), cielo, 'ADD'), Emission_Strength=.55))
    NOCHE_P = material('noche', _noche)
    al_azar(torno('pie de cristal', [(.0, -.08), (.78, -.08), (.86, .02), (.78, .16), (.52, .34), (.30, .44), (.0, .44)], NOCHE_P, 14, False))
    aro(.80, -.065, .035, PULIDO)
    aro(.31, .44, .035, PULIDO)
    torno('copa', suaviza([(.0, .43), (.30, .44), (.20, .54), (.13, .70), (.125, .82), (.22, .90), (.24, .97), (.15, 1.04), (.30, 1.12), (.60, 1.28), (.82, 1.56), (.91, 1.92), (.93, 2.32), (.87, 2.33), (.83, 1.95), (.70, 1.62), (.40, 1.36), (.0, 1.28)], 8), PULIDO, 160)
    for q in range(16):                                  # gajos labrados abajo del cuenco
        a = q / 16 * TAU
        tubo('gajo', [(r * math.cos(a), r * math.sin(a), z) for r, z in ((.27, 1.075), (.48, 1.165), (.685, 1.32), (.825, 1.51))], [.014, .034, .034, .010], ORO_VIVO, fino=3)
    aro(.835, 1.585, .018, ORO_VIVO)
    aro(.885, 1.76 + .30, .014, ORO_VIVO)
    _borde(.93, 2.30, ORO_VIVO, False)
    for q in range(9):                                    # hojas de oro que asoman del borde
        a = -math.pi / 2 + (q - 4) * .385
        d = Vector((.97 * math.cos(a), .97 * math.sin(a), 2.28))
        g = mira(d, (math.cos(a), math.sin(a), .45), (q % 2 - .5) * .3)
        hoja_fina(.34, .115, ORO, ORO_VIEJO, d, g, pliega=.2, comba=-.05, dientes=False)
    for s in (-1, 1):
        c = [(.60 * s, 0, 1.30), (.98 * s, -.02, 1.12), (1.38 * s, 0, 1.26), (1.55 * s, .02, 1.66), (1.42 * s, 0, 2.02), (1.12 * s, -.02, 2.10), (.88 * s, 0, 2.00)]
        tronco(c, [.08, .095, .095, .088, .078, .066, .05], PULIDO, 20, .03, .10, .08, semilla=100 + s)
        for q, (p, l, a) in enumerate((((1.53 * s, -.04, 1.86), .36, -.35 * s), ((1.60 * s, -.04, 1.60), .32, -1.0 * s), ((1.45 * s, -.04, 1.32), .30, -1.75 * s), ((1.33 * s, -.04, 2.08), .34, .15 * s), ((1.20 * s, -.04, 1.14), .26, -2.5 * s))):
            hoja_fina(l, l * .32, ORO_VIVO if q % 2 else ORO, ORO_VIEJO, p, mira(p, (.1 * s, -1, .15), a), dientes=False, comba=.05)
    # la luna grabada
    a = np.linspace(-2.25, 2.25, 30)
    fuera = np.stack([.20 * np.cos(a + math.pi), .20 * np.sin(a + math.pi)], 1)
    dentro = np.stack([.085 + .155 * np.cos(np.linspace(2.45, -2.45, 30) + math.pi), .155 * np.sin(np.linspace(2.45, -2.45, 30) + math.pi)], 1)
    luna = np.vstack([fuera, dentro])
    d = Vector((.02, -.915, 1.80))
    o = silueta('luna', [tuple(p) for p in luna], .02, ORO_VIEJO, .012, plano='xy', donde=d, giro=mira(d, (0, -1, -.16)))
    for x, z, r in ((.085, 1.80, .062),):
        dd = Vector((x, -.905, z))
        tallada('estrellita', estrella(r, .42, 4), .015, ORO_VIEJO, donde=dd, giro=mira(dd, (.1, -1, -.16)))
    # la estrella luminosa que nace de la copa
    LUZ = material('estrella', lambda k: k.sale(k.principal(Base_Color=k.mezcla(k.n('Attribute', _p={'attribute_name': 'cara'}, _s=2), '#a87400', '#d9a400'), Roughness=.42, Specular_IOR_Level=.25, Emission_Color=k.mezcla(k.n('Attribute', _p={'attribute_name': 'cara'}, _s=2), '#ffb000', '#ffe030'), Emission_Strength=.30)))
    e = estrella(.62, .47)
    n = len(e)
    v = np.vstack([np.c_[e, np.zeros(n)], [[0, 0, .20], [0, 0, -.20]]])
    o = malla('estrella', v, [(i, (i + 1) % n, n) for i in range(n)] + [((i + 1) % n, i, n + 1) for i in range(n)], LUZ, suave=False, donde=(0, -.10, 2.92), giro=(math.pi / 2, 0, 0))
    al_azar(o)
    modifica(o, 'BEVEL', width=.018, segments=2)
    d = bpy.data.lights.new('brillo', 'POINT')
    d.energy, d.color, d.shadow_soft_size = 11, rgb('#ffe27a')[:3], .3
    objeto('brillo', d, donde=(0, -.5, 2.7))


# ================================================================ corona
def corona():
    n, R = 130, 1.12
    a = np.linspace(0, TAU, n, endpoint=False)
    for h in range(3):                                    # tres ramas trenzadas
        f = h / 3 * TAU
        c = [((R + .075 * math.cos(9 * t + f)) * math.cos(t), (R + .075 * math.cos(9 * t + f)) * math.sin(t), .12 + .10 * math.sin(9 * t + f)) for t in a]
        tronco(c + c[:2], [.066] * (n + 2), ORO if h else ORO_VIVO, 14, .03, .12, .08, semilla=h)
    # picos: ramas que suben, se cruzan y rematan en rulo
    for q in range(9):
        t = -math.pi / 2 + q / 9 * TAU
        alto = 1.12 if q == 0 else (.92 if q in (1, 8) else .78)
        for s in (-1, 1):
            p = lambda dt, z, r=0: ((R + r) * math.cos(t + dt * s), (R + r) * math.sin(t + dt * s), z)
            tronco([p(.40, .18), p(.30, .20 + alto * .26, .05), p(.13, .20 + alto * .55, .05), p(.03, .20 + alto * .82, .04), p(-.03, .20 + alto, .02)], [.052, .050, .044, .034, .012], ORO if s > 0 else ORO_VIVO, 14, .03, .12, .08, semilla=10 + q * 2 + (s > 0))
        d = Vector(((R + .03) * math.cos(t), (R + .03) * math.sin(t), .20 + alto * .96))
        fuera = (math.cos(t), math.sin(t), .10)
        hoja_fina(.34, .115, ORO_VIVO, ORO_VIEJO, d, mira(d, fuera), dientes=False, comba=.06)
        for s in (-1, 1):
            d = Vector(((R + .10) * math.cos(t + .16 * s), (R + .10) * math.sin(t + .16 * s), .20 + alto * .52))
            hoja_fina(.30, .105, HOJA_V if (q + (s > 0)) % 2 else HOJA_T, HOJA_T, d, mira(d, fuera, -.75 * s), dientes=False, comba=.10)
    for q in range(20):                                   # hojas en la banda
        t = -math.pi / 2 + (q + .5) / 20 * TAU
        s = 1 if q % 2 else -1
        d = Vector(((R + .185) * math.cos(t), (R + .185) * math.sin(t), .12))
        hoja_fina(.25, .085, [HOJA_V, ORO_VIVO, HOJA_T, ORO][q % 4], ORO_VIEJO if q % 2 else HOJA_T, d, mira(d, (math.cos(t), math.sin(t), .25), (1.25 if q < 10 else -1.25) * (1 if q % 2 else .8)), dientes=False, comba=.08)
    # las tres joyas: ámbar, estrella azul y verde
    def joya(t, forma, mat, z, alto, escala=1.0):
        d = Vector(((R + .20) * math.cos(t), (R + .20) * math.sin(t), z))
        base = bpy.data.objects.new('joya', None)
        escena.collection.objects.link(base)
        base.location, base.rotation_euler = d, mira(d, (math.cos(t), math.sin(t), .12))
        p = np.array(forma)
        torno('asiento', [(0, -.10), (np.abs(p).max() * 1.02, -.10), (np.abs(p).max() * .9, -.02), (0, -.02)], ORO_VIEJO, 40, padre=base)
        tallada('gema', p, alto, mat, padre=base)
        q = np.vstack([p, p[:1]]) * 1.10
        tubo('engaste', [(x, y, -.005) for x, y in np.repeat(q[:-1], 2, 0)], .026, ORO_VIVO, cerrado=True, vueltas=4, padre=base)
    t = np.linspace(0, TAU, 10, endpoint=False) + TAU / 20
    ov = np.stack([.17 * np.cos(t), .21 * np.sin(t)], 1)
    joya(-math.pi / 2 - .70, ov, AMBAR, .22, .10)
    joya(-math.pi / 2 + .70, ov, VERDE_G, .22, .10)
    joya(-math.pi / 2, estrella(.31, .50), NOCHE, .34, .12)


# ================================================================ emblema
def naipe(color, borde, giro, z, x):
    """Carta de madera con su cara de color, orilla de oro y hojas en las esquinas."""
    base = bpy.data.objects.new('naipe', None)
    escena.collection.objects.link(base)
    base.location, base.rotation_euler = (x, z, 0), (math.pi / 2, 0, 0)
    base.rotation_euler = (Matrix.Rotation(math.pi / 2, 3, 'X') @ Matrix.Rotation(giro, 3, 'Z')).to_euler()
    def placa(w, h, r):
        p = []
        for sx, sy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
            p += [(sx * (w - r) + r * math.cos(q), sy * (h - r) + r * math.sin(q)) for q in np.radians(np.linspace(a0, a0 + 90, 7))]
        return p
    MADERA = material('madera', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.ruido(k.coord(escala=(9, 1.2, 9)), 2.6, 7, .6, .6), (.3, '#c08a4c'), (.5, '#e6bb7c'), (.72, '#fbe0ae')), Roughness=.45, Normal=k.relieve(k.ruido(k.coord(escala=(14, 1.5, 9)), 3, 5), .25, .02))))
    CARA = material('cara', lambda k: k.sale(k.principal(Base_Color=k.mezcla(k.rampa(k.ruido(k.coord(escala=(9, 1.2, 9)), 2.6, 7, .6, .6), (.3, .55), (.7, 0.0)), color[0], color[1]), Roughness=.62, Specular_IOR_Level=.3)))
    silueta('placa', placa(.62, .92, .13), .045, MADERA, .022, plano='xy', padre=base)
    silueta('cara', placa(.50, .80, .08), .012, CARA, .006, plano='xy', donde=(0, 0, .062), padre=base)
    p = placa(.50, .80, .08)
    tubo('filete', [(*q, .078) for q in p], .016, ORO_VIVO, cerrado=True, fino=3, vueltas=3, padre=base)
    p = placa(.43, .73, .05)
    tubo('filete fino', [(*q, .076) for q in p], .007, ORO, cerrado=True, fino=2, vueltas=3, padre=base)
    for sx, sy in ((-1, 1), (1, -1), (1, 1), (-1, -1)):
        for q in (.35, 1.2):
            hojas('hojita de oro', [[sx * .37, sy * .67, .08]], [[-sx * math.cos(q), -sy * math.sin(q), .08]], [[0, 0, 1]], .17, .11, ORO_VIVO, padre=base)
    return base


def emblema():
    naipe(('#2f8f52', '#0f4a2c'), 0, math.radians(31), .16, -.40)
    naipe(('#b13048', '#5a0f24'), 0, math.radians(-31), -.02, .40)
    # la raíz que abraza: dos brazos que suben y tres puntas abajo
    for s in (-1, 1):
        tronco([(0, -.10, -1.14), (.34 * s, -.16, -1.10), (.78 * s, -.20, -.88), (1.10 * s, -.18, -.48), (1.22 * s, -.12, .02), (1.14 * s, -.16, .46), (.90 * s, -.24, .70), (.70 * s, -.27, .62), (.74 * s, -.28, .46), (.86 * s, -.28, .48)], [.17, .19, .175, .16, .14, .115, .085, .06, .04, .014], RAIZ, 26, .03, .2, .14, semilla=3 + s)
        tronco([(0, -.02, -1.22), (.40 * s, -.05, -1.24), (.84 * s, -.06, -1.06), (1.18 * s, -.04, -.66), (1.35 * s, 0, -.22), (1.37 * s, 0, .12), (1.27 * s, -.02, .28)], [.10, .12, .11, .095, .07, .045, .012], RAIZ, 20, .03, .2, .14, semilla=13 + s)
        tronco([(.20 * s, -.10, -1.10), (.42 * s, -.14, -1.32), (.60 * s, -.12, -1.52), (.70 * s, -.10, -1.70)], [.12, .11, .075, .012], RAIZ, 20, .03, .2, .14, semilla=23 + s)
        tronco([(1.18 * s, -.14, .20), (1.36 * s, -.18, .40), (1.40 * s, -.2, .60)], [.06, .045, .010], RAIZ, 14, .03, .15, .1, semilla=33 + s)
        ramita_hojas((1.40 * s, -.2, .58), 3, .30, [HOJA_V, HOJA_T], 35 + s, .75, (.3 * s, 0, 1))
        ramita_hojas((1.34 * s, -.12, -.30), 2, .26, [HOJA_T, HOJA_V], 45 + s, .6, (1 * s, 0, .3))
    tronco([(0, -.14, -1.02), (.02, -.18, -1.34), (-.02, -.16, -1.62), (.0, -.12, -1.90)], [.16, .14, .09, .012], RAIZ, 22, .03, .2, .14, semilla=43)
    d = Vector((.0, -.40, -.86))
    hoja_fina(1.74, .52, ORO_VIVO, ORO_VIEJO, d, mira(d, (0, -1, .06), .0), pliega=.24, comba=.03, vena_g=.016, nervios=True)


# ================================================================ banderín
def _moño(x0, y, z0, lado, mat):
    """Media vuelta de un moño de listón: el lazo con sus pliegues, el hueco que deja ver el revés y la punta en V."""
    def rejilla(nombre, punto, nu, nw, grosor=0.0):
        v = np.array([punto(i / nu, -1 + 2 * j / nw) for i in range(nu + 1) for j in range(nw + 1)])
        i = (np.arange(nu)[:, None] * (nw + 1) + np.arange(nw)[None]).ravel()
        c = np.stack([i, i + nw + 1, i + nw + 2, i + 1], 1)
        o = malla_np(nombre, v, c[:, ::-1] if lado < 0 else c, mat)
        if grosor:
            modifica(o, 'SOLIDIFY', thickness=grosor)

    def lazo(u, w):
        alto = (.05 + .20 * math.sin(math.pi * .60 * u ** 1.1) ** 1.3) * math.sqrt(1 - .94 * (max(0, u - .62) / .38) ** 2.6)
        pliegue = .030 * math.cos(w * math.pi * 2.5 + .4) * (1 - u) ** 1.1 * min(1, u * 6)
        redondo = math.sqrt(max(0, 1 - abs(w) ** 2.6))
        lleno = (.05 + .10 * math.sin(math.pi * u ** .8)) * redondo
        return (x0 + lado * .53 * u, y - .05 - lleno - pliegue, z0 + .05 * u + w * alto + .05 * u * u)

    def punta(u, w):
        largo = u * (1 - .13 * (1 - abs(w)))
        cx = x0 + lado * (.05 + .30 * largo - .07 * math.sin(largo * 5.2))
        cz = z0 - .04 - .60 * largo
        ancho = .035 + .085 * min(1, largo * 1.5)
        return (cx + w * ancho * .92, y - .03 - .035 * math.cos(w * 2.6) * (1 - .4 * u) - .03 * math.sin(largo * 6), cz + lado * w * ancho * .38)

    rejilla('punta', punta, 40, 14, .014)
    rejilla('lazo', lazo, 48, 40)


def banderin():
    TELA = material('tela', lambda k: k.sale(k.principal(Base_Color=k.mezcla(k.rampa(k.ruido(k.coord(), 3, 5), (.3, .4), (.7, 0.0)), '#2a8a4c', '#0f4a2c'), Roughness=.75, Sheen_Weight=.6, Sheen_Tint='#9fe0a8', Normal=k.relieve(k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', k.coord(), _s=0), 170.0)), k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', k.coord(), _s=2), 170.0))), .25, .01))))
    tronco([(-1.22, .05, -1.42), (-1.17, .05, -.7), (-1.23, .05, .1), (-1.16, .05, 1.0), (-1.20, .05, 1.72)], [.075, .078, .072, .068, .05], RAIZ, 24, .03, .16, .12, semilla=1)
    tronco([(-1.18, .04, 1.30), (-1.34, .02, 1.52), (-1.40, .0, 1.72)], [.045, .032, .008], RAIZ, 14, .03, .14, .1, semilla=2)
    ramita_hojas((-1.40, 0, 1.70), 3, .26, [HOJA_V, HOJA_T], 3, .75)
    ramita_hojas((-1.20, 0, 1.70), 3, .30, [HOJA_T, HOJA_V], 5, .7)
    LARGO, ALTO = 2.52, 1.62
    def punto(u, w, fuera=0.0):
        """u: del asta a la punta; w: −1..1 de abajo a arriba."""
        x = -1.13 + LARGO * u
        z = .28 + w * ALTO / 2 * (1 - u) * .985 + .10 * math.sin(u * 3.0) * u - .16 * u * u + .015 * w
        y = .20 * math.sin(u * 5.4 + .4 * w) * u ** .7 - .10 * u + .05 * math.sin(u * 11 + 2 * w) * u
        return Vector((x, y - fuera, z))
    nu, nw = 120, 40
    v = [punto(i / nu, -1 + 2 * j / nw) for i in range(nu + 1) for j in range(nw + 1)]
    i = (np.arange(nu)[:, None] * (nw + 1) + np.arange(nw)[None]).ravel()
    o = malla_np('tela', np.array(v), np.stack([i, i + nw + 1, i + nw + 2, i + 1], 1), TELA)
    modifica(o, 'SOLIDIFY', thickness=.035)
    borde = [punto(u, 1) for u in np.linspace(0, 1, 40)] + [punto(u, -1) for u in np.linspace(1, 0, 40)][1:]
    tubo('orilla', borde, .045, ORO_VIVO, cerrado=True, fino=4, vueltas=3)
    for q, s in ((.80, 1), (.80, -1)):                    # puntada dorada
        for u in np.linspace(.05, .80, 26):
            a, b = punto(u, s * q, .03), punto(u + .017, s * q, .03)
            tubo('puntada', [a, (a + b) / 2 - Vector((0, .008, 0)), b], .011, ORO_VIVO, fino=2, vueltas=3)
    for w in np.linspace(-.72, .72, 13):
        a, b = punto(.055, w - .025, .03), punto(.055, w + .03, .03)
        tubo('puntada', [a, (a + b) / 2, b], .011, ORO_VIVO, fino=2, vueltas=3)
    # la hoja bordada sigue la tela
    h = hoja_fina(1.05, .30, oro('#ffd766', '#c8821f', .42, .9), ORO_VIEJO, (0, 0, 0), pliega=.05, comba=.0, nombre='bordado')
    piezas = [h, a_malla(bpy.data.objects['bordado vena']), a_malla(bpy.data.objects['bordado tallo'])]
    for p in piezas:
        co = np.empty(len(p.data.vertices) * 3)
        p.data.vertices.foreach_get('co', co)
        nuevo = []
        for x, y, z in co.reshape(-1, 3):
            u = .13 + (y * .94 + x * .12) / LARGO
            nuevo.append(punto(u, (x * .99 - y * .12 + .05) * 2 / (ALTO * max(.12, 1 - u)), .045 + z * .55))
        p.data.vertices.foreach_set('co', np.array(nuevo).ravel())
        p.data.update()
    if h.data.polygons[0].normal.y > 0:
        h.data.flip_normals()
    # amarres al asta
    for w in (-.86, -.3, .3, .86):
        z = .28 + w * ALTO / 2
        tubo('amarre', [(-1.20 + .13 * math.cos(t), .05 + .13 * math.sin(t), z) for t in np.linspace(0, TAU, 16, endpoint=False)], .024, ORO, cerrado=True, fino=3)
    # borla en la punta
    def borla(d, l, semilla):
        r = np.random.default_rng(semilla)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=.085, location=d)
        o = bpy.context.object
        o.data.materials.append(ORO_VIVO)
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
        tubo('cuello', [(d[0] + .062 * math.cos(t), d[1] + .062 * math.sin(t), d[2] - .085) for t in np.linspace(0, TAU, 14, endpoint=False)], .022, ORO_VIEJO, cerrado=True, fino=3)
        for q in range(46):
            t, k = r.uniform(0, TAU), r.uniform(.2, 1) ** .5
            x, y = math.cos(t) * k, math.sin(t) * k
            tubo('hilo', [(d[0] + .05 * x, d[1] + .05 * y, d[2] - .08), (d[0] + .10 * x, d[1] + .10 * y, d[2] - .08 - l * .5), (d[0] + .125 * x + .03, d[1] + .12 * y, d[2] - .08 - l * r.uniform(.9, 1.04))], [.015, .016, .012], ORO, fino=2, vueltas=4)
    p = punto(1, 0)
    borla((p.x + .06, p.y - .02, p.z - .06), .40, 1)
    # nudo de listón granate
    LISTON = material('liston', lambda k: k.sale(k.principal(Base_Color=k.mezcla(k.rampa(k.ruido(k.coord(), 4, 3), (.3, .35), (.7, 0.0)), '#c22f4c', '#5f1024'), Roughness=.38, Sheen_Weight=.3, Coat_Weight=.2)))
    y, z0 = -.10, 1.26
    for s in (-1, 1):
        _moño(-1.18, y, z0, s, LISTON)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=.085, location=(-1.18, y - .07, z0))
    o = bpy.context.object
    o.name, o.scale = 'nudo', (1.0, .7, 1.1)
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    o.data.materials.append(LISTON)


# ================================================================ hoja y reverso
def hoja():
    d = Vector((-.42, 0, -.92))
    hoja_fina(2.30, .84, ORO_VIVO, ORO_VIEJO, d, mira(d, (0, -1, .10), math.radians(-22)), pliega=.34, comba=.02, vena_g=.024, nervios=True, tallo=.26, curva=-.07)


def reverso():
    """Relieve visto de frente, simétrico al girarlo media vuelta. Lienzo de 5 × 7."""
    W, H = 2.5, 3.5
    FONDO = material('fondo', lambda k: k.sale(k.principal(Base_Color=k.mezcla(k.rampa(k.ruido(k.coord(), 1.3, 6), (.35, 0.0), (.68, 1.0)), '#0d3b2c', '#1f6a48'), Roughness=.6, Normal=k.relieve(k.ruido(k.coord(), 9, 6), .3, .03))))
    MADERA = corteza('#b88650', '#7f5430', '#3a2114', musgo=0, escala=1.3)
    malla('fondo', [(-3, 0, -4), (3, 0, -4), (3, 0, 4), (-3, 0, 4)], [(0, 1, 2, 3)], FONDO)
    gira = lambda p, s: [(x * s, y, z * s) for x, y, z in p]
    # orilla de madera tallada: cuatro largueros anchos
    for s in (-1, 1):
        for desde, hasta in (((-W - .3, -.10, H - .16), (W + .3, -.10, H - .16)), ((W - .16, -.10, -H - .3), (W - .16, -.10, H + .3))):
            a, b = np.array(desde), np.array(hasta)
            tronco(gira([tuple(a + (b - a) * t) for t in np.linspace(0, 1, 9)], s), [.30] * 9, MADERA, 30, .05, .10, .05, semilla=4 if s > 0 else 5)
        # filetes de oro
    for d, g in ((.50, .035), (.62, .014)):
        w, h = W - d, H - d
        esq = .22
        p = []
        for sx, sz, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
            p += [(sx * (w - esq) + esq * math.cos(q), -.10, sz * (h - esq) + esq * math.sin(q)) for q in np.radians(np.linspace(a0, a0 + 90, 7))]
        tubo('filete', p, g, ORO_VIVO, cerrado=True, fino=4, vueltas=4)
    # hojitas en la orilla
    for s in (-1, 1):
        for q in range(12):
            z = -H + .62 + q * (2 * H - 1.24) / 11
            x = (W - .245) * s
            hoja_fina(.34, .11, ORO if q % 2 else ORO_VIVO, ORO_VIEJO, (x, -.42, (z - .15) * s), mira((0, 0, 0), (0, -1, 0), (.45 if q % 2 else -.45) + (math.pi if s < 0 else 0)), dientes=False, comba=.02)
        for q in range(8):
            x = -W + .62 + q * (2 * W - 1.24) / 7
            hoja_fina(.34, .11, ORO if q % 2 else ORO_VIVO, ORO_VIEJO, ((x + .15) * s, -.42, (H - .235) * s), mira((0, 0, 0), (0, -1, 0), math.pi / 2 + (.45 if q % 2 else -.45) + (math.pi if s < 0 else 0)), dientes=False, comba=.02)
        for sx in (-1, 1):                                # esquineros
            tallada('gema', estrella(.17, .5, 4), .08, VERDE_G, donde=((W - .24) * sx * s, -.42, (H - .24) * s), giro=(math.pi / 2, 0, 0))
    # espirales de raíz de oro
    def espiral(cx, cz, r0, a0, vueltas, sentido, desde):
        p = [desde] if desde else []
        for t in np.linspace(0, 1, 26):
            r = r0 * (1 - t) ** .85 + .03
            a = a0 + sentido * TAU * vueltas * t
            p.append((cx + r * math.cos(a), cz + r * math.sin(a)))
        return p
    def raiz(p, g0, g1=.012, y=-.06, m=ORO):
        p = np.array(p)
        n = len(p)
        for s in (-1, 1):
            tronco([(x * s, y - .03 * math.sin(i * .7), z * s) for i, (x, z) in enumerate(p)], [g0 + (g1 - g0) * (i / (n - 1)) for i in range(n)], m, 14, .03, .14, .08, semilla=7)
    raiz([(0, .5), (.14, 1.05)] + espiral(.98, 1.62, .56, math.pi, 1.55, -1, None), .10)
    raiz([(0, .5), (-.15, 1.10), (-.34, 1.68)] + espiral(-.92, 2.22, .50, 0, 1.45, 1, None), .09)
    raiz([(.45, .35), (.92, .50)] + espiral(1.38, .12, .38, math.pi / 2, 1.4, -1, None), .08)
    raiz([(-.45, .35), (-.74, .66)] + espiral(-1.28, .76, .36, math.pi / 5, 1.35, 1, None), .075)
    raiz([(.17, 1.25), (.24, 1.85)] + espiral(.62, 2.45, .38, math.pi, 1.3, -1, None), .06)
    for x, z, g, l in ((.50, 1.12, -1.1, .34), (.10, 1.75, .35, .32), (-.62, 1.52, .9, .34), (1.62, 1.86, -.9, .32), (-1.48, 2.52, .8, .32), (1.08, .92, -.35, .32), (-.95, 1.35, .6, .32), (-1.62, 1.32, .5, .30), (1.55, 1.05, -.5, .30), (.02, 2.62, .2, .30), (1.12, 2.62, -1.0, .30), (-1.66, 1.85, .4, .30), (1.76, .55, -.2, .28), (-1.72, .62, .3, .28), (-.35, 2.70, .9, .28)):
        for s in (-1, 1):
            hoja_fina(l, l * .34, ORO_VIVO, ORO_VIEJO, (x * s, -.12, z * s), mira((0, 0, 0), (0, -1, .1), g + (math.pi if s < 0 else 0)), dientes=False, comba=.03)
    # medallón de madera con dos hojas de oro, cabeza con pie
    def disco(r, z0, z1, mat, nombre):
        torno(nombre, [(0, z1), (r * .92, z1), (r, z1 - .03), (r, z0)][::-1], mat, 96, giro=(math.pi / 2, 0, 0))
    disco(.92, 0, .12, MADERA, 'medallon')
    ANILLOS = material('anillos', lambda k: k.sale(k.principal(Base_Color=k.rampa(k.mat('ADD', k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.mat('ADD', k.n('VectorMath', k.coord(escala=(1, 1, 0)), _p={'operation': 'LENGTH'}, _s=1), k.mat('MULTIPLY', k.ruido(k.coord(), 2, 4), .12)), 48.0)), .2), k.ruido(k.coord(), 5, 5)), (.25, '#80502a'), (.5, '#b67c42'), (.75, '#dcae6c')), Roughness=.6)))
    disco(.80, .1, .17, ANILLOS, 'corte')
    for r, g in ((.90, .055), (.78, .022)):
        tubo('aro', [(r * math.cos(a), -.17, r * math.sin(a)) for a in np.linspace(0, TAU, 40, endpoint=False)], g, ORO_VIVO, cerrado=True)
    for q in range(24):
        a = q / 24 * TAU
        hojas('hojita de oro', [[.96 * math.cos(a), -.10, .96 * math.sin(a)]], [[math.cos(a + .5), -.05, math.sin(a + .5)]], [[0, -1, 0]], .19, .12, ORO)
    for s in (-1, 1):
        hoja_fina(.94, .25, ORO_VIVO, ORO_VIEJO, (.33 * s, -.26, -.42 * s), mira((0, 0, 0), (0, -1, 0), .10 + (math.pi if s < 0 else 0)), comba=.0, pliega=.16)


VISTA = {   # centro, distancia, lente, alto entre ancho
    'copa_raiz': ((0, 0, 1.10), 15.5, 142, 1), 'copa_rama': ((0, 0, 1.22), 15.5, 132, 1), 'copa_estrella': ((0, 0, 1.66), 15.5, 128, 1),
    'corona': ((0, 0, .60), 14.0, 176, 1), 'emblema': ((0, 0, -.42), 15.0, 143, 1), 'banderin': ((-.02, 0, .27), 15.0, 134, 1), 'hoja': ((0, 0, -.08), 15.0, 168, 1), 'reverso': ((0, 0, 0), 40.0, 205.6, 1.4),
}
globals()[pieza]()
medio, lejos, lente, alto = VISTA[pieza]
estudio(1.0 if 'estrella' in pieza or pieza == 'corona' else .85)
if pieza == 'reverso':
    foco((-6, -8, 7), (0, 0, 0), '#fff0d8', 1700, 2.5)
    foco((5, -9, -5), (0, 0, 0), '#d8c8ff', 380, 4)
    foco((0, -14, 0), (0, 0, 0), '#ffe9cf', 500, 6)
    camara((0, -lejos, 0), medio, lente)
else:
    luces(medio)
    sube = {'emblema': 0, 'hoja': 0, 'banderin': .4, 'corona': 4.6}.get(pieza, 3.0)
    camara((medio[0], -lejos, medio[2] + sube), medio, lente)
foto(ruta + '.png', lado, round(lado * alto), muestras, pieza != 'reverso')
foto_lineas(ruta + '.exr', lado, round(lado * alto), ('puntada', 'hoja vena', 'bordado vena'), grupos={'pasto': 900, 'tierra': 900, 'hojita de oro': 915, 'hilo': 917})
