"""小石獅、搗蛋怪、動物夥伴：全部原創雕塑。每個角色是一組有關節軸心的零件，遊戲裡可以擺動。"""
import sys,os
from sculpt import *
def surf(pr,x,y,z0=2.0,away=0):
    """從正前方打一條線，找到表面的 z（把五官貼在臉上）"""
    Z=np.linspace(z0,-.3,460);d=field(pr,np.c_[np.full(460,x),np.full(460,y),Z]);i=np.argmax(d<.002)
    return Z[i] if d[i]<.002 else Z[np.argmin(d)]   # 沒打到就取最靠近的位置
def nrm(pr,p,e=.01):
    p=np.array([p],float);n=np.array([(field(pr,p+np.eye(3)[i]*e)-field(pr,p-np.eye(3)[i]*e))[0] for i in range(3)]);return n/np.linalg.norm(n)
def facing(n):
    return rot(-np.arcsin(np.clip(n[1],-1,1)),0,0) if abs(n[0])<1e-3 else rot(0,np.arctan2(n[0],n[2]),0)@rot(-np.arcsin(np.clip(n[1],-1,1)),0,0)
def eye(pr,x,y,r,iris,ry=1.15,rim=0x2a2230,pup=.46,white=0xffffff,look=(0,0),depth=.42):
    z=surf(pr,x,y);n=nrm(pr,(x,y,z));R=facing(n);c=np.array([x,y,z])-n*r*.10;o=[];lx=R[:,0]*look[0]*r+R[:,1]*look[1]*r
    if rim is not None:o.append(blob(c,(r*1.13,r*ry*1.12,r*depth),rim,(14,8),R))
    o+=[blob(c+n*r*.09,(r,r*ry,r*depth),white,(14,8),R),blob(c+n*r*.19+lx,(r*.70,r*ry*.72,r*depth*.92),iris,(14,8),R),blob(c+n*r*.27+lx,(r*pup*.95,r*ry*pup,r*depth*.86),0x17182a,(12,7),R),blob(c+n*r*.40+lx+R[:,0]*(-.24*r)+R[:,1]*.32*r,(r*.22,r*.26,r*.30),0xffffff,(8,6),R)]
    return o
def brow(pr,x0,y0,x1,y1,t,c,lift=.0):
    P=[]
    for u in np.linspace(0,1,5):
        x=x0+(x1-x0)*u;y=y0+(y1-y0)*u+.02*np.sin(u*np.pi);z=surf(pr,x,y);n=nrm(pr,(x,y,z));P.append(np.array([x,y,z])+n*(t*.35+lift))
    return piece([tube(P,[t*.7,t,t*1.05,t,t*.6],c)],.016,130)
def mouth(pr,y,w,h,inner=0x6a1f2c,tongue=0xf27a86,fangs=((-.6,1),(.6,1)),teeth=0xfffaf0,low=False):
    z=surf(pr,0,y);n=nrm(pr,(0,y,z));R=facing(n);c=np.array([0,y,z]);o=[blob(c-n*.025,(w,h,.055),inner,(18,9),R)]
    if tongue:o.append(blob(c+n*.006-R[:,1]*h*.52,(w*.55,h*.42,.034),tongue,(12,7),R))
    for fx,s in fangs:
        q=c+R[:,0]*fx*w+R[:,1]*(h*.62 if not low else -h*.55)*np.sqrt(max(.05,1-fx*fx*.7))+n*.028
        o.append(piece([tube([q,q-R[:,1]*h*.62*s*(1 if not low else -1)],[w*.105,.004],teeth)],.012,60))
    return o
class Actor:
    def __init__(s,name): s.name=name;s.parts=[]
    def part(s,name,ms,pivot=(0,0,0),parent=None): s.parts.append([name,ms,np.array(pivot,float),parent]);return s
    def build(s,g,ao=.95,scale=1.):
        shade([m for p in s.parts for m in p[1]],ao,1.3);ids={};r=g.node(s.name);n=0
        for nm,ms,pv,par in s.parts:
            m=merge(ms);m.v=(m.v-pv);base=next((p[2] for p in s.parts if p[0]==par),np.zeros(3));ids[nm]=g.node(nm,m,ids.get(par,r),pv-base);n+=len(m.f)
        return n
def mirror(f): return [f(-1),f(1)]
# ---------------------------------------------------------------- 搗蛋怪
def limbs(a,c,foot=None,armx=.44,army=.72,r=.115,legx=.20,legy=.26,up=False,claw=0xfff4dc,footz=.10,bulky=1.0):
    foot=foot or c
    for s,n in((-1,'L'),(1,'R')):
        hand=(s*(armx+.20),army-.20 if not up else army+.22,.16)
        ms=[piece([tube([(s*armx,army,0),(s*(armx+.13),army-.09 if not up else army+.05,.06),hand],[r*bulky,r*.9*bulky,r*1.05*bulky],c,.02),ell(hand,(r*1.35*bulky,r*1.25*bulky,r*1.25*bulky),c,.05)]+[ell((hand[0]+s*.02+(i-1)*.075,hand[1]-.02,hand[2]+.12*bulky),.055*bulky,c,.03) for i in range(3)],.024,300)]
        if claw:ms+=[piece([tube([(hand[0]+s*.02+(i-1)*.075,hand[1]-.03,hand[2]+.15*bulky),(hand[0]+s*.02+(i-1)*.08,hand[1]-.07,hand[2]+.23*bulky)],[.026,.004],claw)],.011,40) for i in range(3)]
        a.part('arm'+n,ms,(s*armx,army,0))
        ms=[piece([tube([(s*legx,legy+.10,0),(s*legx,.12,.01)],[r*1.2*bulky,r*1.15*bulky],foot),ell((s*legx*1.08,.095,footz),(r*1.45*bulky,.095,r*1.95*bulky),foot,.05)],.024,260)]
        if claw:ms+=[blob((s*legx*1.08+(i-1)*.082*bulky,.062,footz+r*1.75*bulky),(.036,.038,.045),claw,(7,5)) for i in range(3)]
        a.part('leg'+n,ms,(s*legx,legy+.10,0))
def horn(s,x,y,z,c,l=.34,r=.10,out=.6,k=.03):
    p=np.array([s*x,y,z]);return piece([tube([p,p+[s*l*out*.6,l*.42,0],p+[s*l*out*.75,l,.03]],[r,r*.72,.008],c,k)]+[torus(p+np.array([s*l*out*.6,l*.42,0])*t,r*(1-.25*t)*.99,.012,0xd8c49a,.008,R=rot(0,0,-s*.6)) for t in(.35,.75)],.017,240)
def bat(s,x,y,z,c,m,w=.62):
    pts=[(0,0),(s*w*.35,.34),(s*w,.42),(s*w*1.02,.10),(s*w*.78,-.02),(s*w*.70,-.24),(s*w*.48,-.14),(s*w*.36,-.34),(s*w*.16,-.18)]
    if s<0:pts=pts[::-1]
    return [piece([wedge(pts,-.014,.014,m,.01,c=(s*x,y,z)),tube([(s*x,y,z),(s*(x+w*.35),y+.35,z),(s*(x+w),y+.43,z)],[.045,.036,.012],c,.02),*[tube([(s*(x+w*.35),y+.33,z),(s*(x+w*q[0]),y+q[1],z)],[.024,.010],c,.01) for q in((1.0,.10),(.70,-.22),(.36,-.32))]],.022,340)]
