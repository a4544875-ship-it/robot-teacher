"""奇蹟知識島 3D 模型雕塑工具：用「有向距離場 (SDF)」捏出圓潤的角色，再轉成低面數、帶頂點色與環境遮蔽的網格。
原創造型；不需要貼圖，一個角色一個材質，手機和 iPad 都跑得動。"""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs

def col(h):
    """0xRRGGBB (sRGB) -> linear RGB"""
    c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255.
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return Z@Y@X

class P:
    """一個基本形狀。c=顏色, k=和前面形狀融合的程度, op: + 加 / - 挖掉 / paint 只上色"""
    def __init__(s,f,bb,c,k=.03,op='+'): s.f,s.bb,s.c,s.k,s.op=f,np.array(bb,float),(col(c) if isinstance(c,int) else np.array(c)),k,op
def _local(p,c,R): 
    q=p-np.array(c); return q if R is None else q@R   # R columns = local axes
def ell(c,r,color,k=.03,R=None,op='+'):
    r=np.array(r if np.ndim(r) else [r]*3,float);m=r.max()
    def f(p):
        q=_local(p,c,R);k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/(r*r),axis=1);return np.where(k1<1e-9,-r.min(),k0*(k0-1)/np.maximum(k1,1e-9))
    return P(f,[np.array(c)-m,np.array(c)+m],color,k,op)
def box(c,h,color,rd=.03,k=.02,R=None,op='+'):
    h=np.array(h,float);m=np.linalg.norm(h)
    def f(p):
        q=np.abs(_local(p,c,R))-(h-rd);return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-rd
    return P(f,[np.array(c)-m,np.array(c)+m],color,k,op)
def tube(pts,rad,color,k=.02,op='+'):
    """一串圓錐膠囊：頭髮、角、尾巴、手腳"""
    pts=np.array(pts,float);rad=np.full(len(pts),rad,float) if not np.ndim(rad) else np.array(rad,float)
    def f(p):
        d=np.full(len(p),9.)
        for a,b,ra,rb in zip(pts[:-1],pts[1:],rad[:-1],rad[1:]):
            ab=b-a;t=np.clip((p-a)@ab/max(ab@ab,1e-9),0,1);d=np.minimum(d,np.linalg.norm(p-a-t[:,None]*ab,axis=1)-(ra+(rb-ra)*t))
        return d
    m=rad.max();return P(f,[pts.min(0)-m,pts.max(0)+m],color,k,op)
def cyl(c,r,h,color,rd=.02,k=.02,R=None,op='+',r2=None):
    """軸向 y；r2 = 頂端半徑"""
    r2=r if r2 is None else r2;m=np.hypot(max(r,r2),h)
    def f(p):
        q=_local(p,c,R);y=q[:,1];t=np.clip((y+h)/(2*h),0,1);rr=r+(r2-r)*t;s=1/np.hypot(1,(r-r2)/(2*h))
        a=(np.hypot(q[:,0],q[:,2])-rr+rd)*s;b=np.abs(y)-h+rd;return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-rd
    return P(f,[np.array(c)-m,np.array(c)+m],color,k,op)
def torus(c,r,t,color,k=.01,R=None,op='+',sy=1):
    m=r+t*max(1,sy)
    def f(p):
        q=_local(p,c,R);return np.hypot(np.hypot(q[:,0],q[:,2])-r,q[:,1]/sy)-t
    return P(f,[np.array(c)-m,np.array(c)+m],color,k,op)
def arc(c,r,a0,a1,t,color,k=.01,R=None,n=14,z=0,taper=False):
    """xy 平面的圓弧管（微笑、眉毛、捲毛）"""
    a=np.linspace(a0,a1,n);pts=np.c_[np.cos(a)*r,np.sin(a)*r,np.zeros(n)+z]
    if R is not None: pts=pts@R.T
    return tube(pts+np.array(c),(np.sin(np.linspace(.15,np.pi-.15,n))*t if taper else t),color,k)
def spiral(c,r,turn,t,color,R=None,k=.012,n=26,flip=1):
    u=np.linspace(0,1,n);a=u*turn*2*np.pi;rr=r*(1-u*.86);pts=np.c_[np.cos(a)*rr*flip,np.sin(a)*rr,np.sin(u*np.pi*.5)*r*.35]
    if R is not None: pts=pts@R.T
    return tube(pts+np.array(c),t*(1-.35*u),color,k)
