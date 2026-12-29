"""blender -b male-rigged.blend -P shoulders_male.py -- <work folder> [--final]
More shoulder exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-shoulders.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# t runs 0 to 1 and back; t=1 is the still picture
Z=lambda d:Matrix.Rotation(rad(d),3,'Z')
def onepress(t):
    point(N+'RightShoulder',Vector((-1,.05,.05+.40*t))); m=onhip(); r=rad(-12+t*90); arm('Right',(math.cos(r),-.18,math.sin(r)),(.02-.10*t,-.02,1),(0,-1,0)); return m
def upright(t):
    shoulders(.02+.22*t); m=[]
    for s,L in SIDES: g=Vector((s*.170,-.215,.945)).lerp(Vector((s*.180,-.235,1.275)),t); m.append(reach(L,g,(-s*.10*t,-.02-.12*t,-1),(0,1,0),(s,.10+.45*t,.25+.4*t))); grip(L)
    return [round(v) for v in m]
SR=Yr(86); LOWS=[]
def sidelie():   # on his left side on the floor, head toward +X, resting on his arm, knees bent
    def body(z):
        clear(); place(N+'Hips',Vector((-.10,0,z)),SR@HR); turn(N+'Neck',Yr(-2))
        for s,L in SIDES:
            h=P[N+L+'UpLeg'].matrix.translation.copy(); d=Vector((-.82,-.57,-.30 if s<0 else .0)).normalized(); k=h+d*.327; f=Vector((-.60,.80,-.06 if s<0 else .0)).normalized(); foot(L,k+f*.43,Z(20)@SR); knee(L,k+Vector((-.25,-.6,0)))
        point(N+'LeftShoulder',SR@Vector((1,-.10,.75))); point(N+'LeftArm',(1,-.10,-.03)); point(N+'LeftForeArm',(1,-.12,.02)); hand('Left',(1,-.12,0),(0,0,1)); fingers('Left',(14,26,34),False)
    z=LOWS[0] if LOWS else .30; body(z)
    if not LOWS:
        k=np.isin(main,('Hips','Spine','Spine1','LeftUpLeg'))
        for _ in range(3): z-=mesh()[k][:,2].min()+.008; body(z)
        LOWS.append(z)
def external(t):
    sidelie(); a_=rad(-34+92*t); f=(-.05,-math.cos(a_),math.sin(a_)); point(N+'RightArm',(-1,.02,.06)); point(N+'RightForeArm',f); hand('Right',f,(0,-math.sin(a_),-math.cos(a_))); grip('Right')
def supported(t): prone(); q=rad(7+78*t); k=q+rad(-6-4*t); arms((math.sin(q),-.10,-math.cos(q)),(math.sin(k),-.18,-math.cos(k)),(-math.cos(k),0,-math.sin(k)))
AN=rad(45); PX=Vector((-.45+.372,0,.393)); PN2=Vector((-math.sin(AN),0,math.cos(AN))); PQ2=PX+PN2*.0815; SIDEP=[]
def inclinelie():   # sits sideways on the seat, left side against the pad
    def body(p):
        clear(); place(N+'Hips',p,Yr(37)@HR)
        for n in('Spine','Spine1','Spine2'): turn(N+n,Yr(2.5))
        turn(N+'Neck',Yr(-14))
        for s,L in SIDES: foot(L,(p.x-.02+s*.13,-.42,FA[L].z)); knee(L,(p.x+s*.16,-1.3,.8))
    p=SIDEP[0] if SIDEP else Vector((-.18,0,.62)); body(p)
    if not SIDEP:
        ch=np.isin(main,('Hips','Spine','Spine1','Spine2','LeftShoulder','LeftUpLeg')); hp=main=='Hips'
        for _ in range(5):
            C=mesh(); d=((C[ch]-np.array(PQ2))@np.array(PN2)).min(); p=p+Vector((-(d+.012)/PN2.x*-1*-1,0,0)); body(p); C=mesh(); k=hp&(C[:,1]>-.06); p=p+Vector((0,0,.4705+.022-C[k][:,2].min())); body(p)
        SIDEP.append(p); print('SIDE hips',[round(v,3) for v in p])
def inclineside(t):
    inclinelie(); R=Yr(45); q=rad(12+66*t); arm_=R@Vector((-math.sin(q),-.10,-math.cos(q))); f=R@Vector((-math.sin(q-.05),-.22,-math.cos(q-.05))); point(N+'RightArm',arm_); point(N+'RightForeArm',f); hand('Right',f,R@Vector((math.cos(q),0,-math.sin(q)))); grip('Right')
    point(N+'LeftShoulder',(.5,-.75,.45)); k=P[N+'LeftLeg'].matrix.translation.copy(); h=P[N+'LeftUpLeg'].matrix.translation.copy(); ax=(k-h).normalized(); u=Vector((.15,0,1)); u=(u-ax*u.dot(ax)).normalized()
    m=reach('Left',k.lerp(h,.46)+u*.098,ax*.7+Vector((-.75,0,0)),-u,(.9,-.55,.1),'mc'); fingers('Left',(10,28,42),False); return round(m)
# ---- full loop: t runs 0 to 1 once; t=0 is the still picture
def cuban(t):
    p=track(t,(0,1.9),(.06,1.9),(.24,3),(.30,3),(.46,2),(.62,1),(.78,0),(.82,0),(1,1.9)) if t<.82 else track(t,(.82,0),(.90,1),(1,1.9))
    a_,b_,c_=min(1,p),min(1,max(0,p-1)),max(0,p-2); shoulders(.02+.10*a_+.33*c_); f=rad(-72+72*a_+74*c_); w=math.pi*b_
    y=-.64*(1-a_)-.16*a_; fo=Vector((-.02-.10*c_,-math.sin(w)*.99-.12*(1-b_)-.26*(1-a_),-math.cos(w))); arms((math.cos(f),y,math.sin(f)),fo,(0,math.cos(w),-math.sin(w)))
LR='Left,Right'; FR=(-.45,-1,.06); PC=((0,-.35,.7),2.0)
MOVES={'One-Arm Press':(onepress,'Right',(-.6,-1,.08),None,(0,0,1.15),2.45),'Upright Row':(upright,LR,(-.6,-1,.10)),'External Rotation':(external,'Right',(-.35,-1,.35),None,(0,0,.3),2.1),'Chest-Supported Rear Raise':(supported,LR,(-.9,-1,.35),'prone',*PC),
 'Incline Side Raise':(inclineside,'Right',(-.35,-1,.2),'side',(0,0,.7),2.0),'Cuban Press':(cuban,LR,FR,None,(0,0,1.15),2.45)}
run(MOVES,'male-shoulders.blend','One-Arm Press',{'Cuban Press':90})