def spots(L,c): return [ell(p,r,c,op='paint') for p,r in L]
def purple(key,cape=False):
    a=Actor(key);C=0x8350c4 if not cape else 0x7a48be;D=0x5f36a0;B=0xc9a2ec
    pr=[ell((0,.60,0),(.44,.42,.37),C),ell((0,1.02,0),(.49,.43,.40),C,.12),ell((0,.50,.24),(.28,.27,.20),B,op='paint')]+spots([((-.36,1.22,.10),.075),((-.42,1.05,.08),.05),((.38,1.24,.05),.07),((.30,.50,.22),.05)],D)+[tube([(0,1.38,-.02+.08*i),(0,1.56-.09*abs(i),-.10-.13*i)],[.085,.01],0x4a2a88,.03) for i in range(3)]
    ms=[piece(pr,.028,1100)]
    ms+=eye(pr,-.165,1.12,.115,0x3b2a5c,look=(.10,-.06))+eye(pr,.165,1.12,.115,0x3b2a5c,look=(-.10,-.06))+[brow(pr,s*.05,1.18,s*.32,1.31,.042,0x3f2378) for s in(-1,1)]+mouth(pr,.86,.23,.115)
    ms+=[horn(s,.33,1.32,.0,0xf3e3c0,.36,.105) for s in(-1,1)]
    if cape:ms+=[piece([torus((0,.77,.0),.385,.052,0xc8323c,sy=1.0),wedge([(-.40,.0),(.40,.0),(.62,-.62),(.2,-.70),(-.2,-.70),(-.62,-.62)],-.02,.02,0xc8323c,.015,.05,c=(0,.80,-.36),R=rot(.22))],.026,420),blob((0,.735,.42),(.06,.065,.035),0xf2bd42,(10,6)),blob((0,.735,.448),(.032,.036,.024),0x4fc3f0,(8,5))]
    else:ms+=[piece([torus((0,.42,0),.42,.045,0x7a5232,sy=1.2)],.026,240),piece([ell((0,.42,.40),(.10,.09,.05),0xfff4dc),ell((-.036,.43,.445),(.026,.032,.03),0x2c2433,op='paint'),ell((.036,.43,.445),(.026,.032,.03),0x2c2433,op='paint')],.014,160)]
    a.part('body',ms);limbs(a,C)
    for s,n in((-1,'L'),(1,'R')):a.part('wing'+n,bat(s,.26,.86,-.26,D,0xb04a78 if not cape else 0x5a3390),(s*.26,.86,-.26))
    if not cape:
        a.part('club',[piece([tube([(.66,.44,.20),(.80,.92,.30),(.84,1.10,.33)],[.045,.10,.125],0x9a6438)]+[tube([(.82+x*.10,y,.32+z*.10),(.82+x*.19,y+.01,.32+z*.19)],[.034,.005],0xf3e3c0,.01) for x,y,z in[(1,1.0,0),(-1,1.02,.2),(0,.95,1),(.5,1.14,.8),(-.4,1.18,.8),(.8,.84,.5)]],.022,420)],(.64,.52,.16),'armR')
    return a
def slime(key,crown=False,bucket=False):
    a=Actor(key);C=0x6fce2c;H=0xb6f268;D=0x47a01c
    base=[ell((0,.10,0),(.66,.13,.56),C),ell((0,.52,0),(.50,.52,.44),C,.20),ell((0,.88,0),(.40,.36,.36),C,.16)]
    for t in np.arange(7)*2*np.pi/7+.3:base+=[ell((np.sin(t)*.60,.075,np.cos(t)*.50),(.15,.085,.14),C,.08)]
    pr=base+[tube([(-.30,1.02,.18),(-.36,.72,.31),(-.35,.56,.36)],[.07,.06,.085],C,.05),tube([(.36,.92,.14),(.42,.60,.25)],[.06,.082],C,.05)]
    pr+=[ell((-.20,1.10,.22),(.075,.10,.06),H,op='paint'),ell((.28,.42,.36),(.055,.075,.06),H,op='paint'),ell((-.40,.28,.30),(.05,.06,.05),H,op='paint'),ell((0,.02,0),(.9,.07,.8),D,op='paint')]
    ms=[piece(pr,.032,1500,smooth_color=.03)]
    if bucket:
        ms+=eye(base,.16,.86,.12,0x2f7d2a,look=(-.05,0));z=surf(base,-.17,.86);ms.append(piece([tube([(-.27,.84,z-.03),(-.17,.89,z+.02),(-.07,.84,z+.02)],[.018,.026,.018],0x24481a)],.013,110))
        R=rot(-.10,0,.22);ms.append(piece([cyl((-.05,1.30,-.03),.36,.21,0x9fb0c8,.025,R=R,r2=.29),torus((-.005,1.10,-.01),.375,.032,0xc6d3e4,.01,R=R),torus((-.055,1.34,-.03),.335,.018,0x7c8eaa,.01,R=R)],.026,560))
    else:
        ms+=eye(base,-.16,.87,.115,0x2f7d2a,look=(.08,-.05))+eye(base,.16,.87,.115,0x2f7d2a,look=(-.08,-.05))+[brow(base,s*.05,.945,s*.31,1.05,.036,0x2f7a18) for s in(-1,1)]
    ms+=mouth(base,.60,.17 if crown else .19,.10,inner=0x2a5a1c,tongue=0xf48a90,fangs=((-.6,1),(.6,1)))
    if crown:
        Y=1.24;ms.append(piece([cyl((0,Y,-.02),.27,.075,0xf2bd42,.02),cyl((0,Y+.08,-.02),.225,.2,0xf2bd42,.02,op='-',k=.01)]+[tube([(np.sin(t)*.25,Y,np.cos(t)*.25-.02),(np.sin(t)*.31,Y+.24,np.cos(t)*.31-.02)],[.075,.015],0xf2bd42,.04) for t in np.arange(6)*np.pi/3],.022,760));ms+=[blob((np.sin(t)*.315,Y+.26,np.cos(t)*.315-.02),.035,0xffe9a8,(8,6)) for t in np.arange(6)*np.pi/3]+[blob((0,Y+.01,.255),(.05,.06,.03),0xe23b4a if crown==1 else 0x2fae5a,(10,6))]
    a.part('body',ms)
    for s,n in((-1,'L'),(1,'R')):a.part('arm'+n,[piece([tube([(s*.40,.62,.06),(s*.60,.66,.14),(s*.70,.82,.20)],[.095,.085,.10],C),ell((s*.70,.86,.20),(.12,.115,.11),C,.04),ell((s*.66,.90,.27),(.03,.035,.03),H,op='paint')],.026,260)],(s*.40,.62,.06))
    return a
