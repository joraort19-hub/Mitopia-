"""Lo que adorna los lugares: faroles, banderines, telas y enredaderas."""
import math

import bpy
import numpy as np

from bosque import hojas, malla_np
from modelo import TAU, liso, material, objeto, rgb, torno, tubo


def tela(color, hondo=None):
    """Tela tejida, más honda en los pliegues."""

    def hace(k):
        c = k.coord()
        trama = k.mat('MULTIPLY', k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', c), 260.0)),
                      k.mat('SINE', k.mat('MULTIPLY', k.n('SeparateXYZ', c, _s=2), 260.0)))
        base = k.mezcla(k.rampa(k.ruido(c, 4, 4), (.3, .35), (.7, 0.0)), color, hondo or '#2a1830')
        k.sale(k.principal(Base_Color=base, Roughness=.85, Sheen_Weight=.5, Sheen_Roughness=.4, Normal=k.relieve(trama, .15, .01)))

    return material('tela', hace)


def vidrio_de_farol():
    return material(
        'farol', lambda k: k.sale(
            k.n('Emission', k.rampa(k.n('LayerWeight', .5, _s=1), (.0, '#ffd66e'), (.5, '#ffae35'), (1.0, '#c9600f')), 1.45)))


def cuerda():
    return liso('#6d5230', .8)


def farol(x, y, z, r, techo, vidrio, metal, hilo):
    """Farol redondo de costillas que cuelga de una cuerda hasta ``techo`` y alumbra."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=r * .93, location=(x, y, z))
    o = bpy.context.object
    o.name = 'farol'
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    o.data.materials.append(vidrio)
    o.visible_shadow = False
    for q in range(8):
        a = q / 8 * TAU + .2
        tubo('costilla',
             [(x + r * math.cos(a) * math.cos(f), y + r * math.sin(a) * math.cos(f), z + r * math.sin(f)) for f in np.linspace(-1.35, 1.35, 9)],
             r * .06,
             metal,
             fino=2,
             vueltas=4)
    for f in (-.45, .45):
        tubo('costilla', [(x + r * math.cos(f) * math.cos(a), y + r * math.cos(f) * math.sin(a), z + r * math.sin(f))
                          for a in np.linspace(0, TAU, 16, endpoint=False)],
             r * .05,
             metal,
             cerrado=True,
             fino=2,
             vueltas=4)
    torno('tapa', [(q * r, w * r) for q, w in ((.42, .86), (.44, .96), (.26, 1.08), (.12, 1.2), (.10, 1.34), (.0, 1.36))], metal, 24, donde=(x, y, z))
    torno('base', [(q * r, w * r) for q, w in ((.0, -1.34), (.08, -1.26), (.14, -1.12), (.38, -1.0), (.40, -.90))], metal, 24, donde=(x, y, z))
    tubo('cuerda', [(x, y, z + r * 1.3), (x + .01, y, (z + techo) / 2), (x, y, techo)], .012, hilo, fino=2)
    d = bpy.data.lights.new('luz de farol', 'POINT')
    d.energy, d.color, d.shadow_soft_size = 46 * (r / .24)**2, rgb('#ffb84d')[:3], r
    objeto('luz de farol', d, donde=(x, y, z))


def banderines(a, b, cae, cuantos, tam, telas, bordados, hilo):
    """Guirnalda de banderines entre dos puntos. ``telas`` y ``bordados`` se turnan."""
    a, b = np.array(a, float), np.array(b, float)
    f = lambda t: a + (b - a) * t + np.array([0, 0, -cae * 4 * t * (1 - t)])
    tubo('cuerda', [f(t) for t in np.linspace(0, 1, 16)], .014, hilo, fino=2)
    for q in range(cuantos):
        t0, t1 = (q + .5) / cuantos - tam / np.linalg.norm(b - a) / 2, (q + .5) / cuantos + tam / np.linalg.norm(b - a) / 2
        p0, p1 = f(t0), f(t1)
        nx, nz = 8, 12
        v = []
        for j in range(nz + 1):
            for i in range(nx + 1):
                u, w = i / nx, j / nz
                largo = tam * 1.55 * (1 - .24 * (1 - abs(2 * u - 1)) * 1.0)
                p = p0 + (p1 - p0) * u + np.array([0, 0, -largo * w])
                p[1] += .06 * math.sin(u * 5 + q * 1.7) * w + .10 * w * math.sin(q * 2.1)
                p[0] += .03 * math.sin(w * 4 + q) * w
                v.append(p)
        i = (np.arange(nz)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
        malla_np('bandera', np.array(v), np.stack([i, i + 1, i + nx + 2, i + nx + 1], 1), telas[q % len(telas)])
        m = (p0 + p1) / 2 + np.array([.03 * math.sin(2 + q) * .5, .06 * math.sin(2.5 + q * 1.7) * .55 + .05 * math.sin(q * 2.1) - .035, -tam * .98])
        hojas('bordado', [m], [[0, 0, 1]], [[0, -1, 0]], tam * .55, tam * .34, bordados[q % len(bordados)], np.array([.8]))


def enredadera(a, b, cae, semilla, mat, tallo):
    """Guía de hojas que cuelga entre dos puntos."""
    r = np.random.default_rng(semilla)
    a, b = np.array(a, float), np.array(b, float)
    f = lambda t: a + (b - a) * t + np.array([.05 * math.sin(t * 9), 0, -cae * 4 * t * (1 - t)])
    tubo('enredadera', [f(t) for t in np.linspace(0, 1, 14)], .022, tallo, fino=2)
    n = int(np.linalg.norm(b - a) * 9 + cae * 12)
    p = np.array([f(t) for t in r.uniform(.02, .98, n)])
    d = r.standard_normal((n, 3)) * [1, .5, .5] + [0, -.3, -.7]
    hojas('hoja de enredadera', p, d,
          np.tile([0, -1.0, .5], (n, 1)) + r.standard_normal((n, 3)) * .3, r.uniform(.10, .17, n), r.uniform(.09, .14, n), mat)
