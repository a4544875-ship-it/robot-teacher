"""用 Blender (bpy) 蓋台灣家鄉建築：校舍、廟、三合院、街屋、夜市攤、牌坊、車站、燈籠。
倒角用 Bevel 修改器，環境遮蔽用 Cycles 烘到頂點色，不需要貼圖。也會存一份 .blend 方便日後修改。
用法：python3 buildings_blender.py <輸出.glb> <輸出.blend>"""
import bpy,sys,math,bmesh
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    f=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return (f((h>>16&255)/255),f((h>>8&255)/255),f((h&255)/255),1)
def col3(h): return lin(h)
class B:
    """一棟建築＝很多零件；座標用遊戲的習慣 (x 右, y 上, z 朝玩家)"""
    def __init__(s,name): s.name=name;s.obs=[]
    def add(s,bm,c,bevel=.03,seg=2,m=None):
        me=bpy.data.meshes.new('p');
        if m is not None:bm.transform(m)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('p',me);sc.collection.objects.link(o)
        if bevel:
            b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(40);b.harden_normals=False
        o['c']=c;s.obs.append(o);return o
    def box(s,x,y,z,w,h,d,c,bevel=.03,rx=0,ry=0,rz=0,seg=1):
        """y = 底部高度"""
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bm.transform(Matrix.Diagonal((w,h,d,1)));R=Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')
        return s.add(bm,c,min(bevel,w*.3,h*.3,d*.3),seg,Matrix.Translation((x,y+h/2,z))@R)
    def cyl(s,x,y,z,r,h,c,n=12,r2=None,bevel=.02,rx=0,rz=0):
        bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h);bm.transform(Matrix.Rotation(-math.pi/2,4,'X'));return s.add(bm,c,bevel,1,Matrix.Translation((x,y+h/2,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X'))
    def ball(s,x,y,z,r,c,sy=1,sx=1,sz=1,u=12,v=8):
        bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=1);bm.transform(Matrix.Diagonal((r*sx,r*sz,r*sy,1)));bm.transform(Matrix.Rotation(-math.pi/2,4,'X'));return s.add(bm,c,0,0,Matrix.Translation((x,y,z)))
    def prism(s,pts,z0,z1,c,bevel=.02,m=None):
        """xy 多邊形沿 z 擠出"""
        bm=bmesh.new();a=[bm.verts.new((x,y,z0)) for x,y in pts];b=[bm.verts.new((x,y,z1)) for x,y in pts];n=len(pts)
        bm.faces.new(a[::-1]);bm.faces.new(b)
        for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
        return s.add(bm,c,bevel,1,m)
    def sheet(s,rows,c,t=.07,bevel=0):
        """格點曲面加厚（翹起來的廟頂）"""
        bm=bmesh.new();V=[[bm.verts.new(p) for p in r] for r in rows]
        for i in range(len(V)-1):
            for j in range(len(V[0])-1):bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]))
        o=s.add(bm,c,0);md=o.modifiers.new('s','SOLIDIFY');md.thickness=t;md.offset=0;return o
    def tube(s,pts,r,c,n=8):
        cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=max(1,n//4-1);cu.resolution_u=2;sp=cu.splines.new('NURBS' if len(pts)>2 else 'POLY');sp.points.add(len(pts)-1)
        for p,q in zip(sp.points,pts):p.co=(*q,1)
        sp.use_endpoint_u=True;sp.order_u=min(4,len(pts));cu.use_fill_caps=True;o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o);q=bpy.data.objects.new('p',me);sc.collection.objects.link(q);q['c']=c;s.obs.append(q);return q
    def gable(s,x,y,z,w,d,h,c,over=.18,t=.10,rib=None,tile=True):
        """兩坡瓦頂，屋脊沿 x"""
        L=math.hypot(d/2+over,h*(1+over*2/d));a=math.atan2(h,d/2)
        for sg in(-1,1):
            cy,cz=y+h/2-over*h/d,z+sg*(d/2+over)/2
            s.box(x,cy-t/2,cz,w+over*2,t,L,c,.02,rx=sg*a)
            if tile:
                n=max(3,int((w+over*2)/.34))
                for i in range(n+1):
                    xx=x-(w/2+over)+.06+(w+over*2-.12)*i/n;s.tube([(xx,y+h+t*.65,z),(xx,cy*2-(y+h)+t*.65,z+sg*(d/2+over))],.045,rib or c,6)
        s.box(x,y+h-.02,z,w+over*2+.06,.16,.20,rib or c,.04)
    def swallow(s,x,y,z,w,d,h,c,rib,ridge,lift=.55,dragon=True):
        """燕尾脊：屋脊兩端往上翹"""
        nx,nz=13,6;up=lambda u:lift*abs(u)**3.2
        for sg in(-1,1):
            rows=[]
            for i in range(nx):
                u=-1+2*i/(nx-1);r=[]
                for j in range(nz):
                    v=j/(nz-1);r.append((x+u*(w/2+.10*v),y+h*(1-v)**1.35+up(u)*(1-v*.55),z+sg*v*d/2))
                rows.append(r)
            s.sheet(rows,c,.08)
            for i in range(0,nx):
                u=-1+2*i/(nx-1);s.tube([(x+u*(w/2+.10*v),y+h*(1-v)**1.35+up(u)*(1-v*.55)+.065,z+sg*v*d/2) for v in(0,.3,.65,1)],.042,rib,6)
            s.tube([(x+u*(w/2+.10),y+up(u)*.45+.02,z+sg*d/2) for u in(-1,-.8,-.4,0,.4,.8,1)],.055,0xf2c84a,6)
        P=[(x+u*(w/2+.02),y+h+.09+up(u),z) for u in(-1,-.9,-.7,-.4,0,.4,.7,.9,1)];s.tube(P,.105,ridge,8);s.tube([(p[0],p[1]+.115,p[2]) for p in P],.045,0xf2c84a,6)
        for sg in(-1,1):s.tube([(x+sg*(w/2),y+h+.09+lift,z),(x+sg*(w/2+.20),y+h+lift+.28,z),(x+sg*(w/2+.26),y+h+lift+.58,z)],.052,ridge,6)
        if dragon:
            for sg in(-1,1):
                pts=[(x+sg*(.22+.17*i),y+h+.28+.09*math.sin(i*1.7)+up((.22+.17*i)/(w/2)),z) for i in range(8)];s.tube(pts,.062,0x2fa07a,6);s.ball(x+sg*.24,y+h+.40,z,.105,0x2fa07a,.9,1.2,.8,8,6)
            s.ball(x,y+h+.42,z,.12,0xff8a2a,1,1,1,10,7)
    def window(s,x,y,z,w,h,frame=0xfff6e2,glass=0x7cc8ec,bars=True):
        s.box(x,y,z,w+.10,h+.10,.07,frame,.015);s.box(x,y+.05,z+.03,w,h,.06,glass,.01)
        if bars:s.box(x,y+.05,z+.062,.035,h,.03,frame,0);s.box(x,y+.05+h/2-.017,z+.062,w,.035,.03,frame,0)
    def lantern(s,x,y,z,r=.16,c=0xe0302a):
        s.ball(x,y,z,r,c,.86);s.cyl(x,y+r*.74,z,r*.5,r*.18,0xf2bd42,10,bevel=0);s.cyl(x,y-r*.92,z,r*.5,r*.18,0xf2bd42,10,bevel=0);s.box(x,y-r*1.6,z,r*.22,r*.7,r*.22,0xf2bd42,0)
    def done(s):
        dg=bpy.context.evaluated_depsgraph_get();bm=bmesh.new();cols=[]
        for o in s.obs:
            me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world);bm.from_mesh(me);cols+=[lin(o['c'])]*len(me.vertices)
        bmesh.ops.triangulate(bm,faces=bm.faces);out=bpy.data.meshes.new(s.name);bm.to_mesh(out);bm.free()
        at=out.color_attributes.new('Col','FLOAT_COLOR','POINT')
        for d,c in zip(at.data,cols):d.color=c
        for o in s.obs:bpy.data.objects.remove(o)
        ob=bpy.data.objects.new(s.name,out);sc.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38));
        for md in list(ob.modifiers):bpy.ops.object.modifier_apply(modifier=md.name)
        ob.select_set(False);return ob
