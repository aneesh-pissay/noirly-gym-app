import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
def pad(name,L,W,T,m,seam,coll,r=.045,taper=0):
    """upholstered pad: rounded outline in XY, two layers with a piping seam"""
    def outline(ins):
        pts=[]
        for cx,cy,a0 in((L-r,W/2-r,0),(r,W/2-r-taper,90),(r,-W/2+r+taper,180),(L-r,-W/2+r,270)):
            for k in range(13):
                a=math.radians(a0+k*7.5); pts.append((cx+(r-ins)*math.cos(a),cy+(r-ins)*math.sin(a)))
        return pts
    prof=[(.02,0),(.006,.001),(0,.007),(0,.017),(.0045,.019),(0,.021),(0,T-.012),(.002,T-.006),(.006,T-.002),(.013,T),(.03,T+.0015)]
    bm=bmesh.new(); rings=[[bm.verts.new((x,y,z)) for x,y in outline(i)] for i,z in prof]
    for A,B in zip(rings,rings[1:]):
        for i in range(len(A)): j=(i+1)%len(A); bm.faces.new((A[i],A[j],B[j],B[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return obj(name,bm,m,coll)
def cyl(name,p,q,r,m,coll,bw=.003):
    p,q=Vector(p),Vector(q); L=(q-p).length; o=lathe(name,fillet([(0,0),(0,r,bw),(L,r,bw),(L,0)]),m,coll,seg=48)
    o.matrix_world=Matrix.Translation(p)@(q-p).to_track_quat('X','Z').to_matrix().to_4x4(); o.modifiers.new('S','EDGE_SPLIT').split_angle=math.radians(50); return o
def beam(name,p,q,w,h,m,coll):
    """box section from p to q in the XZ plane, w across Y"""
    p,q=Vector((p[0],p[1])),Vector((q[0],q[1])); d=(q-p).normalized(); n=Vector((-d.y,d.x))*h/2
    return prism(name,[p-n,q-n,q+n,p+n],-w/2,w/2,m,coll,.004)
def crossbar(nm,x,met,cap,coll):
    """floor bar with two flared rubber feet"""
    P=[prism(nm+' bar',[(x-.032,.022),(x+.032,.022),(x+.032,.082),(x-.032,.082)],-.23,.23,met,coll,.005)]
    for s in(-1,1):
        bm=bmesh.new()
        def ring(z,ix,y0,y1): return [bm.verts.new((x+a*ix,s*b,z)) for a,b in((-1,y0),(1,y0),(1,y1),(-1,y1))]
        r=[ring(0,.05,.19,.30),ring(.022,.05,.19,.30),ring(.094,.037,.195,.275)]
        for a,b in zip(r,r[1:]):
            for i in range(4): bm.faces.new((a[i],a[(i+1)%4],b[(i+1)%4],b[i]))
        bm.faces.new(r[0]); bm.faces.new(r[-1]); P.append(bevel(obj(f'{nm} foot {"LR"[s>0]}',bm,cap,coll),.007,4))
    return P
def rollers(rx,rz,met,foam,coll,r=.062):
    P=[cyl('Roller axle',(rx,-.21,rz),(rx,.21,rz),.022,met,coll)]
    for s in(-1,1): P+=[cyl(f'Roller foam {s}',(rx,s*.035,rz),(rx,s*.205,rz),r,foam,coll,.014),cyl(f'Roller cap {s}',(rx,s*.2,rz),(rx,s*.212,rz),.031,met,coll,.005)]
    return P
def group(P,coll):
    e=bpy.data.objects.new('Bench',None); (coll or bpy.context.scene.collection).objects.link(e)
    for o in P: o.parent=e
    return e
def mats(): return (mat('Vinyl','37343a',.4,0,.25,260),mat('Powder-coated steel','353136',.62,0,.06,900),mat('Foam','363237',.95,0,.9,700),mat('Rubber feet','353136',.55),mat('Bolt','aaa7a5',.3,1))
def build_decline(coll=None,tilt=15,top=.64,L=1.28,roller=(-.228,.385)):
    """decline bench in the same style: knees over the high end, feet under the rollers"""
    vin,met,foam,cap,bolt=mats(); a=math.radians(tilt); z0=top-.0815
    def B(u,v): return (u*math.cos(a)+v*math.sin(a),z0-u*math.sin(a)+v*math.cos(a))
    d=pad('Back pad',L,.32,.08,vin,None,coll); d.location=(0,0,z0); d.rotation_euler.y=a; P=[d]
    P+=[beam('Back rail',B(.05,-.018),B(L-.10,-.018),.06,.036,met,coll)]
    P+=crossbar('Front',.12,met,cap,coll)+crossbar('Rear',1.08,met,cap,coll)
    P+=[beam('Front post',(.12,.08),B(.14,-.03),.062,.07,met,coll),beam('Rear post',(1.08,.08),B(1.09,-.03),.062,.06,met,coll),beam('Floor beam',(.12,.055),(1.08,.055),.05,.045,met,coll)]
    P+=[beam('Roller arm',(.12,.27),(roller[0],roller[1]),.044,.044,met,coll)]+rollers(*roller,met,foam,coll,.052)
    for s in(-1,1):
        for x,z in((.12,.27),(.13,.44)): P.append(cyl(f'Bolt {x} {s}',(x,s*.027,z),(x,s*.039,z),.0115,bolt,coll))
    return group(P,coll)
def build(coll=None,angle=29,notch=4):
    vin=mat('Vinyl','37343a',.4,0,.25,260); met=mat('Powder-coated steel','353136',.42,0,.06,900); foam=mat('Foam','363237',.95,0,.9,700)
    cap=mat('Rubber feet','353136',.55); bolt=mat('Bolt','aaa7a5',.3,1); P=[]
    seat=pad('Seat pad',.35,.30,.085,vin,None,coll,taper=.012); seat.location=(0,0,.385); seat.rotation_euler.y=math.radians(-1); P.append(seat)
    H=Vector((.372,0,.393)); A=math.radians(angle)
    back=pad('Back pad',.80,.355,.08,vin,None,coll); back.location=H; back.rotation_euler.y=-A; P.append(back)
    def B(u,v): return (H.x+u*math.cos(A)-v*math.sin(A), H.z+u*math.sin(A)+v*math.cos(A))
    P.append(beam('Back rail',B(.02,-.016),B(.62,-.016),.05,.03,met,coll))
    # base: two cross bars with flared rubber feet
    for nm,x in(('Front',-.02),('Rear',1.075)):
        P.append(prism(nm+' bar',[(x-.032,.022),(x+.032,.022),(x+.032,.082),(x-.032,.082)],-.23,.23,met,coll,.005))
        for s in(-1,1):
            bm=bmesh.new(); 
            def ring(z,ix,y0,y1): return [bm.verts.new((x+a*ix,s*b,z)) for a,b in((-1,y0),(1,y0),(1,y1),(-1,y1))]
            r=[ring(0,.05,.19,.30),ring(.022,.05,.19,.30),ring(.094,.037,.195,.275)]
            for a,b in zip(r,r[1:]):
                for i in range(4): bm.faces.new((a[i],a[(i+1)%4],b[(i+1)%4],b[i]))
            bm.faces.new(r[0]); bm.faces.new(r[-1]); P.append(bevel(obj(f'{nm} foot {"LR"[s>0]}',bm,cap,coll),.007,4))
    P.append(beam('Front post',(-.02,.08),(.03,.39),.062,.075,met,coll))
    P.append(prism('Post plate',[(-.075,.08),(.04,.08),(.04,.088),(-.075,.088)],-.055,.055,met,coll,.002))
    # arched main beam: under the seat, then down to the rear bar
    top=[(.0,.383),(.16,.383),(.30,.380),(.42,.365),(.55,.335),(1.01,.135),(1.085,.088)]; low=[(1.075,.080),(.97,.080),(.53,.265),(.40,.305),(.30,.318),(.20,.312),(.12,.285),(.07,.25),(.03,.24)]
    P.append(prism('Main beam',top+low,-.03,.03,met,coll,.005))
    P.append(prism('Rear plate',[(.98,.082),(1.13,.082),(1.13,.089),(.98,.093)],-.06,.06,met,coll,.002))
    for s in(-1,1):
        P.append(prism(f'Seat bracket {s}',[(-.01,.345),(.05,.315),(.34,.33),(.34,.388),(-.01,.388)],s*.033-.003,s*.033+.003,met,coll,.0015))
        P.append(prism(f'Hinge plate {s}',[(.33,.34),(.46,.315),(.49,.35),(.46,.425),(.40,.405),(.33,.388)],s*.041-.003,s*.041+.003,met,coll,.0015))
        # ladder with hooked notches
        n=6; x0,x1=.53,.96; sl=(.135-.335)/(1.01-.55); zb=lambda x:.335+sl*(x-.55)
        poly=[(x0-.03,zb(x0-.03)-.02)]
        st=(x1-x0)/n
        for i in range(n):
            x=x0+i*st
            for dx,dz in((-.022,.012),(-.016,.052),(-.008,.060),(.012,.060),(.019,.053),(.016,.043),(.022,.022),(.034,.014),(.05,.017)): poly.append((x+dx,zb(x+dx)+dz))
        poly+=[(x1+.01,zb(x1)+.004),(x1+.01,zb(x1)-.02)]
        P.append(prism(f'Ladder {s}',poly,s*.030-.004,s*.030+.004,met,coll,.0012,2))
        for x,z in((.045,.362),(.085,.33),(.27,.36),(.425,.375)):
            y=s*(.045 if x>.4 else .037); P.append(cyl(f'Bolt {x} {s}',(x,y-s*.004,z),(x,y+s*.008,z),.0115,bolt,coll))
    # support strut resting in the ladder
    xs=.53+notch*(.43/6)+.032; zs=.335+sl*(xs-.55)+.034
    P.append(beam('Strut',B(.38,-.03),(xs,zs),.036,.032,met,coll)); P.append(cyl('Strut pin',(xs,-.075,zs),(xs,.075,zs),.013,met,coll))
    for s in(-1,1): P.append(cyl(f'Pin knob {s}',(xs,s*.055,zs),(xs,s*.085,zs),.019,met,coll,.004))
    # leg rollers
    rx,rz=-.082,.287
    P.append(cyl('Roller axle',(rx,-.21,rz),(rx,.21,rz),.022,met,coll))
    for s in(-1,1):
        P.append(cyl(f'Roller foam {s}',(rx,s*.035,rz),(rx,s*.205,rz),.062,foam,coll,.014)); P.append(cyl(f'Roller cap {s}',(rx,s*.2,rz),(rx,s*.212,rz),.031,met,coll,.005))
    e=bpy.data.objects.new('Bench',None); (coll or bpy.context.scene.collection).objects.link(e)
    for o in P: o.parent=e
    return e
if __name__=='__main__':
    reset(); e=build()
    stage((1536,1024),(-1.75,-2.6,1.25),(.52,0,.43),62,96)
    matched(-2.3549,.2152,4.1881,2.5024,.0237,.207,(.5,0,0))
    area('Key',(-.8,-1.6,3.6),(.5,0,.3),2,125); area('Rim',(2.6,1.2,2.6),(.5,0,.4),2,50)
    render(os.path.join(HERE,'preview-bench.png')); export(e,'bench.glb'); save('bench.blend')
