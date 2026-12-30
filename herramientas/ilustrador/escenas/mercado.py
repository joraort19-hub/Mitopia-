"""Lo que comparten los puestos: su suelo, toldos, mostradores, canastas, costales, faroles y mercancía, y la foto con su luz."""
import math

import bpy
import numpy as np
from mathutils import Vector

from bosque import malla_np, ondas
from modelo import Nodos, TAU, camara, foco, foto, foto_lineas, material, objeto, rgb, suaviza, torno, tubo
from muebles import lugar, mueve

NADA = lugar()
CAMARA, MIRA, LENTE = (-6.2, -12.4, 5.3), (.0, 0, 1.86), 84
# Índices para la tinta: estas mallas no llevan línea entre sí o la llevan más fina
GRUPOS = {'suelo': 900, 'pasto': 901, 'mata': 902, 'copa': 903, 'helecho': 904, 'hojas': 905, 'petalo': 906, 'nieve': 907, 'costilla': 913, 'farol': 914, 'foquito': 916, 'llama': 917,
          'aguas': 918, 'pelota de luz': 919, 'red': 920, 'fuste': 921, 'cortina': 922}


# ---------------------------------------------------------------- materiales


def pintado(aspero=.6, tejido=0.0, brillo=.0):
    """El color viaja en cada punto de la malla (atributo ``color``): rayas de un toldo, fruta de un montón."""

    def hace(k):
        color = k.n('Attribute', _p={'attribute_name': 'color'}, _s=1)
        c = k.coord()
        sombra = k.rampa(k.ruido(c, 3.4, 4), (.30, .22), (.62, 0.0))
        bulto = None
        if tejido:
            trama = k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', c), 240.0)), k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', c, _s=1), 240.0)))
            bulto = k.relieve(trama, tejido, .01)
        k.sale(k.principal(Base_Color=k.mezcla(sombra, color, k.mezcla(.5, color, '#3a1c3a')), Roughness=aspero, Coat_Weight=brillo, Coat_Roughness=.15, Specular_IOR_Level=.4, Normal=bulto))

    return material('pintado', hace)


def tejido(claro, medio, hondo, vueltas=26, hileras=30):
    """Mimbre: hileras de varas que pasan una por delante y otra por detrás."""

    def hace(k):
        x = k.n('SeparateXYZ', k.coord())
        y, z = x.node.outputs[1], x.node.outputs[2]
        a = k.mat('MULTIPLY', k.mat('ARCTAN2', y, x), vueltas)
        h = k.mat('MULTIPLY', z, hileras * math.pi)
        fila = k.mat('MULTIPLY', k.mat('FLOOR', k.mat('DIVIDE', h, math.pi)), math.pi)
        onda = k.mat('MULTIPLY', k.mat('ABSOLUTE', k.mat('SINE', h)), k.mat('ADD', .62, k.mat('MULTIPLY', .38, k.mat('SINE', k.mat('ADD', a, fila)))))
        k.sale(k.principal(Base_Color=k.rampa(onda, (.10, hondo), (.45, medio), (.85, claro)), Roughness=.75, Specular_IOR_Level=.25, Normal=k.relieve(onda, .8, .03)))

    return material('mimbre', hace)


def helice(uno, otro, vueltas=9.0, corte=.0, aspero=.3):
    """Rayas que suben en espiral alrededor de z: bastones de caramelo y postes de feria."""

    def hace(k):
        x = k.n('SeparateXYZ', k.coord())
        y, z = x.node.outputs[1], x.node.outputs[2]
        onda = k.mat('SINE', k.mat('ADD', k.mat('ARCTAN2', y, x), k.mat('MULTIPLY', z, vueltas)))
        k.sale(k.principal(Base_Color=k.mezcla(k.rampa(k.mat('ADD', k.mat('MULTIPLY', onda, .5), .5 - corte), (.48, 0.0), (.52, 1.0)), uno, otro), Roughness=aspero, Coat_Weight=.6, Coat_Roughness=.1))

    return material('helice', hace)


