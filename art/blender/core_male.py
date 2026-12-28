"""blender -b male-rigged.blend -P core_male.py -- <work folder> [--final]
The core exercises, most of them on the floor. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the
loops and saves male-core.blend (check with check_floor.py, render with render_exercise.py).
Angles are turns about X: 0 is how he stands, -90 is flat on his back with his head toward +Y, 90 is face down."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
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
def heads():   # fingertips behind the ears, elbows wide
    upd(); q=P[N+'Head'].matrix.to_3x3()@P[N+'Head'].bone.matrix_local.to_3x3().inverted(); c=P[N+'Spine2'].matrix.to_3x3()@P[N+'Spine2'].bone.matrix_local.to_3x3().inverted(); m=[]
    for s,L in SIDES: m.append(reach(L,on('Head',(s*.150,.055,1.69)),q@Vector((-s*.22,.72,.60)),q@Vector((-s,-.12,0)),c@Vector((s,-.10,.12)),'mc')); fingers(L,(6,16,24),False)
    return [round(v) for v in m]
def floorarms():   # arms beside him, palms on the floor
    m=[]
    for s,L in SIDES: h=SH(L); m.append(reach(L,(s*.36,h.y-.51,.054),(s*.06,-1,0),(0,0,-1),(s,.1,.35),'mc')); flat(L,(s*.06,-1,0),(-s,0,0))
    return [round(v) for v in m]
def flat(L,f,inward):   # open hand on the floor, thumb beside the fingers
    fingers(L,(18,24,14),False); f=Vector(f).normalized()
    for i,k in enumerate((.9,.6,.4)): point(f'{N}{L}HandThumb{i+1}',f+Vector(inward)*k+Vector((0,0,(.75,.15,0)[i])))
def bent():
    for s,L in SIDES: foot(L,(s*.15,-.49,FA[L].z)); knee(L,(s*.17,-.5,1.2))
def lifted(key,body):   # poses with body(lift) until nothing sinks into the floor
    if key not in REST:
        z=0
        for _ in range(3): body(z); z+=max(0,-.006-mesh()[np.isin(main,('Hips','Spine','Spine1','Spine2','LeftShoulder','RightShoulder','LeftUpLeg','RightUpLeg')),2].min())
        REST[key]=z
    body(REST[key])
def crunch(t): settle('floor',0,-90); curl(9*t,15*t,16*t,4*t); bent(); return heads()
def reverse(t):
    settle('floor',0,-90); r=ease((t-.35)/.65); p=REST['floor']
    def body(z):
        for n in('Spine','Spine1','Spine2','Neck'): P[N+n].matrix_basis=Matrix()
        place(N+'Hips',p+Vector((0,.075*r,.085*r+z)),X(-90-46*r)@HR); curl(24*r,22*r,0,0)
        for s,L in SIDES: leg(L,-140-46*t-22*r,-62-28*t-22*r)
    lifted(f'r{t:.4f}',body)
    return floorarms()
def deadbug(t):
    a_=track(t,(0,1),(.08,1),(.27,0),(.73,0),(.92,1),(1,1)); b_=track(t,(0,0),(.27,0),(.46,1),(.54,1),(.73,0),(1,0)); settle('floor',0,-90)
    for s,L in SIDES:
        k,g=(a_,b_) if L=='Left' else (b_,a_); leg(L,-180+82*k,-90-7*k,12+14*k); w=rad(4+76*g); d=Vector((s*.10,math.sin(w),math.cos(w))); point(N+L+'Arm',d); point(N+L+'ForeArm',d); hand(L,d,(-s,0,0)); fingers(L,(2,6,10),False)
def twist(t):   # holds the dumbbell upright in front of him and turns from side to side
    settle('sit',0,-34,(6,4,4,8)); p=REST['sit'].copy()
    def body(z):
        P[N+'Hips'].matrix=Matrix.Translation(p+Vector((0,0,z)))@(X(-34)@HR).to_4x4(); upd()
        for s,L in SIDES: leg(L,-128,-68,-2,.06)
    lifted('sitz',body); w=2*t-1; ax=X(-24)@Vector((0,0,1)); [turn(N+n,Matrix.Rotation(rad(d*w),3,ax)) for n,d in(('Spine',10),('Spine1',16),('Spine2',20))]; upd()
    q=P[N+'Spine2'].matrix.to_3x3()@P[N+'Spine2'].bone.matrix_local.to_3x3().inverted(); c=on('Spine2',(0,-.345,1.16)); return both(c,q@Vector((0,-.10,1)),q@Vector((0,1,0)),.060,(.6,-.05,-1))
def legraise(t): settle('floor',0,-90); [leg(L,-97-78*t,-97-78*t,24,.03) for _,L in SIDES]; return floorarms()
def bicycle(t):
    w=2*t-1; settle('floor',0,-90); curl(8,14,14,4); ax=X(-54)@Vector((0,0,1)); [turn(N+n,Matrix.Rotation(rad(d*w),3,ax)) for n,d in(('Spine',6),('Spine1',12),('Spine2',14))]
    for s,L in SIDES: k=ease((1-s*w)/2); leg(L,-112-88*k,-106+24*k,20,.05)   # turning left brings the left knee in
    return heads()
def dcrunch(t):
    n=Vector((0,math.sin(rad(15)),math.cos(rad(15)))); settle('decline',.265,-105,(),.66,.018,n,Vector((0,0,.64))); curl(1+11*t,3+14*t,5+12*t,4*t)
    for s,L in SIDES: foot(L,(s*.125,-.125,.30),X(14)); knee(L,(s*.15,-.75,1.05))
    return heads()
def pullin(t):   # sits on the end of the bench, hands on its edges
    k='bench'; settle(k,.11,-45,(),.60,.014,Vector((0,0,1)),Vector((0,0,.4745))); curl(6+2*t,6+3*t,5+2*t,12)
    for s,L in SIDES: leg(L,-97-71*t,-91+49*t,16,.04)
    m=[]
    for s,L in SIDES: m.append(reach(L,(s*.215,.46,.455),(0,-.25,-1),(-s,0,0),(s*.5,1,0),'mc')); fingers(L,(0,14,30),False); [point(f'{N}{L}HandThumb{i}',(s*.45,-.35,-1)) for i in(1,2,3)]
    return [round(v) for v in m]
def vup(t):
    k=f'v{t:.4f}'; settle(k,0,-90+42*t,(10*t,16*t,16*t,4*t)); p=REST[k].copy()
    def body(z): P[N+'Hips'].matrix=Matrix.Translation(p+Vector((0,0,z)))@(X(-90+42*t)@HR).to_4x4(); upd(); [leg(L,-94-36*t,-94-36*t,26,.02) for _,L in SIDES]
    lifted(k+'z',body)
    for s,L in SIDES: w=rad(-92+t*184); d=Vector((s*.06,-math.sin(w),math.cos(w))); b=d+Vector((s*.10,0,0)); point(N+L+'Arm',b); point(N+L+'ForeArm',d); hand(L,d,(-s,0,0)); fingers(L,(2,6,10),False)
def line(sy,sz,al,sag=0):   # face down with his shoulders at (sy, sz)
    place(N+'Hips',Vector((0,sy,sz+sag))+X(al)@(H0-Vector((0,.05,1.44))),X(al)@HR); turn(N+'Neck',X(-14)); upd()
def toe(L,by,z=0,th=75,x=.11):
    s=1 if L=='Left' else -1; tiptoe(L,(s*x,by,BALL[L].z+z),th); setrot(N+L+'ToeBase',a.bones[N+L+'ToeBase'].matrix_local.to_3x3()); knee(L,(s*.13,P[N+'Hips'].matrix.translation.y-.35,-.7))
def plank(t):   # a hold: only his breath moves
    line(-.5,.322,83.5,.009*t); curl(0,2.4*t,-2.4*t,0)
    for s,L in SIDES:
        toe(L,.87); h=SH(L); e=Vector((h.x,h.y+.005,.045)); point(N+L+'Arm',e-h); point(N+L+'ForeArm',(-s*.18,-1,.015)); hand(L,(-s*.18,-1,0),(-s,0,-.15)); fingers(L,(60,130,185))
def climber(t):
    line(-.5,.548,73+10*math.sin(math.pi*t)); m=[]
    for s,L in SIDES:
        k=t if L=='Left' else 1-t; toe(L,.84-.66*k,.07*math.sin(math.pi*k)+.02*k,75-10*k); h=SH(L); m.append(reach(L,(s*.23,h.y-.05,.054),(-s*.05,-1,0),(0,0,-1),(s*.35,1,0),'mc')); flat(L,(-s*.05,-1,0),(-s,0,0))
    return [round(v) for v in m]
def sideplank(t):   # on his right forearm, feet stacked
    al=float(os.environ.get('AL','-72.2')); R=Yr(al); w=lambda p:H-Vector((0,0,.009*t))+R@(Vector(p)-H0); H=Vector((.15,0,float(os.environ.get('HZ','.370'))+.009*t)); place(N+'Hips',H,R@HR); upd()
    for s,L in SIDES: foot(L,w((s*.050+.03,.03,.125)),R@Matrix.Rotation(rad(0 if s>0 else 16),3,'Z')); knee(L,w((s*.06,-.5,.55)))
    h=SH('Right'); point(N+'RightArm',Vector((h.x+.01,h.y,.045))-h); point(N+'RightForeArm',(.10,-1,-.02)); hand('Right',(.10,-1,0),(0,0,-1)); flat('Right',(.10,-1,0),(1,0,0))
    d=R@Vector((.10,-.04,-1)); point(N+'LeftArm',R@Vector((.18,.05,-1))); point(N+'LeftForeArm',d); hand('Left',d,R@Vector((-1,0,0))); fingers('Left',(4,10,16),False)
LOW=(-1,-.55,.28); FL=((0,.05,.35),2.1); BL=((0,.30,.75),2.1)
MOVES={'Crunch':(crunch,'',LOW,None,*FL),'Reverse Crunch':(reverse,'',LOW,None,*FL),'Plank':(plank,'',(-1,-.35,.2),None,*FL),'Dead Bug':(deadbug,'',LOW,None,*FL),
 'Russian Twist':(twist,'Prop',(-.8,-1,.25),None,*FL),'Leg Raise':(legraise,'',LOW,None,*FL),'Side Plank':(sideplank,'',(-.25,-1,.2),None,*FL),'Bicycle Crunch':(bicycle,'',LOW,None,*FL),'Mountain Climber':(climber,'',(-1,-.35,.2),None,*FL),
 'Decline Crunch':(dcrunch,'',LOW,'decline',*BL),'Bench Leg Pull-In':(pullin,'',LOW,'flat',*BL),'V-Up':(vup,'',LOW,None,*FL)}
run(MOVES,'male-core.blend','Crunch',{'Dead Bug':96})
