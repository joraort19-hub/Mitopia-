"""Los telones y el suelo de Trineo veloz: sierra, bosque con cabañas y nieve."""
import cv2
import numpy as np

from lamina import MATERIAS, TAU, Lamina, Materia, curva, elipse, rampa
from trineo import _pino

TINTA = '#2b3d6b'
MATERIAS.update({
    'cal-noche': Materia(['#5d5680', '#8d83a6', '#bfb2c2', '#e4d6d2', '#f6ecdf', '#fffaf0'], tinta='#2a1a1c', escalones=.4, agua=.06),
    'ladrillo': Materia(['#4a1f2c', '#74323a', '#9c4b48', '#c06c5c', '#dd9880', '#f6cdb6'], tinta='#2a1018', escalones=.4, agua=.06),
    'cimiento': Materia(['#3a3f5c', '#555c7c', '#767f9e', '#9ba4be', '#c3cadc', '#eaeef8'], tinta='#1f2238', escalones=.45, agua=.06),
})


def _quebrada(a, b, r, amplio, niveles=5):
    """Línea quebrada de ``a`` a ``b``, como arista de monte: cada nivel mete la mitad de desvío que el anterior."""
    p = np.array([a, b], float)
    for _ in range(niveles):
        m = (p[1:] + p[:-1]) / 2
        d = p[1:] - p[:-1]
        m = m + np.stack([-d[:, 1], d[:, 0]], 1) * r.uniform(-amplio, amplio, (len(m), 1))
        q = np.empty((len(p) + len(m), 2))
        q[::2], q[1::2] = p, m
        p = q
    return p


def _canal(L, z, desde, hasta, ancho, r, color, opaco):
    """Pliegue de la ladera: nace en punta arriba, se abre a media bajada y se deshilacha abajo."""
    desde, hasta = np.array(desde, float), np.array(hasta, float)
    lado = np.array([hasta[1] - desde[1], desde[0] - hasta[0]])
    lado = lado / max(np.linalg.norm(lado), 1e-3)
    medio = desde + (hasta - desde) * r.uniform(.5, .7)
    a = np.concatenate([_quebrada(desde, medio + lado * ancho * .5, r, .16, 3), _quebrada(medio + lado * ancho * .5, hasta + lado * ancho * .3, r, .30, 3)[1:]])
    b = np.concatenate([_quebrada(hasta - lado * ancho * .5 + (hasta - desde) * r.uniform(-.25, .05), medio - lado * ancho * .5, r, .34, 3), _quebrada(medio - lado * ancho * .5, desde, r, .16, 3)[1:]])
    L.pon(L.mancha(np.concatenate([a, b])), color, opaco, z)


