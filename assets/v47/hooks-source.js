/* v47 立體模型接線（在 OB 的閉包裡）：只換角色與場景的外觀，不碰題目、分數、連線資料。
   修改這個檔後請跑 tools/sync-models-v47.py */
if(window.RT3D){
 var v47Avatar0=avatar;avatar=function(col,name,identity){
  var m=v47Avatar0(col,name,identity),cfg=identity&&window.GateV18&&GateV18.cfg(identity);
  if(identity){RT3D.skin(m,cfg&&cfg.id||'adv',{scale:.66});return m}
  if(col===0x8d6cf2){var old=m.g.children.filter(function(c){return !c.isSprite});RT3D.put(m.g,'bot','bot',{h:1.62,done:function(){old.forEach(function(c){c.visible=false})}});RT3D.alive(m.g);return m}
  RT3D.skin(m,'red',{scale:.66});return m};
 /* 飛車、爬塔、射擊場：裝置跟不上時自動減輕畫面 */
 var v47Tick0=v3Tick;v3Tick=function(a,dt){v47Tick0(a,dt);if(!a.q47)a.q47=RT3D.guard(a.rd,a.sc);a.q47.step(performance.now(),!a.over&&!document.hidden)};
 /* 闖關成功：角色歡呼 */
 var v47End0=arcEnd;arcEnd=function(a,o){v47End0(a,o);var h=a&&a.v25&&a.v25.hero&&a.v25.hero.hero;if(h&&o.win!==false)h.once('Cheer',6)};
 /* 連線闖關用的浮島：樹和城堡（模型先載好才用，沒載好就用原本的） */
 var v47Tree0=wiTree;wiTree=function(x,y,z,scale,p,parent,R){if(!RT3D.has('nature'))return v47Tree0(x,y,z,scale,p,parent,R);
  var w=S?Math.floor(S.stage/5):0,k=[['tree_round','fruit_tree','pine_b'],['palm','palm','cactus'],['pine_snow','pine_snow','pine_snow'],['star_tree','pine_orange','star_tree']][w]||['tree_round'],r=R();
  return RT3D.put(parent,'nature',k[Math.floor(r*k.length)],{x:x,y:y,z:z,ry:r*6,h:2.9*scale})};
 var v47Castle0=wiCastle;wiCastle=function(x,y,z,scale,parent,p,mats){if(!RT3D.has('village'))return v47Castle0(x,y,z,scale,parent,p,mats);return RT3D.put(parent,'village','castle',{x:x,y:y,z:z,h:6.4*scale})};
 var v47Lobby0=olobby;olobby=function(g){loadThree().then(function(){RT3D.preload('nature','village','sky','bot')}).catch(function(){});return v47Lobby0(g)};
 var v47Flower0=wiFlowers;wiFlowers=function(x,y,z,p,parent,R){if(!RT3D.has('nature'))return v47Flower0(x,y,z,p,parent,R);var r=R();if(r<.5)RT3D.put(parent,'nature','bush',{x:x,y:y,z:z,ry:r*9,s:.62});RT3D.put(parent,'nature','flower'+Math.floor(R()*3),{x:x+(r<.5?.34:0),y:y,z:z+.12,ry:r*20,s:.85})};
 var v47Cloud0=v3Cloud;v3Cloud=function(x,y,z,scale,parent,motion){if(motion||!RT3D.has('sky'))return v47Cloud0(x,y,z,scale,parent,motion);return RT3D.put(parent,'sky',x>0?'cloud0':'cloud1',{x:x,y:y,z:z,s:scale*.85})};
 var v47Camp0=wiCamp;wiCamp=function(a,v,mats,p,R){if(!RT3D.has('village')||!RT3D.has('bot'))return v47Camp0(a,v,mats,p,R);var y=a.start.y+a.start.hh,sx=a.start.x,sz=a.start.z,w=a.start.hw,d=a.start.hd,sc=a.sc;
  RT3D.put(sc,'village','tent',{x:sx-w+1.15,y:y,z:sz-.6,w:1.9});RT3D.put(sc,'village','crate_open',{x:sx-w+.7,y:y,z:sz+1.1,w:.7,ry:.5});RT3D.put(sc,'village','barrel',{x:sx+w-.55,y:y,z:sz+d-.8,h:.65});RT3D.put(sc,'village','lamp',{x:sx+w-.5,y:y,z:sz-.9,h:2.3,ry:Math.PI});
  var b=RT3D.put(sc,'bot','bot',{x:sx+w-1.2,y:y,z:sz-.2,h:1.45,ry:-.5});RT3D.alive(b);wiLabel('探險營地',2.0,.56,null,sc,sx-w+1.2,y+2.35,sz-.5)};
 /* 嘉年華射擊場：小玩家站在舞台上，發射時會揮手丟出魔法泡泡 */
 var v47Arc0=v3ArcScene;v3ArcScene=function(a,id){v47Arc0(a,id);if(id!=='shoot'||!a.v25)return;
  var cfg=window.GateV18&&GateV18.cfg(who),g=new T.Group(),mk=function(){return {rotation:{x:0}}},av={g:g,la:mk(),ra:mk(),ll:mk(),rl:mk()},key='',lq=null,step=a.step;g.userData.rt3d=1;a.sc.add(g);
  RT3D.skin(av,cfg&&cfg.id||'adv',{scale:.66,raw:true});a.v25.hero=av;
  function place(){var v=a.v25,r=v.rect;if(!r||a.el.dataset.layoutSize===key)return;key=a.el.dataset.layoutSize;var W=r.w,H=r.h,lx=parseFloat(a.el.style.getPropertyValue('--v25-launch-x'))||W/2,ray=new T.Raycaster(),p=new T.Vector3(),px=Math.min(W-52,lx+Math.min(150,W*.27));
   a.cam.updateMatrixWorld();ray.setFromCamera(new T.Vector2(px/W*2-1,1-(H-Math.max(10,H*.035))/H*2),a.cam);ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-4),p);g.position.copy(p);var k=Math.min(1,W/760);g.scale.setScalar(.72+.38*k);g.rotation.y=Math.PI+(.55)}
  a.step=function(dt){step(dt);place();var c=a.v3&&a.v3.originalLauncher;if(c){var q=c.quaternion;if(lq&&Math.abs(q.x-lq.x)+Math.abs(q.y-lq.y)>1e-4&&av.hero)av.hero.once('Throw',.75);lq=q.clone()}};
 };
}
