"""blender -b male-floor.blend (or male-mid.blend) -P check_floor.py -- "<action>|<action>"
Measures each loop: do the feet stay put, is anything under the floor, does a dumbbell pass through him or the other one, does anything pass through the bench."""
import sys,bpy,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
N='mixamorig:'; sc=bpy.context.scene; o=bpy.data.objects['Male']; A=bpy.data.objects['Male rig']; P=A.pose.bones; dg=bpy.context.evaluated_depsgraph_get
wt={g.index:g.name.replace(N,'') for g in o.vertex_groups}; main=[wt[max(v.groups,key=lambda g:g.weight).group] for v in o.data.vertices]
def inside(bv,p):
    for d in(Vector((.31,.87,.38)),Vector((-.71,.2,.67)),Vector((.1,-.6,.79))):
        d=d.normalized(); q=p.copy(); n=0
        while n<60:
            h=bv.ray_cast(q,d)
            if h[0] is None: break
            n+=1; q=h[0]+d*1e-5
        if n%2==0: return False
    return True
for nm in sys.argv[-1].split('|'):
    act=bpy.data.actions[nm]; A.animation_data.action=act; A.animation_data.action_slot=act.slots[0]; which=act['dumbbells'].split(','); worst={}; toes=[]; parts=[]
    for n in('Left','Right','Prop'):
        for x in bpy.data.objects['Dumbbell '+n].children_recursive: x.hide_viewport=n not in which; parts+=[(n,x)] if n in which and x.type=='MESH' else []
    bb=[]
    for c_ in bpy.data.collections:
        if c_.name.startswith('Bench '): c_.hide_viewport=c_.name!='Bench '+act.get('bench','')
    bpy.context.view_layer.update()
    if act.get('bench'):
        for x in bpy.data.collections['Bench '+act['bench']].objects:
            if x.type=='MESH': C=np.array([x.matrix_world@v.co for v in x.data.vertices]); bb.append((x.name.split('.')[0],BVHTree.FromObject(x,dg()),x.matrix_world.inverted(),C.min(0),C.max(0)))
    def bump(k,mm,f):
        if mm>worst.get(k,(0,0))[0]: worst[k]=(round(mm,1),f)
    for f in range(1,act.get('frames',31)+1,3):
        sc.frame_set(f); ev=o.evaluated_get(dg()); c=np.empty(len(ev.data.vertices)*3); ev.data.vertices.foreach_get('co',c); low=c[2::3].argmin(); bump(main[low]+' below floor',-1000*c[2::3][low],f); toes.append([P[N+L+'ToeBase'].matrix.translation.copy() for L in('Left','Right')])
        bv=BVHTree.FromObject(o,dg()); fv=[p.vertices[0] for p in ev.data.polygons]; pts={}
        for n,x in parts:
            q=[x.matrix_world@v.co for v in list(x.data.vertices)[::5]]; pts.setdefault(n,[]).extend(q)
            for p in q:
                h=bv.find_nearest(p)
                if h[0] and h[3]<.12 and inside(bv,p): bump(x.name.split('.')[0].split(' ')[0]+' in '+main[fv[h[2]]],h[3]*1000,f)
        C=c.reshape(-1,3); allp=[(main[i],C[i]) for i in range(0,len(C),2)]+[('dumbbell',np.array(q)) for n in pts for q in pts[n]]; AP=np.array([q for _,q in allp])
        for bn,bt,inv,lo,hi in bb:
            for i in np.flatnonzero(((AP>lo)&(AP<hi)).all(1))[::2]:
                l=inv@Vector(AP[i])
                if inside(bt,l): bump(allp[i][0]+' in '+bn,bt.find_nearest(l)[3]*1000,f)
        for n in pts: bump('dumbbell below floor',-1000*min(q.z for q in pts[n]),f)
        if len(which)==2:
            a_,b_=(np.array(pts[n]) for n in which); d=np.sqrt(((a_[::4,None]-b_[None,::4])**2).sum(-1)).min()*1000
            if d<15: bump('dumbbells closer than 15 mm',15-d,f)
    print('CHECK',nm,'| ball of foot moves mm, left right',[round(1000*max((r[i]-toes[0][i]).length for r in toes),1) for i in(0,1)],'|',{k:v for k,v in sorted(worst.items(),key=lambda z:-z[1][0]) if v[0]>2})
