"""blender -b -P rig_male.py -- <work folder> [--final]
Skeleton (Mixamo names), skin weights, IK controls, dumbbell grip and test poses for the light male model."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import json,numpy as np
W=sys.argv[sys.argv.index('--')+1]; FINAL='--final' in sys.argv; N='mixamorig:'
bpy.ops.wm.open_mainfile(filepath=os.path.join(W,'light.blend')); sc=bpy.context.scene; o=bpy.data.objects['Male']; J=json.load(open(os.path.join(W,'fingers.json')))
V=np.array([v.co for v in o.data.vertices]); SIDES=((1,'Left'),(-1,'Right'))
def mid(x,z,r=.03):
    k=(abs(V[:,0]-x)<r)&(abs(V[:,2]-z)<r); return Vector((x,(V[k,1].min()+V[k,1].max())/2,z))
# ---- skeleton
a=bpy.data.armatures.new('Male rig'); A=bpy.data.objects.new('Male rig',a); sc.collection.objects.link(A); bpy.context.view_layer.objects.active=A; bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,p=None,deform=True):
    b=a.edit_bones.new(n); b.head=h; b.tail=t; b.use_deform=deform
    if p: b.parent=a.edit_bones[p]; b.use_connect=(b.parent.tail-b.head).length<1e-5
    return b
sp=[mid(0,z) for z in(.905,1.02,1.14,1.27,1.545,1.65,1.88)]
for i,(n,p) in enumerate((('Hips',None),('Spine','Hips'),('Spine1','Spine'),('Spine2','Spine1'),('Neck','Spine2'),('Head','Neck'))): bone(N+n,sp[i],sp[i+1],p and N+p).align_roll((0,-1,0))
G={}
for s,L in SIDES:
    sh,el,wr=mid(s*.215,1.44),mid(s*.325,1.19),mid(s*.44,.99,.02); hp,kn,an=mid(s*.105,.87),mid(s*.185,.55),mid(s*.238,.125,.02); el.y+=.006; td=Vector((s*.20,-1,0)).normalized(); kn=hp.lerp(an,(hp.z-.55)/(hp.z-an.z))+td*.022+Vector((s*.006,0,0))
    dig=sorted(J[L],key=lambda f:f['tip'][0]*s); th,rest=dig[0],sorted(dig[1:],key=lambda f:f['tip'][1]); fin=dict(zip(('Thumb','Index','Middle','Ring'),[th]+rest)); jt={}
    for f,d in fin.items():   # knuckle sits inside the palm, above the web
        L_=[Vector(p) for p in d['line']]; root=L_[-2]; into=(wr-root).normalized()*(.030 if f=='Thumb' else .024)+(root-L_[len(L_)//2]).normalized()*.004
        path=[root+into]+L_[::-1][1:]; ln=[0]
        for p,q in zip(path,path[1:]): ln.append(ln[-1]+(q-p).length)
        def at(t):
            t*=ln[-1]; i=max(0,min(np.searchsorted(ln,t)-1,len(path)-2)); return path[i].lerp(path[i+1],(t-ln[i])/(ln[i+1]-ln[i]))
        jt[f]=[at(t) for t in(0,.43,.74,1)]
    mc=(jt['Index'][0]+jt['Middle'][0]+jt['Ring'][0])/3; f=(mc-wr).normalized(); k=jt['Index'][0]-jt['Ring'][0]; k=(k-f*k.dot(f)).normalized(); n=f.cross(k); tips=(jt['Index'][3]+jt['Middle'][3]+jt['Ring'][3])/3
    if (tips-mc).dot(n)<0: n=-n
    G[L]=dict(wr=wr,mc=mc,f=f,k=k,n=n,s=s)
    def add(nm,h,t,p,roll=None,deform=True):
        b=bone(N+L+nm,h,t,N+(p if p in('Hips','Spine2') else L+p),deform)
        if roll: b.align_roll(roll)
    add('Shoulder',Vector((s*.035,sh.y-.01,1.475)),sh,'Spine2',(0,-1,0)); add('Arm',sh,el,'Shoulder',(0,-1,0)); add('ForeArm',el,wr,'Arm',(0,-1,0)); add('ForeArmTwist',el.lerp(wr,.5),wr,'ForeArm',(0,-1,0)); add('Hand',wr,mc,'ForeArm',n)
    for fn,j in jt.items():
        for i in range(3): add(f'Hand{fn}{i+1}',j[i],j[i+1],'Hand' if i==0 else f'Hand{fn}{i}',n)
    grip=mc+n*.031; G[L]['grip']=grip; add('HandGrip',grip,grip+k*.05,'Hand',n,False)
    ball=Vector((s*.262,an.y-.115,.028)); toe=Vector((s*.274,an.y-.185,.018)); add('UpLeg',hp,kn,'Hips',(0,-1,0)); add('Leg',kn,an,'UpLeg',(0,-1,0)); add('Foot',an,ball,'Leg',(0,0,1)); add('ToeBase',ball,toe,'Foot',(0,0,1))
    c=bone('CTRL-Foot'+L,an,ball,None,False); c.roll=a.edit_bones[N+L+'Foot'].roll; bone('CTRL-Knee'+L,kn+td*.45,kn+td*.45+Vector((0,0,.08)),'CTRL-Foot'+L,False)
    c=bone('CTRL-Hand'+L,wr,mc,None,False); c.roll=a.edit_bones[N+L+'Hand'].roll; bone('CTRL-Elbow'+L,el+Vector((s*.05,.40,0)),el+Vector((s*.05,.40,.08)),None,False)
bpy.ops.object.mode_set(mode='OBJECT')
# ---- weights
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); A.select_set(True); bpy.context.view_layer.objects.active=A
for s,L in SIDES: a.bones[N+L+'ForeArmTwist'].use_deform=False
print('BIND',bpy.ops.object.parent_set(type='ARMATURE_AUTO'))
for s,L in SIDES: a.bones[N+L+'ForeArmTwist'].use_deform=True; o.vertex_groups.new(name=N+L+'ForeArmTwist')
gi={g.index:g.name for g in o.vertex_groups}; names=[gi[i] for i in range(len(gi))]; col={n:i for i,n in enumerate(names)}; WT=np.zeros((len(V),len(names)))
for v in o.data.vertices:
    for g in v.groups: WT[v.index,g.group]=g.weight
im=next(i for i in bpy.data.images if i.name.startswith('Image_0')); w,h=im.size; px=np.array(im.pixels[:],dtype='f4').reshape(h,w,4); vc=np.zeros((len(V),3)); uv=o.data.uv_layers[0].data
for l in o.data.loops: u=uv[l.index].uv; vc[l.vertex_index]=px[int(u.y*h)%h,int(u.x*w)%w,:3]
ss=lambda a_,b_,x:(lambda t:t*t*(3-2*t))(np.clip((x-a_)/(b_-a_),0,1))
short=(vc[:,2]>vc[:,0]*1.05)&(V[:,2]>.68)&(V[:,2]<1.10)&(abs(V[:,0])<.26)
E_=np.array([e.vertices[:] for e in o.data.edges]); 
for _ in range(3): c=np.zeros(len(V)); d=np.zeros(len(V)); np.add.at(c,E_[:,0],short[E_[:,1]]); np.add.at(c,E_[:,1],short[E_[:,0]]); np.add.at(d,E_[:,0],1); np.add.at(d,E_[:,1],1); short=(c/d>.5)&(V[:,2]>.68)&(V[:,2]<1.10)
print('SHORTS VERTS',short.sum(),V[short].min(0).round(2),V[short].max(0).round(2))
# shorts: hips at the waistband, handing over to the thigh by the hem, the seat a little later than the front
z=V[:,2]; back=ss(-.05,.09,V[:,1]); leg=1-ss(.80-.02*back,.985-.045*back,z); lr=ss(-.035,.035,V[:,0]); low=ss(.80,.84,z); lr=lr*low+(V[:,0]>0)*(1-low)
band=ss(.98,1.05,z); T=np.zeros_like(WT); T[:,col[N+'LeftUpLeg']]=leg*lr; T[:,col[N+'RightUpLeg']]=leg*(1-lr); T[:,col[N+'Hips']]=(1-leg)*(1-.35*band); T[:,col[N+'Spine']]=(1-leg)*.35*band
WT[short]=T[short]
rim=(~short)&(z>.97)&(z<1.17)&(abs(V[:,0])<.25); q=ss(1.06,1.16,z)[rim][:,None]; WT[rim]=T[rim]*(1-q)+WT[rim]*q   # skin at the waistband follows it
skinleg=(z<.80)&(z>.60)&~short   # skin just under the hem moves with the hem
for s,L in SIDES:
    q=skinleg&(V[:,0]*s>0); b=ss(.62,.70,z)[q][:,None]; t=np.zeros((q.sum(),WT.shape[1])); t[:,col[N+L+'UpLeg']]=1; WT[q]=WT[q]*(1-b)+t*b
nb=lambda X:(lambda S:(np.add.at(S,E_[:,0],X[E_[:,1]]),np.add.at(S,E_[:,1],X[E_[:,0]]),S)[2])(np.zeros_like(X)); deg=np.bincount(E_.ravel(),minlength=len(V))[:,None]
zone=((z<1.12)&(z>.60)&(abs(V[:,0])<.28))|((abs(V[:,0])<.36)&(z>1.30)&(z<1.56))   # relax hips and shoulders
for _ in range(5): WT[zone]=(.5*WT+.5*nb(WT)/deg)[zone]
for s,L in SIDES:   # share the lower forearm with the twist bone
    b=a.bones[N+L+'ForeArm']; h_=np.array(b.head_local); d_=np.array(b.tail_local)-h_; t=((V-h_)@d_)/(d_@d_); f=ss(.25,.85,t); i,j=col[N+L+'ForeArm'],col[N+L+'ForeArmTwist']; WT[:,j]=WT[:,i]*f; WT[:,i]*=1-f
top=np.argsort(-WT,1)[:,4:]; np.put_along_axis(WT,top,0,1); WT/=WT.sum(1,keepdims=True)   # four bones a vertex, for phones and game engines
for g in o.vertex_groups: g.remove(range(len(V)))
for j,nm in enumerate(names):
    g=o.vertex_groups[nm]
    for i in np.flatnonzero(WT[:,j]>1e-4): g.add([int(i)],float(WT[i,j]),'REPLACE')
# ---- controls
P=A.pose.bones
def pole_angle(b,ik,pole):
    ax=(ik.bone.tail_local-b.bone.head_local); pn=ax.cross(pole-b.bone.head_local); px_=pn.cross(b.bone.tail_local-b.bone.head_local); x=b.bone.x_axis if False else b.bone.matrix_local.col[0].xyz
    an=x.angle(px_); return -an if x.cross(px_).angle(b.bone.tail_local-b.bone.head_local)<1 else an
for s,L in SIDES:
    for up,lo,ct,po,inf in(('UpLeg','Leg','Foot','Knee',1),('Arm','ForeArm','Hand','Elbow',0)):
        c=P[N+L+lo].constraints.new('IK'); c.target=A; c.subtarget=f'CTRL-{ct}{L}'; c.pole_target=A; c.pole_subtarget=f'CTRL-{po}{L}'; c.chain_count=2; c.pole_angle=pole_angle(P[N+L+up],P[N+L+lo],a.bones[f'CTRL-{po}{L}'].head_local); c.influence=inf
        c=P[N+L+ct].constraints.new('COPY_ROTATION'); c.target=A; c.subtarget=f'CTRL-{ct}{L}'; c.influence=inf
    c=P[N+L+'ForeArmTwist'].constraints.new('COPY_ROTATION'); c.target=A; c.subtarget=N+L+'Hand'; c.use_x=c.use_z=False; c.target_space=c.owner_space='LOCAL'; c.influence=.5
for n in('Control','Deform'): a.collections.new(n)
for b in a.bones: a.collections['Control' if b.name.startswith('CTRL') else 'Deform'].assign(b)
for s,L in SIDES: a.bones[N+L+'HandGrip'].use_deform=True   # carries no skin; kept in exports as the prop socket
upd=bpy.context.view_layer.update; upd()
print('REST DRIFT mm',max(1000*(p.matrix.translation-p.bone.head_local).length for p in P))
# ---- posing helpers
def setrot(n,R): upd(); p=P[n]; M=R.to_4x4(); M.translation=p.matrix.translation; p.matrix=M; upd()
def point(n,d):
    upd(); p=P[n]; c=p.matrix.to_3x3(); setrot(n,(c.col[1].rotation_difference(Vector(d).normalized())).to_matrix()@c)
def frame(f,n): f=Vector(f).normalized(); n=Vector(n); n=(n-f*n.dot(f)).normalized(); return Matrix((f.cross(n),f,n)).transposed()
def hand(L,f,n):   # fingers along f, palm facing n
    g=G[L]; R=frame(f,n)@frame(g['f'],g['n']).transposed(); setrot(N+L+'Hand',R@a.bones[N+L+'Hand'].matrix_local.to_3x3())
def grip(L):
    g=G[L]; upd(); H=P[N+L+'Hand'].matrix.to_3x3()@a.bones[N+L+'Hand'].matrix_local.to_3x3().inverted(); f,k,n=H@g['f'],H@g['k'],H@g['n']
    for fn in('Index','Middle','Ring'):
        for i,an in enumerate((45,123,186)): r=math.radians(an); point(f'{N}{L}Hand{fn}{i+1}',f*math.cos(r)+n*math.sin(r))
    c=P[N+L+'HandGrip'].matrix.translation
    for i,t in enumerate((c+k*.040+n*.010-f*.012,c+k*.030+n*.034+f*.002,c+k*.004+n*.046+f*.012)): upd(); q=P[f'{N}{L}HandThumb{i+1}']; point(q.name,t-q.matrix.translation)
def clear():
    for p in P: p.matrix_basis=Matrix()
    upd()
def arms(up,fo,palm):
    for s,L in SIDES: m=lambda v:Vector((v[0]*s,v[1],v[2])); point(N+L+'Arm',m(up)); point(N+L+'ForeArm',m(fo)); hand(L,m(fo),m(palm)); grip(L)
def curl(t):
    r=math.radians(14+t*116); arms((.29-.17*t,-.05-.14*t,-1),(.24-.18*t,-math.sin(r),-math.cos(r)),(.0,-math.cos(r),math.sin(r)))
def press(t):
    for s,L in SIDES: point(N+L+'Shoulder',Vector((s,.05,.05+.40*t)))
    r=math.radians(-12+t*86); arms((math.cos(r),-.18,math.sin(r)),(.02-.12*t,-.02,1),(0,-1,0))
def squat(t):
    P[N+'Hips'].location=P[N+'Hips'].bone.matrix_local.to_3x3().inverted()@Vector((0,.19*t,-.335*t)); upd()
    M=P[N+'Hips'].matrix.copy(); setrot(N+'Hips',Matrix.Rotation(math.radians(27*t),3,'X')@M.to_3x3())
    for n in('Spine2','Neck'): setrot(N+n,Matrix.Rotation(math.radians(-9*t),3,'X')@P[N+n].matrix.to_3x3())
    arms((.24+.30*t,-.10-.12*t,-1),(.14+.10*t,-.12,-1),(-1,0,0))
# ---- dumbbells in the grip sockets
DB=[]
for s,L in SIDES:
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,'dumbbell.glb')); new=[x for x in bpy.data.objects if x not in before]; r=next(x for x in new if not x.parent); r.name=f'Dumbbell {L}'; DB+=new
    clear(); g=G[L]; r.parent=A; r.parent_type='BONE'; r.parent_bone=N+L+'HandGrip'; upd(); R=Matrix((g['k'],g['n'].cross(g['k']),g['n'])).transposed().to_4x4(); r.matrix_world=Matrix.Translation(g['grip'])@R@Matrix.Scale(.80,4); upd()
def inside(bv,p):   # inside only if rays in three directions all cross the skin an odd number of times
    for d in(Vector((.31,.87,.38)),Vector((-.71,.2,.67)),Vector((.1,-.6,.79))):
        d=d.normalized(); q=p.copy(); n=0
        while n<60:
            h=bv.ray_cast(q,d)
            if h[0] is None: break
            n+=1; q=h[0]+d*1e-5
        if n%2==0: return False
    return True
# ---- pictures
cam=stage((640,640),(0,-8,0),(0,0,.95)); cam.data.type='ORTHO'; sc.cycles.samples=16; sc.render.resolution_percentage=100; bpy.data.objects['Shadow catcher'].hide_render=True
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.6; area('Key',(-2,-4,5),(0,0,1),3,170); area('Back',(2,4,4),(0,0,1),3,90)
def shot(frm,tgt,scale):
    cam.location=Vector(tgt)+Vector(frm).normalized()*8; aim(cam,tgt); cam.data.ortho_scale=scale; p=f'{W}/s.png'; render(p); i=bpy.data.images.load(p,check_existing=False); return np.array(i.pixels[:],dtype='f4').reshape(640,640,4)
def sheet(rows,path):
    x=np.concatenate([np.concatenate(r,1) for r in rows[::-1]],0); q=bpy.data.images.new('o',x.shape[1],x.shape[0]); q.pixels[:]=x.ravel(); q.filepath_raw=path; q.file_format='PNG'; q.save()
def key(fr):
    for p in P: p.rotation_mode='QUATERNION'; p.keyframe_insert('rotation_quaternion',frame=fr); p.keyframe_insert('location',frame=fr)
MOVES={'Biceps Curl':(curl,(-1,-1.2,.15),(0,0,.98),2.15),'Shoulder Press':(press,(-.5,-1,.08),(0,0,1.15),2.5),'Dumbbell Squat':(squat,(-1,-.8,.1),(0,0,.95),2.15)}
if not FINAL:
    f,q,b=(0,-1,.05),(-1,-1,.15),(0,1,.1); C=(0,0,1.0); R1=[];R2=[];R3=[]
    clear(); curl(0); R1+=[shot(q,C,2.2)]; clear(); curl(1); hd=P[N+'RightHandGrip'].matrix.translation.copy(); R1+=[shot(f,C,2.2),shot(q,C,2.2)]; R3+=[shot((-1,-1,.6),hd,.42),shot((0,-1,.0),hd,.42),shot((1,-.3,.6),hd,.42)]
    clear(); press(1); R1+=[shot(f,(0,0,1.15),2.5)]
    clear(); squat(1); R2+=[shot(f,(0,0,.8),1.9),shot(q,(0,0,.8),1.9),shot((-1,0,.03),(0,0,.8),1.9),shot(b,(0,0,.8),1.9)]
    clear(); press(0); R3+=[shot(q,(0,0,1.15),2.2)]
    sheet([R1,R2,R3],f'{W}/rigsheet.png'); bpy.ops.wm.save_as_mainfile(filepath=f'{W}/rig-dev.blend')

if FINAL:
    A.animation_data_create(); sc.render.fps=24; sc.frame_start,sc.frame_end=1,60; acts=[]
    for nm,(fn,*_) in MOVES.items():   # 2.5 second loops
        act=bpy.data.actions.new(nm); act.use_fake_user=True; A.animation_data.action=act; acts.append((nm,act,A.animation_data.action_slot))
        for f in range(1,62,3): clear(); fn((1-math.cos(2*math.pi*(f-1)/60))/2); key(f)
        acts[-1]=(nm,act,A.animation_data.action_slot)
    rest={L:a.bones[N+L+'ToeBase'].head_local.copy() for _,L in SIDES}; rows=[]; from mathutils.bvhtree import BVHTree; plates=[x for x in DB if x.type=='MESH' and x.name.startswith('Plate')]; print('PLATES',len(plates))
    sc.cycles.samples=12
    for nm,act,sl in acts:
        A.animation_data.action=act; A.animation_data.action_slot=sl; drift=0; low=9; clip=(0,0)
        for f in range(1,62,2):
            sc.frame_set(f); drift=max(drift,*[(P[N+L+'ToeBase'].matrix.translation-rest[L]).length*1000 for _,L in SIDES]); ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); c=np.empty(len(ev.data.vertices)*3); ev.data.vertices.foreach_get('co',c); low=min(low,c[2::3].min()*1000)
            if f%6==1:
                bv=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get())
                for pl in plates:
                    for v in list(pl.data.vertices)[::9]:
                        pt=pl.matrix_world@v.co; h=bv.find_nearest(pt)
                        if h[0] and inside(bv,pt): clip=max(clip,(h[3]*1000,f))
        print('CHECK',nm,'foot drift mm %.2f'%drift,'lowest point mm %.1f'%low,'deepest plate clip mm %.1f at frame %d'%clip); fr,tg,sc_=MOVES[nm][1:]; T=[]
        for i,f in enumerate((1,7,13,19,25,31)): sc.frame_set(f); T.append(shot(fr,tg,sc_)); 
        rows.append(T)
        for i,t in enumerate(T): np.save(f'{W}/{nm.split()[-1]}{i}.npy',t[::-1,:,:3].astype('f4'))
    sheet(rows,os.path.join(HERE,'preview-male-exercises.png'))
    A.animation_data.action=acts[0][1]; A.animation_data.action_slot=acts[0][2]; sc.frame_set(1); sc.render.engine='CYCLES'
    bpy.ops.object.select_all(action='DESELECT')
    for x in [o,A]+DB: x.select_set(True)
    bpy.context.view_layer.objects.active=A
    bpy.ops.export_scene.gltf(filepath=os.path.join(HERE,'male-rigged.glb'),export_format='GLB',use_selection=True,export_def_bones=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_image_format='JPEG',export_yup=True)
    bpy.ops.export_scene.fbx(filepath=os.path.join(HERE,'male-rigged.fbx'),use_selection=True,object_types={'ARMATURE','MESH','EMPTY'},use_armature_deform_only=True,add_leaf_bones=False,bake_anim=True,bake_anim_use_all_actions=True,bake_anim_use_nla_strips=False,path_mode='COPY',embed_textures=True)
    A.show_in_front=True; save('male-rigged.blend')