def furry(key,C,D,B,oneeye=False,mode=''):
    """毛茸茸的怪：獨眼探險怪、雪怪、冰雪怪"""
    a=Actor(key);pr=[ell((0,.58,0),(.45,.42,.38),C),ell((0,1.0,0),(.50,.44,.42),C,.12)];rs=np.random.RandomState(5)
    for i in range(26):
        t=rs.rand()*2*np.pi;y=rs.choice([.30,.48,.66,.95,1.18]);r=.40+(.08 if y>.8 else .04);x,z=np.sin(t)*r,np.cos(t)*r*.86
        if z>.18 and (abs(x)<.34 or y>.75):continue
        pr.append(tube([(x*.88,y+.06,z*.88),(x*1.10,y-.02,z*1.10),(x*1.20,y-.16,z*1.20)],[.105,.075,.008],D if i%3==0 else C,.05))
    for x in(-.22,-.08,.08,.22):pr.append(tube([(x,1.34,.05),(x*1.2,1.50,.10),(x*1.5,1.55,.20)],[.09,.06,.01],C,.05))
    for x in(-.26,-.09,.09,.26):pr.append(tube([(x,.40,.28),(x*1.05,.30,.36),(x*1.1,.17,.38)],[.09,.06,.01],B,.04))
    core=[ell((0,.58,0),(.45,.42,.38),C),ell((0,1.0,0),(.50,.44,.42),C,.12)]
    ms=[piece(pr,.030,1900)]
    if oneeye:ms+=eye(core,0,1.095,.172,0x3a7fd0,ry=1.05,look=(0,-.05),pup=.42)
    else:
        ms+=eye(core,-.17,1.10,.105,0x3a7fd0,look=(.08,-.05))+eye(core,.17,1.10,.105,0x3a7fd0,look=(-.08,-.05));ms+=[brow(core,s*.06,1.18 if mode=='yeti' else 1.24,s*.31,1.29 if mode=='yeti' else 1.25,.04,D) for s in(-1,1)]
    ms+=mouth(core,.835,.21,.095)
    if oneeye:
        ms+=[horn(s,.36,1.26,0,0xf3e3c0,.32,.095,.75) for s in(-1,1)]
        ms.append(piece([torus((0,1.375,-.05),.355,.034,0x7a4c2c,sy=1.6,R=rot(.16)),*[torus((s*.15,1.45,.36),.105,.034,0xd29a3c,R=rot(1.15)) for s in(-1,1)]],.022,560));ms+=[blob((s*.15,1.452,.365),(.09,.045,.09),0x55c4f0,(12,7),rot(1.15)) for s in(-1,1)]
        ms.append(piece([torus((0,.675,.0),.40,.062,0xd23c40,sy=.95),tube([(.10,.65,.40),(.16,.53,.45),(.20,.40,.44)],[.06,.075,.02],0xd23c40,.03)],.026,380))
        ms.append(piece([box((0,.62,-.42),(.27,.25,.13),0x8a5a34,.07),box((0,.74,-.50),(.24,.10,.10),0xa06a3e,.05),cyl((0,.94,-.42),.085,.30,0xd9b98a,.04,R=rot(0,0,np.pi/2)),box((0,.55,-.56),(.11,.09,.04),0x6f4526,.03)],.026,560))
    if mode=='snow':
        ms+=[piece([tube([(x,1.36,z),(x*1.35,1.36+l,z-.03)],[.085,.012],0x9fe4ff)],.018,70) for x,z,l in((-.24,0,.26),(-.08,.03,.36),(.10,.02,.32),(.26,-.02,.24),(0,-.16,.30))]
        ms.append(piece([torus((0,.675,.0),.40,.068,0x3f86d8,sy=.95),tube([(-.12,.65,.40),(-.18,.51,.45),(-.20,.36,.44)],[.065,.08,.05],0x3f86d8,.03),*[ell((-.18-.006*i,.53-.09*i,.44),(.10,.018,.10),0xeaf6ff,op='paint') for i in range(2)]],.026,380))
    if mode=='yeti':
        ms+=[horn(s,.36,1.25,0,0x6fbff0,.34,.11,.8) for s in(-1,1)]+[piece([tube([(x,1.38,.02),(x*1.3,1.60,.0)],[.07,.01],0x8fd8ff)],.018,70) for x in(-.13,.02,.15)]
    a.part('body',ms);limbs(a,C,foot=C,r=.135 if mode!='yeti' else .15,claw=0x6d86a8 if mode=='yeti' else 0xfff4dc,up=mode=='yeti')
    return a
def firey(key,C,D,B,tail=True,wings=False,flamehead=False):
    a=Actor(key)
    core=[ell((0,.56,0),(.43,.41,.36),C),ell((0,1.0,0),(.48,.42,.40),C,.12)] if not flamehead else [ell((0,.56,0),(.43,.47,.40),C),ell((0,.80,0),(.40,.40,.37),C,.14)]
    pr=core+[ell((0,.46,.24),(.28,.28,.20),B,op='paint')]
    F=[0xff7a1a,0xffa726,0xffd23f];rs=np.random.RandomState(3);top=1.30 if not flamehead else 1.08
    for i,(x,z,l) in enumerate([(-.30,0,.30),(-.15,.05,.42),(.02,.04,.56),(.18,.03,.42),(.31,-.02,.30),(-.12,-.18,.44),(.12,-.18,.46),(0,-.30,.34),(-.32,-.18,.26),(.32,-.18,.26)]):
        pr.append(tube([(x,top-.08-abs(x)*.25,z),(x*1.25+.04,top+l*.45,z-.02),(x*1.1-.05*np.sign(x or 1),top+l,z-.05)],[.13,.095,.006],F[i%3 if l<.5 else 2],.05))
    if key!='m_red' or 1:
        for s in(-1,1):pr+=[tube([(s*.42,top-.28,-.02),(s*.58,top-.14,-.02),(s*.62,top+.06,-.04)],[.10,.07,.006],F[0],.05)]
    ms=[piece(pr,.028,1900,smooth_color=.03)];ey=1.10 if not flamehead else .86
    ms+=eye(core,-.165,ey,.108,0xa8401c,look=(.10,-.05))+eye(core,.165,ey,.108,0xa8401c,look=(-.10,-.05))+[brow(core,s*.045,ey+.065,s*.32,ey+.20,.045,D) for s in(-1,1)]+mouth(core,ey-.28,.21,.11,inner=0x7a1a1a,tongue=0xffa24a if flamehead else 0xf27a86)
    a.part('body',ms);limbs(a,C,r=.125,claw=0xffe0b0,army=.72 if not flamehead else .62)
    if tail:a.part('tail',[piece([tube([(0,.36,-.28),(.10,.30,-.52),(.26,.46,-.66),(.30,.72,-.66)],[.14,.10,.09,.13],C),tube([(.30,.70,-.66),(.34,.94,-.66),(.28,1.12,-.62)],[.15,.10,.006],0xffa726,.06),tube([(.34,.72,-.64),(.44,.88,-.62)],[.09,.006],0xffd23f,.04)],.028,480,smooth_color=.03)],(0,.36,-.28))
    if wings:
        for s,n in((-1,'L'),(1,'R')):a.part('wing'+n,bat(s,.26,.84,-.26,D,0xe0506a,.56),(s*.26,.84,-.26))
        a.parts[0][1]+=[piece([torus((0,.76,0),.40,.045,0xc8323c)],.026,200),blob((0,.735,.415),(.06,.065,.035),0xf2bd42,(10,6)),blob((0,.735,.443),(.034,.038,.024),0xb04ae0,(8,5))]
    return a
def ghost(key):
    a=Actor(key);C=0x8a4ed0;D=0x5b2f9e
    core=[ell((0,.92,0),(.46,.45,.40),C),ell((0,.62,-.02),(.36,.34,.31),C,.14)]
    pr=core+[tube([(0,.45,-.03),(.06,.24,-.08),(-.06,.10,-.10),(.10,.02,-.05)],[.25,.17,.10,.012],C,.10)]+[tube([(x,1.28-abs(x)*.3,-.02),(x*1.3+.05,1.50+l*.3,-.05),(x*.9-.08,1.52+l,-.07)],[.14,.10,.008],C if x else 0xa870ea,.06) for x,l in((-.24,.10),(0,.30),(.24,.12))]
    ms=[piece(pr,.028,1200,smooth_color=.05)]+eye(core,-.165,1.0,.112,0x40246e,look=(.1,-.05))+eye(core,.165,1.0,.112,0x40246e,look=(-.1,-.05))+[brow(core,s*.045,1.065,s*.32,1.20,.042,D) for s in(-1,1)]+mouth(core,.72,.19,.10,inner=0x34165c)
    a.part('body',ms)
    for s,n in((-1,'L'),(1,'R')):a.part('arm'+n,[piece([tube([(s*.40,.80,.02),(s*.58,.72,.14),(s*.66,.60,.24)],[.10,.085,.09],C)]+[tube([(s*.66+(i-1)*.06,.60,.28),(s*.68+(i-1)*.08,.52,.40)],[.045,.008],C,.03) for i in range(3)],.024,280)],(s*.40,.80,.02))
    return a
