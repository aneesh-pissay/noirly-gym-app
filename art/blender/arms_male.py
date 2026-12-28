"""blender -b male-rigged.blend -P arms_male.py -- <work folder> [--final]
More arm exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-arms.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# t runs 0 to 1 and back; t=1 is the still picture
def hang(L): arm(L,(.30,-.03,-1),(.16,-.06,-1),(-1,0,0))
def onhip():   # left hand on his hip
    w=on('Hips',(.205,-.035,1.045)); m=reach('Left',w,(-.55,-.75,-.25),(-1,.35,-.1),(1,.75,.1),'mc'); fingers('Left',(10,30,45),False); return round(m)
def stand(target,pitch,y,w,toe=0,only=None):
    """leans him so that his shoulders (or one of them) land on target, feet w to each side at y"""
    hips(0,0,pitch); upd(); c=SH(only) if only else (SH('Left')+SH('Right'))/2; q=P[N+'Hips'].matrix.translation+Vector(target)-c; place(N+'Hips',q,X(pitch)@HR)
    for s,L in SIDES: foot(L,(s*w,y,FA[L].z),Matrix.Rotation(rad(s*toe),3,'Z')); knee(L,(s*(w+.10),y-.9,.6))
def cross(t):   # right hand goes to the left shoulder
    hang('Left'); r=rad(10+122*t); arm('Right',(.30-.20*t,-.05-.60*t**.7,-1),(.17-1.00*t**1.8,-math.sin(r),-math.cos(r)),(-1,1.0*t,-.5*t))
def closegrip(t):
    lie(); [point(N+L+'Shoulder',Vector((s,.10,.10+.15*t))) for s,L in SIDES]; m=[]
    for s,L in SIDES: h=SH(L); g=Vector((s*.078,h.y-.20,h.z+.232)).lerp(Vector((s*.078,h.y-.04,h.z+.555)),t); m.append(reach(L,g,(-s*.12*(1-t),.10*(1-t),1),(-s,0,0),(s*.55,-1,-.35))); grip(L)
    return [round(v) for v in m]
def revcurl(t): r=rad(28+92*t); arms((.16+.06*t,-.50+.34*t,-1),(.02,-math.sin(r),-math.cos(r)),(0,math.cos(r),-math.sin(r)))
SL=rad(55); PT=Vector((0,PREACH+.765,1.094)); DN=Vector((0,-math.cos(SL),-math.sin(SL))); PU=Vector((0,-math.sin(SL),math.cos(SL)))   # top edge of the raised pad, down along it, out of it
def preacher(t):
    stand((-.12,.047,1.198),24,.20,.38,8,'Right'); turn(N+'Neck',X(-12)); m=onhip(); h=SH('Right'); u=G['Right']['up']
    k=PT+PU*.080-h; k.x=0; b=k.dot(DN); d=-b+math.sqrt(max(0,b*b-k.dot(k)+u*u)); e=h+k+DN*d
    r=rad(math.degrees(math.pi/2-SL)+10+108*t); f=(0,-math.sin(r),-math.cos(r)); point(N+'RightArm',e-h); point(N+'RightForeArm',f); hand('Right',f,(0,-math.cos(r),math.sin(r))); grip('Right'); return m
def oneext(t):
    point(N+'RightShoulder',Vector((-1,.05,.55))); e=rad(12+116*t); m=onhip(); arm('Right',(.10,-.06,1),(-.05,math.sin(e),math.cos(e)),(0,-math.cos(e),math.sin(e))); return m
def dip(t):
    z=1.022-.200*t; hy=.205; stand((0,.095-.045*t,z),0,-.50,.12); m=[]
    for s,L in SIDES: m.append(reach(L,(s*.235,hy,TOP+.040),(0,-1,-.12),(0,-.12,-1),(s*.25,1,.1),'mc')); fingers(L,(24,62,60),False); [point(f'{N}{L}HandThumb{i}',(-s*.8,-.75,(.6,.15,.05)[i-1])) for i in(1,2,3)]
    turn(N+'Neck',X(-4)); return [round(v) for v in m]
def revwrist(t):
    place(N+'Hips',Vector((0,.12,.36)),X(33.5)@HR); [turn(N+n,X(5)) for n in('Spine','Spine1','Spine2')]; turn(N+'Neck',X(4))
    for s,L in SIDES: foot(L,(s*.15,.36,.075),X(150)); knee(L,(s*.24,-.7,-.4))
    c=rad(46-84*t)
    for s,L in SIDES: bones(L,(s*.185,-.285,TOP+.052),(s*.175,-.53,TOP+.045)); hand(L,(0,-math.cos(c),-math.sin(c)),(0,math.sin(c),-math.cos(c))); grip(L)
def spider(t): prone(); q=rad(6+116*t); arms((.24,-.02,-1),(.20-.14*t,-math.sin(q),-math.cos(q)),(0,-math.cos(q),math.sin(q)))
LR='Left,Right'; FR=(-.6,-1,.10)
MOVES={'Cross-Body Curl':(cross,LR,FR),'Close-Grip Press':(closegrip,LR,(-1,-.85,.42),'flat',(0,.36,.62),1.9),'Reverse Curl':(revcurl,LR,FR),'Preacher Curl':(preacher,'Right',(-1,-.7,.25),'preacher',(0,-.2,.85),2.2),'One-Arm Extension':(oneext,'Right',(-1,.28,.10),None,(0,0,1.15),2.45),
 'Bench Dip':(dip,'',(-1,-.6,.22),'dip',(0,0,.6),1.9),'Reverse Wrist Curl':(revwrist,LR,(-1,-.8,.40),'wrist',(0,-.1,.55),1.8),'Spider Curl':(spider,LR,(-1,-.55,.25),'prone',(0,-.35,.7),2.0)}
run(MOVES,'male-arms.blend','Cross-Body Curl')
