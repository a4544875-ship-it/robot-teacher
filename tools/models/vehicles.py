"""單字飛車的三台車、小機老師、小火車、魔法飛船、隕石、熱氣球、雲：原創雕塑"""
import sys
from sculpt import *
from creatures import Actor,surf,nrm,facing
def wheel(x,z,r=.40,w=.17,rim=0xd4dde8,hub=0xf2bd42):
    R=rot(0,0,np.pi/2);s=np.sign(x);c=(x,r,z);o=(x+s*w*.62,r,z)
    return [piece([cyl(c,r,w,0x1f2530,.07,R=R)],.03,260),piece([cyl(o,r*.64,.05,rim,.02,R=R)]+[box((o[0]+s*.035,r+np.cos(t)*r*.30,z+np.sin(t)*r*.30),(.022,r*.30,.045),0xf4f8fc,.015,.01,R=rot(-t)) for t in np.arange(5)*2*np.pi/5]+[ell((o[0]+s*.045,r,z),(.05,.085,.085),hub,.01)],.020,320)]
def ribbon(pr,x0,x1,z0,z1,c,nx=3,nz=22,off=.010,taper=0):
    """貼在車身上的賽車飾條：從正上方找車身高度，邊緣乾淨俐落"""
    V=[];Y=np.linspace(1.9,.3,420)
    for z in np.linspace(z0,z1,nz):
        for x in np.linspace(x0,x1,nx):
            d=field(pr,np.c_[np.full(420,x),Y,np.full(420,z)]);i=np.argmax(d<.002);V.append([x,Y[i] if d[i]<.002 else np.nan,z])
    V=np.array(V);ok=~np.isnan(V[:,1]);F=[]
    for i in range(nz-1):
        for j in range(nx-1):
            a=i*nx+j;q=(a,a+1,a+nx+1,a+nx)
            if all(ok[k] for k in q) and np.ptp(V[list(q),1])<.16:F+=[(q[0],q[2],q[1]),(q[0],q[3],q[2])]
    V[~ok,1]=0;N=np.stack([(field(pr,V+np.eye(3)[i]*.01)-field(pr,V-np.eye(3)[i]*.01)) for i in range(3)],1);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
    m=Mesh(V+N*off,N,np.tile(col(c),(len(V),1)),np.array(F));m.prims=[];m.noao=True;return m
