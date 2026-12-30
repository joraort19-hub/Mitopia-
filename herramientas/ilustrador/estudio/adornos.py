"""Lo que visten los frascos: lazadas de cordel, talavera, velitas, red, cadenas y dijes."""
import cv2
import numpy as np

from lamina import MATERIAS, Materia, TAU, Zona, caja, curva, densa, elipse, gira, materia, paso, rampa
from naturaleza import de_tabla
from orfebre import Torno, borde, cordon, torneado, tubos
from vidrio import VIDRIOS, perla_viva

MATERIAS.update({
    'cera': Materia(['#b98a56', '#dcb884', '#f3dcb0', '#fdf0d2', '#fffaea', '#ffffff'],
                    brillo=.25,
                    fino=18,
                    rebote='#ffc37a',
                    fuerza_rebote=.4,
                    tinta='#5a3418',
                    escalones=.3,
                    agua=.02),
    'pan': Materia(['#6e3210', '#a4571c', '#d08a36', '#eab45c', '#f9d88f', '#fff2c8'],
                   contraste=1.05,
                   brillo=.28,
                   fino=16,
                   rebote='#f0a05a',
                   fuerza_rebote=.3,
                   tinta='#4a200c',
                   escalones=.35,
                   agua=.05),
})


def acostada(L):
    """La misma lámina vista de canto: lo que se dibuja parado queda acostado, con la boca a la izquierda y la luz en su sitio."""
    T = L.capa()
    T.c = L.c.transpose(1, 0, 2)
    T.ancho, T.alto, T.W, T.H = L.alto, L.ancho, L.H, L.W
    return T


def de_canto(L, z):
    """Una zona de la lámina acostada, en la lámina de siempre."""
    return Zona(L, z.y0, z.x0, z.m.T)


def cabo(L, eje, ancho, mat='cordel', tinta=2.4, deshilado=True, sombra=(2, 5, 4, .4), semilla=1):
    """Punta suelta de un cordel, con sus hebras abiertas al final."""
    eje = densa(eje, cada=2)
    r = np.random.default_rng(semilla)
    if deshilado:
        t = eje[-1] - eje[-6]
        t /= np.linalg.norm(t)
        n = np.array([-t[1], t[0]])
        for k in np.linspace(-1, 1, 6):
            l = ancho * r.uniform(1.3, 1.9)
            q = curva([eje[-3] + n * k * ancho * .28, eje[-1] + t * l * .5 + n * k * ancho * .45, eje[-1] + t * l + n * k * ancho * .8], n=8)
            L.tinta(q, ancho * .42, materia(mat).tinta, punta=(0, .5), minimo=.2)
        for k in np.linspace(-1, 1, 6):
            l = ancho * r.uniform(1.1, 1.6)
            q = curva([eje[-3] + n * k * ancho * .26, eje[-1] + t * l * .5 + n * k * ancho * .42, eje[-1] + t * l + n * k * ancho * .72], n=8)
            L.tinta(q, ancho * .20, de_tabla(mat, r.uniform(.6, .9)), punta=(0, .6), minimo=.2)
    cordon(L, eje, ancho, mat, tinta, cada=.95, sombra=sombra, cerrado=False)


def amarre(L, cx, y, r, ancho=15, mat='cordel', vueltas=2, k=.15, nudo=34, caida=-.05, cabos=True, semilla=1):
    """Cordel que da vueltas al cuello y se anuda al frente. Devuelve de dónde cuelga el dije."""
    R = r + ancho * .30
    for i in range(vueltas):
        g = np.radians(np.linspace(-92, 92, 60))
        s = np.linspace(-1, 1, 60)
        yy = y + (i - (vueltas - 1) / 2) * ancho * .96
        lazo = np.stack([cx + R * np.sin(g), yy + k * R * np.cos(g) + caida * R * s * (1 if i % 2 == 0 else -1)], 1)
        cordon(L, lazo, ancho, mat, 2.4, cada=.95, sombra=(1, 6, 5, .45), cerrado=False)
    g = np.radians(nudo)
    c = np.array([cx + R * np.sin(g), y + k * R * np.cos(g)])
    if cabos:
        cabo(L, curva([c, c + [26, 30], c + [30, 62], c + [44, 88]], n=10), ancho * .82, mat, semilla=semilla)
        cabo(L, curva([c, c + [38, 2], c + [70, 22], c + [104, 22]], n=10), ancho * .82, mat, semilla=semilla + 1)
    z = L.forma(elipse(*c, ancho * 1.05, ancho * .92, giro=20), mat, tinta=2.6, sombra=(2, 5, 4, .45), filo=None)
    for a in (-.5, .1, .7):
        L.tinta(curva([c + [-ancho, a * ancho - 3], c + [0, a * ancho + 3], c + [ancho, a * ancho - 1]], n=8),
                2,
                materia(mat).tinta,
                dentro=z,
                opaco=.75)
    return c


