"""blender -b male-rigged.blend -P warm_male.py -- <work folder> [--final]
Warm-up and stretching moves, all without dumbbells. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys
the loops and saves male-warm.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# every loop is a full one: t runs 0 to 1 once, t=0 is the still picture
wave=lambda t:(1+math.cos(2*math.pi*t))/2   # 1 at the still picture, 0 half way
Z3=lambda d:Matrix.Rotation(rad(d),3,'Z')
def free(L,up,fo,palm): point(N+L+'Arm',up); point(N+L+'ForeArm',fo); hand(L,fo,palm); fingers(L,(5,12,18),False)
def jack(t):   # two jumps a loop
    p=(2*t+.5)%1; u=(1-math.cos(2*math.pi*p))/2; air=math.sin(2*math.pi*p)**2; hips(0,.055*air-.030*(1-air),2)
    for s,L in SIDES: x=.10+.24*u; tiptoe(L,(s*x,BALL[L].y,BALL[L].z+.07*air),8+26*air); toes(L); knee(L,(s*(x+.03),-1,.55))
    shoulders(.30*u); w=8+154*u
    for s,L in SIDES: d=lambda q:Vector((s*math.sin(rad(q)),-.10,-math.cos(rad(q)))); free(L,d(w),d(w+12*math.sin(math.pi*u)+6*u),(-s*math.cos(rad(w)),-.35,-math.sin(rad(w))))
def highknees(t):   # two steps with each leg a loop
    w=math.sin(2*math.pi*(2*t+.25)); hop=1-w*w; hips(.01,.030*hop-.012,5); turn(N+'Neck',X(-4))
    for s,L in SIDES:
        k=ease(max(0,s*w)**.8); upd(); h=P[N+L+'UpLeg'].matrix.translation.copy(); up=h+D(-92,s*.03)*.327+D(4)*.43
        st=BALL[L]+Vector((-s*.03,0,.030*hop)); R=X(12+14*hop); lo=st+R@(FA[L]-BALL[L]); foot(L,lo.lerp(up,k)+Vector((0,.10,0))*math.sin(math.pi*k),X(12+14*hop+(8-12-14*hop)*k+22*math.sin(math.pi*k))); toes(L) if k<.02 else None; knee(L,(s*.13,-1.2,.75))
        a_=rad(s*w*42); f=Vector((s*.16,math.sin(a_)*1,-math.cos(a_))); e=a_-rad(92); free(L,f,(-s*.10,math.sin(e),-math.cos(e)),(-s,0,0)); fingers(L,(40,70,60),False)
def armcircles(t):   # two circles a loop
    f=4*math.pi*t; r=rad(26)
    shoulders(.10+.10*math.cos(f))
    for s,L in SIDES: d=Vector((s*math.cos(r),-math.sin(r)*math.sin(f)-.06,math.sin(r)*math.cos(f)+.04)); free(L,d,d,(0,0,-1))
def onhips():
    m=[]
    for s,L in SIDES: m.append(reach(L,on('Hips',(s*.205,-.035,1.045)),(-s*.55,-.75,-.25),(-s,.35,-.1),(s,.75,.1),'mc')); fingers(L,(10,30,45),False)
    return [round(v) for v in m]
def hipcircles(t):
    c,q=math.cos(2*math.pi*t),math.sin(2*math.pi*t); hips(-.02+.085*q,-.050,0,.115*c)
    for s,L in SIDES: foot(L,(s*.19,FA[L].y,FA[L].z),Z3(s*12)); knee(L,(s*.30,-1,.55))
    turn(N+'Hips',Yr(7*c)@X(-7*q)); [turn(N+n,Yr(-7*c)@X(6*q)) for n in('Spine','Spine1')]; turn(N+'Neck',Yr(4*c)@X(-3*q)); return onhips()
# ---- on the floor. A knee rests on the floor KZ above it
KZ=.062; TH=.327
def kneel(L,y,x=.10,th=0):   # thigh angle th; returns where this hip has to be
    s=1 if L=='Left' else -1; return Vector((s*x,y,KZ))-D(th)*TH
def hipat(pos,pitch,R=None):   # puts the middle of the two hip joints at pos
    R=R or X(pitch); place(N+'Hips',H0,R@HR); upd(); mid=(P[N+'LeftUpLeg'].matrix.translation+P[N+'RightUpLeg'].matrix.translation)/2; place(N+'Hips',H0+Vector(pos)-mid,R@HR)
def shin(L,y,x=.10):   # knee at (x,y) on the floor, shin and top of the foot flat behind it
    s=1 if L=='Left' else -1; foot(L,(s*x*.9,y+.425,.085),X(90+66)); knee(L,(s*x,y-.6,.0)); 
def palm(L,x,y,f=(0,-1,0),pole=None):
    s=1 if L=='Left' else -1; m=reach(L,(x,y,.054),f,(0,0,-1),pole or (s*.35,1,.1),'mc'); flat(L,f,(-s,0,0)); return round(m)
def fours(pitch=78,y=.30): hipat((0,y,KZ+TH),pitch); [shin(L,y) for _,L in SIDES]
def catcamel(t):   # rounded at the still picture, hollow half way
    u=2*wave(t)-1; hipat((0,.30,KZ+TH),78-24*u); [shin(L,.30) for _,L in SIDES]; curl(14*u,15*u,16*u,22*u); return [palm(L,s*.17,-.20) for s,L in SIDES]
def thread(t):   # right arm: up to the ceiling half way, under the chest at the still picture
    k=wave(t); u=ease(k); hipat((0,.30+.03*u,KZ+TH),93+7*u); [shin(L,.30) for _,L in SIDES]; ax=Vector((0,-1,.05)).normalized(); w=30*(1-u)-34*u
    curl(4*u,4*u,4*u,-22*u); [turn(N+n,Matrix.Rotation(rad(-w*q),3,ax)) for n,q in(('Spine',.5),('Spine1',.8),('Spine2',.8))]; m=[palm('Left',.20,-.43,pole=(1,.6,.3))]
    h=SH('Right'); v=lambda *c:Vector(c); q=track(k,(0,h+v(-.25,-.02,.62)),(.38,v(-.62,-.24,.30)),(.62,v(-.30,-.30,.075)),(1,v(.52,-.15,.062)))
    f=track(k,(0,v(-.35,0,1)),(.38,v(-.7,-.7,-.1)),(.62,v(.2,-1,0)),(1,v(1,-.10,0))); m.append(round(reach('Right',q,f,track(k,(0,v(0,-1,.1)),(.38,v(0,-.2,-1)),(1,v(0,0,-1))),track(k,(0,v(-.6,.3,1)),(.62,v(-1,.5,.35)),(1,v(-.3,-.8,.5))),'mc'))); flat('Right',f,v(0,0,1).cross(f)) if k>.45 else fingers('Right',(8,12,14),False)
    return m
def hipflexor(t):   # right knee down, left foot in front; the hips glide forward
    u=wave(t); th=2+30*u; p=Vector((0,.34,KZ))-D(th)*TH; hipat(p,-4*u); shin('Right',.34); foot('Left',(.12,-.27,FA['Left'].z)); knee('Left',(.15,-1.4,.6)); curl(0,-3*u,-3*u,2*u); return onhips()
def greatest(t):   # long lunge, left foot in front; the left arm opens to the ceiling
    u=wave(t); hipat((0,.10,.40),79); foot('Left',(.17,-.33,FA['Left'].z),Z3(6)); knee('Left',(.24,-1.2,.7)); toe('Right',.86,0,62); ax=Vector((0,-math.cos(rad(10)),math.sin(rad(10))))
    [turn(N+n,Matrix.Rotation(rad(w*u),3,ax)) for n,w in(('Spine',14),('Spine1',22),('Spine2',24))]; turn(N+'Neck',Matrix.Rotation(rad(24*u),3,ax)@X(-14)); m=[palm('Right',-.12,-.42)]
    h=SH('Left'); lo=Vector((.05,-.44,.054)); b=ease(u*4); d0=(lo-h).normalized(); mid=Vector((1,-.5,0)).normalized(); d=(d0.lerp(mid,ease(u*2)) if u<.5 else mid.lerp(Vector((.25,-.05,1)),ease(u*2-1))).normalized(); l=(lo-h).length; full=G['Left']['up']+G['Left']['fo']+.07
    g=h+d*(l+(full-l)*b); g.z=max(g.z,.054+.05*min(1,u*8)); f=Vector((0,-1,0)).lerp(d,b); f.z=max(f.z,0); m.append(round(reach('Left',g,f,Vector((0,0,-1)).lerp(Vector((0,-1,.01)),b),(1,.6,.2),'mc'))); flat('Left',f,(-1,0,0)) if b<.5 else fingers('Left',(5,12,18),False)
    return m
F=(-1,-.45,.10); K=(-1,-.5,.22); FL=((0,.10,.38),2.1); BIG=((0,0,1.1),2.4)
MOVES={'Jumping Jack':(jack,'',(-.3,-1,.06),None,*BIG),'High Knees':(highknees,'',(-1,-.6,.10)),'Arm Circles':(armcircles,'',(-.45,-1,.08)),'Hip Circles':(hipcircles,'',(-.45,-1,.10)),
 'Cat-Camel':(catcamel,'',(-1,-.35,.16),None,*FL),'Thread the Needle':(thread,'',(.6,-1,.32),None,*FL),'Hip Flexor Stretch':(hipflexor,'',(-1,-.4,.10),None,(0,0,.65),2.1),'Greatest Stretch':(greatest,'',(-.55,-1,.25),None,(0,.05,.5),2.1)}
run(MOVES,'male-warm.blend','Jumping Jack',{'Jumping Jack':60,'High Knees':48,'Arm Circles':60,'Hip Circles':72,'Cat-Camel':96,'Thread the Needle':96,'Hip Flexor Stretch':96,'Greatest Stretch':96})
