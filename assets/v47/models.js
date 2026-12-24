/* v47 3D 模型庫：所有 3D 遊戲共用。
   - 模型檔在 assets/v47/*.glb（用到才載入、載過就留在記憶體），載入失敗時保留原本用程式畫的造型，遊戲照常進行。
   - 只換「看起來的樣子」：不碰碰撞、題目、分數、連線資料。
   - 來源與授權見 assets/v47/CREDITS.md（KayKit、Kenney：CC0；小石獅、搗蛋怪、動物、車子、台灣建築：本專案自製）。 */
(function(root){
'use strict';
var BASE=(document.currentScript&&document.currentScript.src||'assets/v47/models.js').replace(/[^\/]*$/,''),VER='47.1.0';
var libs=null,files={},packs={},T=null;
function script(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){no(new Error('load '+src))};document.head.appendChild(s)})}
function ready(){T=root.THREE;if(!T)return Promise.reject(new Error('no three'));
  if(!libs)libs=Promise.all([T.GLTFLoader?0:script(BASE+'gltf-loader.min.js?v='+VER),root.MeshoptDecoder?0:script(BASE+'meshopt_decoder.js?v='+VER)]).then(function(){return root.MeshoptDecoder.ready}).catch(function(e){libs=null;throw e});
  return libs}
function buffer(name){return files[name]||(files[name]=fetch(BASE+name+'.glb?v='+VER).then(function(r){if(!r.ok)throw new Error(name+' '+r.status);return r.arrayBuffer()}).catch(function(e){delete files[name];throw e}))}
function parse(name){return ready().then(function(){return buffer(name)}).then(function(b){return new Promise(function(ok,no){var l=new T.GLTFLoader();l.setMeshoptDecoder(root.MeshoptDecoder);l.parse(b.slice(0),BASE,ok,no)})})}
/* ---- 場景物件包：每個物件一個幾何，全部共用同一個頂點色材質 ---- */
var shared=null;
function mat(){if(!shared){shared=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0});shared.userData.wiLinear=shared.userData.p16Linear=1;shared.userData.rt3d=1}return shared}
/* 小東西和天上的東西不算陰影：看不太出來，但手機省很多 */
var FLAT=/^(flower|bush|cloud|balloon|rock_[abc]|lily|reed|path_|skylantern|coin|citybush|mountain|hill|crystal)/;
/* 雲從下面看也要是亮的 */
var cloudM=null;function pick(o,name){if(o.mat)return o.mat;if(!/^cloud/.test(name||''))return mat();if(!cloudM){cloudM=new T.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xdfeefa,emissiveIntensity:.42});cloudM.userData.wiLinear=cloudM.userData.p16Linear=1}return cloudM}
function num(a){var arr=a.isInterleavedBufferAttribute?a.data.array:a.array;return !a.normalized?1:arr instanceof Int8Array?1/127:arr instanceof Uint8Array?1/255:arr instanceof Int16Array?1/32767:arr instanceof Uint16Array?1/65535:1}
function bake(m,name){var g=m.geometry,o=new T.BufferGeometry(),A=g.attributes,N=A.position.count;
  function flat(a,Q,n){var k=num(a),f=Q===Uint16Array?65535:1,r=new Q(N*n);for(var i=0;i<N;i++){r[i*n]=a.getX(i)*k*f;r[i*n+1]=a.getY(i)*k*f;r[i*n+2]=a.getZ(i)*k*f}return r}
  o.setAttribute('position',new T.BufferAttribute(flat(A.position,Float32Array,3),3));o.setAttribute('normal',new T.BufferAttribute(flat(A.normal,Float32Array,3),3));o.setAttribute('color',new T.BufferAttribute(flat(A.color,Uint16Array,3),3,true));
  o.setIndex(g.index.clone());o.type='rt3d:'+name;o.computeBoundingBox();o.computeBoundingSphere();return o}
/* pack('world') -> {items:{名稱:{geo,size,parts}}}；有子節點的物件（車、怪物）保留階層 */
function pack(name){return packs[name]||(packs[name]=parse(name).then(function(g){var P={name:name,items:{}};g.scene.updateMatrixWorld(true);
    g.scene.children.forEach(function(top){var it=P.items[top.name]=build(top,name+'/'+top.name);it.name=top.name});P.ready=true;return P}).catch(function(e){delete packs[name];throw e}))}
function build(node,key){var it={t:node.position.clone(),kids:[],geo:node.isMesh?bake(node,key):null,user:node.userData||{}};
  node.children.forEach(function(c){var k=build(c,key+'/'+c.name);k.name=c.name;it.kids.push(k)});return it}