def wedge(poly,z0,z1,color,rd=.01,k=.01,c=(0,0,0),R=None):
    """xy 多邊形擠出（翅膀、星星、皇冠）"""
    poly=np.array(poly,float);n=len(poly);m=np.linalg.norm(np.r_[np.abs(poly).max(0),max(abs(z0),abs(z1))])
    def f(p):
        q=_local(p,c,R);xy=q[:,:2];d=np.full(len(p),1e9);s=np.ones(len(p))
        for i in range(n):
            a,b=poly[i],poly[i-1];e=b-a;w=xy-a;t=np.clip(w@e/(e@e),0,1);v=w-t[:,None]*e;d=np.minimum(d,(v*v).sum(1))
            c1=xy[:,1]>=a[1];c2=xy[:,1]<b[1];c3=e[0]*w[:,1]>e[1]*w[:,0];al=c1&c2&c3;no=~c1&~c2&~c3;s=np.where(al|no,-s,s)
        d2=s*np.sqrt(d);dz=np.maximum(z0-q[:,2],q[:,2]-z1);a=d2+rd;b=dz+rd;return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-rd
    return P(f,[np.array(c)-m,np.array(c)+m],color,k)
def star(r,q=.45,n=5): return [(np.cos(np.pi/2+i*np.pi/n)*(r if i%2==0 else r*q),np.sin(np.pi/2+i*np.pi/n)*(r if i%2==0 else r*q)) for i in range(2*n)]

def field(prims,p,color=False,kc=.006):
    d=np.full(len(p),9.);C=np.zeros((len(p),3)) if color else None
    for s in prims:
        if s.op=='paint':
            if color:
                h=np.clip(.5-s.f(p)/(2*kc),0,1)[:,None];C=C*(1-h)+s.c*h
            continue
        e=s.f(p);k=max(s.k,1e-5)
        if s.op=='-':
            h=np.clip(.5-.5*(d+e)/k,0,1);d=d*(1-h)-e*h+k*h*(1-h)
            if color: C=np.where((h>.5)[:,None],s.c,C)
            continue
        h=np.clip(.5+.5*(d-e)/k,0,1);nd=d*(1-h)+e*h-k*h*(1-h)
        if color:
            hc=np.clip(.5+.5*(d-e)/kc,0,1)[:,None];C=C*(1-hc)+s.c*hc
        d=nd
    return (d,C) if color else d

class Mesh:
    def __init__(s,v,n,c,f): s.v,s.n,s.c,s.f=v,n,c,f