def corazon(x, y, r):
    t = np.linspace(0, TAU, 90, endpoint=False)
    return densa(
        np.stack([x + r * 1.02 * np.sin(t)**3, y - r * (.82 * np.cos(t) - .33 * np.cos(2 * t) - .13 * np.cos(3 * t) - .05 * np.cos(4 * t)) - r * .05],
                 1), True, 2)


def _moneda(L, x, y, r):
    perla_ = L.mancha(elipse(x, y, r, r))
    L.sombra(perla_, 3, 6, 5, .45)
    L.pinta(perla_, L.placa(perla_, r * .30, .9), 'oro-claro', filo=(4, .12, .12))
    L.tinta(elipse(x, y, r * .70), 2.6, materia('oro-claro').tinta, cerrada=True, vivo=-.4, opaco=.8)
    L.tinta(elipse(x, y + 1.5, r * .66, de=20, a=130), 2.2, '#fffbe0', opaco=.8)
    L.tinta(elipse(x, y, r), 4, materia('oro-claro').tinta, cerrada=True)
    L.pon(L.mancha(curva([(x - r * .45, y - r * .05), (x - r * .10, y - r * .46), (x + r * .06, y - r * .38), (x - r * .34, y + r * .10)], True, 6)),
          '#ffffff', .75)


def dije(L, desde, x, y, tipo, r=36, mat_hilo='cordel', argolla='oro-claro'):
    """Dije que cuelga (`corazon` o `moneda`): el hilo baja del nudo a la argolla y la argolla sostiene la pieza."""
    arriba = {'corazon': .60, 'moneda': 1.0}[tipo] * r
    a = np.array([x, y - arriba - 9])
    desde = np.asarray(desde, float)
    medio = (desde + a) / 2
    for s in (-1, 1):
        q = curva([desde + [s * 3, 4], medio + [s * 7, 6], a + [s * 2, -6]], n=12)
        L.tinta(q + [2, 4], 6, '#2a1420', opaco=.22, modo='sobre')
        L.tinta(q, 6.4, materia(mat_hilo).tinta, punta=None)
        L.tinta(q - [.6, .4], 3.4, de_tabla(mat_hilo, .72), punta=None)
    aro_ = elipse(*a, 10, n=50)
    tubos(L, [(np.column_stack([aro_, np.zeros(50)]), 3)], argolla, 2.0, (2, 4, 3, .4))
    if tipo == 'corazon':
        z = L.forma(corazon(x, y, r), 'rojo', tinta=4, sombra=(3, 6, 5, .45), filo=(4, .10, .16))
        L.pon(L.mancha(elipse(x - r * .42, y - r * .34, r * .22, r * .13, giro=-38)), '#ffffff', .9, dentro=z)
    else:
        _moneda(L, x, y, r)


def red_de_pesca(L, f, columnas, filas, grueso=6, mat='red', dentro=None, orilla=True):
    """Red anudada sobre cualquier superficie: `f(u, v)` lleva de 0..1 (vuelta, bajada) al dibujo."""
    v = np.linspace(0, 1, 60)
    hilos = []
    for i in range(-filas, columnas + filas + 1):
        for s in (-1, 1):
            u = (i + s * v * filas / 2) / columnas
            ok = (u >= -1e-6) & (u <= 1 + 1e-6)
            if ok.sum() > 3:
                hilos.append(f(u[ok], v[ok]))
    if orilla:
        u = np.linspace(0, 1, 120)
        hilos.append(f(u, 1 + .10 * np.abs(np.sin(np.pi * columnas * u + np.pi / 2 * (filas % 2)))))
    for q in hilos:
        L.tinta(q + [2, 5], grueso * 1.2, '#3a2a4a', punta=None, dentro=dentro, opaco=.30, modo='sobre')
    for q in hilos:
        L.tinta(q, grueso + 3, materia(mat).tinta, punta=None, dentro=dentro)
    for q in hilos:
        L.tinta(q, grueso, de_tabla(mat, .50), punta=None, dentro=dentro)
        L.tinta(q - [grueso * .16, grueso * .22], grueso * .45, de_tabla(mat, .82), punta=None, dentro=dentro)
    for j in range(1, filas + 1):
        for i in range(columnas + 1):
            u = (i + (j % 2) * .5) / columnas
            if u <= 1:
                c = f(np.array([u]), np.array([j / filas]))[0]
                z = L.mancha(elipse(*c, grueso * 1.15, grueso * 1.0))
                L.pinta(z, L.infla(z, 1), mat, .06, dentro=dentro)
                L.tinta(elipse(*c, grueso * 1.15, grueso * 1.0), 2.2, materia(mat).tinta, cerrada=True, vivo=.2, dentro=dentro)


