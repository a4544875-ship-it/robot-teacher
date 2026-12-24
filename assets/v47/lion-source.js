/* v47 立體模型：小石獅、搗蛋怪、寶箱、家鄉建築。只換外觀；移動、碰撞、題目、獎勵、存檔都沿用原本的程式。
   模型載入前（或載入失敗時）看到的是原本用程式畫的造型。 */
var p47On=function(){return !!global.RT3D};
function p47Swap(root,holder,pack,item,o){var old=holder.children.slice();o=o||{};var done=o.done;o.done=function(m,g){old.forEach(function(c){c.visible=false});if(done)done(m,g)};return global.RT3D.put(holder,pack,item,o)}
var p47Actor0=p16Actor;p16Actor=function(g,key,height){var root=p47Actor0(g,key,height);if(!p47On())return root;
 var a=root.userData.p16Actor,body=a.body,pack=a.lion?'lion':a.chest?'chest':'foe-'+key,item=a.lion?'lion':key,mat=global.RT3D.mat().clone();mat.roughness=.7;mat.userData.wiLinear=mat.userData.p16Linear=1;
 p47Swap(root,body,pack,item,{mat:mat,done:function(m){if(!g.alive){return}var L=global.RT3D.limbs(m),parts={};
  a.mats=[{m:mat,color:new T.Color(0xffffff)}];a.lastTint='';
  if(a.lion){parts={legs:[L.legL,L.legR],arms:[L.armL,L.armR],head:L.head,eyeL:L.eyeL,eyeR:L.eyeR,jaw:L.jaw,scarf:L.scarf,tail:L.tail}}
  else if(a.chest)parts={lid:L.lid};
  else{parts={};a.foe=L;L.base=L.body}
  a.parts=parts;a.v47=1;
  // 弱點：陰影用原本的投影燈
  m.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})}});
 return root};
/* 搗蛋怪：小步踏、揮手、尾巴和翅膀；魔王蓄力時會發抖、變大 */
var p47Animate0=p16Animate;p16Animate=function(actor,dt,g,self){if(self&&g.p47q){g.p47q.step(performance.now(),!g.paused&&!document.hidden);if(g.p47.dome)g.p47.dome.position.copy(g.cam.position);
  // 檢查點旗子靠鏡頭太近會擋住畫面，先收起來
  if(g.p38&&g.p38.flags)g.p38.flags.forEach(function(f){var o=f.circle&&f.circle.parent;if(o&&o!==g.sc)o.visible=g.cam.position.z-o.position.z>7.5||g.cam.position.z<o.position.z-1})}p47Animate0(actor,dt,g,self);var a=actor.userData.p16Actor;if(!a||!a.foe||g.p16.reduced)return;var L=a.foe,t=g.p16.time+(a.seed||(a.seed=Math.random()*9)),boss=g.boss&&g.boss.sp===actor,charge=boss&&g.boss.shoot<.65,w=Math.sin(t*(charge?16:5.2)),b=L.body;
 if(b){b.position.y=Math.abs(w)*.035;b.scale.set(1-w*w*.018,1+w*w*.03,1-w*w*.018);b.rotation.z=Math.sin(t*2.6)*.035}
 if(L.legL){L.legL.rotation.x=w*.32;L.legR.rotation.x=-w*.32}
 if(L.armL){var up=charge?-2.2:0;L.armL.rotation.x=up-w*.30;L.armR.rotation.x=up+w*.30;L.armL.rotation.z=-.08-Math.sin(t*2.2)*.10;L.armR.rotation.z=.08+Math.sin(t*2.2)*.10}
 if(L.wingL){L.wingL.rotation.y=-Math.sin(t*6)*.35;L.wingR.rotation.y=Math.sin(t*6)*.35}
 if(L.tail)L.tail.rotation.y=Math.sin(t*3)*.35;
 if(b&&/ghost/.test(a.key))b.position.y=.08+Math.sin(t*2.2)*.07;
};
/* 每一區的家鄉建築 [主建築, 兩旁建築…]：[模型包, 名稱, 寬] */
var P47Z={'3a3':[['taiwan','school',8],['village','house_b',4.2],['nature','tree_round',4]],'3a1':[['taiwan','shop_a',4.8],['taiwan','shop_b',4.8],['village','house_c',4.4],['village','house_a',4.4]],'3a2':[['taiwan','school',8],['village','tavern',4.6],['village','house_b',4.2]],'3a4':[['taiwan','school',8],['village','tent',4.2],['village','target',2.2]],
 '3b1':[['taiwan','shop_b',4.8],['city','b_e',6.2],['city','b_a',4.8],['taiwan','shop_a',4.8]],'3b2':[['taiwan','stall',4.2],['taiwan','shop_a',4.8],['village','market',5],['taiwan','stall',4]],'3b3':[['city','b_g',6.6],['taiwan','shop_b',4.8],['city','b_e',6.4],['city','b_c',4.6]],'3b4':[['taiwan','paifang',7],['village','mine',5.4],['taiwan','sanheyuan',7.6]],
 '4a1':[['village','watermill',5],['village','windmill',4.6],['village','lumbermill',5]],'4a2':[['taiwan','sanheyuan',8.4],['village','well',3],['taiwan','paifang',6.4],['taiwan','sanheyuan',8]],'4a3':[['taiwan','temple',7.6],['taiwan','shop_a',4.8],['taiwan','paifang',6.4],['taiwan','stall',4]],'4a4':[['taiwan','temple',7.4],['taiwan','stall',4.2],['taiwan','shop_b',4.8],['taiwan','lanternpost',1.8]],
 '4b1':[['village','windmill',4.8],['taiwan','ricefield',6.4],['village','watermill',4.8],['taiwan','sanheyuan',7.6]],'4b2':[['city','b_h',6.4],['city','b_f',6.2],['taiwan','shop_a',4.8],['city','b_b',5.4]],'4b3':[['taiwan','station',8],['city','b_d',5],['taiwan','shop_b',4.8],['city','b_a',4.8]],'4b4':[['taiwan','temple',7.4],['taiwan','sanheyuan',7.8],['taiwan','stall',4.2],['village','house_d',4.4]]};
