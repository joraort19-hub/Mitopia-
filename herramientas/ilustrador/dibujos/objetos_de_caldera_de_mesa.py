"""Objetos de Caldera de Engranes para la repisa y el techo: vela de cuarzo, taza volcán, maceta, barómetro, faroles y ventilador."""
import numpy as np

from adornos import cadena, vela
from lamina import Lamina, caja, curva, densa, elipse, gira, normales
from mecanica import COBRE, LATON, NEGRO, cano, chispas, cuarzo, engranaje, farol, nubecita, remaches, tuerca
from naturaleza import de_tabla
from objetos_del_centro import resorte
from orfebre import Torno, perla, torneado, tubos


def roca(L, puntos, mat='roca-noche', tinta=6.4, semilla=1, grietas=5, sombra=(4, 16, 14, .4), **mas):
    """Peñasco de caras suaves con grietas y vetas de luz."""
    q = curva(puntos, True, 9)
    z = L.forma(q, mat, tinta=tinta, sombra=sombra, filo=(10, .2, .18), **mas)
    r = np.random.default_rng(semilla)
    a, b = q.min(0), q.max(0)
    for _ in range(grietas):
        p = [r.uniform(a + (b - a) * .12, a + (b - a) * [.88, .6])]
        for _ in range(3):
            p.append(p[-1] + r.uniform([-26, 14], [26, 52]))
        L.tinta(curva(np.array(p)), 5, de_tabla(mat, .04), dentro=z, vivo=0, opaco=.7, punta=(.1, .6))
        L.tinta(curva(np.array(p)) + [5, 3], 3, de_tabla(mat, .9), dentro=z, vivo=0, opaco=.45, punta=(.1, .6))
    for _ in range(grietas * 5):
        L.pon(L.mancha(elipse(*r.uniform(a, b), 5, 4)), (de_tabla(mat, .1), de_tabla(mat, .85))[int(r.integers(2))], .5, z)
    return z


def vela_de_cuarzo(px=1024):
    """Racimo de cuarzos rosas y lilas con una vela en el más alto, sobre su roca."""
    L = Lamina(1240, 1420, px, semilla=291, origen=(-20, -20))
    cx = 590
    L.brillo(elipse(cx, 640, 330, 380), 60, '#ffd1f0', .8)
    roca(L, [(cx - 470, 1250), (cx - 400, 1090), (cx - 220, 1010), (cx, 980), (cx + 230, 1010), (cx + 410, 1090), (cx + 480, 1250), (cx + 380, 1340), (cx, 1366), (cx - 370, 1340)], semilla=3, grietas=6)
    # cuarzos de atrás hacia adelante
    for x, y, h, w, g, m in ((-250, 1100, 470, 130, -26, 'amatista-clara'), (260, 1100, 500, 134, 24, 'amatista-clara'), (-130, 1090, 620, 148, -11, 'cristal-rosa'), (150, 1090, 600, 146, 12, 'cristal-rosa')):
        cuarzo(L, cx + x, y, h, w, g, m, 5.4)
    # el más alto, cortado a nivel para sostener la vela
    w, y0, y1 = 118, 470, 1130
    todo = np.array([(cx - w, y1), (cx - w, y0 + 8), (cx - w * .46, y0 - 24), (cx + w * .5, y0 - 24), (cx + w, y0 + 8), (cx + w, y1)], float)
    z = L.forma(todo, 'cristal-rosa', vol='placa', tinta=5.8, sombra=(3, 14, 12, .34), filo=None, sube=.06)
    for a, b, s in ((-w, -w * .42, .16), (-w * .42, w * .46, .04), (w * .46, w, -.12)):
        L.forma(np.array([(cx + a, y1), (cx + a, y0 + 8 + (24 if abs(a) < w else 0)), (cx + b, y0 + 8 + (24 if abs(b) < w else 0)), (cx + b, y1)], float), 'cristal-rosa', vol=(0, 0, 1), tinta=0, sombra=None, dentro=z, sube=s)
    L.forma(np.array([(cx - w, y0 + 8), (cx - w * .46, y0 - 24), (cx + w * .5, y0 - 24), (cx + w, y0 + 8), (cx + w * .46, y0 + 32), (cx - w * .42, y0 + 32)], float), 'cristal-rosa', vol=(0, -.7, .7), tinta=3.6, sombra=None, sube=.2)
    for a in (-w * .42, w * .46):
        L.tinta(np.array([(cx + a, y0 + 32), (cx + a, y1)]), 3.6, '#ffffff', dentro=z, vivo=0, opaco=.75, punta=(.05, .05))
    L.pon(L.mancha(np.array([(cx - w * .86, y1 - 120), (cx - w * .86, y0 + 60), (cx - w * .60, y0 + 74), (cx - w * .60, y1 - 170)])), '#ffffff', .6, z)
    L.tinta(todo, 5.8, de_tabla('cristal-rosa', 0), cerrada=True, vivo=.4)
    vela(L, cx, y0 + 2, 210, 58, mat='felpa-blanca', semilla=4)
    # los chiquitos del pie
    for x, y, h, ww, g, m in ((-330, 1190, 260, 96, -30, 'cristal-rosa'), (340, 1190, 270, 98, 30, 'cristal-rosa'), (-190, 1200, 310, 104, -14, 'amatista-clara'), (200, 1200, 300, 104, 15, 'amatista-clara'), (-40, 1226, 250, 100, -5, 'amatista-clara'), (80, 1240, 190, 84, 9, 'cristal-rosa')):
        cuarzo(L, cx + x, y, h, ww, g, m, 5)
    roca(L, [(cx - 440, 1290), (cx - 300, 1212), (cx - 120, 1226), (cx + 60, 1236), (cx + 260, 1206), (cx + 440, 1286), (cx + 330, 1352), (cx, 1372), (cx - 330, 1352)], semilla=8, grietas=4, sombra=(1, -5, 8, .3))
    chispas(L, ((cx - 260, 620, 34), (cx + 280, 600, 36), (cx + 170, 900, 26), (cx - 120, 860, 24)), '#ffffff')
    return L.encuadra()


