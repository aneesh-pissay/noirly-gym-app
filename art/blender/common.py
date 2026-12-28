import bpy, bmesh, math, os
from mathutils import Vector, Matrix
HERE=os.path.dirname(os.path.abspath(__file__))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(name,hexc,rough=.5,metal=0,bump=0,scale=400):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=srgb(hexc); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=4
        t=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(t.outputs['Object'],n.inputs['Vector'])
        u=nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.001
        nt.links.new(n.outputs[0],u.inputs['Height']); nt.links.new(u.outputs[0],b.inputs['Normal'])
    return m
def obj(name,bm,m,coll=None,smooth=True):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); (coll or bpy.context.scene.collection).objects.link(o)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def bevel(o,w,seg=3,angle=35):
    b=o.modifiers.new('Bevel','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(angle); b.harden_normals=True
    return o
def lathe(name,prof,m,coll=None,axis='X',seg=96):
    """prof: (along axis, radius) points; radius 0 closes the end"""
    bm=bmesh.new(); rings=[]
    for a,r in prof:
        if r<1e-6: rings.append([bm.verts.new((a,0,0))]); continue
        rings.append([bm.verts.new((a,r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg))) for i in range(seg)])
    for A,B in zip(rings,rings[1:]):
        for i in range(seg):
            j=(i+1)%seg
            f=[A[i%len(A)]]+([A[j]] if len(A)>1 else [])+([B[j]] if len(B)>1 else [])+[B[i%len(B)]]
            bm.faces.new(f)
    if axis=='Y': bm.transform(Matrix.Rotation(math.pi/2,4,'Z'))
    return obj(name,bm,m,coll)
def fillet(pts,seg=6):
    """round (a,r,rad) corners of a lathe profile"""
    out=[]
    for i,p in enumerate(pts):
        rad=p[2] if len(p)>2 else 0
        if not rad or i in(0,len(pts)-1): out.append((p[0],p[1])); continue
        P=Vector(p[:2]);A=(Vector(pts[i-1][:2])-P).normalized();B=(Vector(pts[i+1][:2])-P).normalized()
        for k in range(seg+1):
            t=k/seg; q=(P+A*rad)*(1-t)**2+P*2*t*(1-t)+(P+B*rad)*t*t; out.append((q.x,q.y))
    return out
def prism(name,poly,y0,y1,m,coll=None,bw=.003,seg=3):
    """extrude an XZ polygon along Y"""
    bm=bmesh.new(); a=[bm.verts.new((x,y0,z)) for x,z in poly]; b=[bm.verts.new((x,y1,z)) for x,z in poly]
    bm.faces.new(a); bm.faces.new(b[::-1]); n=len(a)
    for i in range(n): bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
    o=obj(name,bm,m,coll); 
    if bw: bevel(o,bw,seg)
    return o
SAMPLES=int(os.environ.get('SAMPLES',96)); SCALE=int(os.environ.get('SCALE',100))
def stage(res,cam_from,target,lens=60,samples=64,ortho=None):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=SAMPLES; s.render.resolution_percentage=SCALE; s.cycles.use_denoising=True
    try:
        p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
        for d in p.devices: d.use=True
        s.cycles.device='GPU'
    except Exception as e: print('CPU',e)
    s.view_settings.view_transform='Standard'; s.render.resolution_x,s.render.resolution_y=res
    w=bpy.data.worlds.new('World'); s.world=w; w.use_nodes=True
    bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=.42
    s.render.film_transparent=True
    c=bpy.data.cameras.new('Camera'); co=bpy.data.objects.new('Camera',c); s.collection.objects.link(co); s.camera=co
    c.lens=lens; co.location=cam_from; aim(co,target)
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=20); f=obj('Shadow catcher',bm,None); f.is_shadow_catcher=True
    return co
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,target,size,power):
    l=bpy.data.lights.new(name,'AREA'); l.size=size; l.energy=power; o=bpy.data.objects.new(name,l); bpy.context.scene.collection.objects.link(o); o.location=loc; aim(o,target); return o
def render(path):
    s=bpy.context.scene; s.use_nodes=False if hasattr(s,'use_nodes') else None
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=path; bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(path); import numpy as np
    a=np.array(im.pixels[:]).reshape(-1,4); al=a[:,3:4].copy(); sh=(a[:,:3].max(1)<.004)&(al[:,0]<.985); al[sh]=.75*al[sh]**1.9; a[:,:3]=a[:,:3]*al+.99*(1-al); a[:,3]=1; im.pixels[:]=a.ravel(); im.save()
def matched(az,el,d,f,sx,sy,target):
    """camera solved from landmarks in the reference picture"""
    t=Vector(target); co=bpy.context.scene.camera
    co.location=t+d*Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el))); aim(co,t)
    co.data.lens=f*36; co.data.shift_x=-sx; co.data.shift_y=sy
def save(name): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,name),compress=True)

def export(root,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in [root]+list(root.children_recursive): o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(HERE,name),export_format='GLB',use_selection=True,export_apply=True)