WALL,CREAM,TILE,BRICK,WOOD,GOLD,RED,STONE,NAVY=0xfff3df,0xf6e2bf,0xd2683c,0xb8583c,0x8a5a36,0xf2bd42,0xc6342c,0xb9bfc6,0x2f5fa8
def school():
    b=B('school');b.box(0,0,0,7.4,.25,3.4,STONE,.06);b.box(0,.25,-.1,7.0,2.9,2.6,0xffe3b8,.05);b.box(0,1.62,1.25,7.1,.14,.32,0xe8734a,.03);b.box(0,3.10,-.1,7.3,.22,2.9,0xe8734a,.05);b.box(0,3.32,-.1,7.0,.18,2.6,0xfff3df,.04)
    b.box(0,.25,.25,1.9,4.1,2.7,0xfff3df,.05);b.gable(0,4.35,.25,1.9,2.7,.9,0x3f78c8,.2,.1,0x2f5fa8);b.cyl(0,3.35,1.62,.46,.10,GOLD,20,rx=math.pi/2);b.cyl(0,3.35,1.67,.38,.10,0xffffff,20,rx=math.pi/2);b.box(.0,3.40,1.76,.05,.26,.04,0x2a3350,0);b.box(.09,3.37,1.76,.20,.05,.04,0x2a3350,0)
    b.box(0,.25,1.62,1.0,1.25,.10,0x3f78c8,.03);b.box(-.24,.30,1.68,.42,1.12,.06,0xa8dcf4,.02);b.box(.24,.30,1.68,.42,1.12,.06,0xa8dcf4,.02);b.box(0,.12,2.0,1.6,.14,.8,0xd0d5da,.03);b.box(0,1.62,1.95,1.7,.12,.8,0x3f78c8,.04);b.window(0,2.1,1.62,.9,.65)
    for sg in(-1,1):
        for i in range(3):
            for y in(.65,2.02):b.window(sg*(1.55+.92*i),y,1.21,.62,.72)
        b.box(sg*2.5,.25,1.50,2.2,.22,.35,0x9a6a44,.03)
        for i in range(6):b.ball(sg*(1.6+.36*i),.55,1.52,.16,[0x4faa58,0x67bd62][i%2],.9,1,1,8,6);b.ball(sg*(1.6+.36*i),.70,1.60,.055,[0xff7a8a,0xffd23f,0xffffff][i%3],1,1,1,6,4)
    b.cyl(3.2,.2,2.1,.035,3.6,0xdfe6ee,8,bevel=0);b.box(2.82,3.15,2.1,.72,.46,.03,0x4a90e0,.01);b.box(2.82,3.33,2.13,.72,.10,.02,0xffffff,0);b.ball(3.2,3.86,2.1,.07,GOLD);return b.done()
