"""blender -b -P male_light.py -- <source.fbx> <work folder>
Light, floor-standing copy of the Meshy model, plus finger centre lines traced on the full mesh."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import json,heapq,numpy as np
src,W=sys.argv[sys.argv.index('--')+1:][:2]
reset(); bpy.ops.import_scene.fbx(filepath=src); o=next(x for x in bpy.context.scene.objects if x.type=='MESH'); o.name='Male'; o.data.name='Male'
bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
z0=min(v.co.z for v in o.data.vertices); o.data.transform(Matrix.Translation((0,0,-z0)))
m=o.modifiers.new('w','WELD'); m.merge_threshold=1e-6; bpy.ops.object.modifier_apply(modifier='w')
me=o.data; V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); Ed=np.empty(len(me.edges)*2,'i4'); me.edges.foreach_get('vertices',Ed); Ed=Ed.reshape(-1,2)
out={'height':float(V[:,2].max())}
for s,L in((1,'Left'),(-1,'Right')):   # +X is the character's left (he faces -Y)
    wr=np.array([s*.44,0,.99]); k=(V[:,0]*s>.40)&(V[:,2]<1.02)&(V[:,2]>.80); idx=np.flatnonzero(k); mp=-np.ones(len(V),'i4'); mp[idx]=range(len(idx)); P=V[idx]
    e=Ed[k[Ed].all(1)]; e=mp[e]; adj=[[] for _ in idx]
    for a,b in e: l=float(np.linalg.norm(P[a]-P[b])); adj[a].append((b,l)); adj[b].append((a,l))
    D=np.full(len(P),9.); h=[(0.,int(i)) for i in np.flatnonzero(P[:,2]>1.012)]
    for _,i in h: D[i]=0
    heapq.heapify(h)
    while h:
        dd,i=heapq.heappop(h)
        if dd>D[i]: continue
        for j,l in adj[i]:
            if dd+l<D[j]: D[j]=dd+l; heapq.heappush(h,(dd+l,j))
    ok=D<9; tips=[]
    for i in np.argsort(-np.where(ok,D,-1)):   # furthest points, one per finger
        if len(tips)==4: break
        # separate finger: walking back from the tip must not reach an earlier tip within 3 cm of depth
        seen={int(i)}; st=[int(i)]; lim=D[i]-.028; hit=False
        while st:
            x=st.pop()
            if x in tips: hit=True; break
            for j,_ in adj[x]:
                if j not in seen and D[j]>lim: seen.add(j); st.append(j)
        if not hit: tips.append(int(i))
    F=[]
    for t in tips:   # centre line: centroid of the tip's connected ring at each depth
        line=[P[t].tolist()]; web=None; r0=None
        for step in range(1,60):
            hi=D[t]-step*.003; reg={t}; st=[t]
            while st:
                x=st.pop()
                for j,_ in adj[x]:
                    if j not in reg and D[j]>hi: reg.add(j); st.append(j)
            if any(u in reg for u in tips if u!=t): web=step*.003; break
            ring=[x for x in reg if D[x]<hi+.003]; c=P[ring]; line.append(((c.min(0)+c.max(0))/2).tolist())
        F.append({'tip':P[t].tolist(),'free':web,'line':line})
    out[L]=F; print(L,[(np.round(f['tip'],3).tolist(),f['free'],len(f['line'])) for f in F])
# spend the triangles where they show: hands and head keep more. Thinned one region at a time.
def thin(test,goal):
    me=o.data; V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); k=test(V)
    F=np.empty(len(me.polygons)*3,'i4'); me.polygons.foreach_get('vertices',F); fk=k[F.reshape(-1,3)].all(1); E=np.empty(len(me.edges)*2,'i4'); me.edges.foreach_get('vertices',E)
    me.vertices.foreach_set('select',k); me.edges.foreach_set('select',k[E.reshape(-1,2)].all(1)); me.polygons.foreach_set('select',fk); me.update()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.decimate(ratio=goal/fk.sum()); bpy.ops.object.mode_set(mode='OBJECT'); print('THIN',fk.sum(),'->',goal,'total',len(o.data.polygons))
isH=lambda V:(abs(V[:,0])>.40)&(V[:,2]<1.02)&(V[:,2]>.8); isF=lambda V:V[:,2]>1.62
bpy.context.tool_settings.mesh_select_mode=(True,False,False)
thin(isH,8000); thin(isF,11000); thin(lambda V:~isH(V)&~isF(V),27000)
for p in o.data.polygons: p.use_smooth=True
for i in bpy.data.images: print('IMG',i.name,i.size[:]); i.scale(2048,2048); i.pack()
o.vertex_groups.clear(); print('HAND VERTS',sum(abs(v.co.x)>.40 and .8<v.co.z<1.02 for v in o.data.vertices),'HEAD',sum(v.co.z>1.6 for v in o.data.vertices))
json.dump(out,open(os.path.join(W,'fingers.json'),'w')); print('LIGHT',len(o.data.vertices),len(o.data.polygons)); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(W,'light.blend'))
