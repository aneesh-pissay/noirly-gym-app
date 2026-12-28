"""blender -b -P character.py -- male|female [--final]
Sculpts a character as a volume: outline and front relief are measured from refs/<who>.webp, depth comes
from the tables below. The picture colours the front; the back is painted here.
Needs scipy, scikit-image and pillow on PYLIB (pip install --target)."""
import sys,os; sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.environ['PYLIB']]
from common import *
import numpy as np, PIL.Image as PI
from scipy import ndimage as ni
from skimage import measure
who=sys.argv[sys.argv.index('--')+1]; FINAL='--final' in sys.argv; male=who=='male'
if male:
    TOP,SOLE,CX,H=24,1494,512,1.80; EYE,TIP,MOUTH,CHIN,NAPE,HAIRMAX=152,187,209,240,205,185; EX=30
    # row: front depth, back depth (metres) of the trunk
    TR=[(236,.050,.066),(270,.056,.075),(300,.075,.095),(340,.105,.115),(390,.122,.122),(450,.115,.118),(520,.102,.108),(600,.094,.098),(650,.098,.104),(720,.106,.122),(800,.104,.125),(880,.092,.105)]
    FB=[(74,385,58,48,.012),(128,1052,22,26,.007),(118,930,34,60,.010)]
    BB=[(48,300,42,34,.012),(98,372,36,36,.012),(88,455,38,55,.012),(27,580,15,60,.008),(64,765,46,46,.026),(140,1110,34,58,.020),(112,960,30,60,.008)]
    GR=[(0,470,9,140,-.013),(0,790,6,38,-.022)]
    ANK=1372
else:
    TOP,SOLE,CX,H=18,1496,514,1.70; EYE,TIP,MOUTH,CHIN,NAPE,HAIRMAX=174,208,228,256,190,245; EX=30
    TR=[(252,.044,.058),(285,.050,.066),(320,.072,.085),(370,.090,.098),(430,.094,.100),(500,.084,.090),(560,.078,.082),(620,.088,.096),(700,.100,.122),(780,.100,.122),(860,.090,.100)]
    FB=[(54,425,38,40,.040),(118,1040,20,26,.006),(100,900,36,60,.008)]
    BB=[(40,320,32,30,.007),(72,385,30,34,.008),(62,460,30,45,.006),(22,560,12,50,.006),(68,700,50,52,.015),(132,1110,32,58,.017),(100,930,30,60,.006)]
    GR=[(0,460,8,120,-.009),(0,730,6,38,-.022)]
    ANK=1378
s=H/(SOLE-TOP)
im=np.array(PI.open(os.path.join(HERE,'refs',who+'.webp')).convert('RGB')).astype('f4'); HH,WW=im.shape[:2]
yy,xx=np.mgrid[:HH,:WW].astype('f4'); G=ni.gaussian_filter
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def tab(rows,col): return np.interp(yy[:,0],[r[0] for r in rows],[r[col] for r in rows])[:,None]
# ---- masks
m=(im.max(2)-im.min(2)>22)|(im.max(2)<170); m[SOLE+2:]=0
lab,n=ni.label(m); m=lab==1+np.argmax(ni.sum(m,lab,range(1,n+1))); 
hol,n=ni.label(~m); big=ni.sum(~m,hol,range(1,n+1)); m=~np.isin(hol,[i+1 for i in range(n) if big[i]>60])
navy=m&(im[...,2]>=im[...,0]-6)
def comps(a,minsize):
    l,n=ni.label(a); z=ni.sum(a,l,range(1,n+1)); return np.isin(l,[i+1 for i in range(n) if z[i]>=minsize])
hair=comps(navy&(yy<HAIRMAX),900); hair=ni.binary_closing(hair,iterations=2)&(yy<HAIRMAX)
cloth=comps(navy&(yy>CHIN+20),4000); cloth=ni.binary_fill_holes(ni.binary_closing(cloth,iterations=3))&m
sk=(CHIN-TOP)/216; dx=xx-CX; EW=57*sk if male else 53*sk
earz=(np.abs(dx)>EW)&(yy>EYE-14*sk)&(yy<TIP+18*sk)&m&~hair
sd=lambda a:ni.distance_transform_edt(a)-ni.distance_transform_edt(~a)
dall=sd(m); m0=m; m=m&~earz; d=sd(m)
earv=(np.abs(dx)>EW-9)&(yy>EYE-16*sk)&(yy<TIP+20*sk)&m0&~(hair&(np.abs(dx)>EW)); de=sd(earv)
# ---- local half-width of whatever part each pixel belongs to
h2=m[::2,::2]; dt=ni.distance_transform_edt(h2); w=np.zeros_like(dt)
for r in np.unique(np.r_[np.arange(1,20),np.arange(20,dt.max(),2)]):
    w[ni.distance_transform_edt(~(dt>=r))<r]=r