def temple():
    b=B('temple');b.box(0,0,0,6.2,.35,4.4,STONE,.06);b.box(0,.35,0,5.7,.12,3.9,0xd6d0c4,.03);b.box(0,0,2.45,2.0,.18,.55,0xd6d0c4,.03);b.box(0,.18,2.30,1.8,.17,.4,0xd6d0c4,.03)
    b.box(0,.45,-.35,4.9,2.15,2.4,0xc4503a,.03);b.box(0,2.35,-.35,5.0,.32,2.5,0x2c7a68,.03)
    for x in(-2.35,-.95,.95,2.35):
        b.cyl(x,.45,1.45,.21,.16,0xd6d0c4,12);b.cyl(x,.60,1.45,.145,1.85,RED,12,bevel=0);b.tube([(x+.16*math.cos(t),.65+t*.105,1.45+.16*math.sin(t)) for t in [i*.55 for i in range(29)]],.034,GOLD,5);b.box(x,2.40,1.45,.42,.18,.42,0x2c7a68,.03)
    b.box(0,2.55,1.45,5.3,.24,.30,0x2f5fa8,.02);b.box(0,2.62,1.62,5.2,.10,.03,GOLD,0)
    b.box(0,.47,.87,1.5,1.75,.08,0x7a1f1c,.02)
    for s in(-1,1):b.box(s*.37,.50,.93,.68,1.62,.07,RED,.02);[b.ball(s*(.18+.18*i),.75+.36*j,.98,.035,GOLD,1,1,1,6,4) for i in range(3) for j in range(4)];b.cyl(s*1.72,1.42,.90,.42,.08,0xf0d9a8,16,rx=math.pi/2);b.cyl(s*1.72,1.42,.93,.30,.08,0x2c7a68,8,rx=math.pi/2);b.lantern(s*.62,1.98,1.62,.23);b.lantern(s*1.66,2.02,1.66,.20)
    b.box(0,2.02,1.66,1.3,.42,.08,0x22346a,.02);b.box(0,2.09,1.70,1.1,.28,.04,GOLD,.01)
    b.swallow(0,2.75,.45,5.9,3.7,1.05,0xe08a34,0xc46a22,0x2f7f6c,.5,False);b.box(0,3.35,-.05,3.4,.55,1.6,0xc4503a,.02);b.swallow(0,3.85,-.05,4.0,2.5,.85,0xe08a34,0xc46a22,0x2f7f6c,.55,True)
    for s in(-1,1):b.box(s*1.7,.35,2.05,.45,.28,.45,0xd6d0c4,.04);b.ball(s*1.7,.86,2.05,.23,0xc8c0b0,1,1,.9);b.ball(s*1.7,1.18,2.12,.20,0xd8d0bf);b.ball(s*1.7,1.17,2.30,.09,0xe8e0d0,.8)
    b.cyl(0,.35,2.05,.30,.12,0xb8862e,10,r2=.22);b.cyl(0,.47,2.05,.26,.30,GOLD,12,r2=.36);b.cyl(0,.77,2.05,.32,.04,0x7a6248,12,bevel=0)
    for x in(-.1,.02,.12):b.box(x,.78,2.05,.02,.34,.02,0xc83c30,0)
    return b.done()