function make(it,o){o=o||{};var n=it.geo?new T.Mesh(it.geo,pick(o,it.name)):new T.Group();n.name=it.name||'';if(it.geo){n.castShadow=o.shadow!==false&&!FLAT.test(it.name||'');n.receiveShadow=true;n.userData.rt3d=1}
  it.kids.forEach(function(k){var c=make(k,o);c.position.copy(k.t);n.add(c)});return n}
/* 指定 w（寬）或 h（高）時，自動換算大小 */
function box(it){if(it.box)return it.box;var b=new T.Box3();(function go(n,v){v=v.clone().add(n===it?new T.Vector3():n.t);if(n.geo)b.union(n.geo.boundingBox.clone().translate(v));n.kids.forEach(function(k){go(k,v)})})(it,new T.Vector3());return it.box=b}
function fit(m,it,o){if(!o.w&&!o.h)return 1;var b=box(it),k=o.w?o.w/(b.max.x-b.min.x):o.h/(b.max.y-b.min.y);m.scale.setScalar(k);return k}
/* 立刻回傳一個 Group，模型載好才放進去（先看到原本的造型，不會卡住） */
function put(parent,pk,item,o){o=o||{};var g=new T.Group();g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.y=o.ry||0;var s=o.s===undefined?1:o.s;if(typeof s==='number')g.scale.setScalar(s);else g.scale.set(s[0],s[1],s[2]);parent.add(g);g.userData.rt3d=1;
  function fill(P){var it=P.items[item];if(!it){console.warn('no model',pk,item);return}var m=make(it,o);m.position.set(0,0,0);fit(m,it,o);g.add(m);if(o.done)o.done(m,g)}
  var P=now[pk];if(P)fill(P);else pack(pk).then(function(P){now[pk]=P;fill(P);}).catch(function(){if(o.fail)o.fail()});return g}
var now={};
/* 大量重複的東西（樹、石頭、花）：一種模型只畫一次 */
function scatter(parent,pk,item,list,o){o=o||{};var h=new T.Group();h.userData.rt3d=1;parent.add(h);if(!list.length)return h;
  /* 依位置切成一段一段，看不到的那幾段整批不畫 */
  function fill(P){var it=P.items[item];if(!it||!it.geo){console.warn('no model',pk,item);return}var b=box(it),k=o.w?o.w/(b.max.x-b.min.x):o.h?o.h/(b.max.y-b.min.y):1,cell=o.cell||48,cells={},R=it.geo.boundingSphere.radius,C=it.geo.boundingSphere.center.length();
    list.forEach(function(q){var c=Math.round(q[2]/cell);(cells[c]=cells[c]||[]).push(q)});
    Object.keys(cells).forEach(function(c){var L=cells[c],g=new T.BufferGeometry(),bb=new T.Box3(),big=0,v=new T.Vector3(),d=new T.Object3D();Object.keys(it.geo.attributes).forEach(function(n){g.setAttribute(n,it.geo.attributes[n])});g.setIndex(it.geo.index);g.type=it.geo.type;
      var m=new T.InstancedMesh(g,pick(o,item),L.length);L.forEach(function(q,i){d.position.set(q[0],q[1],q[2]);d.rotation.set(0,q[4]||0,0);var s=q[3]===undefined?1:q[3],e=typeof s==='number'?[s,s,s]:s;d.scale.set(e[0]*k,e[1]*k,e[2]*k);big=Math.max(big,Math.max(e[0],e[1],e[2])*k);d.updateMatrix();m.setMatrixAt(i,d.matrix);bb.expandByPoint(v.set(q[0],q[1],q[2]))});
      g.boundingBox=it.geo.boundingBox;g.boundingSphere=bb.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=(R+C)*big;
      m.frustumCulled=true;m.castShadow=o.shadow!==false&&!FLAT.test(item);m.receiveShadow=true;if(FLAT.test(item))m.userData.decor=1;
      h.add(m)})}
  var P=now[pk];if(P)fill(P);else pack(pk).then(function(P){now[pk]=P;fill(P)}).catch(function(){});return h}
function preload(){return Promise.all([].slice.call(arguments).map(function(n){return pack(n).then(function(P){return now[n]=P}).catch(function(){})}))}
/* ---- 冒險家：16 種角色共用一套動作 ---- */
var IDS=['adv','blue','star','ninja','black','knight','wizard','archer','pirate','tech','red','prince','cat','astro','stargirl','horn'],animP=null;
function clips(){return animP||(animP=parse('hero-anim').then(function(g){var o={};g.animations.forEach(function(a){o[a.name]=a});return o}).catch(function(e){animP=null;throw e}))}
function heroModel(id){id=IDS.indexOf(id)>=0?id:'adv';return Promise.all([parse('hero-'+id),clips()]).then(function(r){return new Hero(r[0].scene,r[1])})}
function Hero(sc,cl){var me=this;me.g=sc;me.bones={};sc.traverse(function(o){if(o.isBone)me.bones[o.name]=o;if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;o.material=o.material.clone();o.material.userData.wiLinear=o.material.userData.p16Linear=1}});
  me.mix=new T.AnimationMixer(sc);me.act={};Object.keys(cl).forEach(function(k){me.act[k]=me.mix.clipAction(cl[k])});me.cur='';me.go('Idle',0)}
