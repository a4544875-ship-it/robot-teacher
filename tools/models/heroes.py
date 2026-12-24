"""16 個冒險家的頭（臉、髮型、帽子、配件）。身體和骨架用 KayKit Adventurers (CC0)，由 build-models.mjs 接起來。"""
import sys,os
from sculpt import *
OUT=sys.argv[1];only=sys.argv[2:]
AV=dict(
 adv=dict(hair=0x6b3f22,hi=0x8a5630,eye=0x3f78c0,style='spiky',gear='goggles'),
 blue=dict(hair=0x1f3d78,hi=0x2f5da8,eye=0x2a86d6,style='neat',gear='headphones'),
 star=dict(hair=0xd9a45c,hi=0xeec07a,eye=0x3c7fc4,style='fringe',gear='cap'),
 ninja=dict(hair=0xc3cbe4,hi=0xe2e8f8,eye=0x2c8fd0,style='spiky',gear='mask'),
 black=dict(hair=0x23283a,hi=0x39415c,eye=0x5178a8,style='spiky',gear='circlet'),
 knight=dict(hair=0x5a3a26,hi=0x76502f,eye=0x6a4a30,style='fringe',gear='helmet'),
 wizard=dict(hair=0xe0ab5e,hi=0xf2c882,eye=0x3d79bd,style='fringe',gear='wizard'),
 archer=dict(hair=0x5b3822,hi=0x7c4f2d,eye=0x6b4d2c,style='fringe',gear='hood'),
 pirate=dict(hair=0x8a4426,hi=0xa85c34,eye=0x74492e,style='fringe',gear='pirate'),
 tech=dict(hair=0x22283a,hi=0x38425c,eye=0x2f8fd0,style='neat',gear='visor'),
 red=dict(hair=0x9c2b34,hi=0xc4444a,eye=0x7a3b33,style='spiky',gear='none'),
 prince=dict(hair=0xe6b450,hi=0xf6d27c,eye=0x3a7fd0,style='neat',gear='crown'),
 cat=dict(hair=0xbcc6e6,hi=0xdce3f7,eye=0x3f98dc,style='spiky',gear='ears'),
 astro=dict(hair=0x2a2c3a,hi=0x3d4256,eye=0x7c5233,style='fringe',gear='space'),
 stargirl=dict(hair=0x7a4525,hi=0x9c5f34,eye=0x6e4526,style='girl',gear='girl'),
 horn=dict(hair=0x7e2733,hi=0xa23c46,eye=0x8c5a34,style='spiky',gear='horns'))
