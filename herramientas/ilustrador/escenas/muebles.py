"""Muebles y cosas de taller: tablas, libros, frascos, cristales, asientos, telescopio y caballete."""
import math

import bpy
import numpy as np
from mathutils import Vector

from bosque import malla_np
from modelo import TAU, liso, malla, material, suaviza, torno, tubo

CARAS_DE_CAJA = np.array([(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
ESQUINAS = np.array([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0), (0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)], float)


def lugar(x=0, y=0, z=0, giro=0.0, ladeo=0.0):
    """Matriz para poner algo en su sitio: girado sobre z y, antes, ladeado sobre y."""
    c, s, cl, sl = math.cos(giro), math.sin(giro), math.cos(ladeo), math.sin(ladeo)
    return np.array([[c, -s, 0, x], [s, c, 0, y], [0, 0, 1, z], [0, 0, 0, 1]]) @ np.array([[cl, 0, sl, 0], [0, 1, 0, 0], [-sl, 0, cl, 0], [0, 0, 0, 1]])


def mueve(m, puntos):
    p = np.asarray(puntos, float)
    return p @ m[:3, :3].T + m[:3, 3]


def madera(claro, medio, hondo, brillo=.55):
    """Tres materiales de la misma tabla: con la veta a lo largo de x, de y o de z."""

    def hace(eje):
        escala = tuple(1.1 if i == eje else 13 for i in range(3))

        def nodos(k):
            c = k.n('Mapping', k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position'], Scale=escala)
            veta, surco = k.ruido(c, 1.0, 7, .62, 1.2), k.ruido(c, 3.4, 4, .5, .4)
            color = k.mezcla(k.rampa(surco, (.30, .75), (.42, 0.0)), k.rampa(veta, (.30, medio), (.66, claro)), hondo)
            k.sale(k.principal(Base_Color=color, Roughness=brillo, Specular_IOR_Level=.3, Normal=k.relieve(k.mat('ADD', veta, surco), .25, .012)))

        return material('madera', nodos)

    return [hace(eje) for eje in range(3)]


def vidrio(color, hondo, luz=.34):
    """Vidrio de cuento: claro en medio, hondo en la orilla, con algo de luz propia."""

    def hace(k):
        tono = k.mezcla(k.rampa(k.n('LayerWeight', .45, _s=1), (.10, 0.0), (.75, 1.0)), color, hondo)
        k.sale(k.n('AddShader', k.principal(Base_Color=tono, Roughness=.08, Specular_IOR_Level=.8, Coat_Weight=.5), k.n('Emission', tono, luz)))

    return material('vidrio', hace)


class Cajas:
    """Junta tablas y libros en pocas mallas. Las vecinas van en mallas distintas para que cada una lleve su línea."""

    def __init__(self, nombre, grupos=5):
        self.nombre, self.grupos, self.lotes, self.cuenta = nombre, grupos, {}, 0

    def pon(self, m, donde, tam, mat):
        v = mueve(m, np.array(donde, float) + ESQUINAS * np.array(tam, float))
        if isinstance(mat, list):                             # madera: la veta corre por lo largo de la tabla
            mat = mat[int(np.argmax(np.ptp(v, axis=0)))]
        self.lotes.setdefault((mat.name, self.cuenta % self.grupos), (mat, []))[1].append(v)
        self.cuenta += 1

    def cierra(self):
        for (_, grupo), (mat, cajas) in self.lotes.items():
            n = len(cajas)
            malla_np(self.nombre + str(grupo), np.concatenate(cajas), (CARAS_DE_CAJA[None] + np.arange(n)[:, None, None] * 8).reshape(-1, 4), mat, False)


def libros(cajas, m, x0, x1, z, alto, fondo, telas, oro, az, lleno=1.0):
    """Hilera de libros de lomo al frente (hacia -y), con uno que otro recargado."""
    x = x0
    fin = x0 + (x1 - x0) * lleno
    while x < fin - .03:
        w, h, d = az.uniform(.035, .085), alto * az.uniform(.62, .93), fondo * az.uniform(.72, .95)
        if x + w > fin:
            break
        tela = telas[az.integers(len(telas))]
        cajas.pon(m, (x, fondo - d - .01, z), (w * .94, d, h), tela)
        if az.uniform() < .55:
            for q in ((.16, .80) if az.uniform() < .6 else (.5, )):
                cajas.pon(m, (x - .001, fondo - d - .014, z + h * q), (w * .94 + .002, .01, h * .035), oro)
        x += w + (az.uniform(0, .004) if az.uniform() < .9 else .02)
    return x


PERFILES = {
    'bola': [(.0, .0), (.30, .01), (.46, .16), (.50, .36), (.40, .56), (.18, .68), (.14, .74), (.14, .90), (.19, .93), (.19, .97), (.0, .98)],
    'cono': [(.0, .0), (.44, .01), (.47, .05), (.30, .40), (.14, .66), (.13, .88), (.18, .92), (.18, .96), (.0, .97)],
    'alto': [(.0, .0), (.26, .01), (.29, .06), (.29, .62), (.22, .74), (.13, .80), (.13, .92), (.17, .94), (.17, .98), (.0, .99)],
    'tarro': [(.0, .0), (.36, .01), (.40, .06), (.40, .74), (.34, .82), (.34, .90), (.38, .91), (.38, .97), (.0, .98)],
}


def frasco(m, donde, alto, forma, relleno, corcho, nivel=.62):
    """Frasco con su pigmento adentro y su corcho."""
    p = suaviza(PERFILES[forma], 5)
    x, y, z = mueve(m, [donde])[0]
    ancho = 1.0 if forma != 'alto' else .9
    torno('frasco', [(r * alto * ancho, h * alto) for r, h in p], relleno, 28, donde=(x, y, z))
    boca = max(r for r, h in PERFILES[forma] if h > .85)
    torno('corcho', [(0, .92 * alto), (boca * .86 * alto, .92 * alto), (boca * .92 * alto, 1.10 * alto), (0, 1.11 * alto)], corcho, 20, False, donde=(x, y, z))


def cristal(donde, alto, ancho, mat, lados=6, abajo=.34, giro=0.0, ladeo=(0, 0), nombre='cristal'):
    """Cristal de caras planas: dos puntas y un cuerpo que se angosta."""
    v = [(0, 0, 0)]
    for z, r in ((abajo * .72, .78), (abajo, 1.0), (.66, .92)):
        v += [(ancho / 2 * r * math.cos(q / lados * TAU + giro), ancho / 2 * r * math.sin(q / lados * TAU + giro), z * alto) for q in range(lados)]
    v.append((0, 0, alto))
    c = [(0, 1 + (q + 1) % lados, 1 + q) for q in range(lados)]
    for f in range(2):
        c += [(1 + f * lados + q, 1 + f * lados + (q + 1) % lados, 1 + (f + 1) * lados + (q + 1) % lados, 1 + (f + 1) * lados + q) for q in range(lados)]
    c += [(1 + 2 * lados + q, 1 + 2 * lados + (q + 1) % lados, 1 + 3 * lados) for q in range(lados)]
    return malla(nombre, v, c, mat, False, donde=donde, giro=(*ladeo, 0))


def cojin(m, donde, tam, mat, dureza=.42, nombre='cojin', filas=20):
    """Forma mullida: una caja de esquinas muy redondas, de medidas ``tam`` y centrada en ``donde``."""
    pot = lambda q: np.sign(q) * np.abs(q)**dureza
    f, a = np.meshgrid(np.linspace(-math.pi / 2, math.pi / 2, filas), np.linspace(0, TAU, filas * 2, endpoint=False), indexing='ij')
    v = np.stack([pot(np.cos(f)) * pot(np.cos(a)), pot(np.cos(f)) * pot(np.sin(a)), pot(np.sin(f))], -1).reshape(-1, 3) * np.array(tam) / 2 + donde
    n = filas * 2
    i = np.arange(filas - 1)[:, None] * n + np.arange(n)[None]
    j = np.arange(filas - 1)[:, None] * n + (np.arange(n)[None] + 1) % n
    return malla_np(nombre, mueve(m, v), np.stack([i, j, j + n, i + n], -1).reshape(-1, 4), mat)


def tornea(nombre, a, b, perfil, mat, gajos=40):
    """Pieza de torno acostada en el eje de ``a`` a ``b``. ``perfil``: (radio, 0..1 a lo largo)."""
    a, b = Vector(a), Vector(b)
    o = torno(nombre, [(r, t * (b - a).length) for r, t in perfil], mat, gajos, donde=a)
    o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
    return o


def telescopio(m, tubo_de, tripie, alto=1.35):
    """Telescopio de latón en su tripié de madera; mira hacia +y y hacia arriba."""
    P = lambda *p: tuple(mueve(m, [p])[0])
    eje = np.array([-.50, .52, .60])
    eje /= np.linalg.norm(eje)
    centro = np.array([0, 0, alto + .16])
    for a in (math.radians(q) for q in (-100, 20, 140)):
        pie = np.array([.52 * math.cos(a), .52 * math.sin(a), .02])
        tubo('pata', [P(*(pie * (1 - t) + np.array([.05 * math.cos(a), .05 * math.sin(a), alto]) * t)) for t in np.linspace(0, 1, 5)], [.026, .028, .030, .030, .028], tripie[2], fino=3)
        tubo('pata', [P(.03 * math.cos(a), .03 * math.sin(a), alto * .50), P(.27 * math.cos(a), .27 * math.sin(a), alto * .52)], .012, tubo_de, fino=2)
    tornea('montura', P(0, 0, alto - .06), P(0, 0, alto + .15), [(0, 0), (.075, .0), (.085, .3), (.05, .5), (.05, .8), (.07, 1), (0, 1)], tubo_de)
    ini, fin = centro - eje * .55, centro + eje * .95
    tornea('tubo', P(*ini), P(*fin), [(0, 0), (.040, 0), (.046, .02), (.046, .07), (.034, .08), (.034, .17), (.060, .18), (.060, .22), (.050, .23), (.050, .50), (.066, .51), (.066, .55), (.062, .56),
                                      (.062, .88), (.088, .90), (.092, .92), (.092, .985), (.080, 1.0), (.074, .985), (0, .97)], tubo_de)
    arriba = np.cross(np.cross(eje, [0, 0, 1]), eje)
    arriba /= np.linalg.norm(arriba)
    for t in (-.06, .16):                                      # el buscador, sobre dos soportes
        tubo('soporte', [P(*(centro + eje * t + arriba * q)) for q in (.03, .06, .098)], .016, tubo_de, fino=2)
    tornea('buscador', P(*(centro - eje * .18 + arriba * .105)), P(*(centro + eje * .30 + arriba * .105)), [(0, 0), (.022, 0), (.022, .10), (.017, .12), (.017, .78), (.027, .80), (.027, 1), (0, .98)], tubo_de, 24)


def sillon(m, tela, pata, vivo):
    """Sillón orejero de respaldo alto, de frente hacia -y."""
    cojin(m, (0, .05, .30), (.92, .84, .30), tela, .30, 'sillon')
    cojin(m, (0, -.03, .48), (.66, .74, .20), tela, .45, 'asiento')
    cojin(m, (0, .40, .86), (.86, .26, 1.02), tela, .42, 'respaldo')
    for s in (-1, 1):
        cojin(m, (s * .42, -.02, .52), (.20, .84, .42), tela, .45, 'brazo')
        cojin(m, (s * .41, .22, 1.02), (.14, .40, .56), tela, .55, 'oreja')
        for y in (-.30, .36):
            q = mueve(m, [(s * .36, y, 0)])[0]
            torno('pata', [(0, 0), (.026, 0), (.036, .04), (.030, .08), (.046, .17), (0, .17)], pata, 18, donde=tuple(q))
        for z in (.62, ):
            q = mueve(m, [(s * .42, -.445, z - .10)])[0]
            tornea('boton', tuple(q), tuple(mueve(m, [(s * .42, -.462, z - .10)])[0]), [(0, 0), (.055, 0), (.055, .6), (0, 1)], vivo, 24)
    for x, z in ((-.24, 1.17), (0, 1.17), (.24, 1.17), (-.12, 1.02), (.12, 1.02), (-.24, .87), (.24, .87)): # capitoné del respaldo
        cojin(m, (x, .262, z), (.040, .030, .040), pata, .9, 'boton', 8)


def lucero(m, donde, r, mat):
    """Estrella plana de cuatro puntas, de frente hacia -y."""
    v = [(donde[0] + r * k * math.sin(b), donde[1], donde[2] + r * k * math.cos(b)) for k, b in ((1 if q % 2 == 0 else .36, q / 4 * math.pi) for q in range(8))]
    return malla('lucero', [tuple(p) for p in mueve(m, v)], [tuple(range(8))], mat, False)


def maceta(m, donde, r, barro):
    x, y, z = mueve(m, [donde])[0]
    torno('maceta', [(q * r, h * r) for q, h in suaviza([(.0, .0), (.60, .0), (.86, .55), (1.0, 1.15), (.94, 1.45), (1.04, 1.52), (1.04, 1.72), (.90, 1.74), (.86, 1.55), (.0, 1.50)], 4)], barro, 36, donde=(x, y, z))