def sanheyuan():
    b=B('sanheyuan');b.box(0,0,.3,8.0,.18,6.2,0xcdb99a,.04);b.box(0,.18,1.3,4.0,.05,3.6,0xd98f66,.02)
    b.box(0,.18,-1.6,7.2,.45,2.0,BRICK,.03);b.box(0,.63,-1.6,7.1,1.65,1.95,WALL,.03);b.swallow(0,2.20,-1.6,7.7,2.9,.95,0xc65a36,0xa8482a,0xb04a30,.42,False)
    b.box(0,.30,-.58,1.0,1.65,.08,0x8c2c22,.02);b.box(-.23,.33,-.53,.42,1.55,.05,RED,.01);b.box(.23,.33,-.53,.42,1.55,.05,RED,.01)
    for s in(-1,1):
        b.box(s*.66,.55,-.56,.20,1.25,.04,0xd8342c,.01)
        for x in(1.45,2.55):
            b.box(s*x,1.0,-.60,.78,.72,.08,0x2f7f6c,.02);[b.box(s*x+(i-2)*.13,1.05,-.55,.05,.62,.05,0x9fd4b8,.01) for i in range(5)]
        b.box(s*3.05,.18,1.0,1.75,.45,3.4,BRICK,.03);b.box(s*3.05,.63,1.0,1.70,1.20,3.35,WALL,.03)
        # 護龍屋頂（屋脊沿 z）
        L=math.hypot(1.15,.75)
        for q in(-1,1):b.box(s*3.05+q*.56,2.0,1.0,L,.10,3.8,0xc65a36,.02,rz=-q*math.atan2(.75,1.15));[b.tube([(s*3.05,2.48,-.8+.36*i),(s*3.05+q*1.14,1.74,-.8+.36*i)],.045,0xa8482a,6) for i in range(11)]
        b.tube([(s*3.05,2.50,-.9),(s*3.05,2.46,1),(s*3.05,2.50,2.9)],.10,0xb04a30,8);b.prism([(-.82,0),(.82,0),(0,.62)],-.02,.02,WALL,0,Matrix.Translation((s*3.05,1.82,2.68)))
        b.box(s*2.17,.30,1.4,.08,1.35,.72,RED,.02);b.box(s*2.17,.95,.35,.08,.62,.66,0x2f7f6c,.02);b.box(s*2.17,.95,2.25,.08,.62,.50,0x2f7f6c,.02);b.lantern(s*.95,1.72,-.36,.19)
    b.cyl(1.25,.2,2.6,.42,.55,0x9aa1a8,12,r2=.46);b.cyl(1.25,.74,2.6,.36,.03,0x3f78b8,12,bevel=0);[b.box(-1.2+.32*i,.22,2.9,.24,.16,.24,0xd98a3c,.05) for i in range(3)];[b.ball(-1.2+.32*i,.44,2.9,.13,0x57aa50,1,1,1,8,6) for i in range(3)];return b.done()
