"""Avellana en pose: abraza su montón de avellanas y esconde una carta a la espalda."""
import sys

from personaje import *

X, Y = 150, 128                         # el dibujo original se calca en sus propias coordenadas
T = lambda d: trazo(d, X, Y)
O = lambda cx, cy, rx, ry, g=0: ovalo(cx + X, cy + Y, rx, ry, g)
G = lambda *g: [(x + X, y + Y, a) for x, y, a in g]
MIEL = ((0, '#96551a'), (.22, '#c17f28'), (.45, '#e2a636'), (.74, '#f2bf47'), (1, '#fbdc78'))
MIEL_HONDA = ((0, '#834616'), (.25, '#ac6b22'), (.55, '#d29433'), (1, '#efbd4a'))
CREMA = ((0, '#b98f5a'), (.22, '#dcbc83'), (.45, '#f3dba0'), (.72, '#fbe8b4'), (1, '#fff5d4'))
L = Lienzo(5)

# ---------------------------------------------------------------- cola
COLA = 'M672 1000 C705 940 700 850 690 775 C668 700 640 620 632 530 C626 430 660 330 735 270 C775 238 825 222 884 218 L862 236 C930 222 1010 236 1088 290 L1052 288 C1118 340 1160 410 1156 490 C1152 550 1130 590 1098 618 L1100 580 C1070 612 1015 622 985 604 C950 592 940 560 946 545 C940 620 952 680 958 742 L988 712 C992 800 966 876 906 932 L934 912 C880 985 800 1030 700 1024 Z'
m, t, _ = L.parte(T(COLA), MIEL, .9)
FLUJO = G((690, 960, -110), (680, 800, -100), (660, 620, -98), (670, 460, -80), (740, 330, -55), (850, 260, -15), (980, 270, 20), (1090, 360, 60), (1130, 480, 95), (1090, 590, 130), (900, 900, -75), (930, 760, -90), (900, 640, -92), (880, 520, -75), (940, 430, -35), (1030, 420, 25))
hondo = mancha(T('M640 1040 C640 900 660 760 700 660 C720 760 740 800 760 720 C780 820 800 830 830 740 C850 840 860 860 880 780 C870 900 800 1000 700 1040 Z'), 14)
L.pinta(hondo * m, hexa('#b9742a'), .92)
L.pelo(m, FLUJO, 930, 90, 10.1, '#fbe28a', 0.32)
L.pelo(m, FLUJO, 682, 85, 9.0, '#c98a2e', 0.30)
franja = mancha(T('M664 1040 C760 1000 850 900 870 770 C880 650 840 560 880 480 C920 400 1010 372 1080 420 C1130 455 1160 500 1160 560 L1100 640 L980 620 L940 560 L960 740 L1000 700 L980 860 L900 990 Z'), 5)
L.pinta(franja * m, escala_color(t, *CREMA))
L.pelo(m, FLUJO, 434, 73, 10.1, '#fff4cf', 0.44, franja)
borde = np.clip(1 - np.abs(cv2.GaussianBlur(franja, (0, 0), 10) - .5) * 3, 0, 1)
L.pelo(m, FLUJO, 322, 78, 14.6, '#f2c452', 0.68, borde * (1 - franja * .4))
L.pelo(m, FLUJO, 260, 73, 13.4, '#fdeec0', 0.68, borde)
tostado = mancha(T('M700 1040 C800 1010 890 920 905 780 C915 690 880 600 905 520 C935 450 1010 425 1065 465 C1110 500 1120 560 1095 640 L960 640 L940 560 L965 760 L1000 700 L980 880 L880 1000 Z'), 8)
L.multiplica(tostado * m * .62, '#c9a06c')
L.pelo(m, FLUJO, 260, 63, 9.0, '#a87a45', 0.28, tostado)
L.aclara(mancha(T('M690 520 C690 420 740 330 830 290 C780 360 745 430 740 540 C725 560 700 560 690 520 Z'), 13) * m * .34, '#fff0a8')
L.linea(T('M946 548 C948 505 985 470 1048 482'), 8.5)
for d in ('M828 262 L800 300', 'M850 268 L835 292', 'M906 932 L880 950', 'M958 742 L962 770'):
    L.linea(T(d), 6)