mm=h2.astype('f4'); w=G(w*mm,5)/np.maximum(G(mm,5),1e-3); w=np.maximum(ni.zoom(w,2,order=1)[:HH,:WW]*2,np.maximum(d,3))
# ---- arms: the runs either side of the centre
arm=np.zeros((HH,WW),'f4'); gap=None
for r in range(CHIN,900):
    e=np.flatnonzero(np.diff(np.r_[0,m[r].astype(int),0])); runs=[(a,b) for a,b in zip(e[::2],e[1::2])]
    L=[b for a,b in runs if b<CX-60 and a<CX-125 and r<860]; Rr=[a for a,b in runs if a>CX+60 and b>CX+125 and r<860]
    mid=[(a,b) for a,b in runs if b>CX-60 and a<CX+60]
    if L and Rr and mid:
        g=((max(L)+mid[0][0])/2,(min(Rr)+mid[-1][1])/2)
        if gap is None: gap=(r,g)
        arm[r]=(xx[r]<g[0])|(xx[r]>g[1])
r0,g=gap; 
for r in range(CHIN+60,r0): arm[r]=(xx[r]<g[0]-(r0-r)*.12)|(xx[r]>g[1]+(r0-r)*.12)
arm=G(arm,14)
# ---- depth
wt=np.array([np.where((arm[r]<.3)&m[r],w[r],0).max() if m[r].any() else 1 for r in range(HH)]); wt=G(np.maximum(wt,8),6)[:,None]
trunk=ss(CHIN-6,CHIN+10,yy)*(1-ss(830 if male else 770,930 if male else 870,yy))
rel_w=np.minimum(1,w/wt)
hf=w*s*1.0; hb=w*s*1.0
hf=hf*(1-trunk)+trunk*tab(TR,1)*rel_w; hb=hb*(1-trunk)+trunk*tab(TR,2)*rel_w
hand=ss(690 if male else 670,720 if male else 700,yy)*arm; kh=1-hand*.5*ss(9,24,w)
hf=hf*(1-arm)+arm*w*s*kh; hb=hb*(1-arm)+arm*w*s*kh
# feet run forward from the ankle, flat on the floor
FT=[(ANK-60,.046,.050),(ANK-10,.052,.056),(ANK+25,.082,.060),(ANK+60,.128,.060),(ANK+90,.170,.058),(ANK+122,.186,.052)]
ft=ss(ANK-50,ANK+5,yy); fw=np.minimum(1,w/26); hf=hf*(1-ft)+ft*tab(FT,1)*fw; hb=hb*(1-ft)+ft*tab(FT,2)*fw
# head
jaw=CHIN-((np.abs(dx)/(56*sk))**2.4)*46*sk
face=G((yy<jaw).astype('f4'),1.6); headrow=1-ss(CHIN+2,CHIN+12,yy); bk=1-ss(CHIN+5,CHIN+60,yy)
hw=np.minimum(1,w/(58*sk)); PF=[(TOP,.060),(EYE-60,.088),(EYE-15,.095),(EYE+2,.092),(TIP,.093),(MOUTH,.094),(CHIN,.088)]
hf=np.where(yy<CHIN+14,hf*(1-face)+face*tab(PF,1)*hw,hf)
hb=hb*(1-bk)+bk*tab([(TOP,.066),(EYE-70,.092),(EYE-15,.099),(TIP-8,.088),(NAPE+12,.072),(NAPE+50,.064)],1)*(1 if male else .93)*np.minimum(1,w/tab([(NAPE-25,62*sk),(NAPE+15,48*sk),(CHIN+60,46*sk)],1))
YC=[(TOP,-.004),(CHIN-60,-.006),(CHIN,.004),(CHIN+40,.014),(340,.006),(420,0),(600,-.008),(720,.002),(880,.0),(1040,-.004),(1130,.010),(1300,.022),(ANK,.026),(SOLE,.026)]
yc=G(np.repeat(tab(YC,1),WW,1),(8,0))
def bump(L,sym=True):
    o=np.zeros((HH,WW),'f4')
    for x,y,a,b,h in L:
        for sg in((-1,1) if x else(1,)): o+=h*np.exp(-((dx-sg*x)/a)**2/2-((yy-y)/b)**2/2)
    return o
