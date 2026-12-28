"""blender -b male-rigged.blend -P mid_male.py -- <work folder> [--final]
The intermediate exercises, on his feet and on the bench. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some);
--final keys the loops and saves male-mid.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# t runs 0 to 1 and back; t=1 is the still picture
TOP=.4745   # height of the pads
def hinge(pitch=56,dy=.17,dz=-.10): hips(dy,dz,pitch); turn(N+'Spine2',X(4)); turn(N+'Neck',X(-22))
def lunge(t):   # right foot stays, left foot steps back, then he sinks
    u=ease(t/.62); d=ease((t-.12)/.88); hips(.385*ease(t/.9),-.335*d,5*d)
    tiptoe('Left',BALL['Left']+Vector((-.03*u,.80*u,.07*math.sin(math.pi*u))),52*u); setrot(N+'LeftToeBase',a.bones[N+'LeftToeBase'].matrix_local.to_3x3())
    knee('Left',(.24,.10+.10*u,.45-.35*u)); knee('Right',(-.26,-.60,.60)); arms((.36+.10*d,-.03,-1),(.18+.08*d,-.06,-1),(-1,0,0))
def stepup(t):   # left foot stays on the bench
    up=ease(t); rz=ease(t/.72); ry=ease((t-.42)/.58); lean=math.sin(math.pi*min(1,t*1.0))*10+12*(1-t)
    foot('Left',FA['Left']+Vector((-.06,0,TOP))); foot('Right',FA['Right']+Vector((.06*ry,.36*(1-ry),TOP*rz+.05*math.sin(math.pi*t)))); hips(.27*(1-ease(t*1.1)),TOP*up-.022*(1-up)-.004,lean*.9); turn(N+'Neck',X(-lean*.5))
    knee('Left',(.22,-.75,1.0)); knee('Right',(-.24,-.70+.2*t,.55+TOP*up)); arms((.36+.34*(1-ease(t*.9)),-.03,-1),(.17+.20*(1-ease(t*.9)),-.06,-1),(-1,0,0))
def row2(t):
    hinge()
    for s,L in SIDES:
        sh=P[N+L+'Arm'].matrix.translation; lo=Vector((s*.25,sh.y,sh.z-.565)); hi=Vector((s*.265,sh.y+.235,sh.z-.235)); reach(L,lo.lerp(hi,t)+Vector((0,-.02,-.02))*math.sin(math.pi*t),(0,-.10*t,-1),(-s,0,0),(s*.25,1,.45)); grip(L)
def front(t): r=rad(24+64*t); q=r+rad(5); arms((.10-.06*t,-math.sin(r),-math.cos(r)),(.0,-math.sin(q),-math.cos(q)),(0,math.cos(q),-math.sin(q)))
def rear(t): hinge(62,.18,-.10); q=rad(12+75*t); k=q+rad(9*(1-t)-14); arms((math.sin(q),-.10,-math.cos(q)),(math.sin(k),-.18,-math.cos(k)),(-math.cos(k),0,-math.sin(k)))
def kick(t): hinge(60,.18,-.10); w=rad(-14+94*t); arms((.40,.95,-.30),(.16,math.sin(w),-math.cos(w)),(-1,0,0))
def lie():
    place(N+'Hips',Vector((0,.13,.612)),X(-90)@P[N+'Hips'].bone.matrix_local.to_3x3()); turn(N+'Neck',X(-4))
    for s,L in SIDES: foot(L,(s*.33,-.13,FA[L].z),Matrix.Rotation(rad(s*24),3,'Z')); knee(L,(s*.62,-.75,.95))
def sit(pitch=0,w=.31,y=-.165,toe=20,z=.613):
    place(N+'Hips',Vector((0,.165,z)),X(pitch)@P[N+'Hips'].bone.matrix_local.to_3x3())
    for s,L in SIDES: foot(L,(s*w,y,FA[L].z),Matrix.Rotation(rad(s*toe),3,'Z')); knee(L,(s*.62,-.75,.95))
def pullover(t):
    lie(); [point(N+L+'Shoulder',Vector((s,.10+.30*t,.28))) for s,L in SIDES]; upd(); mid=(P[N+'LeftArm'].matrix.translation+P[N+'RightArm'].matrix.translation)/2
    th=rad(-4+72*t); u_=rad(-4+100*t); d=Vector((0,math.sin(th),math.cos(th))); u=Vector((0,math.sin(u_),math.cos(u_))); return both(mid+d*(.470-.014*t)-u*.0668,u,(0,-math.cos(u_),math.sin(u_)),.060,(1,-.2,.2))
def lying(t):
    lie(); [point(N+L+'Shoulder',Vector((s,.10,.25))) for s,L in SIDES]; e=rad(2+116*t); arms((-.02,.10,1),(.03,math.sin(e),math.cos(e)),(-1,0,0))
def arnold(t):
    sit(); [point(N+L+'Shoulder',Vector((s,.05,.05+.40*t))) for s,L in SIDES]
    az=rad(72-62*ease(t/.75)); el=rad(-38+112*t); tw=math.pi*ease(t/.9); arms((math.cos(az)*math.cos(el),-math.sin(az)*math.cos(el),math.sin(el)),(.06-.14*t,.10-.12*t,1),(-math.sin(tw),math.cos(tw),0))
def concentration(t):
    sit(18,.40,-.17,32); [turn(N+n,X(13)) for n in('Spine','Spine1','Spine2')]; turn(N+'Spine2',Yr(9)); turn(N+'Neck',X(-8))
    point(N+'LeftShoulder',Vector((1,-.25,-.25))); K=P[N+'LeftLeg'].matrix.translation; H=P[N+'LeftUpLeg'].matrix.translation; bones('Left',K.lerp(H,.12)+Vector((-.105,.0,-.02)))
    r=rad(4+116*t); f=Vector((-.10-.10*t,-math.sin(r),-math.cos(r))); point(N+'LeftForeArm',f); hand('Left',f,(-.25,-math.cos(r),math.sin(r))); grip('Left')
    kn=P[N+'RightLeg'].matrix.translation; hp=P[N+'RightUpLeg'].matrix.translation; ax=(kn-hp).normalized(); m=reach('Right',kn.lerp(hp,.25)+Vector((0,0,.095)),ax*.8+Vector((.45,0,0)),(0,0,-1),(-1,.3,.3),'mc'); fingers('Right',(10,28,42),False); return m
def wrist(t):
    place(N+'Hips',Vector((0,.12,.36)),X(33.5)@P[N+'Hips'].bone.matrix_local.to_3x3()); [turn(N+n,X(5)) for n in('Spine','Spine1','Spine2')]; turn(N+'Neck',X(4))
    for s,L in SIDES: foot(L,(s*.15,.36,.075),X(150)); knee(L,(s*.24,-.7,-.4))
    c=rad(48-88*t); m=[]
    for s,L in SIDES: bones(L,(s*.185,-.275,TOP+.052),(s*.175,-.52,TOP+.045)); upd(); m.append(tuple(round(x,3) for x in P[N+L+'Hand'].matrix.translation)); hand(L,(0,-math.cos(c),-math.sin(c)),(0,-math.sin(c),math.cos(c))); grip(L)
    return m
LOW=(-1,-.85,.42); LC=((0,.36,.62),1.9); SC=((0,.1,.85),2.1); HG=(-1,-.55,.12); LR='Left,Right'
MOVES={'Lunge':(lunge,LR,(-1,-.5,.10)),'Step-Up':(stepup,LR,(-1,-.75,.18),'across',(0,.1,1.15),2.6),'Bent-Over Row':(row2,LR,HG),'Front Raise':(front,LR,(-1,-.7,.10)),'Rear Raise':(rear,LR,(-.7,-1,.16)),'Kickback':(kick,LR,HG),
 'Pullover':(pullover,'Prop',LOW,'flat',*LC),'Lying Extension':(lying,LR,LOW,'flat',*LC),'Arnold Press':(arnold,LR,(-.8,-1,.22),'flat',*SC),'Concentration Curl':(concentration,'Left',(-.7,-1,.20),'flat',*SC),'Wrist Curl':(wrist,LR,(-1,-.8,.40),'wrist',(0,-.1,.55),1.8)}


run(MOVES,'male-mid.blend','Lunge')