def wizard(key):
    a=Actor(key);C=0x57379c;D=0x3a2470;G=0xe0ac44
    robe=[cyl((0,.42,0),.46,.42,C,.05,r2=.27),ell((0,.80,0),(.33,.22,.28),C,.08)];robe+=[tube([(np.sin(t)*.42,.10,np.cos(t)*.42),(np.sin(t)*.50,-.0,np.cos(t)*.50)],[.09,.03],D,.05) for t in np.arange(9)*2*np.pi/9]+[torus((0,.07,0),.47,.03,G,.01,op='+')]
    hood=[ell((0,1.10,-.03),(.42,.40,.38),C),tube([(0,1.38,-.10),(.03,1.62,-.20),(.12,1.80,-.34)],[.22,.12,.015],C,.10),ell((0,1.06,.20),(.29,.27,.32),0x140c24,op='-',k=.02)]
    ms=[piece(robe,.028,900),piece(hood,.028,900),blob((0,1.06,.06),(.30,.28,.24),0x120b20,(12,8)),piece([torus((0,1.07,.245),.292,.024,G,R=rot(np.pi/2-.0),sy=1)],.018,320)]
    for s in(-1,1):ms+=[piece([tube([(s*.05,1.03,.315),(s*.12,1.085,.30),(s*.20,1.13,.255)],[.026,.044,.012],0xffe14a)],.013,130)]
    ms+=[piece([torus((0,.88,0),.31,.05,D,sy=1.1),wedge([(-.36,0),(.36,0),(.56,-.72),(-.56,-.72)],-.02,.02,D,.015,.05,c=(0,.92,-.28),R=rot(.16))],.028,360),blob((0,.85,.33),(.07,.08,.04),G,(10,6)),blob((0,.85,.36),(.04,.05,.03),0xe03c70,(8,5))]
    a.part('body',ms)
    for s,n in((-1,'L'),(1,'R')):
        m=[piece([tube([(s*.28,.80,.0),(s*.46,.66,.10),(s*.54,.58,.20)],[.10,.12,.15],C),torus((s*.555,.565,.225),.135,.022,G,.01,R=rot(1.0,0,-s*.5))],.026,340),blob((s*.575,.555,.26),(.075,.075,.075),0x2a1c48,(9,6))]
        if s>0:m+=[piece([tube([(.60,.0,.30),(.58,.60,.27),(.60,1.06,.27)],[.032,.036,.045],0x8a5a34),*[tube([(.60,1.06,.27),(.60+x*.14,1.18,.27+z*.14),(.60+x*.09,1.32,.27+z*.09)],[.036,.028,.008],0x8a5a34,.02) for x,z in((1,0),(-1,0),(0,1),(0,-1))]],.022,420),blob((.60,1.20,.27),(.075,.085,.075),0xc05cf0,(10,7))]
        a.part('arm'+n,m,(s*.28,.80,0))
    return a
def boar(key):
    a=Actor(key);C=0x9a6844;D=0x6a4028;S=0xe58a92
    core=[ell((0,.58,0),(.47,.43,.40),C),ell((0,1.0,.02),(.45,.39,.38),C,.12)]
    pr=core+[ell((0,.88,.36),(.21,.165,.17),C,.06),ell((0,.90,.50),(.165,.125,.075),S,.02)]+[ell((s*.062,.905,.575),(.032,.046,.03),0x8a3a48,op='paint') for s in(-1,1)]+[tube([(0,1.33+.02*(2-i),.10-.12*i),(0,1.60-.05*i,.02-.16*i)],[.10,.012],0xd8432e,.04) for i in range(4)]+[tube([(s*.34,1.22,-.02),(s*.50,1.36,-.02),(s*.54,1.46,.02)],[.12,.085,.01],C,.04) for s in(-1,1)]+[tube([(s*.36,1.25,.05),(s*.50,1.37,.04)],[.06,.03],0xd9907c,.01) for s in(-1,1)]
    ms=[piece(pr,.028,1700)]+eye(core,-.175,1.10,.088,0x7a3a18,look=(.1,-.05))+eye(core,.175,1.10,.088,0x7a3a18,look=(-.1,-.05))+[brow(core,s*.05,1.155,s*.31,1.27,.046,D) for s in(-1,1)]
    ms+=[piece([tube([(s*.17,.79,.44),(s*.27,.80,.54),(s*.28,.96,.58)],[.05,.045,.006],0xfff4dc)],.015,120) for s in(-1,1)]+[piece([torus((0,.44,0),.44,.05,0x3a3f52,sy=1.3)],.026,260),blob((0,.44,.42),(.08,.075,.04),0xb9c5d6,(10,6))]
    a.part('body',ms);limbs(a,C,foot=D,r=.14)
    for p in a.parts:
        if p[0] in('armL','armR'):
            s=-1 if p[0][-1]=='L' else 1;p[1].append(piece([ell((s*.47,.80,0),(.17,.15,.17),0x4a5068),*[tube([(s*(.50+.05*i),.90-.03*i,(i-1)*.09),(s*(.56+.07*i),1.02-.05*i,(i-1)*.12)],[.035,.004],0xb9c5d6,.01) for i in range(3)]],.022,300))
    return a
def ice(key):
    a=Actor(key);C=0x4f86d0;D=0x2f5fa8
    core=[ell((0,.56,0),(.46,.42,.39),C),ell((0,.98,0),(.47,.40,.39),C,.10)];rs=np.random.RandomState(2)
    def rock(p):return .018*np.sin(p[:,0]*11+1)*np.sin(p[:,1]*10)*np.sin(p[:,2]*12+2)
    ms=[piece(core,.036,520,noise=rock)]+eye(core,-.165,1.05,.105,0x2a6fd0,look=(.1,-.05))+eye(core,.165,1.05,.105,0x2a6fd0,look=(-.1,-.05))+[brow(core,s*.045,1.115,s*.32,1.24,.05,D) for s in(-1,1)]+mouth(core,.78,.20,.105,inner=0x1c2f5c)
    for x,z,l,r in[(-.30,-.02,.30,.10),(-.13,.0,.46,.12),(.06,-.02,.56,.13),(.24,0,.40,.11),(.36,-.06,.24,.085),(0,-.24,.42,.12),(-.24,-.22,.30,.10),(.22,-.24,.32,.10)]:
        p=np.array([x,1.24-abs(x)*.35,z]);q=np.array([x*.7,1,z*.7]);q/=np.linalg.norm(q);ms.append(crystal(p,q,l,r))
    for s in(-1,1):ms+=[crystal(np.array([s*.38,.72,-.22]),np.array([s*.7,.6,-.4]),.30,.09),crystal(np.array([s*.18,.60,-.34]),np.array([s*.2,.5,-.9]),.26,.09)]
    a.part('body',ms);limbs(a,C,r=.15,claw=0xbfeaff);return a