# ---------------------------------------------------------------- la carta que esconde
cx, cy, g = 846 + X, 668 + Y, np.radians(15)
R = np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]])
carta = lambda p: (np.asarray(p, float) @ R.T) + [cx, cy]


def redondeada(w, h, r, n=8):
    p = []
    for sx, sy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
        for a in np.radians(np.linspace(a0, a0 + 90, n)):
            p.append((sx * (w - r) + r * np.cos(a), sy * (h - r) + r * np.sin(a)))
    return p


mc = L.parte(carta(redondeada(82, 118, 16)), ((0, '#d9b45c'), (1, '#fff3c9')), .15, 9)[0]
v = mancha(carta(redondeada(71, 107, 11)))
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / E
u, w = (xx - cx) * np.cos(g) + (yy - cy) * np.sin(g), -(xx - cx) * np.sin(g) + (yy - cy) * np.cos(g)
verde = escala_color(np.clip(.62 - w / 260 - u / 420 + .10 * np.cos((u + w) / 5.5) * np.cos((u - w) / 5.5), 0, 1), (0, '#0f3a30'), (.5, '#1f6b4a'), (1, '#4fae6c'))
L.pinta(v, verde)
ORO = '#f6c64a'
def filete(p, grueso, color=ORO):
    q = np.vstack([p, p[:1]])
    c = np.zeros((N, N), np.float32)
    cv2.polylines(c, [np.round(q * E * 16).astype(np.int32)], False, 1.0, max(1, int(grueso * E)), cv2.LINE_AA, 4)
    L.pinta(c, hexa(color))
filete(carta(redondeada(62, 98, 7)), 3.2)
filete(carta(redondeada(56, 92, 5)), 1.3, '#d99a2c')
for sx in (-1, 1):                          # roleos en las esquinas
    for sy in (-1, 1):
        filete(np.vstack([carta([(sx * (52 - 17 * (1 - np.cos(a))), sy * (88 - 17 * np.sin(a))) for a in np.linspace(0, 1.57, 14)])] * 1 + [carta([(sx * 52, sy * 88)])]), 2.2)
for q in range(12):                         # corona de hojitas
    a = q / 12 * TAU
    c, s = np.cos(a), np.sin(a)
    hojita = trazo('M0 -13 C9 -8 9 5 0 13 C-9 5 -9 -8 0 -13 Z') @ np.array([[np.cos(a + 1.2), np.sin(a + 1.2)], [-np.sin(a + 1.2), np.cos(a + 1.2)]])
    L.pinta(mancha(carta(hojita + [40 * c, 54 * s])), hexa('#f0b83f'))
hoja = trazo('M0 -34 C22 -20 26 8 0 34 C-26 8 -22 -20 0 -34 Z')
L.pinta(mancha(carta(hoja)), escala_color(np.clip(.5 - u / 44, 0, 1), (0, '#e09a28'), (1, '#ffe58c')))
filete(carta([(0, -28), (0, 40), (0, -28)]), 2.2, '#9a5f14')
for q in (-12, 2, 16):
    for s in (-1, 1):
        filete(carta([(0, q + 6), (s * 13, q - 7), (0, q + 6)]), 1.6, '#9a5f14')
L.aclara(mancha(carta([(-71, -60), (-71, -107), (30, -107), (-20, 107), (-71, 107)]), 3) * v * .13, '#ffffff')

