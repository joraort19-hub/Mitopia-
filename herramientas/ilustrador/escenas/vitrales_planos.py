"""Lo plano de la Sala de los Vitrales: la perspectiva del dibujo de JROV, el piso de lajas, la alfombra y el vitral de la luna."""
import math

import cv2
import numpy as np

# La cámara del dibujo de JROV (2688 × 1512): dónde está el horizonte, a qué altura mira y cuánto abarca.
ANCHO, ALTO = 2688, 1512
FUGA, FOCO, OJO = (1600, 948), 1646, 1.7
PISO = (-6.0, 4.2, 4.6, 22.0)                                 # x0, x1, fondo0, fondo1, en metros
POR_METRO = 170
ALFOMBRA = (-.34, 9.35, 2.55)                                 # x, fondo, radio


_giro = lambda r, a0, a1, x=0, y=0, n=24: [(x + r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(a0, a1, n)]
# Las runas de la Maga: agua, brote, cristal, llama y viento. Son inventadas, no de un alfabeto que exista.
SENAS = (([(x, .32 * math.sin(x * 5) - .4) for x in np.linspace(-.8, .8, 24)], [(x, .32 * math.sin(x * 5) + .4) for x in np.linspace(-.8, .8, 24)]),
         ([(0, 1), (0, -.1)], _giro(.5, 0, math.pi / 2, -.5, -.1), _giro(.5, math.pi, math.pi / 2, .5, -.1)),
         ([(0, -1), (.62, -.2), (0, 1), (-.62, -.2), (0, -1)], [(-.62, -.2), (.62, -.2)]),
         ([(0, -1), (.55, .1), (.42, .75), (0, 1), (-.42, .75), (-.55, .1), (0, -1)], [(0, .1), (0, .6)]),
         ([(-.8, -.1), (.35, -.1), *_giro(.34, math.pi / 2, -math.pi * .9, .35, -.44)], [(-.5, .5), (.7, .5)]))


def en_piso(x, y):
    """Del dibujo al piso: a qué x y a qué fondo cae ese punto."""
    fondo = FOCO * OJO / (np.asarray(y, float) - FUGA[1])
    return (np.asarray(x, float) - FUGA[0]) * fondo / FOCO, fondo


def al_dibujo():
    """Matriz que lleva un punto de la lámina del piso (en sus píxeles) a su lugar en el dibujo."""
    x0, _, _, f1 = PISO
    a_metros = np.array([[1 / POR_METRO, 0, x0], [0, -1 / POR_METRO, f1], [0, 0, 1]])
    return np.array([[FOCO, FUGA[0], 0], [0, FUGA[1], FOCO * OJO], [0, 1, 0]]) @ a_metros


def lajas(semilla=5):
    """Piso de piedras irregulares visto desde arriba, con sus juntas hondas."""
    az = np.random.default_rng(semilla)
    x0, x1, f0, f1 = PISO
    an, al = round((x1 - x0) * POR_METRO), round((f1 - f0) * POR_METRO)
    paso = .43 * POR_METRO
    gx, gy = np.meshgrid(np.arange(-1, an / paso + 2), np.arange(-1, al / paso + 2))
    gx = gx + .5 * (gy % 2)
    p = np.stack([gx.ravel(), gy.ravel()], 1) * paso + az.uniform(-.30, .30, (gx.size, 2)) * paso
    marca = np.full((al, an), 0, np.int32)
    d1, d2 = np.full((al, an), 1e9, np.float32), np.full((al, an), 1e9, np.float32)
    yy, xx = np.mgrid[0:al, 0:an].astype(np.float32)
    ruido = lambda s, k: cv2.GaussianBlur(az.standard_normal((al, an)).astype(np.float32), (0, 0), s) * s * k
    xx, yy = xx + ruido(16, 3.4), yy + ruido(16, 3.4)
    for k, (cx, cy) in enumerate(p):
        a, b, c, d = (int(np.clip(v, 0, m)) for v, m in ((cx - 2 * paso, an), (cx + 2 * paso, an), (cy - 2 * paso, al), (cy + 2 * paso, al)))
        if a >= b or c >= d:
            continue
        r = np.hypot(xx[c:d, a:b] - cx, yy[c:d, a:b] - cy)
        gana = r < d1[c:d, a:b]
        d2[c:d, a:b] = np.where(gana, d1[c:d, a:b], np.minimum(d2[c:d, a:b], r))
        d1[c:d, a:b] = np.where(gana, r, d1[c:d, a:b])
        marca[c:d, a:b] = np.where(gana, k, marca[c:d, a:b])
    canto = (d2 - d1) / 2                                     # qué tan lejos está la junta
    tonos = np.array([(196, 172, 134), (184, 158, 122), (172, 152, 122), (204, 180, 138), (178, 164, 136), (190, 160, 126)], np.float32)
    img = tonos[az.integers(0, len(tonos), len(p))][marca] * az.uniform(.90, 1.08, len(p)).astype(np.float32)[marca][..., None]
    mancha = ruido(26, .30) + ruido(7, .22)
    img *= (1 + .06 * np.clip(mancha, -2, 2))[..., None]
    img *= (1 - .20 * np.exp(-canto / (.030 * POR_METRO)))[..., None]
    junta = np.clip((canto - .010 * POR_METRO) / 1.4 + .5, 0, 1)[..., None]
    return (img * junta + np.array([92, 72, 54], np.float32) * (1 - junta)).clip(0, 255).astype(np.uint8)


def alfombra(lado=1600):
    """Alfombra redonda de la Maga Prisma: la constelación del Dragón, rodeada por las fases de la luna."""
    s = 2
    n = lado * s
    img = np.zeros((n, n, 3), np.uint8)
    c, u = n // 2, n / 2
    P = lambda r, a: (round(c + r * u * math.cos(a)), round(c + r * u * math.sin(a)))
    oro, claro, hondo, medio, vino = (232, 184, 86), (255, 236, 176), (32, 38, 84), (54, 66, 128), (120, 48, 92)
    for r, color in ((1.0, oro), (.985, vino), (.93, oro), (.918, medio), (.72, oro), (.708, hondo)):
        cv2.circle(img, (c, c), round(r * u), color, -1, cv2.LINE_AA)
    for k in range(72):                                       # dientes de la orilla
        a = k / 72 * math.tau
        cv2.fillPoly(img, [np.array([P(.985, a - .030), P(.985, a + .030), P(.938, a)])], oro, cv2.LINE_AA)
    for k in range(12):                                       # fases de la luna, y entre una y otra una estrella
        a = k / 12 * math.tau
        luna(img, *P(.82, a), .062 * u, (k - 6) / 6, claro, medio)
        x, y = P(.82, a + math.tau / 24)
        estrella(img, x, y, .036 * u, oro)
    az = np.random.default_rng(4)
    for _ in range(150):
        r, a = .69 * math.sqrt(az.uniform()), az.uniform(0, math.tau)
        cv2.circle(img, P(r, a), round(az.uniform(.0022, .0055) * u), (176, 190, 236), -1, cv2.LINE_AA)
    dragon = [(.50, -.30), (.34, -.42), (.22, -.30), (.36, -.16), (.50, -.30), (.36, -.16), (.18, -.02), (.30, .16), (.24, .36), (.02, .42), (-.14, .28), (-.06, .06),
              (-.20, -.12), (-.42, -.10), (-.52, .10), (-.40, .30)]
    punto = lambda q: (round(c + q[0] * u), round(c + q[1] * u))
    for a, b in zip(dragon, dragon[1:]):
        cv2.line(img, punto(a), punto(b), oro, round(.009 * u), cv2.LINE_AA)
    for k, q in enumerate(dragon):
        estrella(img, *punto(q), (.062 if k in (0, 6, 10, 15) else .044) * u, claro)
    return cv2.resize(img, (lado, lado), interpolation=cv2.INTER_AREA)


def luna(img, x, y, r, fase, claro, oscuro):
    """Luna en su fase: 0 es llena; hacia -1 y 1 se va quedando en un hilo de luz."""
    m = math.ceil(r) + 2
    yy, xx = np.mgrid[-m:m + 1, -m:m + 1]
    disco = np.clip(r + .5 - np.hypot(xx, yy), 0, 1)
    tapa = np.clip(r * 1.02 + .5 - np.hypot(xx - math.copysign(2.05 * r * (1 - abs(fase) * .86), fase), yy), 0, 1) if fase else 0
    luz = (disco * (1 - tapa))[..., None]
    trozo = img[y - m:y + m + 1, x - m:x + m + 1]
    trozo[:] = trozo * (1 - disco[..., None]) + (np.array(claro) * luz + np.array(oscuro) * .72 * (1 - luz)) * disco[..., None]


def estrella(img, x, y, r, color, puntas=8):
    q = [(x + r * (1 if k % 4 == 0 else .52 if k % 2 == 0 else .20) * math.cos(k / 8 * math.pi), y + r * (1 if k % 4 == 0 else .52 if k % 2 == 0 else .20) * math.sin(k / 8 * math.pi))
         for k in range(2 * puntas)]
    cv2.fillPoly(img, [np.round(np.array(q)).astype(int)], color, cv2.LINE_AA)


def vitral_de_la_luna(ancho=700, alto=900):
    """El vitral que la Maga tiene a medio hacer: luna, estrellas y runas, partido en vidrios con su plomo."""
    s = 2
    w, h = ancho * s, alto * s
    az = np.random.default_rng(8)
    cx, cy, r = w * .5, h * .43, w * .33
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d, a = np.hypot(xx - cx, yy - cy), np.arctan2(yy - cy, xx - cx)
    gajo = np.floor((a + math.pi) / math.tau * 16).astype(int)
    fuera = (d > r * 1.0).astype(int) + (d > r * 1.42) + (d > r * 1.95)
    zona = np.where(fuera == 0, 0, fuera * 20 + (gajo + fuera * (d > r * 1.42)) % 16)
    luna = (d < r * .94) & (np.hypot(xx - cx - r * .40, yy - cy + r * .14) > r * .74)
    zona = np.where(luna, 1, zona)
    piso_ = yy > h * .84
    zona = np.where(piso_, 200 + np.floor(xx / w * 5).astype(int), zona)
    azules = np.array([(48, 92, 196), (78, 70, 190), (40, 140, 206), (112, 78, 200), (54, 172, 200), (142, 92, 210)], np.float32)
    img = azules[(zona * 7 + zona // 20) % len(azules)]
    img = np.where((zona == 0)[..., None], np.array([36, 42, 110], np.float32), img)
    img = np.where((zona == 1)[..., None], np.array([255, 218, 112], np.float32), img)
    img = np.where((zona >= 200)[..., None], np.array([(196, 84, 120), (226, 140, 70), (120, 176, 96), (226, 140, 70), (196, 84, 120)], np.float32)[np.clip(zona - 200, 0, 4)], img)
    brillo = cv2.GaussianBlur(az.standard_normal((h, w)).astype(np.float32), (0, 0), 30)
    img = img * (1.02 + .16 * brillo / brillo.std())[..., None]
    img = (img * 1.12).clip(0, 255).astype(np.uint8)
    for x, y, k in ((cx + r * .42, cy - r * .10, .20), (cx + r * .16, cy + r * .42, .11), (cx + r * .60, cy + r * .36, .09), (w * .14, h * .10, .13), (w * .86, h * .10, .13)):
        estrella(img, x, y, k * r * 1.6, (255, 246, 206))
    cambio = np.zeros((h, w), np.uint8)
    cambio[:, 1:] |= zona[:, 1:] != zona[:, :-1]
    cambio[1:] |= zona[1:] != zona[:-1]
    plomo = cv2.dilate(cambio, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    img[plomo > 0] = (44, 38, 48)
    for k, senas in enumerate(SENAS):                         # una seña en cada vidrio de abajo
        for trazo in senas:
            q = np.array(trazo, float) * h * .042 + [w * (k + .5) / 5, h * .92]
            cv2.polylines(img, [np.round(q).astype(int)], False, (255, 240, 196), 9, cv2.LINE_AA)
    return cv2.resize(img, (ancho, alto), interpolation=cv2.INTER_AREA)


def vitral_de_la_estrella(ancho=420, alto=520):
    """Vitral chico, ya terminado: una estrella de ocho puntas sobre gajos de colores."""
    s = 2
    w, h = ancho * s, alto * s
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = xx - w * .5, yy - h * .5
    d, a = np.hypot(x, y) / (w * .5), np.arctan2(y, x) + math.pi / 8
    punta = np.abs((a / (math.pi / 4)) % 1 - .5) * 2            # 1 en la punta de la estrella, 0 entre dos
    gajo = np.floor(a / (math.pi / 4)).astype(int) % 8
    zona = np.where(d < .30 + .52 * punta**1.6, 1 + gajo % 2, 10 + gajo + 10 * (d > .93))
    zona = np.where(d < .20, 0, zona)
    colores = {0: (255, 240, 190), 1: (255, 206, 92), 2: (240, 150, 70)}
    tonos = np.array([(72, 150, 206), (126, 92, 200), (70, 178, 160), (206, 92, 140)], np.float32)
    img = tonos[(zona + zona // 10) % 4]
    for q, tono in colores.items():
        img = np.where((zona == q)[..., None], np.array(tono, np.float32), img)
    cambio = np.zeros((h, w), np.uint8)
    cambio[:, 1:] |= zona[:, 1:] != zona[:, :-1]
    cambio[1:] |= zona[1:] != zona[:-1]
    img = img.astype(np.uint8)
    img[cv2.dilate(cambio, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0] = (44, 38, 48)
    return cv2.resize(img, (ancho, alto), interpolation=cv2.INTER_AREA)
