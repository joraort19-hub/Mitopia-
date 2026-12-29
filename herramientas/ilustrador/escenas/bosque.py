"""Naturaleza en 3D: troncos y raíces con corteza, musgo, hojas, pasto, helechos, piedras, flores y hongos."""
import bpy
import numpy as np

from modelo import TAU, material, objeto, suaviza, torno, tubo

VETAS = {}


def ondas(p, escala=1.0, semilla=0, capas=3):
    """Ruido suave en -1..1 para muchos puntos a la vez (suma de ondas en direcciones al azar)."""
    if semilla not in VETAS:
        r = np.random.default_rng(1000 + semilla)
        d = r.standard_normal((7, 3))
        VETAS[semilla] = d / np.linalg.norm(d, axis=1, keepdims=True) * r.uniform(.7, 1.4, (7, 1)), r.uniform(0, 6.28, (6, 7))
    d, f = VETAS[semilla]
    s = 0
    for c in range(capas):
        s = s + np.sin((p * escala * 2.03**c) @ d.T * 2 + f[c]).sum(-1) / 7 * 1.7 * .52**c
    return s


def malla_np(nombre, v, caras, mat, suave=True, puntos=None, lados=4, **mas):
    """Malla grande de golpe. ``puntos``: {nombre: valores} por vértice (número o vector)."""
    m = bpy.data.meshes.new(nombre)
    v, caras = np.asarray(v, np.float32), np.asarray(caras, np.int32)
    n = len(caras)
    m.vertices.add(len(v))
    m.vertices.foreach_set('co', v.ravel())
    m.loops.add(n * lados)
    m.loops.foreach_set('vertex_index', caras.ravel())
    m.polygons.add(n)
    m.polygons.foreach_set('loop_start', np.arange(0, n * lados, lados, dtype=np.int32))
    m.update(calc_edges=True)
    m.polygons.foreach_set('use_smooth', np.full(n, suave))
    for clave, valor in (puntos or {}).items():
        valor = np.asarray(valor, np.float32)
        a = m.attributes.new(clave, 'FLOAT' if valor.ndim == 1 else 'FLOAT_VECTOR', 'POINT')
        a.data.foreach_set('value' if valor.ndim == 1 else 'vector', valor.ravel())
    return objeto(nombre, m, mat, **mas)


def marcos(p):
    """Tangente, normal y binormal que no se retuercen a lo largo del camino."""
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    n = np.zeros_like(t)
    a = np.array([0, 0, 1.0]) if abs(t[0][2]) < .9 else np.array([1.0, 0, 0])
    n[0] = np.cross(t[0], a)
    n[0] /= np.linalg.norm(n[0])
    for i in range(1, len(p)):
        n[i] = n[i - 1] - t[i] * (n[i - 1] @ t[i])
        n[i] /= np.linalg.norm(n[i]) + 1e-9
    return t, n, np.cross(t, n)


def tronco(camino, radios, mat, lados=28, paso=.12, estrias=.16, bultos=.18, giro=.6, semilla=0, nombre='tronco', aplana=None, **mas):
    """Raíz o rama viva: sigue el camino, se adelgaza, lleva costillas de corteza y bultos."""
    c = np.array(suaviza([(*p, r) for p, r in zip(camino, radios)], 14))
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c[:, :3], axis=0), axis=1))])
    n = max(6, int(d[-1] / paso))
    s = np.linspace(0, d[-1], n)
    p, r = np.stack([np.interp(s, d, c[:, k]) for k in range(3)], 1), np.maximum(np.interp(s, d, c[:, 3]), .002)
    _, a, b = marcos(p)
    g = np.linspace(0, TAU, lados, endpoint=False)
    az = np.random.default_rng(semilla)
    R = np.ones((n, lados))
    for k, peso in ((3, .5), (5, .8), (8, 1.0), (13, .7)):
        if k < lados / 2.2:
            onda = np.sin(k * g[None] + az.uniform(0, 6) + giro * s[:, None] / (r.mean() * 3) + 1.2 * np.sin(s[:, None] / (r.mean() * 4) + k))
            R += estrias * peso * .4 * (1 - 2 * np.abs(onda)**.6)
    v = p[:, None] + (a[:, None] * np.cos(g)[None, :, None] + b[:, None] * np.sin(g)[None, :, None]) * (r[:, None] * R)[..., None]
    q = v.reshape(-1, 3)
    centro = np.repeat(p, lados, 0)
    fuera = q - centro
    q = centro + fuera * (1 + bultos * ondas(q / max(r.mean(), .02), .55, semilla % 17, 3))[:, None]
    if aplana is not None:
        q[:, 2] = np.maximum(q[:, 2], aplana)
    # tapa las dos puntas: un anillo más en cada una, cerrado en su centro
    q, r, s = np.vstack([np.repeat(p[:1], lados, 0), q, np.repeat(p[-1:], lados, 0)]), np.concatenate([[0], r, [0]]), np.concatenate(
        [s[:1], s, s[-1:]])
    n += 2
    i = np.arange(n - 1)[:, None] * lados + np.arange(lados)[None]
    j = np.arange(n - 1)[:, None] * lados + (np.arange(lados)[None] + 1) % lados
    caras = np.stack([i, j, j + lados, i + lados], -1).reshape(-1, 4)
    corteza = np.stack([np.tile(np.cos(g), n) * np.repeat(r, lados), np.tile(np.sin(g), n) * np.repeat(r, lados), np.repeat(s, lados)], 1)
    return malla_np(nombre, q, caras, mat, puntos={'corteza': corteza}, **mas)