def shop(name,w1,aw1,aw2,sign):
    b=B(name);b.box(0,0,0,3.4,.18,3.4,STONE,.04);b.box(0,.18,-.35,3.2,1.75,2.4,w1,.03);b.box(0,1.90,0,3.3,2.0,3.1,w1,.04);b.box(0,3.88,0,3.5,.22,3.3,0xfff3df,.04);b.box(0,4.08,1.35,1.7,.62,.22,0xfff3df,.06);b.box(0,4.22,1.47,1.2,.34,.05,GOLD,.03);[b.box(s*1.35,4.08,1.35,.5,.38,.22,0xfff3df,.05) for s in(-1,1)]
    for s in(-1,1):b.box(s*1.45,.18,1.40,.34,1.75,.34,0xe8dcc6,.03)
    b.box(0,1.88,1.45,3.4,.30,.34,0xe8dcc6,.03);b.box(0,2.12,1.72,2.7,.42,.12,sign,.03);b.box(0,2.20,1.79,2.3,.24,.04,0xfff3df,.02)
    b.box(-.55,.22,.86,1.7,1.45,.08,0xa8dcf4,.02);b.box(-.55,.22,.90,1.8,.35,.10,WOOD,.02);b.box(.95,.22,.88,.75,1.5,.10,WOOD,.03);b.box(.95,.95,.94,.48,.55,.05,0xa8dcf4,.02)
    n=8
    for i in range(n):b.box(-1.22+2.44*(i+.5)/n,1.72,1.28,2.44/n,.06,.85,[aw1,aw2][i%2],.01,rx=.42)
    for x in(-.85,.85):b.window(x,2.75,1.55,.72,.78);b.box(x,2.62,1.72,.95,.12,.28,WOOD,.02);[b.ball(x-.3+.2*i,2.80,1.74,.10,[0x57aa50,0xff7a8a,0x57aa50,0xffd23f][i],1,1,1,7,5) for i in range(4)]
    b.lantern(-1.2,1.55,1.78,.16);b.lantern(1.2,1.55,1.78,.16);return b.done()
def stall():
    b=B('stall');b.box(0,.45,0,2.2,.55,1.1,0xd8473c,.04);b.box(0,1.0,0,2.35,.10,1.25,WOOD,.03);[b.cyl(s*.8,0,.45,.26,.10,0x3a3f4c,12,rx=math.pi/2) for s in(-1,1)]
    for x in(-1.05,1.05):
        for z in(-.5,.5):b.cyl(x,1.05,z,.04,1.25,0xe8dcc6,6,bevel=0)
    n=7
    for i in range(n):b.box(-1.25+2.5*(i+.5)/n,2.32,.36,2.5/n,.05,.95,[0xf2f2f2,0xe8503c][i%2],.01,rx=.35);b.box(-1.25+2.5*(i+.5)/n,2.32,-.36,2.5/n,.05,.95,[0xf2f2f2,0xe8503c][i%2],.01,rx=-.35)
    for i in range(6):b.ball(-.85+.34*i,1.20,.28,.13,[0xff9a2e,0xd8342c,0x7cc04a][i%3],1,1,1,8,6);b.ball(-.85+.34*i,1.20,-.10,.13,[0xffd23f,0xff9a2e,0xd8342c][i%3],1,1,1,8,6)
    [b.lantern(x,2.0,.78,.15) for x in(-.9,0,.9)];return b.done()
def paifang():
    b=B('paifang')
    for x in(-2.9,-1.35,1.35,2.9):b.box(x,0,0,.55,.35,.75,0xc8c2b4,.05);b.box(x,.3,0,.32,3.3 if abs(x)<2 else 2.4,.36,0xddd6c6,.04)
    b.box(0,3.1,0,3.3,.32,.34,0xddd6c6,.03);b.box(0,2.55,0,3.0,.5,.22,0x2f5fa8,.03);b.box(0,2.63,.12,1.9,.34,.04,GOLD,.02)
    for s in(-1,1):b.box(s*2.12,2.25,0,1.7,.28,.30,0xddd6c6,.03);b.swallow(s*2.15,2.60,0,2.0,1.1,.42,0x3f8f78,0x2c705c,0xc4503a,.22,False)
    b.swallow(0,3.48,0,3.7,1.4,.6,0x3f8f78,0x2c705c,0xc4503a,.36,False);[b.lantern(s*.75,2.2,.1,.20) for s in(-1,1)];return b.done()
