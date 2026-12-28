"""blender -b male-rigged.blend -P floor_male.py -- <work folder> [--final]
Exercises on his feet, without a bench. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some);
--final keys the loops, checks them and saves male-floor.blend (render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# ---- the movements: t runs 0 to 1 and back; t=1 is the still picture
def goblet(t):
    hips(.17*t,-.36*t,22*t); turn(N+'Spine2',X(-8*t)); turn(N+'Neck',X(-8*t)); c=on('Spine2',(0,FRONT(0,1.33)-.090,1.33)); return both(c,(0,-.05,1),(0,1,0),.060,(.35,-.1,-1))
def rdl(t):
    hips(.23*t,-.055*t,68*t); turn(N+'Spine2',X(4*t)); turn(N+'Neck',X(-26*t))
    for s,L in SIDES:
        sh=P[N+L+'Arm'].matrix.translation; g=Vector((s*.185,-.263,.80)).lerp(Vector((s*.185,-.115,.41)),t); reach(L,g,(0,(.02+.12*t),-1),(0,1,0),(s,.6,0)); grip(L)
def calf(t):
    th=40*t
    for s,L in SIDES:
        b=a.bones['CTRL-Foot'+L]; ball=b.tail_local; d=(ball-b.head_local); d.z=0; d.normalize(); ax=Vector((0,0,1)).cross(d); R=Matrix.Rotation(rad(th),3,ax); place('CTRL-Foot'+L,ball+R@(b.head_local-ball),R@b.matrix_local.to_3x3())
    rise=.0 if t==0 else (P['CTRL-FootLeft'].matrix.translation-a.bones['CTRL-FootLeft'].head_local); hips(rise.y*.85 if t else 0,rise.z*.98 if t else 0,0)
    for s,L in SIDES: place('CTRL-Knee'+L,a.bones['CTRL-Knee'+L].head_local+Vector((0,0,.03*t)),a.bones['CTRL-Knee'+L].matrix_local.to_3x3()); setrot(N+L+'ToeBase',a.bones[N+L+'ToeBase'].matrix_local.to_3x3())
    arms((.30,-.03,-1),(.16,-.06,-1),(-1,0,0))
def row(t):
    hips(.17,-.10,56); turn(N+'Spine2',X(4)); turn(N+'Neck',X(-22)); sh=P[N+'RightArm'].matrix.translation; hp=P[N+'Hips'].matrix.translation
    lo=Vector((-.25,sh.y+.0,sh.z-.565)); hi=Vector((-.265,sh.y+.235,sh.z-.235)); g=lo.lerp(hi,t)+Vector((0,-.02,-.02))*math.sin(math.pi*t); m=reach('Right',g,(0,-.10*t,-1),(1,0,0),(-.25,1,.45)); grip('Right')
    kn=P[N+'LeftLeg'].matrix.translation; hpL=P[N+'LeftUpLeg'].matrix.translation; q=kn.lerp(hpL,.30); ax=(kn-hpL).normalized(); up=Vector((0,-1,1)); up=(up-ax*up.dot(ax)).normalized(); m2=reach('Left',q+up*.098,ax*.9+Vector((-.25,0,0)),-up,(1,.35,.3),'mc'); fingers('Left',(12,30,45),False); return m,m2
def shrugs(t): shoulders(-.10+.62*t); turn(N+'Neck',X(0)); arms((.28,-.03,-1),(.14,-.05,-1),(-1,0,0))
def side(t):
    shoulders(.12*t); f=rad(-76+t*73); arms((math.cos(f),-.12,math.sin(f)),(math.cos(f+.05),-.30,math.sin(f+.05)),(math.sin(f),0,-math.cos(f)))
def hammer(t): r=rad(10+t*118); arms((.30-.10*t,-.05-.10*t,-1),(.17-.06*t,-math.sin(r),-math.cos(r)),(-1,0,0))
def overhead(t):
    shoulders(.55); e=rad(20+98*t); m=[]
    sh=(P[N+'LeftArm'].matrix.translation+P[N+'RightArm'].matrix.translation)/2; up=Vector((0,-.10,1)).normalized()*G['Left']['up']*.93; el=sh+up; h=el+Vector((0,math.sin(e),math.cos(e)))*(G['Left']['fo']+.03); u=Vector((0,math.sin(e*.12),math.cos(e*.12)))
    return both(h+Vector((0,.030*math.sin(math.pi*t)+.012,.012))-u*(.0908-.02),u,(0,-1,.0),.060,(.30,-1,.25))
def bend(t):
    d=-34*t
    for n,k in(('Spine',.34),('Spine1',.33),('Spine2',.33)): turn(N+n,Yr(d*k))
    turn(N+'Neck',Yr(d*-.25)); hips_=0
    s=-1; sh=P[N+'RightArm'].matrix.translation; m=reach('Right',Vector((-.33-.045*t,-.03,sh.z-.565)),(0,-.03,-1),(1,0,0),(-1,.4,0)); grip('Right')
    w=on('Hips',(.205,-.035,1.045)); m2=reach('Left',w,(-.55,-.75,-.25),(-1,.35,-.1),(1,.75,.1),'mc'); fingers('Left',(10,30,45),False); return m,m2
Q=(-1,-.8,.10); FR=(-.45,-1,.06)
MOVES={'Goblet Squat':(goblet,'Prop',(-.8,-1,.1)),'Romanian Deadlift':(rdl,'Left,Right',(-1,-.55,.1)),'Calf Raise':(calf,'Left,Right',(-1,-.6,.08)),'One-Arm Row':(row,'Right',(-1,-.55,.12)),'Shrug':(shrugs,'Left,Right',FR),'Side Raise':(side,'Left,Right',FR),'Hammer Curl':(hammer,'Left,Right',(-.75,-1,.12)),'Overhead Extension':(overhead,'Prop',(-1,.28,.10),None,(0,0,1.15),2.45),'Side Bend':(bend,'Right',(-.3,-1,.05))}
run(MOVES,'male-floor.blend','Goblet Squat')