def car(name,C,C2,A,kind):
    """車頭朝 -z；約 2.1 寬、3.9 長"""
    a=Actor(name);gl=0x2c4a6a;ms=[]
    W=.93
    if kind=='aero':
        b=[box((0,.50,.05),(W,.26,1.85),C,.22),ell((0,.62,-.95),(.88,.26,1.10),C,.12),ell((0,.70,1.05),(.92,.32,.90),C,.14)]+[ell((s*.72,.62,z),(.30,.38,.58),C,.12) for s in(-1,1) for z in(-1.12,1.15)]
        roof=[ell((0,.90,.22),(.66,.46,1.10),gl)];top=[ell((0,1.02,.30),(.60,.36,.92),C),box((0,.78,.3),(.9,.36,1.3),C,op='-',k=.02)]
    elif kind=='rally':
        b=[box((0,.58,.05),(W,.32,1.72),C,.20),box((0,.72,-1.0),(.80,.20,.75),C,.16,.10)]+[ell((s*.74,.62,z),(.30,.42,.60),C,.08) for s in(-1,1) for z in(-1.12,1.15)]
        roof=[box((0,1.06,.42),(.74,.36,1.02),gl,.22)];top=[box((0,1.38,.46),(.68,.085,.80),C,.07)]+[tube([(s*.66,1.36,-.20),(s*.76,.86,-.62)],.05,C,.03) for s in(-1,1)]+[tube([(s*.70,1.36,1.18),(s*.78,.88,1.42)],.075,C,.03) for s in(-1,1)]+[tube([(s*.72,1.36,.45),(s*.79,.88,.45)],.045,C,.02) for s in(-1,1)]
    else:
        b=[box((0,.46,.05),(W,.22,1.88),C,.16),ell((0,.56,-1.05),(.86,.20,1.0),C,.10),box((0,.66,.95),(.84,.22,.95),C,.16,.12)]+[ell((s*.76,.60,z),(.27,.38,.60),C,.10) for s in(-1,1) for z in(-1.12,1.15)]
        roof=[ell((0,.86,.05),(.60,.42,1.15),gl)];top=[ell((0,.96,.20),(.50,.34,.95),C),box((0,.72,.2),(.9,.36,1.4),C,op='-',k=.02)]
    arch=[cyl((s*1.02,.42,z),.50,.22,0x161b24,.02,R=rot(0,0,np.pi/2),op='-',k=.02) for s in(-1,1) for z in(-1.12,1.15)]
    st=[];rb=[]
    if kind=='aero':rb=[(s*.10,s*.25,-1.78,1.75,C2) for s in(-1,1)]
    if kind=='nova':rb=[(-.10,.10,-1.82,1.75,A),(-.52,-.46,-1.75,-.75,A),(.46,.52,-1.75,-.75,A)]
    if kind=='rally':rb=[(-.50,-.22,-1.62,1.5,C2),(-.16,-.08,-1.62,1.5,A)]
    full=b+arch+top;ms+=[ribbon(full,*q) for q in rb];ms.append(piece(b+arch+st,.036,2400));ms.append(piece(roof,.045,420));ms.append(piece(top,.034,620))
    ms.append(blob((-.26,1.10 if kind!='rally' else 1.16,-.34),(.05,.016,.22),0x9fc4e4,(8,5),rot(.7)))
    # 前後燈、保險桿、後照鏡、尾翼
    F=-1.80 if kind!='rally' else -1.68
    for s in(-1,1):
        ms+=[piece([ell((s*.60,.60,F+.10),(.21,.10,.14),0xeafcff,.02)],.026,110),blob((s*.60,.60,F-.01),(.13,.055,.04),0xffffff,(10,6)),piece([box((s*.56,.64,1.86 if kind!='rally' else 1.74),(.24,.065,.05),0xff4438,.03)],.024,90),piece([tube([(s*.82,.88,-.42),(s*1.02,.94,-.44)],[.03,.05],C),ell((s*1.05,.95,-.44),(.10,.075,.075),C2 if kind=='rally' else C,.03)],.024,120)]
    ms.append(piece([box((0,.36,F-.02),(.50,.10,.06),0x1c2330,.03)]+[box((x,.36,F-.06),(.012,.07,.05),0x8a98aa,.005,.005) for x in(-.3,-.15,0,.15,.3)],.024,200))
    ms+=[piece([cyl((s*.36,.34,1.92 if kind!='rally' else 1.78),.085,.09,0xb9c5d6,.02,R=rot(np.pi/2)),cyl((s*.36,.34,2.0 if kind!='rally' else 1.86),.055,.05,0x1c2330,.01,R=rot(np.pi/2),op='-',k=.005)],.018,150) for s in(-1,1)]
    if kind=='aero':ms.append(piece([ell((0,1.02,1.72),(.92,.045,.22),C2,R=rot(-.12))]+[tube([(s*.55,.80,1.62),(s*.60,1.00,1.70)],.045,C2,.02) for s in(-1,1)],.028,320))
    if kind=='nova':ms.append(piece([ell((0,1.22,1.70),(1.02,.05,.27),A,R=rot(-.16))]+[tube([(s*.52,.78,1.55),(s*.56,1.20,1.68)],.05,0x1c2330,.02) for s in(-1,1)]+[box((s*1.0,1.20,1.70),(.03,.15,.27),A,.02,.02) for s in(-1,1)],.028,420))
    if kind=='rally':ms+=[piece([box((0,1.50,1.32),(.70,.045,.20),A,.03)]+[tube([(s*.5,1.40,1.15),(s*.5,1.50,1.28)],.04,C,.02) for s in(-1,1)]+[box((0,1.50,.10),(.17,.07,.24),C2,.05)],.026,320),piece([box((0,.50,F-.06),(.66,.04,.04),0x596580,.02)],.026,60)]+[m for x in(-.36,-.12,.12,.36) for m in(piece([cyl((x,.74,F-.05),.115,.05,0x2c3446,.02,R=rot(np.pi/2))],.024,100),blob((x,.74,F-.10),(.085,.085,.03),0xffe9a0,(9,5)))]
    a.part('body',ms)
    for n,x,z in(('wheelFL',-1.0,-1.12),('wheelFR',1.0,-1.12),('wheelBL',-1.0,1.15),('wheelBR',1.0,1.15)):a.part(n,wheel(x*.93,z,rim=0xd4dde8 if kind!='nova' else 0x596580,hub=A),(x*.93,.40,z))
    return a