def station():
    b=B('station');b.box(0,0,0,7.2,.25,3.6,STONE,.05);b.box(0,.25,-.2,6.6,2.3,2.5,0xfff3df,.04);b.box(0,.25,-.2,6.7,.5,2.6,BRICK,.03);b.gable(0,2.55,-.2,6.6,2.5,1.0,0x4a6a88,.3,.1,0x3a5470)
    b.box(0,2.45,.75,2.2,1.4,1.4,0xfff3df,.04);b.prism([(-1.35,0),(1.35,0),(0,1.0)],-.05,.05,0xfff3df,.02,Matrix.Translation((0,3.82,1.42)));
    for q in(-1,1):b.box(q*.68,4.25,.8,1.72,.10,1.7,0x4a6a88,.02,rz=-q*math.atan2(1.0,1.35))
    b.cyl(0,3.55,1.45,.36,.10,GOLD,18,rx=math.pi/2);b.cyl(0,3.55,1.50,.29,.10,0xffffff,18,rx=math.pi/2);b.box(0,3.62,1.58,.04,.20,.03,0x2a3350,0);b.box(.07,3.60,1.58,.16,.04,.03,0x2a3350,0)
    b.box(0,.27,1.08,1.5,1.7,.08,0x7cc8ec,.02);b.box(0,.27,1.12,.08,1.7,.06,WOOD,.01);b.box(0,2.1,1.55,2.6,.12,1.0,0x4a6a88,.03);[b.cyl(s*1.15,.25,1.9,.07,1.85,WOOD,8,bevel=0) for s in(-1,1)]
    for s in(-1,1):[b.window(s*x,1.05,1.07,.72,.85) for x in(1.65,2.65)]
    return b.done()
def lanternpost():
    b=B('lanternpost');b.cyl(0,0,0,.22,.16,STONE,10);b.cyl(0,.14,0,.07,2.5,0x8c2c22,8,bevel=0);b.box(.28,2.5,0,.72,.07,.07,0x8c2c22,.02);b.lantern(.52,2.2,0,.24);b.ball(0,2.70,0,.10,GOLD);return b.done()
def skylantern():
    b=B('skylantern');b.cyl(0,.25,0,.42,1.0,0xf0503c,12,r2=.56,bevel=0);b.ball(0,1.22,0,.56,0xf0503c,.55,1,1,12,8);b.cyl(0,.18,0,.43,.08,GOLD,12,bevel=0);b.ball(0,.30,0,.18,0xffd84a);return b.done()
def fieldrice():
    b=B('ricefield');b.box(0,0,0,4,.16,3,0x8a6a42,.03);b.box(0,.12,0,3.7,.06,2.7,0x5a9ac0,0)
    for i in range(9):
        for j in range(6):b.cyl(-1.65+.41*i,.15,-1.1+.44*j,.12,.42,[0xe8c040,0xd8b030,0xb8c040][(i+j)%3],5,r2=.02,bevel=0)
    return b.done()
def ring_blocks(b,r,y,h,n,c1,c2,depth=.12,off=0):
    for i in range(n):
        t=2*math.pi*(i+off)/n;w=2*math.pi*r/n*.94;b.box(r*math.sin(t),y,r*math.cos(t),w,h,depth*2,[c1,c2][(i*7)%5%2],.025,ry=t)
