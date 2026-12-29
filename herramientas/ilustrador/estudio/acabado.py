"""El acabado: convierte la foto 3D en ilustración. Pincel (Kuwahara), tinta de grosor variable y luz de cuento."""
import cv2
import numpy as np
import OpenEXR
from numba import njit, prange

TINTA = np.array([0x2a, 0x18, 0x30]) / 255


def abre(ruta):
    """Color (sRGB 0..1), alfa, normales, profundidad y número de objeto."""
    color = cv2.imread(ruta + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535
    canales = {n: c.pixels.astype(np.float32) for parte in OpenEXR.File(ruta + '.exr', separate_channels=True).parts for n, c in parte.channels.items()}
    toma = lambda fin: next(c for n, c in canales.items() if n.endswith(fin))
    normal, hondo, indice = np.dstack([toma('Normal.' + e) for e in 'XYZ']), toma('Depth.Z'), toma('Object Index.X')
    return color[..., 2::-1].copy(), color[..., 3].copy(), normal, hondo, np.round(indice)


@njit(parallel=True, fastmath=True, cache=True)
def _kuwahara(img, ang, aniso, radio, q):
    alto, ancho, _ = img.shape
    sale = np.empty_like(img)
    for y in prange(alto):
        for x in range(ancho):
            a = 1.0 + aniso[y, x]
            rx, ry = radio * a, radio / a
            ca, sa = np.cos(ang[y, x]), np.sin(ang[y, x])
            m = np.zeros((8, 3)); s = np.zeros((8, 3)); w = np.zeros(8)
            R = int(np.ceil(rx))
            for j in range(-R, R + 1):
                for i in range(-R, R + 1):
                    u, v = (i * ca + j * sa) / rx, (-i * sa + j * ca) / ry
                    d = u * u + v * v
                    if d > 1.0:
                        continue
                    yy, xx = min(max(y + j, 0), alto - 1), min(max(x + i, 0), ancho - 1)
                    g = np.exp(-3.0 * d)
                    if d < 1e-6:
                        for k in range(8):
                            w[k] += g / 8
                            for c in range(3):
                                p = img[yy, xx, c]; m[k, c] += p * g / 8; s[k, c] += p * p * g / 8
                        continue
                    t = np.arctan2(v, u) / (np.pi / 4)
                    k0 = int(np.floor(t)); f = t - k0
                    for k, peso in ((k0 % 8, 1 - f), ((k0 + 1) % 8, f)):
                        gg = g * peso
                        w[k] += gg
                        for c in range(3):
                            p = img[yy, xx, c]; m[k, c] += p * gg; s[k, c] += p * p * gg
            tot = 0.0; o0 = o1 = o2 = 0.0
            for k in range(8):
                if w[k] < 1e-9:
                    continue
                v = 0.0
                for c in range(3):
                    mm = m[k, c] / w[k]; v += abs(s[k, c] / w[k] - mm * mm)
                p = 1.0 / (1.0 + (255.0 * np.sqrt(v)) ** q)
                tot += p
                o0 += p * m[k, 0] / w[k]; o1 += p * m[k, 1] / w[k]; o2 += p * m[k, 2] / w[k]
            sale[y, x, 0], sale[y, x, 1], sale[y, x, 2] = o0 / tot, o1 / tot, o2 / tot
    return sale


def rumbo(img, suave=3.0):
    """Hacia dónde corre la forma en cada punto y qué tan marcado es."""
    g = cv2.cvtColor(img.astype(np.float32), cv2.COLOR_RGB2GRAY)
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
    E, F, G = (cv2.GaussianBlur(z, (0, 0), suave) for z in (gx * gx, gx * gy, gy * gy))
    raiz = np.sqrt((E - G) ** 2 + 4 * F * F)
    return (np.arctan2(2 * F, E - G) / 2 + np.pi / 2).astype(np.float32), (raiz / (E + G + 1e-6)).astype(np.float32)


def pincel(img, radio=4.0, fuerza=.85, q=5.0):
    ang, an = rumbo(img)
    return img * (1 - fuerza) + _kuwahara(img.astype(np.float32), ang, an, radio, q) * fuerza


@njit(parallel=True, fastmath=True, cache=True)
def _peina(ruido, ang, largo):
    alto, ancho = ruido.shape
    sale = np.empty_like(ruido)
    for y in prange(alto):
        for x in range(ancho):
            s = ruido[y, x]; n = 1.0
            for sentido in (-1.0, 1.0):
                px, py, dx, dy = float(x), float(y), sentido * np.cos(ang[y, x]), sentido * np.sin(ang[y, x])
                for _ in range(largo):
                    px += dx; py += dy
                    i, j = int(px + .5), int(py + .5)
                    if i < 0 or j < 0 or i >= ancho or j >= alto:
                        break
                    s += ruido[j, i]; n += 1
                    a = ang[j, i]; nx, ny = np.cos(a), np.sin(a)
                    if nx * dx + ny * dy < 0:
                        nx, ny = -nx, -ny
                    dx, dy = nx, ny
            sale[y, x] = s / n
    return sale


def cerdas(img, fuerza=.05, largo=14, grano=1.3, semilla=3, ang=None):
    """Huella del pincel: ruido peinado en la dirección de la forma."""
    h, w = img.shape[:2]
    r = cv2.GaussianBlur(np.random.default_rng(semilla).standard_normal((h, w)).astype(np.float32), (0, 0), grano)
    r = _peina(r / r.std(), rumbo(img, 6)[0] if ang is None else ang, largo)
    r = np.clip(r / r.std(), -2.5, 2.5)[..., None]
    return np.clip(img * (1 + r * fuerza), 0, 1)


def tinta(normal, hondo, indice, grueso=2.2, pliegue=.55, salto=.05, calla=(), suaves=(), contacto=.12):
    """Máscaras 0..1 de línea gruesa (contornos y saltos) y fina (pliegues).

    ``calla``: objetos sin líneas por dentro. ``suaves``: su orilla va con línea fina, como el pasto.
    ``contacto``: cuánto deben separarse dos objetos para llevar línea entre ellos (0 = siempre)."""
    ind = indice.copy()
    callado, suave = np.isin(ind, list(calla)), np.isin(ind, list(suaves))
    roza = np.zeros(ind.shape, np.float32)
    d = np.where(hondo > 1e4, 1e4, hondo)
    objeto, dobla, brinca = (np.zeros(ind.shape, np.float32) for _ in range(3))
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
        A = (slice(0, ind.shape[0] - dy), slice(max(0, -dx), ind.shape[1] - max(0, dx)))
        B = (slice(dy, None), slice(max(0, dx), ind.shape[1] + min(0, dx)))
        toca, blando = ind[A] != ind[B], suave[A] | suave[B]
        objeto[A], roza[A] = np.maximum(objeto[A], toca & ~blando), np.maximum(roza[A], toca & blando)
        dobla[A] = np.maximum(dobla[A], 1 - (normal[A] * normal[B]).sum(-1))
        brinca[A] = np.maximum(brinca[A], np.abs(d[A] - d[B]) / np.minimum(d[A], d[B]))
    fuerte = np.maximum(objeto * (brinca >= salto * contacto), (brinca > salto) & ~callado & (roza < .5))
    fino = np.clip((dobla - pliegue) / .35, 0, 1) * ~callado
    return _engorda(fuerte, grueso), np.maximum(_engorda((fino > .3).astype(np.float32), grueso * .55), _engorda(roza, grueso * .30) * .55)


def _alisa(m, radio=1.3):
    """Quita los escalones de una máscara sin adelgazarla."""
    return np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), radio) - .5) * radio * 1.5 + .5, 0, 1)