function p47Set(g){return P47Z[g.z.k]||P47Z['3a3']}
var p47Pav0=p16Pavilion;p16Pavilion=function(g,x,y,z,scale,kind){var root=p47Pav0.apply(this,arguments);if(!p47On())return root;var S=p47Set(g),n=g.p47n=(g.p47n||0)+1,q=kind==='school'?S[0]:S[n%S.length];
 var w=q[2]/5.2;var start=z>-12&&Math.abs(x)<12,side=x<-1?1:x>1?-1:0;if(start){root.position.x+=x<0?-2.6:2.4;root.position.z-=2.5}root.rotation.y=side*(start?.62:.5);
 p47Swap(root,root,q[0],q[1],{w:Math.min(q[2],kind==='school'?7.4:6.4)*(w<.6?.8:1)*(start&&/^(shop|b_|stall)/.test(q[1])?.74:1)});return root};
/* 新的花和樹叢在 p47World 統一種，舊的不再重複畫 */
var p47Flower0=p16Flowers;p16Flowers=function(){if(!p47On())return p47Flower0.apply(this,arguments)};
var p47Tree0=p16Tree;p16Tree=function(g,x,y,z,scale){var root=p47Tree0.apply(this,arguments);if(!p47On())return root;var n=g.p47t=(g.p47t||0)+1,k=/3b2|4b1|4b4|3a1/.test(g.z.k)?['fruit_tree','tree_round','palm']:/3b4|4a1|3a2/.test(g.z.k)?['tree_round','pine_b','tree_round']:['tree_round','fruit_tree','tree_round'],i=k[n%3];
 p47Swap(root,root,'nature',i,{h:3.1+(n%4)*.16,ry:n*1.7});return root};
/* 家鄉圖片變成立在建築前面的木框告示牌 */
var p47Bld0=Game.prototype.bld;Game.prototype.bld=function(k,x,y,z,s){var p=p47Bld0.apply(this,arguments);if(!p47On()||!p.isGroup&&p.type!=='Group')return p;var art=p.children.filter(function(c){return c.isMesh&&c.geometry.type==='PlaneGeometry'&&c.material.map})[0];if(!art)return p;var m=p16Mats(this),sg=new T.Group(),sd=x<0?1:-1;
 p.add(sg);sg.position.set(sd*3.1,0,3.0);sg.rotation.y=sd*.35;p16Mesh(new T.BoxGeometry(2.1,1.85,.12),m.wood,0,1.75,-.08,sg);p16Mesh(new T.BoxGeometry(1.86,1.6,.06),m.ivory,0,1.75,-.01,sg);[-1,1].forEach(function(q){p16Mesh(new T.CylinderGeometry(.08,.10,1.9,8),m.wood,q*.95,.75,-.10,sg)});p.remove(art);sg.add(art);art.position.set(0,1.75,.05);return p};
/* 送信任務的三間房子 */
var p47House0=Game.prototype.house;Game.prototype.house=function(x,z,col,w,h,d){var g=this,b=p47House0.apply(g,arguments);if(!p47On()||!b.p16Art)return b;var i=g.p47h=(g.p47h||0)+1,q=[['taiwan','shop_a'],['village','house_b'],['taiwan','shop_b']][(i-1)%3],root=b.p16Art,old=root.children.slice();
 global.RT3D.put(root,q[0],q[1],{y:-h/2,z:q[0]==='taiwan'?-.32:-.05,w:q[0]==='taiwan'?3.7:3.7,done:function(){old.forEach(function(c){c.visible=false})}});return b};