# ---------------------------------------------------------------- pies y cuerpo
PIE_L = 'M250 1012 C160 1000 68 1036 66 1078 C66 1112 130 1112 176 1102 C240 1088 300 1078 350 1060 Z'
m, t, _ = L.parte(T(PIE_L), MIEL_HONDA, 1.0)
L.pelo(m, G((90, 1070, 185), (300, 1050, 175)), 81, 44, 6.7, '#f8d873', 0.32)
for d in ('M132 1062 C112 1070 104 1086 106 1104', 'M168 1060 C150 1070 142 1086 144 1106'):
    L.linea(T(d), 7)
CUERPO = 'M170 560 C120 640 104 740 116 850 C88 900 92 960 126 990 C184 1044 310 1068 440 1064 C560 1072 662 1042 692 980 C716 900 704 820 670 750 C640 688 580 630 548 540 Z'
m, t, n = L.parte(T(CUERPO), MIEL, .85)
FC = G((560, 640, 60), (640, 760, 70), (690, 900, 95), (600, 1030, 140), (420, 700, 95), (300, 900, 95), (130, 900, 95), (150, 700, 100))
L.pelo(m, FC, 434, 54, 7.8, '#fce48c', 0.34)
L.pelo(m, FC, 372, 54, 7.8, '#c98b2f', 0.27)
panza = mancha(T('M196 560 C166 680 160 800 170 880 C186 972 250 1036 340 1052 C400 1062 440 1052 446 1030 C414 960 420 880 452 830 C440 760 420 700 412 640 L420 560 Z'), 4)
L.pinta(panza * m, escala_color(np.clip(t + .06, 0, 1), *CREMA))
L.pelo(m, FC, 260, 49, 9.0, '#fff6d6', 0.48, panza)
b = np.clip(1 - np.abs(cv2.GaussianBlur(panza, (0, 0), 8) - .5) * 3, 0, 1)
L.pelo(m, FC, 161, 49, 11.2, '#fdeec0', 0.64, b)
L.multiplica(mancha(T('M170 860 C190 960 260 1030 350 1046 C400 1056 440 1050 446 1030 C420 980 420 940 424 920 C400 1000 260 980 170 860 Z'), 10) * m * .55, '#d9b07a')
L.multiplica(mancha(T('M150 560 L560 560 C560 640 470 672 360 676 C260 678 180 660 150 620 Z'), 14) * m * .55, '#a9692f')      # sombra de la cabeza

# muslo y pie de cerca
MUSLO = 'M524 798 C456 814 418 880 422 946 C426 1012 470 1058 548 1064 C640 1066 700 1010 700 912 C696 836 620 776 524 798 Z'
m, t, _ = L.parte(T(MUSLO), MIEL, 1.0, contorno=T('M536 796 C456 806 418 880 422 946 C425 996 448 1034 488 1052'), junta=9, sombra=.30, tapa=False)
FM = G((470, 860, -60), (440, 960, 100), (560, 820, 10), (660, 900, 80), (600, 1020, 150), (520, 1040, 150))
L.pelo(m, FM, 260, 51, 7.8, '#fde790', 0.36)
L.pelo(m, FM, 211, 51, 7.8, '#c98b2f', 0.26)
L.aclara(mancha(T('M470 900 C480 850 520 824 566 826 C530 850 505 880 496 930 C486 940 470 930 470 900 Z'), 11) * m * .40, '#fff3b0')
PIE_R = 'M478 1062 C424 1058 406 1096 414 1126 C424 1154 482 1162 524 1150 C576 1136 612 1104 634 1070 C606 1056 530 1054 478 1062 Z'
m, t, _ = L.parte(T(PIE_R), MIEL, 1.1)
L.pelo(m, G((430, 1110, 190), (600, 1080, 165)), 93, 41, 6.7, '#fde790', 0.36)
for d in ('M470 1088 C452 1098 444 1116 448 1140', 'M506 1090 C490 1102 484 1122 488 1148'):
    L.linea(T(d), 7)