def taza(px=1024):
    """Taza en forma de volcán con chocolate de lava burbujeante, asa de roca y platito de piedra."""
    L = Lamina(1360, 1440, px, semilla=292, origen=(-20, -20))
    cx = 620
    for x, y, k, s in ((cx - 80, 330, 1.05, 2), (cx + 110, 270, .8, 5), (cx + 10, 190, .6, 8)):
        nubecita(L, x, y, k, s)
    # platito
    T = Torno(cx, [(500, 1200), (560, 1216), (548, 1250), (380, 1300), (300, 1318)], .20)
    z = torneado(L, T, 'piedra-tibia', 7, (4, 18, 15, .4))
    L.tinta(elipse(cx, 1200, 420, 82), 5, de_tabla('piedra-tibia', .1), cerrada=True, dentro=z, vivo=.3, opaco=.6)
    L.sombra(L.mancha(elipse(cx, 1210, 400, 74)), 0, 8, 12, .4)
    # asa de roca
    asa = curva([(cx + 250, 640), (cx + 420, 610), (cx + 530, 720), (cx + 520, 880), (cx + 390, 990), (cx + 300, 980)], n=22)
    za = L.cinta(asa, [90, 96, 92, 90, 88, 84], 'roca-volcan', 6.8, (5, 18, 15, .38), filo=(10, .2, .18))
    e = densa(asa, cada=3)
    n = normales(e)
    for i in range(30, len(e) - 20, 42):
        L.tinta(curva([e[i] + n[i] * 40, e[i + 8] + n[i] * 8, e[i + 2] - n[i] * 34]), 5, de_tabla('roca-volcan', .05), dentro=za, vivo=0, opaco=.65, punta=(.1, .4))
    # volcán
    T = Torno(cx, curva([(236, 470), (262, 520), (300, 700), (356, 920), (400, 1120), (380, 1200)], n=16), .20)
    z = torneado(L, T, 'roca-volcan', 7.8, (6, 24, 20, .4))
    r = np.random.default_rng(6)
    for g in np.linspace(-80, 80, 12):                                                                      # surcos de la ladera
        v = np.linspace(r.uniform(.05, .25), r.uniform(.7, .98), 26)
        q = np.array([T.punto(t, g + 5 * np.sin(t * 11 + g)) for t in v])
        L.tinta(q, 8, de_tabla('roca-volcan', .10), dentro=z, vivo=0, opaco=.5, punta=(.2, .4))
        L.tinta(q + [7, 0], 4, de_tabla('roca-volcan', .85), dentro=z, vivo=0, opaco=.45, punta=(.2, .4))
    # lava que escurre
    boca = elipse(cx, 474, 246, 52, 0, 80, de=184, a=-4)
    chorros = [(cx + 242, 480), (cx + 252, 560), (cx + 222, 640), (cx + 196, 560), (cx + 160, 600), (cx + 150, 740), (cx + 112, 820), (cx + 74, 740), (cx + 62, 640), (cx + 16, 600), (cx - 22, 650), (cx - 30, 780), (cx - 70, 858), (cx - 114, 780), (cx - 118, 650), (cx - 160, 590), (cx - 186, 640), (cx - 192, 740), (cx - 226, 780), (cx - 254, 700), (cx - 250, 560), (cx - 244, 480)]
    L.forma(np.concatenate([boca, curva(chorros, n=8)[2:-2]]), 'cristal-magma', tinta=6, sombra=(2, 12, 10, .36), filo=(11, .24, .12))
    for x, y, h in ((-88, 650, 110), (100, 640, 100), (-222, 600, 90)):
        L.tinta(np.array([(cx + x, y), (cx + x + 3, y + h)]), 15, '#fff0b0', vivo=0, opaco=.8, punta=(.4, .4))
    # chocolate de lava en el cráter
    L.forma(elipse(cx, 470, 246, 54), 'roca-volcan', vol=(0, -.5, .8), tinta=6, sombra=None, filo=(7, .2, .16))
    zl = L.forma(elipse(cx, 476, 206, 40), 'cristal-magma', vol=(0, 0, 1), tinta=4.8, sombra=None, sube=.06)
    L.tinta(elipse(cx - 10, 476, 150, 25, de=150, a=400), 9, '#ffe066', dentro=zl, vivo=0, opaco=.9, punta=(.3, .5))
    for x, y, a in ((-110, 462, 34), (36, 450, 44), (128, 470, 28), (-30, 484, 22)):
        zb = L.forma(elipse(cx + x, y, a, a * .92), 'cristal-magma', tinta=4.4, sombra=(1, 5, 4, .28), sube=.10)
        L.pon(L.mancha(elipse(cx + x - a * .32, y - a * .36, a * .22, a * .15, -30)), '#ffffff', .95, zb)
    # carita del volcán
    x, y = cx + 26, 1010
    for s in (-1, 1):
        L.pon(L.mancha(elipse(x + s * 96, y, 25, 34)), NEGRO)
        L.pon(L.mancha(elipse(x + s * 96 - 8, y - 13, 10, 12)), '#ffffff')
        L.pon(L.mancha(elipse(x + s * 96 + 8, y + 14, 5, 6)), '#ffffff', .9)
        L.brillo(elipse(x + s * 154, y + 40, 29, 18), 8, '#ff7a5a', .9)
    L.tinta(curva([(x - 30, y + 28), (x - 14, y + 42), (x, y + 44), (x + 14, y + 42), (x + 30, y + 28)]), 8, NEGRO, vivo=0, punta=(.14, .14))
    # dos malvaviscos en el plato
    for a, b, g in ((cx - 470, 1190, -14), (cx - 420, 1226, 12)):
        L.forma(gira(caja(a - 38, b - 34, 76, 62, 20), g, (a, b)), 'merengue', tinta=5, sombra=(2, 9, 8, .32), filo=(6, .16, .12))
    return L.encuadra()


