/* District scenery and animation layered over the unchanged native platformer. */
function p41World(g){
 var p=g.p41={land:0,wasOn:!!g.P.on,previousVy:0,time:0,lastBeat:0,artCount:-1,lookX:0,lookZ:0};
 ROOT.classList.add('sav41');
 p.budget=global.AdventureFrameBudget?new global.AdventureFrameBudget(g.ren.getPixelRatio()):null;
 // Use each district's original palette while retaining the generated materials.
 var m=p16Mats(g);
 var district=ZONES.indexOf(g.z),detail=new T.Group(),festive=/4a3|4a4|3b2/.test(g.z.k),forest=/3a2|4b1|4b4/.test(g.z.k);
 // Side landmarks are outside the route; they never create collision surfaces.
 for(var i=0;i<8;i++){
  var side=i%2?1:-1,x=side*(19+(district%3)),z=-12-i*24,y=-2;
  if(forest){p16Tree(g,x,y,z,1.6+(district%3)*.15);}
  else if(festive){
   p16Mesh(new T.CylinderGeometry(.09,.13,4,8),m.wood,x,y+2,z,detail);
   p16Orb(.46,m.gold,x,y+3.5,z,detail,1,.85,1);
   p16Mesh(new T.CylinderGeometry(.04,.04,.40,6),m.gold,x,y+2.9,z,detail);
  }else{
   p16Mesh(new T.CylinderGeometry(.6,.85,.35,8),m.stone,x,y,z,detail);
   var crystal=p16Mesh(new T.OctahedronGeometry(.48,0),m.blue,x,y+.9,z,detail);crystal.scale.y=1.5;
  }
 }
 p16Batch(detail,[]);g.sc.add(detail);
 p.choicePanel=document.createElement('section');p.choicePanel.className='sav41-choices';p.choicePanel.hidden=true;p.choicePanel.setAttribute('aria-label','前方字卡選項');
 g.p16.dock.insertBefore(p.choicePanel,g.p38.ribbon);p.choiceKey='';
}
function p41ReadableChoices(g){
 var z=g.P.z,kind=z< -49&&z> -71?'plat':z< -82&&z> -94?'door':z< -95&&z> -115?'send':z< -138&&z> -160?'sort':'';
 var p=g.p41;if(!kind||g.solved[kind]||g.ended){var resize=!p.choicePanel.hidden;p.choicePanel.hidden=true;p.choiceKey='';ROOT.classList.remove('sav41-reading');if(resize)p16Resize(g);return;}
 var cards=kind==='plat'?g.plat.map(function(b){return b.cardM}):kind==='door'?g.doors.map(function(b){return b.cardM}):g.sc.children.filter(function(o){return o.userData.cardText&&Math.abs(o.position.z-(kind==='send'?-108.3:-155.6))<.05});
 cards=cards.filter(function(o){return o&&o.userData.cardText}).sort(function(a,b){return a.position.x-b.position.x});
 if(!cards.length){p.choicePanel.hidden=true;ROOT.classList.remove('sav41-reading');return;}
 var key=kind+cards.map(function(o){return o.userData.cardText}).join('|'),changed=key!==p.choiceKey,wasHidden=p.choicePanel.hidden;
 if(key!==p.choiceKey){p.choiceKey=key;p.choicePanel.textContent='';var title=document.createElement('small');title.textContent={plat:'看清選項，再跳到對的平台',door:'看清選項，再吼開對的門',send:'看清選項，再把信送到對的房子',sort:'看清選項，再搬進對的籃子'}[kind];p.choicePanel.appendChild(title);
  var list=document.createElement('div');list.className='sav41-choice-list';list.setAttribute('role','list');list.style.setProperty('--choice-count',cards.length);
  cards.forEach(function(o,i){var item=document.createElement('div');item.setAttribute('role','listitem');var side=document.createElement('span');side.textContent=cards.length===3?['左側','中間','右側'][i]:cards.length===2?['左側','右側'][i]:'前方';item.appendChild(side);
   if(o.userData.cardImage){var picture=document.createElement('img');picture.src=img(o.userData.cardImage);picture.alt='';item.appendChild(picture);}
   var text=document.createElement('strong');text.textContent=o.userData.cardText;item.appendChild(text);list.appendChild(item);
  });p.choicePanel.appendChild(list);
 }p.choicePanel.hidden=false;ROOT.classList.add('sav41-reading');if(changed||wasHidden)p16Resize(g);
}
function p41Frame(g,dt){
 var p=g.p41;if(!p)return;var active=!g.paused&&!g.ended&&!document.hidden;
 p41ReadableChoices(g);
 var count=g.p38.generatedArt.loaded;if(count!==p.artCount){p.artCount=count;var m=p16Mats(g);m.grass.color.setHex(g.z.top||0x86ba79).lerp(new T.Color(0xffffff),.72).convertSRGBToLinear();m.path.color.setHex(g.z.path||0xe5d2ad).lerp(new T.Color(0xffffff),.72).convertSRGBToLinear();g.sc.traverse(function(o){if(o.isMesh&&(o.material===m.path||o.material===m.grass)&&o.userData.p16BaseColor)o.userData.p16BaseColor.copy(o.material.color)})}
 if(p.budget){var ratio=p.budget.sample(performance.now(),active);if(ratio!==null)g.ren.setPixelRatio(ratio);}
 if(!active)return;p.time+=dt;
 var P=g.P,a=g.me.userData.p16Actor;if(!a)return;
 // A small, damped look-ahead reveals the next landing without moving the player.
 p.lookX+=(Math.max(-.7,Math.min(.7,P.vx*.08))-p.lookX)*(1-Math.exp(-dt*4));
 p.lookZ+=(Math.max(-.9,Math.min(.9,P.vz*.10))-p.lookZ)*(1-Math.exp(-dt*4));
 g.cam.lookAt(P.x*.8+p.lookX,P.y+1.2,P.z-4+p.lookZ);
 if(P.on&&!p.wasOn&&p.previousVy< -2){p.land=.24;if(!g.p16.reduced)p38Emit(g,P.x,P.y+.04,P.z,0xe8d6a2,9);}
 p.wasOn=!!P.on;p.previousVy=P.vy;p.land=Math.max(0,p.land-dt);
 if(g.p16.reduced)return;
 var squash=Math.sin(p.land/.24*Math.PI)*.09,base=g.p38.actorScale;
 if(P.on)a.body.scale.set(base.x*(1+squash*.5),base.y*(1-squash),base.z*(1+squash*.5));
 if(!P.on&&a.parts.legs)a.parts.legs.forEach(function(leg,i){leg.rotation.x=P.vy>0?(i%2?-.30:.22):(i%2?.18:-.12)});
 var speed=Math.hypot(P.vx,P.vz);
 if(P.on&&speed>2&&p.time-p.lastBeat>.24){p.lastBeat=p.time;p38Emit(g,P.x,P.y+.02,P.z,0xd5e8db,2);}
 // Lean into a dash and recover smoothly; the actor's world transform is untouched.
 a.body.rotation.z=Math.max(-.055,Math.min(.055,-P.vx*.006));
 if(a.parts.head)a.parts.head.rotation.y=Math.sin(p.time*1.4)*.015;
}
var p41Run0=Game.prototype.run;Game.prototype.run=function(){p41Run0.call(this);p41World(this)};
var p41Draw0=Game.prototype.draw;Game.prototype.draw=function(dt){p41Draw0.call(this,dt);p41Frame(this,Math.min(dt,.05))};