def bot():
    """小機老師：白藍機器人（和學習頁的 3D 機器人同造型方向）"""
    a=Actor('bot');W,B,G=0xf6f9fd,0x3f86e0,0xf2bd42;HY=1.02
    h=[ell((0,HY,0),(.40,.33,.34),W),box((0,HY,.05),(.34,.24,.26),W,.18,.06)]
    ms=[piece(h,.026,760),piece([box((0,HY,.26),(.275,.185,.09),0x1b2c4c,.085)],.022,320)]+[blob((s*.115,HY+.015,.352),(.045,.062,.018),0x6fe6ff,(12,7)) for s in(-1,1)]+[blob((s*.115-.012,HY+.04,.368),(.014,.016,.008),0xffffff,(6,4)) for s in(-1,1)]+[piece([arc((0,HY-.055,.352),.055,np.pi*1.15,np.pi*1.85,.012,0x6fe6ff)],.010,80)]+[blob((s*.20,HY-.055,.345),(.032,.018,.012),0xff9db0,(8,5)) for s in(-1,1)]
    ms+=[piece([cyl((s*.41,HY,.0),.115,.06,B,.035,R=rot(0,0,np.pi/2)),ell((s*.47,HY,0),(.03,.06,.06),G,.01)],.022,220) for s in(-1,1)]+[piece([tube([(0,HY+.31,0),(0,HY+.46,0)],.025,0x9fb0c8),ell((0,HY+.50,0),(.065,.065,.065),G,.01)],.018,160)]
    b=[ell((0,.50,0),(.27,.25,.22),W),ell((0,.36,0),(.24,.14,.20),B,.04)]
    a.part('body',[piece(b,.024,560),piece([torus((0,.71,0),.17,.035,B)],.02,160),piece([ell((0,.54,.205),(.095,.095,.04),B)],.018,130),piece([wedge(star(.062),-.014,.014,0xffe27a,.008,c=(0,.54,.250))],.009,110)])
    a.part('head',ms,(0,.74,0))
    for s,n in((-1,'L'),(1,'R')):a.part('arm'+n,[piece([tube([(s*.27,.62,0),(s*.39,.50,.04),(s*.42,.40,.10)],[.055,.05,.055],0xb9c8dc),ell((s*.42,.38,.11),(.085,.08,.085),B,.02)],.020,220)],(s*.27,.62,0));a.part('leg'+n,[piece([tube([(s*.12,.30,0),(s*.125,.12,0)],.06,0xb9c8dc),ell((s*.13,.07,.04),(.105,.07,.145),B,.03)],.020,200)],(s*.12,.30,0))
    return a
