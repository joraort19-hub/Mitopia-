"""Los tres tipos de expedición: el paseo, la aventura y el gran viaje."""
import numpy as np

import materiales  # noqa: F401 (registra telas, maderas y metales)
from cielos import lucecitas, nube
from flores import florecita
from lamina import MATERIAS, Lamina, Materia, caja, curva, densa, elipse, gira, materia, paso
from naturaleza import Hoja, hoja
from orfebre import estrella, perla
from premios import huella

MATERIAS.update({
    'mimbre': Materia(['#7a4312', '#a8661f', '#d09038', '#eab65e', '#f8d894', '#fff2cc'], fino=22, rebote='#ff9a5a', tinta='#4e2608', escalones=.3, agua=.04),
    'lona-mochila': Materia(['#8a2f1c', '#b8482a', '#dc6a3e', '#f2925e', '#ffc096', '#fff0e2'], fino=22, rebote='#ffd06a', tinta='#54190c', escalones=.3, agua=.05),
    'cuero-suela': Materia(['#8a4e1c', '#b8742e', '#dc9c4c', '#f2c078', '#fde0ae', '#fff8e8'], fino=22, rebote='#ff9a6a', tinta='#54290c', escalones=.3, agua=.04),
})


def _tejido(L, z, x0, x1, y0, y1, comba, paso_x=25, paso_y=19):
    """Trama de cesta: tiras que pasan una por encima y otra por debajo."""
    t = materia('mimbre').tinta
    cx, medio = (x0 + x1) / 2, (x1 - x0) / 2
    filas = int((y1 - y0) / paso_y) + 1
    cols = int((x1 - x0) / paso_x) + 1
    for j in range(filas):
        for i in range(cols):
            x, y = x0 + (i + .5) * paso_x, y0 + j * paso_y
            y += comba * (1 - ((x - cx) / medio)**2)
            w = paso_x * (.92 if (i + j) % 2 else .46)
            q = curva([(x - w, y), (x - w * .8, y - paso_y * .44), (x + w * .8, y - paso_y * .44), (x + w, y), (x + w * .8, y + paso_y * .44), (x - w * .8, y + paso_y * .44)], True, 6)
            if (i + j) % 2:
                L.forma(q, 'mimbre', tinta=2.4, sombra=None, dentro=z)
            else:
                L.tinta(np.array([(x - w * .5, y + paso_y * .3), (x + w * .5, y + paso_y * .3)]), 2.6, t, dentro=z, opaco=.7)


