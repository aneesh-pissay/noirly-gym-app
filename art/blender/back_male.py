"""blender -b male-rigged.blend -P back_male.py -- <work folder> [--final]
More back exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-back.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# t runs 0 to 1 and back; t=1 is the still picture
def deadlift(t):   # knees and hips bend together, dumbbells travel beside his legs
    hips(.235*t,-.33*t,60*t); turn(N+'Spine2',X(3*t)); turn(N+'Neck',X(-24*t)); m=[]
    for s,L in SIDES: knee(L,(s*.26,-.9,.55)); g=Vector((s*.290,-.045,.875)).lerp(Vector((s*.362,SH(L).y+.02,SH(L).z-.550)),ease(t*1.8)); m.append(reach(L,g,(0,-.02,-1),(-s,0,0),(s*.4,1,0))); grip(L)
    return [round(v) for v in m]
FLOOR=[]
def superman(t):   # chest, arms and legs leave the floor, stomach stays
    def body(z,u):
        clear(); place(N+'Hips',Vector((0,.05,z)),X(90)@HR); [turn(N+n,X(-9*u)) for n in('Spine','Spine1','Spine2')]; turn(N+'Neck',X(-16-6*u))
        for s,L in SIDES: leg(L,86+19*u,86+23*u,62,.16); setrot(N+L+'ToeBase',P['CTRL-Foot'+L].matrix.to_3x3()@a.bones['CTRL-Foot'+L].matrix_local.to_3x3().inverted()@a.bones[N+L+'ToeBase'].matrix_local.to_3x3())
    if not FLOOR:
        z=.16; k=np.isin(main,('Hips','Spine','Spine1','Spine2','LeftUpLeg','RightUpLeg'))
        for _ in range(3): body(z,0); z-=mesh()[k][:,2].min()+.006
        FLOOR.append(z)
    body(FLOOR[0],t); m=[]
    for s,L in SIDES: h=SH(L); g=Vector((s*.27,h.y-.50,.062+.26*t)); f=(s*.06,-1,.10*t); m.append(reach(L,g,f,(0,0,-1),(s,.0,.45),'mc')); flat(L,f,(-s,0,0))
    return [round(v) for v in m]
def underrow(t):   # palms forward, elbows close, hands come to his waist
    hips(.17,-.10,54); turn(N+'Spine2',X(4)); turn(N+'Neck',X(-22)); m=[]
    for s,L in SIDES: h=SH(L); lo=Vector((s*.215,h.y-.01,h.z-.560)); hi=Vector((s*.318,h.y+.255,h.z-.225)); m.append(reach(L,lo.lerp(hi,t)+Vector((0,-.02,-.02))*math.sin(math.pi*t),(0,-.22*t,-1),(0,-1,.22*t),(s*.30,1,.45))); grip(L)
    return [round(v) for v in m]
def renegade(t):   # push-up position on the dumbbells, the right one comes to his waist
    line(-.44,.590,72.5); turn(N+'Neck',X(-6)); [toe(L,.87,0,75,.25) for _,L in SIDES]; lo=Vector((-.215,-.475,.0735)); m=[reach('Left',(.215,-.475,.0735),(0,0,-1),(-1,0,0),(.5,1,0))]; grip('Left')
    h=SH('Right'); hi=Vector((-.275,h.y+.245,h.z-.215)); m.append(reach('Right',lo.lerp(hi,t)+Vector((0,-.02,-.01))*math.sin(math.pi*t),(0,-.08*t,-1),(1,0,0),(-.35,1,.35))); grip('Right'); return [round(v) for v in m]
LR='Left,Right'; SD=(-1,-.5,.22)
MOVES={'Deadlift':(deadlift,LR,(-1,-.6,.12)),'Superman':(superman,'',(-1,-.6,.28),None,(0,-.05,.3),2.3),'Reverse-Grip Row':(underrow,LR,(-1,-.6,.14)),'Renegade Row':(renegade,LR,SD,None,(0,.05,.4),2.1)}
run(MOVES,'male-back.blend','Deadlift')
