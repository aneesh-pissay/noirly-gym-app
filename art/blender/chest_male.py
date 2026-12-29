"""blender -b male-rigged.blend -P chest_male.py -- <work folder> [--final]
More chest exercises. Dev mode draws <work>/<OUT>.png (ONLY=a,b picks some); --final keys the loops and saves
male-chest.blend (check with check_floor.py, render with render_exercise.py)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pose_male import *
# t runs 0 to 1 and back; t=1 is the still picture
def press(sides,t,low=-14):
    for s,L in sides: point(N+L+'Shoulder',Vector((s,.10,.35*t-.02)))
    f=rad(low+(78-low)*t); c=math.cos(f)*math.sqrt(.5)
    for s,L in sides: arm(L,(c,-c,math.sin(f)),(.05-.13*t,0,1),(0,-1,0))
def floorpress(t): settle('floor',0,-90); bent(); press(SIDES,t)
def onebench(t):   # free hand on his stomach
    lie(); press(SIDES[1:],t); w=on('Spine1',(.07,FRONT(.07,1.12)-.032,1.12)); m=reach('Left',w,(-.85,-.5,-.05),(0,0,-1),(1,-.2,.05),'mc'); fingers('Left',(8,16,22),False); return round(m)
def pushup(t,top,low,up=0,by=.87):   # turns over his toes, hands stay put; t=1 is the bottom
    LEN=1.362 if up else 1.393
    sz=top+(low-top)*t; dz=sz-.07-up; line(by-math.sqrt(LEN*LEN-dz*dz),sz,93.5-math.degrees(math.asin(dz/LEN))); turn(N+'Neck',X(-6-10*(up>0))); m=[]
    for s,L in SIDES: toe(L,by,up); m.append(reach(L,(s*.255,by-LEN+.008,.054),(s*.04,-1,0),(0,0,-1),(s*.85,1,.15),'mc')); flat(L,(s*.04,-1,0),(-s,0,0))
    return [round(v) for v in m]
LOW=(-1,-.55,.28); SD=(-1,-.5,.22)
MOVES={'Floor Press':(floorpress,'Left,Right',LOW,None,(0,.05,.35),2.1),'Push-Up':(lambda t:pushup(t,.575,.225),'',SD,None,(0,.05,.35),2.1),'One-Arm Bench Press':(onebench,'Right',(-1,-.85,.42),'flat',(0,.36,.62),1.9),'Feet-Up Push-Up':(lambda t:pushup(t,.575,.255,TOP),'',SD,'feet',(0,.15,.4),2.3)}
run(MOVES,'male-chest.blend','Floor Press')
