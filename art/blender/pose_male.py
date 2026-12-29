"""Shared posing helpers for floor_male.py and mid_male.py: limbs, grips, benches, and the two ways to run a set of
movements. Opened on male-rigged.blend. A movement is (function, dumbbells shown, camera side[, bench[, middle, size]])."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import numpy as np,bench
from mathutils.bvhtree import BVHTree
W=sys.argv[sys.argv.index('--')+1]; FINAL='--final' in sys.argv; ONLY=os.environ.get('ONLY'); N='mixamorig:'; SIDES=((1,'Left'),(-1,'Right'))
sc=bpy.context.scene; o=bpy.data.objects['Male']; A=bpy.data.objects['Male rig']; P=A.pose.bones; a=A.data; A.animation_data.action=None
upd=bpy.context.view_layer.update; V=np.array([v.co for v in o.data.vertices]); rad=math.radians; X=lambda d:Matrix.Rotation(rad(d),3,'X'); Yr=lambda d:Matrix.Rotation(rad(d),3,'Y')
for p in P: p.matrix_basis=Matrix()
upd()
# ---- a third dumbbell on its own control, for the exercises that hold one with both hands
bpy.context.view_layer.objects.active=A; bpy.ops.object.mode_set(mode='EDIT'); b=a.edit_bones.new('CTRL-Prop'); b.head=(0,-.6,1.2); b.tail=(0,-.6,1.3); b.use_deform=False; bpy.ops.object.mode_set(mode='OBJECT'); upd()
src=bpy.data.objects['Dumbbell Right']; pr=bpy.data.objects.new('Dumbbell Prop',None); sc.collection.objects.link(pr)
for c in src.children:
    d=c.copy(); sc.collection.objects.link(d); d.parent=pr; d.matrix_parent_inverse=c.matrix_parent_inverse.copy(); d.matrix_basis=c.matrix_basis.copy()
pr.parent=A; pr.parent_type='BONE'; pr.parent_bone='CTRL-Prop'; upd(); pr.matrix_world=Matrix.Translation((0,-.6,1.2))@Matrix(((0,1,0),(0,0,1),(1,0,0))).to_4x4()@Matrix.Scale(.80,4); upd()
def show(which):
    for n in('Left','Right','Prop'):
        r=bpy.data.objects['Dumbbell '+n]
        for x in[r,*r.children_recursive]: x.hide_render=x.hide_viewport=n not in which
# ---- posing helpers (as in bench_male.py)
G={}
for s,L in SIDES:
    q=lambda n:a.bones[N+L+n]; wr,mc=q('Hand').head_local,q('Hand').tail_local; f=(mc-wr).normalized(); k=(q('HandGrip').tail_local-q('HandGrip').head_local).normalized(); G[L]=dict(f=f,k=k,n=(q('HandGrip').head_local-mc).normalized(),grip=q('HandGrip').head_local-wr,mc=mc-wr,up=(q('ForeArm').head_local-q('Arm').head_local).length,fo=(wr-q('ForeArm').head_local).length)
def setrot(n,R): upd(); p=P[n]; M=R.to_4x4(); M.translation=p.matrix.translation; p.matrix=M; upd()
def point(n,d): upd(); c=P[n].matrix.to_3x3(); setrot(n,(c.col[1].rotation_difference(Vector(d).normalized())).to_matrix()@c)
def frame(f,n): f=Vector(f).normalized(); n=Vector(n); n=(n-f*n.dot(f)).normalized(); return Matrix((f.cross(n),f,n)).transposed()
def turn(n,R): setrot(n,R@P[n].matrix.to_3x3())
def hrot(L,f,n): g=G[L]; return frame(f,n)@frame(g['f'],g['n']).transposed()
def hand(L,f,n): setrot(N+L+'Hand',hrot(L,f,n)@a.bones[N+L+'Hand'].matrix_local.to_3x3())
def fingers(L,angles,thumb=True):
    g=G[L]; upd(); H=P[N+L+'Hand'].matrix.to_3x3()@a.bones[N+L+'Hand'].matrix_local.to_3x3().inverted(); f,k,n=H@g['f'],H@g['k'],H@g['n']
    for fn in('Index','Middle','Ring'):
        for i,an in enumerate(angles): point(f'{N}{L}Hand{fn}{i+1}',f*math.cos(rad(an))+n*math.sin(rad(an)))
    if thumb:
        c=P[N+L+'HandGrip'].matrix.translation.copy()
        for i,t in enumerate((c+k*.040+n*.010-f*.012,c+k*.030+n*.034+f*.002,c+k*.004+n*.046+f*.012)): upd(); q=P[f'{N}{L}HandThumb{i+1}']; point(q.name,t-q.matrix.translation)
def grip(L): fingers(L,(45,123,186))
def reach(L,target,f,palm,pole,at='grip'):
    """bends the arm so the grip (or palm centre) lands on target, elbow toward pole, fingers along f, palm facing palm"""
    g=G[L]; w=Vector(target)-hrot(L,f,palm)@g[at]; upd(); S_=P[N+L+'Arm'].matrix.translation.copy(); d=w-S_; l=min(d.length,(g['up']+g['fo'])*.999); d.normalize(); ca=(g['up']**2+l*l-g['fo']**2)/(2*g['up']*l); pl=Vector(pole); pl=(pl-d*pl.dot(d)).normalized(); e=S_+d*g['up']*ca+pl*g['up']*math.sqrt(max(0,1-ca*ca)); w=S_+d*l
    point(N+L+'Arm',e-S_); point(N+L+'ForeArm',w-e); hand(L,f,palm); return (Vector(target)-hrot(L,f,palm)@g[at]-w).length*1000
def arm(L,up,fo,palm):
    s=1 if L=='Left' else -1; m=lambda v:Vector((v[0]*s,v[1],v[2])); point(N+L+'Arm',m(up)); point(N+L+'ForeArm',m(fo)); hand(L,m(fo),m(palm)); grip(L)
def arms(*k): [arm(L,*k) for _,L in SIDES]
def clear():
    for p in P: p.matrix_basis=Matrix()
    upd()
def place(n,pos,R): M=R.to_4x4(); M.translation=pos; P[n].matrix=M; upd()
def hips(dy,dz,pitch,dx=0): place(N+'Hips',P[N+'Hips'].bone.head_local+Vector((dx,dy,dz)),X(pitch)@P[N+'Hips'].bone.matrix_local.to_3x3())
def on(bone,p): return P[N+bone].matrix@P[N+bone].bone.matrix_local.inverted()@Vector(p)   # rest point carried by a bone
def shoulders(up): [point(N+L+'Shoulder',Vector((s,.05,.05+up))) for s,L in SIDES]
def both(c,u,back,side,pole,depth=0):
    """two hands under the top head of the upright dumbbell at c; u is its axis, back points at the wrists"""
    u=Vector(u).normalized(); back=Vector(back); back=(back-u*back.dot(u)).normalized(); x=u.cross(back); x=x if x.x>0 else -x; R=Matrix((x,u,x.cross(u))).transposed(); place('CTRL-Prop',c,R); miss=[]
    for s,L in SIDES:
        miss.append(reach(L,Vector(c)+u*(.0908-.024-depth)+x*s*side+back*.012,-back*.93-x*s*.30-u*.06,u-x*s*.10,(pole[0]*s,*pole[1:]),'mc')); fingers(L,(2,6,10),False)
        if back.y<0 or back.z>.5:   # hands behind the head: the thumbs lie under the head too
            for i in(1,2,3): point(f'{N}{L}HandThumb{i}',back*.4-x*s*.6-u*.7)
    return miss
FRONT=lambda x,z,r=.04:V[(abs(V[:,0]-x)<r)&(abs(V[:,2]-z)<r),1].min()
# ---- benches: 'flat' has its head end toward +Y; the others lie left to right with their middle at y=ACROSS
BC={}; PREACH=-.87; ACROSS={'across':-.02,'wrist':-.295,'behind':.90,'sit':.47,'thrust':.55,'dip':.35,'feet':.90}
def bench_for(kind):
    if kind and kind not in BC:
        c=bpy.data.collections.new('Bench '+kind); sc.collection.children.link(c); e=bench.build_decline(c) if kind=='decline' else bench.build(c,*{'prone':(35,3),'preacher':(55,3),'side':(45,4)}.get(kind,(0,5)))
        if kind in('flat','decline'): e.rotation_euler.z=math.pi/2
        elif kind=='preacher': e.rotation_euler.z=math.pi/2; e.location=(0,PREACH,0)   # he stands behind the raised pad
        elif kind in('prone','prone-flat','end'): e.rotation_euler.z=-math.pi/2; e.location.y=1.172*(kind=='end')   # head end toward -Y: he leans on it face down
        elif kind=='side': e.location=(-.45,0,0)   # raised end toward his left: he lies on that side
        else: e.location=(-.772,ACROSS[kind],0)
        BC[kind]=c; upd()
    for k,c in BC.items(): c.hide_render=c.hide_viewport=k!=kind
wt={g.index:g.name.replace(N,'') for g in o.vertex_groups}; main=np.array([wt[max(v.groups,key=lambda g:g.weight).group] for v in o.data.vertices])
def mesh(): ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); c=np.empty(len(ev.data.vertices)*3); ev.data.vertices.foreach_get('co',c); return c.reshape(-1,3)
FA={L:a.bones['CTRL-Foot'+L].head_local.copy() for _,L in SIDES}; BALL={L:a.bones['CTRL-Foot'+L].tail_local.copy() for _,L in SIDES}
def foot(L,ankle,R=Matrix.Identity(3)): place('CTRL-Foot'+L,Vector(ankle),R@a.bones['CTRL-Foot'+L].matrix_local.to_3x3())
def tiptoe(L,ball,th): R=X(th); foot(L,Vector(ball)+R@(FA[L]-BALL[L]),R)   # heel up by th degrees, ball of the foot on the spot
def knee(L,p): place('CTRL-Knee'+L,Vector(p),a.bones['CTRL-Knee'+L].matrix_local.to_3x3())
def bones(L,elbow,wrist=None):
    upd(); point(N+L+'Arm',Vector(elbow)-P[N+L+'Arm'].matrix.translation)
    if wrist: point(N+L+'ForeArm',Vector(wrist)-P[N+L+'ForeArm'].matrix.translation)
def ease(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def track(p,*keys):
    """eased value at p from (time, value) pairs; values may be numbers or vectors"""
    for (a_,x),(b_,y) in zip(keys,keys[1:]):
        if a_<=p<=b_: k=ease((p-a_)/(b_-a_)); return x+(y-x)*k
    return keys[-1][1]
# ---- lying and sitting. Angles are turns about X: 0 is how he stands, -90 is flat on his back with his head toward +Y, 90 is face down
HR=P[N+'Hips'].bone.matrix_local.to_3x3(); H0=P[N+'Hips'].bone.head_local.copy(); BACK=np.isin(main,('Hips','Spine','Spine1','Spine2','LeftShoulder','RightShoulder')); REST={}
SH=lambda L:P[N+L+'Arm'].matrix.translation.copy(); D=lambda th,x=0:Vector((x,math.sin(rad(th)),-math.cos(rad(th)))).normalized()
def curl(*k):   # rounds the back, from the waist up to the neck
    for n,d in zip(('Spine','Spine1','Spine2','Neck'),k): turn(N+n,X(d))
def settle(key,y,pitch,curls=(),z=.137,press=.006,n=Vector((0,0,1)),q=Vector()):
    """puts his back or seat on the floor (or on the pad through q with normal n)"""
    pos=REST.get(key)
    def body(p):
        for n_ in('Spine','Spine1','Spine2','Neck'): P[N+n_].matrix_basis=Matrix()
        place(N+'Hips',p,X(pitch)@HR); curl(*curls)
    if pos is None:
        pos=Vector((0,y,z)); body(pos)
        for _ in range(3): pos=pos+n*(-press-((mesh()[BACK]-np.array(q))@np.array(n)).min()); body(pos)
        REST[key]=pos
    else: body(pos)
def leg(L,th,sh,pt=12,x=.10):   # thigh and shin angles; pt points the toes
    s=1 if L=='Left' else -1; upd(); h=P[N+L+'UpLeg'].matrix.translation.copy(); k=h+D(th,s*x)*.327; foot(L,k+D(sh,s*x*.6)*.43,X(sh+pt)); knee(L,k+Vector((s*.05,-math.cos(rad(th)),-math.sin(rad(th))))*.5)
def floorarms():   # arms beside him, palms on the floor
    m=[]
    for s,L in SIDES: h=SH(L); m.append(reach(L,(s*.36,h.y-.51,.054),(s*.06,-1,0),(0,0,-1),(s,.1,.35),'mc')); flat(L,(s*.06,-1,0),(-s,0,0))
    return [round(v) for v in m]
def flat(L,f,inward):   # open hand on the floor, thumb beside the fingers
    fingers(L,(18,24,14),False); f=Vector(f).normalized()
    for i,k in enumerate((.9,.6,.4)): point(f'{N}{L}HandThumb{i+1}',f+Vector(inward)*k+Vector((0,0,(.75,.15,0)[i])))
TOP=.4745; toes=lambda L: setrot(N+L+'ToeBase',a.bones[N+L+'ToeBase'].matrix_local.to_3x3())   # height of the pads; toes flat
def lie():
    place(N+'Hips',Vector((0,.13,.612)),X(-90)@P[N+'Hips'].bone.matrix_local.to_3x3()); turn(N+'Neck',X(-4))
    for s,L in SIDES: foot(L,(s*.33,-.13,FA[L].z),Matrix.Rotation(rad(s*24),3,'Z')); knee(L,(s*.62,-.75,.95))
R_=rad(35); PD=Vector((0,-math.cos(R_),math.sin(R_))); PN=Vector((0,math.sin(R_),math.cos(R_))); PQ=Vector((0,-.372,.393))+PN*.0815; PRONE=[]
def prone():   # chest on the 35 degree pad, feet either side of the seat
    def body(pos):
        clear(); place(N+'Hips',pos,X(55)@P[N+'Hips'].bone.matrix_local.to_3x3()); turn(N+'Neck',X(-14))
        for s,L in SIDES: tiptoe(L,(s*.37,.10,BALL[L].z),38); toes(L); knee(L,(s*.75,-.75,.35))
    pos=PRONE[0] if PRONE else PQ+PN*.12+PD*.26; body(pos)
    if not PRONE:
        k=np.isin(main,('Spine','Spine1','Spine2'))
        for _ in range(4): C=mesh()[k]; pos=pos+PN*(-.014-((C-np.array(PQ))@np.array(PN)).min()); body(pos)
        PRONE.append(pos); print('PRONE hips',[round(v,3) for v in pos])
def onhip():   # left hand on his hip
    w=on('Hips',(.205,-.035,1.045)); m=reach('Left',w,(-.55,-.75,-.25),(-1,.35,-.1),(1,.75,.1),'mc'); fingers('Left',(10,30,45),False); return round(m)
def bent():
    for s,L in SIDES: foot(L,(s*.15,-.49,FA[L].z)); knee(L,(s*.17,-.5,1.2))
def line(sy,sz,al,sag=0):   # face down with his shoulders at (sy, sz)
    place(N+'Hips',Vector((0,sy,sz+sag))+X(al)@(H0-Vector((0,.05,1.44))),X(al)@HR); turn(N+'Neck',X(-14)); upd()
def toe(L,by,z=0,th=75,x=.11):
    s=1 if L=='Left' else -1; tiptoe(L,(s*x,by,BALL[L].z+z),th); setrot(N+L+'ToeBase',a.bones[N+L+'ToeBase'].matrix_local.to_3x3()); knee(L,(s*.13,P[N+'Hips'].matrix.translation.y-.35,-.7))
def clean(t):
    h=track(t,(0,0),(.16,0),(.42,1),(.50,1),(.63,0),(1,0)); k=track(t,(0,0),(.62,0),(.74,1),(.90,0),(1,0)); hips(.21*h+.05*k,-.085*h-.10*k,58*h+5*k); turn(N+'Neck',X(-22*h))
    q=rad(track(t,(0,160),(.10,160),(.28,24),(.42,0),(.58,0),(.67,34),(.77,160),(1,160)))
    for s,L in SIDES:
        rack,high,hang=Vector((s*.05,-.207,.052)),Vector((s*.095,-.21,-.30)),Vector((s*.10,-.055,-.545)); low=Vector((s*.075,-.02,-.555)); g=SH(L)+track(t,(0,rack),(.10,rack),(.20,high),(.29,hang),(.42,low),(.50,low),(.60,hang),(.68,high),(.77,rack),(1,rack))
        pole=track(t,(0,Vector((s*.35,-.25,-1))),(.10,Vector((s*.35,-.25,-1))),(.20,Vector((s,.35,.15))),(.68,Vector((s,.35,.15))),(.77,Vector((s*.35,-.25,-1))),(1,Vector((s*.35,-.25,-1)))); reach(L,g,(0,-math.sin(q),-math.cos(q)),(-s,0,0),pole); grip(L)
def run(MOVES,blend,first,full={}):
    """full: {name: frames} for loops whose way back differs; there t runs 0 to 1 once and t=0 is the still picture"""
    def pose(nm,t): clear(); return MOVES[nm][0](t)
    if not FINAL:
        cam=sc.camera; cam.data.type='ORTHO'; sc.render.resolution_x=sc.render.resolution_y=360; sc.render.resolution_percentage=100; sc.cycles.samples=5; bpy.data.objects['Shadow catcher'].hide_render=True
        def shot(frm,tgt,scale):
            cam.location=Vector(tgt)+Vector(frm).normalized()*8; aim(cam,tgt); cam.data.ortho_scale=scale; p=f'{W}/b{os.getpid()}.png'; render(p); i=bpy.data.images.load(p,check_existing=False); return np.array(i.pixels[:],dtype='f4').reshape(360,360,4)
        rows=[]
        for nm in [n for n in MOVES if not ONLY or n in ONLY.split(',')]:
            m=MOVES[nm]; show(m[1].split(',')); bench_for(m[3] if len(m)>3 else None); c,z=m[4:6] if len(m)>4 else ((0,0,.97),2.1); r=[]
            for t in([float(q) for q in os.environ.get('TIMES','0,.18,.36,.52,.68,.84').split(',')] if nm in full else (0,.5,1)): print('REACH MISS mm',nm,t,pose(nm,t)); r+=[shot(m[2],c,z)]+([] if nm in full else [shot((-1,0,.02),c,z)])
            rows.append(r)
        x=np.concatenate([np.concatenate(r,1) for r in rows[::-1]],0); q=bpy.data.images.new('o',x.shape[1],x.shape[0]); q.pixels[:]=x.ravel(); q.filepath_raw=f'{W}/{os.environ.get("OUT","sheet")}.png'; q.file_format='PNG'; q.save(); return
    if not A.animation_data: A.animation_data_create()
    for nm,m in MOVES.items():
        act=bpy.data.actions.new(nm); act.use_fake_user=True; act['dumbbells']=m[1]; act['bench']=(m[3] if len(m)>3 else None) or ''; bench_for(act['bench'] or None); A.animation_data.action=act
        n=full.get(nm,60); act['frames']=n if nm in full else 31
        for f in range(1,n+2,2 if nm in full else 3):
            pose(nm,(f-1)/n if nm in full else (1-math.cos(2*math.pi*(f-1)/60))/2)
            for q in P: q.rotation_mode='QUATERNION'; q.keyframe_insert('rotation_quaternion',frame=f); q.keyframe_insert('location',frame=f)
    sc.frame_start,sc.frame_end=1,60; act=bpy.data.actions[first]; A.animation_data.action=act; A.animation_data.action_slot=act.slots[0]; show(MOVES[first][1].split(',')); bench_for(act['bench'] or None); sc.frame_set(1); save(blend)