def vidrio_claro(tono='#e8fbff', cuerpo=.22):
    """Vidrio por el que se ve lo de adentro: solo la orilla y los reflejos lo delatan."""

    def hace(k):
        orilla = k.rampa(k.n('LayerWeight', .35, _s=1), (.15, cuerpo * .35), (.9, .85))
        k.sale(k.n('MixShader', orilla, k.n('BsdfTransparent', tono), k.principal(Base_Color=tono, Roughness=.06, Specular_IOR_Level=.9, Coat_Weight=1.0)))

    return material('vidrio claro', hace)


def lumbre(claro='#fff0b0', medio='#ffc04a', hondo='#e8801c', fuerza=1.5):
    return material('lumbre', lambda k: k.sale(k.n('Emission', k.rampa(k.n('LayerWeight', .5, _s=1), (.0, claro), (.45, medio), (1.0, hondo)), fuerza)))


# ---------------------------------------------------------------- mallas de muchas piezas


def _bola(filas=10):
    f, a = np.meshgrid(np.linspace(-math.pi / 2, math.pi / 2, filas), np.linspace(0, TAU, filas * 2, endpoint=False), indexing='ij')
    n = filas * 2
    i, j = np.arange(filas - 1)[:, None] * n + np.arange(n)[None], np.arange(filas - 1)[:, None] * n + (np.arange(n)[None] + 1) % n
    return np.stack([np.cos(f) * np.cos(a), np.cos(f) * np.sin(a), np.sin(f)], -1).reshape(-1, 3), np.stack([i, j, j + n, i + n], -1).reshape(-1, 4)


BOLA = _bola()


class Bolas:
    """Muchas bolitas de color en pocas mallas; las vecinas van en mallas distintas para que cada una lleve su línea."""

    def __init__(self, nombre, mat, grupos=7):
        self.nombre, self.mat, self.grupos, self.lista = nombre, mat, grupos, []

    def pon(self, donde, r, color, aplasta=(1, 1, 1)):
        self.lista.append((np.array(donde, float), np.broadcast_to(r, 3) * np.array(aplasta, float), rgb(color)[:3]))

    def monton(self, donde, ancho, r, colores, semilla, pisos=3, aplasta=(1, 1, 1), hondo=None):
        """Pila que se cierra hacia arriba, como la fruta en su canasta."""
        az = np.random.default_rng(semilla)
        for piso in range(pisos):
            radio = ancho * (1 - piso / pisos) - r * (.6 if piso == 0 else .2)
            for v in range(3 if piso == 0 else 2):
                rv = radio - v * r * 1.8
                if rv < -.01:
                    break
                m = max(1, int(TAU * max(rv, 0) / (r * 1.95)))
                for a in np.linspace(0, TAU, m, endpoint=False) + az.uniform(0, 1):
                    self.pon((donde[0] + rv * math.cos(a), donde[1] + rv * math.sin(a) * (hondo or 1), donde[2] + r * (.7 + piso * 1.35) + az.uniform(-.1, .1) * r), r * az.uniform(.9, 1.1),
                             colores[az.integers(len(colores))], aplasta)

    def cierra(self):
        v, c = BOLA
        for g in range(self.grupos):
            q = self.lista[g::self.grupos]
            if q:
                malla_np(self.nombre + str(g), np.concatenate([v * r + p for p, r, _ in q]), np.concatenate([c + i * len(v) for i in range(len(q))]), self.mat,
                         puntos={'color': np.repeat(np.array([t for *_, t in q]), len(v), 0)})


