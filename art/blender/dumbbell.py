import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
def build(coll=None):
    rub=mat('Rubber','3c383f',.5,0,.12,900); steel=mat('Brushed steel','cfc9c4',.36,1,.05,500)
    R=.09; L=.1135; T=.0215; parts=[]
    for s in(-1,1):
        # inner plate, with a seated recess around the collar
        a=L; p=[(a+.003,0),(a+.002,.0590),(a+.0002,.0598),(a,.0606),(a,R,.0045),(a+T,R,.002),(a+T,.075),(a+T,0)]
        b=a+T+.0012; q=[(b,0),(b,R-.0005,.002),(b+T+.002,R-.0005,.005),(b+T+.002,.0612),(b+T+.0018,.0604),(b+T,.0596),(b+T,0)]
        for nm,pr in(('inner',p),('outer',q)):
            parts.append(lathe(f'Plate {nm} {"LR"[s>0]}',[(s*x,r) for x,r in fillet(pr,8)],rub,coll))
        c=[(a-.012,0),(a-.012,.0305,.005),(a+.004,.0315,.001),(a+.004,0)]
        parts.append(lathe(f'Collar {"LR"[s>0]}',[(s*x,r) for x,r in fillet(c,8)],steel,coll))
    parts.append(lathe('Handle',[(-L,0),(-L,.0222),(L,.0222),(L,0)],steel,coll))
    e=bpy.data.objects.new('Dumbbell',None); (coll or bpy.context.scene.collection).objects.link(e)
    for o in parts:
        o.parent=e
        for poly in o.data.polygons: poly.use_smooth=True
        o.modifiers.new('Sharp','EDGE_SPLIT').split_angle=math.radians(50)
    return e
if __name__=='__main__':
    reset(); e=build(); e.location.z=.09
    stage((1536,1024),(-.42,-.72,.42),(0.0,0,.083),70,96)
    matched(-2.2055,.2088,1.5117,3.2017,.017,-.0286,(0,0,.09))
    area('Key',(-.3,-.5,1.4),(0,0,.09),1.0,17); area('Rim',(.8,.3,.9),(0,0,.09),1,7)
    render(os.path.join(HERE,'preview-dumbbell.png')); export(e,'dumbbell.glb'); save('dumbbell.blend')