def towerseg(name,wall,wall2,glow,banner):
    """爬塔用的一節塔身，高 1.9，可以一直往上疊"""
    b=B(name);b.cyl(0,0,0,1.02,1.9,wall,20,bevel=0)
    for k,(y,h) in enumerate([(.02,.26),(.62,.24),(1.22,.24)]):
        for i in range(12):
            if (i*5+k*3)%7<3:t=2*math.pi*(i+.5*k)/12;b.box(1.0*math.sin(t),y+.06,1.0*math.cos(t),.42,h,.12,[wall2,0xffffff][(i+k)%2] if k!=1 else wall2,.03,ry=t)
    b.cyl(0,1.72,0,1.10,.18,0xfff3df,20,bevel=.02);b.cyl(0,1.66,0,1.13,.05,GOLD,20,bevel=0)
    for a in(.0,2.09,4.19):
        sx,cz=math.sin(a),math.cos(a);b.box(.98*sx,.50,.98*cz,.52,.78,.16,0xfff3df,.05,ry=a);b.box(1.03*sx,.56,1.03*cz,.36,.62,.14,glow,.04,ry=a);b.box(1.10*sx,.56,1.10*cz,.04,.62,.05,0xfff3df,0,ry=a);b.box(1.06*sx,.42,1.06*cz,.62,.09,.22,GOLD,.02,ry=a)
    for a in(1.05,3.14,5.24):
        sx,cz=math.sin(a),math.cos(a);b.box(1.05*sx,.42,1.05*cz,.36,1.0,.05,banner,.01,ry=a);b.box(1.07*sx,.98,1.07*cz,.20,.20,.05,GOLD,.02,ry=a);b.box(1.07*sx,1.42,1.07*cz,.46,.06,.09,WOOD,.02,ry=a)
    return b.done()
def towerroof(name,c,c2):
    b=B(name);b.cyl(0,0,0,1.18,.30,0xfff3df,20,r2=1.34);b.cyl(0,.28,0,1.36,.10,GOLD,20)
    for i in range(12):t=2*math.pi*i/12;b.box(1.22*math.sin(t),.36,1.22*math.cos(t),.34,.34,.24,0xfff3df,.04,ry=t)
    b.cyl(0,.36,0,.92,.9,0xfff3df,18,bevel=0)
    for a in(0,1.57,3.14,4.71):b.box(.90*math.sin(a),.55,.90*math.cos(a),.34,.55,.12,0xffd98a,.04,ry=a)
    b.cyl(0,1.22,0,1.28,.34,c,18,r2=1.02,bevel=.02);b.cyl(0,1.55,0,1.02,1.75,c,18,r2=.06,bevel=0);b.cyl(0,1.18,0,1.31,.09,GOLD,18)
    for i in range(9):
        t=2*math.pi*i/9;b.tube([(1.03*math.sin(t),1.55,1.03*math.cos(t)),(.52*math.sin(t),2.44,.52*math.cos(t)),(.07*math.sin(t),3.24,.07*math.cos(t))],.035,c2,5)
    b.ball(0,3.36,0,.13,GOLD);b.cyl(0,3.4,0,.025,.75,0xe8eef6,6,bevel=0);b.prism([(0,0),(.62,-.16),(0,-.36)],-.02,.02,0xe8503c,.0,Matrix.Translation((.02,4.12,0)));return b.done()
def towerpad(name,major):
    r=1.60 if major else 1.30;b=B(name);b.cyl(0,-.30,0,r*.66,.18,WOOD,16,r2=r*.88);b.cyl(0,-.16,0,r,.13,0xfff3df,24,bevel=.03);b.cyl(0,-.06,0,r*.94,.06,0x5ab0e8 if major else 0xcfe4f2,24,bevel=.01);b.cyl(0,-.19,0,r*1.02,.045,GOLD,24,bevel=0)
    for i in range(8):t=2*math.pi*(i+.5)/8;b.box(r*.62*math.sin(t),-.01,r*.62*math.cos(t),r*.30,.025,r*.26,0xfff8ea if major else 0xe8f2fa,.01,ry=t)
    if major:
        for s in(-1,1):b.cyl(s*1.34,-.02,-.45,.07,.62,GOLD,8);b.ball(s*1.34,.74,-.45,.14,0xffe59a);b.ball(s*1.34,.90,-.45,.05,GOLD,1,1,1,6,4)
        b.prism([(math.cos(math.pi/2+i*math.pi/5)*(.36 if i%2==0 else .16),math.sin(math.pi/2+i*math.pi/5)*(.36 if i%2==0 else .16)) for i in range(10)],0,.03,GOLD,0,Matrix.Rotation(-math.pi/2,4,'X'))
    return b.done()
def cone():
    b=B('cone');b.box(0,0,0,.92,.09,.92,0x2c3446,.03);b.cyl(0,.07,0,.36,1.02,0xff7a24,14,r2=.07,bevel=.01);b.cyl(0,.34,0,.292,.20,0xffffff,14,r2=.234,bevel=0);b.cyl(0,.68,0,.196,.15,0xffffff,14,r2=.152,bevel=0);return b.done()