# ---- relief on the front, read from the picture's shading
Lum=im.mean(2)/255; core=d>4; N=lambda a,sg,k:G(a*k,sg)/np.maximum(G(k.astype('f4'),sg),1e-3)
bp=lambda k,a,b:(N(Lum,a,k.astype('f4'))-N(Lum,b,k.astype('f4')))*k
skin=core&~hair&~cloth&(yy>jaw+6)
rf=np.clip(bp(skin,2.5,16)*.055,-.007,.006)*(1-.4*hand)+np.clip(bp(core&cloth,2.5,16)*.05,-.005,.005)+np.clip(bp(core&hair,1.6,9)*.09,-.008,.008)
rf=G(rf,1.2)*(1-ft)+ft*np.clip(G(bp(skin,1.5,9),1)*.09,-.008,.008)
rf+=bump(FB)*(1-arm)+G(hair.astype('f4'),2)*.011+G(cloth.astype('f4'),1.5)*.004
def fb(x,y,a,b,h): return bump([(x*sk,y,a*sk,b*sk,h)])
nose=np.exp(-(dx/((5+5*ss(EYE,TIP,yy))*sk))**2/2)*ss(EYE-12,TIP,yy)**1.3*(1-ss(TIP+1,TIP+12*sk,yy))*(.017 if male else .0135)
rf+=(nose+fb(9,TIP+1,5,4,.005)+fb(EX,EYE+2,13,8,-.007)+fb(EX,EYE+1,9,6,.003)+fb(24,EYE-17,20,5,.003)+fb(0,MOUTH-3,12,3.5,.004)+fb(0,MOUTH+5,10,3.5,.005)+fb(0,MOUTH,14,1.3,-.002)+fb(0,CHIN-10,13,8,.006)+fb(32,TIP-3,13,12,.003))*face
rb=bump(BB+GR)*(1-arm)+G(cloth.astype('f4'),1.5)*.004
rng=np.random.default_rng(4); nz=G(rng.standard_normal((HH,WW)),(9,2.6)); nz/=nz.std(); edge=NAPE+3+5*nz-.0035*dx**2*(1 if male else -1.2); hback=(yy<edge)&m
rb+=G(hback.astype('f4'),4)*(.009+.0024*nz)
q=np.clip(d/w,-3,1); q=q*(2-q); q=np.where(d<0,2*d/w,q)
# ---- volume
st=2; sl=(slice(None,None,st),slice(70,954,st)); vox=s*st
Q,Hf,Hb,Yc,Rf,Rb=[a[sl].astype('f4') for a in(q,hf,hb,yc,rf,rb)]
ys=np.arange(-.27,.20,vox).astype('f4'); V=np.empty((Q.shape[0],len(ys),Q.shape[1]),'f4'); qp=np.clip(Q,0,1)
for j,y in enumerate(ys):
    t=y-Yc; fr=t<0; h=np.where(fr,Hf,Hb); u=np.where(fr,t+Rf*qp,t-Rb*qp); u=np.where(fr,np.minimum(u,0),np.maximum(u,0))
    V[:,j]=(Q*h*h-u*u)/(h+np.abs(u)+.004)
# heels: round the sole out behind the raised arch line
Z,X=np.mgrid[:V.shape[0],:V.shape[2]].astype('f4'); Zm=(SOLE-Z*st)*s; Xp=X*st+70
for sg in(-1,1):
    col=np.flatnonzero(m[ANK]&((np.arange(WW)-CX)*sg>0)); ax=col.mean()
    for j,y in enumerate(ys):
        e=(1-np.sqrt(((Xp-ax)*s/.030)**2+((y-.040)/.044)**2+((Zm-.036)/.036)**2))*.030; V[:,j]=np.maximum(V[:,j],e)
De=de[sl].astype('f4'); wx=np.maximum(ni.maximum_filter(de,(41,21)),4)[sl].astype('f4'); qe=np.clip(De/wx,-3,1); qe=np.where(qe<0,2*qe,qe*(2-qe))
bowl=(-G(np.where(earv,Lum,Lum[earv].mean()),4)+G(np.where(earv,Lum,Lum[earv].mean()),1))[sl]*.03
for j,y in enumerate(ys):   # ears sit a little behind the face, leaning back
    t=y-.006-(np.abs(X*st+70-CX)-EW)*s*.35-np.where(y<.01,-bowl,0); hE=.0105; V[:,j]=np.maximum(V[:,j],(qe*hE*hE-t*t)/(hE+np.abs(t)+.004))