function p47World(g){if(!p47On())return;g.p47q=global.RT3D.guard(g.ren,g.sc,{ownRatio:true});
var p=g.p47={},R=rng(g.seed+47047),RT=global.RT3D,z=g.z.k,city=/3b1|3b3|4b2|4b3/.test(z),fest=/3b2|4a3|4a4/.test(z),mount=/4a1|3b4|4b4|3a2/.test(z);
 // 霧在 110 就完全遮住了，更遠的本來就看不到，不用再畫
 var dome=g.p16.skyDome;if(dome&&g.sc.fog&&g.sc.fog.far<=112){dome.geometry.computeBoundingSphere();var dr=dome.geometry.boundingSphere.radius;dome.scale.setScalar(112/dr);p.dome=dome;g.cam.far=124;g.cam.updateProjectionMatrix()}
 
 // 家鄉幣：三個零件的批次只留一個，換成有星星的金幣
 var cb=g.p16.coinBatches;if(cb&&cb.length>2)RT.preload('items').then(function(){var it=RT.get('items','coin');if(!it||!g.alive)return;var o=cb[2].m;o.geometry=it.geo.clone();o.geometry.type='rt3d:coin';o.geometry.scale(1.38,1.38,1.6);o.material=RT.mat().clone();o.material.roughness=.35;o.material.metalness=.25;cb[0].m.visible=cb[1].m.visible=false});
 // 路線兩旁：花、石頭、路燈；全部在可走的範圍外
 var L={};function add(pk,it,x,y,zz,s,ry){var k=pk+'/'+it;(L[k]||(L[k]=[])).push([x,y,zz,s,ry===undefined?R()*6.28:ry])}
 g.boxes.forEach(function(b,i){if(!b.p16Ground||b.mv||b.ans!==undefined||b.w<3.4||b.d<3)return;var y=b.y;[-1,1].forEach(function(s){for(var q=-b.d+1.2;q<b.d-.8;q+=2.6){var r=R();add('nature',r<.34?'bush':'flower'+Math.floor(R()*3),s*(b.w-.42)+b.x,y,b.z+q,r<.34?.72:1.0)}
   if(b.d>6){var it=fest?['taiwan','lanternpost',1]:city?['city','streetlight',2.5]:['village','lamp',.74];for(q=-b.d+2.4;q<b.d-1;q+=7)add(it[0],it[1],s*(b.w-.35)+b.x,y,b.z+q,it[2],it[0]==='taiwan'?(s<0?0:Math.PI):(s<0?Math.PI/2:-Math.PI/2)+(it[0]==='village'?-Math.PI/2:0))}})});
 // 遠景：山、浮島、熱氣球、雲
 for(var i=0;i<9;i++){var s=i%2?1:-1,zz=-6-i*24,x=s*(30+R()*12);add('nature',mount?(i%3?'mountain_a':'mountain_b'):city?'hill_c':(i%2?'hill_trees':'mountain_a'),x,-6,zz,mount?9+R()*4:7+R()*3);if(city)add('city',['b_c','b_h','b_f','b_d'][i%4],s*(21+R()*4),-2,zz-9,4.6,s<0?Math.PI/2:-Math.PI/2);add('nature',['tree_round','pine_b','fruit_tree'][i%3],s*(15+R()*3),-1.4,zz-5,i%3===1?3.2:1.3);add('sky','cloud'+i%2,s*(12+R()*18),13+R()*7,zz-10,2.4+R()*1.4);if(i%3===0)add('sky',fest?'balloon0':'balloon'+(i/3%3),-s*(13+R()*5),9+R()*4,zz-12,1.5)}
 if(z==='4a4')for(i=0;i<14;i++)add('taiwan','skylantern',(R()*2-1)*24,7+R()*9,-10-i*14,.9);
 if(z==='4b1')for(i=0;i<8;i++)add('taiwan','ricefield',(i%2?1:-1)*(13+R()*2),-1.6,-16-i*22,1.6,0);
 // 魔王廣場外圈
 for(i=0;i<14;i++){var a=i*Math.PI*2/14;if(Math.abs(Math.sin(a))<.42)continue;add('nature',i%3?'bush':'rock_e',Math.sin(a)*12.6,.06,-186+Math.cos(a)*12.6,i%3?1.15:4.4)}
 Object.keys(L).forEach(function(k){var q=k.split('/');RT.scatter(g.sc,q[0],q[1],L[k],{shadow:!/sky|city/.test(q[0])})});
 // 廣場入口正前方那根柱子會擋住小石獅，收起來
 g.sc.children.forEach(function(o){if(o.isMesh&&Math.abs(o.position.x)<.05&&Math.abs(o.position.z+173.6)<.05)o.visible=false});
 // 換掉原本 p38／p41 的球形雲和木樁裝飾
 g.sc.children.forEach(function(o){if(o.isMesh&&o.geometry.type==='SphereGeometry'&&o.position.y>=14)o.visible=false})}
var p47Run0=Game.prototype.run;Game.prototype.run=function(){if(p47On())global.RT3D.preload('lion','nature','foe-'+this.z.boss);p47Run0.call(this);p47World(this)};