# ---------------------------------------------------------------- materiales


def musgoso(k, base, normal, cuanto=.5, claro='#a6c23c', hondo='#3f6420', grano=9):
    """Pone musgo donde la forma mira hacia arriba."""
    geo = k.t.nodes.new('ShaderNodeNewGeometry')
    z = k.n('SeparateXYZ', geo.outputs['Normal'], _s=2)
    c = geo.outputs['Position']
    parche = k.ruido(c, 1.5, 5, .65)
    filtro = k.rampa(k.mat('ADD', k.mat('MULTIPLY', z, .55), k.mat('MULTIPLY', parche, .9)), (1.02 - cuanto * .62, 0.0), (1.14 - cuanto * .62, 1.0))
    pelusa = k.ruido(c, 46, 5, .75)
    verde = k.mezcla(k.rampa(k.mat('ADD', k.mat('MULTIPLY', pelusa, .6), k.mat('MULTIPLY', k.ruido(c, 3, 3), .5)), (.38, 0.0), (.72, 1.0)), hondo,
                     claro)
    return k.mezcla(filtro, base, verde), k.relieve(k.mat('MULTIPLY', filtro, k.mat('ADD', .6, pelusa)), .55, .05, normal)


def corteza(claro='#a07850', medio='#6f4e33', hondo='#38241a', musgo=.5, escala=1.0, verde=('#a6c23c', '#3f6420')):

    def hace(k):
        c = k.n('Attribute', _p={'attribute_name': 'corteza'}, _s=1)
        estira = k.n('Mapping', c, Scale=(5 * escala, 5 * escala, 1.0 * escala))
        veta = k.ruido(estira, 2.6, 8, .62, .8)
        surco = k.mat(
            'ABSOLUTE',
            k.mat('SUBTRACT', k.ruido(k.n('Mapping', c, Scale=(4 * escala, 4 * escala, .7 * escala), Location=(3, 1, 7)), 2.0, 5, .5, 1.2), .5))
        raya = k.rampa(surco, (.0, .35), (.07, 1.0))
        color = k.rampa(veta, (.30, medio), (.52, claro), (.74, '#c9a475' if claro == '#a07850' else claro))
        color = k.mezcla(raya, hondo, color)
        hueco = k.n('AmbientOcclusion', Distance=.35, _s=1, _p={'samples': 4})
        color = k.mezcla(k.rampa(hueco, (.25, .75), (.85, 0.0)), color, hondo)
        bulto = k.relieve(k.mat('ADD', k.mat('MULTIPLY', raya, .8), k.mat('MULTIPLY', veta, .5)), .8, .05 / escala)
        if musgo:
            color, bulto = musgoso(k, color, bulto, musgo, *verde)
        k.sale(k.principal(Base_Color=color, Roughness=.78, Specular_IOR_Level=.25, Normal=bulto))

    return material('corteza', hace)


def follaje(claro, medio, hondo, trasluz=.45, brillo=.45):
    """Hoja que deja pasar la luz; cada una con su tono (atributo ``tono``)."""

    def hace(k):
        tono = k.n('Attribute', _p={'attribute_name': 'tono'}, _s=2)
        color = k.rampa(tono, (.0, hondo), (.5, medio), (1.0, claro))
        frente = k.principal(Base_Color=color, Roughness=brillo, Specular_IOR_Level=.35)
        k.sale(k.n('MixShader', trasluz, frente, k.n('BsdfTranslucent', k.mezcla(.35, color, '#e8f06a'))))

    return material('follaje', hace)