def _monte(L, cima, izq, der, semilla, tonos, linea, contraste=1.0):
    """Monte nevado: cara con luz a la izquierda, cara en sombra a la derecha, estribos y nieve brillante en la cima."""
    r = np.random.default_rng(semilla)
    sombra, media, clara, blanca = tonos
    cima, izq, der = (np.array(q, float) for q in (cima, izq, der))
    alto, ancho = izq[1] - cima[1], der[0] - izq[0]
    hombro_i, hombro_d = izq + (cima - izq) * [.52, .40] + [0, -alto * r.uniform(-.09, .02)], der + (cima - der) * [.50, .42] + [0, -alto * r.uniform(-.09, .02)]
    lomo_i = np.concatenate([_quebrada(izq, hombro_i, r, .10), _quebrada(hombro_i, cima, r, .10)[1:]])
    lomo_d = np.concatenate([_quebrada(cima, hombro_d, r, .10), _quebrada(hombro_d, der, r, .10)[1:]])
    z = L.mancha(np.concatenate([lomo_i, lomo_d[1:]]))
    v = np.clip((z.xy[1] - cima[1]) / alto, 0, 1)
    L.pon(z, rampa([clara, clara, media])[(v * 511).astype(int)])
    pie = np.array([cima[0] + ancho * r.uniform(.02, .10), izq[1] + 4])
    espina = np.concatenate([_quebrada(cima, cima + (pie - cima) * .5 + [ancho * r.uniform(-.05, .02), 0], r, .22), _quebrada(cima + (pie - cima) * .5 + [ancho * r.uniform(-.05, .02), 0], pie, r, .22)[1:]])
    s = L.mancha(np.concatenate([espina, lomo_d[::-1]]))                                  # la cara de sombra
    L.pon(s, sombra, .86 * contraste, z)
    en = lambda q, t: np.array([np.interp(t, np.linspace(0, 1, len(q)), q[:, k]) for k in (0, 1)])
    for t in np.sort(r.uniform(.30, .97, 9)):                                             # canales oscuros en la cara con luz
        p = en(lomo_i, t) + [ancho * .012, alto * .02]
        cae = (izq[1] - p[1]) * r.uniform(.40, .85)
        _canal(L, z, p, p + [cae * r.uniform(.10, .42), cae], ancho * r.uniform(.018, .045), r, sombra, .72 * contraste)
    for t in np.sort(r.uniform(.03, .72, 9)):                                             # lomos claros en la cara de sombra
        p = en(lomo_d, t) + [-ancho * .010, alto * .02]
        cae = (der[1] - p[1]) * r.uniform(.35, .8)
        _canal(L, z, p, p + [-cae * r.uniform(.02, .34), cae], ancho * r.uniform(.016, .038), r, clara, .70 * contraste)
    for t in np.linspace(.10, .92, 6):                                                    # estribos que bajan de la espina
        p = en(espina, t)
        cae = (izq[1] - p[1]) * r.uniform(.3, .6)
        _canal(L, z, p, p + [-cae * r.uniform(.5, 1.0), cae], ancho * r.uniform(.016, .034), r, media, .8 * contraste)
    gorro = [en(lomo_i, t) for t in np.linspace(.54, 1, 14)] + [en(espina, t) for t in np.linspace(0, .34, 10)]
    fleco = _quebrada(gorro[-1], gorro[0], r, .55, 5)
    L.pon(L.mancha(np.concatenate([gorro, fleco[1:-1]])), blanca, .92, z)
    for _ in range(26):                                                                   # pinceladas que siguen la caída
        t = r.uniform(.04, .96)
        p = en(lomo_i if t < .5 else lomo_d, 2 * t if t < .5 else 2 * t - 1)
        u = r.uniform(.08, .8)
        p = np.array([p[0], p[1] + (izq[1] - p[1]) * u])
        d = np.array([(1 if t < .5 else -1) * r.uniform(.2, .6), 1]) * alto * r.uniform(.04, .11)
        L.tinta(np.array([p, p + d * .5 + r.uniform(-3, 3, 2), p + d]), linea * r.uniform(.8, 1.6), (blanca, sombra)[r.integers(2)], dentro=z, opaco=.6, vivo=0, punta=(.3, .6))
    m = z.m * np.clip((v - .55) / .45, 0, 1)**1.4                                         # la bruma se junta al pie
    b = L.mancha(np.concatenate([lomo_i, lomo_d[1:]]))
    b.m = m
    L.pon(b, media, .75)
    L.tinta(np.concatenate([lomo_i, lomo_d[1:]]), linea, TINTA, vivo=0, punta=(.24, .24), opaco=.9)


def _pinito(L, x, y, alto, r, tono, nieve):
    """Pino chico de lejos: silueta dentada y dos toques de nieve."""
    w = alto * r.uniform(.24, .30)
    lado = lambda s: [p for i in range(4) for p in ((x + s * w * (.16 + .84 * (i + 1) / 4), y - alto * (.86 - .80 * (i + .9) / 4)), (x + s * w * (.10 + .50 * (i + 1) / 4), y - alto * (.86 - .80 * (i + .98) / 4)))]
    z = L.mancha(np.array([(x, y - alto), *lado(1), (x + w * .1, y), (x - w * .1, y), *lado(-1)[::-1]]))
    L.pon(z, tono)
    for i in range(4):
        q = y - alto * (.90 - .78 * i / 4)
        a = w * (.10 + .20 * i)
        L.tinta(np.array([(x - a * 1.9, q + alto * .13), (x - a * .8, q + alto * .05), (x - a * .1, q + alto * .10)]), alto * .045, nieve, dentro=z, opaco=.9, vivo=0, punta=(.3, .4))


