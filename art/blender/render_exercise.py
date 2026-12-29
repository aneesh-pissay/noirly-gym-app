"""blender -b male-rigged.blend -P render_exercise.py -- "<action>" <out folder>
Transparent frames of one exercise loop. The second half of each loop mirrors the first, so only frames 1-31 are rendered."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
nm,out=sys.argv[-2:]
LOW=(-1,-.85,.42); CO=(-1,-.55,.28)
VIEW={'Biceps Curl':((-.75,-1,.12),.97,2.12),'Shoulder Press':((-.45,-1,.05),1.14,2.52),'Dumbbell Squat':((-1,-.8,.10),.97,2.12),
 # bench work: open male-bench.blend
 'Bench Press':(LOW,(0,.36,.62),1.72,'flat'),'Dumbbell Fly':(LOW,(0,.36,.62),1.86,'flat'),'Incline Press':(LOW,(0,.34,.78),1.86,'incline'),'Incline Fly':(LOW,(0,.34,.78),1.90,'incline'),'Decline Press':(LOW,(0,.42,.60),1.80,'decline'),'Decline Fly':(LOW,(0,.42,.60),1.92,'decline'),
 # on his feet: open male-floor.blend
 'Goblet Squat':((-.8,-1,.12),.97,2,'floor'),'Romanian Deadlift':((-1,-.55,.1),.97,2,'floor'),'Calf Raise':((-1,-.6,.08),.97,2,'floor'),'One-Arm Row':((-1,-.6,.14),.8,2,'floor'),'Shrug':((-.45,-1,.06),.97,2,'floor'),'Side Raise':((-.45,-1,.06),.97,2,'floor'),'Hammer Curl':((-.75,-1,.12),.97,2,'floor'),'Overhead Extension':((-1,.28,.10),1.1,2,'floor'),'Side Bend':((-.3,-1,.05),.97,2,'floor'),
 # intermediate: open male-mid.blend
 'Lunge':((-1,-.5,.10),.97,2,'floor'),'Step-Up':((-1,-.75,.18),1.1,2.5,'across'),'Bent-Over Row':((-1,-.6,.14),.8,2,'floor'),'Front Raise':((-1,-.7,.10),.97,2,'floor'),'Rear Raise':((-.7,-1,.16),.8,2,'floor'),'Kickback':((-1,-.55,.12),.8,2,'floor'),
 'Pullover':(LOW,(0,.36,.62),1.8,'flat'),'Lying Extension':(LOW,(0,.36,.62),1.8,'flat'),'Arnold Press':((-.8,-1,.22),(0,.22,.86),2,'flat'),'Concentration Curl':((-.7,-1,.20),(0,.22,.72),2,'flat'),'Wrist Curl':((-1,-.8,.40),(0,0,.5),1.7,'wrist'),
 # advanced: open male-adv.blend
 'Split Squat':((-1,-.6,.14),.97,2,'behind'),'Single-Leg Squat':((-1,-.6,.14),.97,2,'sit'),'Single-Leg Deadlift':((-1,-.5,.12),.97,2,'floor'),'Incline Row':((-1,-.55,.25),.8,2,'prone'),'Incline Y-Raise':((-1,-.55,.25),.8,2,'prone'),'Push Press':((-.45,-1,.05),1.1,2.5,'floor'),'Zottman Curl':((-.45,-1,.08),.97,2,'floor'),
 'Tate Press':((-.8,-1,.55),(0,.36,.62),1.8,'flat'),'Clean':((-1,-.6,.12),.97,2,'floor'),'One-Arm Snatch':((-.8,-1,.10),1.1,2.5,'floor'),'Burpee':((-1,-.45,.18),.9,2,'floor'),
 # core: open male-core.blend
 'Crunch':(CO,.3,2,'floor'),'Reverse Crunch':(CO,.3,2,'floor'),'Plank':((-1,-.35,.2),.3,2,'floor'),'Dead Bug':(CO,.3,2,'floor'),'Russian Twist':((-.8,-1,.25),.4,2,'floor'),'Leg Raise':(CO,.4,2,'floor'),'Side Plank':((-.25,-1,.2),.3,2,'floor'),'Bicycle Crunch':(CO,.3,2,'floor'),
 'Mountain Climber':((-1,-.35,.2),.3,2,'floor'),'Decline Crunch':(CO,(0,.42,.6),1.9,'decline'),'Bench Leg Pull-In':(CO,(0,.3,.7),2,'flat'),'V-Up':(CO,.4,2,'floor'),
 # legs: open male-legs.blend
 'Glute Bridge':(CO,.4,2,'floor'),'Sumo Squat':((-.45,-1,.10),.97,2,'floor'),'Floor Split Squat':((-1,-.5,.10),.97,2,'floor'),'Seated Calf Raise':((-1,-.7,.20),(0,.2,.75),2,'flat'),'Hip Thrust':(CO,(0,.1,.45),2,'thrust'),'Front Squat':((-.8,-1,.10),.97,2,'floor'),
 'Side Lunge':((-.3,-1,.08),.97,2,'floor'),'Single-Leg Calf Raise':((-1,-.6,.08),.97,2,'floor'),'Kickstand Deadlift':((-1,-.5,.12),.97,2,'floor'),
 # arms: open male-arms.blend
 'Cross-Body Curl':((-.45,-1,.08),.97,2,'floor'),'Close-Grip Press':(LOW,(0,.36,.62),1.8,'flat'),'Reverse Curl':((-.6,-1,.10),.97,2,'floor'),'Preacher Curl':((-1,-.7,.25),(0,-.2,.85),2,'preacher'),'One-Arm Extension':((-1,.28,.10),1.1,2,'floor'),
 'Bench Dip':((-1,-.6,.22),(0,0,.6),2,'dip'),'Reverse Wrist Curl':((-1,-.8,.40),(0,0,.5),1.7,'wrist'),'Spider Curl':((-1,-.55,.25),.8,2,'prone'),
 # shoulders: open male-shoulders.blend
 'One-Arm Press':((-.6,-1,.08),1.1,2,'floor'),'Upright Row':((-.6,-1,.10),.97,2,'floor'),'External Rotation':((-.35,-1,.35),.3,2,'floor'),'Chest-Supported Rear Raise':((-.9,-1,.35),.8,2,'prone'),'Incline Side Raise':((-.35,-1,.2),(0,0,.7),2,'side'),'Cuban Press':((-.45,-1,.06),1.1,2,'floor'),
 # chest: open male-chest.blend
 'Floor Press':(CO,.35,2,'floor'),'Push-Up':((-1,-.5,.22),.3,2,'floor'),'One-Arm Bench Press':(LOW,(0,.36,.62),1.8,'flat'),'Feet-Up Push-Up':((-1,-.5,.22),(0,.15,.4),2,'feet'),
 # back: open male-back.blend
 'Deadlift':((-1,-.6,.12),.97,2,'floor'),'Superman':((-1,-.6,.28),.3,2,'floor'),'Reverse-Grip Row':((-1,-.6,.14),.8,2,'floor'),'Renegade Row':((-1,-.5,.22),.35,2,'floor'),
 # whole body: open male-whole.blend
 "Farmer's Walk":((-1,-.6,.10),.97,2,'floor'),'Thruster':((-.8,-1,.10),1.1,2.5,'floor'),'Dumbbell Swing':((-1,-.6,.12),.97,2,'floor'),'Clean and Press':((-1,-.6,.12),1.1,2.5,'floor'),
 # warm-up: open male-warm.blend
 'Jumping Jack':((-.3,-1,.06),1.1,2.5,'floor'),'High Knees':((-1,-.6,.10),.97,2,'floor'),'Arm Circles':((-.45,-1,.08),.97,2.1,'floor'),'Hip Circles':((-.45,-1,.10),.97,2,'floor'),
 'Cat-Camel':((-1,-.35,.16),.38,2,'floor'),'Thread the Needle':((.6,-1,.32),.40,2,'floor'),'Hip Flexor Stretch':((-1,-.4,.10),.65,2,'floor'),'Greatest Stretch':((-.55,-1,.25),.55,2.1,'floor'),
 # twelve more: open male-more.blend
 'Knee Push-Up':((-1,-.5,.22),.35,2,'floor'),'Reverse Lunge':((-1,-.5,.10),.97,2,'floor'),'Bird Dog':((-1,-.35,.16),.45,2,'floor'),'Fire Hydrant':((-.55,-1,.35),.38,2,'floor'),'Leg Curl':((-1,-.45,.30),(0,-.25,.55),2,'prone-flat'),'Leg Extension':((-1,-.7,.22),(0,0,.7),2,'end'),
 'Pike Push-Up':((-1,-.4,.15),.5,2,'floor'),'Tibialis Raise':((-1,-.7,.22),(0,0,.7),2,'end'),'Suitcase Carry':((-1,-.6,.10),.97,2,'floor'),'Turkish Get-Up':((-.75,-1,.25),1,2.5,'floor'),'Windmill':((-.3,-1,.08),1.1,2.5,'floor'),'Man Maker':((-1,-.5,.18),1,2.6,'floor'),
 'Seated Shoulder Press':((-.8,-1,.22),(0,.22,.86),2.05,'seated'),'Seated Curl':((-.8,-1,.22),(0,.22,.72),1.74,'seated'),'Incline Curl':((-1,-.75,.25),(0,.32,.70),1.72,'recline')}
frm,mid,scale,*kind=VIEW[nm]; mid=mid if isinstance(mid,tuple) else (0,0,mid)
for x in bpy.data.collections:
    if x.name.startswith('Bench '): x.hide_render=x.hide_viewport=x.name!='Bench '+(kind or [''])[0]
A=bpy.data.objects['Male rig']; act=bpy.data.actions[nm]; A.animation_data.action=act; A.animation_data.action_slot=act.slots[0]
for n in('Left','Right','Prop') if 'dumbbells' in act else ():
    for x in bpy.data.objects['Dumbbell '+n].children_recursive: x.hide_render=x.hide_viewport=n not in act['dumbbells'].split(',')
sc=bpy.context.scene; c=sc.camera; c.location=Vector(mid)+Vector(frm).normalized()*8; aim(c,mid); c.data.type='ORTHO'; c.data.ortho_scale=scale
if kind:   # fit the whole movement, bench and dumbbells into the square with a small margin
    c.rotation_mode='XYZ'; bpy.context.view_layer.update(); inv=c.matrix_world.inverted(); pts=[]
    for f in range(1,act.get('frames',31)+1,5):
        sc.frame_set(f); dg=bpy.context.evaluated_depsgraph_get()
        for x in sc.objects:
            if x.type!='MESH' or x.is_shadow_catcher or any(u.hide_render for u in x.users_collection) or x.hide_render: continue
            e=x.evaluated_get(dg); pts+=[(inv@e.matrix_world@v.co).to_2d() for v in list(e.data.vertices)[::7 if len(e.data.vertices)>2000 else 1]]
    lo=Vector((min(p.x for p in pts),min(p.y for p in pts))); hi=Vector((max(p.x for p in pts),max(p.y for p in pts))); m=(lo+hi)/2; c.location=c.matrix_world@Vector((m.x,m.y,0)); c.data.ortho_scale=max(hi-lo)*1.07; print('FIT',nm,round(c.data.ortho_scale,2))
# strong edge lights: his hair and the dumbbells are nearly as dark as the app's card
edge=.3 if frm[1]>0 else 1   # seen from behind they would wash his skin out
if kind and (kind[0] in('across','behind','sit','thrust','dip','preacher','side','feet','prone-flat') or nm in('Reverse Wrist Curl','Seated Calf Raise','Leg Extension','Tibialis Raise','Bench Leg Pull-In','Decline Crunch')):   # from this side the back lights shine white on the smooth pad
    for m in bpy.data.materials:
        if m.name.startswith('Vinyl'):
            b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
            for k,v in(('Roughness',.9),('Coat Weight',0),('Specular IOR Level',.08)):
                for l in list(b.inputs[k].links): m.node_tree.links.remove(l)
                b.inputs[k].default_value=v
area('Edge L',(-3,2.6,2.8),(0,0,1.1),1.6,260*edge); area('Edge R',(3,2.2,2.4),(0,0,1.0),1.6,220*edge)
p=bpy.context.preferences.addons['cycles'].preferences   # the .blend remembers "GPU", but not which kind: without this it falls back to the processor
try:
    p.compute_device_type='OPTIX'; p.get_devices()
    for d in p.devices: d.use=d.type=='OPTIX'
    sc.cycles.device='GPU'
except Exception as e: print('CPU',e)
sc.render.resolution_x=sc.render.resolution_y=720; sc.render.resolution_percentage=100; sc.cycles.samples=24; sc.render.use_persistent_data=True; sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.frame_start,sc.frame_end,sc.frame_step=int(os.environ.get('START',1)),int(os.environ.get('END',act.get('frames',31))),int(os.environ.get('STEP',1))
sc.render.filepath=os.path.join(out,'f_'); bpy.ops.render.render(animation=True)
