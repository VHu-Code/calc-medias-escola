# Símbolos de matemática no estilo "ícone 3D": barrinhas finas de pontas redondas (cápsulas) e bolinhas.
# Rodar: blender --background --python simbolos.py -- saida.glb
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
SAIDA = sys.argv[sys.argv.index('--')+1]
R = 0.085          # raio da barrinha (fino)
bpy.ops.wm.read_factory_settings(use_empty=True)

def capsula(bm, a, b, r=R):
    a, b = Vector(a), Vector(b); d = b - a; L = d.length
    tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=24, v_segments=14, radius=r)
    for v in tmp.verts:            # estica o meio: vira cápsula ao longo de X
        v.co.x += (L/2 if v.co.x > 1e-6 else -L/2 if v.co.x < -1e-6 else 0)
    ang = math.atan2(d.y, d.x)
    m = Matrix.Translation((a+b)/2) @ Matrix.Rotation(ang, 4, 'Z')
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)

def bola(bm, c, r):
    tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=20, v_segments=12, radius=r)
    bmesh.ops.translate(tmp, vec=Vector(c), verts=tmp.verts)
    me = bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)

H = 0.5
FORMAS = {
  'mais':    lambda bm: (capsula(bm,(-H,0,0),(H,0,0)), capsula(bm,(0,-H,0),(0,H,0))),
  'menos':   lambda bm: capsula(bm,(-H,0,0),(H,0,0)),
  'vezes':   lambda bm: (capsula(bm,(-.36,-.36,0),(.36,.36,0)), capsula(bm,(-.36,.36,0),(.36,-.36,0))),
  'dividir': lambda bm: (capsula(bm,(-H,0,0),(H,0,0)), bola(bm,(0,.3,0),R*1.35), bola(bm,(0,-.3,0),R*1.35)),
  'igual':   lambda bm: (capsula(bm,(-H,.16,0),(H,.16,0)), capsula(bm,(-H,-.16,0),(H,-.16,0))),
  'raiz':    lambda bm: (capsula(bm,(-.5,.02,0),(-.36,.08,0)), capsula(bm,(-.36,.08,0),(-.18,-.42,0)),
                         capsula(bm,(-.18,-.42,0),(.08,.46,0)), capsula(bm,(.08,.46,0),(.52,.46,0))),
  'porcento':lambda bm: (capsula(bm,(-.3,-.45,0),(.3,.45,0)), bola(bm,(-.3,.27,0),R*1.7), bola(bm,(.3,-.27,0),R*1.7)),
}
for i,(nome,fz) in enumerate(FORMAS.items()):
    bm = bmesh.new(); fz(bm)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob)
    ob.location = (i*1.4, 0, 0); print(nome, len(me.vertices))
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format='GLB', use_selection=True, export_apply=True,
    export_materials='NONE', export_yup=False, export_normals=True, export_texcoords=False)
print('OK', SAIDA)