def _ladera(L, y0, tonos, semilla):
    """Nieve lisa hasta la orilla de abajo, con ondas anchas y suaves."""
    r = np.random.default_rng(semilla)
    x = np.linspace(-40, L.ancho + 40, 90)
    orilla = y0 + 16 * np.sin(x / 300 + 1) + 9 * np.sin(x / 130)
    z = L.mancha(np.array([*zip(x, orilla), (L.ancho + 40, L.alto + 40), (-40, L.alto + 40)]))
    v = np.clip((z.xy[1] - y0) / (L.alto - y0), 0, 1)
    L.pon(z, rampa(tonos)[(v * 511).astype(int)])
    for i in range(16):
        x0, y, w = r.uniform(0, L.ancho), y0 + (L.alto - y0) * r.uniform(.14, .96), r.uniform(260, 760)
        t = np.linspace(0, 1, 30)
        lomo = np.stack([x0 + w * (t - .5), y - r.uniform(10, 24) * np.sin(np.pi * t)], 1)
        panza = np.stack([x0 + w * (t[::-1] - .5), y + r.uniform(3, 9) * np.sin(np.pi * t)], 1)
        L.brillo(np.concatenate([lomo, panza]), 7, ('#ffffff', '#86a5d8')[i % 2], (.42, .34)[i % 2])


def sierra(px=4096):
    """Sierra nevada de noche, sin luna ni estrellas; el tercio de abajo es ladera limpia."""
    L = Lamina(4096, 1024, px, semilla=101)
    r = np.random.default_rng(17)
    lejos, medio = ('#7f9cc9', '#96b1da', '#adc5e8', '#c6d8f2'), ('#5f7cb0', '#8ba8d4', '#c2d5f0', '#f4f9ff')
    for i, (x, y, a, b) in enumerate(((180, 330, 620, 520), (760, 380, 480, 460), (1220, 300, 560, 560), (1760, 370, 520, 480), (2300, 310, 560, 580), (2860, 350, 540, 500), (3420, 300, 560, 560), (3960, 350, 540, 480))):
        _monte(L, (x, y), (x - a, 770), (x + b, 770), 60 + i, lejos, 3.2, .8)
    for i, (x, y, a, b) in enumerate(((330, 270, 640, 560), (1150, 150, 760, 700), (1900, 330, 520, 560), (2620, 84, 860, 800), (3480, 240, 680, 640))):
        _monte(L, (x, y), (x - a, 780), (x + b, 780), 80 + i, medio, 5)
    for fila, (y, n, h, tono, nieve) in enumerate(((716, 230, 46, '#7b97c6', '#b9cdec'), (738, 190, 66, '#5b78ab', '#c4d6f2'))):      # bosque al pie, en manchones
        for x in np.sort(r.uniform(-20, 4116, n)):
            if np.sin(x / 210 + fila * 2) + .5 * np.sin(x / 77) > -.15:
                _pinito(L, x, y + 12 * np.sin(x / 300 + 1) + r.uniform(-5, 8), h * r.uniform(.7, 1.25), r, tono, nieve)
    _ladera(L, 726, ['#a3bde6', '#bcd1f0', '#d3e2f7', '#e2edfb'], 3)
    return L


def _ventana(L, q, linea, nieve=True):
    """Ventana encendida: vidrio cálido, cruz, marco y nieve en el alféizar; ``q`` va de arriba a la izquierda, como las manecillas."""
    q = np.array(q, float)
    L.brillo(q, linea * 5, '#ffcf6a', .75)
    z = L.mancha(q)
    v = (z.xy[1] - z.xy[1].min()) / max(np.ptp(z.xy[1]), 1)
    L.pon(z, rampa(['#fff6c4', '#ffd76a', '#f7a63e'])[(np.clip(v, 0, 1) * 511).astype(int)])
    L.tinta(np.array([q[0] * .8 + q[2] * .2, q[0] * .35 + q[3] * .55 + q[2] * .10]), linea * 1.6, '#ffffff', dentro=z, opaco=.6, vivo=0)
    for a, b in ((q[0] + q[1], q[3] + q[2]), (q[0] + q[3], q[1] + q[2])):
        L.tinta(np.array([a / 2, b / 2]), linea * 1.3, '#5a2f18', vivo=0, punta=None)
    L.tinta(q, linea * 2.6, '#2a130c', cerrada=True, vivo=0)
    L.tinta(q, linea * 1.3, '#9a6236', cerrada=True, vivo=0)
    if nieve:
        a, b = q[3], q[2]
        d = b - a
        L.forma(curva(np.array([a + d * -.10 + [0, linea], a + d * .1 + [0, -linea * 2.4], a + d * .55 + [0, -linea * 3], b + d * .10 + [0, linea], b + d * -.2 + [0, linea * 2.6], a + d * .2 + [0, linea * 2.8]]), True, 7), 'nieve-noche', tinta=linea * .7, sombra=(0, 4, 3, .4))