def train():
    """森林車站的小火車：車頭朝 +x，三節"""
    out=[];N,B,G,I=0x2f62a8,0x4a8fdc,0xf2bd42,0xfff3df
    def base(L,c):return [box((0,.40,0),(L,.13,.70),c,.08)]
    a=Actor('loco');ms=[piece(base(1.18,N)+[box((1.14,.30,0),(.10,.16,.58),0xd8473c,.05,.02)],.032,380),piece([cyl((.32,1.02,0),.50,.78,B,.08,R=rot(0,0,np.pi/2)),ell((1.10,1.02,0),(.12,.42,.42),N,.05)],.032,620),piece([torus((x,1.02,0),.50,.040,G,R=rot(0,0,np.pi/2)) for x in(-.05,.45,.95)],.026,520)]
    ms+=[piece([cyl((.68,1.68,0),.15,.24,N,.03,r2=.19),cyl((.68,1.93,0),.25,.045,G,.03)],.026,280),piece([ell((.18,1.56,0),(.17,.14,.17),G)],.024,160),piece([box((-.72,1.15,0),(.42,.68,.62),N,.06),box((-.72,1.36,0),(.30,.22,.8),0xa8dcf4,.05,.01,op='paint'),box((-.72,1.36,0),(.6,.22,.42),0xa8dcf4,.05,.01,op='paint')],.032,760),piece([box((-.72,1.92,0),(.58,.075,.80),0xd8473c,.06)],.03,200),blob((1.235,1.02,0),(.05,.17,.17),0xfff0b0,(12,7))]
    a.part('body',ms);out.append((a,1.18))
    for nm,c in(('wagon_a',0xd8473c),('wagon_b',0x3a9a6a)):
        a=Actor(nm);ms=[piece(base(1.12,N),.034,300),piece([box((0,.78,0),(1.10,.28,.66),c,.08),box((0,.98,0),(.98,.22,.54),0x7a4c2c,.05,op='-',k=.02)],.034,560),piece([box((0,1.03,0),(1.14,.045,.70),G,.03),box((0,1.05,0),(1.01,.2,.57),G,.04,op='-',k=.005)],.028,420)]+[blob((x,.78,s*.665),(.13,.13,.025),I,(12,6)) for x in(-.62,0,.62) for s in(-1,1)]
        if nm=='wagon_a':ms+=[piece([tube([(x,1.0,z),(x,1.92,z)],.035,G) for x in(-1,1) for z in(-.58,.58)],.022,200),piece([box((0,2.0,0),(1.22,.06,.80),N,.05),ell((0,2.0,0),(1.05,.22,.70),N,.05)],.036,420)]
        a.part('body',ms);out.append((a,1.12))
    for a,L in out:
        for i,x in enumerate((-.72,.72)):
            for s in(-1,1):a.part(f'w{i}{"L" if s<0 else "R"}',[piece([cyl((x,.34,s*.76),.33,.055,0x2c3446,.03,R=rot(np.pi/2)),torus((x,.34,s*.80),.25,.022,G,.005,R=rot(np.pi/2)),box((x,.34,s*.80),(.22,.025,.02),G,.01,.005),box((x,.34,s*.80),(.025,.22,.02),G,.01,.005),ell((x,.34,s*.82),(.07,.07,.03),G,.005)],.022,280)],(x,.34,s*.76))
    return [a for a,_ in out]