# ---------------------------------------------------------------- brazo que esconde la carta
BRAZO_R = 'M462 700 C452 640 500 606 552 620 C620 640 676 694 722 742 C742 728 776 726 798 742 C822 760 822 800 798 818 C768 838 720 838 672 818 C600 796 486 796 462 700 Z'
m, t, _ = L.parte(T(BRAZO_R), MIEL, 1.0, contorno=T('M540 618 C620 640 676 694 722 742 C742 728 776 726 798 742 C822 760 822 800 798 818 C768 838 720 838 672 818 C606 798 520 792 480 736'), junta=9, sombra=.40)
FB = G((520, 660, 35), (640, 730, 42), (760, 780, 10), (560, 770, 25))
L.pelo(m, FB, 223, 49, 7.8, '#fde790', 0.36)
L.pelo(m, FB, 186, 49, 7.8, '#c98b2f', 0.27)
for d in ('M806 756 C786 752 768 758 758 768', 'M816 782 C794 776 774 780 764 790', 'M804 810 C786 802 772 804 762 812'):
    L.linea(T(d), 6.5)

# ---------------------------------------------------------------- el montón de avellanas
NUEZ = ((0, '#4a1f0c'), (.22, '#7d3a16'), (.48, '#b0602a'), (.75, '#d68a45'), (1, '#f2b873'))
CASCO = ((0, '#8a6338'), (.3, '#c09a62'), (.65, '#e6c993'), (1, '#fbeac4'))


def avellana(x, y, r, giro):
    """Una avellana: cuerpo con punta, vetas y su base clara."""
    g = np.radians(giro)
    M = np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]])
    f = lambda p: np.asarray(p, float) * r @ M.T + [x + X, y + Y]
    cuerpo = f(trazo('M0 -1.14 C.16 -1.0 .40 -.92 .62 -.72 C.98 -.40 1.02 .22 .78 .58 C.56 .90 .26 .98 0 .98 C-.26 .98 -.56 .90 -.78 .58 C-1.02 .22 -.98 -.40 -.62 -.72 C-.40 -.92 -.16 -1.0 0 -1.14 Z'))
    m, t, _ = L.parte(cuerpo, NUEZ, 1.15, 8, sombra=.55, cae=(5, 9, 8))
    vetas = np.zeros((N, N), np.float32)
    for k in np.linspace(-.8, .8, 9):
        p = f([(k * np.cos(a) * 1.02, -np.sin(a) * 1.02) for a in np.linspace(-1.1, 1.5, 22)])
        cv2.polylines(vetas, [np.round(p * E * 16).astype(np.int32)], False, 1.0, int(2.2 * E), cv2.LINE_AA, 4)
    L.multiplica(cv2.GaussianBlur(vetas, (0, 0), 1.2 * E) * m * .42, '#7a3512')
    base = f(trazo('M-.80 .52 C-.50 .34 .50 .34 .80 .52 C.60 .92 .26 1.0 0 1.0 C-.26 1.0 -.60 .92 -.80 .52 Z'))
    mb = mancha(base) * m
    L.pinta(mb, escala_color(t, *CASCO))
    az = np.random.default_rng(int(x))
    for _ in range(26):
        q = f([(az.uniform(-.62, .62), az.uniform(.52, .92))])[0]
        L.multiplica(mancha(ovalo(*q, 2.6, 2.0)) * mb * .5, '#a5793f')
    L.linea(f(trazo('M-.80 .52 C-.50 .34 .50 .34 .80 .52')), 5.5, dentro=m)
    l = np.array([-.42, -.40]) * r
    L.aclara(mancha(ovalo(x + X + l[0], y + Y + l[1], r * .24, r * .13, -48), 3) * .85, '#fff0d0')
    L.aclara(mancha(ovalo(x + X + l[0] + r * .30, y + Y + l[1] - r * .20, r * .07, r * .05, -30), 1) * .8, '#fff6e0')