def piedra(claro='#b9b3a2', medio='#8a8577', hondo='#4a4640', musgo=.35, verde=('#a6c23c', '#3f6420')):

    def hace(k):
        c = k.t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
        grano = k.ruido(c, 5, 9, .66)
        grieta = k.n('TexVoronoi',
                     Vector=k.n('VectorMath',
                                c,
                                k.n('VectorMath', k.ruido(c, 3, 4, color=True), (.35, .35, .35), _p={'operation': 'MULTIPLY'}),
                                _p={'operation': 'ADD'}),
                     Scale=1.7,
                     _p={'feature': 'DISTANCE_TO_EDGE'})
        color = k.rampa(grano, (.28, hondo), (.5, medio), (.75, claro))
        color = k.mezcla(k.rampa(grieta, (.0, .8), (.03, 0.0)), color, hondo)
        bulto = k.relieve(k.mat('ADD', k.mat('MULTIPLY', grano, .6), k.mat('MULTIPLY', k.rampa(grieta, (.0, 0.0), (.05, 1.0)), .4)), .5, .04)
        color, bulto = musgoso(k, color, bulto, musgo, *verde)
        k.sale(k.principal(Base_Color=color, Roughness=.8, Specular_IOR_Level=.25, Normal=bulto))

    return material('piedra', hace)


# ---------------------------------------------------------------- hojas y plantas

FORMA = np.array([(0, 0, 0), (-.30, .28, .06), (0, .30, -.03), (.30, .28, .06), (-.36, .52, .07), (0, .55, -.03), (.36, .52, .07), (-.20, .80, .02),
                  (0, .80, -.05), (.20, .80, .02), (0, 1.06, -.14)])
HOJA_C = np.array([(0, 2, 1, 1), (0, 3, 2, 2), (1, 2, 5, 4), (2, 3, 6, 5), (4, 5, 8, 7), (5, 6, 9, 8), (7, 8, 10, 10), (8, 9, 10, 10)])
HOJA_T = np.array([(0, 2, 1), (0, 3, 2), (1, 2, 5), (1, 5, 4), (2, 3, 6), (2, 6, 5), (4, 5, 8), (4, 8, 7), (5, 6, 9), (5, 9, 8), (7, 8, 10),
                   (8, 9, 10)])


def hoja_fina(pliegue=.10, cae=.16, nervio=False, filas=12):
    """Hoja de orilla curva para las que se ven de cerca; con ``nervio``, solo la raya de en medio, un poco encima."""
    t = np.linspace(0, 1, filas + 1)
    lados = np.array([-1, -.55, 0, .55, 1]) if not nervio else np.array([-1, 1])
    medio = (t**.62 * (1 - t)**.78) / .3765 * .5 if not nervio else .022 * (1 - t) + .004
    x = medio[:, None] * lados[None]
    y = np.repeat(t[:, None], len(lados), 1) * (1 if not nervio else .90)
    z = pliegue * (np.abs(lados)[None] * (medio * 2)[:, None] if not nervio else 0) - cae * y**2.4 + (.012 if nervio else 0)
    i = (np.arange(filas)[:, None] * len(lados) + np.arange(len(lados) - 1)[None]).ravel()
    a, b, c, d = i, i + 1, i + len(lados) + 1, i + len(lados)
    return np.stack([x, y, z + 0 * x], -1).reshape(-1, 3), np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])


def hojas(nombre, p, rumbo, arriba, largo, ancho, mat, tono=None, forma=None, **mas):
    """Muchas hojas en una sola malla. ``p``: nacimiento; ``rumbo``: hacia dónde crecen; ``arriba``: su cara.
    ``forma``: los puntos de otra hoja o, si trae sus propias caras, (puntos, caras)."""
    p, rumbo, arriba = (np.asarray(x, float) for x in (p, rumbo, arriba))
    n = len(p)
    f = rumbo / (np.linalg.norm(rumbo, axis=1, keepdims=True) + 1e-9)
    s = np.cross(f, arriba)
    s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-9
    u = np.cross(s, f)
    largo, ancho = np.broadcast_to(largo, n), np.broadcast_to(ancho, n)
    HOJA, CARAS = forma if isinstance(forma, tuple) else (FORMA if forma is None else forma, HOJA_T)
    v = p[:, None] + s[:, None] * (HOJA[None, :, 0:1] * ancho[:, None, None]) + f[:, None] * (
        HOJA[None, :, 1:2] * largo[:, None, None]) + u[:, None] * (HOJA[None, :, 2:3] * largo[:, None, None])
    c = (CARAS[None] + np.arange(n)[:, None, None] * len(HOJA)).reshape(-1, 3)
    tono = np.random.default_rng(n).uniform(0, 1, n) if tono is None else tono
    return malla_np(nombre, v.reshape(-1, 3), c, mat, lados=3, puntos={'tono': np.repeat(tono, len(HOJA))}, **mas)