def crystal(p,d,l,r,c=0x8fdcff,c2=0xe6faff):
    """稜面水晶（硬邊）"""
    d=np.array(d,float);d/=np.linalg.norm(d);u=np.cross(d,[0,0,1]);u=u/np.linalg.norm(u) if np.linalg.norm(u)>1e-3 else np.array([1,0,0]);w=np.cross(d,u);n=6;V=[];N=[];C=[];F=[];a0,a1=col(c),col(c2)
    ring=lambda h,rr:[p+d*h+(u*np.cos(t)+w*np.sin(t))*rr for t in np.arange(n)*2*np.pi/n]
    A,B,T=ring(-.05,r*.8),ring(l*.62,r),p+d*l
    def tri(a,b,c_,q):
        k=len(V);nn=np.cross(b-a,c_-a);nn/=max(np.linalg.norm(nn),1e-9);V.extend([a,b,c_]);N.extend([nn]*3);C.extend(q);F.append((k,k+1,k+2))
    for i in range(n):
        j=(i+1)%n;m=.86+.14*(i%2);tri(A[i],A[j],B[j],[a0*m,a0*m,a1*m]);tri(A[i],B[j],B[i],[a0*m,a1*m,a1*m]);tri(B[i],B[j],T,[a1*m,a1*m,a1])
    m=Mesh(np.array(V),np.array(N),np.array(C),np.array(F));cen=p+d*l*.4
    if ((m.v[m.f].mean(1)-cen)*m.n[m.f[:,0]]).sum()<0:m.f=m.f[:,::-1];m.n=-m.n
    m.prims=[tube([p,p+d*l],[r,.02],c)];m.noao=True;return m
def catm(key):
    a=Actor(key);C=0xf6bf36;D=0xc07a22;W=0xfff3d6
    core=[ell((0,.54,0),(.40,.40,.34),C),ell((0,1.0,0),(.50,.42,.41),C,.10)]
    st=[ell((s*.44,1.04+.09*i,.12),(.12,.020,.16),D,op='paint') for s in(-1,1) for i in(-1,0,1)]+[ell((x,1.38,.12),(.022,.10,.16),D,op='paint') for x in(-.10,0,.10)]
    pr=core+[ell((0,.46,.24),(.25,.27,.18),W,op='paint'),ell((0,.84,.36),(.20,.12,.14),W,op='paint')]+st+[tube([(s*.28,1.26,0),(s*.38,1.46,0),(s*.42,1.62,0)],[.17,.11,.012],C,.03) for s in(-1,1)]
    ms=[piece(pr,.026,1900)]+[piece([tube([(s*.29,1.34,.09),(s*.375,1.46,.075),(s*.41,1.55,.04)],[.09,.06,.01],0xf7a8a0)],.022,110) for s in(-1,1)]
    ms+=eye(core,-.17,1.08,.108,0x7a4a1c,look=(.08,-.05))+eye(core,.17,1.08,.108,0x7a4a1c,look=(-.08,-.05))+[brow(core,s*.05,1.155,s*.31,1.27,.036,D) for s in(-1,1)]+mouth(core,.835,.16,.080)+[blob((0,.95,surf(core,0,.95)+.01),(.045,.032,.035),0xe0707a,(9,6))]
    ms.append(piece([arc((0,1.02,-.02),.55,.05*np.pi,.95*np.pi,.040,0x3a4668),*[cyl((s*.53,1.02,-.01),.155,.07,0x3a4668,.04,R=rot(0,0,np.pi/2)) for s in(-1,1)],*[torus((s*.60,1.02,-.01),.10,.022,0x6fd0ff,R=rot(0,0,np.pi/2)) for s in(-1,1)]],.026,760))
    ms.append(piece([torus((0,.665,0),.36,.062,0xd8403c,sy=.95),tube([(.09,.64,.35),(.12,.50,.40),(.13,.37,.38)],[.06,.075,.05],0xd8403c,.03)],.026,360));ms.append(piece([wedge(star(.07),-.02,.02,0xffd84a,.01,c=(.12,.50,.475))],.011,130))
    a.part('body',ms);limbs(a,C,foot=W,r=.115,claw=None);a.part('tail',[piece([tube([(0,.30,-.28),(.16,.24,-.50),(.36,.38,-.58),(.42,.64,-.52)],[.085,.095,.105,.11],C),ell((.20,.25,-.52),(.05,.3,.3),D,op='paint'),ell((.38,.42,-.56),(.3,.045,.3),D,op='paint'),ell((.43,.68,-.52),(.2,.07,.2),D,op='paint')],.026,420)],(0,.30,-.28));return a
def light(key):
    a=Actor(key);C=0x3a4258
    pr=[box((0,.90,0),(.31,.62,.20),C,.10),cyl((0,.18,0),.09,.16,0x596580,.02),cyl((0,.04,0),.24,.045,0x596580,.02),box((0,1.55,0),(.20,.06,.15),0x596580,.04)]
    ms=[piece(pr,.026,900)]
    for y,c in((1.28,0xff4a40),(.90,0xffc62e),(.52,0x3fd45a)):ms+=[piece([cyl((0,y,.20),.165,.05,0x232a3c,.02,R=rot(np.pi/2)),ell((0,y+.12,.30),(.18,.035,.14),0x232a3c,.03)],.022,260),blob((0,y,.245),(.135,.135,.05),c,(16,8)),blob((-.04,y+.05,.288),(.035,.025,.014),0xffffff,(8,5))]
    core=[box((0,.90,0),(.31,.62,.20),C,.10)]
    for s in(-1,1):ms+=[blob((s*.085,1.30,.285),(.040,.052,.026),0x2a1414,(10,6)),brow([box((0,1.28,.2),(.3,.3,.08),C,.02)],s*.03,1.36,s*.15,1.41,.022,0x7a1a1a)]
    ms.append(piece([arc((0,1.17,.285),.055,np.pi*.15,np.pi*.85,.012,0x5a1414)],.011,70))
    a.part('body',ms);limbs(a,0x596580,armx=.30,army=.86,r=.07,legx=.13,legy=.14,claw=None);return a