def _hoja_de_chapa(L, x, y, largo, giro, mat='mar-verde', tinta=5):
    f = lambda q: gira(np.asarray(q, float) * largo, giro) + [x, y]
    z = L.forma(f(curva([(0, 0), (.30, -.24), (.70, -.24), (1, 0), (.70, .24), (.30, .24)], True, 9, picos=(0, 3))), mat, vol='placa', tinta=tinta, sombra=(2, 9, 8, .32), filo=(largo * .04, .26, .16), bisel=largo * .07)
    L.tinta(f([(.06, 0), (.90, 0)]), tinta * .8, de_tabla(mat, .06), dentro=z, vivo=0, opaco=.7, punta=(.1, .4))
    for t in (.28, .48, .68):
        for s in (-1, 1):
            L.tinta(f([(t, 0), (t + .14, s * .14)]), tinta * .55, de_tabla(mat, .06), dentro=z, vivo=0, opaco=.6, punta=(.1, .4))
    remaches(L, f([(.12, 0)]), largo * .045, LATON, tinta * .6)


def maceta(px=1024):
    """Maceta de cobre con manivela, tallo de resorte y una flor de engranes con centro de rubí."""
    L = Lamina(1240, 1600, px, semilla=293, origen=(-20, -20))
    cx = 560
    # tallo: resorte alrededor de una varilla
    L.cinta(np.array([(cx, 1090), (cx, 480)], float), [18, 18], 'plata', 4.4, (3, 10, 9, .3))
    for x, y, l, g in ((cx - 4, 930, 250, 206), (cx + 4, 860, 250, -28)):
        _hoja_de_chapa(L, x, y, l, g)
    resorte(L, np.array([cx, 1080.0]), np.array([cx, 560.0]), 50, 9, 'plata', 4.4, 19)
    # flor: tres engranes encimados y pétalos
    fx, fy = cx, 400
    for i in range(10):
        g = i * 36
        q = gira(curva([(110, 0), (190, -64), (290, -58), (336, 0), (290, 58), (190, 64)], True, 9), g) + [fx, fy]
        z = L.forma(q, LATON if i % 2 else COBRE, tinta=5.8, sombra=(3, 12, 10, .34), filo=(9, .26, .16))
        L.tinta(gira(np.array([(170, 0), (290, 0)]), g) + [fx, fy], 5, de_tabla(COBRE, .1), dentro=z, vivo=0, opaco=.6, punta=(.1, .5))
    engranaje(L, fx, fy, 214, 14, LATON, 6, tinta=6.4, radios=6, sombra=(3, 14, 12, .38))
    engranaje(L, fx, fy, 138, 10, 'plata', 10, tinta=5.6, radios=0, sombra=(2, 11, 9, .36))
    L.forma(elipse(fx, fy, 88, 88), LATON, tinta=5, sombra=(1, 7, 6, .32), filo=(6, .26, .16))
    z = L.forma(elipse(fx, fy, 68, 68), 'corazon', tinta=5.4, sombra=None, filo=(7, .24, .16))
    for g in range(0, 360, 60):
        v, w = [np.array([np.cos(np.radians(g + d)), np.sin(np.radians(g + d))]) for d in (0, 60)]
        L.tinta(np.array([[fx, fy] + v * 32, [fx, fy] + v * 66]), 3.4, '#ffc0c8', dentro=z, vivo=0, opaco=.75, punta=None)
        L.tinta(np.array([[fx, fy] + v * 32, [fx, fy] + w * 32]), 3.4, '#ffc0c8', dentro=z, vivo=0, opaco=.8, punta=None)
    L.pon(L.mancha(elipse(fx - 26, fy - 30, 19, 11, -34)), '#ffffff', .95, z)
    # manivela al costado
    L.cinta(np.array([(cx + 230, 1290), (cx + 400, 1290)], float), [40, 40], LATON, 5.4, (3, 12, 10, .34), filo=(5, .26, .16))
    L.cinta(np.array([(cx + 396, 1300), (cx + 396, 1150)], float), [42, 36], 'plata', 5.4, (3, 12, 10, .34), filo=(5, .26, .16))
    L.cinta(np.array([(cx + 380, 1146), (cx + 500, 1146)], float), [58, 58], 'corazon', 5.6, (3, 12, 10, .34), filo=(7, .24, .14))
    perla(L, cx + 396, 1292, 27, COBRE, 5)
    # maceta
    T = Torno(cx, [(262, 1120), (240, 1230), (206, 1440), (190, 1480)], .18)
    torneado(L, T, COBRE, 7.6, (6, 22, 18, .4), aros=(T.en(1420), ))
    B = Torno(cx, [(292, 1046), (300, 1064), (296, 1130), (278, 1146)], .18)
    torneado(L, B, COBRE, 7, (2, 14, 12, .38))
    L.forma(elipse(cx, 1048, 262, 44), 'chocolate', vol=(0, -.2, .97), tinta=5, sombra=None)                    # la tierra
    _r = np.random.default_rng(3)
    for _ in range(26):
        a, q = _r.uniform(0, 6.28), _r.uniform(.2, .9)
        L.pon(L.mancha(elipse(cx + 250 * q * np.cos(a), 1048 + 36 * q * np.sin(a), 7, 4)), ('#7a4a2a', '#2c140c')[int(_r.integers(2))], .7)
    L.cinta(np.array([(cx, 1052), (cx, 1000)], float), [30, 26], LATON, 4.4, None)
    resorte(L, np.array([cx, 1052.0]), np.array([cx, 940.0]), 50, 2, 'plata', 4.4, 19)
    remaches(L, [B.punto(.55, g) for g in np.linspace(-76, 76, 9)], 13)
    remaches(L, [T.punto(T.en(1452), g) for g in np.linspace(-70, 70, 7)], 11)
    for g, r, d, m in ((-34, 62, 9, LATON), (14, 84, 11, LATON), (54, 50, 8, 'plata')):
        engranaje(L, *T.punto(T.en(1300 + (g == 14) * 14), g), r, d, m, 8, tinta=5, radios=4 if r > 60 else 3)
    chispas(L, ((fx - 300, fy - 260, 34), (fx + 300, fy - 230, 30), (cx - 380, 1080, 24)))
    return L.encuadra()