def perla_en_boca(L, cx, y, r, ri, k=.15):
    """Perla posada en la boca del frasco: lo que se mete en ella lo tapa la orilla de adelante."""
    yc = y - np.sqrt(max(r * r - ri * ri, 0)) - k * ri * .35
    t = np.linspace(0, np.pi, 60)
    frente = np.stack([cx + ri * np.cos(t), y + 2 + k * ri * np.sin(t)], 1)
    libre = L.mancha(np.concatenate([[[cx + 3 * r, yc - 3 * r], [cx + 3 * r, y + 2]], frente, [[cx - 3 * r, y + 2], [cx - 3 * r, yc - 3 * r]]]))
    perla_viva(L, cx, yc, r, 4.6, sombra=None, dentro=libre)
    L.tinta(frente, 3.4, VIDRIOS['mar'][1], punta=(.1, .1), opaco=.8)


def lazada(L, c, s, ancho=13, mat='cordel', giro=0, semilla=1, colas=(1.0, .82)):
    """Moño de cordel: dos lazos que nacen del nudo, dos puntas deshiladas y el nudo encima."""
    c = np.asarray(c, float)
    f = lambda p, lado=1: gira(np.array(p, float) * [s * lado, s], giro) + c
    for lado, largo in ((-1, colas[0]), (1, colas[1])):
        cabo(L,
             curva(f([(.02, .04), (.16, .34 * largo), (.20, .70 * largo), (.40, 1.06 * largo)], lado), n=12),
             ancho * .92,
             mat,
             semilla=semilla + lado)
    for lado in (-1, 1):
        lazo = curva(f([(.02, -.02), (.30, -.34), (.74, -.58), (1.08, -.44), (1.04, -.10), (.70, .10), (.32, .12), (.02, .04)], lado), n=16)
        cordon(L, lazo, ancho, mat, 2.4, cada=.95, sombra=(2, 6, 5, .45), cerrado=False)
    z = L.forma(elipse(*c, ancho * 1.30, ancho * 1.15, giro=giro + 12), mat, tinta=2.8, sombra=(2, 5, 4, .5), filo=None)
    for a in (-.55, .05, .62):
        q = gira(np.array([[-ancho * 1.2, a * ancho - 4], [0, a * ancho + 4], [ancho * 1.2, a * ancho - 1]]), giro) + c
        L.tinta(curva(q, n=8), 2.2, materia(mat).tinta, dentro=z, opaco=.75)
    return c


def vuelta_de_cordel(L, T, altura, ancho=14, mat='cordel', de=-90, a=90, sombra=(1, 6, 5, .45)):
    """Una vuelta de cordel ceñida a un torno, a la altura pedida."""
    cordon(L, densa(T.aro(T.en(altura), de, a, 90), cada=3), ancho, mat, 2.4, cada=.95, sombra=sombra, cerrado=False)


# ---------- mesa de ofrenda ----------

AZUL, AZUL_HONDO, BARNIZ, SOL = '#2f5fb3', '#1b3a7c', '#fffdf6', '#f6b23a'