for p in ((62, 770, 58, -58), (392, 742, 58, 62), (120, 690, 60, -28), (330, 684, 60, 30), (226, 662, 64, 4), (52, 846, 52, -96), (400, 826, 56, 98), (166, 764, 66, -14), (290, 770, 66, 20), (228, 846, 66, 178), (120, 850, 58, -150), (340, 858, 58, 150)):
    avellana(*p)

# ---------------------------------------------------------------- brazo que abraza
BRAZO_L = 'M176 612 C120 622 76 676 52 748 C26 824 34 896 88 930 C150 966 262 962 338 944 C362 946 402 938 416 914 C430 886 410 856 380 850 C350 842 318 854 300 868 C240 880 170 876 140 846 C118 818 132 760 158 716 C180 680 196 650 176 612 Z'
m, t, _ = L.parte(T(BRAZO_L), MIEL, 1.15, sombra=.55)
FL = G((130, 660, 120), (70, 780, 100), (70, 880, 60), (150, 920, 10), (280, 910, -5), (380, 890, -10))
L.pelo(m, FL, 260, 51, 7.8, '#fde790', 0.38)
L.pelo(m, FL, 211, 51, 7.8, '#c98b2f', 0.27)
L.aclara(mancha(T('M66 800 C76 740 106 690 144 664 C124 710 104 760 98 820 C92 850 66 850 66 800 Z'), 9) * m * .42, '#fff3b0')
for d in ('M404 872 C384 868 366 872 354 882', 'M418 900 C396 892 374 896 362 906', 'M398 930 C380 920 364 922 352 928'):
    L.linea(T(d), 6.5)
for d in ('M44 836 L30 850', 'M56 890 L38 900'):
    L.linea(T(d), 6, punta=.2)

# ---------------------------------------------------------------- orejas
OREJA_L = 'M96 290 C48 240 40 150 62 92 C82 36 124 2 166 8 C206 18 226 74 226 150 L200 260 Z'
m, t, _ = L.parte(T(OREJA_L), MIEL, .8)
L.pinta(mancha(T('M170 60 C206 90 214 150 200 220 L110 270 C100 230 150 200 150 140 C150 110 150 80 170 60 Z'), 7) * m, hexa('#cb8c33'), .75)
FO = G((80, 200, -100), (90, 80, -65), (160, 30, -10), (200, 120, 80))
L.pelo(m, FO, 161, 44, 6.7, '#fde790', 0.36)
L.pelo(m, FO, 124, 44, 6.7, '#b9772a', 0.28)
OREJA_R = 'M430 230 C436 120 474 48 540 30 C612 14 668 62 682 140 C694 232 652 314 584 328 C540 334 470 300 430 230 Z'
m, t, _ = L.parte(T(OREJA_R), MIEL, .9)
L.pelo(m, G((450, 160, -75), (520, 50, -35), (620, 40, 25), (676, 160, 95), (620, 300, 150)), 186, 41, 6.7, '#fde790', 0.36)
DENTRO = 'M508 250 C500 164 536 92 598 72 C648 66 676 128 670 196 C662 262 626 312 566 314 C534 306 514 282 508 250 Z'
mr, t, _ = L.parte(T(DENTRO), ((0, '#8f4a48'), (.3, '#c17470'), (.6, '#e79c93'), (1, '#f9c4b6')), .9, 7, sombra=0, luz=(.45, .35, .7))
L.multiplica(mancha(T('M508 250 C500 164 536 92 598 72 C560 120 545 180 556 300 Z'), 9) * mr * .6, '#b36a68')
L.pelo(mr, G((540, 200, -75), (640, 160, -80)), 56, 54, 5.6, '#ffd9cc', 0.28)

