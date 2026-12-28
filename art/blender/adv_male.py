"""blender -b male-rigged.blend -P adv_male.py -- <work folder> [--final]
The advanced exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-adv.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
TOP=.4745; toes=lambda L: setrot(N+L+'ToeBase',a.bones[N+L+'ToeBase'].matrix_local.to_3x3())
SH=lambda L:P[N+L+'Arm'].matrix.translation.copy()
def lie():
    place(N+'Hips',Vector((0,.13,.612)),X(-90)@P[N+'Hips'].bone.matrix_local.to_3x3()); turn(N+'Neck',X(-4))
    for s,L in SIDES: foot(L,(s*.33,-.13,FA[L].z),Matrix.Rotation(rad(s*24),3,'Z')); knee(L,(s*.62,-.75,.95))
# ---- there and back: t runs 0 to 1 and back; t=1 is the still picture
def split(t):   # top of the left foot on the bench behind him
    hips(.215+.17*t,-.032-.29*t,6*t); foot('Left',(.20,.745,TOP+.052),X(150)); knee('Left',(.22,-.2,-.6)); knee('Right',(-.26,-.60,.60)); arms((.36+.10*t,-.03,-1),(.18+.08*t,-.06,-1),(-1,0,0))
def pistol(t):   # sits back on the right leg to the bench
    hips(.31*t,-.285*t-.006,30*t,-.045); turn(N+'Neck',X(-12*t)); foot('Right',(-.135,FA['Right'].y,FA['Right'].z)); knee('Right',(-.17,-.6,.6))
    foot('Left',Vector((.13,-.30,.24)).lerp(Vector((.13,-.405,.42)),t),X(-14-10*t)); knee('Left',(.16,-.5,1.3)); c=on('Spine2',(0,FRONT(0,1.33)-.098,1.33)); return both(c,(0,-.05-.45*t,1),(0,1,0),.060,(.35,-.1,-1))
def oneleg(t):   # tips over the right leg, left leg goes back in line with his body
    hips(.10*t,-.035*t-.006,76*t,-.045); turn(N+'Spine2',X(3*t)); turn(N+'Neck',X(-24*t)); foot('Right',(-.135,FA['Right'].y,FA['Right'].z)); knee('Right',(-.17,-.6,.6)); upd()
    th=rad(4+76*t); h=P[N+'LeftUpLeg'].matrix.translation.copy(); d=Vector((.05,math.sin(th),-math.cos(th))).normalized(); foot('Left',h+d*(.63+.123*ease(t*1.7)),X(math.degrees(th)*1.12+6)); knee('Left',h+d*.35+Vector((.05,-math.cos(th),-math.sin(th)))*.6)
    for s,L in SIDES: g=Vector((s*.185-.03,-.263,.80)).lerp(SH(L)+Vector((0,-.01,-.555)),ease(t*1.6)); reach(L,g,(0,.05,-1),(0,1,0),(s,.6,0)); grip(L)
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
def irow(t):
    prone()
    for s,L in SIDES: sh=SH(L); lo=sh+Vector((s*.055,0,-.560)); hi=sh+Vector((s*.075,.235,-.215)); reach(L,lo.lerp(hi,t)+Vector((0,-.02,-.02))*math.sin(math.pi*t),(0,-.10*t,-1),(-s,0,0),(s*.3,1,.45)); grip(L)
def yraise(t): prone(); q=rad(4+119*t); x=.20+.32*t; arms((x,-math.sin(q-.05),-math.cos(q-.05)),(x-.04,-math.sin(q),-math.cos(q)),(-1,0,0))
def tate(t):
    lie(); [point(N+L+'Shoulder',Vector((s,.10,.25))) for s,L in SIDES]; e=rad(82-33*t); g=rad(91+80*t**1.2); arms((math.cos(e),-.10*t,math.sin(e)),(math.cos(g),-.02,math.sin(g)),(0,-1,0))
# ---- full loops: t runs 0 to 1 once; t=0 is the still picture
def pushpress(t):
    k=track(t,(0,0),(.46,0),(.62,1),(.74,0),(1,0)); h=track(t,(0,1),(.08,1),(.42,0),(.66,0),(.86,1),(1,1)); hips(.045*k,-.105*k,4*k); [point(N+L+'Shoulder',Vector((s,.05,.05+.40*h))) for s,L in SIDES]
    r=rad(-20+94*h); arms((math.cos(r),-.18-.12*(1-h),math.sin(r)),(.02-.12*h,-.02,1),(0,-1,0))
def zottman(t):
    c=track(t,(0,1),(.16,1),(.54,0),(.66,0),(.96,1),(1,1)); w=track(t,(0,0),(.16,math.pi*.94),(.54,math.pi*.94),(.66,0),(1,0)); r=rad(12+108*c)
    sup=Vector((0,-math.cos(r),math.sin(r))); arms((.36-.16*c,-.04-.10*c,-1),(.31-.19*c,-math.sin(r),-math.cos(r)),sup*math.cos(w)+Vector((-1,0,0))*math.sin(w))
def clean(t):
    h=track(t,(0,0),(.16,0),(.42,1),(.50,1),(.63,0),(1,0)); k=track(t,(0,0),(.62,0),(.74,1),(.90,0),(1,0)); hips(.21*h+.05*k,-.085*h-.10*k,58*h+5*k); turn(N+'Neck',X(-22*h))
    q=rad(track(t,(0,160),(.10,160),(.28,24),(.42,0),(.58,0),(.67,34),(.77,160),(1,160)))
    for s,L in SIDES:
        rack,high,hang=Vector((s*.05,-.207,.052)),Vector((s*.095,-.21,-.30)),Vector((s*.10,-.055,-.545)); low=Vector((s*.075,-.02,-.555)); g=SH(L)+track(t,(0,rack),(.10,rack),(.20,high),(.29,hang),(.42,low),(.50,low),(.60,hang),(.68,high),(.77,rack),(1,rack))
        pole=track(t,(0,Vector((s*.35,-.25,-1))),(.10,Vector((s*.35,-.25,-1))),(.20,Vector((s,.35,.15))),(.68,Vector((s,.35,.15))),(.77,Vector((s*.35,-.25,-1))),(1,Vector((s*.35,-.25,-1)))); reach(L,g,(0,-math.sin(q),-math.cos(q)),(-s,0,0),pole); grip(L)
def snatch(t):
    h=track(t,(0,0),(.24,0),(.50,1),(.58,1),(.74,0),(1,0)); k=track(t,(0,0),(.76,0),(.86,1),(.98,0),(1,0)); hips(.245*h+.04*k,-.49*h-.07*k,70*h+3*k); turn(N+'Spine2',Yr(-7*h)); turn(N+'Neck',X(-26*h))
    point(N+'RightShoulder',Vector((-1,.05,.05+track(t,(0,.42),(.10,.42),(.24,0),(.78,0),(.88,.42),(1,.42))))); point(N+'LeftArm',(.42+.50*h,.10*h,-1)); point(N+'LeftForeArm',(.25+.35*h,-.12-.25*h,-1)); fingers('Left',(14,30,42),False)
    q=rad(track(t,(0,176),(.10,176),(.24,150),(.36,20),(.50,0),(.66,0),(.76,55),(.86,176),(1,176))); up,rack,hip,floor_=SH('Right')+Vector((-.03,-.02,.572)),Vector((-.32,-.15,1.45)),SH('Right')+Vector((-.03,-.15,-.50)),Vector((-.06,-.25,.073)); high=Vector((-.30,-.27,1.27))
    g=track(t,(0,up),(.10,up),(.24,rack),(.36,hip),(.50,floor_),(.58,floor_),(.68,hip),(.76,high),(.86,up-Vector((0,0,.07))),(.98,up),(1,up)); m=reach('Right',g,(0,-math.sin(q),-math.cos(q)),(0,math.cos(q),-math.sin(q)),(-1,.05,.12)); grip('Right'); return round(m)
def burpee(t):
    # (shoulder y, shoulder z, pitch): on the floor his shoulders stay above his hands
    st,sq,pl=Vector((.050,1.44,0)),Vector((-.30,.605,82)),Vector((-.35,.612,69)); b_=track(t,(0,pl),(.10,pl),(.24,sq),(.28,sq),(.46,st),(.56,st),(.74,sq),(.77,sq),(.90,pl),(1,pl))
    air=math.sin(math.pi*min(1,max(0,(t-.10)/.14)))+math.sin(math.pi*min(1,max(0,(t-.77)/.13))); pt=b_[2]+12*air; o_=X(pt)@Vector((0,.039,.535)); hips(b_[0]-o_.y-.011,b_[1]-o_.z-.905,pt); turn(N+'Neck',X(-pt*.38))
    w=track(t,(0,1),(.10,1),(.24,0),(.77,0),(.90,1),(1,1)); hop=math.sin(math.pi*w); heel=track(t,(0,60),(.10,60),(.24,24),(.40,0),(.60,0),(.74,24),(.77,24),(.90,60),(1,60))
    for s,L in SIDES: tiptoe(L,BALL[L]+Vector((-s*.10*w,.97*w,.09*hop)),heel); toes(L); knee(L,Vector((s*.34,-.55,.55)).lerp(Vector((s*.16,.2,-.6)),w))
    z=track(t,(0,0),(.28,0),(.44,1),(.58,1),(.74,0),(1,0)); m=0
    for s,L in SIDES:
        sh=SH(L); v=Vector((s*.25,-.36,.073))-sh; e=ease((v.length-.562)/.30); g=sh+(v.normalized()*min(v.length,.562)).lerp(Vector((s*(.115+.17*math.sin(math.pi*z)),-.03,-.545)),max(e,z)); g.z=max(g.z,.073); m=max(m,reach(L,g,(0,0,-1),(-s,0,0),(s*.5,1,0))); grip(L)
    return round(m)
SIDE=(-1,-.55,.12); LR='Left,Right'; BIG=((0,0,1.15),2.45); LC=((0,.36,.62),1.9); PC=((0,-.35,.7),2.0)
MOVES={'Split Squat':(split,LR,SIDE,'behind',(0,.3,.95),2.2),'Single-Leg Squat':(pistol,'Prop',SIDE,'sit',(0,.1,.95),2.1),'Single-Leg Deadlift':(oneleg,LR,SIDE),'Incline Row':(irow,LR,(-1,-.55,.25),'prone',*PC),'Incline Y-Raise':(yraise,LR,(-1,-.55,.25),'prone',*PC),
 'Tate Press':(tate,LR,(-.8,-1,.55),'flat',*LC),'Push Press':(pushpress,LR,(-.45,-1,.05),None,*BIG),'Zottman Curl':(zottman,LR,(-.45,-1,.08)),'Clean':(clean,LR,(-1,-.6,.12)),'One-Arm Snatch':(snatch,'Right',(-.8,-1,.10),None,*BIG),'Burpee':(burpee,LR,(-1,-.45,.18),None,(0,.2,.9),2.2)}
run(MOVES,'male-adv.blend','Split Squat',{'Push Press':60,'Zottman Curl':84,'Clean':72,'One-Arm Snatch':76,'Burpee':96})