def fronda(nombre, centros, tamanos, cuantas, largo, mat, semilla=0, cae=.35, luz=(-.3, -.2, 1)):
    """Copas y arbustos: hojas repartidas en la superficie de bolas deformes, más claras donde les da el sol."""
    r = np.random.default_rng(semilla)
    centros, tamanos = np.asarray(centros, float), np.asarray(tamanos, float)
    if tamanos.ndim == 1:
        tamanos = np.repeat(tamanos[:, None], 3, 1)
    peso = (tamanos.prod(1))**(2 / 3)
    quien = r.choice(len(centros), cuantas, p=peso / peso.sum())
    d = r.standard_normal((cuantas, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    radio = r.uniform(.62, 1.05, cuantas) * (1 + .22 * ondas(d * 3 + centros[quien], 1.0, semilla % 13, 2))
    p = centros[quien] + d * tamanos[quien] * radio[:, None]
    rumbo = d * .8 + r.standard_normal((cuantas, 3)) * .55 + np.array([0, 0, -cae])
    arriba = d + r.standard_normal((cuantas, 3)) * .35 + np.array([0, 0, .5])
    sol = np.array(luz) / np.linalg.norm(luz)
    tono = np.clip(.42 + .38 * (d @ sol) + .25 * (radio - .85) / .2 * .5 + r.normal(0, .13, cuantas), 0, 1)
    l = largo * r.uniform(.7, 1.25, cuantas)
    return hojas(nombre, p, rumbo, arriba, l, l * r.uniform(.75, .95, cuantas), mat, tono)


def pasto(nombre, p, alto, mat, semilla=0, ancho=.018, normal=None):
    """Briznas curvas, oscuras abajo y claras en la punta."""
    r = np.random.default_rng(semilla)
    n = len(p)
    a = r.uniform(0, TAU, n)
    lado = np.stack([np.cos(a), np.sin(a), np.zeros(n)], 1)
    dobla = np.stack([-np.sin(a), np.cos(a), np.zeros(n)], 1) * r.uniform(.1, .75, n)[:, None]
    h = np.broadcast_to(alto, n) * r.uniform(.55, 1.3, n)
    w = ancho * r.uniform(.7, 1.4, n)
    v = []
    for t, anchura in ((0, 1), (.4, .85), (.75, .5)):
        c = p + (np.array([0, 0, 1]) * t + dobla * t * t) * h[:, None]
        v += [c - lado * (w * anchura)[:, None], c + lado * (w * anchura)[:, None]]
    v.append(p + (np.array([0, 0, .97]) + dobla) * h[:, None])
    v = np.stack(v, 1).reshape(-1, 3)
    c = np.array([(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4), (4, 5, 6)])
    caras = (c[None] + np.arange(n)[:, None, None] * 7).reshape(-1, 3)
    base = np.clip(ondas(p, .5, 5, 2) * .22 + r.normal(0, .08, n), -.4, .4)
    tono = (np.array([0, 0, .42, .42, .75, .75, 1.0])[None] * .75 + .10 + base[:, None]).clip(0, 1).ravel()
    return malla_np(nombre, v, caras, mat, lados=3, puntos={'tono': tono})


def helecho(donde, tam, mat, tallo, semilla=0, frondas=9, abre=(0, TAU)):
    r = np.random.default_rng(semilla)
    P, F, U, L, T = [], [], [], [], []
    for a in np.linspace(*abre, frondas, endpoint=abre[1] - abre[0] < 6):
        a += r.uniform(-.2, .2)
        largo, sube = tam * r.uniform(.8, 1.15), r.uniform(.75, 1.15)
        t = np.linspace(0, 1, 22)
        eje = np.stack([np.cos(a) * largo * (t * .95), np.sin(a) * largo * (t * .95), largo * sube * (1.15 * t - 1.05 * t**2.1)], 1) + donde
        tubo('tallo', eje[::3], [.012 * tam * (1 - i / 9) + .002 for i in range(len(eje[::3]))], tallo, fino=2, vueltas=4)
        tan = np.gradient(eje, axis=0)
        tan /= np.linalg.norm(tan, axis=1, keepdims=True)
        lado = np.cross(tan, [0, 0, 1.0])
        lado /= np.linalg.norm(lado, axis=1, keepdims=True) + 1e-9
        arriba = np.cross(lado, tan)
        for s in (-1, 1):
            P.append(eje[2:]), F.append((lado * s + tan * .55 - arriba * .12)[2:]), U.append(arriba[2:])
            L.append((tam * .34 * np.sin(np.pi * (t * .86 + .12))**.8)[2:]), T.append((.30 + .55 * t + r.uniform(-.1, .1, 22))[2:])
    L = np.concatenate(L)
    return hojas('helecho', np.concatenate(P), np.concatenate(F), np.concatenate(U), L, L * .42, mat, np.concatenate(T).clip(0, 1))


PETALO_F = np.array([(0, 0, 0), (-.30, .22, .10), (0, .26, -.03), (.30, .22, .10), (-.46, .54, .20), (0, .56, .02), (.46, .54, .20), (-.28, .84, .24),
                     (0, .86, .12), (.28, .84, .24), (0, 1.12, .26)])


def flor(donde, tam, petalo, centro, tallo, hoja, semilla=0, alto=.5, petalos=6):
    r = np.random.default_rng(semilla)
    d = np.array(donde, float)
    punta = d + [r.uniform(-.1, .1), r.uniform(-.12, .02), alto]
    tubo('tallo', [d, (d + punta) / 2 + [r.uniform(-.05, .05), 0, 0], punta], [.016, .013, .011], tallo, fino=2, vueltas=5)
    eje = np.array([r.uniform(-.22, .22), -.42, .9])
    eje /= np.linalg.norm(eje)
    x = np.cross(eje, [0, 0, 1.0])
    x /= np.linalg.norm(x)
    y = np.cross(eje, x)
    for capa, (abre, escala, nz) in enumerate(((1.0, 1.0, petalos), (.55, .78, petalos - 2))):
        a = np.linspace(0, TAU, nz, endpoint=False) + capa * .4
        rad = np.cos(a)[:, None] * x + np.sin(a)[:, None] * y
        hojas('petalo', np.repeat(punta[None], nz, 0), rad * abre + eje * (1.30 - abre * .55), eje - rad * .9, tam * escala, tam * .95 * escala,
              petalo, np.clip(.75 - .3 * capa + r.uniform(-.1, .1, nz), 0, 1), PETALO_F)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=tam * .19, location=punta + eje * tam * .16)
    bpy.context.object.data.materials.append(centro)
    n = 5
    a = r.uniform(0, TAU, n)
    hojas('hojas', np.repeat(d[None], n, 0), np.stack([np.cos(a), np.sin(a), r.uniform(.3, .8, n)], 1), np.tile([0, 0, 1.0], (n, 1)), tam * 1.9,
          tam * 1.1, hoja, r.uniform(.3, .8, n))


def hongo(donde, tam, sombrero, pie, semilla=0):
    r = np.random.default_rng(semilla)
    g = (r.uniform(-.15, .15), r.uniform(-.15, .15), 0)
    torno('pie', [(x * tam, z * tam) for x, z in suaviza([(.20, 0), (.15, .25), (.13, .6), (.15, .8)], 4)], pie, 20, donde=donde, giro=g)
    torno('sombrero',
          [(x * tam, z * tam) for x, z in suaviza([(.05, .74), (.40, .70), (.52, .74), (.50, .88), (.34, 1.08), (.14, 1.17), (.0, 1.18)], 5)],
          sombrero,
          28,
          donde=donde,
          giro=g)


def roca(donde, tam, mat, semilla=0):
    r = np.random.default_rng(semilla)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=donde)
    o = bpy.context.object
    v = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    for _ in range(9): # talla la bola con planos, como piedra partida
        n = r.standard_normal(3)
        n /= np.linalg.norm(n)
        d = v @ n
        corte = r.uniform(.55, .85)
        v -= np.maximum(d - corte, 0)[:, None] * n * .92
    v *= (1 + .05 * ondas(v, 2.5, semilla % 11))[:, None]
    o.data.vertices.foreach_set('co', (v * np.array(tam)).ravel())
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    o.rotation_euler.z = r.uniform(0, TAU)
    o.data.materials.append(mat)
    o.name = 'roca'
    return o
