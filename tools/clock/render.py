# The 3D model of the home page desk clock, for Blender as a Python module (pip install bpy).
# Run: python3 render.py o3 14 all   -> out/o3/00..47.png (the views) and out/o3.json (card positions, F in clock.js).
# The site uses o3, the cards in a tray; the other names are variations that were tried.
# TRAY=gray python3 render.py ... gives the gray tray for light pages (the -gray pictures).
# Images/clock-turn.webp is the 48 views in an 8 x 6 sheet, with the shadows faded at the edges; clock-front.webp is view 02.
import bpy,math,json,sys,os,time
from mathutils import Vector,Matrix
from bpy_extras.object_utils import world_to_camera_view as wc
kind=sys.argv[1];samples=int(sys.argv[2]);idx=[int(i) for i in sys.argv[3].split(',')] if sys.argv[3]!='all' else range(48);N=48;W,H=(432,324)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=S.render
R.engine='CYCLES';S.cycles.samples=samples;S.cycles.use_denoising=True;R.film_transparent=True;R.use_persistent_data=True;R.resolution_x=W;R.resolution_y=H;S.view_settings.view_transform='Standard'
def mat(c,r,m=0,coat=0,sp=.5):
    x=bpy.data.materials.new('m');x.use_nodes=True;I=x.node_tree.nodes['Principled BSDF'].inputs;I['Base Color'].default_value=(*c,1);I['Roughness'].default_value=r;I['Metallic'].default_value=m;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.04;I['Specular IOR Level'].default_value=sp;return x
wine=mat((.58,.58,.58) if os.environ.get('TRAY')=='gray' else (.17,.0008,.012),.34,0,.55,.18);card=mat((.88,.85,.79),.55);edge=mat((.62,.59,.53),.6);dark=mat((.006,.003,.004),.7);steel=mat((.6,.57,.53),.25,1);brass=mat((.78,.56,.29),.24,1);white=mat((.86,.84,.80),.35,0,.4,.2)
O=[]
def fin(o,m,bev=0,seg=10,ang=30):
    o.data.materials.append(m);O.append(o)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(ang)
    for p in o.data.polygons:p.use_smooth=True
    return o
def box(w,d,h,loc,m,bev=0,seg=10):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev,seg)
def cyl(r,l,loc,m,axis='X',bev=0,v=128,seg=8):
    rot={'X':(0,math.pi/2,0),'Y':(math.pi/2,0,0),'Z':(0,0,0)}[axis];bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=l,vertices=v,location=loc,rotation=rot);o=bpy.context.object;bpy.ops.object.transform_apply(location=False,rotation=True,scale=True);return fin(o,m,bev,seg,40)
def cut(a,w,h,x,z,yf,yb):
    c=box(w,yb-yf,h,(x,(yf+yb)/2,z),dark,.09,6);bpy.context.view_layer.update();m=a.modifiers.new('c','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT';c.hide_render=True
    e=a.modifiers.new('e','BEVEL');e.width=.03;e.segments=4;e.limit_method='ANGLE';e.angle_limit=math.radians(50)
def cards(P,y,mode,back=2,mt=None):
    mt=mt or card
    for X,Z in P:
        if mode=='split':
            for s in(-1,1):
                box(1.72,.03,.818,(X,y+.015,Z+s*.4105),mt,.004,2)
                for k in range(1,back+1):box(1.68,.02,.80,(X,y+.015+k*.045,Z+s*(.4105+k*.008)),edge,.005,2)
        else:
            box(1.72,.03,1.64,(X,y+.015,Z),mt,.012,3)
            for k in range(1,back+1):box(1.69,.02,1.62,(X,y+.015+k*.045,Z-k*.008),edge,.005,2)
def knob(x,y,z,r=.28):cyl(r,.16,(x,y+.07,z),brass,'Y',.04);cyl(r*.55,.2,(x,y+.1,z),brass,'Y',.03)
aim=1.22;OS=6.7;mode='split'
def cube(X,Z,m,y,inner=dark,w=1.8,h=1.72):
    b=box(2.1,2.1,2.1,(X,0,Z),m,.42,14);cut(b,w,h,X,Z,-2,-.74);box(w-.02,.03,h-.02,(X,-.76,Z),inner)
if kind in('c1','c2'):
    P=[(-1.08,1.08),(1.08,1.08)];y=-.99;m=wine if kind=='c1' else white;mode='split' if kind=='c1' else 'slide'
    for X,Z in P:cube(X,Z,m,y,dark if kind=='c1' else edge,1.8 if kind=='c1' else 1.77,1.72 if kind=='c1' else 1.69);knob(X,1.03,Z,.24)
    cards(P,y,mode,2,None if kind=='c1' else white)
elif kind=='c3':
    P=[(0,3.22),(0,1.06)];y=-.99;mode='slide';aim=2.12;OS=7.5
    for X,Z in P:cube(X,Z,wine,y);knob(X,1.03,Z,.24)
    cards(P,y,mode)
elif kind=='o1':
    P=[(-.9,1.24),(.9,1.24)];y=-.06;cards(P,y,'split');box(4.1,1.3,.26,(0,0,.13),wine,.12,10)
    for s in(-1,1):box(.16,.1,.42,(s*.9,.16,.40),brass,.03)
elif kind=='o2':
    P=[(-.9,1.34),(.9,1.34)];y=-.06;mode='hang';cards(P,y,mode);box(4.3,1.3,.26,(0,0,.13),wine,.12,10);zt=2.25
    cyl(.045,4.0,(0,.0,zt),brass,'X',.01,40,3)
    for s in(-1,1):
        cyl(.05,zt-.2,(s*1.97,0,(zt+.2)/2),brass,'Z',.01,40,3);bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,segments=40,ring_count=20,location=(s*1.97,0,zt));fin(bpy.context.object,brass)
        for q in(-.55,.55):
            bpy.ops.mesh.primitive_torus_add(major_radius=.12,minor_radius=.02,major_segments=40,minor_segments=10,location=(s*.9+q,.0,zt-.06),rotation=(0,math.pi/2,0));fin(bpy.context.object,brass)