Hero.prototype.go=function(k,f){if(this.cur===k||!this.act[k])return;var a=this.act[k],b=this.act[this.cur];a.reset().setEffectiveWeight(1).play();if(b){f=f===undefined?.16:f;if(f)a.crossFadeFrom(b,f,false);else b.stop()}this.cur=k};
Hero.prototype.once=function(k,sec){if(!this.act[k])return;this.hold=k;this.holdT=sec||this.act[k].getClip().duration;this.cur===k&&(this.cur='');this.go(k,.1)};
var _q,_q2,_v,_w;
/* 把上臂轉到指定方向（抱東西、拉繩子） */
Hero.prototype.aim=function(side,x,y,z,k){var u=this.bones['upperarm'+side],l=this.bones['lowerarm'+side];if(!u||!l)return;_q=_q||new T.Quaternion();_q2=_q2||new T.Quaternion();_v=_v||new T.Vector3();_w=_w||new T.Vector3();
  var p=u.parent,chain=[];while(p&&p!==this.g){chain.push(p);p=p.parent}_q.set(0,0,0,1);for(var i=chain.length-1;i>=0;i--)_q.multiply(chain[i].quaternion);_q.invert();_v.set(x,y,z).normalize().applyQuaternion(_q);_w.copy(l.position).normalize();_q2.setFromUnitVectors(_w,_v);u.quaternion.slerp(_q2,k);l.quaternion.slerp(_q2.set(0,0,0,1),k*.9)};
/* 接到舊的角色物件上：舊程式照樣轉 la/ra/ll/rl，這裡讀出「站、跑、跳、抱」再播放對應動作 */
function rawColors(g){g.traverse(function(o){if(!o.isMesh)return;var a=o.geometry.attributes.color,k=num(a),C=new Float32Array(a.count*3);for(var i=0;i<a.count;i++){C[i*3]=Math.pow(a.getX(i)*k,.4545);C[i*3+1]=Math.pow(a.getY(i)*k,.4545);C[i*3+2]=Math.pow(a.getZ(i)*k,.4545)}o.geometry=o.geometry.clone();o.geometry.setAttribute('color',new T.BufferAttribute(C,3))})}
function skin(av,id,o){o=o||{};if(!av||!av.g||!root.THREE)return av;T=root.THREE;var g=av.g,old=g.children.filter(function(c){return !c.isSprite});g.userData.rt3dHero=1;
  heroModel(id).then(function(h){if(g.userData.rt3dDead)return;if(o.raw)rawColors(h.g);var s=o.scale||.70;h.g.scale.setScalar(s);old.forEach(function(c){c.visible=false});
    if(av.cape)av.cape.visible=false;g.add(h.g);av.hero=h;
    var last=0,env=0,px=null,pz=0,sp=0,base=g.updateMatrixWorld;
    function drive(){var t=performance.now()/1000,dt=Math.min(.06,t-last);last=t;if(dt<=0||dt>1)dt=.016;
      var l=av.ll.rotation.x,r=av.rl.rotation.x,a=av.la.rotation.x,b=av.ra.rotation.x,air=Math.abs(l+r)>.02&&Math.abs(l)>.2;env=Math.max(Math.abs(l),env*Math.exp(-dt*7));
      var e=g.matrixWorld.elements;if(px!==null){var d=Math.hypot(e[12]-px,e[14]-pz)/dt;if(d<30)sp+=(d-sp)*Math.min(1,dt*8)}px=e[12];pz=e[14];
      var carry=!air&&a<-.5&&b<-.5&&Math.abs(a-b)<.3,mode=av.mode||'';
      if(h.holdT>0){h.holdT-=dt;if(h.holdT<=0)h.hold=''}
      if(h.hold&&!air&&env<.12);else if(mode==='pull')h.go('2H_Melee_Idle');else if(air)h.go('Jump_Idle',.1);else if(env>.12)h.go(sp>1.2||env>.35?'Running_A':'Walking_A');else h.go('Idle');
      h.act.Running_A&&h.act.Running_A.setEffectiveTimeScale(sp>1.2?Math.max(.8,Math.min(1.5,sp/4.2)):1.05);
      h.mix.update(dt);
      if(carry){h.aim('l',.30,-.28,.92,.9);h.aim('r',-.30,-.28,.92,.9)}
      if(mode==='pull'){h.aim('l',-.10,-.05,1,.95);h.aim('r',.10,-.05,1,.95)}
      if(av.after)av.after(h,dt)}
    g.updateMatrixWorld=function(f){drive();return base.call(this,f)};if(o.done)o.done(h)}).catch(function(e){if(root.console)console.warn('hero model',e&&e.message)});
  return av}