def _engorda(m, grueso):
    dist = cv2.distanceTransform((m < .5).astype(np.uint8), cv2.DIST_L2, 5)
    return _alisa(np.clip(grueso / 2 + .5 - dist, 0, 1), min(1.3, grueso * .35))


def silueta(alfa, grueso):
    """Contorno de fuera: crece hacia afuera y engorda abajo a la derecha, donde cae la sombra."""
    dentro = (alfa > .5).astype(np.uint8)
    dist = cv2.distanceTransform(1 - dentro, cv2.DIST_L2, 5)
    hacia = cv2.GaussianBlur(alfa.astype(np.float32), (0, 0), grueso * 2)
    gx, gy = cv2.Sobel(hacia, cv2.CV_32F, 1, 0), cv2.Sobel(hacia, cv2.CV_32F, 0, 1)
    n = np.sqrt(gx * gx + gy * gy) + 1e-6
    peso = 1 + .38 * ((-gx - gy) / n / 1.41)
    return _alisa(np.clip(cv2.GaussianBlur(grueso * peso, (0, 0), 2) + .5 - dist, 0, 1))


def linea(img, mascara, fuerza=.92, tono=.30):
    """Pasa la línea con tinta del color local oscurecido, no con negro parejo."""
    local = cv2.GaussianBlur(img.astype(np.float32), (0, 0), 3) * tono
    color = local * .55 + TINTA * .45
    m = mascara[..., None] * fuerza
    return img * (1 - m) + color * m


