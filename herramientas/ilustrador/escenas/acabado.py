"""El acabado: convierte la foto 3D en ilustración. Pincel (Kuwahara), tinta de grosor variable y luz de cuento."""
import cv2
import numpy as np
import OpenEXR
from numba import njit, prange

TINTA = np.array([0x2a, 0x18, 0x30]) / 255


def abre(ruta):
    """Color (sRGB 0..1), alfa, normales, profundidad y número de objeto."""
    color = cv2.imread(ruta + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535
    canales = {
        n: c.pixels.astype(np.float32)
        for parte in OpenEXR.File(ruta + '.exr', separate_channels=True).parts
        for n, c in parte.channels.items()
    }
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
            m = np.zeros((8, 3))
            s = np.zeros((8, 3))
            w = np.zeros(8)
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
                                p = img[yy, xx, c]
                                m[k, c] += p * g / 8
                                s[k, c] += p * p * g / 8
                        continue
                    t = np.arctan2(v, u) / (np.pi / 4)
                    k0 = int(np.floor(t))
                    f = t - k0
                    for k, peso in ((k0 % 8, 1 - f), ((k0 + 1) % 8, f)):
                        gg = g * peso
                        w[k] += gg
                        for c in range(3):
                            p = img[yy, xx, c]
                            m[k, c] += p * gg
                            s[k, c] += p * p * gg
            tot = 0.0
            o0 = o1 = o2 = 0.0
            for k in range(8):
                if w[k] < 1e-9:
                    continue
                v = 0.0
                for c in range(3):
                    mm = m[k, c] / w[k]
                    v += abs(s[k, c] / w[k] - mm * mm)
                p = 1.0 / (1.0 + (255.0 * np.sqrt(v))**q)
                tot += p
                o0 += p * m[k, 0] / w[k]
                o1 += p * m[k, 1] / w[k]
                o2 += p * m[k, 2] / w[k]
            sale[y, x, 0], sale[y, x, 1], sale[y, x, 2] = o0 / tot, o1 / tot, o2 / tot
    return sale


def rumbo(img, suave=3.0):
    """Hacia dónde corre la forma en cada punto y qué tan marcado es."""
    g = cv2.cvtColor(img.astype(np.float32), cv2.COLOR_RGB2GRAY)
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
    E, F, G = (cv2.GaussianBlur(z, (0, 0), suave) for z in (gx * gx, gx * gy, gy * gy))
    raiz = np.sqrt((E - G)**2 + 4 * F * F)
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
            s = ruido[y, x]
            n = 1.0
            for sentido in (-1.0, 1.0):
                px, py, dx, dy = float(x), float(y), sentido * np.cos(ang[y, x]), sentido * np.sin(ang[y, x])
                for _ in range(largo):
                    px += dx
                    py += dy
                    i, j = int(px + .5), int(py + .5)
                    if i < 0 or j < 0 or i >= ancho or j >= alto:
                        break
                    s += ruido[j, i]
                    n += 1
                    a = ang[j, i]
                    nx, ny = np.cos(a), np.sin(a)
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
    return np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), radio) - .5) * max(1.0, radio * 1.5) + .5, 0, 1) # con menos de 1 quedaría un velo parejo


def _engorda(m, grueso):
    dist = cv2.distanceTransform((m < .5).astype(np.uint8), cv2.DIST_L2, 5)
    return _alisa(np.clip(grueso / 2 + .5 - dist, 0, 1), min(1.3, grueso * .35))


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
    s = np.clip(1 - g * 2, 0, 1)[..., None]**1.5
    l = np.clip(g * 2 - 1, 0, 1)[..., None]
    return np.clip(img + s * np.array(sombra) * .8 + l * np.array(luz), 0, 1)


def nitido(img, fuerza=.5, radio=1.2):
    return np.clip(img + (img - cv2.GaussianBlur(img.astype(np.float32), (0, 0), radio)) * fuerza, 0, 1)


def sin_sueltos(alfa, indice, parte=2e-4):
    """Quita las motas que quedaron separadas del dibujo, como la punta de una brizna que asoma detrás del suelo."""
    n, zona, datos, _ = cv2.connectedComponentsWithStats((alfa > .02).astype(np.uint8), connectivity=8)
    queda = np.concatenate([[False], datos[1:, cv2.CC_STAT_AREA] > alfa.size * parte])[zona]
    return alfa * queda, indice * queda


def sin_vacio(img, alfa):
    """El color sigue un poco más allá de la orilla: así el pincel y la línea no recogen el negro del vacío."""
    lleno = alfa > .98
    _, cerca = cv2.distanceTransformWithLabels((~lleno).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    de = np.zeros(cerca.max() + 1, np.int64)
    de[cerca[lleno]] = np.flatnonzero(lleno)
    return img.reshape(-1, 3)[de[cerca]].reshape(img.shape)


def por_fuera(img, alfa, indice, finas, grueso, delgado, hebras=()):
    """Contorno por fuera: cierra la figura sobre cualquier fondo. Lo de ``finas`` (hojitas) lleva una orilla más delgada.

    ``hebras``: el pasto. Su orilla es apenas un filo de su propio verde: con tinta, las briznas se empastan."""
    silueta, hebra = (indice > 0).astype(np.float32), np.isin(indice, hebras)
    grande = np.maximum(_engorda(silueta * ~np.isin(indice, finas), grueso), _engorda(silueta * ~hebra, delgado))
    dentro = cv2.erode(silueta, np.ones((3, 3))) * cv2.GaussianBlur(silueta, (0, 0), .8)
    if hebra.any():
        filo = _engorda(hebra, 1.6)
        img = img * (1 - np.clip(filo - dentro, 0, 1)[..., None] * .55)
        alfa = np.maximum(alfa, filo)
        grande = grande * (1 - hebra)
        silueta = np.maximum(silueta, filo)
    borde = np.clip(grande - dentro, 0, 1)[..., None]
    return img * (1 - borde) + (img * .12 + TINTA * .66) * borde, np.maximum(grande, alfa * silueta)


def resplandor(img, luz, color, u):
    """Halo alrededor de lo que alumbra, también sobre lo transparente."""
    luz = luz.astype(np.float32)
    halo = np.clip(cv2.GaussianBlur(luz, (0, 0), 16 * u) * .55 + cv2.GaussianBlur(luz, (0, 0), 46 * u) * .75, 0, .8)[..., None]
    return 1 - (1 - np.clip(img, 0, 1)) * (1 - halo * np.array(hexa(color)) * .62), halo[..., 0]


def guarda(ruta, img, alfa=None):
    x = np.clip(img, 0, 1)[..., ::-1]
    if alfa is not None:
        x = np.dstack([x, np.clip(alfa, 0, 1)])
    cv2.imwrite(ruta, np.round(x * 255).astype(np.uint8))


def hexa(c):
    return tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5))