def _sandalia(L, x, y, k, giro):
    """Sandalia de dedo, acostada: suela, plantilla y su tira en V con una florecita en la punta."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    planta = curva([(-92, 4), (-76, -24), (-34, -26), (14, -32), (64, -32), (96, -8), (88, 20), (46, 32), (-4, 24), (-46, 24), (-78, 26)], True, 12)
    L.forma(f(planta + [0, 15]), 'cuero-suela', tinta=6 * k, sombra=(1, 10, 9, .32), sube=-.22)
    z = L.forma(f(planta), 'tela-crema', vol='placa', bisel=9 * k, tinta=6 * k, sombra=None)
    L.tinta(f(planta * .82), 3.4 * k, '#d8a868', dentro=z, cerrada=True, vivo=0, opaco=.8)
    for p in ([(58, -2), (34, -34), (2, -46), (-30, -25)], [(58, -2), (36, -8), (4, -2), (-22, 25)]):
        L.cinta(f(curva(p, n=14)), [15 * k, 22 * k, 24 * k], 'tela-roja', tinta=5 * k, sombra=(1, 5, 4, .32))
    florecita(L, *f([(58, -8)])[0], 23 * k, 'algodon-amarillo', 4 * k)


def paseo(px=512):
    """Canastita de picnic con su mantel, algo de comer y las sandalias al lado."""
    L = Lamina(1024, 1024, px, semilla=601)
    asa = curva([(292, 470), (300, 250), (408, 132), (512, 112), (616, 132), (724, 250), (732, 470)], n=22)
    L.cinta(asa, [34, 36, 34], 'mimbre', tinta=9, sombra=(2, 9, 8, .3))
    e = densa(asa, cada=26)
    for a, b in zip(e[:-1], e[1:]):
        u = (b - a) / max(np.linalg.norm(b - a), 1e-6)
        n = np.array([-u[1], u[0]])
        L.tinta(np.array([a - n * 13 - u * 6, a + n * 13 + u * 6]), 4, materia('mimbre').tinta, punta=(.1, .1), opaco=.75)
    # lo que se asoma: pan, manzana y botella
    L.cinta(np.array([(640, 440), (694, 268)]), [66, 58], 'miel', tinta=8, sombra=(2, 8, 7, .3))
    for t in (.28, .50, .72):
        p = np.array([640., 440.]) * (1 - t) + np.array([694., 268.]) * t
        L.tinta(curva([p + [-22, 6], p + [0, -8], p + [20, -6]]), 6, '#fff0c8', punta=(.3, .3))
    L.forma(curva([(356, 460), (356, 330), (372, 292), (388, 270), (388, 226), (430, 226), (430, 270), (446, 292), (462, 330), (462, 460)], True, 12, picos=(0, 4, 5, 9)), 'agua-viva', tinta=8, sombra=(2, 8, 7, .3))
    L.forma(caja(380, 200, 58, 36, 10), 'corcho', vol='placa', bisel=8, tinta=7, sombra=None)
    L.tinta(curva([(376, 340), (374, 380), (376, 420)]), 8, '#ffffff', opaco=.85)
    L.pon(L.mancha(curva([(364, 366), (410, 358), (455, 366), (455, 460), (364, 460)], True, 8, picos=(0, 2, 3, 4))), '#ff9ab8', .95)
    L.tinta(curva([(366, 367), (410, 358), (453, 367)]), 6, '#ffe0ea', punta=(.1, .1))
    fruta = L.forma(curva([(552, 336), (590, 318), (626, 350), (622, 412), (590, 450), (552, 440), (514, 450), (482, 412), (478, 350), (514, 318)], True, 12), 'cereza', tinta=8, sombra=(2, 8, 7, .3))
    L.pon(L.mancha(elipse(510, 360, 13, 24, 24)), '#ffffff', .8, dentro=fruta)
    L.cinta(curva([(552, 342), (556, 318), (570, 298)]), [9, 8], 'madera-oscura', tinta=5, sombra=None)
    hoja(L, Hoja((562, 318), (622, 288), 32, comba=.12, nervios=4), 'olivo', tinta=5.5, sombra=None)
    # el cuerpo de la canasta
    q = curva([(246, 470), (512, 506), (778, 470), (748, 640), (706, 780), (640, 812), (512, 826), (384, 812), (318, 780), (276, 640)], True, 14, picos=(0, 2))
    z = L.forma(q, 'mimbre', tinta=10, sombra=(6, 16, 16, .32), redondo=.8)
    _tejido(L, z, 246, 778, 520, 836, 26)
    borde = L.mancha(q)                                                                                              # la trama se oscurece hacia las orillas
    borde.m = borde.m * np.clip(np.abs((borde.xy[0] - 512) / 262)**3, 0, 1) * .5
    L.pon(borde, '#7a3c0c', .7, dentro=z)
    # mantel de cuadritos doblado sobre la orilla
    t = curva([(300, 440), (512, 470), (724, 440), (742, 500), (690, 560), (640, 536), (574, 628), (512, 588), (450, 628), (384, 536), (334, 560), (282, 500)], True, 10, picos=(0, 2, 4, 6, 8, 10))
    p = L.forma(t, 'tela-crema', tinta=8, sombra=(2, 12, 10, .36), redondo=.35)
    X, Y = p.xy
    u, v = X + (Y - 500) * .10 * np.sign(X - 512), Y - 34 * (1 - ((X - 512) / 220)**2)
    a, b = (np.floor(u / 26) % 2 == 0), (np.floor(v / 26) % 2 == 0)
    for zona, o in ((a, .5), (b, .5)):
        c = L.mancha(t)
        c.m = c.m * zona.astype(np.float32)
        L.pon(c, '#e8483e', o, dentro=p)
    L.tinta(curva([(300, 446), (512, 478), (724, 446)]), 6, '#ffffff', dentro=p, opaco=.8, punta=(.1, .1))
    L.tinta(t, 8, materia('tela-crema').tinta, cerrada=True, vivo=.3)
    for s in (-1, 1):                                                                                                # donde el asa se amarra
        g = np.array([512 + s * 232, 474.])
        L.forma(caja(g[0] - 27, g[1] - 24, 54, 62, 14), 'cuero-suela', vol='placa', bisel=9, tinta=7, sombra=(2, 6, 5, .35))
        perla(L, g[0], g[1] + 8, 9, 'oro-vivo', 4)
    _sandalia(L, 306, 856, 1.16, -8)
    _sandalia(L, 560, 886, 1.16, 4)
    florecita(L, 760, 868, 34, 'algodon-rosa')
    florecita(L, 824, 820, 25, 'pluma-blanca')
    for a, b in (((742, 902), (690, 926)), ((800, 872), (864, 876))):
        hoja(L, Hoja(a, b, 26, comba=.1, nervios=3), 'olivo', tinta=5.5, sombra=None)
    lucecitas(L, ((186, 330, 30), (852, 300, 34), (208, 620, 20), (846, 560, 22)))
    return L.encuadra(crece=(.94, 1.06))


def _brujula(L, x, y, r):
    L.forma(elipse(x, y - r * 1.16, r * .26), 'oro-vivo', tinta=6, sombra=(1, 6, 5, .3), menos=(elipse(x, y - r * 1.16, r * .13), ))
    L.forma(elipse(x, y, r), 'oro-vivo', tinta=8, sombra=(4, 13, 11, .4))
    c = L.forma(elipse(x, y, r * .78), 'papel-crema', vol='placa', bisel=8, tinta=5.5, sombra=None, sube=.1)
    for g in range(0, 360, 30):
        a = gira([(0, -r * .70)], g)[0] + [x, y]
        b = gira([(0, -r * (.52 if g % 90 == 0 else .60))], g)[0] + [x, y]
        L.tinta(np.array([a, b]), 5 if g % 90 == 0 else 3.4, '#7a4a24', dentro=c, punta=None)
    for s, m in ((1, 'corazon'), (-1, 'mar-azul')):
        q = gira(np.array([(-r * .15, 0), (0, -r * .62), (r * .15, 0)], float) * [1, s], 34) + [x, y]
        L.forma(densa(q, True), m, vol='placa', bisel=5, tinta=4.6, sombra=(1, 4, 3, .3))
    perla(L, x, y, r * .11, 'oro-claro', 3.6)
    L.tinta(elipse(x, y, r * .64, de=200, a=262), 9, '#ffffff', opaco=.75)


def aventura(px=512):
    """Mochila de explorador con su cobija enrollada y una brújula colgada."""
    L = Lamina(1024, 1024, px, semilla=602)
    lona = 'lona-mochila'
    for s in (-1, 1):                                                                                                # tirantes que se asoman por detrás
        L.cinta(curva([(512 + s * 170, 330), (512 + s * 296, 420), (512 + s * 312, 640), (512 + s * 232, 800)], n=18), [40, 44, 36], 'cuero-suela', tinta=8.5, sombra=(2, 9, 8, .3))
    L.cinta(curva([(448, 262), (462, 176), (562, 176), (576, 262)], n=16), [28, 30, 28], 'cuero-suela', tinta=8, sombra=(2, 8, 7, .3))
    for s in (-1, 1):                                                                                                # bolsas de los lados
        f = lambda p: np.asarray(p, float) * [s, 1] + [512, 0]
        z = L.forma(f(curva([(208, 560), (300, 566), (326, 640), (312, 780), (270, 822), (208, 812)], True, 12)), lona, tinta=9, sombra=(3, 12, 10, .32))
        L.cinta(f(curva([(214, 584), (268, 580), (318, 602)])), [28, 28], 'cuero-suela', tinta=6.5, sombra=None, dentro=None)
        L.tinta(f(curva([(300, 660), (298, 740), (270, 796)])), 4.5, '#ffe8d4', dentro=z, opaco=.6)
    cuerpo = curva([(300, 340), (360, 268), (512, 246), (664, 268), (724, 340), (752, 560), (740, 790), (680, 856), (512, 872), (344, 856), (284, 790), (272, 560)], True, 14)
    z = L.forma(cuerpo, lona, tinta=10, sombra=(6, 18, 18, .34), redondo=.8)
    L.tinta(curva([(300, 760), (360, 830), (512, 846), (664, 830), (724, 760)], n=20), 4.5, '#ffe8d4', dentro=z, opaco=.55)
    bolsa = curva([(350, 610), (512, 626), (674, 610), (688, 700), (664, 800), (512, 822), (360, 800), (336, 700)], True, 12, picos=(0, 2))
    b = L.forma(bolsa, lona, tinta=9, sombra=(2, 10, 9, .34), redondo=.55, sube=.05)
    for a in np.linspace(.04, .96, 30):                                                                              # pespunte
        e = curva([(356, 690), (378, 786), (512, 804), (646, 786), (668, 690)], n=30)
        i = int(a * (len(e) - 4))
        L.tinta(e[i:i + 3], 4.5, '#ffe8d4', dentro=b, punta=None, opaco=.85)
    hoja(L, Hoja((470, 776), (554, 676), 74, comba=.12, nervios=5), 'olivo', tinta=6, sombra=(1, 5, 4, .3))                 # parche
    solapa = curva([(290, 336), (360, 262), (512, 240), (664, 262), (734, 336), (742, 470), (690, 580), (512, 616), (334, 580), (282, 470)], True, 14)
    s_ = L.forma(solapa, lona, tinta=10, sombra=(3, 16, 13, .42), redondo=.7, sube=.10)
    e = curva([(306, 420), (312, 482), (350, 558), (512, 592), (674, 558), (712, 482), (718, 420)], n=30)
    for i in range(2, len(e) - 6, 9):
        L.tinta(e[i:i + 5], 4.8, '#ffe8d4', dentro=s_, punta=None, opaco=.85)
    huella(L, lambda p: np.asarray(p, float) + [512, 440], 54, 'cuero-suela', 5.5, (1, 5, 4, .3))
    for s in (-1, 1):                                                                                                # correas con hebilla
        x = 512 + s * 122
        L.cinta(np.array([(x, 520), (x + s * 2, 690)]), [34, 34], 'cuero-suela', tinta=7, sombra=(2, 8, 7, .34), redondas=False)
        L.forma(caja(x - 27, 612, 54, 50, 10), 'oro-vivo', vol='placa', bisel=8, tinta=6.5, sombra=(1, 5, 4, .3), menos=(caja(x - 13, 625, 27, 24, 5), ))
        L.cinta(np.array([(x, 616), (x, 646)]), [8, 8], 'oro-claro', tinta=4, sombra=None)
    # la cobija enrollada, amarrada arriba
    r = L.forma(curva([(282, 214), (300, 158), (512, 146), (724, 158), (742, 214), (724, 272), (512, 284), (300, 272)], True, 14), 'tela-verde', tinta=9.5, sombra=(3, 14, 12, .4))
    for d in (-34, 0, 34):
        L.tinta(curva([(300, 214 + d), (512, 214 + d * 1.35 - 4), (724, 214 + d)]), 5, materia('tela-verde').tinta, dentro=r, opaco=.32, punta=(.1, .1))
    for s in (-1, 1):
        g = np.array([512 + s * 222, 215.])
        o = L.forma(elipse(*g, 37, 62), 'tela-crema', tinta=8, sombra=None)
        a = np.linspace(0, 1, 90)
        L.tinta(np.stack([g[0] + s * 30 * (1 - a * .9) * np.cos(a * 15), g[1] + 52 * (1 - a * .9) * np.sin(a * 15)], 1), 6, materia('tela-verde').tinta, dentro=o, punta=(.02, .1))
        x = 512 + s * 122
        L.cinta(curva([(x - s * 6, 142), (x, 214), (x - s * 6, 290)]), [36, 36], 'cuero-suela', tinta=7, sombra=(2, 8, 7, .34), redondas=False)
        L.forma(caja(x - 25, 192, 50, 44, 9), 'oro-vivo', vol='placa', bisel=8, tinta=6, sombra=(1, 5, 4, .3), menos=(caja(x - 12, 203, 24, 22, 5), ))
    L.cinta(curva([(748, 588), (792, 620), (806, 668)]), [15, 14], 'cuero-suela', tinta=6, sombra=(2, 6, 5, .3))
    _brujula(L, 808, 772, 100)
    lucecitas(L, ((172, 300, 30), (868, 330, 34), (158, 560, 20), (900, 560, 22)))
    return L.encuadra(crece=(.94, 1.06))


def viaje(px=512):
    """Globo aerostático de gajos, con su canasta y una nube a cada lado."""
    L = Lamina(1024, 1024, px, semilla=603)
    lucecitas(L, ((196, 250, 30), (850, 196, 34), (872, 470, 22), (150, 470, 22)))
    cx, cy, rx, ry = 512, 344, 284, 268
    boca = 640
    for x0, x1 in ((-86, -58), (-34, -24), (34, 24), (86, 58)):                                                      # cuerdas
        L.tinta(np.array([(cx + x0, boca - 24), (cx + x1, 800)]), 9, '#6a3a16', punta=None)
    v = np.linspace(0, 1, 60)

    def perfil(f):
        """Un meridiano del globo: va de la punta a la boca; f de -1 a 1."""
        g = v * np.pi * .80
        ancho = np.where(v < .68, np.sin(g), np.sin(np.pi * .80 * .68) + (90 / rx - np.sin(np.pi * .80 * .68)) * paso(.68, 1, v))
        y = np.where(v < .5, cy - ry * np.cos(g), cy - ry * np.cos(np.pi * .4) + (boca - cy + ry * np.cos(np.pi * .4)) * (v - .5) / .5)
        return np.stack([cx + f * rx * ancho, y + 14 * (1 - f * f) * paso(.7, 1, v)], 1)

    cuerpo = np.concatenate([perfil(-1), perfil(1)[::-1]])
    globo = L.mancha(cuerpo)
    L.sombra(globo, 4, 16, 16, .26)

    def bola(zona):
        """Volumen redondo del globo, visto en una de sus zonas."""
        x_, y_ = zona.xy
        n = np.dstack([(x_ - cx) / (rx * 1.04), (y_ - cy) / (ry * 1.25), np.zeros_like(x_)])
        n[..., 2] = np.sqrt(np.clip(1 - n[..., 0]**2 - n[..., 1]**2, .06, 1))
        return (n / np.linalg.norm(n, axis=2, keepdims=True)).astype(np.float32)

    f = np.sin(np.linspace(-np.pi / 2, np.pi / 2, 8))
    mats = ('tela-roja', 'tela-crema', 'tela-marina', 'sol', 'tela-roja', 'tela-crema', 'tela-marina')
    for i, m in enumerate(mats):
        gajo = np.concatenate([perfil(f[i]), perfil(f[i + 1])[::-1]])
        g = L.mancha(gajo)
        sub = bola(g)
        medio = (g.xy[0] - (perfil((f[i] + f[i + 1]) / 2)[:, 0].mean())) / 200
        sub[..., 0] += np.clip(medio, -1, 1) * .16
        sub /= np.linalg.norm(sub, axis=2, keepdims=True)
        L.pinta(g, sub.astype(np.float32), m, filo=(5, .10, .14))
    for a in f[1:-1]:
        L.tinta(perfil(a), 6.5, '#4a2030', dentro=globo, punta=None, opaco=.85)
    L.tinta(curva([(330, 240), (300, 300), (296, 372)]), 20, '#ffffff', dentro=globo, opaco=.75, punta=(.3, .3))
    L.pon(L.mancha(elipse(360, 192, 15, 11, -40)), '#ffffff', .85, dentro=globo)
    x = np.linspace(cx - rx * 1.06, cx + rx * 1.06, 60)
    arriba, abajo = [np.stack([x, y + 44 * (1 - ((x - cx) / rx)**2)], 1) for y in (380, 442)]
    b = L.mancha(np.concatenate([arriba, abajo[::-1]]))
    b.m = L.cruce(b, globo)
    L.pinta(b, bola(b), 'oro-claro')
    for orilla in (arriba, abajo):
        L.tinta(orilla, 6, '#7a4a08', dentro=globo, punta=None)
    for k in (0, -1, 1, -2, 2):
        x = cx + k * 104 * (1 - .06 * abs(k))
        y = 411 + 44 * (1 - ((x - cx) / rx)**2)
        w = 1 - .13 * k * k
        if k % 2:
            q = curva(np.array([(0, -8), (13, -20), (24, -8), (0, 20), (-24, -8), (-13, -20)], float) * [w, 1] * .95, True, 10, picos=(0, 3))
            L.forma(q + [x, y], 'corazon', tinta=4.4, sombra=None, dentro=globo)
        else:
            estrella(L, x, y, 27 * w, 'tela-marina', 4.4, sombra=None)
    L.tinta(cuerpo, 10, '#4a2030', cerrada=True, vivo=.4)
    # faldón de la boca, quemador y banderitas
    x_ = np.linspace(-90, 90, 30)
    fal = np.concatenate([np.stack([cx + x_, boca - 6 + 14 * (1 - (x_ / 90)**2)], 1), np.stack([cx + x_[::-1] * .86, boca + 40 + 12 * (1 - (x_[::-1] / 90)**2)], 1)])
    L.forma(fal, 'oro-claro', tinta=7.5, sombra=(1, 6, 5, .35), redondo=.6)
    for q, c in ((curva([(cx - 20, 742), (cx - 24, 716), (cx, 672), (cx + 24, 716), (cx + 20, 742)], True, 10, picos=(2, )), '#ff8a2a'), (curva([(cx - 11, 742), (cx - 12, 726), (cx, 698), (cx + 12, 726), (cx + 11, 742)], True, 10, picos=(2, )), '#fff0a0')):
        L.pon(L.mancha(q), c)
    L.forma(caja(cx - 26, 738, 52, 24, 7), 'plata', vol='placa', bisel=6, tinta=5.5, sombra=None)
    for s in (-1, 1):
        L.cinta(np.array([(cx + s * 22, 756), (cx + s * 52, 806)]), [8, 8], 'plata', tinta=4, sombra=None)
    q = curva([(cx - 88, 806), (cx, 824), (cx + 88, 806), (cx + 74, 914), (cx + 50, 930), (cx, 938), (cx - 50, 930), (cx - 74, 914)], True, 12, picos=(0, 2))
    c = L.forma(q, 'mimbre', tinta=9, sombra=(3, 12, 11, .32), redondo=.7)
    _tejido(L, c, cx - 88, cx + 88, 838, 940, 12, 19, 15)
    L.tinta(q, 9, materia('mimbre').tinta, cerrada=True, vivo=.3)
    L.cinta(curva([(cx - 94, 806), (cx, 826), (cx + 94, 806)]), [27, 27], 'cuero-suela', tinta=7, sombra=(1, 6, 5, .35))
    for s in (-1, 1):                                                                                                # costalitos
        p = np.array([cx + s * 84, 822.])
        L.tinta(np.array([p, p + [s * 8, 28]]), 6, '#6a3a16', punta=None)
        L.forma(curva([p + [s * 8 - 8, 26], p + [s * 8 + 8, 26], p + [s * 8 + 25, 60], p + [s * 8 + 16, 86], p + [s * 8 - 16, 86], p + [s * 8 - 25, 60]], True, 10), 'tela-crema', tinta=6, sombra=(1, 5, 4, .3))
        L.tinta(np.array([p + [s * 8 - 11, 34], p + [s * 8 + 11, 34]]), 7, '#c8402e', punta=None)
    nube(L, 222, 800, .54)
    nube(L, 800, 742, .48)
    return L.encuadra(crece=(.94, 1.06))