def kid(key,helmet=True):
    """搗蛋的小鬼（安全帽、過馬路）：保留原角色的帽子與背包特徵"""
    a=Actor(key);SK=0xffd3b0;J=0x2f55a8 if helmet else 0xf4f7fb;P=0x2a3c70 if helmet else 0x2f62b8
    face=[ell((0,1.18,0),(.38,.36,.34),SK),ell((0,1.06,.03),(.31,.22,.29),SK,.08)]+[ell((s*.38,1.13,0),(.055,.085,.06),SK,.02) for s in(-1,1)]+[ell((s*.21,1.05,.27),(.06,.035,.09),0xffab8e,op='paint') for s in(-1,1)]
    body=[ell((0,.62,0),(.28,.27,.23),J),box((0,.40,0),(.22,.10,.17),P,.07,.05),ell((0,.86,0),(.13,.08,.12),SK,.03)]+([ell((s*.20,.66,.16),(.03,.24,.12),0xffffff,op='paint') for s in(-1,1)] if helmet else [box((0,.42,0),(.3,.10,.3),P,op='paint')])
    ms=[piece(face,.024,620),piece(body,.024,560)]+eye(face,-.145,1.17,.085,0x6a4428,ry=1.25)+eye(face,.145,1.17,.085,0x6a4428,ry=1.25)+[piece([arc((0,1.045,.325),.055,np.pi*1.15,np.pi*1.85,.012,0x8c4538)],.010,80)]
    hair=[ell((0,1.26,-.05),(.40,.34,.36),0x4a3024),ell((0,1.12,-.14),(.37,.28,.28),0x4a3024,.05)]+[tube([(x*.8,1.31,.20),(x,1.29,.30-abs(x)*.2),(x*1.1,1.235+.03*(1-abs(x)*4),.325-abs(x)*.3)],[.05,.05,.008],0x4a3024,.03) for x in(-.24,-.10,.04,.18,.28)];ms.append(piece(hair,.026,620))
    if helmet:ms+=[piece([ell((0,1.36,-.03),(.46,.34,.44),0xffc62e),box((0,1.02,0),(.7,.26,.7),0xffc62e,op='-',k=.01),ell((0,1.36,-.03),(.10,.5,.6),0xffffff,op='paint'),torus((0,1.29,-.03),.445,.024,0x2c3446)],.026,620)]
    else:ms+=[piece([ell((0,1.33,-.03),(.42,.33,.40),0x2f62b8),box((0,1.04,0),(.7,.26,.7),0x2f62b8,op='-',k=.01),ell((0,1.33,.02),(.15,.4,.45),0xffffff,op='paint'),ell((0,1.33,.36),(.28,.03,.20),0x2456a4,.02,R=rot(.2))],.026,560),piece([box((0,.66,-.27),(.21,.24,.11),0xffc62e,.07),box((0,.56,-.37),(.14,.10,.04),0xf0a820,.03)]+[tube([(s*.17,.84,-.12),(s*.19,.80,.14),(s*.20,.56,.20),(s*.20,.46,-.10)],.028,0xf0a820,.01) for s in(-1,1)],.024,520)]
    a.part('body',ms);limbs(a,SK if not helmet else J,foot=0x2456a4 if not helmet else 0x384468,armx=.27,army=.74,r=.075,legx=.12,legy=.24,claw=None,footz=.05);return a
FOES={'m_purple':lambda k:purple(k),'m_bat':lambda k:purple(k,True),'m_bucket':lambda k:slime(k,bucket=True),'m_slime':lambda k:slime(k,crown=1),'s_slime':lambda k:slime(k,crown=2),'m_cyclops':lambda k:furry(k,0x2f8fd8,0x1f6cb4,0x6fc0f2,True),'m_snow':lambda k:furry(k,0xbfe0f8,0x86bdea,0xeaf7ff,mode='snow'),'m_yeti':lambda k:furry(k,0xe8eef8,0xb6c8e2,0xffffff,mode='yeti'),'m_red':lambda k:firey(k,0xd93a2e,0xa02018,0xf6b860),'m_fire':lambda k:firey(k,0xf07a24,0xb84a14,0xffc45c,tail=False,wings=True),'s_flame':lambda k:firey(k,0xe8482a,0xa42a14,0xff9a3c,tail=False,flamehead=True),'s_ghost':ghost,'s_wizard':wizard,'s_boar':boar,'s_ice':ice,'m_cat':catm,'s_light':light,'s_cross':lambda k:kid(k,False),'s_helmet':lambda k:kid(k,True)}
def chest():
    a=Actor('chest');W,G,D=0x8a5230,0xf2bd42,0x5e3820
    a.part('body',[piece([box((0,.33,0),(.60,.32,.40),W,.05),box((0,.52,0),(.52,.22,.32),D,.02,op='-',k=.01)]+[box((0,y,.40),(.56,.012,.02),D,.005,op='paint') for y in(.22,.40)],.026,420),piece([box((s*.42,.33,0),(.065,.335,.42),G,.03) for s in(-1,1)]+[box((0,.60,0),(.62,.045,.42),G,.02),box((0,.62,0),(.53,.2,.33),G,.02,op='-',k=.005),box((0,.05,0),(.62,.05,.42),G,.03)],.026,560),piece([ell((x,.54+h,z),(.15,.09,.13),0xffd84a,.02) for x,z,h in((-.3,.05,0),(0,.1,.05),(.3,.04,0),(-.15,-.12,.02),(.16,-.12,.03))]+[ell((.02,.66,.0),(.09,.09,.09),0x4fb4f0,.01)],.026,420)])
    lid=[cyl((0,.66,0),.40,.60,W,.05,R=rot(0,0,np.pi/2)),box((0,.36,0),(.8,.30,.6),W,op='-',k=.01)];gb=[cyl((s*.42,.66,0),.425,.065,G,.03,R=rot(0,0,np.pi/2)) for s in(-1,1)]+[cyl((0,.66,0),.425,.05,G,.02,R=rot(0,0,np.pi/2)),box((0,.36,0),(.8,.30,.6),G,op='-',k=.01),box((0,.60,.43),(.10,.12,.04),G,.03),ell((0,.60,.475),(.028,.04,.03),0x3a2414,op='paint')]
    a.part('lid',[piece(lid,.028,380),piece(gb,.026,620)],(0,.66,-.40));return a