def _casita(L, x, y, k, lado, linea=3.2):
    """Cabaña de entramado: fachada con puerta y tres ventanas, costado, chimenea y techo cargado de nieve. ``lado`` dice hacia dónde se va el costado."""
    f = lambda p: np.asarray(p, float) * [lado * k, k] + [x, y]
    n = lambda a, b, c: (a * lado, b, c)
    viga = lambda a, b, g=9: L.cinta([tuple(f(a)), tuple((f(a) + f(b)) / 2), tuple(f(b))], [g * k] * 3, 'tronco-noche', linea * .8, None, tapas=(False, False))
    for i in range(5):                                                                    # humo
        L.brillo(elipse(*f((118 + 12 * np.sin(i * 1.3) + i * 4, -286 - 26 * i)), (13 + 5 * i) * k, (10 + 3.4 * i) * k), 9 * k, '#e8eefc', .46 - .07 * i)
    chimenea = L.forma(f([(96, -276), (138, -272), (138, -150), (96, -150)]), 'ladrillo', vol=n(-.1, -.05, 1), tinta=linea, sombra=None)
    for j in range(9):
        yb = -268 + 13 * j
        L.tinta(f([(94, yb), (140, yb + 1)]), linea * .5, '#4a1f2c', dentro=chimenea, opaco=.75, vivo=0, punta=None)
        for i in range(3):
            xb = 102 + 15 * i + 7 * (j % 2)
            L.tinta(f([(xb, yb), (xb, yb + 13)]), linea * .5, '#4a1f2c', dentro=chimenea, opaco=.75, vivo=0, punta=None)
    L.forma(f([(90, -286), (144, -282), (144, -268), (90, -271)]), 'cimiento', tinta=linea, sombra=None)
    L.forma(f(curva([(87, -284), (94, -298), (116, -304), (140, -297), (147, -281), (132, -276), (118, -282), (102, -275)], True, 8)), 'nieve-noche', tinta=linea * .9, sombra=None)
    # muros
    L.forma(f([(60, 0), (186, -14), (186, -112), (60, -116)]), 'cal-noche', vol=n(.62, 0, .75), tinta=linea, sombra=None)
    L.forma(f([(-122, 0), (-122, -114), (-31, -216), (60, -114), (60, 0)]), 'cal-noche', vol=n(-.22, -.05, 1), tinta=linea, sombra=None)
    for a, b, tapa in ((-122, 60, 0), (62, 186, -14)):                                    # cimiento de piedra
        t = np.linspace(0, 1, 8 if tapa == 0 else 6)
        for i in range(len(t) - 1):
            x0, x1 = a + (b - a) * t[i], a + (b - a) * t[i + 1]
            y0, y1 = tapa * t[i], tapa * t[i + 1]
            L.forma(f(curva([(x0 + 1, y0 - 2), (x0 + 2, y0 - 17 - (i % 2) * 3), (x1 - 2, y1 - 18 + (i % 2) * 2), (x1 - 1, y1 - 2)], True, 5)), 'cimiento', tinta=linea * .7, sombra=None)
    # vigas
    for a, b, g in (((-117, -18), (-117, -114), 10), ((55, -18), (55, -114), 10), ((-122, -112), (60, -112), 10), ((-31, -112), (-31, -134), 8), ((-92, -112), (-31, -186), 8), ((30, -112), (-31, -186), 8), ((-113, -30), (-100, -106), 7), ((51, -30), (38, -106), 7),
                    ((181, -24), (181, -110), 9), ((62, -112), (186, -109), 9), ((70, -28), (92, -108), 7), ((176, -34), (156, -106), 7)):
        viga(a, b, g)
    # puerta con su tejadito, y ventanas
    puerta = L.forma(f([(-54, -4), (-54, -62), *curva([(-54, -62), (-48, -78), (-31, -85), (-14, -78), (-8, -62)], n=6)[1:-1], (-8, -62), (-8, -4)]), 'tronco-noche', vol='placa', bisel=2 * k, tinta=linea, sombra=None)
    for i in (-42, -31, -20):
        L.tinta(f([(i, -4), (i, -84)]), linea * .55, '#1d0e0c', dentro=puerta, opaco=.7, vivo=0, punta=None)
    L.pon(L.mancha(f(elipse(-15, -38, 2.6))), '#ffd86a')
    L.brillo(f([(-48, -66), (-14, -66), (-14, -50), (-48, -50)]), 4 * k, '#ffcf6a', .5)
    L.forma(f([(-60, 0), (-2, 0), (-6, -8), (-56, -8)]), 'cimiento', tinta=linea * .8, sombra=None)
    L.forma(f(curva([(-70, -80), (-58, -98), (-31, -106), (-4, -98), (8, -80), (0, -74), (-12, -82), (-24, -76), (-38, -83), (-50, -76), (-62, -74)], True, 7)), 'nieve-noche', tinta=linea * .9, sombra=(0, 6, 4, .45))
    _ventana(L, f([(-97, -78), (-67, -78), (-67, -44), (-97, -44)]), linea)
    _ventana(L, f([(5, -78), (35, -78), (35, -44), (5, -44)]), linea)
    _ventana(L, f([(104, -83), (146, -84), (146, -50), (104, -47)]), linea)
    _ventana(L, f([(-44, -166), (-18, -166), (-18, -138), (-44, -138)]), linea)
    # techo: tabla del alero y nieve gruesa que cuelga
    for a, b in (((-31, -226), (-146, -98)), ((-31, -226), (84, -98))):
        viga(a, b, 11)
    techo = L.forma(f(np.concatenate([[(-31, -246)], curva([(-31, -246), (40, -250), (104, -240)], n=8)[1:], curva([(104, -240), (168, -172), (218, -104)], n=8)[1:], curva([(218, -104), (206, -86), (186, -100), (166, -88), (146, -102), (124, -90), (104, -102), (88, -92)], n=7)[1:], [(66, -126)]])), 'nieve-noche',
            vol=n(.34, -.62, .72), tinta=linea, sombra=(0, 9, 6, .5))
    for q, g in (([(52, -226), (92, -222), (122, -196)], 6), ([(66, -196), (92, -172), (100, -146)], 5), ([(128, -178), (158, -150), (170, -122)], 6), ([(112, -150), (128, -130), (132, -112)], 4)):      # la nieve asentada
        L.brillo(f(curva(np.array([*q, *(np.array(q[::-1], float) + [-10, 12])]), True, 8)), 6 * k, '#8fb0e4', .55)
        L.tinta(f(curva(np.array(q, float))), linea * g * .34, '#8fadde', dentro=techo, opaco=.75, vivo=0, punta=(.45, .5))
    for a, b in (((-31, -250), (-156, -106)), ((-31, -250), (96, -100))):                  # los dos faldones de la fachada
        a, b = np.array(a, float), np.array(b, float)
        d = (b - a) / np.linalg.norm(b - a)
        m = np.array([d[1], -d[0]]) * (1 if d[0] > 0 else -1)
        t = np.linspace(0, 1, 7)
        largo = np.linalg.norm(b - a)
        arriba = [a + d * largo * u + m * 9 for u in t]
        abajo = [a + d * largo * u - m * (15 if i % 2 else 8) for i, u in enumerate(t)]
        L.forma(f(curva(np.array([*arriba, b + d * 8, *abajo[::-1]]), True, 7)), 'nieve-noche', tinta=linea, sombra=(0, 7, 5, .45))
    L.forma(f(curva([(-56, -230), (-42, -254), (-31, -262), (-18, -254), (-4, -232), (-18, -226), (-31, -238), (-44, -226)], True, 7)), 'nieve-noche', tinta=None, sombra=None, filo=None)