def talavera(L, T, altura, alto, motivos=7, tinta=3.6, dentro=None, sombra=(1, 6, 5, .4)):
    """Franja de talavera ceñida a un torno: barniz blanco, flores azules con centro de sol y su cenefa."""
    v0, v1 = T.en(altura), T.en(altura + alto)
    v = np.linspace(v0, v1, 12)
    t = np.linspace(0, 1, len(T.R))
    B = Torno(T.cx, np.stack([np.interp(v, t, T.R) + 5, np.interp(v, t, T.A)], 1), T.k)
    z = B.zona(L)
    X, Y = z.xy                                                                                                               # solo la cara de afuera
    r0 = B.R[0]
    frente = B.A[0] + T.k * np.sqrt(np.clip(r0 * r0 - (X - T.cx)**2, 0, None))
    z.m = (z.m * np.clip((Y - frente) * L.e + 1, 0, 1)).astype(np.float32)
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    L.pinta(z, z.N, 'nacar', .06, dentro=dentro)
    d = Zona(L, z.x0, z.y0, L.cruce(z, dentro))
    R = B.R.mean()
    p = lambda a, u, w: B.punto(np.clip(.5 + w / alto, 0, 1), np.degrees(np.radians(a) + u / R))
    raya = lambda pts, g, c, a: L.tinta(np.array([p(a, u, w) for u, w in pts]), g, c, punta=(.1, .3), dentro=d)
    for w, g, c in ((-.40, 3.4, AZUL_HONDO), (-.31, 1.6, SOL), (.31, 1.6, SOL), (.40, 3.4, AZUL_HONDO)):
        L.tinta(np.array([p(a, 0, w * alto) for a in np.linspace(-89, 89, 80)]), g, c, punta=None, dentro=d)
    paso_ = 180 / motivos
    h = alto * .24
    for i in range(motivos + 1):
        a = -90 + i * paso_
        if np.cos(np.radians(a)) > .12:
            for k in range(8):                                                                                                # flor de ocho pétalos
                g = k * TAU / 8
                q = elipse(np.cos(g) * h * .60, np.sin(g) * h * .60, h * .44, h * .24, giro=np.degrees(g), n=24)
                L.pon(L.mancha(np.array([p(a, *c) for c in q])), AZUL if k % 2 else AZUL_HONDO, 1, d)
            L.pon(L.mancha(np.array([p(a, *c) for c in elipse(0, 0, h * .30, n=24)])), SOL, 1, d)
            L.tinta(np.array([p(a, *c) for c in elipse(0, 0, h * .30, n=24)]), 1.4, AZUL_HONDO, cerrada=True, vivo=0, dentro=d)
        b = a + paso_ / 2
        if np.cos(np.radians(b)) > .12:                                                                                       # roleos entre flor y flor
            ancho = np.radians(paso_) * R * .5 - h * 1.05
            for s in (-1, 1):
                raya(
                    curva([(0, h * .1), (s * ancho * .35, -h * .75), (s * ancho * .85, -h * .45), (s * ancho * .70, h * .10),
                           (s * ancho * .42, -h * .10)],
                          n=8), 2.6, AZUL, b)
                raya(curva([(s * ancho * .10, h * .30), (s * ancho * .45, h * .80), (s * ancho * .90, h * .62)], n=8), 2.2, AZUL, b)
            for u, w in ((0, -h * .55), (0, h * .75)):
                L.pon(L.mancha(np.array([p(b, *c) for c in elipse(u, w, h * .13, n=14)])), SOL if w > 0 else AZUL, 1, d)
    L.tinta(B.aro(.12, -66, -30), 5, '#ffffff', punta=(.3, .3), dentro=d, opaco=.8)
                                                                                                                              # la luz de la franja, por encima del pincel
    s = z.S
    L.pon(Zona(L, z.x0, z.y0, (d.m * np.clip(.42 * paso(.25, 1, s) + .20 * paso(-.7, -1, s), 0, 1)).astype(np.float32)), '#6a5a9a', .75)
    borde(L, d, tinta, '#22285a')
    return z