def toldo(m, x0, x1, perfil, colores, rayas, mat, falda=.26, galon=None, onda=.03, picos='redondos', nombre='toldo', semilla=1, fondo=False):
    """Toldo rayado: la tela sigue ``perfil`` (y, z) de atrás hacia adelante, se cuelga un poco entre los postes y remata en una falda de ondas.

    ``fondo``: la falda también cae por atrás."""
    p = np.array(suaviza(perfil, 8))
    nx = 7
    V, C, K, base, puntas = [], [], [], 0, []
    for r in range(rayas):
        u = np.linspace(r / rayas, (r + 1) / rayas, nx)
        x = x0 + (x1 - x0) * u
        s = np.linspace(0, 1, len(p))[:, None]
        cuelga = onda * np.sin(np.pi * u)[None] * np.sin(np.pi * s) + .012 * np.sin(u * rayas * math.pi * 2)[None] * s
        tela = np.stack([np.repeat(x[None], len(p), 0), np.repeat(p[:, :1], nx, 1), p[:, 1:] - cuelga], -1)
        t = np.linspace(0, 1, nx)
        largo = falda * (.52 + .48 * np.sin(np.pi * t)**.6 if picos == 'redondos' else .5 + .5 * (1 - np.abs(2 * t - 1)))
        h = np.linspace(0, 1, 7)[1:, None]
        cae = lambda y, z, q: np.stack([np.repeat(x[None], 6, 0), y + q * (.035 * h**.6 + .014 * np.sin(u * rayas * 3.1)[None] * h), z - largo[None] * h], -1)
        abajo = cae(p[-1, 0], tela[-1, :, 2][None], -1)
        partes = [tela, abajo] if not fondo else [cae(p[0, 0], tela[0, :, 2][None], 1)[::-1], tela, abajo]
        g = np.concatenate(partes)
        puntas.append(abajo[-1])
        filas = len(g)
        i = (np.arange(filas - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel() + base
        V.append(g.reshape(-1, 3)), C.append(np.stack([i, i + 1, i + nx + 1, i + nx], 1)), K.append(np.repeat(np.array([rgb(colores[r % len(colores)])[:3]]), filas * nx, 0))
        base += filas * nx
    malla_np(nombre, mueve(m, np.concatenate(V)), np.concatenate(C), mat, puntos={'color': np.concatenate(K)})
    if galon:
        for q in puntas:
            tubo('galon', [tuple(z) for z in mueve(m, q + [0, -.006, 0])], .017, galon, fino=2, vueltas=4)
    return p


# ---------------------------------------------------------------- suelo


def terreno(rx, ry, mat, semilla=3, alto=.035, grueso=.16, nombre='suelo', donde=(0, 0, 0)):
    """La base del puesto: un pedazo de su tierra, de orilla irregular. Devuelve (dentro, altura) para sembrar encima."""

    def orilla(a):
        p = np.stack([np.cos(a), np.sin(a), np.zeros_like(a)], -1)
        return 1 + .045 * ondas(p, 1.3, semilla, 3) + .022 * ondas(p, 5, semilla + 1, 2)

    def altura(x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        return donde[2] + alto * ondas(np.stack([x, y, np.zeros_like(x)], -1), .6, semilla + 2, 3)

    def dentro(x, y):
        x, y = np.asarray(x, float) - donde[0], np.asarray(y, float) - donde[1]
        return np.hypot(x / rx, y / ry) / orilla(np.arctan2(y / ry, x / rx))

    n, anillos = 160, 40
    a, r = np.linspace(0, TAU, n, endpoint=False), np.linspace(0, 1, anillos)[1:]
    A, Q = np.meshgrid(a, r)
    k = orilla(A) * Q
    x, y = donde[0] + rx * k * np.cos(A), donde[1] + ry * k * np.sin(A)
    z = altura(x, y) - grueso * np.clip((Q - .90) / .10, 0, 1)**2
    v = np.concatenate([[[donde[0], donde[1], float(altura(donde[0], donde[1]))]], np.stack([x, y, z], -1).reshape(-1, 3)])
    i = np.arange(n)
    caras = [np.stack([np.zeros(n, int), 1 + i, 1 + (i + 1) % n, 1 + (i + 1) % n], 1)]
    for f in range(anillos - 2):
        b = 1 + f * n
        caras.append(np.stack([b + i, b + n + i, b + n + (i + 1) % n, b + (i + 1) % n], 1))
    malla_np(nombre, v, np.concatenate(caras), mat)
    return dentro, altura


def siembra(dentro, altura, cuantas, rx, ry, az, libre=None, hasta=.97):
    """Puntos al azar sobre el suelo, fuera de lo que ``libre`` (x, y) marque como ocupado."""
    x, y = az.uniform(-rx, rx, cuantas), az.uniform(-ry, ry, cuantas)
    q = dentro(x, y) < hasta
    if libre is not None:
        q &= ~libre(x, y)
    return np.stack([x, y, altura(x, y)], 1)[q]


# ---------------------------------------------------------------- muebles de puesto


def mostrador(cajas, m, x0, x1, y0, y1, alto, tabla, tapa, vuela=.07, zoclo=.0, ancho=.17):
    """Mostrador de tablas paradas con su cubierta que vuela. El frente mira hacia -y."""
    n = max(2, round((x1 - x0) / ancho))
    w = (x1 - x0) / n
    for i in range(n):
        cajas.pon(m, (x0 + i * w + .004, y0, zoclo), (w - .008, .035, alto - zoclo), tabla)
    n = max(2, round((y1 - y0) / ancho))
    w = (y1 - y0) / n
    for x in (x0, x1 - .035):
        for i in range(n):
            cajas.pon(m, (x, y0 + i * w + .004, zoclo), (.035, w - .008, alto - zoclo), tabla)
    cajas.pon(m, (x0 - .012, y0 - .025, zoclo), (x1 - x0 + .024, .03, .09), tabla)
    cajas.pon(m, (x0 - .012, y0 - .025, alto - .10), (x1 - x0 + .024, .03, .10), tabla)
    q = (y1 - y0 + 2 * vuela) / 3
    for i in range(3):
        cajas.pon(m, (x0 - vuela, y0 - vuela + i * q, alto), (x1 - x0 + 2 * vuela, q - .006, .055), tapa)


def poste(cajas, m, x, y, z0, z1, grueso, mat):
    cajas.pon(m, (x - grueso / 2, y - grueso / 2, z0), (grueso, grueso, z1 - z0), mat)


def cajon(cajas, m, donde, tam, mat):
    """Huacal: cuatro costados de tablas con sus esquineros, abierto por arriba."""
    (x, y, z), (w, d, h) = donde, tam
    for i in range(3):
        for yy in (y, y + d - .02):
            cajas.pon(m, (x, yy, z + i * h / 3 + .004), (w, .02, h / 3 - .012), mat)
        for xx in (x, x + w - .02):
            cajas.pon(m, (xx, y + .02, z + i * h / 3 + .004), (.02, d - .04, h / 3 - .012), mat)
    for xx in (x - .006, x + w - .034):
        cajas.pon(m, (xx, y - .012, z), (.04, .02, h), mat)
    cajas.pon(m, (x + .02, y + .02, z + h * .55), (w - .04, d - .04, .02), mat)


def canasta(m, donde, r, alto, mimbre, vara, asa=False):
    """Canasta redonda de mimbre con el borde torcido."""
    x, y, z = mueve(m, [donde])[0]
    p = suaviza([(0, .01), (r * .74, .0), (r * .88, alto * .25), (r * .98, alto * .7), (r, alto), (r * .90, alto), (r * .84, alto * .72), (0, alto * .70)], 5)
    torno('canasta', p, mimbre, 48, donde=(x, y, z))
    aro = [(x + r * .97 * math.cos(a), y + r * .97 * math.sin(a), z + alto + .006 * math.sin(a * 12)) for a in np.linspace(0, TAU, 36, endpoint=False)]
    tubo('borde de canasta', aro, r * .075, vara, cerrado=True, fino=3, vueltas=4)
    if asa:
        tubo('asa', [(x + r * .96 * math.cos(t), y, z + alto + r * 1.05 * math.sin(t)) for t in np.linspace(0, math.pi, 12)], r * .06, vara, fino=3, vueltas=4)
    return x, y, z + alto * .70


def costal(m, donde, r, alto, manta, lazo=None, semilla=0):
    """Costal de manta: abierto y con el borde vuelto, o cerrado con su lazo."""
    x, y, z = mueve(m, [donde])[0]
    if lazo:
        p = [(0, 0), (r * .82, .0), (r * 1.04, alto * .20), (r * .98, alto * .48), (r * .56, alto * .72), (r * .26, alto * .80), (r * .34, alto * .90), (r * .52, alto * 1.0), (r * .40, alto * .97), (0, alto * .90)]
    else:
        p = [(0, 0), (r * .84, .0), (r * 1.05, alto * .22), (r * 1.0, alto * .60), (r * .90, alto * .84), (r * 1.06, alto * .80), (r * 1.10, alto * .92), (r * .96, alto * 1.0), (r * .82, alto * .94), (r * .78, alto * .80), (0, alto * .78)]
    o = torno('costal', suaviza(p, 5), manta, 44, donde=(x, y, z))
    n = len(o.data.vertices) * 3
    v = np.empty(n)
    o.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    a = np.arctan2(v[:, 1], v[:, 0])
    v[:, :2] *= (1 + .035 * np.sin(a * 5 + semilla) + .02 * np.sin(a * 11 + v[:, 2] * 14 + semilla))[:, None]
    o.data.vertices.foreach_set('co', v.ravel())
    if lazo:
        tubo('lazo', [(x + r * .29 * math.cos(t), y + r * .29 * math.sin(t), z + alto * .80) for t in np.linspace(0, TAU, 16, endpoint=False)], r * .06, lazo, cerrado=True, fino=3, vueltas=4)
    return x, y, z + alto * .78


def barril(m, donde, r, alto, madera, metal):
    x, y, z = mueve(m, [donde])[0]
    p = suaviza([(0, .02), (r * .84, .02), (r * .84, 0), (r * .95, alto * .22), (r, alto * .5), (r * .95, alto * .78), (r * .84, alto), (r * .76, alto), (r * .76, alto * .95), (0, alto * .95)], 4)
    torno('barril', p, madera, 40, donde=(x, y, z))
    for h in (.12, .32, .68, .88):
        q = r * (.84 + .16 * math.sin(math.pi * h)) + .006
        tubo('cincho', [(x + q * math.cos(a), y + q * math.sin(a), z + alto * h) for a in np.linspace(0, TAU, 28, endpoint=False)], r * .045, metal, cerrado=True, fino=2, vueltas=4)


def rueda(m, donde, r, rayos, madera, metal, grueso=.10):
    """Rueda de carreta que mira hacia -y, con maza, rayos y llanta."""
    x, y, z = donde
    P = lambda a, q, d=0: tuple(mueve(m, [(x + q * math.cos(a), y + d, z + q * math.sin(a))])[0])
    for d, g, mat, nombre in ((0, grueso * .52, madera, 'camon'), (0, grueso * .30, metal, 'llanta')):
        q = r - grueso * (.62 if nombre == 'camon' else .08)
        tubo(nombre, [P(a, q, d) for a in np.linspace(0, TAU, 40, endpoint=False)], g, mat, cerrado=True, fino=4, vueltas=4)
    for a in np.linspace(0, TAU, rayos, endpoint=False) + .2:
        tubo('rayo', [P(a, r * .12), P(a, r * .55), P(a, r - grueso)], [grueso * .30, grueso * .36, grueso * .30], madera, fino=3, vueltas=4)
    o = torno('maza', [(0, -.10), (r * .15, -.10), (r * .22, -.05), (r * .22, .05), (r * .15, .10), (r * .09, .12), (r * .09, .15), (0, .16)], madera, 32, donde=P(0, 0))
    o.rotation_euler = Vector(m[:3, :3] @ np.array([0, -1, 0])).to_track_quat('Z', 'Y').to_euler()
    tubo('cincho', [tuple(mueve(m, [(x + r * .20 * math.cos(a), y - .06, z + r * .20 * math.sin(a))])[0]) for a in np.linspace(0, TAU, 20, endpoint=False)], r * .03, metal, cerrado=True, fino=2, vueltas=4)


def linterna(donde, r, techo, vidrio, metal, hilo=None, alumbra='#ffb84d', vatios=40):
    """Farol de cuatro caras con copete y argolla; cuelga de ``techo``, o se posa si es None."""
    x, y, z = donde
    torno('base', [(0, -1.02 * r), (.70 * r, -1.02 * r), (.92 * r, -.92 * r), (.92 * r, -.80 * r), (.74 * r, -.76 * r), (0, -.76 * r)], metal, 4, False, donde=(x, y, z), giro=(0, 0, math.pi / 4))
    torno('farol', [(.58 * r, -.78 * r), (.80 * r, .62 * r)], vidrio, 4, False, donde=(x, y, z), giro=(0, 0, math.pi / 4)).visible_shadow = False
    for q in range(4):
        a = q * math.pi / 2 + math.pi / 4
        c, s = math.cos(a), math.sin(a)
        tubo('costilla', [(x + .60 * r * c, y + .60 * r * s, z - .80 * r), (x + .83 * r * c, y + .83 * r * s, z + .66 * r)], .055 * r, metal, fino=2, vueltas=2)
    torno('tapa', [(1.10 * r, .60 * r), (1.12 * r, .70 * r), (.62 * r, 1.02 * r), (.40 * r, 1.08 * r), (.40 * r, 1.22 * r), (.16 * r, 1.34 * r), (0, 1.36 * r)], metal, 4, False, donde=(x, y, z), giro=(0, 0, math.pi / 4))
    tubo('argolla', [(x + .17 * r * math.cos(t), y, z + 1.50 * r + .17 * r * math.sin(t)) for t in np.linspace(0, TAU, 14, endpoint=False)], .045 * r, metal, cerrado=True, fino=2, vueltas=3)
    if techo is not None:
        tubo('cuerda', [(x, y, z + 1.64 * r), (x + .008, y, (z + 1.64 * r + techo) / 2), (x, y, techo)], .012, hilo or metal, fino=2)
    d = bpy.data.lights.new('luz de farol', 'POINT')
    d.energy, d.color, d.shadow_soft_size = vatios * (r / .2)**2, rgb(alumbra)[:3], r
    objeto('luz de farol', d, donde=(x, y, z))


def foquitos(puntos, cae, cuantos, hilo, vidrios, r=.045):
    """Serie de foquitos que cuelga de punto en punto."""
    for tramo, (a, b) in enumerate(zip(puntos[:-1], puntos[1:])):
        a, b = np.array(a, float), np.array(b, float)
        f = lambda t: a + (b - a) * t + np.array([0, 0, -cae * 4 * t * (1 - t)])
        tubo('cuerda', [f(t) for t in np.linspace(0, 1, 14)], .011, hilo, fino=2)
        for i in range(cuantos):
            x, y, z = f((i + .5) / cuantos)
            torno('casquillo', [(0, .0), (r * .5, 0), (r * .5, -r * .7), (0, -r * .7)], hilo, 12, donde=(x, y, z))
            torno('foquito', suaviza([(0, -r * 2.9), (r * .62, -r * 2.5), (r * .9, -r * 1.7), (r * .5, -r * .8), (0, -r * .7)], 4), vidrios[(i + tramo) % len(vidrios)], 16, donde=(x, y, z)).visible_shadow = False


# ---------------------------------------------------------------- la foto


def retrata(escena, ruta, ancho, muestras, cielo=('#8a8a6a', '#f0ead0', '#d6e6f2'), sol='#ffeec6', fuerza=4.6, camara_en=CAMARA, mira=MIRA, lente=LENTE):
    """Luz pareja de día, sol de arriba a la izquierda, y las dos fotos: la pintada y la de las líneas."""
    escena.world.use_nodes = True
    mundo = Nodos(escena.world.node_tree)
    z = mundo.n('SeparateXYZ', mundo.n('TexCoord', _s=0), _s=2)
    color = mundo.rampa(mundo.mat('ADD', mundo.mat('MULTIPLY', z, .5), .5), (.0, cielo[0]), (.5, cielo[1]), (1.0, cielo[2]))
    sale = mundo.t.nodes.new('ShaderNodeOutputWorld')
    mundo.t.links.new(mundo.n('Background', color, .78), sale.inputs[0])
    luz = bpy.data.lights.new('sol', 'SUN')
    luz.energy, luz.angle, luz.color = fuerza, math.radians(4), rgb(sol)[:3]
    objeto('sol', luz, donde=(0, 0, 10)).rotation_euler = Vector((.34, .70, -.95)).to_track_quat('-Z', 'Y').to_euler()
    foco((-7, -6, 4), (0, 0, 1.2), '#fff4dc', 300, 4)
    foco((4.5, 6.5, 6), (0, 0, 2), '#ffe6a4', 360, 4)
    foco((-2.2, -5.2, 1.5), (0, 0, 1.9), '#fff3e0', 170, 3)       # para que la mercancía no se pierda bajo el toldo
    camara(camara_en, mira, lente)
    foto(ruta + '.png', ancho, ancho, muestras)
    foto_lineas(ruta + '.exr', ancho, ancho, grupos=GRUPOS)