def piece(prims,vox=.022,tris=800,noise=None,smooth_color=.006):
    """融合一組形狀 -> 網格"""
    bb=np.array([s.bb for s in prims if s.op=='+']);lo=bb[:,0].min(0)-vox*3;hi=bb[:,1].max(0)+vox*3
    ax=[np.arange(l,h+vox,vox) for l,h in zip(lo,hi)];sh=[len(a) for a in ax]
    g=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype(np.float32)
    d=np.concatenate([field(prims,q) for q in np.array_split(g,max(1,len(g)//400000))])
    if noise is not None:d=d+noise(g)
    v,f,_,_=marching_cubes(d.reshape(sh).astype(np.float32),0,spacing=(vox,)*3);v=v+lo;f=f[:,::-1]
    # 保留最大的連通塊以外的碎屑移除
    if len(f)>tris: v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=tris,agg=3);v=v.astype(float)
    # 推回真正的表面，並用距離場梯度當法線（低面數也很圓滑）
    F=(lambda p:field(prims,p)) if noise is None else (lambda p:field(prims,p)+noise(p))
    def grad(p,e=.004):
        n=np.stack([F(p+np.eye(3)[i]*e)-F(p-np.eye(3)[i]*e) for i in range(3)],1);return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    n=grad(v);v=v-n*np.clip(F(v),-vox,vox)[:,None];n=grad(v,.008)
    _,c=field(prims,v,True,smooth_color)
    a=v[f[:,1]]-v[f[:,0]];b=v[f[:,2]]-v[f[:,0]];fn=np.cross(a,b)
    if (fn*(n[f].mean(1))).sum(1).mean()<0:f=f[:,::-1]
    m=Mesh(v,n,c,f.astype(np.int64));m.prims=prims;return m
def blob(c,r,color,seg=(12,8),R=None):
    """乾淨的低面數橢球（眼睛、扣子）"""
    r=np.array(r if np.ndim(r) else [r]*3,float);nu,nv=seg;u=np.linspace(0,2*np.pi,nu+1);w=np.linspace(0,np.pi,nv+1)
    U,W=np.meshgrid(u,w,indexing='ij');s=np.stack([np.sin(W)*np.cos(U),np.cos(W),np.sin(W)*np.sin(U)],-1).reshape(-1,3)
    v=s*r;n=s/r;n/=np.linalg.norm(n,axis=1,keepdims=True);f=[]
    for i in range(nu):
        for j in range(nv):
            a=i*(nv+1)+j;b=a+nv+1
            if j:f.append((a,b,a+1)) if False else f.append((a,b,a+1))
            if j<nv-1:f.append((a+1,b,b+1))
    f=np.array(f)
    if R is not None:v=v@R.T;n=n@R.T
    v=v+np.array(c);a=v[f[:,1]]-v[f[:,0]];b=v[f[:,2]]-v[f[:,0]]
    if (np.cross(a,b)*n[f].mean(1)).sum()<0:f=f[:,::-1]
    m=Mesh(v,n,np.tile(col(color) if isinstance(color,int) else color,(len(v),1)),f);m.prims=[ell(c,r,color,R=R)];m.noao=True;return m
def shade(meshes,strength=1.0,scale=1.0,ground=None,top=.10):
    """用所有零件的距離場算環境遮蔽，烘進頂點色；上亮下暗一點點，讓造型更立體"""
    al=[s for m in meshes for s in m.prims if s.op=='+']
    for m in meshes:
        if getattr(m,'noao',False): continue
        occ=np.zeros(len(m.v))
        for i,h in enumerate([.03,.07,.13,.22]):
            q=m.v+m.n*h*scale;d=np.full(len(q),9.)
            for s in al:
                near=((q>s.bb[0]-h*scale)&(q<s.bb[1]+h*scale)).all(1)
                if near.any(): d[near]=np.minimum(d[near],s.f(q[near]))
            occ+=np.clip(h*scale-d,0,h*scale)/(h*scale)*[.32,.3,.24,.18][i]
        ao=1-np.clip(occ*strength,0,.72);m.c=m.c*(ao[:,None]**np.array([1.0,1.06,1.10]))*(1+top*m.n[:,1:2]*.8)
        m.c=np.clip(m.c,0,1)
    return meshes
def merge(ms):
    o=0;F=[]
    for m in ms:F.append(m.f+o);o+=len(m.v)
    return Mesh(np.concatenate([m.v for m in ms]),np.concatenate([m.n for m in ms]),np.concatenate([m.c for m in ms]),np.concatenate(F))

import json,struct
class Glb:
    """最小的 GLB 寫出器：節點階層＋頂點色網格（之後再用 gltf-transform 壓縮）"""
    def __init__(s): s.j={'asset':{'version':'2.0','generator':'miracle-sculpt'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'buffers':[],'materials':[{'name':'vc','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.72}}]};s.b=b''
    def acc(s,a,ct,ty,mm=False):
        while len(s.b)%4:s.b+=b'\0'
        s.j['bufferViews'].append({'buffer':0,'byteOffset':len(s.b),'byteLength':a.nbytes});s.b+=a.tobytes()
        d={'bufferView':len(s.j['bufferViews'])-1,'componentType':ct,'count':len(a),'type':ty}
        if mm:d['min'],d['max']=a.min(0).tolist(),a.max(0).tolist()
        s.j['accessors'].append(d);return len(s.j['accessors'])-1
    def node(s,name,mesh=None,parent=None,t=(0,0,0),extras=None):
        n={'name':name}
        if any(t):n['translation']=[float(x) for x in t]
        if extras:n['extras']=extras
        if mesh is not None:
            s.j['meshes'].append({'name':name,'primitives':[{'attributes':{'POSITION':s.acc(mesh.v.astype('f4'),5126,'VEC3',True),'NORMAL':s.acc(mesh.n.astype('f4'),5126,'VEC3'),'COLOR_0':s.acc(np.clip(mesh.c,0,1).astype('f4'),5126,'VEC3')},'indices':s.acc(mesh.f.astype('u4').reshape(-1),5125,'SCALAR'),'material':0}]});n['mesh']=len(s.j['meshes'])-1
        s.j['nodes'].append(n);i=len(s.j['nodes'])-1
        if parent is None:s.j['scenes'][0]['nodes'].append(i)
        else:s.j['nodes'][parent].setdefault('children',[]).append(i)
        return i
    def save(s,path):
        while len(s.b)%4:s.b+=b'\0'
        s.j['buffers']=[{'byteLength':len(s.b)}];j=json.dumps(s.j,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
        open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(s.b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(s.b),0x4E4942)+s.b)
def tris(ms): return sum(len(m.f) for m in ms)
