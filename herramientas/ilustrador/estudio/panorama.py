"""Vistas anchas con las nueve tierras de JROV: cielo de acuarela, su mar y sus islas, llevados a la hora que pide la escena."""
import cv2
import numpy as np

from invierno import une
from lamina import TAU, Zona, curva, elipse, hexa, paso, rampa, ruido
from personaje import Pieza, coloca

HORIZONTE_DEL_MAR = .336        # en la vista del Mirador, dónde acaba el cielo
NOCHE = ('#0b1440', '#1c3078', '#3a62b4', '#86b8ea', '#eef8ff')
TIBIO = np.array([1.0, .84, .52], np.float32)


def _toda(L, hasta=None):
    alto = L.H if hasta is None else min(int(round((hasta - L.o[1]) * L.e)), L.H)
    return Zona(L, 0, 0, np.ones((alto, L.W), np.float32))


def cielo(L, colores, sitios, hasta, semilla=1, onda=.05):
    """Aguada de arriba hasta ``hasta``, con las manchas suaves del papel mojado."""
    z = _toda(L, hasta)
    n = cv2.resize(ruido(z.alto // 6 + 2, z.ancho // 6 + 2, 46 * L.e / 2, semilla), (z.ancho, z.alto), interpolation=cv2.INTER_CUBIC)
    t = np.clip((z.xy[1] - L.o[1]) / (hasta - L.o[1]) + onda * n, 0, 1)
    L.pon(z, rampa(colores, sitios)[(t * 511).astype(int)])
    return z


def estrellas(L, n, hasta, semilla=1, grandes=(), color='#ffffff', desde=0):
    """Polvo de estrellas, más cerrado arriba, y unas cuantas de cuatro puntas."""
    r = np.random.default_rng(semilla)
    for _ in range(n):
        x, y = r.uniform(0, L.ancho), desde + (hasta - desde) * r.beta(1.0, 1.7)
        s = r.choice([.8, 1.2, 1.7, 2.4], p=[.42, .33, .17, .08])
        L.pon(L.mancha(elipse(x, y, s, n=12)), ('#ffffff', '#cfe6ff', '#ffe9b8')[int(r.integers(3))], r.uniform(.45, 1))
    for x, y, q in grandes:
        L.brillo(elipse(x, y, q * .8), q * .7, '#8fc4ff', .5)
        L.destello(x, y, q, color)


def velo(L, x, y, rx, ry, color, fuerza, giro=0):
    """Mancha de luz muy difusa: Vía Láctea, resplandor del horizonte."""
    X, Y = _toda(L).xy
    g = np.radians(giro)
    u, v = ((X - x) * np.cos(g) + (Y - y) * np.sin(g)) / rx, (-(X - x) * np.sin(g) + (Y - y) * np.cos(g)) / ry
    m = np.exp(-(u * u + v * v)) * fuerza
    a = L.c[..., 3:]
    L.c[..., :3] = L.c[..., :3] * (1 - m[..., None]) + hexa(color) * m[..., None] * a


def nubarron(L, x, y, ancho, alto, semilla, claro, oscuro, linea, tinta=2.6, opaco=1.0):
    """Banco de nubes de acuarela: copetes con su línea fina, y la panza que se deshace en el cielo."""
    r = np.random.default_rng(semilla)
    n = max(4, int(ancho / 84))
    t = (np.arange(n) + .5) / n
    altos = alto * (.34 + .66 * np.sin(np.pi * t)**.8) * r.uniform(.70, 1.06, n)
    copetes = [(x - ancho / 2 + ancho * t[i], y - altos[i] * .42, ancho / n * r.uniform(.66, .86), altos[i] * .62) for i in range(n)]
    capa = L.capa()
    q = une(*[elipse(*c, n=70) for c in copetes], fino=3)
    q = max(q, key=len) if isinstance(q, list) else q
    z = capa.mancha(q)
    X, Y = z.xy
    luz = np.zeros(z.m.shape, np.float32)
    for a, b, w, h in copetes:                                                            # cada copete redondea su propia luz, sin raya de por medio
        u, v = (X - a) / w, (Y - b) / h
        luz = np.maximum(luz, np.clip(1.05 - np.hypot(u * .9 + .22, v * .9 + .34) * .78, 0, 1) * (np.hypot(u, v) < 1.02))
    luz = cv2.GaussianBlur(luz, (0, 0), 3.4 * L.e)
    capa.pon(z, hexa(oscuro) + (hexa(claro) - hexa(oscuro)) * paso(.12, .92, luz)[..., None])
    for a, b, w, h in copetes[1:-1]:                                                      # rizos sueltos, como los que dibuja JROV
        capa.tinta(elipse(a + w * .08, b + h * .30, w * .62, h * .62, de=212, a=318, n=40), tinta * .8, linea, dentro=z, punta=(.4, .4), opaco=.38)
    capa.tinta(q, tinta, linea, cerrada=True, vivo=.3, opaco=.8)
    Y = _toda(L).xy[1]
    capa.c *= (paso(y + alto * .12, y - alto * .30, Y) * opaco)[..., None]
    capa.caja = (0, 0, L.W, L.H)
    v = L.c
    v[...] = v * (1 - capa.c[..., 3:]) + capa.c


def mar(L, vista, horizonte, tonos=None, sol=None, fuerza=1.0, parejo=0.0):
    """El mar de JROV desde el horizonte hasta abajo. ``tonos`` lo cambia de hora; ``sol`` corre su reflejo a esa ``x`` y ``parejo`` lo apaga."""
    c = vista.c[int(vista.c.shape[0] * HORIZONTE_DEL_MAR) + 3:, :, :3]
    y0 = int(round((horizonte - L.o[1]) * L.e))
    alto, ancho = L.H - y0, L.W
    k = max((ancho + 1) / c.shape[1], (alto + 1) / c.shape[0])
    if sol is not None:                                                                   # su sol cae en .785 del ancho
        k = max(k, ancho * 1.0 / c.shape[1] * max(1, abs(sol / L.ancho - .785) * 1.6 + 1))
    c = cv2.resize(c, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC).clip(0, 1)
    x0 = 0 if sol is None else int(np.clip(.785 * c.shape[1] - sol * L.e, 0, c.shape[1] - ancho))
    c = c[:alto, x0:x0 + ancho]
    if tonos:
        g = c @ np.array([.30, .59, .11], np.float32)
        if parejo:
            chico = cv2.resize(g, None, fx=.05, fy=.05, interpolation=cv2.INTER_AREA)
            lejos = cv2.resize(cv2.GaussianBlur(chico, (0, 0), chico.shape[1] * .05), (g.shape[1], g.shape[0]), interpolation=cv2.INTER_CUBIC)
            g = g - (lejos - .44) * parejo
        t = np.clip((g - .20) / .66, 0, 1)**1.3
        c = c * (1 - fuerza) + rampa(tonos)[(t * 511).astype(int)] * fuerza
    L.c[y0:, :, :3], L.c[y0:, :, 3] = c, 1
    L.caja = (0, 0, L.W, L.H)
    L.tinta(np.array([(L.o[0], horizonte), (L.o[0] + L.ancho, horizonte)], float), 1.6, tonos[1] if tonos else '#5a7f8c', punta=None, opaco=.8)


def a_la_hora(pieza, luz='#5a76c8', fondo='#0c1238', baja=.10, prende=1.0, viva=.55):
    """La misma tierra a otra hora: la luz la tiñe entera y se quedan prendidas sus ventanas, faroles y lava. ``viva`` es cuánto color propio conserva."""
    c = pieza.c.copy()
    a = np.maximum(c[..., 3:], 1e-4)
    v = c[..., :3] / a
    g = (v @ np.array([.30, .59, .11], np.float32))[..., None]
    fuego = paso(.62, .86, v[..., :1]) * paso(.34, .58, v[..., :1] - v[..., 2:3]) * paso(.40, .62, g) * prende
    noche = (v * viva + g * (1 - viva)) * hexa(luz) * 1.16 + hexa(fondo) * baja * (1 - g)
    noche = noche + paso(.72, 1, g) * .16                                                 # lo claro agarra la luna
    c[..., :3] = np.clip(noche * (1 - fuego) + np.minimum(v * 1.10 + .06, 1) * fuego, 0, 1) * a
    return Pieza(c, pieza.x0, pieza.y0)


def tierra(L, pieza, x, y, ancho, reflejo=.30, luz=None):
    """Pone una de las nueve tierras: ``x`` es su centro, ``y`` su orilla de enfrente, con su reflejo roto en el agua."""
    c = pieza.c
    xs, ys = np.nonzero(c[..., 3].max(0) > .02)[0], np.nonzero(c[..., 3].max(1) > .02)[0]
    q = Pieza(c[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1])
    k = ancho / q.c.shape[1]
    centro = (q.c.shape[1] / 2, q.c.shape[0])
    if reflejo:
        h = int(q.c.shape[0] * .55)
        r = cv2.GaussianBlur(q.c[::-1][:h], (0, 0), 7).copy()
        filas = np.arange(h)
        for i in filas:                                                                    # el agua lo parte en renglones
            r[i] = np.roll(r[i], int(9 * np.sin(i / 11) + 5 * np.sin(i / 4.3)), axis=0)
        r *= (reflejo * (1 - filas / h)**1.4)[:, None, None]
        coloca(L, Pieza(r.astype(np.float32)), (centro[0], 0), (x, y - ancho * .03), 0, k)
    if luz:
        L.brillo(elipse(x, y - ancho * .22, ancho * .46, ancho * .22), ancho * .09, luz, .34)
    coloca(L, q, centro, (x, y), 0, k)


def fugaz(L, x, y, largo, giro=28, k=1.0, claro='#fffbe6', cola='#8fd0ff'):
    """Estrella fugaz: la cabeza en (x, y) y la cola hacia atrás y arriba."""
    g = np.radians(giro)
    u = np.array([np.cos(g), -np.sin(g)])
    p = np.array([x, y], float)
    for w, c, o in ((9, cola, .22), (4.6, '#dff4ff', .5), (1.9, '#ffffff', .95)):
        L.tinta(np.stack([p + u * largo * t for t in np.linspace(1, 0, 24)]), np.linspace(.2, w * k, 8), c, punta=None, opaco=o)
    L.brillo(elipse(x, y, 7 * k), 8 * k, '#bfe6ff', .7)
    L.destello(x, y, 15 * k, claro)


def luciernagas(L, lista, color='#ffe27a'):
    for x, y, r in lista:
        L.brillo(elipse(x, y, r * 2.0), r * 1.9, color, .75)
        L.pon(L.mancha(elipse(x, y, r * .55, n=16)), '#fffce0')


def cortina(L, y0, alto, fase, abajo, encima, fuerza, hasta):
    """Cortina de aurora: orilla de abajo viva y rayos que se apagan hacia arriba."""
    z = _toda(L, hasta)
    X, Y = z.xy
    u = X / L.ancho
    orilla = y0 + 34 * np.sin(u * 7.2 + fase) + 16 * np.sin(u * 16 + fase * 2)
    d = (orilla - Y) / alto
    rayo = .70 + .30 * np.sin(u * 150 + 5 * np.sin(u * 15 + fase)) * np.sin(u * 47 + fase)
    m = fuerza * np.exp(-np.maximum(d, 0) * 2.3) * paso(-.06, .03, d) * rayo * (.55 + .45 * np.sin(u * TAU * .9 + fase))
    L.pon(Zona(L, 0, 0, m.astype(np.float32)), hexa(abajo) + (hexa(encima) - hexa(abajo)) * paso(.10, .85, d)[..., None])


def lomita(L, puntos, mat, tinta=4.0):
    """Loma del primer plano que cierra la vista por abajo."""
    p = curva(puntos, n=16)
    return L.forma(np.concatenate([p, [(p[-1, 0], L.alto + 60), (p[0, 0], L.alto + 60)]]), mat, tinta=tinta, sombra=None, redondo=.5)


def camino_de_luz(L, x, y0, y1, abre, color='#fff3c8', semilla=1, n=150):
    """Reflejo de la luna o del sol en el agua: rayitas acostadas que se abren hacia quien mira."""
    r = np.random.default_rng(semilla)
    for _ in range(n):
        t = r.beta(1.0, 1.25)
        y, w = y0 + (y1 - y0) * t, abre * (.22 + .78 * t)
        a, l = x + r.normal(0, .34) * w, w * r.uniform(.05, .20)
        L.tinta(np.array([(a - l, y), (a, y + r.uniform(-.8, .8)), (a + l, y)]), 1.2 + 3.0 * t, color, punta=(.4, .4), opaco=r.uniform(.35, .85) * (1 - .4 * t))


def con_su_luz(L, pinta, luz, fondo='#0c1238', baja=.10, prende=0.0, viva=.85):
    """Pinta el primer plano aparte y lo lleva a la hora de la vista: ``pinta(capa)`` lo dibuja con sus colores de día."""
    capa = L.capa()
    pinta(capa)
    capa.c = a_la_hora(Pieza(capa.c), luz, fondo, baja, prende, viva).c
    capa.caja = (capa.caja[0], capa.caja[1], min(capa.caja[2], L.W), min(capa.caja[3], L.H))
    L.pega(capa)