/* ---- 動物、小機、搗蛋怪：走路時擺手擺腳，站著時呼吸 ---- */
function limbs(o){var p={};o.traverse(function(n){if(n!==o&&n.name&&!p[n.name])p[n.name]=n});return p}
function alive(g,o){o=o||{};var p=null,ph=Math.random()*6,px=null,pz=0,sp=0,last=0,base=g.updateMatrixWorld,still=root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  g.updateMatrixWorld=function(f){if(!p){var m=g.children.filter(function(c){return c.name})[0];if(m)p=limbs(m)}
    if(p&&!still){var t=performance.now()/1000,dt=Math.min(.06,t-last);last=t;var e=g.matrixWorld.elements;if(px!==null&&dt>0){var d=Math.hypot(e[12]-px,e[14]-pz)/dt;if(d<20)sp+=(d-sp)*Math.min(1,dt*7)}px=e[12];pz=e[14];
      var mv=Math.min(1,sp/1.6),w;ph+=dt*(2+mv*(o.rate||9));w=Math.sin(ph);
      if(p.legL){p.legL.rotation.x=w*.7*mv;p.legR.rotation.x=-w*.7*mv}
      if(p.armL){p.armL.rotation.x=-w*.6*mv;p.armR.rotation.x=w*.6*mv;p.armL.rotation.z=-.06-Math.sin(t*2)*.05;p.armR.rotation.z=.06+Math.sin(t*2)*.05}
      if(p.wingL){var fl=mv>.2?Math.sin(t*16)*.7:Math.sin(t*2.4)*.12;p.wingL.rotation.z=-Math.abs(fl);p.wingR.rotation.z=Math.abs(fl)}
      if(p.head){p.head.rotation.z=Math.sin(t*1.7+ph*.02)*.05;p.head.rotation.x=Math.sin(t*2.1)*.03+mv*.05}
      if(p.tail)p.tail.rotation.y=Math.sin(t*(4+mv*6))*.35;
      if(p.body)p.body.scale.y=1+Math.sin(t*2.6)*.012}
    return base.call(this,f)};return g}
/* ---- 自動調整畫質：連續幾秒跟不上，就一步一步減輕；裝置會記住 3 天，下次一開始就順 ----
   第 1 步解析度降一點，第 2 步關陰影，第 3 步收起小花、小草和雲。只影響畫面。 */
var QK='rt3d-quality';
function savedQ(){try{var q=JSON.parse(localStorage.getItem(QK)||'null');return q&&Date.now()-q.t<2592e5?q.l|0:0}catch(e){return 0}}
// 門檻 38ms：低耗電模式會把畫面鎖在 30 格（33ms），那不是裝置太慢，不降
function guard(rd,sc,o){o=o||{};var level=0,last=0,sum=0,n=0,warm=0,slow=0,ratio=rd.getPixelRatio();
  function apply(l){level=l;if(l>=1&&!o.ownRatio)rd.setPixelRatio(Math.max(1,Math.min(ratio,1.15)));if(l>=2&&rd.shadowMap.enabled){rd.shadowMap.enabled=false;sc.traverse(function(x){if(x.isLight&&x.castShadow)x.castShadow=false;if(x.material)[].concat(x.material).forEach(function(m){m.needsUpdate=true})})}
    if(l>=3)sc.traverse(function(x){if(x.userData.decor)x.visible=false})}
  var start=savedQ();
  return {get level(){return level},step:function(now,active){if(!active){last=0;sum=n=0;return}if(!last){last=now;return}var dt=now-last;last=now;if(dt<=0||dt>400)return;warm+=dt;if(start&&warm>600){apply(start);start=0}if(warm<4000)return;sum+=dt;n++;if(sum<3000)return;var avg=sum/n;sum=n=0;
      slow=avg>38?slow+1:0;if(slow<2||level>=3)return;slow=0;warm=2000;apply(level+1);try{localStorage.setItem(QK,JSON.stringify({l:level,t:Date.now()}))}catch(e){}},force:apply}}
root.RT3D={guard:guard,alive:alive,limbs:limbs,size:function(n,i){T=root.THREE;var it=now[n]&&now[n].items[i];if(!it)return null;var b=box(it);return b.getSize(new T.Vector3())},ver:VER,base:BASE,ready:ready,pack:pack,put:put,scatter:scatter,preload:preload,make:make,mat:function(){T=root.THREE;return mat()},hero:heroModel,skin:skin,ids:IDS,has:function(n){return !!now[n]},get:function(n,i){return now[n]&&now[n].items[i]}};
})(window);