def gate():
    """單字飛車的題目看板架，寬 2.7"""
    b=B('gate');[b.box(s*1.32,0,-.10,.13,5.0,.13,0xf4f8fd,.03) for s in(-1,1)];[b.cyl(s*1.32,0,-.10,.20,.16,0x2c3446,10) for s in(-1,1)];b.box(0,4.86,-.10,2.9,.22,.22,0x2f8fe0,.05);b.box(0,2.02,-.10,2.9,.16,.20,0x2f8fe0,.05);b.box(0,2.14,-.16,2.56,2.74,.08,0x2c3f66,.04)
    for i in range(7):b.ball(-1.2+.4*i,4.97,.04,.07,[0xffe07a,0xff8a6a][i%2],1,1,1,7,5)
    return b.done()
def finish():
    b=B('finish');[b.box(s*5.5,0,0,.55,5.6,.55,0xf4f8fd,.06) for s in(-1,1)];[b.box(s*5.5,.7+1.3*i,0,.60,.62,.60,0xe8503c,.03) for s in(-1,1) for i in range(4)];b.box(0,5.1,0,11.6,1.25,.42,0x24407c,.06)
    for i in range(22):
        for j in range(2):b.box(-5.25+.5*i,5.18+.98*j,.0,.5,.17,.50,[0xffffff,0x1c2330][(i+j)%2],0)
    b.box(0,5.45,.18,4.6,.62,.12,GOLD,.04);[b.ball(-5+1.0*i,6.45,0,.13,[0xffe07a,0xff8a6a,0x7fd0ff][i%3],1,1,1,7,5) for i in range(11)]
    for i in range(20):b.box(-4.95+.52*i,.03,.0,.52,.02,.5,[0xffffff,0x1c2330][i%2],0);b.box(-4.95+.52*i,.03,-.5,.52,.02,.5,[0x1c2330,0xffffff][i%2],0)
    return b.done()
TOWER=[towerseg('seg_a',0x9fc4e4,0xb8d8f0,0xffe08a,0x2f6fd0),towerseg('seg_b',0xe6b4b0,0xf2ccc4,0xffe08a,0xc83c58),towerroof('roof_a',0x2f6fd0,0x5a9af0),towerroof('roof_b',0xc83c58,0xf07a8a),towerpad('pad',False),towerpad('pad_big',True),cone(),gate(),finish()]
obs=TOWER+[school(),temple(),sanheyuan(),shop('shop_a',0xf0a868,0xe8503c,0xfff3df,0x2f5fa8),shop('shop_b',0x86c0b4,0x3f8f5a,0xfff3df,0xc6342c),stall(),paifang(),station(),lanternpost(),skylantern(),fieldrice()]
# ---- 用 Cycles 烘環境遮蔽到頂點色
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24
w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=1.1
for ob in obs:
    for o in obs:o.hide_render=o is not ob
    me=ob.data;a=me.color_attributes.new('AO','FLOAT_COLOR','POINT');me.color_attributes.active_color=a;me.attributes.active_color=a
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
    if not me.materials:me.materials.append(bpy.data.materials.new('vc'))
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    c,ao=me.color_attributes['Col'],me.color_attributes['AO']
    for i in range(len(c.data)):
        k=.42+.58*min(1,ao.data[i].color[0]*1.12);q=c.data[i].color;c.data[i].color=(q[0]*k,q[1]*k**1.05,q[2]*k**1.08,1)
    me.color_attributes.remove(me.color_attributes['AO']);me.color_attributes.active_color=me.color_attributes['Col'];print(ob.name,len(me.polygons),flush=True)
for i,o in enumerate(obs):o.hide_render=False
# 輸出：遊戲座標已經是 y 朝上，所以 export_yup=False
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=sys.argv[1],export_format='GLB',export_yup=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT',export_apply=True,export_normals=True,export_texcoords=False)
if len(sys.argv)>2:
    # .blend 裡轉成 Blender 習慣的 z 朝上並排開，方便打開來看
    x=0
    for o in obs:
        o.matrix_world=Matrix.Translation((x+o.dimensions.x/2,0,0))@Matrix.Rotation(math.pi/2,4,'X');x+=o.dimensions.x+1.5
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2],compress=True)