def brilla(img, umbral=.78, suave=14, fuerza=.45):
    """Resplandor alrededor de lo muy claro."""
    lum = img.max(-1, keepdims=True)
    luz = img * np.clip((lum - umbral) / (1 - umbral), 0, 1)
    halo = cv2.GaussianBlur(luz.astype(np.float32), (0, 0), suave) + cv2.GaussianBlur(luz.astype(np.float32), (0, 0), suave * 3) * .6
    return 1 - (1 - np.clip(img, 0, 1)) * (1 - np.clip(halo * fuerza, 0, 1))


def color(img, viveza=1.12, contraste=1.08, sombra=(.05, .0, .09), luz=(.03, .015, -.02)):
    """Sombras hacia el violeta, luces hacia lo cálido, y un poco más de vida."""
    g = img @ np.array([.299, .587, .114])
    img = g[..., None] + (img - g[..., None]) * viveza
    img = np.clip((img - .5) * contraste + .5, 0, 1)
    s = np.clip(1 - g * 2, 0, 1)[..., None] ** 1.5
    l = np.clip(g * 2 - 1, 0, 1)[..., None]
    return np.clip(img + s * np.array(sombra) * .8 + l * np.array(luz), 0, 1)


def nitido(img, fuerza=.5, radio=1.2):
    return np.clip(img + (img - cv2.GaussianBlur(img.astype(np.float32), (0, 0), radio)) * fuerza, 0, 1)


def destellos(alto, ancho, puntos):
    """Capa (color, alfa) de estrellitas de cuatro puntas. ``puntos``: (x, y, radio, color)."""
    capa, alfa = np.zeros((alto, ancho, 3), np.float32), np.zeros((alto, ancho), np.float32)
    yy, xx = np.mgrid[0:alto, 0:ancho].astype(np.float32)
    for x, y, r, c in puntos:
        a, b, e, f = max(0, int(x - r * 1.2)), min(ancho, int(x + r * 1.2)), max(0, int(y - r * 1.2)), min(alto, int(y + r * 1.2))
        u, v = np.abs(xx[e:f, a:b] - x) / r, np.abs(yy[e:f, a:b] - y) / r
        astro = np.clip((1 - (u ** .5 + v ** .5)) * r * .5, 0, 1)
        halo = np.clip(1 - np.sqrt(u * u + v * v) / .75, 0, 1) ** 2 * .55
        m = np.maximum(astro, halo)
        tono = np.array(c) * (1 - astro[..., None] * .75) + np.array([1, 1, .96]) * astro[..., None] * .75
        capa[e:f, a:b] = np.where(m[..., None] > alfa[e:f, a:b, None], tono, capa[e:f, a:b])
        alfa[e:f, a:b] = np.maximum(alfa[e:f, a:b], m)
    return capa, alfa


def encima(base, alfa_base, capa, alfa):
    """Pone ``capa`` sobre ``base`` (color sin premultiplicar)."""
    sale = alfa + alfa_base * (1 - alfa)
    c = (capa * alfa[..., None] + base * (alfa_base * (1 - alfa))[..., None]) / np.maximum(sale, 1e-5)[..., None]
    return c, sale


