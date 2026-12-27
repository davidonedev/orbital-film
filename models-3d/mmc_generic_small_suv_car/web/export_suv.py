"""Converte o "MMC Generic Small SUV Car" (MMC Works, CC BY 4.0) para o simulador (GLB).

Uso (Blender 4.5 LTS, sem interface):
  blender -b --python export_suv.py -- <scene.gltf> <saida.glb>
"""
import bpy, sys, os
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

def principled(name, base=(1, 1, 1, 1), metallic=0.0, rough=0.5, alpha=1.0, blend='OPAQUE', coat=0.0,
               emission=None, strength=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = base
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Roughness'].default_value = rough
    b.inputs['Alpha'].default_value = alpha
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emission:
        b.inputs['Emission Color'].default_value = emission
        b.inputs['Emission Strength'].default_value = strength
    nt.links.new(b.outputs['BSDF'], out.inputs['Surface'])
    mat.blend_method = blend
    return mat

# 1) pintura: a textura mistura a cor da lataria (bege) com frisos e molduras pretos.
#    Recolore só o bege para prata claro, mantendo as variações de tom e os detalhes escuros.
PAINT = np.array([0.80, 0.81, 0.83])  # prata claro (linear aproximado)
body = bpy.data.materials.get('body')
img_node = next(n for n in body.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'baseColor' in n.image.name)
img = img_node.image
w, h = img.size
px = np.empty(w * h * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(-1, 4)
rgb = px[:, :3]
beige = np.array([0.56, 0.53, 0.47])  # bege original (~#8f877a)
dist = np.abs(rgb - beige).max(axis=1)
mask = dist < 0.12
lum = rgb[mask].mean(axis=1, keepdims=True) / beige.mean()
rgb[mask] = np.clip(PAINT * lum, 0, 1)
px[:, :3] = rgb
new = bpy.data.images.new('body_paint_silver', w, h, alpha=True)
new.pixels.foreach_set(px.ravel()); new.update()
img_node.image = new
print('PINTURA_RECOLORIDA', f'{mask.mean() * 100:.1f}% dos pixels')
bsdf = next(n for n in body.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
# o mapa original deixa a lataria 100% metálica: na garagem escura ela refletia só o escuro e parecia preta.
# Pintura com pouco metal e verniz, como no Sedã.
for k, v in (('Metallic', 0.25), ('Roughness', 0.3)):
    for l in list(bsdf.inputs[k].links): body.node_tree.links.remove(l)
    bsdf.inputs[k].default_value = v
bsdf.inputs['Coat Weight'].default_value = 1.0
bsdf.inputs['Coat Roughness'].default_value = 0.05

# 2) luzes (antes cinza-escuro fosco, pareciam apagadas): lentes transparentes, refletor metálico,
#    linhas de LED brancas acesas na frente e lanternas vermelhas acesas atrás.
#    Lentes sem "glass" no nome, para o simulador não aplicar película nelas.
lens = principled('Lens Clear', rough=0.0, alpha=0.12, blend='BLEND')
reflector = principled('Light Reflector', base=(0.85, 0.86, 0.88, 1), metallic=1.0, rough=0.12)
led = principled('Light LED', rough=0.3, emission=(0.92, 0.96, 1.0, 1), strength=5.0)
tail = principled('Light Tail Glow', base=(0.6, 0.0, 0.0, 1), rough=0.3, emission=(1.0, 0.03, 0.02, 1), strength=3.0)
tail_dim = principled('Light Tail Red', base=(0.35, 0.0, 0.01, 1), rough=0.2, emission=(1.0, 0.02, 0.02, 1), strength=0.8)
mirror = principled('Mirror Chrome', base=(0.9, 0.9, 0.9, 1), metallic=1.0, rough=0.02)
SWAP = {
    'glass-headlight-cover': lens, 'Headlight_Metal': reflector, 'headligth-lines': led,
    'Glass_-_Red': tail, 'Glass_-_Red_-_Rough_0.001': tail_dim, 'mirror': mirror,
}
swapped = 0
for o in bpy.context.scene.objects:
    for sl in o.material_slots:
        if sl.material and sl.material.name in SWAP:
            sl.material = SWAP[sl.material.name]; swapped += 1
print('MATERIAIS_TROCADOS', swapped)

# 3) vidros das janelas: transparentes e com nome de vidro (o simulador troca pela película)
for name in ('Glass_ext-tinted', 'glass-windshield'):
    m = bpy.data.materials.get(name)
    if m: m.blend_method = 'BLEND'

# 4) exporta
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', export_image_format='AUTO',  # WebP fica para o gltf-transform
    export_materials='EXPORT', export_yup=True, export_cameras=False, export_lights=False,
    export_animations=False, export_extras=False,
)
print('EXPORT_OK', OUT)
