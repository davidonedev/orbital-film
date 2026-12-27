"""Exporta o Volvo S90 para a web (GLB) sem salvar o .blend original."""
import bpy, sys
argv = sys.argv[sys.argv.index('--') + 1:]
OUT, SUB_LEVEL = argv[0], int(argv[1])
DECIMATE = float(argv[2]) if len(argv) > 2 else 1.0  # fração mantida no interior/rodas

# 1) suavização: só a carroceria e os vidros mantêm 1 nível (sem ele a lataria fica ondulada);
#    interior, rodas e parafusos ficam sem (são eles que geram milhões de triângulos)
EXTERIOR = {'Car Paint', 'Black Glossy', 'Plastic', 'Chrome', 'rubber', 'Glass', 'blue Glossy', 'yellow Glossy', 'null'}
for o in bpy.context.scene.objects:
    mats = {s.material.name for s in o.material_slots if s.material}
    lvl = min(SUB_LEVEL, 1) if mats & EXTERIOR else 0
    for m in o.modifiers:
        if m.type == 'SUBSURF':
            m.levels = min(m.levels, lvl); m.render_levels = min(m.render_levels, lvl)
            if lvl == 0: m.show_viewport = False; m.show_render = False
    # interior e rodas: reduz no próprio Blender (a lataria fica intacta para não ondular)
    if lvl == 0 and DECIMATE < 1.0 and o.type == 'MESH':
        dm = o.modifiers.new('web_decimate', 'DECIMATE'); dm.ratio = DECIMATE; dm.use_collapse_triangulate = True