def barometro(px=1024):
    """Barómetro de cobre con carátula de volcán, aguja de flama y un tubo de cristal con burbujas de lava."""
    L = Lamina(1400, 1420, px, semilla=294, origen=(-20, -20))
    cx, cy, R = 560, 700, 480
    # tubo de lava, unido por dos caños
    tx = cx + 660
    cano(L, curva([(cx + 380, 380), (cx + 540, 330), (tx, 360)]), 56, COBRE, (.5, ), tinta=5.6)
    cano(L, curva([(cx + 380, 1020), (cx + 540, 1070), (tx, 1040)]), 56, COBRE, (.5, ), tinta=5.6)
    L.brillo(caja(tx - 80, 340, 160, 740, 70), 26, '#ffb36b', .7)
    zv = L.forma(caja(tx - 66, 330, 132, 760, 62), 'hielo', vol='placa', tinta=6, sombra=(4, 16, 14, .34), bisel=20)
    lava = curva([(tx - 50, 560), (tx - 20, 540), (tx + 16, 566), (tx + 50, 546), (tx + 50, 1030), (tx + 30, 1070), (tx - 30, 1070), (tx - 50, 1030)], True, 8)
    zl = L.forma(lava, 'cristal-magma', tinta=0, sombra=None, dentro=zv)
    L.tinta(curva([(tx - 50, 560), (tx - 20, 540), (tx + 16, 566), (tx + 50, 546)]), 7, '#ffe066', vivo=0, opaco=.95, punta=None)
    for x, y, r in ((-16, 1000, 30), (20, 900, 24), (-18, 820, 19), (14, 740, 26), (-12, 650, 16), (6, 600, 11)):
        z = L.forma(elipse(tx + x, y, r, r), 'pez-sol', tinta=3.6, sombra=None, dentro=zl, sube=.06)
        L.pon(L.mancha(elipse(tx + x - r * .34, y - r * .36, r * .22, r * .16)), '#ffffff', .95, z)
    for x, y, r in ((-14, 480, 15), (16, 430, 11)):
        L.forma(elipse(tx + x, y, r, r), 'cristal-magma', tinta=3.4, sombra=None)
    L.tinta(np.array([(tx - 42, 420), (tx - 42, 1010)]), 13, '#ffffff', vivo=0, opaco=.8, punta=(.2, .2))
    for y, s in ((300, 1), (1060, -1)):
        T = Torno(tx, [(76, y), (92, y + 16), (92, y + 60), (76, y + 78)], .18)
        torneado(L, T, COBRE, 5.8, (2, 11, 9, .34))
        remaches(L, [T.punto(.5, g) for g in (-50, 0, 50)], 9)
        perla(L, tx, y - 12 if s > 0 else y + 104, 25, LATON, 4.8)
    # argolla de colgar
    L.forma(elipse(cx, cy - R - 60, 66, 66), LATON, menos=[elipse(cx, cy - R - 60, 40, 40)], tinta=5.8, sombra=(2, 9, 8, .34), filo=(7, .26, .16))
    L.forma(caja(cx - 60, cy - R - 34, 120, 70, 16), COBRE, tinta=5.6, sombra=(2, 9, 8, .34), filo=(6, .26, .16))
    # marco
    L.forma(elipse(cx, cy, R, R), COBRE, tinta=8, sombra=(7, 26, 22, .4), filo=(16, .26, .16))
    L.forma(elipse(cx, cy, R - 74, R - 74), LATON, tinta=6, sombra=(1, 9, 8, .32), filo=(8, .26, .16))
    r = R - 104
    z = L.forma(elipse(cx, cy, r, r), 'crema', vol=(0, -.1, .99), tinta=6, sombra=None)
    remaches(L, [(cx + (R - 38) * np.cos(np.radians(g)), cy + (R - 38) * np.sin(np.radians(g))) for g in range(0, 360, 24)], 16)
    # cielo y volcán en la carátula
    X, Y = z.xy
    t = np.clip((Y - cy + r) / (2 * r), 0, 1)[..., None]
    L.pon(z, np.array([1, .97, .92]) * (1 - t) + np.array([1, .84, .62]) * t)
    v = curva([(cx - 330, cy + 330), (cx - 210, cy + 170), (cx - 96, cy - 6), (cx - 64, cy - 30), (cx + 64, cy - 30), (cx + 96, cy - 6), (cx + 210, cy + 170), (cx + 330, cy + 330), (cx, cy + 460)], True, 9, picos=(3, 4))
    zm = L.forma(v, 'roca-volcan', tinta=5, sombra=None, dentro=z, filo=(8, .2, .16))
    L.forma(curva([(cx - 66, cy - 30), (cx + 66, cy - 30), (cx + 92, cy + 30), (cx + 60, cy + 60), (cx + 44, cy + 140), (cx + 14, cy + 90), (cx - 14, cy + 70), (cx - 40, cy + 200), (cx - 66, cy + 90), (cx - 90, cy + 40)], True, 8), 'cristal-magma', tinta=4, sombra=None, dentro=zm)
    for x, y, a in ((-150, 262, 34), (150, 268, 38), (-60, 306, 30), (66, 312, 26)):
        L.forma(elipse(cx + x, cy + y, a * 1.5, a), 'roca-volcan', tinta=3.6, sombra=None, dentro=zm, sube=-.06)
    # marcas
    for i, g in enumerate(np.linspace(-215, 35, 26)):
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        L.tinta(np.array([[cx, cy] + u * (r - (50 if i % 5 == 0 else 32)), [cx, cy] + u * (r - 14)]), 9 if i % 5 == 0 else 5, NEGRO, vivo=0, punta=None)
    # aguja de flama
    g = -58
    f = lambda q: gira(np.asarray(q, float), g) + [cx, cy]
    L.sombra(L.mancha(f([(-60, -14), (290, 0), (-60, 14)])), 4, 12, 10, .4)
    L.forma(f(curva([(-110, 0), (-70, -34), (-20, -18), (60, -20), (120, -56), (190, -50), (218, -16), (322, 0), (218, 16), (190, 50), (120, 56), (60, 20), (-20, 18), (-70, 34)], True, 8, picos=(0, 7))), 'fuego-naranja', tinta=5.4, sombra=None, filo=(6, .24, .1))
    L.forma(f(curva([(110, 0), (140, -26), (190, -20), (262, 0), (190, 20), (140, 26)], True, 8, picos=(3, ))), 'sol', tinta=0, sombra=None)
    engranaje(L, cx, cy, 56, 9, LATON, 5, tinta=4.8, radios=0)
    # cristal
    L.pon(L.mancha(np.concatenate([elipse(cx, cy, r - 24, r - 24, de=190, a=250), elipse(cx + 34, cy + 40, r - 60, r - 60, de=250, a=190)])), '#ffffff', .62, z)
    L.tinta(elipse(cx, cy, r, r), 6, '#40200c', cerrada=True, vivo=.35)
    return L.encuadra()


