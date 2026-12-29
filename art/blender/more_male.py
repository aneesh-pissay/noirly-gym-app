"""blender -b male-rigged.blend -P more_male.py -- <work folder> [--final]
Twelve more strength exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some, TIMES=0,.1,.. picks the moments of a
full loop); --final keys the loops and saves male-more.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
Z3=lambda d:Matrix.Rotation(rad(d),3,'Z'); wave=lambda t:(1+math.cos(2*math.pi*t))/2; v3=lambda *c:Vector(c)
KZ=.062; TH=.327   # a knee rests on the floor KZ above it; length of the thigh
def hipat(pos,pitch,R=None):   # puts the middle of the two hip joints at pos
    R=R or X(pitch); place(N+'Hips',H0,R@HR); upd(); mid=(P[N+'LeftUpLeg'].matrix.translation+P[N+'RightUpLeg'].matrix.translation)/2; place(N+'Hips',H0+Vector(pos)-mid,R@HR)
def shin(L,y,x=.10):   # knee at (x,y) on the floor, shin and top of the foot flat behind it
    s=1 if L=='Left' else -1; foot(L,(s*x*.9,y+.425,.085),X(156)); knee(L,(s*x,y-.6,0))
def palm(L,x,y,f=(0,-1,0),pole=None):
    s=1 if L=='Left' else -1; m=reach(L,(x,y,.054),f,(0,0,-1),pole or (s*.35,1,.1),'mc'); flat(L,f,(-s,0,0)); return round(m)
def onhips():
    m=[]
    for s,L in SIDES: m.append(reach(L,on('Hips',(s*.205,-.035,1.045)),(-s*.55,-.75,-.25),(-s,.35,-.1),(s,.75,.1),'mc')); fingers(L,(10,30,45),False)
    return [round(v) for v in m]
def leanback(y=.38):   # sitting, open hands on the pad behind him
    m=[]
    for s,L in SIDES: f=(s*.25,-1,0); m.append(reach(L,(s*.125,y,TOP+.054),f,(0,0,-1),(s*.5,1,.1),'mc')); flat(L,f,(-s,0,0))
    return [round(v) for v in m]
# ---- there and back: t runs 0 to 1 and back; t=1 is the still picture
def kneepush(t):   # turns over his knees, hands stay put; t=1 is the bottom
    k0,s0=v3(0,.009,.543),v3(0,.05,1.44); d=s0-k0; z=.575-.32*t-KZ; al=math.degrees(math.acos(z/d.length)+math.atan2(d.y,d.z)); K=.42
    place(N+'Hips',v3(0,K,KZ+.022*t)+X(al)@(H0-k0),X(al)@HR); turn(N+'Neck',X(-14)); [shin(L,K) for _,L in SIDES]; m=[]
    for s,L in SIDES: f=(s*.04,-1,0); m.append(reach(L,(s*.255,K-.86,.054),f,(0,0,-1),(s*.85,1,.15),'mc')); flat(L,f,(-s,0,0))
    return [round(v) for v in m]
def revlunge(t):   # as the lunge with dumbbells, hands on his hips
    u=ease(t/.62); d=ease((t-.12)/.88); hips(.385*ease(t/.9),-.335*d,3*d)
    tiptoe('Left',BALL['Left']+v3(-.03*u,.80*u,.07*math.sin(math.pi*u)),52*u); toes('Left'); knee('Left',(.24,.10+.10*u,.45-.35*u)); knee('Right',(-.26,-.60,.60)); return onhips()
def birddog(t):   # right arm and left leg reach out
    e=ease(t); hipat((-.015*e,.30,KZ+TH),86); shin('Right',.30); turn(N+'Neck',X(-6)); leg('Left',2+88*e,88+4*e,66-22*e); m=[palm('Left',.17,-.24)]
    h=SH('Right'); lo=v3(-.17,-.24,.054)-h; al=rad(track(t,(0,0),(1,96))); d=v3(-.04*e,-math.sin(al),-math.cos(al)); d.normalize(); full=G['Right']['up']+G['Right']['fo']+.068; g=h+lo.lerp(d*full,min(1,e*1.0))-d*.05*math.sin(math.pi*e)
    f=v3(0,-1,0); m.append(round(reach('Right',g,f,v3(0,0,-1).lerp(v3(1,0,0),e),(-.5,.6,-.5),'mc'))); flat('Right',f,(1,0,0)); return m
def hydrant(t):   # on hands and knees, the bent right knee opens to the side
    hipat((.03*t,.30,KZ+TH),86,Yr(-7*t)@X(86)); shin('Left',.30); turn(N+'Neck',X(-6)); upd(); h=P[N+'RightUpLeg'].matrix.translation.copy(); q=rad(2+70*t); d=v3(-math.sin(q),-.05*t,-math.cos(q)).normalized(); k=h+d*TH; b=v3(0,1,.05).normalized()
    foot('Right',k+b*.425,Yr(math.degrees(q)*.9)@X(156-30*t)); knee('Right',k+(d-b*.8)*.6); return [palm(L,s*.17,-.24) for s,L in SIDES]
def legcurl(t):   # face down on the bench, a dumbbell between his feet
    settle('curl',-.20,90,z=.60,q=(0,0,TOP)); turn(N+'Neck',X(-6)); sh=100+62*t; u=D(sh)
    for s,L in SIDES: leg(L,90,sh,10,.10)
    upd(); c=(P['CTRL-FootLeft'].matrix.translation+P['CTRL-FootRight'].matrix.translation)/2+u*.050; x=v3(1,0,0); place('CTRL-Prop',c,Matrix((x,u,x.cross(u))).transposed())
    m=[]
    for s,L in SIDES: m.append(reach(L,(s*.226,-.96,.435),(0,-.75,-1),(-s,0,0),(s,.5,-.5),'mc')); fingers(L,(8,14,16),False); [point(f'{N}{L}HandThumb{i}',(s*.1,-1,-.1)) for i in(1,2,3)]
    return [round(v) for v in m]
def legext(t):   # sits on the end of the bench, a dumbbell between his feet
    hipat((0,.06,.580),-42); curl(3,3,3,24); sh=16-90*ease(t); u=D(sh)
    for s,L in SIDES: leg(L,-98,sh,-4,.10)
    upd(); c=(P['CTRL-FootLeft'].matrix.translation+P['CTRL-FootRight'].matrix.translation)/2+u*.050; x=v3(1,0,0); place('CTRL-Prop',c,Matrix((x,u,x.cross(u))).transposed()); return leanback()
def pike(t):   # hips high; t=1 is the bottom, his head between his hands
    hipat((0,-.075*t,.815-.055*t),134-5*t); turn(N+'Neck',X(-4-8*t)); m=[]
    for s,L in SIDES: tiptoe(L,(s*.12,.335,BALL[L].z),42); toes(L); knee(L,(s*.14,-.9,.1)); f=(-s*.10,-1,0); m.append(reach(L,(s*.24,-.79,.054),f,(0,0,-1),(s,.75,.35),'mc')); flat(L,f,(-s,0,0))
    return [round(v) for v in m]
def tibialis(t):   # sits, heels stay down, the front of the feet comes up
    hipat((0,.06,.580),-42); curl(3,3,3,24)
    for s,L in SIDES: heel=v3(s*.13,-.36,0); R=X(-38*t); r=v3(0,-.055,FA[L].z); foot(L,heel+R@r,R); toes(L); knee(L,(s*.13,-1.2,.8))
    return leanback()
# ---- full loops: t runs 0 to 1 once; t=0 is the still picture
def suitcase(t):   # farmer's walk with one dumbbell, shoulders level
    hips(.0,-.035+.012*math.cos(4*math.pi*(t-.05)),4); turn(N+'Neck',X(-4))
    for s,L in SIDES:
        p=(t+(0 if s>0 else .5))%1; st=.60
        if p<st: y=-.20+.42*p/st; z=0; th=34*ease((p-.38)/(st-.38))
        else: u=(p-st)/(1-st); y=.22-.42*ease(u); z=.055*math.sin(math.pi*u); th=34*(1-ease(u*1.1))
        tiptoe(L,BALL[L]+v3(-s*.04,y,z),th); toes(L); knee(L,(s*.17,-1,.55))
    w=math.sin(2*math.pi*t); h=SH('Right'); m=reach('Right',(-.298,h.y-.005-.04*w,h.z-.556),(0,-.03,-1),(1,0,0),(-.4,1,0)); grip('Right')
    point(N+'LeftArm',(.26,.05+.30*w,-1)); point(N+'LeftForeArm',(.14,-.18+.30*w,-1)); hand('Left',(.10,-.18+.30*w,-1),(-1,0,0)); fingers('Left',(16,32,40),False); return round(m)
def tilt(x,y):   # leans the upright body x degrees to his left and y degrees backwards
    k=math.hypot(x,y); return Matrix.Rotation(rad(k),3,Vector((-y,x,0))) if k>1e-4 else Matrix.Identity(3)
def up(q=176,out=0):   # right arm straight up with its dumbbell
    q=rad(q); m=reach('Right',SH('Right')+v3(-.03+out,-.02,.572),(0,-math.sin(q),-math.cos(q)),(0,math.cos(q),-math.sin(q)),(-1,.05,.12)); grip('Right'); return round(m)
def path(t,*k):   # smooth line through (time, value) points, without a stop at each
    n=len(k); i=next((i for i in range(n-2) if t<k[i+1][0]),n-2); (a_,x),(b_,y)=k[i],k[i+1]; h=b_-a_; u=min(1,max(0,(t-a_)/h)); S=lambda j:(k[j+1][1]-k[j-1][1])*(1/(k[j+1][0]-k[j-1][0])) if 0<j<n-1 else x*0
    p,q=S(i)*h,S(i+1)*h; return x*(2*u**3-3*u*u+1)+p*(u**3-2*u*u+u)+y*(3*u*u-2*u**3)+q*(u**3-u*u)
FOOTY=-.37; HAND=v3(.56,.34,.054)
def rise(k):
    """get-up: 0 flat on his back, .2 sat up on his left hand, .36 hips high, .56 left knee under him, .72 half kneeling, 1 standing"""
    j=path(k,(0,v3(0,.06,.164)),(.2,v3(0,.04,.150)),(.36,v3(-.03,.05,.34)),(.56,v3(-.02,.20,.408)),(.72,v3(0,.20,.404)),(.86,v3(0,-.08,.60)),(1,v3(0,-.40,.866)))
    l=path(k,(0,v3(0,90,0)),(.2,v3(24,42,0)),(.36,v3(30,46,0)),(.56,v3(50,16,0)),(.72,v3(0,-3,0)),(.86,v3(0,-16,0)),(1,v3(0,0,0))); hipat(j,0,tilt(l.x,l.y))
    foot('Right',(-.17,FOOTY,FA['Right'].z)); knee('Right',(-.26,-1.1,.9))
    b=path(k,(0,v3(.24,-.67,.10)),(.30,v3(.24,-.67,.10)),(.42,v3(.32,-.22,.19)),(.51,v3(.30,.28,.25)),(.60,v3(.10,.62,.115)),(.67,v3(.10,.61,.165)),(.74,v3(.10,.60,.185)),(.88,v3(.13,.16,.20)),(1,v3(.13,FOOTY,FA['Left'].z)))
    r=path(k,(0,-66),(.30,-66),(.42,20),(.51,90),(.60,156),(.74,88),(.88,40),(1,0)); foot('Left',b,X(r)); knee('Left',path(k,(0,v3(.3,-.4,2)),(.30,v3(.3,-.4,2)),(.44,v3(1.0,-.5,.45)),(.60,v3(.12,-.4,.0)),(.74,v3(.12,-.4,.0)),(1,v3(.17,-1.2,.6))))
    if k>.6: n=N+'LeftToeBase'; upd(); setrot(n,P[n].matrix.to_3x3().to_quaternion().slerp(a.bones[n].matrix_local.to_3x3().to_quaternion(),ease((k-.6)/.10)).to_matrix())
    turn(N+'Neck',X(path(k,(0,6),(.2,20),(.6,-8),(.75,-12),(1,-6))))
    h=SH('Left'); e=ease((k-.60)/.12); g=HAND.lerp(h+v3(.13,-.05,-.555),e)+v3(.10,0,.05)*math.sin(math.pi*e); m=[round(reach('Left',g,v3(.35,.6,0).lerp(v3(.05,-.1,-1),e) if e else (.35,.6,0),v3(0,0,-1).lerp(v3(-1,0,0),e),(.5,.9,.3),'mc'))]
    flat('Left',(.35,.6,0),(0,-1,0)) if e<.1 else fingers('Left',(14,30,40),False)
    return m+[up()]
def getup(t):   # the still picture is half way up; he stands up first, then goes all the way down
    # frames 47-63 = 47, 63-109 = 47-1 backwards, 183-215 = 183, 215-301 = 183-109 backwards: only 1-47 and 109-183 need rendering
    return rise(track(t*300,(0,.72),(6,.72),(46,1),(62,1),(102,.72),(108,.72),(182,0),(214,0),(288,.72),(300,.72)))
def windmill(t):
    u=wave(t); hips(.05*u,-.045-.015*u,0,-.115*u); turn(N+'Hips',tilt(44*u,-16*u)); [turn(N+n,tilt(11*u,-3*u)) for n in('Spine','Spine1','Spine2')]
    foot('Left',(.33,FA['Left'].y-.03,FA['Left'].z),Z3(38)); foot('Right',(-.30,FA['Right'].y,FA['Right'].z),Z3(20)); knee('Left',(.75,-1,.6)); knee('Right',(-.10,-1,.6))
    h=SH('Left'); g=h+v3(.11,-.04,-.545).lerp(v3(-.06,-.06,-.56),u); m=[round(reach('Left',g,(.02,-.10,-1),(-1,0,0),(.8,.6,0),'mc'))]; fingers('Left',(10,18,22),False); turn(N+'Neck',Matrix.Rotation(rad(-55*u),3,tilt(77*u,-25*u)@v3(0,0,1))); return m+[up()]
def manmaker(t):   # push-up, a row on each side, feet in, stand, press; the still picture is the first row
    p=(t+.215)%1; pl=v3(-.35,.612,69); lo=v3(-.437,.345,81); sq=v3(-.30,.605,82); st=v3(.05,1.44,0)
    b_=track(p,(0,pl),(.02,pl),(.08,lo),(.14,pl),(.42,pl),(.49,sq),(.51,sq),(.59,st),(.87,st),(.95,sq),(.96,sq),(1,pl)); j1=min(1,max(0,(p-.42)/.07)); j2=min(1,max(0,(p-.955)/.045)); air=math.sin(math.pi*j1)+math.sin(math.pi*j2)
    rr=track(p,(.14,0),(.21,1),(.23,1),(.29,0)) if .14<p<.29 else 0; rl=track(p,(.28,0),(.35,1),(.36,1),(.42,0)) if .28<p<.42 else 0; pt=b_.z+12*air; tw=rr-rl
    o_=X(pt)@v3(0,.039,.535); hips(b_.x-o_.y-.011,b_.y-o_.z-.905,pt,.035*tw); turn(N+'Neck',X(-pt*.38))
    w=1 if p<.42 else 1-ease(j1) if p<.6 else ease(j2); hop=math.sin(math.pi*w); heel=track(p,(0,60),(.42,60),(.49,24),(.51,24),(.57,0),(.88,0),(.95,24),(.96,24),(1,60))
    for s,L in SIDES: tiptoe(L,BALL[L]+v3(-s*(.10-.13)*w,.97*w,.09*hop),heel); toes(L); knee(L,v3(s*.34,-.55,.55).lerp(v3(s*.18,.2,-.6),w))
    if .59<p<.87:
        c=track(p,(.59,0),(.655,1),(.80,1),(.865,0),(.87,0)); q=track(p,(.66,0),(.71,1),(.74,1),(.79,0),(.87,0)) if p>.66 else 0
    else: c=q=0
    m=0
    if c>.999:
        a_=rad(160+16*q)
        for s,L in SIDES:
            upd(); n=N+L+'Shoulder'; d=P[n].matrix.to_3x3().col[1].normalized(); point(n,d.lerp(v3(s,.05,.45).normalized(),q))
            g=SH(L)+v3(s*.05,-.207,.052).lerp(v3(s*.02,-.02,.560),q)+v3(s*.03,-.03,0)*math.sin(math.pi*q); m=max(m,reach(L,g,(0,-math.sin(a_),-math.cos(a_)),(-s,0,0),v3(s*.35,-.25,-1).lerp(v3(s,-.55,-.2),min(1,q*1.4)))); grip(L)
        return round(m)
    z=track(p,(0,0),(.51,0),(.57,1),(.88,1),(.95,0),(1,0)); a_=rad(160*c)
    for s,L in SIDES:
        sh=SH(L); r=rr if s<0 else rl; v=v3(s*.25,-.36,.073)-sh; e=ease((v.length-.562)/.30); g=sh+(v.normalized()*min(v.length,.562)).lerp(v3(s*(.115+.17*math.sin(math.pi*z)),-.03,-.545),max(e,z)); g=g.lerp(v3(s*.255,-.10,.455),r)
        if c: g=sh+track(c,(0,v3(s*.115,-.03,-.545)),(.5,v3(s*.10,-.30,-.30)),(1,v3(s*.05,-.207,.052)))
        g.z=max(g.z,.073); m=max(m,reach(L,g,(0,-math.sin(a_),-math.cos(a_)),(-s,0,0),v3(s*.5,1,.25*r).lerp(v3(s*.35,-.05,-1),c))); grip(L)
    return round(m)
LR='Left,Right'; FL=((0,.10,.38),2.1); SIT=((0,-.05,.7),2.0)
MOVES={'Knee Push-Up':(kneepush,'',(-1,-.5,.22),None,(0,0,.38),2.0),'Reverse Lunge':(revlunge,'',(-1,-.5,.10)),'Bird Dog':(birddog,'',(-1,-.35,.16),None,(0,.10,.45),2.3),'Fire Hydrant':(hydrant,'',(-.55,-1,.35),None,*FL),
 'Leg Curl':(legcurl,'Prop',(-1,-.45,.30),'prone-flat',(0,-.25,.55),2.2),'Leg Extension':(legext,'Prop',(-1,-.7,.22),'end',*SIT),'Pike Push-Up':(pike,'',(-1,-.4,.15),None,(0,-.2,.5),2.1),'Tibialis Raise':(tibialis,'',(-1,-.7,.22),'end',*SIT),'Suitcase Carry':(suitcase,'Right',(-1,-.6,.10)),
 'Turkish Get-Up':(getup,'Right',(-.75,-1,.25),None,(0,0,1.0),2.5),'Windmill':(windmill,'Right',(-.3,-1,.08),None,(0,0,1.1),2.5),'Man Maker':(manmaker,LR,(-1,-.5,.18),None,(0,.1,1.0),2.6)}
if __name__=='__main__': run(MOVES,'male-more.blend','Knee Push-Up',{'Suitcase Carry':40,'Turkish Get-Up':300,'Windmill':108,'Man Maker':240})