# ---------------------------------------------------------------- 小石獅
def lion():
    a=Actor('lion');S,L,D=0xb9ab98,0xe4d6bf,0x8d7c68
    def curl(x,y,z,r,back=False,ang=0,side=0):
        R=(rot(0,np.pi,0) if back else np.eye(3))@rot(0,side,0)@rot(0,0,ang);n=R[:,2];return [ell((x,y,z),(r,r,r*.80),S,.035,R=R),spiral(np.array([x,y,z])+n*r*.62,r*.80,1.35,r*.17,L,R=R,k=.008)]
    HY=1.27
    # 頭：圓臉＋一圈捲捲的鬃毛
    skull=[ell((0,HY,0),(.45,.42,.39),S),ell((0,HY-.16,.12),(.36,.24,.32),S,.08),ell((0,HY-.055,.40),(.115,.075,.085),S,.03)]+[ell((s*.20,HY-.125,.32),(.165,.125,.13),L,.04) for s in(-1,1)]+[ell((s*.045,HY-.075,.475),(.026,.018,.03),0x4a3c30,op='paint') for s in(-1,1)]
    face=list(skull);mane=[]
    for i in range(11):
        t=i*2*np.pi/11;mane+=curl(np.sin(t)*.455,HY+.02+np.cos(t)*.385,-.02,.142+(i%2)*.02,False,t*.7,side=np.sin(t)*.7)
    for i,(x,y) in enumerate([(-.25,.24),(.02,.30),(.28,.20),(-.33,-.03),(-.08,.04),(.19,-.03),(-.19,-.25),(.07,-.27),(.32,-.22)]):mane+=curl(x,HY+y,-.27-.06*(1-abs(x)*2),.150,True,i*.58)
    mane+=curl(0,HY+.44,.08,.17,ang=.2)+curl(-.23,HY+.385,.10,.125,ang=.45)+curl(.23,HY+.385,.10,.125,ang=-.45)
    head=[piece(skull,.022,1100),piece(mane,.022,6200,smooth_color=.008)]
    head+=[piece([ell((s*.41,HY+.27,.03),(.155,.15,.095),S),ell((s*.415,HY+.265,.095),(.095,.09,.05),0xc9958a,.01)],.020,220) for s in(-1,1)]
    for s in(-1,1):head.append(piece([tube([(s*.07,HY+.215,.405),(s*.17,HY+.255,.385),(s*.30,HY+.250,.315)],[.040,.052,.036],D,.02),spiral((s*.30,HY+.250,.335),.065,1.2,.016,L,R=rot(0,s*.5,0))],.016,340))
    head+=[blob((0,HY-.20,.375),(.205,.085,.075),0x5a2422,(18,9))]+[piece([tube([(s*.135,HY-.135,.435),(s*.135,HY-.215,.445)],[.030,.005],0xfffaf0)],.011,60) for s in(-1,1)]
    head+=curl_mesh(curl(0,HY-.395,.17,.095,ang=.2))
    head+=[piece([ell((0,HY+.285,.395),(.085,.105,.035),0xf2bd42)],.018,140),blob((0,HY+.285,.425),(.050,.066,.026),0x3fb0f0,(10,7))]
    a.part('body',[piece([ell((0,.60,0),(.36,.36,.29),S),ell((0,.585,.17),(.255,.265,.155),L,.02,op='paint'),ell((0,.88,0),(.20,.12,.18),S,.06)],.024,900),
       piece([torus((0,.945,.0),.275,.062,0xd23a30,sy=1.0)],.022,420),*[blob((np.sin(t)*.325,.935,np.cos(t)*.325),(.030,.030,.022),0xf2bd42,(7,5)) for t in(-1.0,-.5,.5,1.0)],
       piece([ell((0,.795,.325),(.105,.115,.105),0xf2bd42),torus((0,.785,.325),.108,.012,0xffe08a,.008),box((0,.70,.41),(.012,.045,.05),0x6a4a14,.005,op='paint'),ell((0,.735,.415),(.028,.028,.04),0x6a4a14,op='paint')],.017,420)])
    a.part('head',head,(0,HY,0))
    for s,n in((-1,'L'),(1,'R')):a.part('eye'+n,eye(face,s*.180,HY+.085,.118,0x5a3418,ry=1.16,look=(-s*.07,-.03)),(s*.178,HY+.085,.34),'head')
    a.part('jaw',[piece([ell((0,HY-.275,.25),(.245,.085,.19),S),ell((0,HY-.235,.31),(.13,.035,.10),0xe0646a,.01)],.020,320)]+[piece([tube([(s*.115,HY-.245,.40),(s*.115,HY-.185,.415)],[.026,.005],0xfffaf0)],.011,50) for s in(-1,1)],(0,HY-.255,.10),'head')
    for s,n in((-1,'L'),(1,'R')):
        a.part('arm'+n,[piece([tube([(s*.31,.80,.0),(s*.41,.64,.04),(s*.43,.56,.09)],[.125,.110,.115],S),ell((s*.435,.535,.11),(.145,.125,.145),S,.04)]+[ell((s*.435+(i-1)*.075,.51,.225),(.050,.055,.05),L,.02) for i in range(3)],.022,420)]+[piece(curl(s*.40,.72,-.02,.075,ang=s*.5,side=s*1.3),.013,260)],(s*.31,.80,0))
        a.part('leg'+n,[piece([tube([(s*.18,.42,0),(s*.19,.20,.01)],[.165,.155],S),ell((s*.20,.105,.07),(.195,.115,.235),S,.05)]+[ell((s*.20+(i-1)*.105,.075,.265),(.062,.062,.055),L,.02) for i in range(3)],.022,460)],(s*.18,.42,0))
    a.part('tail',[piece(curl(0,.50,-.40,.185,True,.4)+[tube([(0,.44,-.24),(0,.48,-.36)],[.09,.09],S,.04)],.017,700)],(0,.44,-.26))
    cv=[(-.30,0),(.30,0),(.47,-.62),(.24,-.68),(0,-.64),(-.24,-.68),(-.47,-.62)]
    a.part('scarf',[piece([wedge(cv,-.018,.018,0xd23a30,.014,c=(0,.95,-.27),R=rot(.26)),tube([(x,.95+y*.966,-.27+y*.26*-1+.0) for x,y in[(-.46,-.61),(-.24,-.67),(0,-.63),(.24,-.67),(.46,-.61)]],.018,0xf2bd42,.008)],.022,520)],(0,.94,-.27))
    return a