else:
    P=[(-.9,1.38),(.9,1.38)];y=-.1;mode='hang';cards(P,y,mode,3);b=box(4.1,1.1,.62,(0,.02,.31),wine,.2,12)
    c_=box(3.66,.34,.6,(0,.02,.62),dark);bpy.context.view_layer.update();mm=b.modifiers.new('c','BOOLEAN');mm.object=c_;mm.solver='EXACT';c_.hide_render=True
    for o in O:
        pass
cs=[[p[0],round((P[0][1]+P[-1][1])/2-p[1],4)] for p in P];z=(P[0][1]+P[-1][1])/2
hw=(.9,.86) if kind[0]=='c' else None
win=[[p[0]-hw[0],p[0]+hw[0],p[1]-z-hw[1],p[1]-z+hw[1],-1.05] for p in P] if hw else None
E=bpy.data.objects.new('E',None);S.collection.objects.link(E)
for o in O:o.parent=E
bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.is_shadow_catcher=True
pit=math.radians(13);A=Vector((0,0,aim));cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=OS;cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam
cam.location=A+Vector((0,-math.cos(pit),math.sin(pit)))*20;cam.rotation_euler=(A-cam.location).to_track_quat('-Z','Y').to_euler()
def area(loc,sx,sy,en):
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=en;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,1.2))-o.location).to_track_quat('-Z','Y').to_euler()
area((-4.5,-6.5,7),4,4,720);area((8,-3,3),1.6,5,130);area((-8,0,3),1.6,5,80);area((0,3.5,7.5),7,1,130)
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;b=wd.node_tree.nodes['Background'].inputs;b[0].default_value=(1,.98,.96,1);b[1].default_value=.24
R.image_settings.color_mode='RGBA';os.makedirs('out/'+kind,exist_ok=True);G={'w':W/3,'h':H/3,'cs':cs,'mode':mode,'os':OS,'f':[]}
for i in range(N):
    th=2*math.pi*i/N;E.rotation_euler=(0,0,th);bpy.context.view_layer.update();M=Matrix.Rotation(th,4,'Z')
    q=lambda a,b_,n=0,yy=y:(lambda p:(p.x*W/3,(1-p.y)*H/3))(wc(S,cam,M@Vector((a,yy-n,z+b_))))
    o,a,v,n=q(0,0),q(1,0),q(0,-1),q(0,0,1);D=lambda p:[round((p[0]-o[0])/100,6),round((p[1]-o[1])/100,6)]
    G['f'].append({'o':[round(t,3) for t in o],'u':D(a),'v':D(v),'n':D(n),'k':round(math.cos(th),4),'c':[[[round(t,2) for t in q(px,pz,0,k[4])] for px,pz in((k[0],k[3]),(k[1],k[3]),(k[1],k[2]),(k[0],k[2]))] for k in win] if win else None})
    if i in idx:
        t=time.time();R.filepath=f'out/{kind}/{i:02d}.png';bpy.ops.render.render(write_still=True);print('T',round(time.time()-t,1))
json.dump(G,open('out/'+kind+'.json','w'))