V=G(V,.7); v,f,_,_=measure.marching_cubes(np.pad(V,1,constant_values=-.05),0.); v-=1
row=v[:,0]*st; px=v[:,2]*st+70; P=np.c_[(px-CX)*s,ys[0]+v[:,1]*vox,(SOLE-row)*s]
print('MESH',len(v),len(f),'arms from',gap,P.min(0),P.max(0))
# ---- colour: front keeps the picture, fading to plain class colour at the outline where it would smear
cls=np.where(hair,1,np.where(cloth,2,0)); ins=d>5
def near(lbl,ok): i=ni.distance_transform_edt(~ok,return_distances=False,return_indices=True); return lbl[i[0],i[1]]
cext=near(cls,(d>2.5)|(de>2.5)&earz)
def smooth(k,sg,base):
    o=np.zeros_like(im)
    for c in(0,1,2):
        kk=((base==c)&k).astype('f4'); den=G(kk,sg)
        if kk.sum()<10: continue
        mean=(im*kk[...,None]).sum((0,1))/kk.sum()
        o[cext==c]=(np.stack([(G(im[...,i]*kk,sg)+mean[i]*1e-3)/(den+1e-3) for i in range(3)],-1))[cext==c]
    return o
side=smooth(ins,9,cls); e=ss(2.5,np.minimum(13,.62*w),d)[...,None]; e=np.maximum(e,(ss(.5,3,de)*(np.abs(dx)>EW-3))[...,None]); front=im*e+side*(1-e)
# the strip that wraps round the head in front of the ear is plain skin, not smeared sideburn
sw=14 if male else 6; zs=(ss(EW-sw-3,EW-sw+3,np.abs(dx))*(np.abs(dx)<EW+1)*ss(EYE-8,EYE,yy)*(1-ss(CHIN-8,CHIN+4,yy)))[...,None]; ck=im[int(TIP):int(MOUTH),CX-46:CX-36].mean((0,1)); front=front*(1-zs)+ck*zs
# back: same outline, hair over the skull, plain skin shaded by the back relief
far=smooth(ins&((yy>CHIN+15)|hair),26,cls); bc=cext.copy()
navyh=np.median(im[hair&ins],0); hb2=G(((yy<edge)&~earz).astype('f4'),1.2)[...,None]
skinc=np.median(im[skin&(yy<500)],0); far=np.where((yy<CHIN+15)[...,None]&(cext==0)[...,None],skinc,far)
kit=im*e+side*(1-e)
if not male:   # plain high-necked back for the top
    t7=ss(462,476,yy)[...,None]; kit=side*(1-t7)+kit*t7; nk=(np.abs(dx)<64+0*yy)&(yy>352-.012*dx**2)&(yy<400)&(d>3); topc=np.median(im[cloth&ins&(yy<470)],0); cext=np.where(nk,2,cext)
    kit=topc*(1-t7)*(1-.06*ss(400,470,yy)[...,None])+kit*t7; lip=(np.abs(yy-352+.012*dx**2-3)<1.6)&(np.abs(dx)<62); kit=np.where(lip[...,None],topc*.72,kit)