def principled(name, base=(1, 1, 1, 1), metallic=0.0, rough=0.05, transmission=0.0, alpha=1.0, blend='OPAQUE', coat=0.0,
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
    b.inputs['Transmission Weight'].default_value = transmission
    b.inputs['Alpha'].default_value = alpha
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emission:
        b.inputs['Emission Color'].default_value = emission
        b.inputs['Emission Strength'].default_value = strength
    nt.links.new(b.outputs['BSDF'], out.inputs['Surface'])
    mat.blend_method = blend
    return mat

# 1b) remove marcas: emblemas, letreiros, logo no farol e câmbio de cristal (Orrefors)
BRAND_OBJS = {'Rim Emblem FL', 'Rim Emblem FR', 'Rim Emblem RL', 'Rim Emblem RR', 'SteeringWheel Emblem',
              'Shifterknob Crystal', 'Logo Headlight', 'Lettering Rear', 'Lettering Rear 2', 'Emblem Front', 'Emblem Grille'}
removed = []
for o in list(bpy.context.scene.objects):
    if o.name.strip() in BRAND_OBJS:
        removed.append(o.name); bpy.data.objects.remove(o, do_unlink=True)
print('MARCAS_REMOVIDAS', len(removed), sorted(removed))

# 2) materiais
glass = principled('Glass', base=(1, 1, 1, 1), rough=0.02, transmission=1.0, alpha=0.3, blend='BLEND')
lens = principled('Lens Glass', base=(1, 1, 1, 1), rough=0.02, transmission=1.0, alpha=0.2, blend='BLEND')
mirror = principled('Mirror Chrome', base=(0.9, 0.9, 0.9, 1), metallic=1.0, rough=0.02)
paint = principled('Car Paint', base=(0.86, 0.87, 0.88, 1), metallic=0.3, rough=0.25, coat=1.0)
old_glass = bpy.data.materials.get('Glass.001') or None
LENS_OBJS = {'SpeedoGlass', 'FrontCamera', 'Taillight glass'}
MIRROR_OBJS = {'MIrror', 'MIrrorTurnSignal Glass'}
for o in bpy.context.scene.objects:
    for s in o.material_slots:
        if not s.material: continue
        n = s.material.name
        if n == 'Glass.001' or (n.startswith('Glass') and s.material is not glass and n in ('Glass',)):
            pass
        if s.material.name in ('Glass',) and s.material is not glass:
            name = o.name.strip()
            s.material = lens if name in LENS_OBJS else mirror if name in MIRROR_OBJS else glass
        elif s.material.name.startswith('Car Paint') and s.material is not paint:
            s.material = paint

# 2b) bandeirinha azul/amarela da grade -> preto; telas (capturas da interface Volvo com logos de terceiros) -> tela escura neutra
black = principled('Black Glossy Neutral', base=(0.01, 0.01, 0.01, 1), rough=0.05)
screen = principled('Screen Neutral', base=(0.02, 0.025, 0.035, 1), rough=0.1)
for o in bpy.context.scene.objects:
    for sl in o.material_slots:
        if sl.material and sl.material.name in ('blue Glossy', 'yellow Glossy'): sl.material = black
        elif sl.material and sl.material.name in ('infotainmentScreen', 'Speedometer'): sl.material = screen

# 2c) faróis e lanternas. O site não renderiza transmissão: os vidros das luzes viravam uma capa
#     branca genérica e o miolo cinza se confundia com a lataria. Aqui eles viram lentes transparentes
#     (nomes sem "glass", para o simulador não tratá-las como vidro de janela), refletores metálicos
#     e luzes acesas: rodagem em "T" branca na frente, lanternas vermelhas atrás.
lens_clear = principled('Lens Clear', base=(1, 1, 1, 1), rough=0.0, alpha=0.12, blend='BLEND')
lens_red = principled('Lens Red', base=(0.55, 0.0, 0.02, 1), rough=0.02, alpha=0.82, blend='BLEND',
                      emission=(1.0, 0.02, 0.02, 1), strength=0.6)
lens_amber = principled('Lens Amber', base=(0.9, 0.45, 0.1, 1), rough=0.02, alpha=0.55, blend='BLEND')
trim_black = principled('Light Trim Black', base=(0.005, 0.005, 0.006, 1), rough=0.08)
drl = principled('Light DRL', base=(1, 1, 1, 1), rough=0.3, emission=(0.92, 0.96, 1.0, 1), strength=6.0)
led = principled('Light LED', base=(1, 1, 1, 1), rough=0.3, emission=(0.92, 0.96, 1.0, 1), strength=2.5)
tail_glow = principled('Light Tail Glow', base=(0.6, 0.0, 0.0, 1), rough=0.3, emission=(1.0, 0.03, 0.02, 1), strength=3.0)
LIGHT_MATS = {
    'Glass headlights': lens_clear, 'Glass_wavey': lens_clear, 'heaxagon glass': lens_clear,
    'Black Glass': trim_black, 'GlassRunninglight': drl,
    'Glass Taillight': lens_red, 'Translucent_Glass': tail_glow, 'Translucent_Glass.001': tail_glow, 'emission': tail_glow,
    'turnsignal': lens_amber,
}
LIGHT_OBJS = {'Emitters Headlight': led}  # projetores LED dentro do farol
swapped = 0
for o in bpy.context.scene.objects:
    for sl in o.material_slots:
        if not sl.material: continue
        new = LIGHT_OBJS.get(o.name.strip()) or LIGHT_MATS.get(sl.material.name)
        if new is not None and sl.material is not new: sl.material = new; swapped += 1
# miolo do farol: mantém a textura original, mas com brilho metálico de refletor
ins = bpy.data.materials.get('Headlight Insides')
if ins and ins.use_nodes:
    for bsdf in [n for n in ins.node_tree.nodes if n.type == 'BSDF_PRINCIPLED']:
        for k, v in (('Metallic', 0.9), ('Roughness', 0.15)):
            for l in list(bsdf.inputs[k].links): ins.node_tree.links.remove(l)
            bsdf.inputs[k].default_value = v
print('LUZES_TROCADAS', swapped)

# 3) interior bege (Tan) onde existir a variação
for mat in bpy.data.materials:
    if not mat.use_nodes or mat.users == 0: continue
    nodes = mat.node_tree.nodes
    tan = [n for n in nodes if n.type == 'TEX_IMAGE' and n.image and 'base_color tan' in n.image.name.lower()]
    if not tan: continue
    for b in [n for n in nodes if n.type == 'BSDF_PRINCIPLED']:
        mat.node_tree.links.new(tan[0].outputs['Color'], b.inputs['Base Color'])

# 4) exporta (modificadores aplicados; texturas em WebP; compressão fica para o gltf-transform)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', export_apply=True, export_image_format='WEBP',
    export_materials='EXPORT', export_yup=True, export_cameras=False, export_lights=False,
    export_animations=False, export_extras=False,
)
dg = bpy.context.evaluated_depsgraph_get()
t = 0
for o in bpy.context.scene.objects:
    if o.type == 'MESH':
        me = o.evaluated_get(dg).to_mesh(); t += sum(len(p.vertices) - 2 for p in me.polygons); o.evaluated_get(dg).to_mesh_clear()
ext = 0
for o in bpy.context.scene.objects:
    if o.type == 'MESH' and {sl.material.name for sl in o.material_slots if sl.material} & EXTERIOR:
        me = o.evaluated_get(dg).to_mesh(); ext += sum(len(p.vertices) - 2 for p in me.polygons); o.evaluated_get(dg).to_mesh_clear()
print(f"EXPORT_OK nivel={SUB_LEVEL} decimate={DECIMATE} triangulos={t} carroceria/vidros={ext}")
