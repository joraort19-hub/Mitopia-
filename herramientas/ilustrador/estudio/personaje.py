"""Personajes de JROV en pose: su dibujo, en grande, se separa en piezas que giran por sus coyunturas; lo nuevo se pinta igual que él.

Las medidas van en puntos del dibujo original ampliado (`originales.py`), así una pose se escribe mirando ese dibujo con su cuadrícula."""
import cv2
import numpy as np

from lamina import Lamina, Zona, curva, gira, hexa, paso, rampa

LINEA = 15


class Pieza:
    """Un pedazo del dibujo (colores ya multiplicados por su alfa) y la esquina donde estaba."""

    def __init__(self, c, x0=0, y0=0):
        self.c, self.x0, self.y0 = c, x0, y0

    def corta(self, puntos, suave=.8, menos=()):
        """Lo que queda dentro del contorno (y fuera de los de `menos`)."""
        m = self._mancha(puntos, suave)
        for q in menos:
            m = m * (1 - self._mancha(q, suave))
        return self._con(m)

    def sin(self, *contornos, suave=.8):
        """Lo que queda al quitar esos contornos."""
        m = np.ones(self.c.shape[:2], np.float32)
        for q in contornos:
            m *= 1 - self._mancha(q, suave)
        return self._con(m)

    def despega(self, puntos, fuera, tinta=112, come=1.5):
        """Una mano o un pie, separado de lo que tiene detrás por su propia línea: `puntos` lo rodea a lo bruto y desde cada punto de
        `fuera` se quita lo que no es suyo, hasta topar con la tinta."""
        m = self._mancha(puntos, .8)
        luz = cv2.GaussianBlur(self.c[..., :3] @ np.float32([.299, .587, .114]) + 1 - self.c[..., 3], (0, 0), 1) * 255
        _, zonas = cv2.connectedComponents(((luz > tinta) & (m > .5)).astype(np.uint8), connectivity=4)
        ajeno = {zonas[int(y - self.y0), int(x - self.x0)] for x, y in fuera} - {0}
        lejos = cv2.distanceTransform((~np.isin(zonas, list(ajeno))).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        return self._con(m * np.clip((lejos - come) / 1.5, 0, 1).astype(np.float32))

    def entera(self):
        """Sin migajas: quita los pedacitos sueltos que deja un corte."""
        n, cual, datos, _ = cv2.connectedComponentsWithStats((self.c[..., 3] > .25).astype(np.uint8))
        chico = [i for i in range(1, n) if datos[i, cv2.CC_STAT_AREA] < .03 * datos[1:, cv2.CC_STAT_AREA].max()]
        fuera = cv2.dilate(np.isin(cual, chico).astype(np.uint8), np.ones((7, 7), np.uint8)) * (~np.isin(cual, [i for i in range(1, n) if i not in chico]))
        return self._con(1 - fuera.astype(np.float32))

    def _mancha(self, puntos, suave):
        m = np.zeros(self.c.shape[:2], np.uint8)
        cv2.fillPoly(m, [np.round((np.asarray(puntos, float) - [self.x0, self.y0]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), suave)

    def _con(self, m):
        ys, xs = np.nonzero((m * self.c[..., 3]).max(1) > .01)[0], np.nonzero((m * self.c[..., 3]).max(0) > .01)[0]
        a, b = np.s_[max(ys[0] - 3, 0):ys[-1] + 4], np.s_[max(xs[0] - 3, 0):xs[-1] + 4]
        return Pieza(self.c[a, b] * m[a, b][..., None], self.x0 + b.start, self.y0 + a.start)

    def retoca(self, puntos, color, suave=.8, opaco=1.0):
        """Cambia el color de un pedacito, sin salirse del dibujo."""
        m = (self._mancha(curva(np.array(puntos, float), True, 8), suave) * opaco)[..., None]
        self.c[..., :3] = self.c[..., :3] * (1 - m) + hexa(color) * self.c[..., 3:] * m
        return self

    def tuerce(self, mueve):
        """Deforma la pieza: `mueve(x, y)` dice de qué punto del dibujo sale el color de cada punto nuevo."""
        alto, ancho = self.c.shape[:2]
        borde = 160
        x, y = np.meshgrid(np.arange(ancho + 2 * borde, dtype=np.float32), np.arange(alto + 2 * borde, dtype=np.float32))
        u, v = mueve(x + self.x0 - borde, y + self.y0 - borde)
        c = cv2.remap(self.c, (u - self.x0).astype(np.float32), (v - self.y0).astype(np.float32), cv2.INTER_CUBIC, borderValue=0).clip(0, 1)
        return Pieza(c, self.x0 - borde, self.y0 - borde)

    def espejo(self, x):
        """La misma pieza, volteada sobre la vertical `x`."""
        return Pieza(self.c[:, ::-1].copy(), round(2 * x - self.x0 - self.c.shape[1]), self.y0)

    def encoge(self, cuanto):
        """Se come la orilla: quita el filo claro que deja un recorte."""
        d = cv2.distanceTransform((self.c[..., 3] > .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        return self._con(np.clip((d - cuanto) / 1.5, 0, 1).astype(np.float32))

    def tine(self, color, cuanto):
        """La mezcla con un color, por ejemplo para mandarla a la sombra."""
        c = self.c.copy()
        c[..., :3] = c[..., :3] * (1 - cuanto) + hexa(color) * c[..., 3:] * cuanto
        return Pieza(c, self.x0, self.y0)


def figura(archivo):
    """El dibujo entero, recortado y en grande, como lo deja `originales.py`."""
    f = cv2.cvtColor(cv2.imread(archivo, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA).astype(np.float32) / 255
    f[..., :3] *= f[..., 3:]
    return Pieza(f)


def compon(*capas, ancho=1792, alto=1632):
    """Rehace un dibujo en su propio tamaño: apila piezas y funciones que pintan sobre la lámina, y devuelve una sola pieza."""
    L = Lamina(ancho, alto, ancho, 1)
    for capa in capas:
        capa(L) if callable(capa) else coloca(L, capa)
    return Pieza(L.c.copy())


def dobla(eje, giro, x0, x1):
    """Cuerpo que se curva: quieto hasta `x0`, girado del todo desde `x1`. Devuelve cómo doblar una pieza y a dónde va un punto."""
    def atras(x, y):
        g = -np.radians(giro) * paso(x0, x1, x)
        u, v = x - eje[0], y - eje[1]
        return eje[0] + u * np.cos(g) - v * np.sin(g), eje[1] + u * np.sin(g) + v * np.cos(g)

    def va(q):
        q = np.asarray(q, float)
        p = q.copy()
        for _ in range(60):
            p = p + .6 * (q - np.stack(atras(p[..., 0], p[..., 1]), -1))
        return p
    return (lambda pieza: pieza.tuerce(atras)), va


def matriz(L, pieza, eje=(0, 0), a=None, giro=0, k=1.0, estira=(1, 1)):
    """Del dibujo a la lámina: gira y escala sobre `eje`, y lo lleva a `a` (si no, se queda en su sitio)."""
    a = eje if a is None else a
    g = np.radians(giro)
    R = np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]]) @ np.diag(np.asarray(estira, float) * k)
    t = np.asarray(a, float) - R @ np.asarray(eje, float) - L.o
    return np.float32(np.column_stack([R * L.e, (R @ [pieza.x0 + .5, pieza.y0 + .5] + t) * L.e - .5]))


def coloca(L, pieza, eje=(0, 0), a=None, giro=0, k=1.0, estira=(1, 1), sombra=None, dentro=None, funde=None):
    """Pone la pieza. `funde` es (punto, punto, ancho): ahí nace del cuerpo y se desvanece, sin costura."""
    M = matriz(L, pieza, eje, a, giro, k, estira)
    alto, ancho = pieza.c.shape[:2]
    esq = np.array([[0, 0, 1], [ancho, 0, 1], [0, alto, 1], [ancho, alto, 1]]) @ M.T
    x0, y0 = np.maximum(np.floor(esq.min(0)).astype(int) - 2, 0)
    x1, y1 = np.minimum(np.ceil(esq.max(0)).astype(int) + 3, [L.W, L.H])
    M[:, 2] -= [x0, y0]
    chica = np.sqrt(abs(np.linalg.det(M[:, :2])))
    c = pieza.c if chica >= .9 else cv2.GaussianBlur(pieza.c, (0, 0), .45 / chica)
    c = cv2.warpAffine(c, M, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_CUBIC).clip(0, 1)
    c[..., :3] = np.minimum(c[..., :3], c[..., 3:])
    capa = L.capa()
    capa.c[y0:y1, x0:x1] = c
    capa.caja = (int(x0), int(y0), int(x1), int(y1))
    if funde:
        p, q, ancho = np.array(funde[0], float), np.array(funde[1], float), funde[2]
        z = Zona(L, int(x0), int(y0), np.ones(c.shape[:2], np.float32))
        n = np.array([p[1] - q[1], q[0] - p[0]]) / np.linalg.norm(q - p)
        capa.c[y0:y1, x0:x1] *= paso(0, ancho, (z.xy[0] - p[0]) * n[0] + (z.xy[1] - p[1]) * n[1])[..., None]
    L.pega(capa, sombra=sombra, dentro=dentro)
    return L.zona_de(capa)


# --- pintar como él: color parejo, sombra de orilla limpia y línea gruesa ---


def tinte(L, z, claro, oscuro, rumbo=(.35, .94), dentro=None):
    """Color de base: del claro al oscuro según baja la forma, sin manchas."""
    X, Y = z.xy
    u = X * rumbo[0] + Y * rumbo[1]
    a, b = np.percentile(u[z.m > .5], (2, 98))
    L.pon(z, rampa([claro, oscuro])[(np.clip((u - a) / (b - a + 1e-6), 0, 1) * 511).astype(int)], dentro=dentro)


def tono(L, z, forma, color, suave=1.6, opaco=1.0, modo='normal'):
    """Mancha de sombra o de luz con orilla casi limpia."""
    q = L.mancha(forma, margen=suave * 4 * L.e + 4)
    q.m = cv2.GaussianBlur(q.m, (0, 0), suave * L.e)
    L.pon(q, hexa(color), opaco, dentro=z, modo=modo)


def media_luna(L, z, dx, dy, color, suave=1.6, opaco=1.0, modo='normal', dentro=None):
    """La sombra propia de una forma: lo que asoma al correrla (dx, dy) sobre sí misma."""
    M = np.float32([[1, 0, dx * L.e], [0, 1, dy * L.e]])
    m = z.m * (1 - cv2.warpAffine(np.pad(z.m, 0), M, (z.ancho, z.alto)))
    L.pon(Zona(L, z.x0, z.y0, cv2.GaussianBlur(m, (0, 0), suave * L.e)), hexa(color), opaco, dentro=dentro or z, modo=modo)


def cel(L, forma, claro, oscuro, tinta, linea=LINEA, sombra=None, luz=None, cae=None, rumbo=(.35, .94), dentro=None, mas=()):
    """Una forma entera a su manera: base, sombra y luz de media luna y contorno. `cae` es la sombra que deja en lo de atrás."""
    z = L.mancha(forma, *mas)
    if cae:
        L.sombra(z, *cae, dentro=dentro)
    tinte(L, z, claro, oscuro, rumbo, dentro)
    donde = Zona(L, z.x0, z.y0, L.cruce(z, dentro)) if dentro else z
    for borde in (sombra, luz):
        if borde:
            media_luna(L, z, *borde, dentro=donde)
    for q in (forma, *mas):
        L.tinta(q, linea, tinta, cerrada=True, vivo=.30, dentro=dentro)
    return z


def raya(L, puntos, grueso=LINEA * .8, tinta='#1c0f0b', punta=(.12, .5), **mas):
    """Línea interior, afilada donde se pierde."""
    L.tinta(curva(np.array(puntos, float)), grueso, tinta, punta=punta, minimo=.08, vivo=0, **mas)


def suelta(p, eje, giro=0, k=1.0, a=(0, 0)):
    """Puntos escritos alrededor de (0, 0), puestos en su lugar."""
    return gira(np.array(p, float) * k, giro) + np.array(eje, float) + np.array(a, float)


def gajo(eje, anchos):
    """Contorno de una tira que sigue `eje` (cordones, raíces, asas), con los cabos redondos."""
    p = np.asarray(eje, float)
    w = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, np.size(anchos)), np.atleast_1d(anchos)) / 2
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
    n = np.stack([-t[:, 1], t[:, 0]], 1)
    a = np.linspace(0, np.pi, 25)[1:-1, None]
    punta = p[-1] + w[-1] * (n[-1] * np.cos(a) + t[-1] * np.sin(a))
    cola = p[0] + w[0] * (-n[0] * np.cos(a) - t[0] * np.sin(a))
    return np.concatenate([p + n * w[:, None], punta, (p - n * w[:, None])[::-1], cola])


def chispa(L, x, y, r, claro='#fffbe0', oscuro='#ffd95a', tinta='#b8781f', halo='#ffe48a'):
    """Destello de cuatro puntas con su orilla, como las estrellas de sus dibujos."""
    a = np.arange(8) * np.pi / 4
    k = np.where(np.arange(8) % 2, .33, 1.0) * r
    p = curva(np.stack([x + k * np.sin(a) * .8, y - k * np.cos(a)], 1), True, 6, (0, 2, 4, 6))
    L.brillo(p, r * .35, halo, .55)
    cel(L, p, claro, oscuro, tinta, 5)


def bolas(L, circulos, claro, oscuro, tinta, sombra, linea=LINEA, cae=None):
    """Un montón de bultos (nieve, humo, espuma), del más lejano al más cercano: un solo contorno por fuera y cada bulto tapa al de atrás."""
    a = np.linspace(0, 2 * np.pi, 90, endpoint=False)
    onda = lambda x, y, r: r * (1 + .035 * np.sin(3 * a + x * .7) + .028 * np.sin(5 * a + y * .9 + 1))
    c = [np.stack([x + onda(x, y, r) * np.cos(a), y + .94 * onda(x, y, r) * np.sin(a)], 1) for x, y, r in circulos]
    todo = L.mancha(c[0], *c[1:])
    if cae:
        L.sombra(todo, *cae)
    for q in c:
        L.tinta(q, linea * 2, tinta, cerrada=True, vivo=0)
    for (x, y, r), q in zip(circulos, c):
        z = L.mancha(q)
        L.tinta(q, linea * 1.5, sombra, cerrada=True, vivo=0, dentro=todo)
        tinte(L, z, claro, oscuro, (.35, .94))
        media_luna(L, z, -r * .16, -r * .24, sombra, max(r * .03, 1), .55)
        brillo = suelta(np.stack([.72 * r * np.cos(a[52:66]), .66 * r * np.sin(a[52:66])], 1), (x, y))
        L.tinta(brillo, max(r * .07, 3), '#ffffff', punta=(.4, .4), vivo=0)
    return todo
