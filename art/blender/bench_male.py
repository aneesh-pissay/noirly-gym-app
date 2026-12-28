"""blender -b male-rigged.blend -P bench_male.py -- <work folder> [--final]
Puts the rigged male on the benches and animates the bench exercises.
Dev mode draws <work>/benchsheet.png; --final keys the loops and saves male-bench.blend (render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import bench,numpy as np
from mathutils.bvhtree import BVHTree
W=sys.argv[sys.argv.index('--')+1]; FINAL='--final' in sys.argv; ONLY=os.environ.get('ONLY'); N='mixamorig:'; SIDES=((1,'Left'),(-1,'Right'))
sc=bpy.context.scene; o=bpy.data.objects['Male']; A=bpy.data.objects['Male rig']; P=A.pose.bones; a=A.data; A.animation_data.action=None
upd=bpy.context.view_layer.update; V=np.array([v.co for v in o.data.vertices]); Z=Vector((0,0,1))
rad=math.radians
G={}
for s,L in SIDES:   # hand frame, read back from the rest bones
    b=lambda n:a.bones[N+L+n]; wr,mc=b('Hand').head_local,b('Hand').tail_local; f=(mc-wr).normalized(); k=(b('HandGrip').tail_local-b('HandGrip').head_local).normalized(); G[L]=dict(f=f,k=k,n=(b('HandGrip').head_local-mc).normalized())
# ---- posing helpers
def setrot(n,R): upd(); p=P[n]; M=R.to_4x4(); M.translation=p.matrix.translation; p.matrix=M; upd()
def point(n,d): upd(); c=P[n].matrix.to_3x3(); setrot(n,(c.col[1].rotation_difference(Vector(d).normalized())).to_matrix()@c)
def frame(f,n): f=Vector(f).normalized(); n=Vector(n); n=(n-f*n.dot(f)).normalized(); return Matrix((f.cross(n),f,n)).transposed()
def turn(n,R): setrot(n,R@P[n].matrix.to_3x3())
def hand(L,f,n): g=G[L]; setrot(N+L+'Hand',frame(f,n)@frame(g['f'],g['n']).transposed()@a.bones[N+L+'Hand'].matrix_local.to_3x3())
def grip(L):
    g=G[L]; upd(); H=P[N+L+'Hand'].matrix.to_3x3()@a.bones[N+L+'Hand'].matrix_local.to_3x3().inverted(); f,k,n=H@g['f'],H@g['k'],H@g['n']
    for fn in('Index','Middle','Ring'):
        for i,an in enumerate((45,123,186)): point(f'{N}{L}Hand{fn}{i+1}',f*math.cos(rad(an))+n*math.sin(rad(an)))
    c=P[N+L+'HandGrip'].matrix.translation.copy()
    for i,t in enumerate((c+k*.040+n*.010-f*.012,c+k*.030+n*.034+f*.002,c+k*.004+n*.046+f*.012)): upd(); q=P[f'{N}{L}HandThumb{i+1}']; point(q.name,t-q.matrix.translation)
def arms(up,fo,palm):
    for s,L in SIDES: m=lambda v:Vector((v[0]*s,v[1],v[2])); point(N+L+'Arm',m(up)); point(N+L+'ForeArm',m(fo)); hand(L,m(fo),m(palm)); grip(L)
def clear():
    for p in P: p.matrix_basis=Matrix()
    upd()
def place(n,pos,R): M=R.to_4x4(); M.translation=pos; P[n].matrix=M; upd()
# ---- benches: head end toward +Y, his feet toward -Y
KIND={'flat':(0,5),'incline':(35,3),'recline':(45,2),'seated':(90,5),'decline':(-15,None)}; BC={}
def bench_for(kind):
    if kind not in BC:
        c=bpy.data.collections.new('Bench '+kind); sc.collection.children.link(c); an,no=KIND[kind]; e=bench.build_decline(c) if kind=='decline' else bench.build(c,0 if kind=='seated' else an,no); e.rotation_euler.z=math.pi/2; BC[kind]=c; upd()
    for k,c in BC.items(): c.hide_render=c.hide_viewport=k!=kind
    return BC[kind]
def surfaces(kind):
    """(point, normal) of the back pad and the seat"""
    r=rad(KIND[kind][0]); n=Vector((0,-math.sin(r),math.cos(r)))
    if kind=='decline': q=Vector((0,0,.64)); return (q,n),(q,n)
    return (Vector((0,.372,.393))+n*.0815,n),(Vector((0,0,.4715)),Vector((0,-.017,1)).normalized())
def mesh():
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); c=np.empty(len(ev.data.vertices)*3); ev.data.vertices.foreach_get('co',c); return c.reshape(-1,3)
wt={g.index:g.name for g in o.vertex_groups}; main=np.array([wt[max(v.groups,key=lambda g:g.weight).group].replace(N,'') for v in o.data.vertices])
TORSO=np.isin(main,('Spine','Spine1','Spine2')); SEATV=(main=='Hips')|(np.isin(main,('LeftUpLeg','RightUpLeg'))&(V[:,2]>.78)); HEADV=main=='Head'
FEET={'flat':(.33,-.13,24),'incline':(.33,-.155,24),'recline':(.32,-.155,22),'seated':(.31,-.165,20)}
OFF={}   # where his hips end up on each bench
def lie(kind):
    an=KIND[kind][0]; clear(); (bp,bn),(sp,sn)=surfaces(kind); R=Matrix.Rotation(rad(an-90),3,'X'); H=P[N+'Hips']; rest=H.bone.matrix_local.to_3x3()
    start=OFF.get(kind) or {'flat':Vector((0,.13,.58)),'decline':Vector((0,.265,.66)),'seated':Vector((0,.165,.60))}.get(kind,Vector((0,.26,.60)))
    def body(pos):
        clear()
        place(N+'Hips',pos,R@rest)
        turn(N+'Neck',Matrix.Rotation(rad({'flat':-4,'decline':-4,'incline':2,'recline':12,'seated':0}[kind]),3,'X'))
        for s,L in SIDES:
            if kind=='decline': place('CTRL-Foot'+L,Vector((s*.125,-.125,.30)),Matrix.Rotation(rad(14),3,'X')@a.bones['CTRL-Foot'+L].matrix_local.to_3x3()); pole=Vector((s*.15,-.75,1.05))
            else: x,y,to=FEET[kind]; place('CTRL-Foot'+L,Vector((s*x,y,a.bones['CTRL-Foot'+L].head_local.z)),Matrix.Rotation(rad(s*to),3,'Z')@a.bones['CTRL-Foot'+L].matrix_local.to_3x3()); pole=Vector((s*.62,-.75,.95))
            place('CTRL-Knee'+L,pole,a.bones['CTRL-Knee'+L].matrix_local.to_3x3())
    body(start)
    if kind not in OFF:
        pos=start.copy()
        for _ in range(6):   # settle until the pads press in about a centimetre
            C=mesh(); d=lambda k,q,n:((C[k]-np.array(q))@np.array(n)).min()
            if kind=='seated': pos.z+=(-.016-d(SEATV,sp,sn))*.8
            elif kind in('flat','decline'): pos+=bn*(-.020-min(d(TORSO,bp,bn),d(SEATV,sp,sn)))
            else: pos+=bn*(-.012-d(TORSO|SEATV,bp,bn))*(1/max(.5,abs(bn.y)) if an>45 else 1); pos.z+=(-.016-d(SEATV&(V[:,1]>0),sp,sn))*.8
            body(pos)
        OFF[kind]=pos; C=mesh(); d=lambda k,q,n:((C[k]-np.array(q))@np.array(n)).min()*1000
        print('LIE',kind,'hips',tuple(round(v,3) for v in pos),'back mm %.0f seat mm %.0f head mm %.0f'%(d(TORSO,bp,bn),d(SEATV,sp,sn),d(HEADV,bp,bn)),'ankle miss mm',[round(1000*(P[N+L+'Foot'].matrix.translation-P['CTRL-Foot'+L].matrix.translation).length) for _,L in SIDES])
def down(kind): r=rad(KIND[kind][0]); return Vector((0,-math.cos(r),-math.sin(r)))   # along the torso toward his feet
def shrug(kind,t,k=.35):
    r=rad(KIND[kind][0]); ch=Vector((0,-math.sin(r),math.cos(r)))   # chest direction
    for s,L in SIDES: point(N+L+'Shoulder',Vector((s,0,0))-down(kind)*.10+ch*(k*t-.02))
def press(kind,t):
    shrug(kind,t); f=rad(-14+t*92); o_=Vector((math.cos(rad(45)),0,0))+down(kind)*math.sin(rad(45)); u=o_*math.cos(f)+Z*math.sin(f); arms(u,(.05-.13*t,0,1),(0,-1,0))
def fly(kind,t):
    shrug(kind,t); f=rad(-4+t*99); b=f+rad(30-21*t); d=down(kind); ch=Vector((1,0,0)).cross(d); ch=ch if ch.z>0 else -ch
    up=(ch*.45+Z*.55).normalized(); u=Vector((math.cos(f),0,0))+up*math.sin(f)+d*.16*(1-t); fo=Vector((math.cos(b),0,0))+up*math.sin(b); arms(u,fo,Vector((-math.sin(b),0,0))+up*math.cos(b))
def shoulder(kind,t):
    for s,L in SIDES: point(N+L+'Shoulder',Vector((s,.05,.05+.40*t)))
    r=rad(-12+t*86); arms((math.cos(r),-.18,math.sin(r)),(.02-.12*t,-.02,1),(0,-1,0))
def curl(kind,t):
    r=rad(6+t*(124 if kind=='seated' else 118)); w=.15*(1-t)**2 if kind=='seated' else 0; arms((.36-.16*t+w,-.02-.10*t,-1),(.20-.12*t+1.9*t*(1-t)**2+1.5*w,-math.sin(r),-math.cos(r)),(0,-math.cos(r),math.sin(r)))
MOVES={'Bench Press':(press,'flat'),'Dumbbell Fly':(fly,'flat'),'Incline Press':(press,'incline'),'Incline Fly':(fly,'incline'),'Decline Press':(press,'decline'),'Decline Fly':(fly,'decline'),'Seated Shoulder Press':(shoulder,'seated'),'Seated Curl':(curl,'seated'),'Incline Curl':(curl,'recline')}
def pose(nm,t): fn,k=MOVES[nm]; lie(k); fn(k,t)
names=[n for n in MOVES if not ONLY or n in ONLY.split(',')]
if not FINAL:
    cam=sc.camera; cam.data.type='ORTHO'; sc.render.resolution_x=sc.render.resolution_y=360; sc.render.resolution_percentage=100; sc.cycles.samples=10; bpy.data.objects['Shadow catcher'].hide_render=True
    def shot(frm,tgt,scale):
        cam.location=Vector(tgt)+Vector(frm).normalized()*8; aim(cam,tgt); cam.data.ortho_scale=scale; p=f'{W}/b{os.getpid()}.png'; render(p); i=bpy.data.images.load(p,check_existing=False); x=np.array(i.pixels[:],dtype='f4').reshape(360,360,4); return x*x[...,3:]+(1-x[...,3:])*.75 if False else x
    rows=[]
    for nm in names:
        bench_for(MOVES[nm][1]); r=[]; c=(0,.42,.62 if MOVES[nm][1]!='seated' else .85); z=1.9 if MOVES[nm][1]!='seated' else 2.1
        for t in(0,1): pose(nm,t); r+=[shot((-1,-.75,.45),c,z),shot((-1,0,.02),c,z),shot((0,-1,.25),c,z)]
        rows.append(r)
    x=np.concatenate([np.concatenate(r,1) for r in rows[::-1]],0); q=bpy.data.images.new('o',x.shape[1],x.shape[0]); q.pixels[:]=x.ravel(); q.filepath_raw=f'{W}/{os.environ.get("OUT","benchsheet")}.png'; q.file_format='PNG'; q.save()

def inside(bv,p):
    for d in(Vector((.31,.87,.38)),Vector((-.71,.2,.67)),Vector((.1,-.6,.79))):
        d=d.normalized(); q=p.copy(); n=0
        while n<60:
            h=bv.ray_cast(q,d)
            if h[0] is None: break
            n+=1; q=h[0]+d*1e-5
        if n%2==0: return False
    return True
if FINAL:
    if not A.animation_data: A.animation_data_create()
    names=list(MOVES); dg=bpy.context.evaluated_depsgraph_get
    plates=[x for x in bpy.data.objects if x.type=='MESH' and x.name.startswith('Plate') and x.parent and 'Dumbbell' in x.parent.name] or [x for x in bpy.data.objects if x.type=='MESH' and x.name.startswith('Plate')]
    print('PLATES',len(plates))
    for nm in names:
        k=MOVES[nm][1]; act=bpy.data.actions.new(nm); act.use_fake_user=True; coll=bench_for(k); worst={}
        A.animation_data.action=None; keys=[]
        for f in range(1,62,3): keys.append((f,None))
        A.animation_data.action=act
        for f,_ in keys:
            pose(nm,(1-math.cos(2*math.pi*(f-1)/60))/2)
            for q in P: q.rotation_mode='QUATERNION'; q.keyframe_insert('rotation_quaternion',frame=f); q.keyframe_insert('location',frame=f)
        slot=A.animation_data.action_slot; parts=[]
        for x in coll.objects:
            if x.type=='MESH':
                bv=BVHTree.FromObject(x,dg()); C=np.array([x.matrix_world@Vector(c) for c in x.bound_box]); parts.append((x,bv,x.matrix_world.inverted(),C.min(0),C.max(0)))
        def bump(key,mm,f):
            if mm>worst.get(key,(0,0))[0]: worst[key]=(round(mm,1),f)
        A.animation_data.action=act; A.animation_data.action_slot=slot; feet=[]
        for f in range(1,32,3):
            sc.frame_set(f); C=mesh(); body=BVHTree.FromObject(o,dg()); feet.append([P[N+L+'Foot'].matrix.translation.copy() for _,L in SIDES]); bump('below floor',-1000*C[:,2].min(),f)
            pv=[pl.matrix_world@v.co for pl in plates for v in list(pl.data.vertices)[::9]]
            for q in pv:
                h=body.find_nearest(q)
                if h[3]<.12 and inside(body,q): bump('plate in body',h[3]*1000,f)
            half=len(pv)//2; bump('hands apart (mm)',0,f)
            for x,bv,inv,lo,hi in parts:
                for q in pv:
                    if (np.array(q)>lo).all() and (np.array(q)<hi).all():
                        l=inv@q
                        if inside(bv,l): bump('plate in '+x.name,bv.find_nearest(l)[3]*1000,f)
                for i in np.flatnonzero(((C>lo)&(C<hi)).all(1))[::3]:
                    l=inv@Vector(C[i])
                    if inside(bv,l): bump(main[i]+' in '+x.name.split('.')[0],bv.find_nearest(l)[3]*1000,f)
        print('CHECK',nm,'| foot slip mm %.2f |'%(1000*max((a_-b_).length for r in feet for a_,b_ in zip(r,feet[0]))),{k_:v for k_,v in sorted(worst.items(),key=lambda z:-z[1][0]) if v[0]>3})
    sc.frame_start,sc.frame_end=1,60; bench_for('flat'); act=bpy.data.actions['Bench Press']; A.animation_data.action=act; A.animation_data.action_slot=act.slots[0]; sc.frame_set(1); save('male-bench.blend')