def curl_mesh(p): return [piece(p,.014,300)]
# ---------------------------------------------------------------- 動物夥伴（約 1.15 高）
def animal(k):
    a=Actor(k);A=dict(cat=(0xf0a24a,0xfff2dc),dog=(0xc08a54,0xfff0d8),rabbit=(0xf6eee2,0xffffff),pig=(0xf7a6ac,0xfcc6c6),cow=(0xfbf6ee,0xfbf6ee),bear=(0x9a6440,0xe0b98c),frog=(0x6cc04a,0xdcf3b4),bird=(0x4fa8ea,0xeaf6ff),duck=(0xffd84a,0xfff0a8));C,W=A[k];HY=.80
    core=[ell((0,HY,.06),(.315,.285,.275),C)];pr=list(core);body=[ell((0,.36,-.02),(.245,.25,.27),C),ell((0,.33,.16),(.165,.18,.12),W,op='paint')]
    ink=0x3a2a28;ms=[];ear=[]
    if k=='cat':pr+=[ell((0,HY-.10,.30),(.15,.09,.10),W,.03)]+[tube([(s*.17,HY+.18,.03),(s*.225,HY+.33,.02),(s*.245,HY+.42,.02)],[.115,.075,.01],C,.02) for s in(-1,1)]+[ell((x,HY+.26,.18),(.018,.07,.12),0xc06a24,op='paint') for x in(-.07,0,.07)]+[ell((s*.30,HY+.0+.07*i,.12),(.08,.014,.12),0xc06a24,op='paint') for s in(-1,1) for i in(0,1)]+[ell((s*.215,HY+.27,.095),(.055,.085,.05),0xf7a8a0,op='paint') for s in(-1,1)]
    if k=='dog':pr+=[ell((0,HY-.09,.30),(.155,.10,.13),W,.04),ell((.14,HY+.07,.27),(.12,.13,.12),0x8a5a34,op='paint')];ear=[piece([tube([(s*.22,HY+.20,.02),(s*.34,HY+.12,.04),(s*.35,HY-.10,.07)],[.08,.095,.085],0x8a5a34)],.022,200) for s in(-1,1)]
    if k=='rabbit':pr+=[ell((0,HY-.09,.30),(.13,.08,.10),W,.03)]+[tube([(s*.10,HY+.20,.0),(s*.14,HY+.44,-.02),(s*.17,HY+.64,-.01)],[.085,.092,.05],C,.03) for s in(-1,1)]+[ell((s*.142,HY+.44,.075),(.046,.19,.05),0xf7b0b4,op='paint') for s in(-1,1)]
    if k=='pig':pr+=[tube([(s*.17,HY+.20,.04),(s*.26,HY+.33,.06),(s*.27,HY+.31,.16)],[.09,.075,.02],C,.03) for s in(-1,1)]
    if k=='cow':pr+=[ell((0,HY-.12,.27),(.20,.125,.14),0xf7b6ae,.03),ell((-.18,HY+.10,.20),(.13,.15,.15),0x4a3c38,op='paint')];body+=[ell((.20,.42,.02),(.11,.12,.14),0x4a3c38,op='paint'),ell((-.17,.26,-.16),(.13,.10,.12),0x4a3c38,op='paint')];ear=[piece([tube([(s*.27,HY+.13,.02),(s*.42,HY+.12,.04)],[.055,.075],C if s>0 else 0x4a3c38)],.022,120) for s in(-1,1)]+[piece([tube([(s*.13,HY+.24,.02),(s*.17,HY+.34,.02),(s*.13,HY+.42,.03)],[.045,.035,.008],0xf0dcae)],.015,90) for s in(-1,1)]
    if k=='bear':pr+=[ell((0,HY-.09,.30),(.15,.105,.12),W,.03)]+[ell((s*.235,HY+.22,.02),(.115,.115,.075),C,.02) for s in(-1,1)]+[ell((s*.235,HY+.22,.08),(.062,.062,.04),W,op='paint') for s in(-1,1)]
    if k=='frog':
        core=[ell((0,HY-.02,.06),(.35,.245,.28),C)];pr=core+[ell((0,HY-.16,.12),(.30,.13,.23),W,op='paint')]+[ell((s*.175,HY+.215,.12),(.125,.125,.115),C,.03) for s in(-1,1)]
    if k=='bird':pr+=[tube([(x,HY+.24,.06),(x*1.8,HY+.40,-.02+abs(x))],[.055,.008],0x2f7cc4,.02) for x in(-.06,0,.06)]+[ell((0,HY-.09,.24),(.19,.16,.13),W,op='paint')]
    if k=='duck':pr+=[tube([(x,HY+.24,.02),(x*2,HY+.37,-.05)],[.05,.008],C,.02) for x in(-.04,.05)]
    ms.append(piece(pr,.021,1150));ms+=ear;fc=pr
    if k=='frog':
        for s in(-1,1):ms+=[blob((s*.175,HY+.235,.205),(.082,.088,.05),0xffffff,(12,7)),blob((s*.170,HY+.235,.238),(.05,.06,.035),0x20302a,(10,6)),blob((s*.170-.016,HY+.26,.262),(.016,.018,.014),0xffffff,(6,4))]
        ms.append(piece([arc((0,HY+.03,.325),.13,np.pi*1.14,np.pi*1.86,.013,0x2f6a28)],.011,120))
    else:
        for s in(-1,1):
            x=s*.135;z=surf(fc,x,HY+.03);n=nrm(fc,(x,HY+.03,z));R=facing(n);c=np.array([x,HY+.03,z]);ms+=[blob(c-n*.006,(.052,.068,.028),0x241c20,(12,7),R),blob(c+n*.017+[-.014,.022,0],(.018,.021,.014),0xffffff,(7,5),R),blob(c+n*.014+[.014,-.022,0],(.009,.010,.012),0xffffff,(6,4),R)]
            z=surf(fc,s*.215,HY-.075);ms.append(blob((s*.215,HY-.075,z-.004),(.045,.025,.015),0xff9d94,(9,5),facing(nrm(fc,(s*.215,HY-.075,z)))))
        if k in('bird','duck'):ms.append(piece([ell((0,HY-.05,.36),(.10 if k=='duck' else .055,.032,.13 if k=='duck' else .09),0xff9c2e),ell((0,HY-.085,.34),(.08 if k=='duck' else .045,.022,.09),0xe67e18,.01)],.015,220))
        elif k=='pig':ms+=[piece([ell((0,HY-.055,.335),(.105,.08,.06),0xf28a94)],.018,140)]+[blob((s*.038,HY-.05,.390),(.017,.026,.012),0xa84a58,(7,5)) for s in(-1,1)]
        elif k=='cow':ms+=[blob((s*.075,HY-.09,.405),(.020,.028,.014),0x9a5450,(7,5)) for s in(-1,1)]
        else:
            z=surf(fc,0,HY-.045);ms.append(blob((0,HY-.045,z+.004),(.040,.028,.026),ink if k in('dog','bear') else 0xe07a80,(9,6)))
        if k not in('bird','duck'):
            y=HY-(.17 if k in('cow','pig') else .115);z=surf(fc,0,y);ms.append(piece([arc((s*.032,y+.012,z+.003),.032,np.pi*1.05,np.pi*1.95,.0085,ink) for s in(-1,1)],.008,130))
    if k in('bird','duck'):
        body=[ell((0,.36,-.02),(.255,.25,.29),C),ell((0,.33,.17),(.17,.18,.12),W,op='paint'),tube([(0,.42,-.26),(0,.52,-.42)],[.10,.03],C,.05)];wings=[(s,piece([ell((s*.245,.40,-.02),(.055,.135,.19),0x2f7cc4 if k=='bird' else 0xf4c02c,R=rot(.25))],.021,180)) for s in(-1,1)]
        a.part('body',[piece(body,.024,520),piece([torus((0,.565,.02),.185,.030,0x3a78d0,sy=1.2)],.018,220),blob((0,.545,.215),(.036,.036,.026),0xf2bd42,(8,5))]);[a.part('wing'+('L' if s<0 else 'R'),[m],(s*.22,.50,0)) for s,m in wings]
    else:
        a.part('body',[piece(body,.024,560),piece([torus((0,.565,.02),.20,.032,{'cat':0x3a78d0,'dog':0xd8403c,'rabbit':0x7a5cd0,'pig':0x3a9a6a,'cow':0xd8403c,'bear':0x3a78d0,'frog':0xf0a030}[k],sy=1.2)],.018,240),blob((0,.545,.23),(.038,.038,.028),0xf2bd42,(8,5))])
        T=dict(cat=[tube([(0,.26,-.24),(.10,.26,-.40),(.16,.44,-.46),(.10,.60,-.42)],[.055,.052,.05,.055],C)],dog=[tube([(0,.34,-.24),(.03,.50,-.36),(-.02,.62,-.34)],[.06,.055,.04],C)],rabbit=[ell((0,.30,-.30),(.10,.10,.09),W)],pig=[spiral((0,.36,-.30),.07,1.4,.020,0xf28a94,R=rot(0,np.pi,0))],cow=[tube([(0,.40,-.25),(.04,.30,-.36),(.03,.16,-.36)],[.026,.022,.022],C),ell((.03,.13,-.36),(.045,.06,.045),0x4a3c38,.01)],bear=[ell((0,.32,-.28),(.07,.07,.06),C)]).get(k)
        if T:a.part('tail',[piece(T,.016,200)],(0,.32,-.24))
        for s,n in((-1,'L'),(1,'R')):a.part('arm'+n,[piece([tube([(s*.19,.46,.04),(s*.27,.32,.10)],[.068,.062],C),ell((s*.275,.30,.11),(.068,.06,.07),W if k in('cat','dog','bear') else C,.03)],.020,150)],(s*.19,.46,.04))
    a.part('head',ms,(0,.58,0))
    fc_={'bird':0xff9c2e,'duck':0xff9c2e,'cow':0x4a3c38,'pig':0xe07a84}.get(k,C)
    for s,n in((-1,'L'),(1,'R')):a.part('leg'+n,[piece([tube([(s*.12,.20,.0),(s*.125,.08,.01)],[.075,.07],C if k not in('bird','duck') else 0xff9c2e),ell((s*.13,.055,.055),(.082,.055,.115),fc_,.03)],.020,150)],(s*.12,.20,0))
    return a
if __name__=='__main__':
    OUT=sys.argv[1];which=sys.argv[2] if len(sys.argv)>2 else 'all';only=sys.argv[3:];os.makedirs(OUT,exist_ok=True)
    if which in('all','lion'):g=Glb();n=lion().build(g);g.save(OUT+'/lion.glb');print('lion',n,flush=True)
    if which in('all','foes'):
        for k,f in FOES.items():
            if only and k not in only:continue
            g=Glb();n=f(k).build(g);g.save(f'{OUT}/{k}.glb');print(k,n,flush=True)
        if not only:g=Glb();n=chest().build(g);g.save(OUT+'/chest.glb');print('chest',n)
    if which in('all','animals'):
        g=Glb()
        for k in ['cat','dog','rabbit','pig','cow','bear','frog','bird','duck']:print(k,animal(k).build(g),flush=True)
        g.save(OUT+'/animals.glb')