b0=(690,800) if male else (668,770); wf=(1-ss(26,40,np.abs(dx)))*ss(b0[0]-6,b0[0]+4,yy)*(1-ss(b0[1]-10,b0[1]+4,yy)); wf=wf[...,None]
flat=np.stack([G(kit[...,i],(3,16)) for i in range(3)],-1); kit=kit*(1-wf)+flat*wf*(1-.12*np.exp(-(dx/1.6)**2)[...,None])
far=np.where((cext==2)[...,None],kit,far)
sh=rb*(1-hback)*(cls!=2); shade=1+np.clip((G(sh,3)-G(sh,22))*12,-.07,.05)
far=far*shade[...,None]; hs=smooth(hair&ins,12,np.where(hair,1,cls)); hs=np.where((hs.sum(2)>0)[...,None],hs,navyh); he=ss(2,30,d)[...,None]; hairc=(navyh*he+hs*(1-he))*(1+.15*he[...,0]*np.clip(nz,-1.8,1.8))[...,None]; far=far*(1-hb2)+hairc*hb2
eb=ss(1,12,d)[...,None]; back=far*eb+np.where((yy<NAPE)[...,None]&(hb2>.5),hairc,side)*(1-eb)
atlas=np.concatenate([front,back],1).clip(0,255).astype('u1'); tp=os.path.join(HERE,f'{who}-colour.png'); PI.fromarray(atlas).save(tp)
# ---- Blender mesh
reset(); me=bpy.data.meshes.new(who); me.from_pydata(P.tolist(),[],f[:,::-1].tolist()); o=bpy.data.objects.new(who.capitalize(),me); bpy.context.scene.collection.objects.link(o)
bpy.context.view_layer.objects.active=o; o.select_set(True)
c=o.modifiers.new('Smooth','CORRECTIVE_SMOOTH'); c.iterations=4; c.factor=.5; c.smooth_type='SIMPLE'; c.use_only_smooth=True
D=o.modifiers.new('Decimate','DECIMATE'); D.ratio=min(1,120000/len(f))
for mo in('Smooth','Decimate'): bpy.ops.object.modifier_apply(modifier=mo)
bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); isl=sorted(bmesh_islands(bm),key=len) if False else None; bm.to_mesh(me); bm.free()
uv=me.uv_layers.new(name='UVMap'); nl=len(me.loops); vi=np.empty(nl,'i4'); me.loops.foreach_get('vertex_index',vi); co_=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co',co_); co_=co_.reshape(-1,3)
fn=np.empty(len(me.polygons)*3,'f4'); me.polygons.foreach_get('normal',fn); lt=np.empty(len(me.polygons),'i4'); me.polygons.foreach_get('loop_total',lt); isb=np.repeat(fn.reshape(-1,3)[:,1]>0,lt)
p=co_[vi]; U=np.c_[((p[:,0]/s+CX+.5)/WW+isb)*.5,1-((SOLE-p[:,2]/s)+.5)/HH]; uv.data.foreach_set('uv',U.astype('f4').ravel())
me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); co_[:,2]-=co_[:,2].min(); me.vertices.foreach_set('co',co_.ravel()); me.update()
M=mat(who.capitalize()+' skin and kit','ffffff',.62); nt=M.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tp); t.image.pack(); B=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); nt.links.new(t.outputs[0],B.inputs['Base Color']); B.inputs['Specular IOR Level'].default_value=.25; me.materials.append(M)
print('FINAL FACES',len(me.polygons))
zc=(SOLE-768)*s; cam=stage((1024,1536),(0,-12,zc),(0,0,zc)); cam.data.type='ORTHO'; cam.data.ortho_scale=1536*s; cam.location.x=(512-CX)*s
bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.80
area('Key',(-1.4,-3.2,3.6),(0,0,1.0),2.6,34); area('Rim',(1.8,2.2,2.8),(0,0,1.1),2,26)
if FINAL: render(os.path.join(HERE,f'preview-{who}.png')); export(o,f'{who}.glb'); save(f'{who}.blend')
sc=bpy.context.scene; sc.render.resolution_percentage=60 if FINAL else 50; sc.cycles.samples=16; T=[]
for a in((40,90,180,220) if FINAL else (0,40,90,180)):
    r=math.radians(a-90); cam.location=(12*math.cos(r),12*math.sin(r),zc); aim(cam,(0,0,zc)); pth=os.path.join(bpy.app.tempdir,f'{a}.png'); render(pth)
    i=bpy.data.images.load(pth,check_existing=False); ww,hh=i.size; T.append(np.array(i.pixels[:],dtype='f4').reshape(hh,ww,4))
x=np.concatenate(T,1); T=[]; zh=(SOLE-(TOP+CHIN)/2)*s; cam.data.ortho_scale=.40; sc.render.resolution_y=1024
for a in (0,40,90,180):
    r=math.radians(a-90); cam.location=(12*math.cos(r),12*math.sin(r),zh); aim(cam,(0,0,zh)); pth=os.path.join(bpy.app.tempdir,f'h{a}.png'); render(pth)
    i=bpy.data.images.load(pth,check_existing=False); ww,hh=i.size; T.append(np.array(i.pixels[:],dtype='f4').reshape(hh,ww,4))
x=np.concatenate([np.concatenate(T,1),x],0); PI.fromarray((x[::-1,:,:3].clip(0,1)*255).astype('u1')).save(os.path.join(HERE,f'turnaround-{who}.png'))