SKIN,GOLD,NAVY,IVORY,STEEL,GLASS=0xffd3b0,0xf2bd42,0x27417c,0xfff6e2,0xb9c5d6,0x46b8f0
CY=1.72
def head(a):
    A=AV[a];H,HI=A['hair'],A['hi'];g=A['gear'];ms=[]
    # 臉：圓臉、鼓鼓的臉頰、小鼻子
    face=[ell((0,CY+.02,-.02),(.47,.46,.43),SKIN),ell((0,CY-.17,.03),(.405,.27,.385),SKIN,.10),ell((0,CY-.10,.415),(.045,.036,.05),0xffc6a0,.04)]
    face+=[ell((s*.475,CY-.06,-.02),(.075,.115,.085),SKIN,.03) for s in(-1,1)]+[ell((s*.505,CY-.06,.012),(.035,.065,.045),0xf3ad8c,.02,op='paint') for s in(-1,1)]
    face+=[ell((s*.27,CY-.17,.33),(.075,.045,.12),0xffab8e,.02,op='paint') for s in(-1,1)]
    face+=[tube([(0,1.18,0),(0,1.36,0)],.15,SKIN,.05)]
    ms.append(piece(face,.026,760))
    # 眼睛：大眼、虹膜、瞳孔、兩點高光
    if g!='visor':
      for s in(-1,1):
        x=s*.185;R=rot(-.03,s*.36,0);f=np.array([np.sin(s*.36),0,np.cos(.36)])
        c=np.array([x,CY-.005,.375])
        ms+=[blob(c,(.098,.128,.045),0x2a2230,(14,8),R),blob(c+f*.012+[0,-.006,0],(.086,.114,.045),0xffffff,(14,8),R),blob(c+f*.024+[-s*.008,-.010,0],(.074,.101,.042),A['eye'],(14,8),R),
             blob(c+f*.034+[-s*.008,-.002,0],(.046,.068,.038),0x17182a,(12,7),R),blob(c+f*.048+[-.022,.040,0],(.022,.028,.030),0xffffff,(8,6),R),blob(c+f*.048+[.020,-.045,0],(.012,.014,.030),0xffffff,(7,5),R)]
        ms.append(piece([tube([(s*.09,CY+.150,.428),(s*.18,CY+.182,.405),(s*.285,CY+.158,.345)],[.020,.026,.014],H)],.014,90))
    # 嘴巴
    if g!='mask':
        if a in('adv','stargirl'):
            ms+=[blob((0,CY-.215,.375),(.085,.055,.045),0x8c2f34,(14,7)),blob((0,CY-.236,.392),(.052,.026,.034),0xf0817c,(10,6)),blob((0,CY-.183,.393),(.062,.014,.032),0xffffff,(10,5))]
        else: ms.append(piece([arc((0,CY-.165,.398),.075,np.pi*1.18,np.pi*1.82,.0135,0x8c4538)],.011,90))
    # 頭髮
    hs=[]
    def spike(p0,p1,p2,r,c=H,k=.035): hs.append(tube([p0,p1,p2],[r,r*.72,.012],c,k))
    st=A['style'];low=g in('cap','helmet','wizard','girl')
    if st=='spiky':
        hs+=[ell((0,CY+.11,-.075),(.50,.44,.45),H),ell((0,CY-.08,-.17),(.46,.36,.36),H,.06)]
        for x,y,z,dx,dy,dz,r in [(-.26,.42,.02,-.17,.20,.05,.15),(-.10,.50,.05,-.10,.24,.06,.16),(.08,.50,.04,.08,.27,.02,.16),(.26,.42,0,.20,.19,.0,.15),(0,.46,-.18,.02,.22,-.16,.16),(-.24,.36,-.24,-.18,.13,-.14,.15),(.24,.36,-.24,.19,.13,-.14,.15),
              (-.42,.12,-.08,-.17,.02,-.02,.12),(.42,.12,-.08,.17,.02,-.02,.12),(-.40,-.10,-.15,-.15,-.09,-.04,.11),(.40,-.10,-.15,.15,-.09,-.04,.11),(-.22,-.28,-.36,-.08,-.14,-.10,.12),(.22,-.28,-.36,.08,-.14,-.10,.12),(0,-.26,-.42,0,-.16,-.12,.13),(0,.10,-.46,.03,-.04,-.16,.14)]:
            p=np.array([x,CY+y,z]);q=np.array([dx,dy,dz]);spike(p,p+q*.6+[0,.02,0],p+q*1.25,r,HI if y>.4 else H)
        for x,t in [(-.36,-.10),(-.20,.03),(-.03,.09),(.15,.01),(.33,-.09)]:
            spike((x*.75,CY+.42,.26),(x*1.0,CY+.30,.41),(x*1.08+.03*np.sign(x or 1),CY+.12+t*.6,.42-abs(x)*.25),.105,HI if abs(x)<.1 else H)
        for s in(-1,1): spike((s*.43,CY+.18,.13),(s*.475,CY+.02,.16),(s*.44,CY-.17,.19),.075)
    elif st=='neat':
        hs+=[ell((0,CY+.12,-.06),(.505,.44,.46),H),ell((0,CY-.05,-.16),(.47,.36,.37),H,.06)]
        for x,ty,r in [(-.33,-.02,.12),(-.17,.10,.13),(.02,.13,.13),(.20,.08,.13),(.35,-.03,.11)]: spike((x*.6+.05,CY+.46,.22),(x*.95+.02,CY+.33,.40),(x*1.12-.03,CY+.08+ty*.8,.42-abs(x)*.27),r,HI if .1<x<.3 else H,.05)
        spike((.05,CY+.52,-.05),(.0,CY+.62,.02),(-.10,CY+.67,.10),.08,HI);spike((.12,CY+.50,-.10),(.14,CY+.61,-.08),(.10,CY+.69,-.02),.07)
        for s in(-1,1):spike((s*.44,CY+.15,.10),(s*.48,CY-.02,.13),(s*.45,CY-.20,.16),.07)
        for x in(-.25,0,.25):spike((x,CY-.22,-.40),(x*1.1,CY-.34,-.43),(x*1.15,CY-.43,-.40),.10)
    else:
        hs+=[ell((0,CY+.08,-.07),(.485,.42,.44),H),ell((0,CY-.08,-.17),(.465,.36,.36),H,.06)]
        for x,ty in [(-.35,-.10),(-.20,.02),(-.04,.08),(.13,.03),(.32,-.08)]:spike((x*.85,CY+(.19 if low else .34),.33-abs(x)*.25),(x*1.0,CY+(.17 if low else .24),.425-abs(x)*.30),(x*1.1,CY+.07+ty*.7,.435-abs(x)*.29),.075 if low else .095,HI if abs(x)<.1 else H)
        if g!='space':
         for s in(-1,1):spike((s*.43,CY+.12,.13),(s*.48,CY-.05,.15),(s*.45,CY-.24,.17),.075);spike((s*.38,CY-.12,-.2),(s*.47,CY-.25,-.20),(s*.55,CY-.30,-.16),.09)
         for x in(-.22,0,.22):spike((x,CY-.24,-.40),(x*1.15,CY-.36,-.44),(x*1.3,CY-.42,-.50),.10)
    if st=='girl':
        for s in(-1,1):
            hs+=[ell((s*.50,CY-.20,-.10),(.135,.15,.135),H,.03),ell((s*.555,CY-.37,-.08),(.12,.13,.12),HI,.03),ell((s*.565,CY-.51,-.05),(.085,.10,.085),H,.03)]
    if g!='space': ms.append(piece(hs,.028,1300))
    else: ms.append(piece(hs,.034,520))
    # 帽子與配件
    G=[]
    if g=='goggles':
        G.append(piece([torus((0,CY+.235,-.03),.485,.030,0x2c3d6b,sy=1.6,R=rot(.14)),*[s for x in(-.155,.155) for s in(cyl((x,CY+.315,.425),.125,.05,0x3560b0,.02,R=rot(1.35),k=.03),torus((x,CY+.322,.472),.112,.026,GOLD,R=rot(1.35)))]],.020,900))
        G+=[blob((x,CY+.322,.475),(.092,.092,.036),GLASS,(14,7),rot(-.2)) for x in(-.155,.155)]+[blob((x-.03,CY+.352,.503),(.028,.017,.014),0xffffff,(8,5)) for x in(-.155,.155)]
    if g=='headphones':
        G.append(piece([arc((0,CY+.06,-.02),.565,0,np.pi,.040,0x5b8fe0),*[cyl((s*.545,CY-.04,-.01),.165,.075,0x3b6fd0,.04,R=rot(0,0,np.pi/2)) for s in(-1,1)],*[torus((s*.615,CY-.04,-.01),.115,.022,0x7fe0ff,R=rot(0,0,np.pi/2)) for s in(-1,1)]],.024,1000))
        G+=[blob((s*.625,CY-.04,-.01),(.03,.075,.075),0xd9f6ff,(10,6)) for s in(-1,1)]
    if g=='cap':
        G.append(piece([ell((0,CY+.16,-.05),(.515,.44,.49),NAVY),box((0,CY-.20,0),(.8,.36,.8),NAVY,op='-',k=.01),torus((0,CY+.175,-.045),.495,.026,GOLD,sy=1.2),ell((0,CY+.185,.47),(.37,.035,.27),NAVY,.03,R=rot(.18)),ell((0,CY+.605,-.05),(.05,.035,.05),GOLD,.02)],.026,900))
        G.append(piece([wedge(star(.115),-.02,.02,GOLD,.012,c=(-.13,CY+.39,.385),R=rot(-.55,-.2))],.013,170));G.append(piece([wedge(star(.075),-.02,.02,GOLD,.01,c=(.15,CY+.37,.395),R=rot(-.55,.25))],.011,150))
    if g=='mask':
        G.append(piece([torus((0,CY-.27,-.01),.375,.115,0xc23340,sy=1.05),ell((0,CY-.23,.30),(.27,.115,.15),0xc23340,.08),tube([(.22,CY-.30,-.32),(.36,CY-.36,-.50),(.40,CY-.52,-.66)],[.07,.085,.03],0xc23340,.04),tube([(.16,CY-.30,-.34),(.18,CY-.42,-.54),(.14,CY-.62,-.66)],[.06,.08,.03],0xa52735,.04)],.028,800))
    if g=='circlet':
        G.append(piece([torus((0,CY+.17,-.02),.475,.030,0x8b95ab,sy=1.5,R=rot(.08)),ell((0,CY+.205,.455),(.075,.085,.035),GOLD,.02)],.020,460));G.append(blob((0,CY+.205,.482),(.045,.055,.026),0xff9330,(10,6)))
    if g=='helmet':
        G.append(piece([ell((0,CY+.09,-.03),(.555,.515,.535),STEEL),ell((0,CY+.05,-.02),(.475,.45,.455),STEEL,op='-',k=.01),box((0,CY-.28,.42),(.36,.40,.34),STEEL,.10,op='-',k=.02),box((0,CY-.72,0),(.9,.34,.9),STEEL,op='-',k=.01)],.026,900))
        vis=[ell((0,CY+.20,.05),(.585,.215,.555),0xd2dbe8),ell((0,CY+.15,-.02),(.50,.30,.49),0xd2dbe8,op='-',k=.01),box((0,CY+.2,-.40),(.8,.4,.42),0xd2dbe8,op='-',k=.01)]+[box((x,CY+.225,.60),(.020,.085,.2),0x39435a,.01,op='paint') for x in(-.28,-.17,-.06,.06,.17,.28)]
        G.append(piece(vis,.024,700));G.append(piece([tube([(0,CY+.56,.20),(0,CY+.70,-.02),(0,CY+.66,-.32),(0,CY+.40,-.60)],[.05,.085,.10,.03],0x3f74d0,.03)],.026,260));G+=[blob((s*.555,CY+.17,-.02),(.05,.075,.075),GOLD,(10,6)) for s in(-1,1)]
    if g in('wizard','girl'):
        c=0x3556c4 if g=='wizard' else 0x3a4fc0;d=0x2a409c
        G.append(piece([ell((0,CY+.27,-.02),(.80,.050,.76),c),torus((0,CY+.27,-.02),.775,.026,GOLD,sy=.8,k=.02),tube([(0,CY+.26,-.03),(0,CY+.50,-.05),(.02,CY+.76,-.10),(.13,CY+.97,-.13),(.30,CY+1.02,-.10)],[.47,.36,.215,.105,.03],c,.06),torus((0,CY+.36,-.035),.425,.045,GOLD,sy=1.3,k=.01)],.032,1250))
        G.append(piece([wedge(star(.13),-.025,.025,GOLD,.012,c=(0,CY+.42,.405),R=rot(-.35))],.014,170));G.append(blob((.33,CY+1.0,-.09),.055,GOLD,(8,6)))
        for x,y,z,r in[(-.20,.58,.25,.05),(.17,.62,.24,.04)]:G.append(piece([wedge(star(r*1.3),-.016,.016,0xffe08a,.006,c=(x,CY+y,z),R=rot(-.3,x*2.2))],.009,110))
        if g=='girl':G.append(piece([ell((-.44+s*.095,CY+.40,.20),(.10,.065,.045),0x79d6ff,.02,R=rot(0,-.6,s*.45)) for s in(-1,1)]+[ell((-.44,CY+.40,.22),.045,GOLD,.01)],.017,300))
    if g=='hood':
        c=0x2f8f5b
        G.append(piece([ell((0,CY+.10,-.07),(.575,.54,.56),c),tube([(0,CY+.48,-.15),(.05,CY+.70,-.32),(.02,CY+.74,-.52)],[.28,.14,.03],c,.10),ell((0,CY-.05,.10),(.475,.475,.50),0x216b43,op='-',k=.03),box((0,CY-.82,0),(.9,.34,.9),c,op='-',k=.03)],.030,1100))
        G.append(piece([tube([(.40,CY+.42,.22),(.52,CY+.62,.14),(.55,CY+.86,.02)],[.02,.062,.008],GOLD),tube([(.44,CY+.40,.20),(.60,CY+.55,.14),(.70,CY+.72,.03)],[.02,.050,.008],0xffe39a)],.018,240))
    if g=='pirate':
        c=0x262c44
        G.append(piece([ell((0,CY+.20,-.04),(.52,.36,.48),c),box((0,CY-.12,0),(.8,.30,.8),c,op='-',k=.01)],.032,360))
        hat=[(-.80,.10),(-.62,.22),(-.46,.52),(-.22,.70),(0,.74),(.22,.70),(.46,.52),(.62,.22),(.80,.10),(.45,.04),(0,.0),(-.45,.04)]
        G.append(piece([wedge(hat,-.05,.05,GOLD,.03,c=(0,CY+.17,.34),R=rot(-.16)),wedge([(x*.93,y*.90+.03) for x,y in hat],-.08,.08,c,.03,c=(0,CY+.172,.345),R=rot(-.16),k=.004)],.026,760));G.append(piece([wedge([(x*.96,y*.80) for x,y in hat],-.05,.05,c,.03,c=(0,CY+.15,-.38),R=rot(.22))],.034,240))
        G.append(piece([ell((0,CY+.56,.375),(.095,.085,.04),IVORY),box((0,CY+.475,.392),(.05,.03,.03),IVORY,.015,.03),*[tube([(-s*.15,CY+.40,.41),(s*.15,CY+.52,.40)],.018,IVORY,.01) for s in(-1,1)],*[ell((s*.036,CY+.56,.415),(.024,.028,.03),0x262c44,op='paint') for s in(-1,1)]],.012,420))
    if g=='visor':
        G.append(piece([box((0,CY+.0,.36),(.40,.165,.13),0xeef3fa,.10),torus((0,CY+.01,-.02),.475,.045,0x5a6b88,sy=1.2),*[cyl((s*.50,CY,.0),.11,.05,0x4b86d8,.03,R=rot(0,0,np.pi/2)) for s in(-1,1)]],.026,620));G.append(piece([box((0,CY,.405),(.345,.118,.115),0x1a7be0,.09),box((-.03,CY+.055,.52),(.20,.016,.02),0xbdf0ff,.01,op='paint'),ell((0,CY-.05,.52),(.28,.06,.05),0x37c4ff,op='paint')],.022,300))
    if g=='crown':
        pts=[tube([(np.sin(a)*.335,CY+.44,np.cos(a)*.335-.04),(np.sin(a)*.39,CY+.70+(.05 if i==0 else 0),np.cos(a)*.39-.04)],[.085,.018],GOLD,.05) for i,a in enumerate(np.arange(7)*2*np.pi/7)]
        G.append(piece([cyl((0,CY+.45,-.04),.36,.075,GOLD,.02),cyl((0,CY+.52,-.04),.315,.2,GOLD,.02,op='-',k=.01),*pts,torus((0,CY+.385,-.04),.365,.026,0xffdc82)],.024,1000));G+=[blob((np.sin(a)*.40,CY+.765 if i else CY+.80,np.cos(a)*.40-.04),.038,0xffe9a8,(8,6)) for i,a in enumerate(np.arange(7)*2*np.pi/7)]+[blob((0,CY+.49,.335),(.055,.065,.03),0xd8408f,(10,6))]+[blob((s*.20,CY+.47,.265),(.036,.042,.03),0x3f8ff0,(8,6)) for s in(-1,1)]
    if g=='ears':
        for s in(-1,1):G.append(piece([tube([(s*.27,CY+.36,-.02),(s*.36,CY+.58,-.02),(s*.40,CY+.80,-.02)],[.165,.105,.015],0x59648c,.02),tube([(s*.275,CY+.42,.075),(s*.35,CY+.58,.055),(s*.385,CY+.72,.02)],[.095,.062,.01],0xf2a9b4,.008)],.024,300))
    if g=='space':
        G.append(piece([ell((0,CY+.03,-.04),(.63,.61,.60),0xf4f7fc),ell((0,CY+.02,-.02),(.555,.535,.53),0xf4f7fc,op='-',k=.01),ell((0,CY+.0,.45),(.455,.40,.42),0xf4f7fc,op='-',k=.03),torus((0,CY-.50,-.02),.40,.075,0x3d74d0,k=.02),box((0,CY-.86,0),(.9,.32,.9),0xf4f7fc,op='-',k=.01)],.030,1150))
        G.append(piece([torus((0,CY+.0,.315),.455,.036,0x4f8ae6,R=rot(np.pi/2),sy=1.2)],.022,380));G+=[blob((s*.625,CY+.0,-.03),(.055,.12,.12),0x3d74d0,(10,7)) for s in(-1,1)]+[blob((s*.665,CY+.0,-.03),(.035,.07,.07),0x9fe4ff,(10,6)) for s in(-1,1)]
    if g=='horns':
        for s in(-1,1):G.append(piece([tube([(s*.34,CY+.30,.02),(s*.55,CY+.40,.03),(s*.62,CY+.60,.05),(s*.55,CY+.80,.08)],[.125,.105,.072,.012],GOLD,.03)]+[tube([(s*(.44+.05*i),CY+.33+.10*i,.10),(s*(.52+.045*i),CY+.31+.09*i,-.07)],.014,0xc88a24,.01) for i in range(0)],.022,320))
    if g=='space':
        shade(ms,.8,1.0);shade(G,.3,1.0);return ms+G
    ms+=G;shade(ms,.95,1.0);return ms
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for a in (only or AV):
        ms=head(a);g=Glb();g.node('head_'+a,merge(ms));g.save(f'{OUT}/head_{a}.glb');print(a,tris(ms),flush=True)