# ---------------------------------------------------------------- cabeza
CABEZA = 'M96 246 C74 292 62 340 56 392 C46 416 28 432 6 442 L26 448 C16 462 10 478 8 494 L24 492 C16 520 26 548 48 566 C92 616 160 634 236 638 C330 644 430 638 494 610 C548 586 584 552 592 516 L604 520 C604 506 598 494 590 486 L606 464 C590 456 580 444 578 430 C584 380 578 340 558 304 C540 250 500 206 438 174 C404 152 366 146 330 132 C312 118 298 98 290 72 C276 90 280 112 300 130 C262 114 216 118 184 142 C204 142 226 148 240 158 C176 160 122 194 96 246 Z'
m, t, n = L.parte(T(CABEZA), MIEL, .72, sombra=.45, cae=(6, 20, 16))
FH = G((330, 200, -100), (200, 200, -120), (120, 300, 110), (60, 420, 120), (60, 540, 60), (230, 380, -92), (480, 260, -30), (540, 360, 60), (570, 470, 70), (500, 580, 160), (300, 600, 180), (420, 220, -60))
L.pelo(m, FH, 620, 49, 7.8, '#fde790', 0.34)
L.pelo(m, FH, 496, 49, 7.8, '#cf9434', 0.26)
CARA = 'M52 420 C62 340 92 270 132 268 C164 276 168 322 166 372 C166 412 178 444 204 456 L216 456 C262 444 304 404 312 350 C318 300 350 264 396 264 C446 270 472 320 474 376 C472 408 468 424 462 440 C506 432 546 446 572 470 C600 500 590 560 500 606 C400 640 180 640 92 596 C40 560 10 500 20 450 Z'
cara = mancha(T(CARA), 5)
L.pinta(cara * m, escala_color(np.clip(t + .05, 0, 1), *CREMA))
L.pelo(m, FH, 384, 41, 9.0, '#fff8dd', 0.48, cara)
b = np.clip(1 - np.abs(cv2.GaussianBlur(cara, (0, 0), 8) - .5) * 3, 0, 1) * mancha(T('M0 240 L620 240 L620 640 L0 640 Z'))
L.pelo(m, FH, 260, 41, 10.1, '#fdf0c6', 0.68, b)
L.pelo(m, FH, 149, 37, 9.0, '#f0c152', 0.48, b * (1 - cara))
# cachetes llenos: dos globos de luz y su sombra abajo
for (cx_, cy_, rx, ry) in ((96, 508, 84, 72), (470, 510, 104, 80)):
    c = mancha(O(cx_, cy_, rx, ry), 12) * m
    nn, _ = infla(mancha(O(cx_, cy_, rx, ry)), .7)
    d = np.clip(nn @ (np.array([-.5, -.62, .6]) / 1.0), 0, 1)
    L.pinta(c * .60, escala_color(np.clip(d + .08, 0, 1), *CREMA))
    L.pinta(mancha(O(cx_ + (10 if cx_ < 200 else -6), cy_ - 6, rx * .52, ry * .42), 16) * m, hexa('#f59a78'), .42)
L.aclara(mancha(T('M200 170 C270 150 360 160 420 200 C350 190 270 196 214 222 C190 220 184 186 200 170 Z'), 12) * m * .36, '#fff3b0')
L.linea(T('M196 186 C216 176 240 172 262 174'), 6)
L.linea(T('M206 206 C222 196 238 192 252 192'), 5)
L.linea(T('M404 494 C420 520 422 548 408 574'), 5.5, color='#b5834a')        # pliegue del cachete
L.linea(T('M150 556 C138 546 132 530 134 516'), 5, color='#b5834a')
for d in ('M556 214 C536 206 520 214 498 238', 'M556 214 C562 232 552 250 520 272', 'M520 272 C536 266 548 268 556 276'):
    pass
MECHON = 'M470 232 C500 236 520 204 548 204 C560 214 552 238 534 250 C546 252 556 262 552 276 C530 266 500 282 470 262 Z'
m2, _, _ = L.parte(T(MECHON), MIEL, .9, contorno=T('M494 238 C512 224 528 202 548 204 C560 214 552 238 520 268 C536 260 550 264 552 278'), junta=5, sombra=.3, tapa=False, linea=7)