def vela(L, x, y, alto, r=14, mat='cera', prendida=1.0, semilla=1, platito=True):
    """Velita encendida: su platito, la cera con escurrimientos, el pabilo y la flama con su halo."""
    g = np.random.default_rng(semilla)
    if platito:
        torneado(L,
                 Torno(x, curva([(r * 1.35, y - 5), (r * 1.62, y - 2), (r * 1.5, y + 4), (r * 1.0, y + 7)], n=6), .30),
                 'laton',
                 tinta=2.4,
                 sombra=(2, 5, 4, .4),
                 filo=None)
    T = Torno(x, [(r * .96, y - alto), (r, y - alto + 4), (r * 1.03, y)], .26)
    z = torneado(L, T, mat, tinta=3, sombra=(2, 4, 4, .3), filo=(3, .1, .16))
    L.pon(L.mancha(elipse(x, y - alto, r * .92, r * .92 * .26)), '#ffe6a8', 1)
    L.tinta(elipse(x, y - alto, r * .92, r * .92 * .26), 1.8, materia(mat).tinta, cerrada=True, vivo=0, opaco=.8)
    for a, l in ((-52, g.uniform(.28, .5)), (14, g.uniform(.4, .66)), (56, g.uniform(.2, .4))):                                    # cera escurrida
        c = T.punto(0, a)
        q = np.array([c + [0, 1], c + [0, alto * l]])
        L.cinta(q, [r * .34, r * .30, r * .46], mat, 1.8, None, filo=None, sube=.10)
    luz = L.mancha(np.array([[x - r, y - alto], [x + r, y - alto], [x + r, y - alto * .45], [x - r, y - alto * .45]]))
    luz.m = luz.m * np.clip(1 - (luz.xy[1] - (y - alto)) / (alto * .55), 0, 1)
    L.pon(luz, '#ffd26a', .55, dentro=z)
    b = np.array([x, y - alto - 1])
    L.tinta(np.array([b, b - [0, r * .42], b - [-r * .06, r * .7]]), 3, '#3a1c10', punta=None)
    h = r * 2.7 * prendida
    L.brillo(elipse(x, b[1] - h * .62, r * 1.5, r * 1.9), r * 1.2, '#ffc04a', .75)
    flama = lambda k, dy=0: curva(np.array([(0, -1.18), (.24, -.78), (.40, -.42), (.30, -.12), (0, 0), (-.30, -.12), (-.38, -.42),
                                            (-.16, -.76)]) * [h * k, h * k] + b - [0, r * .20 + dy],
                                  True,
                                  12,
                                  picos=(0, ))
    zf = L.mancha(flama(1))
    t = np.clip((zf.xy[1] - (b[1] - h * 1.3)) / (h * 1.2), 0, 1)
    L.pon(zf, rampa(['#ff7a1c', '#ff9a26', '#ffc23c', '#ffe27a', '#fff3b8'])[(t * 511).astype(int)])
    L.pon(L.mancha(flama(.60, h * .03)), '#fff6c8', .95)
    L.pon(L.mancha(flama(.30, h * .03)), '#ffffff', .95)
    L.tinta(flama(1), 2.6, '#a83c0c', cerrada=True, vivo=.4)


def pan_de_muerto(L, cx, y, r, k=.18, semilla=3):
    """Hogaza redonda con sus cuatro huesitos y la bolita de arriba, espolvoreada de azúcar."""
    g = np.random.default_rng(semilla)
    alto = r * .92
    cuerpo = curva([(cx - r * .84, y + r * k * .5), (cx - r * 1.0, y - alto * .20), (cx - r * .92, y - alto * .58), (cx - r * .56, y - alto * .92),
                    (cx, y - alto * 1.02), (cx + r * .56, y - alto * .92), (cx + r * .92, y - alto * .58), (cx + r * 1.0, y - alto * .20),
                    (cx + r * .84, y + r * k * .5), (cx + r * .45, y + r * k * 1.0), (cx, y + r * k * 1.12), (cx - r * .45, y + r * k * 1.0)], True,
                   14)
    z = L.forma(cuerpo, 'pan', tinta=4.8, sombra=(2, 9, 8, .45), filo=(7, .10, .20), redondo=1.05, sube=-.10)
    base = L.linea(curva([(cx - r * .92, y - r * .02), (cx - r * .45, y + r * k * .9), (cx, y + r * k * 1.02), (cx + r * .45, y + r * k * .9),
                          (cx + r * .92, y - r * .02)],
                         n=12),
                   r * .20,
                   punta=(.2, .2),
                   margen=20 * L.e)
    base.m = cv2.GaussianBlur(base.m, (0, 0), r * .05 * L.e)
    L.pon(base, '#ffe0a0', .55, dentro=z)
    top = np.array([cx, y - alto * .86])
    # huesitos: bajan de la bolita y se ensanchan en nudillos; los de los lados se ven de canto
    for p, w in (([(0, 0), (-.42, .06), (-.78, .30), (-.95, .60)], .8), ([(0, 0), (.42, .06), (.78, .30),
                                                                          (.95, .60)], .8), ([(0, 0), (-.20, .30), (-.36, .62),
                                                                                              (-.42, .98)], 1.0), ([(0, 0), (.20, .30), (.36, .62),
                                                                                                                    (.42, .98)], 1.0)):
        eje = curva(np.array(p) * [r, alto] + top, n=16)
        u = np.linspace(0, 1, 60)
        anchos = (.17 + .13 * sum(np.exp(-((u - c) / .085)**2) for c in (.36, .66, .95))) * r * w
        L.cinta(eje, anchos, 'pan', 3.4, (2, 6, 5, .45), filo=(4, .12, .18), sube=-.03)
    zb = L.forma(elipse(top[0], top[1] - r * .10, r * .25, r * .22), 'pan', tinta=4, sombra=(2, 7, 5, .5), filo=(4, .12, .18), sube=-.02)
    L.pon(L.mancha(elipse(top[0] - r * .08, top[1] - r * .19, r * .08, r * .05, giro=-25)), '#fffbe8', .85, dentro=zb)
    for _ in range(150): # azúcar
        a, q = g.uniform(0, TAU), np.sqrt(g.uniform(0, .92))
        c = (cx + r * .95 * q * np.cos(a), y - alto * .44 + alto * .56 * q * np.sin(a))
        s = g.uniform(1.4, 3.4)
        L.pon(L.mancha(elipse(*c, s, s * .8, n=10)), '#ffffff', g.uniform(.6, 1), dentro=z)
    return z


