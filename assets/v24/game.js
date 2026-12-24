/* Forest Station: a playable, local-only three-part chapter prototype. */
(async function () {
  'use strict';
  const $=s=>document.querySelector(s), T=window.THREE;
  const params=new URLSearchParams(location.search),session=params.get('embedded'),isEmbedded=!!session&&window.parent!==window;
  function send(type,payload={}){if(isEmbedded)window.parent.postMessage({channel:'word-island-24',session,type,...payload},location.origin);}
  let boot={stage:Math.max(0,Math.min(19,+(params.get('stage')||0))),context:{seed:93419},state:null};
  if(isEmbedded){try{boot=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('boot timeout')),12000);function ready(e){if(e.source!==window.parent||e.origin!==location.origin||e.data?.channel!=='word-island-24'||e.data.session!==session||e.data.type!=='boot')return;clearTimeout(timer);window.removeEventListener('message',ready);resolve(e.data);}window.addEventListener('message',ready);send('ready');});}catch(e){$('#start').textContent='請回關卡地圖再開啟';$('#load-error').hidden=false;$('#load-error').textContent='遊戲資料尚未準備好，請回到地圖重試。';return;}}
  const C=window.WordIsland24Core.make(boot.stage,boot.context),LEVEL=C.plan.level,WORLD=C.plan.world,storageKey=C.KEY+':'+LEVEL.id;
  let pendingAttempt=null;

  if(!T){$('#start').textContent='顯示元件尚未載入';$('#load-error').hidden=false;$('#load-error').textContent='請保留整個試玩資料夾，重新開啟 index.html。';return;}
  let state=C.fresh(),storeOK=true;
  if(isEmbedded)state=C.validate(boot.state);else try{state=C.validate(JSON.parse(localStorage.getItem(storageKey)||'null'));localStorage.setItem(storageKey,JSON.stringify(state));}catch(e){storeOK=false;$('#storage-note').hidden=false;}
  let baseElapsed=state.elapsed||0;
  let started=false,paused=true,muted=boot.context.muted!==false,soft=matchMedia('(prefers-reduced-motion: reduce)').matches,closeView=false,lowQuality=false;
  let time=0,last=performance.now(),toastUntil=0,hintUntil=0,successTime=-100,departTime=-1,resultShown=false;
  let path=[],pending=null,nearest=null,modalFocus=null,frameId=0,voiceTimer=null,resizeTimer=null,viewW=1,viewH=1,lastNearby='',hudBlocks=[],labelBounds={x:8,y:54,w:1,h:1},lastMissionKey='';
  const keys=new Set(),axis={x:0,y:0},player={x:0,z:12,y:0,vy:0,yaw:Math.PI};
  const frameBudget=window.AdventureFrameBudget?new window.AdventureFrameBudget(Math.min(devicePixelRatio||1,1.7)):null;
  let qualityManual=false,gestureUntil=-1,wasGrounded=true,landing=0,delivery=null;
  // v47：Blender／KayKit 立體模型。M(包) 為真才用新模型，沒載到就沿用下面原本的程式造型。
  const RT=window.RT3D,PACKS=['nature','village','taiwan','animals','items','bot','train'],M=pk=>!!RT&&RT.has(pk);
  function prop(pk,item,x,z,o={},parent=staticRoot){return RT.put(parent,pk,item,{x,z,y:o.y||0,ry:o.ry||0,h:o.h,w:o.w,s:o.s,done:o.done});}
  const objects=[],particles=[],trees=[],animalModels={},cargoModels={},plankModels={},bridgePieces=[],followers=[],smoke=[],waterfalls=[],butterflies=[];
  const theme=[
    {sky:0xaee0f2,grass:0x7cc45c,grass2:0x4fa35a,stone:0xe9d6ae,sand:0xf0dca6,rock:0xb99f7c,leaf:0x3f9a63,water:0x58bfe0},
    {sky:0xfbe2b4,grass:0xe6bf6a,grass2:0xc79f52,stone:0xf0c988,sand:0xf8dda0,rock:0xc98d58,leaf:0x3f9f74,water:0x4cc6cf},
    {sky:0xbfe4fb,grass:0xeaf6fc,grass2:0xaad6ee,stone:0xe6f1f7,sand:0xbfd9e8,rock:0x7fabc9,leaf:0x5a9fae,water:0x6fbfe8},
    {sky:0x8f9be0,grass:0x6f78c4,grass2:0x4d5aa6,stone:0xc3c4ea,sand:0xcfc9f0,rock:0x5a5599,leaf:0x4f9ac0,water:0x5a7fd0}
  ][LEVEL.world];
  const palette={...theme,gold:0xc4a15d,navy:0x2b5872,blue:0x347993,wood:0xb08655,cream:0xfff2cf};
  const scene=new T.Scene();scene.background=new T.Color(theme.sky);scene.fog=new T.Fog(theme.sky,47,105);
  const camera=new T.OrthographicCamera(-10,10,10,-10,.1,150),focus=new T.Vector3(0,0,8),offset=new T.Vector3(11,18,17);
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('#start').textContent='此裝置無法開啟 3D 畫面';$('#load-error').hidden=false;$('#load-error').textContent='請換用支援 WebGL 的瀏覽器，或開啟瀏覽器的圖形加速。';return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  $('#scene').appendChild(renderer.domElement);
  scene.add(new T.HemisphereLight(0xfff7de,0x749e9a,.75));scene.add(new T.AmbientLight(0xdbe9e2,.16));
  const sun=new T.DirectionalLight(0xffe6b5,1.25);sun.position.set(-12,22,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;sun.shadow.camera.near=1;sun.shadow.camera.far=65;sun.shadow.normalBias=.06;sun.shadow.bias=-.00025;scene.add(sun,sun.target);
  const staticRoot=new T.Group();scene.add(staticRoot);
  const mats=new Map(),geos=new Map();
  function material(color,rough=.82,metal=0){const key=color+','+rough+','+metal;if(!mats.has(key)){const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});m.color.convertSRGBToLinear();mats.set(key,m);}return mats.get(key);}
  function geo(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key);}
  function mesh(g,m,x=0,y=0,z=0,parent=staticRoot){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function sphere(r,color,x,y,z,parent=staticRoot,sx=1,sy=1,sz=1){const o=mesh(geo('sphere',()=>new T.SphereGeometry(1,10,7)),material(color),x,y,z,parent);o.scale.set(r*sx,r*sy,r*sz);return o;}
  function cylinder(r1,r2,h,color,x,y,z,parent=staticRoot,n=16){return mesh(geo(['cyl',r1,r2,h,n].join(),()=>new T.CylinderGeometry(r1,r2,h,n)),material(color),x,y,z,parent);}
  function roundGeo(w,h,d,r=.12){const key=['round',w,h,d,r].join();return geo(key,()=>{r=Math.min(r,w/3,d/3,h/2.1);const sh=new T.Shape(),x=-w/2,z=-d/2;sh.moveTo(x+r,z);sh.lineTo(x+w-r,z);sh.quadraticCurveTo(x+w,z,x+w,z+r);sh.lineTo(x+w,z+d-r);sh.quadraticCurveTo(x+w,z+d,x+w-r,z+d);sh.lineTo(x+r,z+d);sh.quadraticCurveTo(x,z+d,x,z+d-r);sh.lineTo(x,z+r);sh.quadraticCurveTo(x,z,x+r,z);const g=new T.ExtrudeGeometry(sh,{depth:h-r*2,bevelEnabled:true,bevelThickness:r,bevelSize:r*.55,bevelSegments:3,steps:1,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,r-h/2,0);return g;});}
  function rounded(w,h,d,color,x,y,z,parent=staticRoot,r=.12){return mesh(roundGeo(w,h,d,r),material(color),x,y,z,parent);}
  function tube(points,r,color,parent=staticRoot){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(curve,20,r,7,false),material(color),0,0,0,parent);}
  function ring(r,t,color,x,y,z,parent=staticRoot){return mesh(geo(['ring',r,t].join(),()=>new T.TorusGeometry(r,t,8,40)),material(color,.45,.35),x,y,z,parent);}
  function seed(n){return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}const R=seed(11262026);
  function canvasMap(draw,w=256,h=256){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;return tx;}
  function surfaceTexture(kind){return canvasMap((ctx,w,h)=>{const r=seed(kind==='wood'?3:9);ctx.fillStyle=kind==='wood'?'#d7c5a5':'#e3e7ca';ctx.fillRect(0,0,w,h);for(let i=0;i<(kind==='wood'?220:6000);i++){const x=r()*w,y=r()*h;ctx.strokeStyle=kind==='wood'?'rgba(92,65,29,'+(.03+r()*.10)+')':'rgba('+(r()>.4?'83,109,59':'255,255,233')+','+(.03+r()*.13)+')';ctx.lineWidth=kind==='wood'?r()*2+.3:r()*1.1+.3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(kind==='wood'?20+r()*120:r()*6),y+(r()-.5)*(kind==='wood'?3:8));ctx.stroke();}if(kind==='wood'){for(let i=0;i<5;i++){ctx.strokeStyle='#a68b6440';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(r()*w,r()*h,17,4,0,0,Math.PI*2);ctx.stroke();}}},512,512);}
  function label(text,w,x,y,z,parent=staticRoot,color='#fff3ce'){
    const tx=canvasMap((ctx,cw,ch)=>{ctx.clearRect(0,0,cw,ch);ctx.fillStyle='#295269';ctx.beginPath();ctx.roundRect?ctx.roundRect(3,3,cw-6,ch-6,20):ctx.rect(3,3,cw-6,ch-6);ctx.fill();ctx.strokeStyle='#c2a567';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 '+Math.min(52,420/text.length)+'px Microsoft JhengHei, sans-serif';ctx.fillText(text,cw/2,ch/2+2);},512,128);
    const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false}));sp.scale.set(w,w/4,1);sp.position.set(x,y,z);parent.add(sp);return sp;
  }
  function contact(x,z,r=1,parent=staticRoot){const tx=contact.map||(contact.map=canvasMap((ctx,w,h)=>{const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(29,64,53,.30)');g.addColorStop(.5,'rgba(29,64,53,.13)');g.addColorStop(1,'rgba(29,64,53,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}));const m=mesh(geo('shadow-plane',()=>new T.PlaneGeometry(2,2)),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),x,.025,z,parent);m.rotation.x=-Math.PI/2;m.scale.setScalar(r);m.castShadow=false;return m;}
  function island(cx,cz,rx,rz,small=false){
    const g=new T.BufferGeometry(),pos=[],colors=[],idx=[],N=80,rings=10;const c1=new T.Color(theme.grass),c2=new T.Color(theme.grass2),c3=new T.Color(theme.grass).lerp(new T.Color(0xffedbd),.15);
    for(let j=0;j<=rings;j++){const f=j/rings;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,edge=1+.035*Math.sin(a*5+cz)+.025*Math.cos(a*3);const x=Math.cos(a)*rx*f*edge,z=Math.sin(a)*rz*f*edge,y=-.27*f**12+.012*Math.sin(x*1.7)*Math.cos(z);pos.push(x+cx,y,z+cz);const col=c1.clone().lerp(c2,(Math.sin(x*.65+z*.4)+1)*.3).lerp(c3,R()*.12).convertSRGBToLinear();colors.push(col.r,col.g,col.b);}}
    for(let j=0;j<rings;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,b,a+1,b+1);}
    const uv=[];for(let i=0;i<pos.length;i+=3)uv.push((pos[i]-cx)/(rx*2)+.5,(pos[i+2]-cz)/(rz*2)+.5);
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();const grassMap=island.grass||(island.grass=surfaceTexture('grass'));const m=mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:grassMap,roughness:1}));m.castShadow=false;
    const cliff=new T.BufferGeometry(),cp=[],ci=[],cc=[];const levels=[[-.23,1],[-.62,1.01],[-1.4,.94],[-2.6,.82],[-3.45,.60],[-4.0,.27]];
    levels.forEach(([y,f],j)=>{for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,e=1+.035*Math.sin(a*5+cz)+.025*Math.cos(a*3);cp.push(cx+Math.cos(a)*rx*f*e,y+(j?Math.sin(a*7)*.10:0),cz+Math.sin(a)*rz*f*e);const c=new T.Color(j<2?theme.stone:j<4?theme.rock:theme.rock).multiplyScalar(.95+.05*Math.sin(a*5)).convertSRGBToLinear();cc.push(c.r,c.g,c.b);}});
    for(let j=0;j<levels.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ci.push(a,a+1,b,a+1,b+1,b);}
    cliff.setAttribute('position',new T.Float32BufferAttribute(cp,3));cliff.setAttribute('color',new T.Float32BufferAttribute(cc,3));cliff.setIndex(ci);cliff.computeVertexNormals();mesh(cliff,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));
    if(!small){for(let i=0;i<22;i++){const a=i/22*Math.PI*2+.1,x=cx+Math.cos(a)*rx*.91,z=cz+Math.sin(a)*rz*.91;sphere(.25+R()*.32,0xbac59f,x,-.14,z,staticRoot,1.2,.45,1);if(i%3===0)vine(x,-.3,z);}}
  }
  function vine(x,y,z){const h=1+R()*1.5;tube([[x,y,z],[x+.15,y-h*.4,z+.12],[x-.1,y-h,z+.18]],.038,0x618768);for(let j=0;j<4;j++)sphere(.13,0x77a67b,x+(j%2?.13:-.08),y-h*j/4,z+.18,staticRoot,1,.45,1);}
  function pathRibbon(points,width=1.25){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],.035,p[1]))),pos=[],idx=[];for(let i=0;i<=80;i++){const t=i/80,p=curve.getPoint(t),d=curve.getTangent(t),nx=-d.z,nz=d.x,w=width*(1+.07*Math.sin(t*26));pos.push(p.x+nx*w,.035,p.z+nz*w,p.x-nx*w,.035,p.z-nz*w);if(i<80){const n=i*2;idx.push(n,n+1,n+2,n+1,n+3,n+2);}}
    for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t;}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]/2,pos[i+2]/2);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(!pathRibbon.mat){pathRibbon.mat=material(palette.sand).clone();new T.TextureLoader().load('../v39/island-path.webp',tx=>{tx.encoding=T.sRGBEncoding;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());pathRibbon.mat.map=tx;pathRibbon.mat.needsUpdate=true;},undefined,()=>{});}
    const m=mesh(g,pathRibbon.mat);m.castShadow=false;
    for(let i=0;i<15;i++){const p=curve.getPoint(i/15),d=curve.getTangent(i/15),side=i%2?1:-1;sphere(.13,palette.stone,p.x-d.z*width*side,.06,p.z+d.x*width*side,staticRoot,1.7,.3,1);}
  }
  function flowers(x,z,scale=1){if(M('nature')){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);staticRoot.add(g);
      if(LEVEL.world===2){prop('nature','crystal',0,0,{s:.55,ry:R()*6},g);prop('nature','rock_c',.4,.1,{w:.55,ry:R()*6},g);}
      else if(LEVEL.world===1&&R()<.45){prop('nature','cactus',0,0,{h:.62,ry:R()*6},g);prop('nature','rock_b',.4,.12,{w:.5},g);}
      else{if(R()<.55)prop('nature','bush',0,0,{w:1.05,ry:R()*6},g);for(let i=0;i<3;i++){const a=i*2.1+R();prop('nature','flower'+Math.floor(R()*3),Math.cos(a)*.48,Math.sin(a)*.42,{s:.85+R()*.3,ry:R()*6},g);}}return;}const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);staticRoot.add(g);const col=[0xa6bada,0xb4c5df,0xe3d5a9][Math.floor(R()*3)];for(let i=0;i<4;i++){const a=i*2.4,dx=Math.cos(a)*.27,dz=Math.sin(a)*.23;sphere(.19,0x588a65,dx,.1,dz,g,1,.4,1);const bloom=mesh(geo('flower-cluster',()=>new T.IcosahedronGeometry(.16,1)),material(col),dx,.27+R()*.09,dz,g);bloom.scale.y=.75;sphere(.045,0xf4e6b4,dx,.40,dz,g,1,.4,1);}}
  function tree(x,z,scale=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);staticRoot.add(g);
    if(M('nature')){const kinds=[[['tree_round',3.5],['tree_round',3.3],['fruit_tree',3.0],['pine_b',3.4]],[['palm',3.6],['palm',3.4],['cactus',2.0]],[['pine_snow',3.6],['pine_snow',3.2],['pine_snow',3.4]],[['star_tree',3.3],['star_tree',2.9],['pine_yellow',3.2]]][LEVEL.world],k=kinds[Math.floor(R()*kinds.length)];prop('nature',k[0],0,0,{h:k[1],ry:R()*6.28},g);contact(x,z,1.2*scale);trees.push(g);return;}
    if(LEVEL.world===1){tube([[0,0,0],[.18,1.3,0],[-.05,2.7,.05]],.14,0x9d805b,g);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const leaf=tube([[0,2.7,0],[Math.cos(a)*.7,2.95,Math.sin(a)*.7],[Math.cos(a)*1.35,2.5,Math.sin(a)*1.35]],.10,palette.leaf,g);}}else if(LEVEL.world===2){cylinder(.12,.20,2.8,palette.wood,0,1.4,0,g);for(let i=0;i<3;i++){mesh(new T.ConeGeometry(1-i*.22,1.55,24),material(palette.leaf),0,1.8+i*.65,0,g);mesh(new T.ConeGeometry(.86-i*.20,1.24,24),material(0xe6efee),0,1.97+i*.65,0,g);}}else if(LEVEL.world===3){cylinder(.12,.23,2.2,palette.wood,0,1.1,0,g);for(let i=0;i<4;i++){const q=mesh(new T.OctahedronGeometry(.65,1),material(i%2?0x76aabb:0x7595bb,.4,.15),Math.sin(i*2)*.45,1.8+i*.2,Math.cos(i*2)*.35,g);q.scale.y=1.5;}}else{tube([[0,0,0],[.06,1.2,0],[-.12,2.2,.03]],.17,0x947650,g);tube([[.02,1.2,0],[.5,1.8,.08],[.7,2.1,.1]],.09,0x947650,g);const cols=[theme.leaf,new T.Color(theme.leaf).lerp(new T.Color(0xb8d1a0),.25).getHex(),new T.Color(theme.leaf).lerp(new T.Color(0xb8d1a0),.40).getHex(),LEVEL.world===2?0xe2eeec:0x91b784];sphere(1.03,cols[0],-.1,2.5,0,g,1,1.1,.9);sphere(.79,cols[1],-.70,2.25,.15,g,1,.85,1);sphere(.76,cols[2],.65,2.55,.05,g,.9,.95,.9);sphere(.68,cols[2],-.15,3.15,-.1,g,1,.8,.9);sphere(.4,cols[3],-.4,3.55,.12,g,1.1,.4,.8);}contact(x,z,1.2*scale);trees.push(g);}
  function lamp(x,z,h=1.9){if(M('village')){prop('village','lamp',x,z,{h:h+.6,ry:x<0?0:Math.PI});return;}cylinder(.045,.075,h,0x8b805d,x,h/2,z);rounded(.29,.36,.29,0xffe3a0,x,h+.10,z,staticRoot,.065);cylinder(.24,.20,.08,palette.gold,x,h+.32,z,staticRoot,8);mesh(geo('lamp-roof',()=>new T.ConeGeometry(.27,.24,8)),material(palette.navy),x,h+.46,z);sphere(.055,palette.gold,x,h+.60,z);}
  function decorate(cx,cz,rx,rz){for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=cx+Math.cos(a)*rx*.80,z=cz+Math.sin(a)*rz*.80;if(Math.abs(x)<2.5&&Math.abs(z-cz)>rz*.65)continue;if(i%3===0)tree(x,z,.70+R()*.43);else flowers(x,z,.65+R()*.45);}for(let i=0;i<8;i++){const a=R()*6.28,x=cx+Math.cos(a)*rx*.87,z=cz+Math.sin(a)*rz*.87;if(M('nature')){if(Math.abs(x)>2.1)prop('nature',['rock_a','rock_b','rock_c','rock_e'][i%4],x,z,{w:.7+R()*.5,ry:R()*6});}else sphere(.27+R()*.27,0xc3c5a8,x,.06,z,staticRoot,1.5,.5,1);}}
  function fern(x,z,scale=.7){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);staticRoot.add(g);const leaf=geo('fern-leaf',()=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.075,.025,.13,0,.06,.28,.075,.025,.13,0,.06,.13],3));q.setIndex([0,1,4,1,2,4,2,3,4,3,0,4,0,4,1,1,4,2,2,4,3,3,4,0]);q.computeVertexNormals();return q;});for(let i=0;i<6;i++){const a=i*Math.PI*2/6,dx=Math.cos(a),dz=Math.sin(a);for(let k=1;k<=4;k++){const f=k/5,m=mesh(leaf,material(i%2?0x5d8b64:0x709f70),dx*f*.50,.10+Math.sin(f*2.4)*.23,dz*f*.50,g);m.rotation.y=-a+Math.PI/2;m.rotation.x=.2;}}}
  function groundDetail(cx,cz,rx,rz){for(let i=0;i<145;i++){const a=R()*6.28,r=Math.sqrt(R())*.89,x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;if(Math.abs(x)<1.55||cz===-25&&z< -23)continue;for(let k=0;k<3;k++){const blade=mesh(geo('blade',()=>new T.ConeGeometry(.035,.24,4)),material(i%3?0x83ac73:0x5e966c),x+(R()-.5)*.2,.10,z+(R()-.5)*.2);blade.rotation.z=(R()-.5)*.7;}if(i%24===0)fern(x,z,.8);}
    for(let i=0;i<7;i++){const a=i*2.37,x=cx+Math.cos(a)*rx*.77,z=cz+Math.sin(a)*rz*.77;flowers(x,z,.50);}
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=cx+Math.cos(a)*rx*.95,z=cz+Math.sin(a)*rz*.95,rock=sphere(.48,0xa8ad95,x,-.70-R()*.65,z,staticRoot,1,.85,1);rock.rotation.z=R()*.5;}
  }
  function waterfall(x,z){const g=new T.Group();g.position.set(x,-1.2,z);scene.add(g);for(let i=0;i<5;i++){const m=new T.MeshStandardMaterial({color:0x9bd8d5,transparent:true,opacity:.37+i*.07,roughness:.3,depthWrite:false,side:T.DoubleSide});const o=mesh(new T.CylinderGeometry(.10+i*.035,.12+i*.055,4.2,9,1,true),m,(i-2)*.13,-1.6,Math.sin(i)*.12,g);o.castShadow=false;waterfalls.push(o);}for(let i=0;i<9;i++){const q=sphere(.13+R()*.13,0xe6f5e8,(R()-.5)*1.1,-3.6,(R()-.5)*.6,g,1,.5,1);}rounded(1.3,.08,.6,0x8dbbb0,x,-.24,z);}
  function stationDetails(){
    if(M('village')){prop('village','barrel',3.1,-28.2,{h:.85});prop('village','barrel',3.75,-27.8,{h:.75,ry:1});prop('village','lumber',-4.6,7.7,{w:1.3,ry:.4});prop('village','crate_open',3.9,8.4,{w:.95,ry:-.5});prop('village','wheelbarrow',-4.1,-3.9,{w:.75,ry:.8});prop('village','crate_veg',4.7,-9.6,{w:1.15,ry:.5});prop('village','sack',-5.6,-21.5,{w:.6});}
    else{const barrel=new T.Group();cylinder(.31,.27,.65,0xb59b70,0,.36,0,barrel);for(let y of [.14,.56])ring(.30,.025,0x648780,0,y,0,barrel).rotation.x=Math.PI/2;barrel.position.set(3.1,0,-28.2);staticRoot.add(barrel);
    const stack=new T.Group();for(let i=0;i<4;i++)rounded(.9,.14,.42,palette.wood,0,.12+i*.16,0,stack,.04);stack.position.set(-4.6,0,7.7);stack.rotation.y=.4;staticRoot.add(stack);
    const stump=cylinder(.48,.58,.48,0x977c53,-4.0,.24,-3.8);cylinder(.43,.43,.03,0xcfb990,-4,.49,-3.8);ring(.22,.013,0xb0986e,-4,.51,-3.8).rotation.x=-Math.PI/2;}
    for(let x of [-3.7,3.8]){for(let i=0;i<4;i++)cylinder(.055,.07,.75,palette.wood,x,.37,-18.8-i*.5);tube([[x,.6,-18.8],[x,.57,-19.55],[x,.6,-20.3]],.045,palette.wood);}
    for(let i=0;i<5;i++){const s=sphere(.18,0xeaf4e5,.6,2.26,-26.3,scene,1,1,1);s.material=new T.MeshStandardMaterial({color:0xeaf4e5,transparent:true,opacity:.23,depthWrite:false});s.castShadow=false;smoke.push(s);}
    for(const [x,z]of [[-3,7],[3,-5],[-3,-21]]){const b=new T.Group();b.position.set(x,1.2,z);const wings=[];for(let sign of [-1,1]){const w=sphere(.10,0xe6bf82,sign*.09,0,0,b,1.4,.2,1);wings.push(w);}b.userData.wings=wings;b.userData.origin=[x,z];scene.add(b);butterflies.push(b);}
  }
  function bridge(z,first){const parent=new T.Group();scene.add(parent);for(let side of [-1,1]){tube([[side*1.35,.7,z+2.7],[side*1.35,.55,z],[side*1.35,.7,z-2.7]],.045,palette.wood,parent);for(let k of [-2.6,0,2.6])cylinder(.06,.08,.9,palette.wood,side*1.35,.4,z+k,parent);}
    const pieces=[];for(let k=0;k<12;k++){const p=rounded(2.48,.12,.43,palette.wood,0,.03,z+2.52-k*.46,parent,.045);p.rotation.z=Math.sin(k*.8)*.01;pieces.push(p);}
    tube([[-1.05,-.18,z-2.8],[-1.05,-.25,z],[-1.05,-.18,z+2.8]],.09,palette.wood,parent);tube([[1.05,-.18,z-2.8],[1.05,-.25,z],[1.05,-.18,z+2.8]],.09,palette.wood,parent);bridgePieces.push({first,pieces,parent});return parent;}
  function crystalModel(parent){const g=new T.Group();parent.add(g);if(M('nature')){prop('nature','crystal',0,0,{y:.22,s:.95},g);const q=ring(.36,.03,palette.gold,0,.16,0,g);q.rotation.x=Math.PI/2;return g;}const m=mesh(geo('crystal',()=>new T.OctahedronGeometry(.27,0)),new T.MeshStandardMaterial({color:0x76cdd0,roughness:.23,metalness:.3,emissive:0x2a7775,emissiveIntensity:.22}),0,.65,0,g);m.scale.y=1.6;ring(.22,.025,palette.gold,0,.64,0,g).rotation.x=Math.PI/2;return g;}
  function addObject(id,x,z,model,event,kind,labelText,y=1){const vocabulary=!!(event.word&&C.WORDS[event.word]);if(vocabulary)labelText=kind==='plank'?event.word+' '+C.plan.roles.name:event.word;const o={id,x,z,model,event,kind,label:labelText,y,shown:true};model.position.x=x;model.position.z=z;scene.add(model);const b=document.createElement('button');b.type='button';b.className='world-marker'+(vocabulary?' vocabulary':'');b.dataset.object=id;if(vocabulary)b.lang='en';b.setAttribute('aria-label',labelText);b.innerHTML='<span class="bubble"></span><i class="dot"></i><i class="marker-leader" aria-hidden="true"></i>';b.querySelector('.bubble').textContent=labelText;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();goTo(o);});b.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)goTo(o);});$('#markers').appendChild(b);o.marker=b;objects.push(o);return o;}
  function plank(color){const g=new T.Group(),c={blue:0x5a9fc0,yellow:0xe3c563,red:0xcc7967}[color];rounded(1.2,.18,.47,c,0,.40,0,g,.065);rounded(1.2,.05,.015,0xffffff,0,.47,.2,g,.015).material=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.16});for(let x of [-.46,.46])cylinder(.035,.035,.014,0xb6a16c,x,.503,0,g,8);contact(0,0,.8,g);return g;}
  function animal(kind){if(M('animals')&&RT.get('animals',kind)){const g=new T.Group();prop('animals',kind,0,0,{s:.98},g);contact(0,0,.55,g);return RT.alive(g);}
    if(!['cat','dog','rabbit'].includes(kind))return companion(kind);const g=new T.Group(),body=kind==='cat'?0xe1aa6a:kind==='dog'?0xc09a72:0xf2e6cd,ink=0x31444d;const torso=sphere(.33,body,0,.38,0,g,1,.95,1.3),head=sphere(.32,body,0,.83,.18,g,1,.91,.88);for(let s of [-1,1]){sphere(.10,body,s*.21,.12,.22,g,1,.7,1.4);sphere(.075,0xfff2d6,s*.12,.82,.45,g,1,.7,.4);sphere(.036,ink,s*.115,.86,.448,g,1,1.4,.6);if(kind==='cat'){const e=mesh(geo('cat-ear',()=>new T.ConeGeometry(.14,.26,12)),material(body),s*.22,1.14,.16,g);e.rotation.z=-s*.25;sphere(.07,0xd9a08c,s*.22,1.12,.235,g,.6,1,.25);}else sphere(.13,body,s*.30,.94,.12,g,.6,kind==='rabbit'?2.2:1.5,.7);}
    sphere(.045,ink,0,.75,.478,g,1,.7,.6);const tail=ring(.20,.052,body,.28,.38,-.29,g);tail.rotation.y=.65;rounded(.41,.065,.42,0x386a82,0,.57,0,g,.03);sphere(.045,palette.gold,0,.57,.26,g);contact(0,0,.55,g);g.userData.body=torso;g.userData.head=head;return g;}
  function cargo(word){if(M('items')&&['book','ball','apple','cup','bag'].includes(word)){const g=new T.Group();prop('items',word,0,0,{},g);contact(0,0,.65,g);return g;}if(!['book','ball','apple','cup','bag'].includes(word))return pictureParcel(word);const g=new T.Group();if(word==='book'){rounded(.73,.12,.55,0x3b7098,0,.28,0,g,.04);rounded(.64,.11,.49,0xf8edce,0,.37,.015,g,.025);rounded(.73,.06,.55,0x3b7098,0,.46,0,g,.025);ring(.13,.025,palette.gold,0,.50,0,g).rotation.x=-Math.PI/2;}
    if(word==='ball'){sphere(.36,0xe7bf69,0,.42,0,g);const r=ring(.36,.024,0xf5e8bd,0,.42,0,g);r.rotation.y=.4;ring(.36,.024,0x47889c,0,.42,0,g).rotation.x=Math.PI/2;}
    if(word==='apple'){sphere(.29,0xce7465,-.09,.34,0,g,.9,1.05,1);sphere(.29,0xd8866d,.09,.34,0,g,.9,1.05,1);cylinder(.025,.035,.17,0x836c40,0,.67,0,g);sphere(.13,0x6f9868,.10,.70,0,g,1.4,.28,.7);}
    if(word==='cup'){cylinder(.23,.17,.40,0xffe4ad,0,.36,0,g);cylinder(.205,.205,.012,0x6f8c8b,0,.568,0,g);ring(.15,.045,0xffe4ad,.22,.39,0,g);}
    if(word==='bag'){rounded(.55,.62,.35,0xaf9b75,0,.37,0,g,.14);rounded(.43,.25,.13,0x8baf91,0,.28,.2,g,.07);ring(.13,.04,palette.wood,0,.72,0,g);}
    contact(0,0,.65,g);return g;}
  function building(){const g=new T.Group();g.position.set(-1,0,-29);staticRoot.add(g);
    if(M('village')&&M('taiwan')){const L=LEVEL.landmark;
      if(L==='station')prop('taiwan','station',0,.1,{w:5.6},g);
      else{const row=[[['house_a',2.6],['house_b',2.9],['house_a',2.4]],[['market',3.6],['tent',1.9],['house_d',2.8]],[['house_b',3.0],['tavern',3.1],['house_a',2.6]],[['blacksmith',3.0],['tower_b',2.3],['house_b',2.8]]][LEVEL.world];prop('village',row[0][0],-1.9,.2,{w:row[0][1],ry:.15},g);prop('village',row[1][0],.75,-.35,{w:row[1][1]},g);}
      label(LEVEL.name,3.4,-.35,L==='station'?5.0:5.2,1.4,g);flowers(-4.3,-28,1.2);flowers(2.6,-28.6,1.1);prop('village','bench',-4,-24.1,{w:1.5});prop('village','bench',3.2,-24.1,{w:1.5});lamp(-5.4,-24.3,2.2);lamp(4.8,-24.3,2.2);return;}
    rounded(5,.3,2.1,palette.stone,0,.10,0,g,.13);rounded(4.6,2.4,1.7,0xf1e4c6,0,1.38,0,g,.21);rounded(.9,1.75,.13,palette.navy,0,1.0,.89,g,.23);for(let x of [-1.45,1.45]){rounded(.92,1.08,.12,palette.gold,x,1.5,.89,g,.18);rounded(.75,.90,.12,0xb8d3c7,x,1.52,.97,g,.15);rounded(.045,.85,.04,palette.cream,x,1.52,1.05,g,.012);rounded(.73,.04,.04,palette.cream,x,1.52,1.05,g,.012);}
    // Curved barrel roof and individual eave tiles replace the old block silhouette.
    const shape=new T.Shape();shape.moveTo(-1.35,0);shape.quadraticCurveTo(0,1.35,1.35,0);shape.lineTo(1.40,-.16);shape.quadraticCurveTo(0,1.10,-1.40,-.16);shape.closePath();const roof=mesh(new T.ExtrudeGeometry(shape,{depth:5.2,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:3,curveSegments:20}),material(palette.navy),-2.6,2.75,0,g);roof.rotation.y=Math.PI/2;
    for(let x=-2.5;x<=2.5;x+=.43)tube([[x,2.77,-1.30],[x,3.35,0],[x,2.77,1.30]],.025,0x6b94a2,g);
    const tower=new T.Group();tower.position.set(1.8,0,0);g.add(tower);cylinder(.57,.65,3.8,palette.stone,0,1.9,0,tower);mesh(geo('station-tower',()=>new T.ConeGeometry(.81,1.0,24)),material(palette.navy),0,4.24,0,tower);sphere(.09,palette.gold,0,4.80,0,tower);const dial=cylinder(.36,.36,.06,palette.cream,0,3.13,.61,tower,32);dial.rotation.x=Math.PI/2;ring(.36,.035,palette.gold,0,3.13,.65,tower);rounded(.035,.21,.025,palette.navy,0,3.20,.69,tower,.01);rounded(.18,.035,.025,palette.navy,.07,3.13,.69,tower,.01);
    label(LEVEL.name,3.1,-.35,2.47,1.0,g);flowers(-4.3,-28,1.2);flowers(2.2,-28.5,1.1);
    for(let x of [-4,3.2]){rounded(1.2,.20,.42,palette.wood,x,.55,-24.0);for(let dx of [-.4,.4])cylinder(.05,.05,.48,palette.navy,x+dx,.27,-24);rounded(1.2,.42,.12,palette.wood,x,.86,-24.18);}
    lamp(-5.4,-24.3,2.2);lamp(4.8,-24.3,2.2);
  }
  const train=new T.Group();train.position.set(.4,.22,-26.3);scene.add(train);let trainWheels=[];
  function makeTrain(){
    if(M('train')){['loco','wagon_a','wagon_b'].forEach((item,j)=>{const g=new T.Group();g.position.x=1.5-j*2.65;train.add(g);prop('train',item,0,0,{done:m=>m.traverse(n=>{if(/^w\d[LR]$/.test(n.name)&&!trainWheels.includes(n))trainWheels.push(n);})},g);if(j<2){const q=cylinder(.06,.06,.35,palette.gold,-1.28,.40,0,g);q.rotation.z=Math.PI/2;}});}
    else     for(let j=0;j<3;j++){const g=new T.Group();g.position.x=1.5-j*2.65;train.add(g);rounded(2.35,.28,1.45,palette.navy,0,.38,0,g,.11);if(j===0){const boiler=cylinder(.51,.51,1.45,palette.blue,.35,1.03,0,g,28);boiler.rotation.z=Math.PI/2;ring(.51,.045,palette.gold,1.04,1.03,0,g).rotation.y=Math.PI/2;rounded(.80,1.25,1.22,palette.navy,-.70,1.05,0,g,.13);rounded(1.13,.16,1.55,palette.gold,-.70,1.76,0,g,.07);cylinder(.16,.21,.65,palette.navy,.55,1.79,0,g);cylinder(.23,.18,.08,palette.gold,.55,2.13,0,g);rounded(.45,.51,.04,0xb4d8d4,-.70,1.33,.64,g,.06);const front=cylinder(.31,.31,.08,palette.gold,1.12,1.03,0,g);front.rotation.z=Math.PI/2;sphere(.16,0xffeab1,1.20,1.03,0,g,.3,1,1);}
      else{rounded(2.2,.53,1.37,0x567e8a,0,.72,0,g,.10);rounded(2.28,.09,1.44,palette.gold,0,1.02,0,g,.04);for(let x of [-.7,0,.7])rounded(.43,.29,.03,0xe4d8b4,x,.76,.70,g,.05);if(j===1){for(let x of [-1,1])for(let z of [-.58,.58])cylinder(.035,.035,.85,palette.gold,x,1.47,z,g);rounded(2.45,.16,1.60,palette.navy,0,1.96,0,g,.07);}}
      for(let x of [-.73,.73])for(let side of [-1,1]){const w=cylinder(.34,.34,.12,palette.navy,x,.35,side*.76,g,20);w.rotation.x=Math.PI/2;trainWheels.push(w);const rim=ring(.25,.025,palette.gold,x,.35,side*.83,g);trainWheels.push(rim);}
      if(j<2)cylinder(.06,.06,.35,palette.gold,-1.25,.40,0,g).rotation.z=Math.PI/2;
    }
    for(let x=-8;x<32;x+=.7){rounded(.16,.11,1.55,0x8f8262,x,-.04,-26.3,staticRoot,.04);}for(let z of [-25.78,-26.82])tube([[-8,.05,z],[5,.05,z],[18,.05,z],[32,.05,z]],.045,0x708980);
    for(let x=9;x<31;x+=3){cylinder(.18,.24,2.7,palette.wood,x,-1.35,-26.3);}
  }
  function archway(x,z){if(M('village')){prop('village','arch',x,z,{w:4.6});label('旅途從這裡開始',3.5,x,5.35,z);return;}for(let side of [-1,1]){cylinder(.22,.28,2.6,palette.stone,x+side*1.8,1.3,z);ring(.23,.04,palette.gold,x+side*1.8,2.4,z).rotation.x=Math.PI/2;}tube([[x-1.8,2.5,z],[x,3.35,z],[x+1.8,2.5,z]],.13,palette.wood);label('旅途從這裡開始',3.5,x,3.2,z);}
  function robot(){const g=new T.Group();if(M('bot')){prop('bot','bot',0,0,{h:1.55},g);contact(0,0,.5,g);RT.alive(g);g.position.set(2.1,0,4.5);scene.add(g);return g;}sphere(.30,0xf6e8c6,0,1.10,0,g,1,.85,.82);sphere(.23,palette.navy,0,1.10,.16,g,1,.65,.5);for(let x of [-.09,.09])sphere(.04,0x83d9d6,x,1.12,.28,g,1,.6,.5);sphere(.23,palette.blue,0,.62,0,g,.85,1,.7);for(let side of [-1,1]){sphere(.10,palette.gold,side*.27,.65,0,g);sphere(.11,palette.navy,side*.13,.34,.05,g,1,.6,1.3);}mesh(geo('bot-hat',()=>new T.ConeGeometry(.4,.20,4)),material(palette.navy),0,1.40,0,g);g.position.set(2.1,0,4.5);scene.add(g);return g;}
  let guideBot,avatar,carryObject=null,avatarStyle=state.avatar,trailMarker;
  function buildWorld(){
    island(0,10,6.6,6);island(0,-7,7.3,7);island(0,-25,7.8,7);decorate(0,10,6.6,6);decorate(0,-7,7.3,7);decorate(0,-25,7.8,7);groundDetail(0,10,6.6,6);groundDetail(0,-7,7.3,7);groundDetail(0,-25,7.8,7);
    pathRibbon([[0,15],[.6,12],[0,8],[0,4]],1.12);pathRibbon([[0,0],[-.8,-4],[.5,-8],[0,-14]],1.1);pathRibbon([[0,-18],[-.4,-21],[.3,-23],[2,-24]],1.2);
    archway(-2.8,13.8);bridge(2,true);bridge(-16.2,false);lamp(-1.9,4.9);lamp(1.8,-.6);lamp(-1.9,-13.3);lamp(1.9,-19);
    for(let i=0;i<3;i++){const side=i%2?1:-1,x=side*(5.8+i*.15),z=11-i*17;
      if(LEVEL.world===1){cylinder(.25,.45,1.7,palette.stone,x,.8,z);ring(.42,.06,palette.gold,x,1.7,z).rotation.x=Math.PI/2;}
      else if(LEVEL.world===2){const ice=mesh(new T.OctahedronGeometry(.55,0),material(0xb6dfea,.3,.15),x,.55,z);ice.scale.y=1.8;}
      else if(LEVEL.world===3){const star=mesh(new T.OctahedronGeometry(.48,0),material(0x91c8ec,.3,.25),x,.8,z);star.scale.y=1.5;ring(.7,.045,palette.gold,x,.8,z);}
      else flowers(x,z,1.35);
    }
    building();if(LEVEL.landmark==='station')makeTrain();stationDetails();makeLandmark();waterfall(5.9,9.4);waterfall(-6.6,-8.5);waterfall(6.8,-26.9);guideBot=robot();
    const woodMap=surfaceTexture('wood');for(const color of [palette.wood,palette.stone,0x947650]){const m=material(color);m.map=woodMap;m.needsUpdate=true;}
    const water=mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({color:theme.water,roughness:.35,transparent:true,opacity:.65}),0,-4.5,-15,staticRoot);water.rotation.x=-Math.PI/2;water.castShadow=false;
    // Softly layered distant landforms create depth without covering the play area.
    for(let i=0;i<7;i++){const x=(i%2?-1:1)*(19+R()*16),z=12-i*10;island(x,z,3+R()*2,2.5+R(),true);if(M('nature')&&i%2===0)prop('nature',LEVEL.world===0?'hill_trees':LEVEL.world===2?'mountain_rock':'mountain_a',x,z,{w:4.2+R(),ry:R()*6});else tree(x,z,.9+R()*.5);}
    const clouds=new T.Group();staticRoot.add(clouds);for(let i=0;i<16;i++){const x=(i%2?-1:1)*(10+R()*20),z=20-i*4;if(M('nature'))prop('nature','cloud'+i%2,x,z,{y:-3.5+R()*.7,s:[1.1+R()*.5,.75,1.1],ry:R()*.6},clouds);else for(let k=0;k<3;k++)sphere(1.5,0xe1eade,x+k*.9,-3.3+R()*.6,z,clouds,1.5,.38,1);}
    [...new Set(C.COLORS)].forEach((word,i)=>{const coords=[[-3.0,9.8],[.2,12.2],[3.15,9.6],[-2.5,12.8]][i],g=supply(word);plankModels[word]=g;addObject('plank-'+word,...coords,g,{type:'pickup',kind:'plank',word},'plank','拿木板',1.2);});
    const repair=new T.Group();const r=ring(.55,.045,palette.gold,0,.10,0,repair);r.rotation.x=-Math.PI/2;addObject('repair',0,4.6,repair,{type:'repair'},'destination',C.plan.roles.section,1.3);
    C.plan.options1.forEach((word,i)=>{const [x,z]=[[-3.2,-6],[3.3,-8.5],[-2.6,-11],[2.8,-3.3],[-4.0,-8.5],[3.6,-11]][i];const isFriend=LEVEL.middle==='escort',g=isFriend?animal(word):token(word,LEVEL.middle==='sort'?'parcel':'rune');animalModels[word]=g;addObject(word,x,z,g,{type:LEVEL.middle==='sort'?'pickup':'invite',kind:'sort',word},'animal',word,1.5);});
    C.plan.options2.forEach((word,i)=>{const [x,z]=[[-3.2,-21.1],[3.3,-21],[-.2,-19.5],[-4.9,-23.6],[4.6,-24],[2.3,-19.3]][i];const g=cargo(word);cargoModels[word]=g;addObject('cargo-'+word,x,z,g,{type:'pickup',kind:'cargo',word},'cargo',word,1.2);});
    if(LEVEL.middle==='sort'){const cats=[...new Set(C.ANIMALS.map(C.category))];if(cats.length<2)cats.push(cats[0]==='animals'?'school':'animals');cats.forEach((category,i)=>{const x=(i-(cats.length-1)/2)*2.3,g=basket(category);addObject('basket-'+category,x,-11.7,g,{type:'classify',category},'basket',category,1.3);});}
    if(LEVEL.final==='position')for(const side of ['left','right']){const x=side==='left'?-2.5:3.2,g=basket(side);addObject('platform-'+side,x,-24,g,{type:'load',side},'platform',side,1.3);}
    const station=new T.Group();const seal=ring(.65,.045,palette.gold,0,.10,0,station);seal.rotation.x=-Math.PI/2;cylinder(.055,.07,.8,palette.gold,.45,.4,-.35,station);sphere(.15,palette.gold,.45,.94,-.35,station,1,.8,1);addObject('station',.5,-23.5,station,{type:'board'},'station','月台集合',1.4);
    for(const [id,z,text] of [['forest',-7.0,'前往森林'],['platform',-18.5,'前往車站']]){const g=new T.Group(),r=ring(.34,.035,palette.gold,0,.08,0,g);r.rotation.x=-Math.PI/2;addObject(id,0,z,g,{type:'walk'},'route',text,.9);}
    [[4.6,12.4],[-4.8,-8.6],[5.2,-22.6]].forEach(([x,z],i)=>addObject('crystal-'+i,x,z,crystalModel(new T.Group()),{type:'crystal',id:i},'crystal','森林水晶',1.2));
    const trail=new T.Group();const tm=ring(.35,.035,0xe3c77d,0,.08,0,trail);tm.rotation.x=-Math.PI/2;scene.add(trail);trail.visible=false;trailMarker=trail;
    setAvatar(state.avatar);
    const dust=new T.BufferGeometry(),arr=[];for(let i=0;i<70;i++)arr.push((R()-.5)*20,.3+R()*4,16-R()*50);dust.setAttribute('position',new T.Float32BufferAttribute(arr,3));const dm=new T.PointsMaterial({color:0xffefbc,size:.055,transparent:true,opacity:.5,depthWrite:false});const dp=new T.Points(dust,dm);scene.add(dp);particles.push(dp);
    C.setObstacles(trees.filter(g=>Math.abs(g.position.x)<9).map(g=>({x:g.position.x,z:g.position.z,r:.36*g.scale.x})));batchStatic(staticRoot);syncWorld(true);placeAtCheckpoint();
  }
  // 同樣的東西合併成一批，再依島嶼分段；整段都在畫面外時不畫。
  function batchStatic(root){root.updateMatrixWorld(true);const groups=new Map(),p=new T.Vector3();root.traverse(o=>{if(o.isMesh&&o.children.length===0&&!o.material.transparent){p.setFromMatrixPosition(o.matrixWorld);const key=o.geometry.uuid+':'+o.material.uuid+':'+(p.z>-3?0:p.z>-18?1:2);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);}});
    for(const list of groups.values()){if(list.length<3)continue;const first=list[0],src=first.geometry,part=new T.BufferGeometry();for(const n in src.attributes)part.setAttribute(n,src.attributes[n]);part.setIndex(src.index);part.type=src.type;if(!src.boundingSphere)src.computeBoundingSphere();const box=new T.Box3(),ball=new T.Sphere();let reach=0;
      const batch=new T.InstancedMesh(part,first.material,list.length);list.forEach((m,i)=>{batch.setMatrixAt(i,m.matrixWorld);ball.copy(src.boundingSphere).applyMatrix4(m.matrixWorld);box.expandByPoint(ball.center);reach=Math.max(reach,ball.radius);});part.boundingSphere=box.getBoundingSphere(new T.Sphere());part.boundingSphere.radius+=reach;
      batch.frustumCulled=true;batch.castShadow=first.castShadow;batch.receiveShadow=true;if(/nature\/(flower|bush|cloud)/.test(src.type))batch.userData.decor=1;list.forEach(m=>m.parent.remove(m));root.add(batch);}}
  function setAvatar(style){if(avatar){scene.remove(avatar.g);disposeObject(avatar.g);}avatarStyle=style;avatar=window.ForestAvatar(style,0,'');if(RT)RT.skin(avatar,style,{scale:.66});avatar.g.scale.setScalar(1.16);scene.add(avatar.g);avatar.g.position.set(player.x,player.y,player.z);if(!player.shadow)player.shadow=contact(0,0,.65,scene);syncCarry();}
  function syncCarry(){if(carryObject){avatar.g.remove(carryObject);disposeObject(carryObject);carryObject=null;}if(state.carry){carryObject=state.carry.kind==='plank'?supply(state.carry.word):cargo(state.carry.word);carryObject.position.set(0,avatar.hero?.44:.57,avatar.hero?.56:.50);carryObject.scale.setScalar(.65);avatar.g.add(carryObject);}}
  function disposeObject(o){const ge=new Set(),ma=new Set();o.traverse(q=>{if(q.isMesh){ge.add(q.geometry);(Array.isArray(q.material)?q.material:[q.material]).forEach(m=>ma.add(m));}});/* Shared world geometry/material pools remain owned by the page. */for(const g of ge)if(![...geos.values()].includes(g))g.dispose();for(const m of ma)if(![...mats.values()].includes(m)){if(m.map&&m.map!==contact.map)m.map.dispose();m.dispose();}}
  function save(){state.elapsed=baseElapsed+Math.round(time*1000);if(isEmbedded){send('progress',{state,attempt:pendingAttempt});pendingAttempt=null;}else try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(e){storeOK=false;$('#storage-note').hidden=false;}}
  function showToast(t,duration=3.3){if(!t)return;$('#toast').textContent=t;$('#toast').classList.add('show');toastUntil=time+duration;measureHUD();}
  function playSound(kind){if(muted)return;try{const ac=playSound.ac||(playSound.ac=new(window.AudioContext||window.webkitAudioContext)());ac.resume();const notes=kind==='wrong'?[230,185]:kind==='win'?[523,659,784,1047]:[523,698];notes.forEach((n,i)=>{const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.095;osc.type='sine';osc.frequency.value=n;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.20);osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+.22);});}catch(e){}}
  function speak(text){if(!('speechSynthesis'in window)){showToast('這個瀏覽器無法朗讀；可以看上方的英文與中文任務。');return;}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.78;const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang==='en-US')||voices.find(v=>/^en/.test(v.lang))||null;speechSynthesis.speak(u);}catch(e){showToast('英文任務已顯示在上方，可以照文字繼續。');}}
  function objectVisible(o){
    if(o.kind==='route')return state.phase===1&&(o.id==='forest'?player.z> -2.7:state.animals.length===C.ANIMALS.length&&player.z> -19.0);
    if(o.kind==='plank')return state.phase===0&&!(state.carry&&state.carry.word===o.event.word);
    if(o.id==='repair')return state.phase===0;
    if(o.kind==='animal')return state.phase===1&&(LEVEL.middle!=='escort'||!state.animals.includes(o.id))&&!(state.carry?.kind==='sort'&&state.carry.word===o.id);
    if(o.kind==='basket')return state.phase===1&&LEVEL.middle==='sort';
    if(o.kind==='cargo')return state.phase===2&&!state.spell&&!(state.carry&&state.carry.word===o.event.word)&&(!state.cargo.includes(o.event.word)||C.CARGO.slice(state.cargo.length).includes(o.event.word));
    if(o.kind==='platform')return state.phase===2&&!state.spell;
    if(o.kind==='station')return state.phase>0&&!state.completed&&!(state.phase===2&&(state.spell||LEVEL.final==='position'));
    if(o.kind==='crystal')return !state.crystals.includes(o.event.id);return true;
  }
  function syncWorld(initial=false){
    for(const o of objects){o.shown=objectVisible(o);o.marker.hidden=!o.shown;if(o.kind==='animal'&&LEVEL.middle==='escort'){o.model.visible=true;}else o.model.visible=o.shown;
      if(o.kind==='station'){o.event={type:state.phase===1?'board':state.phase===2?'load':'depart'};o.label=state.phase===1?'前往終點島':state.phase===2?'交付貨物':LEVEL.landmark==='station'?'按發車鈴':'啟動光塔';o.marker.querySelector('.bubble').textContent=o.label;o.marker.setAttribute('aria-label',o.label);o.markerW=0;}
      if(o.kind==='animal'&&o.model.userData.halo&&['sequence','memory'].includes(LEVEL.middle)){const on=state.animals.includes(o.id),m=o.model.userData.halo.material;m.color.setHex(on?0x88b99c:palette.gold);m.emissive.setHex(on?0x245f4a:0);m.emissiveIntensity=on?.35:0;}o.marker.classList.toggle('target',o.kind==='destination'||o.kind==='station');o.marker.classList.toggle('crystal',o.kind==='crystal');if(o.kind==='crystal')o.marker.querySelector('.bubble').textContent='✦';
    }
    for(const b of bridgePieces)b.pieces.forEach((p,i)=>{p.visible=b.first?i<Math.ceil(state.boards/C.COLORS.length*12):state.animals.length===C.ANIMALS.length;p.userData.targetY=.03;if(initial)p.position.y=.03;});
    for(const word of [...new Set(C.ANIMALS)]){const g=animalModels[word];if(!g)continue;const invited=LEVEL.middle==='escort'&&state.animals.includes(word);if(invited&&!followers.includes(word))followers.push(word);g.visible=state.phase===1&&(LEVEL.middle==='escort'||objectVisible(objects.find(o=>o.id===word)));if(initial&&invited){g.position.set(player.x+(word==='cat'?-.6:.6),0,player.z+1.3);}}
    $('#crystals').textContent=state.crystals.length;const m=C.mission(state);$('#section').textContent=m.section;$('#task').textContent=m.title;$('#english').textContent=m.en;const missionKey=[C.questionId(state),C.target(state),state.carry&&state.carry.word,!!state.spell,state.completed].join(':');if(missionKey!==lastMissionKey){lastMissionKey=missionKey;setTranslation(false);}$('.task-progress i').style.width=(m.progress*100)+'%';$('#carry-label').textContent=state.carry?'Holding: '+(state.carry.kind==='plank'?state.carry.word+' '+C.plan.roles.name:state.carry.word):'點發光物件，走近互動';
    $('#collection').setAttribute('aria-label','森林水晶 '+state.crystals.length+' / 3');
    // Permanent visible cargo and passengers on the reopened train.
    if(train.userData.loaded){for(const q of train.userData.loaded){if(q.parent)q.parent.remove(q);disposeObject(q);}}train.userData.loaded=[];
    state.cargo.forEach((word,i)=>{const g=cargo(word);g.position.set(-4.5+i*.55,1.02,0);g.scale.setScalar(.75);(LEVEL.landmark==='station'?train:displayShelf).add(g);train.userData.loaded.push(g);});
    if(state.phase>=2&&LEVEL.middle==='escort'){for(const [i,word]of C.ANIMALS.entries()){const g=animal(word);g.scale.setScalar(.65);g.position.set(-1.5+i*.75,LEVEL.landmark==='station'?1.0:0,.20);(LEVEL.landmark==='station'?train:displayShelf).add(g);train.userData.loaded.push(g);}}
    if(state.completed&&initial){departTime=-1;train.position.x=9;}
    syncCarry();syncPuzzle();syncMilestones();save();measureHUD();
  }
  function doAction(o){if(paused||!o||!o.shown)return;if(o.event.type==='walk'){pending=null;syncWorld();return;}const before=state;const result=C.act(state,o.event);state=result.state;
    if(result.ok&&o.x!==undefined&&['pickup','repair','load','classify','invite'].includes(o.event.type)){
      gestureUntil=time+.48;if(avatar.hero)avatar.hero.once('Interact',.7);
      if(before.carry&&!state.carry){
        if(delivery){scene.remove(delivery.model);disposeObject(delivery.model);}
        const model=before.carry.kind==='plank'?supply(before.carry.word):cargo(before.carry.word);
        model.scale.setScalar(.65);scene.add(model);delivery={model,start:time,x:player.x,z:player.z,tx:o.x,tz:o.z};
      }
    }pendingAttempt=result.attempt||null;if(result.ok){playSound(result.effect==='depart'?'win':'ok');successTime=time;syncWorld();if(result.effect==='bridge'){bridgePieces[0].pieces.forEach((m,i)=>{if(i>=8)m.position.y=-1.3-i*.025;});showToast(result.message,4.8);}else if(result.effect==='invite'&&state.animals.length===C.ANIMALS.length){bridgePieces[1].pieces.forEach((m,i)=>m.position.y=-1.4-i*.035);showToast(result.message,4.8);}else showToast(result.message);if(result.effect==='depart'){departTime=time;path=[];pending=null;if(avatar.hero)avatar.hero.once('Cheer',4.5);send('finish',{state});/* Completion follows game time and pauses with the game. */}if(before.phase!==state.phase){hintUntil=0;voiceTimer=setTimeout(()=>{if(!paused&&!muted)speak(C.mission(state).en);},1400);}}
    else{playSound('wrong');showToast(result.message);save();}pending=null;
  }
  function goTo(o){if(paused)return;const destination={x:o.x,z:o.z};if(Math.hypot(player.x-o.x,player.z-o.z)<1.45){doAction(o);return;}const r=C.route(player,destination,state);if(!r.length){showToast(state.boards<C.COLORS.length?'木橋還沒修好，先完成眼前的任務。':'這裡還走不到，先接齊小乘客。');return;}path=r;pending=o;trailMarker.position.set(o.x,.07,o.z);trailMarker.visible=true;}
  function placeAtCheckpoint(){const p=state.phase===0?[0,12]:state.phase===1?[0,-7]:[0,-21.4];player.x=p[0];player.z=p[1];player.y=player.vy=0;player.yaw=Math.PI;path=[];pending=null;focus.set(player.x,0,player.z-2);avatar.g.position.set(player.x,0,player.z);for(const [i,word]of followers.entries())animalModels[word].position.set(player.x+(i?-.6:.6),0,player.z+1.1+i*.6);trailMarker.visible=false;}
  function hint(){if(state.carry){const goal=state.phase===0?objects.find(o=>o.id==='repair'):state.phase===1?objects.find(o=>o.id==='basket-'+C.category(state.carry.word)):LEVEL.final==='position'?objects.find(o=>o.id==='platform-'+C.plan.sides[state.cargo.length]):objects.find(o=>o.id==='station');goTo(goal);return;}if(state.spell){speak(state.spell.word);showToast('再聽一次，找出下一個字母。');return;}if(state.phase===1&&state.animals.length===C.ANIMALS.length){goTo(objects.find(o=>o.id==='station'));showToast('小乘客跟上囉，沿著步道一起去車站！',4);return;}if(state.phase===1&&player.z>0){goTo(objects.find(o=>o.id==='forest'));showToast('沿著修好的木橋，前往乘客森林。',4);return;}const result=C.act(state,{type:'hint'});state=result.state;hintUntil=time+12;save();const target=currentGoal();if(target){showToast('跟著金色光點，找找「'+(state.carry?'送達位置':target.kind==='animal'?target.id:target.kind==='plank'?target.event.word+' '+C.plan.roles.name:target.kind==='cargo'?target.event.word:'月台')+'」。提示不扣分。',4);trailMarker.position.set(target.x,.08,target.z);trailMarker.visible=true;}}
  function currentGoal(){if(state.completed)return objects.find(o=>o.kind==='crystal'&&o.shown);if(state.carry)return state.phase===0?objects.find(o=>o.id==='repair'):state.phase===1?objects.find(o=>o.id==='basket-'+C.category(state.carry.word)):LEVEL.final==='position'?objects.find(o=>o.id==='platform-'+C.plan.sides[state.cargo.length]):objects.find(o=>o.id==='station');if(state.phase===0)return objects.find(o=>o.kind==='plank'&&o.event.word===C.target(state));if(state.phase===1&&state.animals.length<C.ANIMALS.length)return objects.find(o=>o.id===C.target(state));if(state.phase===2)return objects.find(o=>o.kind==='cargo'&&o.event.word===C.target(state));return objects.find(o=>o.id==='station');}
  function measureHUD(){
    const controls=['.move-area','.actions'].map(sel=>$(sel).getBoundingClientRect()).filter(r=>r.width&&r.height);
    hudBlocks=['.topbar','.mission','.landmark'].map(sel=>$(sel).getBoundingClientRect()).concat(controls).filter(r=>r.width&&r.height).map(r=>({x:r.x,y:r.y,w:r.width,h:r.height}));
    if($('#toast').classList.contains('show')){const r=$('#toast').getBoundingClientRect();hudBlocks.push({x:r.x,y:r.y-14,w:r.width,h:r.height+28});}
    const edge=$('.topbar').getBoundingClientRect(),bottom=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom'))||0,top=Math.max(54,edge.bottom+6);
    labelBounds={x:Math.max(8,edge.x-4),y:top,w:Math.max(1,edge.width+8),h:Math.max(1,viewH-top-8-bottom)};
    const r=$('.mission').getBoundingClientRect();
    const aspect=viewW/viewH,width=(aspect<.8?13.5:aspect<1.2?18:Math.min(28,19*aspect))*(closeView?.82:1);
    // Leave room for the left-hand task card on short landscape screens.
    const shift=started&&aspect>1.2?Math.min(viewW*.19,r.right/2)/viewW*width:0;
    const taskBottom=$('.mission-footer').getBoundingClientRect().bottom,controlsTop=Math.min(...controls.map(b=>b.y)),down=started&&aspect<1.1&&taskBottom>viewH*.32?Math.max(0,(taskBottom+controlsTop)/2-viewH*.55):0,vertical=down/viewH*(width/aspect);
    camera.left=-width/2-shift;camera.right=width/2-shift;camera.top=width/aspect/2+vertical;camera.bottom=-width/aspect/2+vertical;camera.updateProjectionMatrix();
  }
  function size(){const w=$('#app').clientWidth,h=$('#app').clientHeight;viewW=w;viewH=h;renderer.setSize(w,h,false);for(const o of objects)o.markerW=0;measureHUD();}

  let beacon=null,displayShelf=null,landmarkRotor=null,memoryUntil=-1,memoryStep=-1,puzzleKey='';

  /* 單字物品：把圖片的米色背景去掉，變成一個獨立的立體小物站在草地上（不再放在木板／相框上） */
  const cutCache=new Map();
  function cutTexture(src,done){if(cutCache.has(src)){const c=cutCache.get(src);if(c.tex)done(c.tex,c.aspect);else c.wait.push(done);return;}const c={tex:null,aspect:1,wait:[done]};cutCache.set(src,c);const im=new Image();im.decoding='async';
    im.onload=()=>{try{const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,N,N);const id=ctx.getImageData(0,0,N,N),d=id.data;
      /* 背景色：四個角的平均 */let br=0,bg=0,bb=0;for(const [x,y] of [[2,2],[N-3,2],[2,N-3],[N-3,N-3]]){const k=(y*N+x)*4;br+=d[k];bg+=d[k+1];bb+=d[k+2];}br/=4;bg/=4;bb/=4;
      const dist=k=>Math.abs(d[k]-br)+Math.abs(d[k+1]-bg)+Math.abs(d[k+2]-bb),T1=40,T2=84,mark=new Uint8Array(N*N),q=new Int32Array(N*N);let qh=0,qt=0;
      const push=p=>{if(!mark[p]&&dist(p*4)<T1){mark[p]=1;q[qt++]=p;}};for(let x=0;x<N;x++){push(x);push((N-1)*N+x);}for(let y=0;y<N;y++){push(y*N);push(y*N+N-1);}
      while(qh<qt){const p=q[qh++],x=p%N,y=(p/N)|0;if(x>0)push(p-1);if(x<N-1)push(p+1);if(y>0)push(p-N);if(y<N-1)push(p+N);}
      let x0=N,y0=N,x1=0,y1=0;for(let p=0;p<N*N;p++){const k=p*4;if(mark[p]){d[k+3]=0;continue;}const x=p%N,y=(p/N)|0;
        if((x>0&&mark[p-1])||(x<N-1&&mark[p+1])||(y>0&&mark[p-N])||(y<N-1&&mark[p+N])){const e=dist(k);if(e<T2)d[k+3]=Math.round(255*Math.max(.15,(e-T1)/(T2-T1)));}
        if(d[k+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
      ctx.putImageData(id,0,0);if(x1<=x0||y1<=y0){x0=y0=0;x1=y1=N-1;}const w=x1-x0+1,h=y1-y0+1,S=Math.max(w,h)+8,out=document.createElement('canvas');out.width=out.height=S;out.getContext('2d').drawImage(cv,x0,y0,w,h,(S-w)/2,S-h-4,w,h);
      const tx=new T.CanvasTexture(out);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;c.tex=tx;c.aspect=w/h;c.wait.forEach(f=>f(tx,c.aspect));c.wait=[];}catch(e){cutCache.delete(src);}};
    im.onerror=()=>cutCache.delete(src);im.src=src;}
  function emojiTexture(ch){return canvasMap((ctx,w,h)=>{ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='200px Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif';ctx.fillText(ch,w/2,h-28);});}
  function pictureParcel(word){const g=new T.Group(),row=C.plan.words[word]||[word,'✦',word];
    const mat=new T.SpriteMaterial({map:emojiTexture(row[1]),transparent:true,alphaTest:.25,depthWrite:true}),sp=new T.Sprite(mat);sp.center.set(.5,0);sp.scale.set(1.2,1.2,1);sp.position.y=.05;sp.renderOrder=2;g.add(sp);
    g.userData.item={sp,base:.05,sx:1.2,sy:1.2,ph:R()*6};
    const src=boot.context.pictures&&boot.context.pictures[word];if(src&&new URL(src,location.href).origin===location.origin)cutTexture(src,(tx,aspect)=>{if(mat.map&&!mat.map.userData.keep)mat.map.dispose();tx.userData.keep=1;mat.map=tx;mat.needsUpdate=true;const sz=1.32,it=g.userData.item;it.sx=sz*Math.min(1,aspect);it.sy=sz*Math.min(1,1/aspect);sp.scale.set(it.sx,it.sy,1);});
    contact(0,0,.7,g);return g;
  }
  function companion(kind){const g=new T.Group(),pink=0xdca295,cream=0xe6cf9e,green=0x81aa6b,body=kind==='pig'?pink:kind==='frog'?green:kind==='cow'?0xeae3cf:cream;
    sphere(.36,body,0,.37,0,g,1,.85,1.2);sphere(.32,body,0,.82,.14,g,1,.88,.85);for(const sign of [-1,1]){sphere(.10,body,sign*.22,.12,.19,g,1,.7,1.3);sphere(.035,0x2c414a,sign*.13,.86,.405,g,1,1.5,.6);if(['bird','duck'].includes(kind))sphere(.13,body,sign*.33,.48,0,g,.45,1.3,1);else if(kind==='frog'){sphere(.14,green,sign*.19,1.04,.13,g);sphere(.055,0xf6f2d1,sign*.19,1.08,.255,g);sphere(.025,0x2c414a,sign*.19,1.08,.30,g);}else{sphere(.12,body,sign*.26,1.04,.10,g,.7,1.3,.6);}}
    if(['bird','duck'].includes(kind))sphere(.12,0xe0b95d,0,.74,.44,g,1.3,.55,1.3);else if(kind==='pig'){sphere(.13,pink,0,.73,.44,g,1.3,.75,.65);for(const x of [-.04,.04])sphere(.022,0x9e6c69,x,.75,.52,g);}else sphere(.045,0x44514a,0,.73,.43,g);if(kind==='cow')for(const x of [-.16,.16])mesh(new T.ConeGeometry(.055,.20,8),material(palette.gold),x,1.15,.05,g);contact(0,0,.6,g);return g;
  }
  function makeLandmark(){displayShelf=new T.Group();displayShelf.position.set(2,0,-26.3);scene.add(displayShelf);if(LEVEL.landmark==='station')return;train.visible=false;rounded(2.8,.50,1.0,palette.wood,-1.8,.28,-26.3);rounded(3,.10,1.1,palette.gold,-1.8,.57,-26.3);
    const g=new T.Group();g.position.set(1.8,0,-27.5);staticRoot.add(g);
    if(M('village')&&M('nature')){const L=LEVEL.landmark,P=(i,x,z,o)=>prop('village',i,x,z,o,g),N=(i,x,z,o)=>prop('nature',i,x,z,o,g);
      if(L==='lighthouse'||L==='harbor'){P('tower_a',0,0,{h:5.6});P('barrel',1.5,.9,{h:.7});P('crate',1.7,.2,{w:.7,ry:.4});}
      else if(L==='clocktower'){P('tower_b',0,0,{h:5.8});N('pine_snow',1.9,.6,{h:2.2});}
      else if(L==='windmill'){P('windmill',0,0,{h:4.9});P('grain',2.0,.8,{w:1.8});}
      else if(L==='oasis'){P('well',0,.3,{w:2.2});N('palm',-1.6,-.5,{h:3.6});N('palm',1.7,-.2,{h:3.1,ry:2});N('reed',1.1,1.1,{h:.7});}
      else if(L==='caravan'){P('tent',-.2,.1,{w:2.5});P('crate_veg',1.7,.7,{w:1.2,ry:.5});P('wheelbarrow',-1.9,.8,{w:.8});P('sack',1.5,-.3,{w:.6});}
      else if(L==='observatory'){P('tower_b',0,0,{h:4.8});N('star_tree',1.8,.4,{h:2.6});}
      else if(L==='library'){P('house_b',0,0,{w:3.0});P('crate_open',1.8,.9,{w:.8});}
      else if(L==='orchard'){N('fruit_tree',-1.4,-.1,{h:3.0});N('fruit_tree',1.4,-.3,{h:3.3,ry:2});P('crate_veg',0,.9,{w:1.4});P('wheelbarrow',2.1,.9,{w:.8,ry:-.5});}
      else if(L==='workshop'){P('lumbermill',0,0,{w:3.2});P('lumber',2.1,.8,{w:1.2,ry:.4});P('stones',-1.9,.9,{w:1.0});}
      else if(L==='temple'){P('castle',0,-.3,{h:5.4});N('palm',-1.9,.7,{h:3.0});}
      else{P('castle',0,-.3,{h:6.0});}
    } else
    if(['lighthouse','clocktower','harbor'].includes(LEVEL.landmark)){cylinder(.68,.94,4,palette.stone,0,2,0,g,24);for(const y of [1.3,2.5,3.8])cylinder(.73,.75,.13,palette.blue,0,y,0,g,24);cylinder(.75,.75,.75,0xe4d9aa,0,4.3,0,g,24);mesh(new T.ConeGeometry(.98,.9,24),material(palette.navy),0,5.1,0,g);sphere(.10,palette.gold,0,5.65,0,g);if(LEVEL.landmark==='clocktower'){const clock=cylinder(.42,.42,.07,palette.cream,0,3.2,.72,g,32);clock.rotation.x=Math.PI/2;ring(.43,.035,palette.gold,0,3.2,.77,g);rounded(.035,.26,.02,palette.navy,0,3.3,.83,g,.01);}}
    else if(LEVEL.landmark==='windmill'){cylinder(.75,1.05,3.4,palette.stone,0,1.7,0,g,24);mesh(new T.ConeGeometry(1.15,1,24),material(palette.navy),0,3.9,0,g);landmarkRotor=new T.Group();landmarkRotor.position.set(0,3.1,.9);g.add(landmarkRotor);for(let i=0;i<4;i++){const arm=new T.Group();arm.rotation.z=i*Math.PI/2;rounded(.25,2.3,.09,palette.wood,0,1,0,arm,.04);rounded(.70,1.25,.06,palette.cream,.15,1.45,.04,arm,.05);landmarkRotor.add(arm);}sphere(.17,palette.gold,0,0,.12,landmarkRotor);}
    else if(['observatory','oasis','caravan'].includes(LEVEL.landmark)){cylinder(1.35,1.5,2.2,palette.stone,0,1.1,0,g,28);mesh(new T.SphereGeometry(1.5,28,16,0,Math.PI*2,0,Math.PI/2),material(palette.blue,.5,.15),0,2.2,0,g);ring(1.51,.055,palette.gold,0,2.23,0,g).rotation.x=Math.PI/2;const telescope=cylinder(.17,.23,2.4,palette.navy,.3,3.2,.7,g,20);telescope.rotation.z=-.8;telescope.rotation.x=.5;ring(.24,.045,palette.gold,1.08,3.85,1.12,g).rotation.y=.7;}
    else if(LEVEL.landmark==='library'){for(let shelf=0;shelf<3;shelf++){rounded(2.1,.13,.45,palette.wood,0,.5+shelf*.65,0,g,.04);for(let i=0;i<8;i++)rounded(.17,.40,.30,[palette.blue,palette.gold,0x7a9a85][i%3],-.82+i*.23,.77+shelf*.65,0,g,.02);}}
    else if(LEVEL.landmark==='orchard'){for(const x of [-1.3,1.3]){tree(g.position.x+x,g.position.z,.8);for(let i=0;i<5;i++)sphere(.16,0xc68165,x+Math.sin(i*2)*.6,2.1+Math.cos(i)*.35,.35+Math.cos(i*2)*.3,g);}}
    else if(!M('village')){for(const side of [-1,1]){cylinder(.26,.36,3.0,palette.stone,side*1.25,1.5,0,g);sphere(.27,palette.gold,side*1.25,3.12,0,g);}tube([[-1.25,3,0],[0,3.9,0],[1.25,3,0]],.16,palette.blue,g);if(LEVEL.landmark==='guardian'){const guard=robot();guard.position.set(-2,0,-27.6);guard.scale.setScalar(1.7);}}
    const b=new T.Group();b.position.set(.5,0,-25);scene.add(b);cylinder(.6,.85,.35,palette.stone,0,.18,0,b);const core=mesh(new T.OctahedronGeometry(.52,1),new T.MeshStandardMaterial({color:0x6fbfcf,roughness:.3,metalness:.3,emissive:0x2c7e9d,emissiveIntensity:.10}),0,1.2,0,b);const halo=ring(.78,.04,palette.gold,0,1.2,0,b);halo.rotation.y=.45;b.userData.core=core;b.userData.ring=halo;beacon=b;
  }
  function token(word,kind='rune'){
    const g=new T.Group();
    const known=['book','ball','apple','cup','bag'];const item=known.includes(word)?cargo(word):pictureParcel(word);item.position.y=0;item.scale.setScalar(.95);g.add(item);if(item.userData.item)g.userData.item=item.userData.item;
    const halo=ring(.58,.025,palette.gold,0,.03,0,g);halo.material=halo.material.clone();halo.rotation.x=-Math.PI/2;g.userData.halo=halo;return g;
  }
  function supply(word){const kind=LEVEL.supply==='bridge'?'plank_':LEVEL.supply==='pump'?'jar_':'gem_';if(M('items')&&RT.get('items',kind+word)){const g=new T.Group();prop('items',kind+word,0,0,{},g);contact(0,0,.75,g);return g;}if(LEVEL.supply==='bridge')return plank(word);const g=new T.Group(),color={blue:0x5a9fc0,yellow:0xe3c563,red:0xcc7967,green:0x73a880}[word]||palette.blue;
    if(LEVEL.supply==='pump'){cylinder(.26,.20,.48,color,0,.31,0,g);ring(.19,.045,palette.gold,0,.61,0,g).rotation.x=Math.PI/2;ring(.16,.04,palette.gold,.26,.42,0,g);}else{const q=mesh(new T.OctahedronGeometry(.31,1),material(color,.4,.15),0,.55,0,g);q.scale.y=1.5;ring(.31,.035,palette.gold,0,.15,0,g).rotation.x=-Math.PI/2;}
    contact(0,0,.6,g);return g;
  }
  function basket(name){const g=new T.Group();if(M('village')){prop('village','crate_open',0,0,{w:1.35,ry:.12},g);const q=ring(.86,.035,palette.gold,0,.05,0,g);q.rotation.x=-Math.PI/2;return g;}rounded(1.18,.43,.92,palette.wood,0,.23,0,g,.12);rounded(1.25,.09,.98,palette.gold,0,.48,0,g,.04);rounded(.95,.04,.70,0x345c68,0,.50,0,g,.02);return g;}
  function syncPuzzle(){const key=state.spell?state.spell.word+':'+state.spell.index:'';const box=$('#spell-panel');box.hidden=!state.spell;$('#memory-replay').hidden=!(state.phase===1&&LEVEL.middle==='memory'&&C.target(state));
    if(key!==puzzleKey){puzzleKey=key;if(state.spell){$('#spell-cue').textContent=C.plan.words[state.spell.word]?.[1]||'✦';$('#spell-slots').textContent=state.spell.word.split('').map((c,i)=>i<state.spell.index?c:'＿').join(' ');$('#spell-choices').innerHTML=C.letterChoices(state).map(c=>'<button data-letter="'+c+'" lang="en" aria-label="字母 '+c+'">'+c+'</button>').join('');$('#spell-choices').querySelectorAll('button').forEach(b=>b.onclick=()=>doAction({shown:true,event:{type:'letter',letter:b.dataset.letter}}));}}
    if(state.phase===1&&LEVEL.middle==='memory'&&memoryStep!==state.animals.length){memoryStep=state.animals.length;if(memoryStep===0)memoryUntil=time+5;}
  }
  function updateMemory(){if(state.phase===1&&LEVEL.middle==='memory'&&C.target(state)){const m=C.mission(state);$('#english').textContent=time<=memoryUntil?m.en:'Touch the next rune. Remember the order!';}}
  function syncMilestones(){const complete=state.completed;$('.chapter span').textContent='WORLD '+(LEVEL.world+1)+' · LEVEL '+(LEVEL.id+1)+' / 20'+(complete?' · COMPLETE':'');const done=state.phase===0?state.boards:state.phase===1?state.animals.length:state.cargo.length,total=state.phase===0?C.COLORS.length:state.phase===1?C.ANIMALS.length:C.CARGO.length;$('#level-status').textContent=complete?'✓ 本關完成':'主線 '+(Math.min(state.phase,2)+1)+' / 3 · 任務 '+done+' / '+total;const progress=$('.task-progress');progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','本段任務進度');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(total));progress.setAttribute('aria-valuenow',String(done));$('#collection').title='額外收藏，不影響關卡開放';if(state.spell)$('#carry-label').textContent='拼字完成後，下一件貨物就會開放。';}
  function returnToBeacon(dt){if(beacon){beacon.userData.ring.rotation.z+=dt*.25;}}
  function configureChapter(){document.title=LEVEL.name+'｜單字闖關島';$('.chapter b').textContent=LEVEL.name;$('.cover-title h1').textContent=LEVEL.name;$('.cover-title p').textContent=WORLD.goal;$('.cover-title>span').textContent=WORLD.en;$('.preview-badge').textContent='第 '+(LEVEL.id+1)+' 關 / 20';$('.cover-art').style.backgroundImage='linear-gradient(0deg,#123b44ed,transparent 70%),url(assets/'+WORLD.cover+')';$('#welcome').style.backgroundImage='linear-gradient(110deg,#2946472b,#487a8e0d),url(assets/'+WORLD.cover+')';$('.route-strip').innerHTML='<span><i>01</i>'+C.plan.roles.section+'</span><b>⋯</b><span><i>02</i>'+(LEVEL.middle==='escort'?'接回旅人':LEVEL.middle==='sort'?'分類工作站':'順序機關')+'</span><b>⋯</b><span><i>03</i>'+(LEVEL.final==='spell'?'拼字封印':LEVEL.final==='position'?'方位送貨':'最後補給')+'</span>';if(isEmbedded){$('.choose-row').hidden=true;$('.safe-note').textContent='課綱、積分與關卡進度會接回你的帳號';}else $('.safe-note').textContent='獨立試玩模式；不影響正式帳號。完成後可前往下一關。';
    $('#memory-replay').onclick=()=>{memoryUntil=time+5;showToast('再看一次順序，準備好再操作。');};
    window.addEventListener('message',e=>{if(!isEmbedded||e.source!==parent||e.origin!==location.origin||e.data?.channel!=='word-island-24'||e.data.session!==session)return;if(e.data.type==='saved')$('#save-status').textContent=e.data.message||'進度已記錄';});
  }
  const ray=new T.Raycaster(),mouse=new T.Vector2(),ground=new T.Plane(new T.Vector3(0,1,0),0),project=new T.Vector3();
  renderer.domElement.addEventListener('pointerdown',e=>{if(paused)return;const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);const p=new T.Vector3();if(ray.ray.intersectPlane(ground,p)){const obj=objects.filter(o=>o.shown&&Math.hypot(o.x-p.x,o.z-p.z)<1.15).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(obj){goTo(obj);return;}const r=C.route(player,p,state);if(r.length){path=r;pending=null;trailMarker.position.set(p.x,.05,p.z);trailMarker.visible=true;}else showToast('沿著步道前進，橋修好後就能過去了。');}});
  function clearInput(){axis.x=axis.y=0;keys.clear();path=[];pending=null;$('#joystick i').style.transform='';trailMarker.visible=false;}
  let stickPointer=null;const stick=$('#joystick');
  function stickMove(e){if(e.pointerId!==stickPointer)return;const r=stick.getBoundingClientRect(),max=r.width*.30;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const len=Math.hypot(x,y);if(len>max){x*=max/len;y*=max/len;}axis.x=x/max;axis.y=y/max;$('#joystick i').style.transform=`translate(${x}px,${y}px)`;}
  stick.addEventListener('pointerdown',e=>{if(paused)return;e.preventDefault();stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);path=[];pending=null;stickMove(e);});stick.addEventListener('pointermove',stickMove);function releaseStick(e){if(e.pointerId!==stickPointer)return;stickPointer=null;axis.x=axis.y=0;$('#joystick i').style.transform='';}for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,releaseStick);
  function jump(){if(paused||player.y>.02)return;player.vy=6.9;playSound('tap');}$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump();});$('#interact').addEventListener('click',()=>doAction(nearest));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&started){if(!$('#result').hidden){closeModal('#result');return;}if($('#tutorial').hidden){if(paused)resume();else openMenu();}return;}if(paused)return;const key=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' ','e'].includes(key)){e.preventDefault();if(key===' '&&!e.repeat)jump();else if(key==='e'&&!e.repeat)doAction(nearest);else{keys.add(key);path=[];pending=null;}}});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{if(started&&!paused)openMenu();clearInput();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused)openMenu();if(document.hidden&&'speechSynthesis'in window)speechSynthesis.cancel();});
  const lastMove={x:0,z:0};
  function updatePlayer(dt){let ix=axis.x,iy=axis.y;if(keys.has('a')||keys.has('arrowleft'))ix--;if(keys.has('d')||keys.has('arrowright'))ix++;if(keys.has('w')||keys.has('arrowup'))iy--;if(keys.has('s')||keys.has('arrowdown'))iy++;
    let dx=0,dz=0,moving=false;const len=Math.hypot(ix,iy);if(len>.10){ix/=Math.max(1,len);iy/=Math.max(1,len);const right=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),forward=new T.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();dx=right.x*ix-forward.x*iy;dz=right.z*ix-forward.z*iy;path=[];pending=null;moving=true;}
    else if(path.length){const dest=path[0],d=Math.hypot(dest.x-player.x,dest.z-player.z);if(d<.17)path.shift();else{dx=(dest.x-player.x)/d;dz=(dest.z-player.z)/d;moving=true;}}
    if(moving){lastMove.x+=(dx-lastMove.x)*Math.min(1,dt*6);lastMove.z+=(dz-lastMove.z)*Math.min(1,dt*6);}else{lastMove.x*=Math.max(0,1-dt*3);lastMove.z*=Math.max(0,1-dt*3);}
    const speed=state.carry?4.1:4.7,step=speed*dt,nx=player.x+dx*step,nz=player.z+dz*step;
    if(moving){if(C.walkable(nx,nz,state)){player.x=nx;player.z=nz;}else if(C.walkable(nx,player.z,state))player.x=nx;else if(C.walkable(player.x,nz,state))player.z=nz;else path=[];const wanted=Math.atan2(dx,dz);let da=wanted-player.yaw;while(da>Math.PI)da-=Math.PI*2;while(da< -Math.PI)da+=Math.PI*2;player.yaw+=da*Math.min(1,dt*20);}
    player.vy-=(player.vy>0?24:30)*dt;player.y=Math.max(0,player.y+player.vy*dt);if(player.y===0)player.vy=0;
    avatar.ph+=moving?dt*10:dt*2;avatar.g.position.set(player.x,player.y+(soft?0:moving?Math.abs(Math.sin(avatar.ph))*.045:Math.sin(time*2)*.012),player.z);avatar.g.rotation.y=player.yaw;
    const sw=moving&&!soft?Math.sin(avatar.ph)*.48:0;avatar.la.rotation.x=state.carry?-.9:sw;avatar.ra.rotation.x=state.carry?-.9:-sw;avatar.ll.rotation.x=-sw;avatar.rl.rotation.x=sw;if(player.y>.05){avatar.la.rotation.x=-.7;avatar.ra.rotation.x=-.7;avatar.ll.rotation.x=.3;avatar.rl.rotation.x=-.35;}if(avatar.cape)avatar.cape.rotation.x=.18+(moving?.12:0)+(soft?0:Math.sin(time*5)*.025);
    const grounded=player.y===0;if(grounded&&!wasGrounded)landing=.20;wasGrounded=grounded;landing=Math.max(0,landing-dt);
    const squash=soft?0:Math.sin(landing/.20*Math.PI)*.07;avatar.g.scale.set(1.16*(1+squash*.4),1.16*(1-squash),1.16*(1+squash*.4));
    if(avatar.head&&!soft){avatar.head.rotation.x=Math.sin(time*1.6)*.015;avatar.head.rotation.z=moving?Math.sin(avatar.ph)*.018:0;}
    if(time<gestureUntil&&!soft){const reach=Math.sin((.48-(gestureUntil-time))/.48*Math.PI);avatar.la.rotation.x-=reach*.55;avatar.ra.rotation.x-=reach*.55;}
    player.shadow.position.set(player.x,.04,player.z);player.shadow.material.opacity=Math.max(.1,1-player.y*.45);
    if(pending&&Math.hypot(player.x-pending.x,player.z-pending.z)<1.12){const o=pending;path=[];pending=null;doAction(o);}
    if(!path.length&&!pending&&time>hintUntil)trailMarker.visible=false;
    nearest=objects.filter(o=>o.shown&&Math.hypot(o.x-player.x,o.z-player.z)<1.65).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]||null;
    const nearby=nearest?nearest.id+':'+nearest.label:'';if(nearby!==lastNearby){lastNearby=nearby;$('#interact').disabled=!nearest;$('#interact span').textContent=nearest?nearest.label:'走近物件';}
    const helper=state.spell?'♪ 再聽一次單字':state.carry?(state.phase===0?'↟ 送到橋邊':state.phase===1?'↟ 送到分類台':'↟ 送到交貨點'):state.phase===1&&state.animals.length===C.ANIMALS.length?'↟ 前往下一座島':state.phase===1&&player.z>0?'↟ 前往任務島':'✦ 找個線索';if($('#hint').textContent!==helper)$('#hint').textContent=helper;
    for(const [i,word]of followers.entries()){if(state.phase>=2||LEVEL.middle!=='escort')continue;const g=animalModels[word],distance=1.1+i*.85,tx=player.x-Math.sin(player.yaw)*distance+(i?-.35:.35),tz=player.z-Math.cos(player.yaw)*distance;const d=Math.hypot(tx-g.position.x,tz-g.position.z);if(d>.20){g.rotation.y=Math.atan2(tx-g.position.x,tz-g.position.z);g.position.x+=(tx-g.position.x)*Math.min(1,dt*3);g.position.z+=(tz-g.position.z)*Math.min(1,dt*3);}g.position.y=soft?0:Math.abs(Math.sin(time*8+i))*.035;}
  }
  function updateMarkers(){
    const w=viewW,h=viewH,goal=currentGoal(),highlight=hintUntil>time?goal:null,Layout=window.WordIsland24Layout;
    // Stable object order and exact projected anchors; neither player distance nor
    // another label can push a name away from its own object.
    for(const o of objects){
      if(o.kind==='route'){o.shown=objectVisible(o);o.model.visible=o.shown;}
      if(!o.shown){o.marker.hidden=true;continue;}
      project.set(o.x,o.y,o.z).project(camera);
      const x=(project.x*.5+.5)*w,y=(-project.y*.5+.5)*h;
      const visible=project.z>-1&&project.z<1&&x>0&&x<w&&y>0&&y<h;
      o.marker.hidden=!visible;if(!visible)continue;
      if(!o.markerW){o.markerW=o.marker.offsetWidth;o.markerH=o.marker.offsetHeight;}
      const r=Layout.anchor(x,y,o.markerW,o.markerH,labelBounds,hudBlocks);
      if(!r){o.marker.hidden=true;continue;}
      o.marker.style.left=x+'px';o.marker.style.top=y+'px';
      o.marker.querySelector('.marker-leader').hidden=true;
      o.marker.classList.toggle('target',highlight===o||o.kind==='destination'||o.kind==='station'||o.kind==='route');
      o.marker.classList.remove('muted');
    }
    const layoutSize=w+'x'+h;if($('#app').dataset.layoutSize!==layoutSize)$('#app').dataset.layoutSize=layoutSize;
  }

  function updateWorld(dt){
    if(delivery){const t=Math.min(1,(time-delivery.start)/.50),e=t*t*(3-2*t);delivery.model.position.set(delivery.x+(delivery.tx-delivery.x)*e,.8*(1-t)+(soft?0:Math.sin(t*Math.PI)*.6),delivery.z+(delivery.tz-delivery.z)*e);if(t>=1){scene.remove(delivery.model);disposeObject(delivery.model);delivery=null;}}
    for(const b of bridgePieces)for(const p of b.pieces)if(p.visible&&p.position.y<.03)p.position.y=Math.min(.03,p.position.y+dt*2.7);
    if(!soft)for(const o of objects){const it=o.shown&&o.model&&o.model.userData.item;if(!it)continue;const near=nearest===o,b=Math.sin(time*2.4+it.ph);it.sp.position.y=it.base+(b*.5+.5)*.09+(near?.06:0);const k=(near?1.12:1)*(1+b*.025);it.sp.scale.set(it.sx*k,it.sy*k,1);}
    if(!soft){for(const o of objects)if(o.kind==='crystal'&&o.shown){o.model.rotation.y=time*.5+o.event.id;o.model.position.y=Math.sin(time*2+o.event.id)*.10;}guideBot.position.y=Math.sin(time*1.8)*.05;particles[0].rotation.y=Math.sin(time*.08)*.025;waterfalls.forEach((m,i)=>m.material.opacity=.38+Math.sin(time*3+i)*.10);butterflies.forEach((b,i)=>{const [x,z]=b.userData.origin;b.position.set(x+Math.sin(time*.8+i)*.5,1.1+Math.sin(time*1.4+i)*.2,z+Math.cos(time*.7+i)*.4);b.userData.wings.forEach((w,k)=>w.rotation.z=Math.sin(time*13)*(k?1:-1)*.7);});}
    smoke.forEach((m,i)=>{const a=(time*.42+i/5)%1;m.visible=state.phase>=2&&!soft;m.position.set(train.position.x+2.05+a*.4,2.4+a*1.8,-26.3);m.scale.setScalar(.18+a*.35);m.material.opacity=(1-a)*.26;});
    if(departTime>=0){const t=time-departTime;if(LEVEL.landmark!=='station'){if(beacon){beacon.userData.core.material.emissiveIntensity=Math.min(2,t*.5);beacon.userData.core.rotation.y+=dt*.8;}returnToBeacon(dt);}else if(!soft){train.position.x=.4+Math.max(0,t-.6)**2*.75;trainWheels.forEach(w=>w.rotation.z+=dt*Math.max(0,t-.6)*1.7);}else train.position.x=7;}
    if(landmarkRotor&&!soft)landmarkRotor.rotation.z+=dt*.55;
    if(state.completed&&departTime>=0&&time-departTime>(soft?1:5.2)&&!resultShown)openResult();
    const lead=lastMove;const target=new T.Vector3(player.x+lead.x*.9,0,player.z-1.8+lead.z*.9);if(started){focus.lerp(target,1-Math.exp(-dt*7.5));}else focus.set(0,0,7);
    camera.position.copy(focus).add(offset);camera.lookAt(focus);camera.updateMatrixWorld();sun.position.set(player.x-12,22,player.z+12);sun.target.position.set(player.x,0,player.z);sun.target.updateMatrixWorld();
    const name=player.z>2?'起點・'+C.plan.roles.section:player.z> -17?(LEVEL.middle==='escort'?'旅人森林':LEVEL.middle==='sort'?'分類工作站':'順序機關'):LEVEL.name;if($('#landmark b').textContent!==name){$('#landmark b').textContent=name;measureHUD();}
    if(time>toastUntil&&$('#toast').classList.contains('show')){$('#toast').classList.remove('show');measureHUD();}updateMemory();updateMarkers();
  }
  let guard=null,diagnosticStart=performance.now(),diagnosticFrames=0,diagnosticSent=false;
  function tick(now){frameId=requestAnimationFrame(tick);const elapsed=Math.min(.18,(now-last)/1000);last=now;if(frameBudget&&!qualityManual){const ratio=frameBudget.sample(now,started&&!paused&&!document.hidden);if(ratio!==null)renderer.setPixelRatio(ratio);if(!guard&&RT&&started)guard=RT.guard(renderer,scene,{ownRatio:true});if(guard)guard.step(now,started&&!paused&&!document.hidden);}if(!paused){time+=elapsed;const steps=Math.max(1,Math.ceil(elapsed/.025));for(let n=0;n<steps;n++)updatePlayer(elapsed/steps);updateWorld(elapsed);}else if(!started)updateWorld(0);renderer.render(scene,camera);diagnosticFrames++;if(!diagnosticSent&&now-diagnosticStart>6000){console.info('Forest preview render diagnostic',JSON.stringify({fps:Math.round(diagnosticFrames*1000/(now-diagnosticStart)),draws:renderer.info.render.calls,triangles:renderer.info.render.triangles}));diagnosticSent=true;}}
  function openModal(sel){clearInput();modalFocus=document.activeElement;paused=true;document.querySelectorAll('.modal-layer').forEach(el=>{el.hidden=el!==$(sel);});$(sel).hidden=false;$('#markers').style.visibility='hidden';setTimeout(()=>$(sel).querySelector('button:not(:disabled)')?.focus(),30);if('speechSynthesis'in window)speechSynthesis.cancel();}
  function closeModal(sel){$(sel).hidden=true;paused=false;last=performance.now();$('#markers').style.visibility='';if(modalFocus&&modalFocus.isConnected)modalFocus.focus();}
  function openMenu(){if(!started)return;$('#chapter-stops').innerHTML=[C.plan.roles.section,LEVEL.middle==='escort'?'接回小旅人':LEVEL.middle==='sort'?'分類工作站':'順序機關',LEVEL.final==='spell'?'裝貨與拼字':LEVEL.final==='position'?'方位送貨':'最後補給'].map((name,i)=>'<li class="'+(state.phase>i?'done':'')+'"><span>'+String(i+1).padStart(2,'0')+'　'+name+'</span><b>'+(state.phase>i?'已完成':state.phase===i?'正在探索':'等待前一段完成')+'</b></li>').join('');$('#reset-confirm').hidden=true;openModal('#menu');}
  function resume(){if(!$('#menu').hidden)closeModal('#menu');}
  function openResult(){if(resultShown)return;resultShown=true;$('#result-title').textContent=LEVEL.id===19?(boot.allOthersComplete?'四大世界，全部完成！':'最終守護試煉完成！'):'第 '+(LEVEL.id+1)+' 關完成！';$('#result-story').textContent=LEVEL.boss?'守護機關重新亮起來了，你完成了這個世界的試煉！':'這座島恢復運作了，下一段旅程正在等你。';$('#result-crystals').textContent='額外水晶 '+state.crystals.length+' / 3'+(state.crystals.length===3?' · 收藏完成':' · 可以留在本關繼續探索');const words=[...new Set([...C.COLORS,...C.ANIMALS,...C.CARGO])];$('#word-recap').innerHTML=words.map(w=>'<button data-word="'+w+'" lang="en" aria-label="聽單字 '+w+'">'+w+'</button>').join('');$('#word-recap').querySelectorAll('button').forEach(b=>b.onclick=()=>speak(b.dataset.word));$('#next-level').hidden=LEVEL.id===19;$('#next-level').textContent='下一關：'+(window.WordIsland24Core.LEVELS[LEVEL.id+1]?.name||'');openModal('#result');}
  function navigate(action){save();if(isEmbedded){send(action,{stage:LEVEL.id});return;}const next=action==='next'?LEVEL.id+1:action==='map'?null:LEVEL.id;if(next!==null&&next<20)location.href='index.html?stage='+next;else location.href='index.html?stage=0';}
  function setTranslation(show){$('#task').hidden=!show;const button=$('#translate-mission');button.setAttribute('aria-expanded',String(show));button.textContent=show?'收起中文':'中文提示';button.setAttribute('aria-label',show?'隱藏中文提示':'看中文提示');}
  $('#translate-mission').onclick=()=>setTranslation($('#task').hidden);
  $('#pause').onclick=openMenu;$('#resume').onclick=resume;$('#checkpoint').onclick=()=>{placeAtCheckpoint();resume();showToast('回到休息點，已完成的任務都有保留。');};$('#hint').onclick=hint;$('#listen').onclick=()=>speak(state.spell?state.spell.word:C.mission(state).en);$('#collection').onclick=()=>showToast('森林水晶 '+state.crystals.length+' / 3。三座島各藏著一顆，可以自由尋找。',4);
  $('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'開啟音效':'音效已開啟';$('#sound').setAttribute('aria-pressed',String(!muted));if(!muted)playSound('ok');};$('#motion').onclick=()=>{soft=!soft;document.body.classList.toggle('soft-motion',soft);$('#motion').setAttribute('aria-pressed',String(soft));$('#motion').textContent=soft?'柔和特效已開啟':'柔和特效';};$('#zoom').onclick=()=>{closeView=!closeView;$('#zoom').textContent='視野：'+(closeView?'近一點':'標準');size();};
  $('#restart').onclick=()=>{$('#reset-confirm').hidden=false;$('#confirm-reset').focus();};$('#cancel-reset').onclick=()=>{$('#reset-confirm').hidden=true;};$('#confirm-reset').onclick=()=>{const style=state.avatar;state=C.fresh();state.avatar=style;state.runId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);baseElapsed=0;time=0;followers.length=0;train.position.x=.4;departTime=-1;resultShown=false;path=[];pending=null;for(const o of objects)if(o.kind==='animal')o.model.position.set(o.x,0,o.z);syncWorld(true);placeAtCheckpoint();closeModal('#menu');showToast('新的旅程開始！先找到 blue plank。');};
  $('#quality').onclick=()=>{qualityManual=true;lowQuality=!lowQuality;renderer.setPixelRatio(lowQuality?1:Math.min(devicePixelRatio||1,1.7));renderer.shadowMap.enabled=!lowQuality;renderer.shadowMap.needsUpdate=true;scene.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.needsUpdate=true;}});$('#quality').textContent='畫質：'+(lowQuality?'省電':'精緻');$('#quality').setAttribute('aria-pressed',String(lowQuality));size();};
  $('#next-level').onclick=()=>navigate('next');$('#return-map').onclick=()=>navigate('map');$('#menu-map').onclick=()=>navigate('map');$('#welcome-map').onclick=()=>navigate('map');
  $('#explore').onclick=()=>{closeModal('#result');showToast('車站恢復運作了！沿路找找森林水晶。');};$('#result-menu').onclick=()=>{$('#result').hidden=true;openMenu();};$('#tutorial-go').onclick=()=>{closeModal('#tutorial');showToast('先找 blue plank；也可以點「找個線索」。',4);};
  document.querySelectorAll('[data-avatar]').forEach(b=>{b.onclick=()=>{state.avatar=b.dataset.avatar;setAvatar(state.avatar);save();syncAvatarChoices();};});function syncAvatarChoices(){document.querySelectorAll('[data-avatar]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.avatar===state.avatar)));}
  $('#start').onclick=()=>{started=true;$('#welcome').hidden=true;for(const sel of ['.topbar','.mission','.bottom-ui','#landmark'])$(sel).hidden=false;paused=false;last=performance.now();size();placeAtCheckpoint();if(state.completed){if(boot.pendingComplete)send('finish',{state});showToast('本關已完成！前往下一關，或繼續收集額外水晶。',4);openResult();}else if(state.phase===0&&state.boards===0&&!state.carry&&LEVEL.id===0)openModal('#tutorial');else showToast('歡迎回來，從上次的任務繼續！',4);};
  // Keep keyboard focus inside an open dialog, including on small screens.
  document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const layer=[...document.querySelectorAll('.modal-layer')].find(el=>!el.hidden);if(!layer)return;const a=[...layer.querySelectorAll('button:not(:disabled)')].filter(el=>el.offsetParent!==null);if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a[a.length-1].focus();}else if(!e.shiftKey&&document.activeElement===a[a.length-1]){e.preventDefault();a[0].focus();}});
  // Put all transient text and the hint action inside the task panel.
  // The centre and movement controls remain free of floating messages.
  const missionFooter=document.createElement('div');missionFooter.className='mission-footer';
  $('.mission').appendChild(missionFooter);missionFooter.appendChild($('#level-status'));missionFooter.appendChild($('.context-info'));
  $('.mission').appendChild($('#toast'));
  const hudObserver=window.ResizeObserver?new ResizeObserver(measureHUD):null;if(hudObserver)hudObserver.observe($('.mission'));
  window.addEventListener('resize',()=>{cancelAnimationFrame(resizeTimer);resizeTimer=requestAnimationFrame(()=>{size();updateMarkers();});});window.addEventListener('pagehide',()=>{save();cancelAnimationFrame(frameId);clearTimeout(voiceTimer);cancelAnimationFrame(resizeTimer);if(hudObserver)hudObserver.disconnect();if(pathRibbon.mat){if(pathRibbon.mat.map)pathRibbon.mat.map.dispose();pathRibbon.mat.dispose();}if('speechSynthesis'in window)speechSynthesis.cancel();renderer.dispose();});
  configureChapter();
  document.body.classList.toggle('soft-motion',soft);$('#motion').setAttribute('aria-pressed',String(soft));
  if(RT){$('#start').textContent='正在佈置島嶼…';await Promise.race([RT.preload(...PACKS),new Promise(q=>setTimeout(q,9000))]);}
  try{buildWorld();size();syncAvatarChoices();$('#start').disabled=false;$('#start').textContent=state.completed?'查看本關成果':state.boards||state.carry?'繼續這一關':'進入第 '+(LEVEL.id+1)+' 關';tick(performance.now());}catch(e){console.error(e);$('#start').textContent='場景準備未完成';$('#load-error').hidden=false;$('#load-error').textContent='請重新開啟；若仍失敗，請記下裝置與瀏覽器，交給我們修正。';}
})();