def guirnalda(px=1024):
    """Cuerda con cinco faroles de jaula de cobre, focos de filamento y luciérnagas mecánicas."""
    L = Lamina(1900, 1140, px, semilla=295, origen=(-20, -20))
    x0, x1 = 70, 1790
    cuerda = lambda x: 90 + 260 * (1 - ((np.asarray(x, float) - (x0 + x1) / 2) / ((x1 - x0) / 2))**2)
    xs = np.linspace(x0, x1, 120)
    lugares = np.linspace(x0 + 190, x1 - 190, 5)
    largos = (120, 190, 110, 190, 120)
    for x, l in zip(lugares, largos):
        L.cinta(np.array([(x, cuerda(x)), (x, cuerda(x) + l)], float), [13, 13], 'cuero', 4, (2, 7, 6, .28))
    from orfebre import cordon
    cordon(L, np.stack([xs, cuerda(xs)], 1), 26, 'cuero', 3.4, sombra=(3, 10, 9, .32), cerrado=False)
    for x in (x0, x1):
        L.forma(elipse(x, cuerda(x) - 4, 46, 46), LATON, menos=[elipse(x, cuerda(x) - 4, 24, 24)], tinta=5.4, sombra=(2, 8, 7, .32), filo=(6, .26, .16))
    for i, (x, l) in enumerate(zip(lugares, largos)):
        tuerca(L, x, float(cuerda(x)), 30, LATON, 15, .40, 4.4)
        farol(L, x, float(cuerda(x)) + l - 8, 1.22, COBRE, 'foco', 5.4)
    # luciérnagas mecánicas
    for x, y, k, s in ((330, 900, 1.0, 1), (1130, 960, .9, -1), (1500, 860, .85, 1), (720, 160, .7, -1), (1180, 150, .7, 1)):
        f = lambda q: np.asarray(q, float) * [k * s, k] + [x, y]
        L.brillo(f(elipse(-40, 6, 44, 40)), 14 * k, '#ffe066', .95)
        for a in (-62, -22):
            L.forma(f(gira(elipse(38, 0, 44, 17), a, (0, 0)) + [4, -16]), 'hielo', tinta=3.6, sombra=None)
        L.forma(f(elipse(-34, 6, 28, 23)), 'sol', tinta=4, sombra=(1, 5, 4, .28), sube=.1)
        L.forma(f(caja(-14, -18, 42, 46, 14)), COBRE, tinta=4, sombra=(1, 5, 4, .28), filo=(4, .26, .16))
        L.forma(f(elipse(42, 2, 23, 23)), COBRE, tinta=4.2, sombra=(1, 5, 4, .28), filo=(4, .26, .16))
        L.pon(L.mancha(f(elipse(48, 0, 7, 9))), NEGRO)
        L.pon(L.mancha(f(elipse(46, -4, 3, 3.6))), '#ffffff')
        L.tinta(f(curva([(46, -20), (54, -40), (68, -46)])), 4 * k, NEGRO, vivo=0, punta=None)
        perla(L, *f([(70, -47)])[0], 6 * k, LATON, 2.6, None)
        engranaje(L, *f([(6, 4)])[0], 17 * k, 7, LATON, 0, tinta=2.6, radios=0, sombra=None)
    return L.encuadra()