def bosque(px=4096):
    """Hilera de pinos nevados con cuatro cabañas encendidas; abajo, nieve lisa."""
    L = Lamina(4096, 1024, px, semilla=102)
    r = np.random.default_rng(23)
    for y, n, h, tono, nieve in ((640, 74, 330, '#6480b2', '#93add8'), (676, 62, 300, '#4c689c', '#a9c1e6')):            # al fondo, siluetas de noche
        for x in np.linspace(-60, 4156, n) + r.uniform(-22, 22, n):
            _pinito(L, x, y, h * r.uniform(.72, 1.22), r, tono, nieve)

    def lomo(y, tono, alto):
        x = np.linspace(-40, 4136, 80)
        L.pon(L.mancha(np.array([*zip(x, y + alto * np.sin(x / 260 + y) + alto * .5 * np.sin(x / 97)), (4136, 860), (-40, 860)])), tono)

    lomo(662, '#93add8', 12)
    casas = ((600, 748, 1.62, 1), (1660, 758, 1.80, -1), (2560, 746, 1.56, 1), (3520, 756, 1.72, -1))
    sitios = np.linspace(140, 3956, 27) + r.uniform(-30, 30, 27)
    libres = [q for q in sitios if min(abs(q - c[0] - 40 * c[3]) for c in casas) > 300]
    for i, q in enumerate(libres[::2]):
        _pino(L, q, 716 + 8 * (i % 2), r.uniform(480, 590), 200 + i, 5, .28)
    lomo(702, '#a9c1e6', 9)
    for x, y, k, lado in casas:
        L.brillo(elipse(x + 30 * lado, y - 110, 300, 190), 70, '#ffd98a', .26)
        _casita(L, x, y, k, lado)
    for i, q in enumerate(libres[1::2]):
        _pino(L, q, 778 + 8 * (i % 2), r.uniform(400, 510), 300 + i, 4, .30)
    _ladera(L, 752, ['#b3caec', '#c6d8f3', '#dbe7f9', '#e8f0fc'], 9)
    for x, y, k, lado in casas:                                                           # la luz de las ventanas cae en la nieve
        L.brillo(elipse(x - 10 * lado, y + 58, 200, 22), 20, '#ffdf9a', .55)
    return L


