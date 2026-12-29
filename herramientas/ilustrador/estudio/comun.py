"""Lo que comparten los modelos: formas, materiales de cuento, luces y la foto con sus capas."""
import math
import os

import bpy
import numpy as np
from mathutils import Matrix, Vector

TAU = math.tau


def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    escena = bpy.context.scene
    escena.render.engine = 'CYCLES'
    escena.cycles.device = 'CPU'
    escena.view_settings.view_transform = 'Khronos PBR Neutral'
    escena.world = bpy.data.worlds.new('m')
    return escena


def rgb(hexa, a=1.0):
    """Color #rrggbb en luz lineal, como lo pide Blender."""
    c = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (a,)


# ---------------------------------------------------------------- nodos

class Nodos:
    """Un material (o el mundo) escrito como fórmulas: cada método agrega un nodo y devuelve su salida."""

    def __init__(self, arbol):
        self.t = arbol
        self.t.nodes.clear()

    def n(self, tipo, *entradas, _s=0, _p=None, **por_nombre):
        nodo = self.t.nodes.new('ShaderNode' + tipo)
        for clave, valor in (_p or {}).items():
            setattr(nodo, clave, valor)
        for i, valor in enumerate(entradas):
            self.pon(nodo.inputs[i], valor)
        for nombre, valor in por_nombre.items():
            self.pon(nodo.inputs[nombre.replace('_', ' ')], valor)
        return nodo.outputs[_s] if nodo.outputs else nodo

    def pon(self, entrada, valor):
        if valor is None:
            return
        if isinstance(valor, bpy.types.NodeSocket):
            self.t.links.new(valor, entrada)
        elif isinstance(valor, str):
            entrada.default_value = rgb(valor)
        else:
            entrada.default_value = valor

    def mat(self, op, a, b=0.0, c=None):
        return self.n('Math', a, b, *([c] if c is not None else []), _p={'operation': op})

    def rampa(self, valor, *paradas, modo='LINEAR'):
        nodo = self.t.nodes.new('ShaderNodeValToRGB')
        r = nodo.color_ramp
        r.interpolation = modo
        while len(r.elements) < len(paradas):
            r.elements.new(.5)
        for elemento, (donde, color) in zip(r.elements, paradas):
            elemento.position = donde
            elemento.color = rgb(color) if isinstance(color, str) else (color,) * 3 + (1,)
        self.pon(nodo.inputs[0], valor)
        return nodo.outputs[0]

    def mezcla(self, f, a, b, modo='MIX'):
        nodo = self.t.nodes.new('ShaderNodeMix')
        nodo.data_type, nodo.blend_type = 'RGBA', modo
        self.pon(nodo.inputs[0], f)
        self.pon(nodo.inputs[6], a)
        self.pon(nodo.inputs[7], b)
        return nodo.outputs[2]

    def coord(self, cual='Object', escala=(1, 1, 1), giro=(0, 0, 0), mueve=(0, 0, 0)):
        nodo = self.t.nodes.new('ShaderNodeTexCoord')
        return self.n('Mapping', nodo.outputs[cual], Scale=escala, Rotation=giro, Location=mueve)

    def ruido(self, donde, escala=5, detalle=4, aspero=.55, tuerce=0.0, color=False):
        return self.n('TexNoise', _s=1 if color else 0, Vector=donde, Scale=escala, Detail=detalle, Roughness=aspero, Distortion=tuerce)

    def relieve(self, alto, fuerza=.4, distancia=.05, normal=None):
        return self.n('Bump', Strength=fuerza, Distance=distancia, Height=alto, Normal=normal)

    def principal(self, **por_nombre):
        return self.n('BsdfPrincipled', **por_nombre)

    def sale(self, superficie, volumen=None, desplaza=None):
        nodo = self.t.nodes.new('ShaderNodeOutputMaterial')
        for valor, entrada in ((superficie, 0), (volumen, 1), (desplaza, 2)):
            self.pon(nodo.inputs[entrada], valor)


def material(nombre, hace):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    hace(Nodos(m.node_tree))
    return m


