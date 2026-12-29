"""blender -b male-rigged.blend -P whole_male.py -- <work folder> [--final]
More whole-body exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-whole.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
def rackpress(h):   # h 0: dumbbells on his shoulders, as clean() leaves them; 1: overhead
    m=[]; q=rad(160+16*h)
    for s,L in SIDES:
        upd(); n=N+L+'Shoulder'; d=P[n].matrix.to_3x3().col[1].normalized(); point(n,d.lerp(Vector((s,.05,.45)).normalized(),h))
        g=SH(L)+Vector((s*.05,-.207,.052)).lerp(Vector((s*.02,-.02,.560)),h)+Vector((s*.03,-.03,0))*math.sin(math.pi*h); pole=Vector((s*.35,-.25,-1)).lerp(Vector((s,-.55,-.2)),min(1,h*1.4)); m.append(reach(L,g,(0,-math.sin(q),-math.cos(q)),(-s,0,0),pole)); grip(L)
    return [round(v) for v in m]
# ---- there and back: t runs 0 to 1 and back; t=1 is the still picture
def thruster(t):   # out of the squat straight into a press
    k=ease((t-.36)/.64); h=1-ease(t/.52); hips(.175*k,-.36*k,18*k); turn(N+'Spine2',X(-10*k)); turn(N+'Neck',X(-6*k)); return rackpress(h)
def swing(t):   # one dumbbell by its top end, from between his legs up to chest height
    h=1-ease(t); hips(.27*h,-.115*h,64*h); turn(N+'Neck',X(-26*h)); m=[]
    for s,L in SIDES: foot(L,(s*.245,FA[L].y,FA[L].z),Z3(s*16)); knee(L,(s*.50,-.8,.6))
    shoulders(-.05); mid=(SH('Left')+SH('Right'))/2; th=rad(30-114*ease(t)); d=Vector((0,math.sin(th),-math.cos(th))); q=mid+d*.520; x=Vector((1,0,0)); place('CTRL-Prop',q+d*.076,Matrix((x,-d,x.cross(-d))).transposed())
    for s,L in SIDES: m.append(reach(L,q+x*s*.100-d*.020,(d-x*s*.10),-x*s,(s*.8,-.3,-.4) if t>.5 else (s,-.3,.2),'mc')); fingers(L,(26,62,48),False); [point(f'{N}{L}HandThumb{i}',d*.8-x*s*.5+d.cross(x)*-.4) for i in(1,2,3)]
    return [round(v) for v in m]
Z3=lambda d:Matrix.Rotation(rad(d),3,'Z')
# ---- full loops: t runs 0 to 1 once; t=0 is the still picture
def walk(t):   # on the spot: the foot on the floor slides back
    hips(.0,-.035+.012*math.cos(4*math.pi*(t-.05)),4); turn(N+'Neck',X(-4))
    for s,L in SIDES:
        p=(t+(0 if s>0 else .5))%1; st=.60
        if p<st: y=-.20+.42*p/st; z=0; th=34*ease((p-.38)/(st-.38))
        else: u=(p-st)/(1-st); y=.22-.42*ease(u); z=.055*math.sin(math.pi*u); th=34*(1-ease(u*1.1))
        tiptoe(L,BALL[L]+Vector((-s*.04,y,z)),th); toes(L); knee(L,(s*.17,-1,.55))
    w=.05*math.sin(2*math.pi*t); m=[]
    for s,L in SIDES: h=SH(L); m.append(reach(L,(s*.298,h.y-.005+s*w,h.z-.556),(0,-.03,-1),(-s,0,0),(s*.4,1,0))); grip(L)
    return [round(v) for v in m]
def cleanpress(t):
    if t<.38: clean(0); return rackpress(track(t,(0,0),(.04,0),(.17,1),(.22,1),(.36,0),(.38,0)))
    clean(.10+.90*(t-.38)/.62)
LR='Left,Right'; BIG=((0,0,1.15),2.45); SIDE=(-1,-.6,.12)
MOVES={"Farmer's Walk":(walk,LR,(-1,-.6,.10)),'Thruster':(thruster,LR,(-.8,-1,.10),None,*BIG),'Dumbbell Swing':(swing,'Prop',SIDE,None,(0,-.1,.97),2.1),'Clean and Press':(cleanpress,LR,SIDE,None,*BIG)}
run(MOVES,'male-whole.blend',"Farmer's Walk",{"Farmer's Walk":40,'Clean and Press':96})