def ventilador(px=1024):
    """Ventilador de techo de cuatro aspas de cobre, con engranes a la vista, foco de ámbar y cadena con tuerca."""
    L = Lamina(1900, 1300, px, semilla=296, origen=(-20, -20))
    cx, cy = 920, 560
    # rosetón y tubo
    torneado(L, Torno(cx, curva([(150, 40), (152, 62), (120, 96), (74, 116), (50, 124)], n=14), .22), COBRE, 6.4, (2, 12, 10, .34))
    T = Torno(cx, [(36, 110), (36, 400)], .22)
    torneado(L, T, LATON, 5.4, (4, 14, 12, .32))
    L.tinta(np.array([(cx - 15, 140), (cx - 15, 390)]), 9, '#ffffff', vivo=0, opaco=.7, punta=(.2, .2))
    # aspas en perspectiva: dos al fondo y dos al frente
    def aspa(g, frente):
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g)) * .34])
        n = np.array([-np.sin(np.radians(g)), np.cos(np.radians(g)) * .34])
        P = lambda r, w: np.array([cx, cy]) + v * r + n * w
        L.cinta(np.array([P(120, 0), P(380, 0)]), [52, 44], LATON, 5.2, (3, 12, 10, .32), filo=(5, .26, .16))
        q = curva([P(300, -92), P(420, -150), P(720, -176), P(836, -120), P(850, 0), P(836, 120), P(720, 176), P(420, 150), P(300, 92)], True, 10)
        L.forma(q + [0, 17], COBRE, tinta=6, sombra=(5, 22, 18, .34), sube=-.18)
        z = L.forma(q, COBRE, vol=(v[0] * -.18, -.55, .80), tinta=6.4, sombra=None, filo=(9, .26, .16), sube=.04 if frente else -.04)
        for w in (-96, 0, 96):
            L.tinta(np.array([P(350, w * .7), P(800, w)]), 5, de_tabla(COBRE, .1), dentro=z, vivo=0, opaco=.55, punta=(.1, .1))
        L.tinta(np.array([P(420, -112), P(790, -136)]), 13, '#ffffff', dentro=z, vivo=0, opaco=.5, punta=(.3, .3))
        remaches(L, [P(r, w) for r in (340, 404) for w in (-44, 44)], 11, LATON)
    for g in (-34, -146):
        aspa(g, False)
    # caja del motor con engranes a la vista
    M = Torno(cx, [(130, 420), (196, 450), (216, 500), (216, 610), (180, 660), (120, 690)], .26)
    torneado(L, M, COBRE, 7.2, (5, 20, 17, .4), aros=(M.en(486), M.en(626)))
    for g in (34, 146):
        aspa(g, True)
    torneado(L, Torno(cx, [(206, 566), (206, 640), (170, 684), (110, 704)], .26), COBRE, 6.6, (2, 14, 12, .38))
    engranaje(L, cx - 16, 560, 150, 14, LATON, 4, tinta=6, radios=5, aplasta=.80, sombra=(3, 13, 11, .38))
    engranaje(L, cx + 146, 640, 74, 9, 'plata', 10, tinta=5, radios=4, aplasta=.86)
    engranaje(L, cx - 160, 650, 62, 8, 'plata', 4, tinta=5, radios=3, aplasta=.86)
    # foco de ámbar
    L.brillo(elipse(cx, 840, 210, 180), 60, '#ffe9a8', .95)
    torneado(L, Torno(cx, [(104, 690), (112, 706), (108, 744), (92, 756)], .22), LATON, 5.6, (1, 9, 8, .34))
    foco = curva([(cx - 90, 752), (cx - 150, 850), (cx - 118, 960), (cx, 1010), (cx + 118, 960), (cx + 150, 850), (cx + 90, 752), (cx, 772)], True, 12)
    z = L.forma(foco, 'sol', tinta=6.4, sombra=(2, 12, 10, .3), filo=(11, .22, .1), sube=.10)
    L.brillo(elipse(cx, 880, 74, 70), 26, '#fffbe4', .95)
    L.tinta(np.array([(cx - 30, 780), (cx - 40, 890), (cx - 14, 850), (cx, 900), (cx + 14, 850), (cx + 40, 890), (cx + 30, 780)]), 7, '#ff8a1c', dentro=z, vivo=0, punta=None)
    L.pon(L.mancha(gira(elipse(cx - 86, 850, 17, 44), 14, (cx - 86, 850))), '#ffffff', .9, z)
    # cadena de jalar
    tubos(L, cadena(np.array([(cx + 150, 700), (cx + 172, 1090)], float), 0, largo=30, ancho=21, grueso=4), 'plata', 2.8, (2, 8, 7, .3))
    tuerca(L, cx + 174, 1132, 48, 'plata', 0, .44, 5, relleno=COBRE)
    chispas(L, ((cx - 330, 880, 26), (cx + 360, 900, 28)))
    return L.encuadra()