def misc():
    R=[]
    a=Actor('ship');W,B,G=0xf4f8fd,0x3f86e0,0xf2bd42
    a.part('body',[piece([ell((0,0,-.1),(.46,.34,1.45),W),ell((0,.02,-1.28),(.20,.16,.34),0xe8503c,.05),box((0,-.02,.2),(.05,.6,1.2),B,.02,.02,op='paint')],.036,900),piece([ell((0,.24,-.35),(.30,.26,.52),0x58c4f4)],.034,260),blob((-.08,.44,-.55),(.05,.03,.12),0xffffff,(8,5)),*[piece([wedge([(0,-.75),(s*1.35,.62),(s*1.38,.88),(s*.3,.70),(0,.72)][::s],-.045,.045,B,.03,c=(s*.20,-.06,.15),R=rot(np.pi/2)),ell((s*1.55,-.06,.86),(.075,.075,.30),0xe8503c,.03)],.036,300) for s in(-1,1)],*[piece([cyl((s*.42,-.05,.95),.19,.36,0x596a86,.05,R=rot(np.pi/2),r2=.15),torus((s*.42,-.05,1.28),.17,.03,G,R=rot(np.pi/2))],.028,300) for s in(-1,1)],piece([tube([(0,.20,.75),(0,.62,1.12)],[.10,.05],B),box((0,.62,1.14),(.03,.05,.18),G,.02)],.028,160)]);R.append(a)
    for i in range(3):
        rs=np.random.RandomState(i+4);cr=[ell(v/np.linalg.norm(v)*.98,rs.uniform(.16,.30),0x5e5478,.05,op='-') for v in rs.randn(9,3)];f=rs.uniform(2.2,4,3);ph=rs.uniform(0,6,3)
        a=Actor(f'rock{i}');a.part('body',[piece([ell((0,0,0),(1.0,.88,.94),0x8d82a8)]+cr,.075,620,noise=lambda p,f=f,ph=ph:.09*np.sin(p[:,0]*f[0]+ph[0])*np.sin(p[:,1]*f[1]+ph[1])*np.sin(p[:,2]*f[2]+ph[2]))]);R.append(a)
    for i,(c,d) in enumerate([(0xf25a50,0xfff3df),(0x4a90e0,0xffd84a),(0x7a5cd0,0xff9ac0)]):
        a=Actor(f'balloon{i}');pr=[ell((0,2.2,0),(1.05,1.15,1.05),c),cyl((0,1.10,0),.36,.24,c,.03,.12,r2=.70)]+[wedge([(np.sin(t-.26)*3,np.cos(t-.26)*3),(0,0),(np.sin(t+.26)*3,np.cos(t+.26)*3)],-9,9,d,.0,c=(0,0,0),R=rot(np.pi/2)) for t in np.arange(4)*np.pi/2]
        for q in pr[2:]:q.op='paint'
        a.part('body',[piece(pr,.075,1500,smooth_color=.02),piece([cyl((0,.18,0),.30,.20,0x9a6438,.05,r2=.34),torus((0,.38,0),.33,.04,0xc98a4a)],.036,320)]+[piece([tube([(x*.28,.38,z*.28),(x*.36,.95,z*.36)],.014,0x6a4a2a)],.014,40) for x in(-1,1) for z in(-1,1)]);R.append(a)
    for i,L in enumerate([[(0,0,0,.95),(-.95,-.12,.05,.66),(.95,-.1,0,.72),(.35,.36,-.1,.62),(-.40,.26,.1,.58),(1.65,-.26,0,.40),(-1.6,-.28,0,.38)],[(0,0,0,.8),(-.75,-.12,0,.52),(.8,-.08,0,.56),(.15,.32,0,.5)]]):
        a=Actor(f'cloud{i}');a.part('body',[piece([ell((x,y,z),(r,r*.82,r*.85),0xffffff,.22) for x,y,z,r in L]+[box((0,-1.35,0),(4,.8,3),0xffffff,.05,.15,op='-')],.085,760)]);R.append(a)
    # 單字小物
    a=Actor('crystal');from creatures import crystal
    a.part('body',[crystal(np.array([0,.02,0]),(0,1,0),.62,.17,0x4fc8e8,0xd8fbff),crystal(np.array([.10,.02,.05]),(.5,1,.2),.36,.10,0x4fc8e8,0xd8fbff),crystal(np.array([-.10,.02,.03]),(-.5,1,.1),.32,.09,0x4fc8e8,0xd8fbff),crystal(np.array([0,.02,-.09]),(-.1,1,-.6),.30,.09,0x4fc8e8,0xd8fbff)]);R.append(a)
    for n,c,c2 in(('blue',0x2f78d8,0xa8d8ff),('yellow',0xf0b020,0xfff0a8),('red',0xd83a40,0xffb0a8),('green',0x2fa05a,0xb0f0c0)):
        a=Actor('gem_'+n);a.part('body',[crystal(np.array([0,.12,0]),(0,1,0),.78,.20,c,c2),crystal(np.array([.15,.10,.05]),(.55,1,.2),.42,.11,c,c2),crystal(np.array([-.15,.10,.02]),(-.55,1,.1),.38,.10,c,c2),piece([cyl((0,.07,0),.34,.07,0xd8cdb4,.03)],.03,160)]);R.append(a)
        a=Actor('jar_'+n);a.part('body',[piece([ell((0,.34,0),(.27,.30,.27),c),cyl((0,.62,0),.16,.06,c,.02,.05),torus((0,.68,0),.165,.032,0xf2bd42),ell((0,.42,0),(.4,.055,.4),c2,op='paint')],.026,460),piece([arc((.27,.42,0),.12,-np.pi*.55,np.pi*.55,.030,0xf2bd42)],.018,140)]);R.append(a)
        a=Actor('plank_'+n);a.part('body',[piece([box((0,.40,0),(.62,.085,.24),c,.05)]+[box((x,.485,.0),(.02,.02,.2),c2,.005,op='paint') for x in(-.2,.2)],.026,260)]+[blob((s*.48,.485,z),(.035,.018,.035),0xf2e0b0,(7,4)) for s in(-1,1) for z in(-.10,.10)]);R.append(a)
    a=Actor('book');a.part('body',[piece([box((0,.12,0),(.40,.12,.30),0x3a78d0,.04),box((.04,.12,0),(.40,.085,.27),0xfff6e2,.02,op='paint')],.024,300),piece([wedge(star(.12),-.02,.02,0xf2bd42,.01,c=(0,.245,0),R=rot(-np.pi/2))],.014,120)]);R.append(a)
    a=Actor('ball');a.part('body',[piece([ell((0,.36,0),(.35,.35,.35),0xffffff)]+[ell(np.array([0,.36,0])+np.array(v)/np.linalg.norm(v)*.35,.135,0x2c3446,op='paint') for v in[(0,1,0),(0,-1,0),(1,.45,0),(-1,.45,0),(.3,.45,1),(-.3,.45,-1),(.8,-.45,.6),(-.8,-.45,.6),(0,-.45,-1),(.0,.3,1.0)]],.022,1500,smooth_color=.004)]);R.append(a)
    a=Actor('apple');a.part('body',[piece([ell((-.10,.32,0),(.24,.29,.27),0xe03a38),ell((.10,.32,0),(.24,.29,.27),0xe03a38,.08),ell((0,.66,0),(.08,.10,.08),0xe03a38,.08,op='-'),ell((-.16,.44,.18),(.05,.08,.05),0xff9a90,op='paint')],.024,460),piece([tube([(0,.52,0),(.03,.72,0)],[.025,.03],0x7a4c2c),ell((.13,.70,0),(.12,.03,.07),0x57aa50,.01,R=rot(0,0,.4))],.016,150)]);R.append(a)
    a=Actor('cup');a.part('body',[piece([cyl((0,.30,0),.22,.25,0xfff3df,.04,r2=.27),cyl((0,.40,0),.20,.25,0x7a4c2c,.02,op='-',k=.01,r2=.225),ell((0,.28,0),(.4,.05,.4),0x4a90e0,op='paint'),torus((.29,.32,0),.12,.032,0xfff3df,.03,R=rot(np.pi/2))],.022,700),blob((0,.44,0),(.20,.02,.20),0x8a5230,(14,4))]);R.append(a)
    a=Actor('bag');a.part('body',[piece([box((0,.38,0),(.29,.33,.19),0xe8503c,.12),box((0,.26,.18),(.20,.14,.07),0xf2bd42,.05,.02),torus((0,.72,0),.09,.028,0x8a2c22,.02,R=rot(np.pi/2))]+[box((s*.17,.46,.20),(.03,.12,.02),0x8a2c22,.01,.01) for s in(-1,1)],.024,620)]);R.append(a)
    a=Actor('coin');a.part('body',[piece([cyl((0,0,0),.30,.045,0xf2bd42,.025,R=rot(np.pi/2)),torus((0,0,.035),.235,.022,0xffe08a,.008,R=rot(np.pi/2)),torus((0,0,-.035),.235,.022,0xffe08a,.008,R=rot(np.pi/2))],.022,420)]+[piece([wedge(star(.14),-.016,.016,0xfff0b0,.01,c=(0,0,z))],.014,110) for z in(.05,-.05)]);R.append(a)
    # 棕櫚樹、仙人掌、雪杉、星晶樹
    a=Actor('palm');lv=[]
    for i in range(8):
        t=i*2*np.pi/8+.2;q=np.array([np.sin(t),0,np.cos(t)]);lv.append(tube([np.array([.10,2.72,0]),np.array([.10,2.92,0])+q*.55,np.array([.10,2.70,0])+q*1.05,np.array([.10,2.22,0])+q*1.35],[.07,.17,.13,.02],[0x3f9a5a,0x57b46a][i%2],.03))
    a.part('body',[piece([tube([(0,0,0),(.10,.9,0),(.16,1.8,0),(.10,2.75,0)],[.20,.15,.125,.115],0xa8794a)]+[torus((.04+.07*min(i,2),.35+.40*i,0),.155-.008*i,.022,0x8a5f36,.01) for i in range(6)],.036,360),piece(lv,.045,900),piece([ell((.10+np.sin(t)*.15,2.62,np.cos(t)*.15),(.10,.11,.10),0x7a4c2c,.01) for t in(0,2.1,4.2)],.03,150)]);R.append(a)
    a=Actor('cactus');G2=0x4fa060;pr=[tube([(0,0,0),(0,1.35,0)],[.24,.21],G2),tube([(.18,.55,0),(.50,.62,0),(.52,1.02,0)],[.11,.13,.11],G2,.04),tube([(-.18,.75,0),(-.44,.80,0),(-.46,1.12,0)],[.10,.115,.10],G2,.04)]+[tube([(np.sin(t)*.235,.05,np.cos(t)*.235),(np.sin(t)*.21,1.4,np.cos(t)*.21)],.030,0x3a8a4c,op='paint') for t in np.arange(8)*np.pi/4];a.part('body',[piece(pr,.034,900),piece([ell((np.sin(t)*.07,1.56,np.cos(t)*.07),(.07,.05,.07),0xff8ab0,.01) for t in np.arange(5)*1.257]+[ell((0,1.58,0),(.045,.05,.045),0xffe27a)],.022,180)]);R.append(a)
    a=Actor('pine_snow');pr=[tube([(0,0,0),(0,.8,0)],[.16,.13],0x7a5236)];a.part('body',[piece(pr,.04,90)]+[piece([cyl((0,y,0),r,h,0x3f8f86,.05,r2=.06),cyl((0,y+h*.30,0),r*.80,h*.74,0xf4faff,.05,.03,r2=.05)]+[ell((np.sin(t)*r*.70,y-h*.32,np.cos(t)*r*.70),(r*.24,.07,r*.24),0xf4faff,.06) for t in np.arange(6)*np.pi/3+y],.045,520) for y,r,h in((.95,.92,.48),(1.55,.72,.44),(2.10,.50,.42))]);R.append(a)
    a=Actor('star_tree');a.part('body',[piece([tube([(0,0,0),(.05,.7,0),(-.05,1.5,0)],[.18,.13,.10],0x7a6a94),tube([(.03,.9,0),(.38,1.35,.05)],[.08,.05],0x7a6a94,.04),tube([(0,1.0,0),(-.36,1.45,-.05)],[.08,.05],0x7a6a94,.04)],.034,260)]+[crystal(np.array(p),d,l,r,c,c2) for p,d,l,r,c,c2 in[((-.05,1.4,0),(0,1,0),1.15,.32,0x6a7ae8,0xd8e4ff),((.38,1.3,.05),(.5,1,.1),.75,.23,0x4fb4e8,0xd8f8ff),((-.36,1.4,-.05),(-.5,1,-.1),.75,.23,0x9a6ae0,0xf0d8ff),((.0,1.35,.22),(.1,1,.7),.55,.17,0x4fb4e8,0xd8f8ff),((0,1.35,-.22),(-.1,1,-.7),.55,.17,0x9a6ae0,0xf0d8ff)]]);R.append(a)
    a=Actor('tree_round');T1,T2,T3=0x4fae5c,0x6cc66a,0x92dc7c;a.part('body',[piece([tube([(0,0,0),(.05,.8,0),(0,1.6,0)],[.22,.14,.12],0x8a5a36),tube([(.02,1.0,0),(.42,1.55,.05)],[.08,.05],0x8a5a36,.04)],.034,220),piece([ell((0,2.15,0),(.82,.74,.78),T1),ell((-.58,1.86,.10),(.52,.46,.50),T1,.06),ell((.60,1.95,.05),(.52,.48,.50),T1,.06),ell((.12,2.62,-.02),(.52,.42,.50),T2,.06),ell((-.34,2.42,.28),(.38,.34,.34),T2,.05),ell((.40,2.34,.34),(.32,.28,.30),T2,.05),ell((.05,2.82,.10),(.28,.20,.26),T3,.05)],.062,1100,smooth_color=.05)]);R.append(a)
    a=Actor('fruit_tree');a.part('body',[piece([tube([(0,0,0),(.05,.8,0),(0,1.5,0)],[.20,.13,.11],0x8a5a36)],.034,160),piece([ell((0,1.95,0),(.80,.70,.76),0x57b45c),ell((-.45,2.2,.1),(.42,.38,.4),0x74cc6c,.06),ell((.42,2.25,0),(.42,.38,.4),0x74cc6c,.06)],.06,700,smooth_color=.05)]+[blob((np.sin(t)*.72*np.cos(p),1.95+np.sin(p)*.66,np.cos(t)*.70*np.cos(p)),.11,0xf0503c,(9,6)) for t,p in((.2,-.1),(1.0,.35),(-.7,.3),(1.9,-.15),(-1.6,-.2),(3.0,.1),(-2.5,.3),(.4,.75))]);R.append(a)
    a=Actor('bush');a.part('body',[piece([ell((0,.22,0),(.42,.30,.36),0x57b45c),ell((-.30,.17,.05),(.28,.22,.26),0x4fa058,.05),ell((.32,.18,.03),(.28,.22,.26),0x6cc66a,.05)],.04,360,smooth_color=.04)]+[blob((x,y,z),.045,c,(6,4)) for x,y,z,c in((-.2,.40,.22,0xffffff),(.12,.46,.22,0xffd23f),(.36,.32,.20,0xff8ab0),(-.40,.28,.20,0xff8ab0),(0,.30,.36,0xffffff))]);R.append(a)
    for i,c in enumerate((0xff7a9a,0xffd23f,0x8a9cf4)):
        a=Actor(f'flower{i}');L=[]
        for x,z,h in((0,0,.34),(.17,.08,.26),(-.15,.10,.28)):
            L+=[piece([tube([(x,0,z),(x*1.1,h,z)],[.018,.014],0x4f9a50),ell((x+.06,h*.4,z),(.06,.014,.03),0x57aa50,.01)],.016,60),piece([ell((x*1.1+np.sin(t)*.062,h+.012,z+np.cos(t)*.062),(.048,.022,.048),c,.01) for t in np.arange(5)*1.257]+[ell((x*1.1,h+.025,z),(.036,.03,.036),0xffe9a0 if i!=1 else 0xf09030)],.015,150)]
        a.part('body',L);R.append(a)
    return R
if __name__=='__main__':
    O=sys.argv[1]
    g=Glb();print('cars',[car(n,c,c2,ac,k).build(g) for n,c,c2,ac,k in(('car_aero',0x17b4b0,0xf4fffc,0xffffff,'aero'),('car_rally',0xf2f0f8,0x7a52d0,0xf0a030,'rally'),('car_nova',0x323c54,0x505c78,0xffc832,'nova'))]);g.save(O+'/cars.glb')
    g=Glb();print('train',[a.build(g) for a in train()]);g.save(O+'/train.glb')
    g=Glb();bot().build(g);g.save(O+'/bot.glb')
    g=Glb();print('misc',[(a.name,a.build(g)) for a in misc()]);g.save(O+'/misc.glb')