def oro(claro='#ffd667', hondo='#a8560c', aspero=.26, desgaste=.5, metal=1.0):
    def hace(k):
        c = k.coord()
        mancha = k.ruido(c, 7, 6, .6)
        hueco = k.n('AmbientOcclusion', Distance=.05, _s=1, _p={'samples': 6})
        base = k.mezcla(k.rampa(mancha, (.3, 0.0), (.75, 1.0)), hondo, claro)
        base = k.mezcla(k.mat('MULTIPLY', k.rampa(hueco, (.35, 1.0), (.9, 0.0)), .85), base, '#4a1f08')
        k.sale(k.principal(Base_Color=base, Metallic=metal, Roughness=k.mat('ADD', aspero, k.mat('MULTIPLY', mancha, .14)), Normal=k.relieve(k.ruido(c, 26, 5), .12 * desgaste, .02)))
    return material('oro', hace)


def liso(color, aspero=.5, metal=0.0, **mas):
    return material('liso', lambda k: k.sale(k.principal(Base_Color=color, Roughness=aspero, Metallic=metal, **mas)))


def luz_propia(color, fuerza=1.0):
    return material('luz', lambda k: k.sale(k.n('Emission', color, fuerza)))


# ---------------------------------------------------------------- formas

def objeto(nombre, datos, mat=None, donde=(0, 0, 0), giro=(0, 0, 0), escala=(1, 1, 1), padre=None):
    o = bpy.data.objects.new(nombre, datos)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = donde, giro, (escala,) * 3 if isinstance(escala, (int, float)) else escala
    if mat and hasattr(datos, 'materials') and not datos.materials:
        datos.materials.append(mat)
    if padre:
        o.parent = padre
    return o


def malla(nombre, vertices, caras, mat=None, suave=True, **mas):
    m = bpy.data.meshes.new(nombre)
    m.from_pydata([tuple(v) for v in vertices], [], caras)
    m.validate()
    m.update()
    m.polygons.foreach_set('use_smooth', [suave] * len(m.polygons))
    return objeto(nombre, m, mat, **mas)


def torno(nombre, perfil, mat, gajos=96, suave=True, **mas):
    """Sólido de revolución alrededor de z. ``perfil``: lista de (radio, altura) de abajo hacia arriba."""
    v, c = [], []
    for r, z in perfil:
        v += [(r * math.cos(a), r * math.sin(a), z) for a in (i * TAU / gajos for i in range(gajos))]
    for f in range(len(perfil) - 1):
        for i in range(gajos):
            j = (i + 1) % gajos
            c.append((f * gajos + i, f * gajos + j, (f + 1) * gajos + j, (f + 1) * gajos + i))
    return malla(nombre, v, c, mat, suave, **mas)


def suaviza(puntos, veces=8):
    """Curva de Catmull-Rom por los puntos, para perfiles y caminos."""
    p = [np.array(x, float) for x in puntos]
    sale = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for t in np.linspace(0, 1, veces, endpoint=False):
            sale.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(x) for x in sale] + [tuple(p[-1])]


def tubo(nombre, puntos, radios, mat, grosor=1.0, cerrado=False, fino=5, vueltas=10, **mas):
    """Tubo que sigue los puntos y cambia de grosor: ramas, garras, filigranas, asas."""
    c = bpy.data.curves.new(nombre, 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = '3D', grosor, fino, vueltas, True
    s = c.splines.new('NURBS')
    s.points.add(len(puntos) - 1)
    if isinstance(radios, (int, float)):
        radios = [radios] * len(puntos)
    for p, donde, r in zip(s.points, puntos, radios):
        p.co, p.radius = (*donde, 1), r
    s.use_cyclic_u, s.use_endpoint_u, s.order_u = cerrado, True, 4
    return objeto(nombre, c, mat, **mas)


def a_malla(o):
    """Convierte la curva en malla para poder deformarla."""
    dep = bpy.context.evaluated_depsgraph_get()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(dep))
    nuevo = bpy.data.objects.new(o.name, m)
    bpy.context.scene.collection.objects.link(nuevo)
    nuevo.matrix_world = o.matrix_world.copy()
    bpy.data.objects.remove(o)
    return nuevo