# ---------- cadena ----------


def eslabon(centro, a, b, largo, ancho, grueso):
    """Un eslabón en el espacio: un aro alargado en la dirección `a`, abierto hacia `b`."""
    f = np.linspace(0, TAU, 60)[:, None]
    return centro + np.asarray(a) * largo / 2 * np.cos(f) + np.asarray(b) * ancho / 2 * np.sin(f), grueso


def cadena(puntos, z, largo=25, ancho=17, grueso=2.9):
    """Cadena que cuelga: un eslabón de frente y el siguiente de canto, cada uno metido en el anterior."""
    c = densa(puntos, cada=largo * .72)
    t = np.gradient(c, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    return [
        eslabon([*c[i], z], [*t[i], 0],
                np.array([-t[i, 1], t[i, 0], 0]) * (1 if i % 2 == 0 else .30) + [0, 0, .25 if i % 2 == 0 else .95], largo, ancho, grueso)
        for i in range(len(c))
    ]


def collar(cx, y, r, inclina=.15, largo=25, ancho=17, grueso=2.9):
    """Cadena que rodea un cuello de radio `r`: en las orillas los eslabones se ven de lado y se van hacia atrás."""
    n = int(round(np.pi * r / (largo * .72)))
    lista = []
    for i in range(n + 1):
        g = -np.pi / 2 + np.pi * i / n
        s, c = np.sin(g), np.cos(g)
        fuera, sigue = np.array([s, inclina * c, c]), np.array([c, -inclina * s, -s])
        lista.append(
            eslabon(
                np.array([cx, y, 0]) + fuera * r, sigue,
                np.array([0, .95, .1]) + fuera * .25 if i % 2 == 0 else fuera + [0, .28, 0], largo, ancho, grueso))
    return lista


def monyo(L, c, k=1.0, mat='rojo', giro=0, colas=1.0, tinta=3.4):
    """Moño de listón: dos colas de punta en pico, dos lazos con su hueco y el nudo encima. Con `k` = 1 mide 176 de ancho."""
    c = np.asarray(c, float)
    f = lambda puntos: gira(c + np.array(puntos, float) * k, giro, c)
    oscura = materia(mat).tinta
    for s in (-1, 1):
        L.forma(curva(f([(0, 0), (s * 24, 26 * colas), (s * 44, 78 * colas), (s * 26, 70 * colas), (s * 12, 84 * colas), (s * 2, 34 * colas)]), True, 9), mat, tinta=tinta * .88, sombra=(2, 5, 4, .45))
    for s in (-1, 1):
        z = L.forma(curva(f([(0, 0), (s * 34, -34), (s * 78, -36), (s * 88, 2), (s * 70, 32), (s * 30, 20)]), True, 12), mat, tinta=tinta, sombra=(2, 5, 4, .5))
        L.forma(curva(f([(s * 34, 0), (s * 58, -16), (s * 74, 0), (s * 58, 14)]), True, 9), mat, tinta=tinta * .65, sombra=None, sube=-.26, dentro=z)
        L.tinta(curva(f([(s * 8, -4), (s * 26, -12), (s * 42, -14)])), tinta * .6, oscura, dentro=z, opaco=.7)
    L.forma(f(caja(-17, -19, 34, 38, 12)), mat, tinta=tinta * .94, sombra=(1, 4, 3, .5))