def guarda(ruta, img, alfa=None):
    x = np.clip(img, 0, 1)[..., ::-1]
    if alfa is not None:
        x = np.dstack([x, np.clip(alfa, 0, 1)])
    cv2.imwrite(ruta, np.round(x * 255).astype(np.uint8))


def _curva(puntos, pasos=60):
    p = np.array(puntos, float)
    sale = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for t in np.linspace(0, 1, pasos, endpoint=False):
            sale.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(sale)


def humo(alto, ancho, volutas, semilla=1):
    """Volutas de humo pintadas: una masa suave con muchas hebras que se abren y se cierran.

    Cada voluta: (puntos, ancho máximo, color de fuera, color de dentro, fuerza). Nace gorda y termina en punta."""
    capa, alfa = np.zeros((alto, ancho, 3), np.float32), np.zeros((alto, ancho), np.float32)
    azar = np.random.default_rng(semilla)
    for puntos, gordo, fuera, dentro, fuerza in volutas:
        q = _curva(puntos)
        tang = np.gradient(q, axis=0)
        tang /= np.linalg.norm(tang, axis=1, keepdims=True) + 1e-6
        perp, t = np.stack([-tang[:, 1], tang[:, 0]], 1), np.linspace(0, 1, len(q))
        perfil = np.clip(t / .16, 0, 1) ** .7 * (1 - t) ** .75 * (1 + .22 * np.sin(t * 9 + azar.uniform(0, 6)))
        desvanece = np.clip(t / .22, 0, 1) * np.clip((1 - t) / .12, 0, 1) ** .5
        masa, hebras = np.zeros((alto, ancho), np.float32), np.zeros((alto, ancho), np.float32)
        for (x, y), w, f in zip(q, perfil, desvanece):
            cv2.circle(masa, (int(x * 8), int(y * 8)), max(4, int(gordo * .5 * w * 8)), float(f), -1, cv2.LINE_AA, 3)
        masa = cv2.GaussianBlur(masa, (0, 0), gordo * .09 + .5)
        for h in range(11):
            lado = azar.uniform(-1, 1)
            eje = q + perp * ((lado * .42 + .13 * np.sin(t * azar.uniform(5, 12) + azar.uniform(0, 6))) * gordo * perfil)[:, None]
            una, desde, hasta = np.zeros((alto, ancho), np.float32), azar.uniform(0, .35), azar.uniform(.65, 1)
            for (x, y), w, tt in zip(eje, perfil, t):
                v = np.clip((tt - desde) / .15, 0, 1) * np.clip((hasta - tt) / .2, 0, 1)
                if v > 0:
                    cv2.circle(una, (int(x * 8), int(y * 8)), max(2, int(gordo * azar.uniform(.035, .045) * (w + .15) * 8)), float(v), -1, cv2.LINE_AA, 3)
            hebras = 1 - (1 - hebras) * (1 - cv2.GaussianBlur(una, (0, 0), gordo * .022 + .4) * (.75 if h % 3 else .95))
        orilla = np.clip(masa - cv2.GaussianBlur(masa, (0, 0), gordo * .16), 0, 1)
        m = np.clip((masa * .62 + hebras * .38 + orilla * .5) * fuerza * (masa > .003), 0, 1)
        luz = np.clip(hebras * .85 + orilla * .6, 0, 1)[..., None]
        capa, alfa = encima(capa, alfa, (np.array(fuera) * (1 - luz) + np.array(dentro) * luz).astype(np.float32), m)
    return capa.astype(np.float32), alfa.astype(np.float32)


def hexa(c):
    return tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5))


def reflejo(alto, ancho, puntos, suave, fuerza=.75):
    """Mancha de luz de ventana sobre el vidrio, más llena arriba."""
    m = np.zeros((alto, ancho), np.float32)
    cv2.fillPoly(m, [np.round(np.array(puntos) * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
    ys = np.array(puntos)[:, 1]
    baja = np.clip((ys.max() - np.arange(alto)) / (ys.max() - ys.min()), 0, 1).astype(np.float32)[:, None]
    return cv2.GaussianBlur(m, (0, 0), suave) * (.35 + .65 * baja) * fuerza
