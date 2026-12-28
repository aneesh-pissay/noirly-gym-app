"""blender -b male-rigged.blend -P legs_male.py -- <work folder> [--final]
More leg exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-legs.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# t runs 0 to 1 and back; t=1 is the still picture
toes=lambda L: setrot(N+L+'ToeBase',a.bones[N+L+'ToeBase'].matrix_local.to_3x3()); TOP=.4745
def bridge(t):   # shoulders stay on the floor, hips come up
    settle('floor',.0,-90); c=on('Spine2',(0,.05,1.40)); R=X(-90-31*t); place(N+'Hips',c+Vector((0,0,.012*t))-R@(Vector((0,.05,1.40))-H0),R@HR); curl(0,0,10*t,24*t)
    for s,L in SIDES: foot(L,(s*.17,-.40,FA[L].z)); knee(L,(s*.19,-.6,1.3))
    return floorarms()
def sumo(t):
    hips(.09*t,-.055-.315*t,16*t); turn(N+'Spine2',X(-4*t)); turn(N+'Neck',X(-6*t)); m=[]
    for s,L in SIDES: foot(L,(s*.40,FA[L].y,FA[L].z),Matrix.Rotation(rad(s*24),3,'Z')); knee(L,(s*.95,-.75,.55)); m.append(reach(L,(s*.128,-.245,SH(L).z-.470),(0,-.10,-1),(0,1,-.05),(s,.45,0))); grip(L)
    return [round(v) for v in m]
def splitsquat(t):   # both feet stay where they are
    hips(.385,-.085-.250*t,5*t); tiptoe('Left',BALL['Left']+Vector((-.03,.80,0)),52); toes('Left'); knee('Left',(.24,.20,.10)); knee('Right',(-.26,-.60,.60)); arms((.36+.10*t,-.03,-1),(.18+.08*t,-.06,-1),(-1,0,0))
def seatcalf(t):
    place(N+'Hips',Vector((0,.085,.613)),HR); turn(N+'Spine2',X(4)); m=[]
    for s,L in SIDES: tiptoe(L,(s*.165,-.365,BALL[L].z),2+34*t); toes(L); knee(L,(s*.165,-1,.75))
    upd()
    for s,L in SIDES: k=P[N+L+'Leg'].matrix.translation; m.append(reach(L,(s*.175,k.y+.060,k.z+.142),(-s*.10,-.95,-.10),(0,-.10,-1),(s*.7,1,0))); grip(L)
    return [round(v) for v in m]
BK=V[(abs(V[:,0])<.10)&(abs(V[:,2]-1.33)<.03),1].max(); LAP=V[(abs(V[:,0])<.05)&(abs(V[:,2]-1.02)<.03),1].min(); LAP2=V[(abs(V[:,0])<.12)&(abs(V[:,2]-.975)<.05),1].min()
def thrust(t):   # turns over the edge of the bench on his upper back
    R=X(-54-39*t); pb=Vector((0,BK,1.33)); c=Vector((0,.55-.150,TOP-.010+.022*t)); place(N+'Hips',c-R@(pb-H0),R@HR); curl(0,0,0,10+18*t); m=[]
    for s,L in SIDES: foot(L,(s*.17,-.34,FA[L].z)); knee(L,(s*.19,-1.2,1.0))
    q=on('Hips',(0,LAP2-.060-.034*(1-t)**2,.975+.020*(1-t)**2)); f=X(-54-39*t)@Vector((0,-.35,-1)); place('CTRL-Prop',q,Matrix(((0,1,0),(1,0,0),(0,0,-1))))
    for s,L in SIDES: m.append(reach(L,q+Vector((s*.180,0,0))-f*.01,f,(-s,0,0),(s,.6,.2),'mc')); fingers(L,(4,12,20),False); [point(f'{N}{L}HandThumb{i}',X(-54-39*t)@Vector((s*.1,-1,-.3))) for i in(1,2,3)]
    return [round(v) for v in m]
def frontsquat(t):   # dumbbells rest on his shoulders
    hips(.175*t,-.36*t,18*t); turn(N+'Spine2',X(-10*t)); turn(N+'Neck',X(-6*t)); q=rad(158); m=[]
    for s,L in SIDES: m.append(reach(L,SH(L)+Vector((s*.05,-.207,.052)),(0,-math.sin(q),-math.cos(q)),(-s,0,0),(s*.35,-.35,-1))); grip(L)
    return [round(v) for v in m]
def sidelunge(t):   # left foot steps out to the side, then he sits over it
    u=ease(t/.62); d=ease((t-.12)/.88); hips(.19*d,-.02*u-.265*d,27*d,.44*ease(t/.95)); turn(N+'Spine2',X(-6*d)); turn(N+'Neck',X(-10*d))
    foot('Left',FA['Left']+Vector((.62*u,0,.07*math.sin(math.pi*u)))); knee('Left',(.30+.75*u,-.8,.55)); knee('Right',(-.30,-.6,.60)); c=on('Spine2',(0,FRONT(0,1.33)-.090,1.33)); return both(c,(0,-.05-.2*d,1),(0,1,0),.060,(.35,-.1,-1))
def onecalf(t):
    x=-.135; tiptoe('Right',(x,BALL['Right'].y,BALL['Right'].z),40*t); toes('Right'); upd(); r=P['CTRL-FootRight'].matrix.translation-FA['Right']; hips(r.y*.85,r.z*.98-.004,0,-.045); knee('Right',(-.16,-.6,.60+r.z)); leg('Left',-7,74,8,.10)
    s=-1; m=reach('Right',SH('Right')+Vector((-.085,-.03,-.555)),(0,-.04,-1),(1,0,0),(-1,.5,0)); grip('Right'); point(N+'LeftArm',(.62,-.05,-1)); point(N+'LeftForeArm',(.50,-.30,-1)); hand('Left',(.45,-.35,-1),(-1,0,0)); fingers('Left',(12,24,34),False); return round(m)
def kickstand(t):   # most of the weight on the right leg, left toes behind for balance
    hips(.23*t+.02,-.022-.05*t,66*t,-.03); turn(N+'Spine2',X(4*t)); turn(N+'Neck',X(-25*t)); foot('Right',(-.150,FA['Right'].y,FA['Right'].z)); knee('Right',(-.18,-.6,.6)); tiptoe('Left',(.165,BALL['Left'].y+.34,BALL['Left'].z),40); toes('Left'); knee('Left',(.20,-.45,.40)); m=[]
    for s,L in SIDES: g=Vector((s*.185-.03,-.263,.80)).lerp(Vector((s*.185-.03,-.130,.41)),t); m.append(reach(L,g,(0,.02+.12*t,-1),(0,1,0),(s,.6,0))); grip(L)
    return [round(v) for v in m]
LR='Left,Right'; LOW=(-1,-.55,.28)
MOVES={'Glute Bridge':(bridge,'',LOW,None,(0,.05,.35),2.1),'Sumo Squat':(sumo,LR,(-.45,-1,.10)),'Floor Split Squat':(splitsquat,LR,(-1,-.5,.10),None,(0,.3,.95),2.1),'Seated Calf Raise':(seatcalf,LR,(-1,-.7,.20),'flat',(0,.2,.75),2.1),
 'Hip Thrust':(thrust,'Prop',LOW,'thrust',(0,.1,.45),2.2),'Front Squat':(frontsquat,LR,(-.8,-1,.10)),'Side Lunge':(sidelunge,'Prop',(-.3,-1,.08),None,(.25,0,.9),2.2),'Single-Leg Calf Raise':(onecalf,'Right',(-1,-.6,.08)),'Kickstand Deadlift':(kickstand,LR,(-1,-.5,.12))}
run(MOVES,'male-legs.blend','Glute Bridge')