def modifica(o, tipo, **valores):
    m = o.modifiers.new(tipo, tipo)
    for clave, valor in valores.items():
        setattr(m, clave, valor)
    return m


def silueta(nombre, puntos, grueso, mat, bisel=.0, fino=3, plano='xz', **mas):
    """Placa con la forma de ``puntos`` [(x, z)…], con canto y bisel. Mira hacia -y (a la cámara)."""
    c = bpy.data.curves.new(nombre, 'CURVE')
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution = '2D', 'BOTH', grueso, bisel, fino
    s = c.splines.new('POLY')
    s.points.add(len(puntos) - 1)
    for p, (x, z) in zip(s.points, puntos):
        p.co = (x, z, 0, 1)
    s.use_cyclic_u = True
    o = objeto(nombre, c, mat, **mas)
    if plano == 'xz':
        o.rotation_euler.x += math.pi / 2
    return o


# ---------------------------------------------------------------- luz, cámara y foto

def foco(donde, mira, color, vatios, lado=2.0, alto=None):
    d = bpy.data.lights.new('foco', 'AREA')
    d.energy, d.size, d.color = vatios, lado, rgb(color)[:3]
    if alto:
        d.shape, d.size_y = 'RECTANGLE', alto
    o = objeto('foco', d, donde=donde)
    o.rotation_euler = (Vector(mira) - Vector(donde)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camara(donde, mira, lente=85):
    c = bpy.data.cameras.new('camara')
    c.lens, c.clip_end = lente, 500
    o = objeto('camara', c, donde=donde)
    o.rotation_euler = (Vector(mira) - Vector(donde)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o


def foto(ruta, ancho, alto, muestras=64, transparente=True):
    """Pinta la escena con toda su luz y la guarda en PNG de 16 bits."""
    e = bpy.context.scene
    e.render.resolution_x, e.render.resolution_y, e.render.film_transparent = ancho, alto, transparente
    e.cycles.samples, e.cycles.use_adaptive_sampling, e.cycles.adaptive_threshold = muestras, True, .03
    e.cycles.use_denoising, e.cycles.denoiser = True, 'OPENIMAGEDENOISE'
    e.cycles.max_bounces, e.cycles.transparent_max_bounces, e.cycles.caustics_reflective = 6, 24, False
    e.render.use_persistent_data = False
    f = e.render.image_settings
    f.file_format, f.color_mode, f.color_depth = 'PNG', 'RGBA', '16'
    e.render.filepath = os.path.abspath(ruta)
    bpy.ops.render.render(write_still=True)


def foto_lineas(ruta, ancho, alto, esconde=(), grupos=None):
    """Segunda foto, con todo opaco y sin relieve, solo para saber dónde va la tinta."""
    e = bpy.context.scene
    capa = e.view_layers[0]
    capa.material_override = material('plano', lambda k: k.sale(k.n('BsdfDiffuse', '#ffffff')))
    capa.use_pass_normal = capa.use_pass_z = capa.use_pass_object_index = True
    for o in e.objects:
        if o.name.split('.')[0] in esconde:
            o.hide_render = True
        o.pass_index = (grupos or {}).get(o.name.split('.')[0], 0)
    for i, o in enumerate(x for x in e.objects if x.type in ('MESH', 'CURVE') and not x.pass_index):
        o.pass_index = i + 1000
    e.render.resolution_x, e.render.resolution_y, e.render.film_transparent = ancho, alto, True
    e.cycles.samples, e.cycles.use_denoising, e.cycles.max_bounces = 1, False, 0
    e.cycles.pixel_filter_type = 'BOX'
    e.cycles.filter_width = .01
    f = e.render.image_settings
    if hasattr(f, 'media_type'):
        f.media_type = 'MULTI_LAYER_IMAGE'
    f.file_format, f.color_depth = 'OPEN_EXR_MULTILAYER', '32'
    e.render.filepath = os.path.abspath(ruta)
    bpy.ops.render.render(write_still=True)