def suelo(px=1024):
    """Nieve del suelo en cuadro que se repite: ondas que dejó el viento, sombras azules suaves y nada que estorbe."""
    L = Lamina(1024, 1024, px, semilla=103)
    n = L.W
    u, v = np.meshgrid(np.arange(n, dtype=np.float32) / n, np.arange(n, dtype=np.float32) / n)
    r = np.random.default_rng(31)

    def nube(a, b):
        """Mancha que embona consigo misma: solo ondas enteras, de ``a`` a ``b`` vueltas por cuadro."""
        q = np.zeros_like(u)
        for _ in range(26):
            i, j = r.integers(-b, b + 1, 2)
            if a <= np.hypot(i, j) <= b:
                q += np.cos(TAU * (i * u + j * v) + r.uniform(0, TAU), dtype=np.float32) / np.hypot(i, j)**.6
        return q / max(np.abs(q).max(), 1e-3)

    grande, media, fina = nube(1, 3), nube(3, 7), nube(9, 20)
    onda = np.sin(TAU * (7 * v + u) + 3.4 * grande + 1.1 * media)
    cresta = np.sign(onda) * np.abs(onda)**.8
    alto = .50 * grande + .30 * cresta * (.55 + .45 * media) + .10 * media + .05 * fina
    dx, dy = np.roll(alto, -1, 1) - np.roll(alto, 1, 1), np.roll(alto, -1, 0) - np.roll(alto, 1, 0)
    luz = np.clip(.62 + (dx * .5 + dy * .85) * n / 34 + .10 * grande, 0, 1)
    t = luz * 4
    t = np.floor(t) + np.clip((t % 1 - .22) / .56, 0, 1)
    rgb = rampa(['#a9c2e8', '#c0d4f1', '#d6e5f8', '#e8f1fc', '#f8fbff'])[(np.clip(t / 4, 0, 1) * 511).astype(int)]
    L.c[..., :3], L.c[..., 3] = cv2.GaussianBlur(rgb.astype(np.float32), (0, 0), .8), 1
    for i in range(70):                                                                   # destellos de la nieve, lejos de la orilla
        x, y = r.uniform(24, 1000, 2)
        L.brillo(elipse(x, y, 2.4, 2.4), 1.2, '#ffffff', r.uniform(.5, .95))
    L.caja = (0, 0, L.W, L.H)
    return L