# ---------------------------------------------------------------- ojos, nariz y boca
def ojo(cx, cy, rx, ry, giro, parpado):
    p = O(cx, cy, rx, ry, giro)
    alto = cy + Y - ry + parpado * ry * 2
    baja = (p[:, 0] - cx - X) / rx * 8 * (1 if cx > 200 else -1)          # párpado apenas inclinado: mirada pícara
    p[:, 1] = np.maximum(p[:, 1], alto - baja * .8)
    m = mancha(p)
    L.t *= 1 - m
    v = np.clip((yy - (cy + Y - ry)) / (2 * ry), 0, 1)
    L.pinta(m, escala_color(v, (0, '#0c0609'), (.45, '#1d1116'), (.75, '#4a3530'), (1, '#8a6a56')))
    iris = np.clip(1 - np.abs(np.hypot((xx - cx - X) / (rx * .74), (yy - cy - Y - ry * .22) / (ry * .72)) - .82) / .20, 0, 1) * np.clip((v - .48) * 2.4, 0, 1)
    L.aclara(iris * m * .45, '#e0a566')
    L.linea(p, 7.5, cerrada=True, color='#2c130b')
    arriba = p[p[:, 1] < cy + Y - ry * .35]
    arriba = arriba[np.argsort(arriba[:, 0])]
    L.linea(arriba, 13, color='#2c130b')
    for dx, dy, r, f in ((.10, -.34, .33, 1), (-.34, .42, .15, .85), (.36, .30, .08, .7)):
        L.pinta(mancha(O(cx + dx * rx, cy + dy * ry, r * rx * 1.05, r * rx * 1.22, giro)) * m, (1, 1, 1), f)


ojo(126, 384, 37, 61, 3, .07)
ojo(380, 390, 60, 69, 4, .08)
for d, w in (('M86 292 C100 268 128 262 154 276', 11), ('M322 258 C350 222 404 214 446 244', 13)):       # cejas: una sube más
    L.linea(T(d), w, color='#6a3a16')
NARIZ = 'M166 462 C176 446 236 444 248 462 C250 482 220 502 206 502 C190 500 164 480 166 462 Z'
mn, _, _ = L.parte(T(NARIZ), ((0, '#7d3b38'), (.35, '#b8655c'), (.7, '#e09586'), (1, '#f7c0ae')), 1.2, 7.5, sombra=.2)
L.aclara(mancha(O(194, 460, 14, 6, -6), 2) * mn * .9, '#ffffff')
BOCA = T('M206 524 C226 556 292 560 330 508 C318 566 278 592 238 584 C216 578 206 556 206 524 Z')
mb = mancha(BOCA)
L.t *= 1 - mb
L.pinta(mb, hexa('#6b2320'))
L.pinta(mancha(O(262, 582, 40, 20, -14), 3) * mb, hexa('#e27a74'))
DIENTE = T('M196 528 C212 540 232 544 250 540 C254 560 250 580 240 584 C226 590 206 586 198 572 C192 558 192 540 196 528 Z')
L.linea(T('M206 524 C226 556 292 560 330 508'), 8, punta=.6)
L.linea(T('M326 514 C318 566 278 592 238 584'), 7)
md, _, _ = L.parte(DIENTE, ((0, '#c9bfae'), (.4, '#f3ecdc'), (1, '#ffffff')), .8, 6.5, sombra=.3)
L.linea(T('M223 544 L222 584'), 3, dentro=md, color='#b59a80')
L.linea(T('M206 500 C206 510 206 518 206 526'), 7, punta=.8)
L.linea(T('M136 502 C146 544 192 546 206 524'), 8, punta=.4)
L.linea(T('M318 496 C330 500 340 508 344 520'), 7.5, punta=.3)          # comisura que sube: sonrisa de lado

img, a = L.cierra()
img = color(img, 1.04, 1.05, sombra=(.02, .0, .03), luz=(.01, .005, -.01))
guarda(sys.argv[1], img, a)
