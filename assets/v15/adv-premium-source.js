/* Presentation extension inside AdvFactory's original closure.
 * All sixteen zone definitions, questions, physics, scoring, unlocks and saves stay native.
 * Decorative meshes never enter boxes/occ or change a collision boundary.
 */
function p16Mat(c,metal){var m=new T.MeshStandardMaterial({color:c,roughness:metal?.42:.78,metalness:metal?.30:0});m.color.convertSRGBToLinear();m.userData.p16Linear=1;return m}
function p16Mesh(geo,mat,x,y,z,parent){var m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m}
function p16Orb(r,mat,x,y,z,parent,sx,sy,sz){var m=p16Mesh(new T.SphereGeometry(1,14,10),mat,x,y,z,parent);m.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));return m}
function p16Ring(r,t,mat,x,y,z,parent){return p16Mesh(new T.TorusGeometry(r,t,6,28),mat,x,y,z,parent)}
function p16Round(w,d,h,r){r=Math.min(r,w*.24,d*.24);var s=new T.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);var geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:3});geo.rotateX(-Math.PI/2);var p=geo.attributes.position,uv=[];for(var i=0;i<p.count;i++)uv.push(p.getX(i)/w+.5,p.getZ(i)/d+.5);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return geo}
function p16Batch(root,skip){var groups={};root.updateMatrixWorld(true);var inv=new T.Matrix4().copy(root.matrixWorld).invert();function visit(o){if(!o.visible||skip.indexOf(o)>=0)return;if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.children.length&&o.material.visible!==false){var key=o.geometry.type+JSON.stringify(o.geometry.parameters)+o.material.uuid;(groups[key]||(groups[key]=[])).push(o)}o.children.slice().forEach(visit)}root.children.slice().forEach(visit);Object.keys(groups).forEach(function(key){var a=groups[key];if(a.length<3)return;var m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);m.receiveShadow=true;m.castShadow=a.some(function(x){return x.castShadow});a.forEach(function(x,i){m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,x.matrixWorld));x.parent.remove(x);if(x.geometry!==a[0].geometry)x.geometry.dispose()});m.instanceMatrix.needsUpdate=true;root.add(m)})}
function p16Palette(g){var z=g.z;return {sky:z.sky||0xaedafa,grass:z.top||0x88c572,rock:z.side||0xac987d,path:z.path||0xe7d4ac,blue:0x347ca6,gold:0xd6b775}}
function p16Mats(g){var p=g.p16;if(p.mats)return p.mats;var c=p16Palette(g);return p.mats={grass:p16Mat(c.grass),rock:p16Mat(c.rock),path:p16Mat(c.path),ivory:p16Mat(0xfff1d6),stone:p16Mat(0xd6c7af),blue:p16Mat(c.blue),navy:p16Mat(0x274c75),gold:p16Mat(c.gold,true),leaf:p16Mat(0x599876),flower:p16Mat(0xa5b8dc),wood:p16Mat(0x9f7958),roof:p16Mat(0xaa6557),glass:p16Mat(0x8bc8db,true)}}
/* Solid 3D actors expose a small material facade for the original sprite tint API. */
/* Sculpted against the existing l_front / l_back artwork: a short, upright
 * guardian with a broad curly mane, stone paws, red cape and golden bell. */
function p16Lion(g,body,parts,m,height,makeMat){
 body.scale.setScalar(height/1.88);
 var stone=m.stone,light=m.light,dark=m.dark,ink=m.ink,white=m.white,red=m.red,gold=m.gold,blue=m.blue;
 stone.color.setHex(0xb5a795).convertSRGBToLinear();light.color.setHex(0xe1d1b9).convertSRGBToLinear();dark.color.setHex(0x8f7e68).convertSRGBToLinear();
 red.color.setHex(0xb82f26).convertSRGBToLinear();gold.color.setHex(0xe7b63e).convertSRGBToLinear();
 var iris=makeMat(0x57321c),innerEar=makeMat(0x998071),mouthMat=makeMat(0x4b211d),tongueMat=makeMat(0xd96353);
 iris.roughness=.24;ink.roughness=.25;white.roughness=.32;gold.roughness=.32;
 // One shared, subtle stone grain texture; no downloaded character textures.
 if(!g.p16.lionGrain){var cv=document.createElement('canvas');cv.width=cv.height=128;var cx=cv.getContext('2d'),pixels=cx.createImageData(128,128),rand=rng(22147);for(var i=0;i<pixels.data.length;i+=4){var v=235+Math.floor(rand()*20);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255}cx.putImageData(pixels,0,0);g.p16.lionGrain=new T.CanvasTexture(cv);g.p16.lionGrain.encoding=T.sRGBEncoding}
 [stone,light,dark].forEach(function(mat){mat.map=g.p16.lionGrain;mat.bumpMap=g.p16.lionGrain;mat.bumpScale=.004;mat.roughness=.72;mat.needsUpdate=true});
 var sphere=new T.SphereGeometry(1,24,16);
 function orb(r,mat,x,y,z,sx,sy,sz,parent){var o=p16Mesh(sphere,mat,x,y,z,parent||body);o.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));return o}
 function mesh(geo,mat,x,y,z,parent){return p16Mesh(geo,mat,x,y,z,parent||body)}
 var spiralPoints=[];for(i=0;i<=30;i++){var u=i/30,a=u*Math.PI*2*1.23,r=.9*(1-u)+.055;spiralPoints.push(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,.04*Math.sin(u*Math.PI)))}
 var spiralGeo=new T.TubeGeometry(new T.CatmullRomCurve3(spiralPoints),30,.115,6,false);
 function curl(parent,x,y,z,r,back,angle){orb(r,stone,x,y,z,1,1,.73,parent);var ridge=mesh(spiralGeo,light,x,y,z+(back?-.73:.73)*r,parent);ridge.scale.setScalar(r*.90);ridge.rotation.y=back?Math.PI:0;ridge.rotation.z=angle||0}
 // Compact torso and two stout legs, matching the original upright silhouette.
 orb(.32,stone,0,.61,0,1.12,1.10,.86);orb(.255,light,0,.60,.205,1.05,1.02,.39);
 parts.legs=[];[-1,1].forEach(function(side){var leg=new T.Group();leg.position.set(side*.19,.40,0);body.add(leg);orb(.16,stone,0,-.04,0,.98,1,.88,leg);orb(.205,stone,0,-.26,.065,1,.65,1.22,leg);[-1,0,1].forEach(function(toe){orb(.062,light,toe*.072,-.29,.248,.86,.80,.56,leg)});parts.legs.push(leg)});
 parts.arms=[];[-1,1].forEach(function(side){var arm=new T.Group();arm.position.set(side*.32,.79,.005);arm.rotation.z=side*.10;body.add(arm);orb(.13,stone,0,-.02,0,.94,1.1,.95,arm);orb(.115,stone,0,-.145,.035,1,1.2,1,arm);orb(.145,stone,0,-.235,.08,1,.94,.90,arm);orb(.070,light,-side*.095,-.20,.14,.9,1.1,.75,arm);[-1,0,1].forEach(function(f){orb(.043,light,f*.063,-.235,.196,.70,.9,.40,arm)});parts.arms.push(arm)});
 var head=new T.Group();head.position.y=1.27;body.add(head);parts.head=head;
 orb(.46,stone,0,0,0,1.03,.95,.87,head);
 // Full rear mane, not a smooth ball when the child is moving forward.
 [[-.25,.24],[.02,.29],[.28,.20],[-.32,-.03],[-.08,.04],[.19,-.03],[-.19,-.25],[.07,-.25],[.32,-.22]].forEach(function(p,j){curl(head,p[0],p[1],-.29,.145+(j%3)*.008,true,j*.58)});
 for(i=0;i<11;i++){var a=i*Math.PI*2/11;curl(head,Math.sin(a)*.455,Math.cos(a)*.375,-.015,.13+(i%2)*.02,false,a*.7)}
 [-1,1].forEach(function(side){orb(.16,stone,side*.405,.26,.04,1,.96,.66,head);orb(.095,innerEar,side*.415,.255,.125,1,.9,.25,head)});
 curl(head,0,.435,.075,.17,false,.2);curl(head,-.225,.38,.06,.12,false,.45);curl(head,.225,.38,.06,.12,false,-.45);
 // Inset brown eyes with dark rims, small pupils and paired highlights.
 [-1,1].forEach(function(side){var eye=new T.Group();eye.position.set(side*.18,.075,.30);head.add(eye);parts[side<0?'eyeL':'eyeR']=eye;orb(.137,dark,0,0,0,1,1.06,.51,eye);orb(.120,white,0,-.005,.029,1,1.07,.47,eye);orb(.078,iris,-side*.009,-.006,.079,1,1.02,.34,eye);orb(.046,ink,-side*.009,-.009,.101,1,1.08,.30,eye);orb(.025,white,-.025,.024,.116,1,1,.30,eye);orb(.011,white,.028,-.032,.116,1,1,.30,eye);
  var brow=orb(.185,stone,side*.185,.229,.286,1,.46,.58,head);brow.rotation.z=side*-.10;var roll=mesh(spiralGeo,light,side*.245,.235,.389,head);roll.scale.set(.062,.055,.045);roll.rotation.z=side*.6;
  orb(.17,light,side*.22,-.107,.292,1,.79,.85,head);
 });
 var smile=new T.Shape();smile.moveTo(-.275,.012);smile.quadraticCurveTo(0,.065,.275,.012);smile.quadraticCurveTo(.22,-.115,0,-.115);smile.quadraticCurveTo(-.22,-.115,-.275,.012);
 parts.mouth=mesh(new T.ShapeGeometry(smile,18),mouthMat,0,-.105,.405,head);
 var jaw=new T.Group();jaw.position.set(0,-.255,.258);head.add(jaw);parts.jaw=jaw;orb(.255,stone,0,0,0,1.10,.27,.73,jaw);orb(.126,tongueMat,0,.024,.17,1,.25,.44,jaw);
 [-1,1].forEach(function(side){var tooth=mesh(new T.ConeGeometry(.022,.045,12),white,side*.18,-.145,.430,head);tooth.rotation.z=Math.PI;mesh(new T.ConeGeometry(.021,.046,10),white,side*.14,.045,.17,jaw)});
 orb(.115,stone,0,-.015,.427,1,.64,.82,head);[-1,1].forEach(function(side){orb(.023,dark,side*.047,-.036,.511,1,.65,.28,head)});
 curl(head,0,-.328,.23,.090,false,.2);
 // Carved guardian crest, inset sapphire and warm cheek accents.
 var crest=mesh(new T.OctahedronGeometry(.105,0),gold,0,.29,.422,head);crest.scale.set(.85,1.15,.32);
 var gem=mesh(new T.OctahedronGeometry(.073,0),blue,0,.29,.454,head);gem.scale.set(.85,1.15,.38);parts.gem=gem;
 [-1,1].forEach(function(side){orb(.072,makeMat(0xd6a68b),side*.29,-.12,.38,1,.38,.12,head)});
 // Red collar, cape and a real gold bell are the artwork's identifying details.
 var collar=p16Ring(.27,.060,red,0,.94,0,body);collar.rotation.x=Math.PI/2;
 [-1,1].forEach(function(side){orb(.035,gold,side*.19,.885,.215,1,1,.5);orb(.032,stone,side*.17,.58,.292,1,1,.45)});
 var loop=p16Ring(.063,.017,gold,0,.878,.304,body);orb(.112,gold,0,.77,.330,1,1.08,1);var rim=p16Ring(.106,.015,gold,0,.743,.330,body);rim.rotation.x=Math.PI/2;orb(.022,ink,0,.736,.442,.65,1,.25);
 var cape=new T.Group();cape.position.set(0,.94,-.31);body.add(cape);parts.scarf=cape;var clothGeo=new T.PlaneGeometry(1,1,8,6),pos=clothGeo.attributes.position,uv=clothGeo.attributes.uv;
 for(i=0;i<pos.count;i++){var u=uv.getX(i),v=1-uv.getY(i);pos.setXYZ(i,(u-.5)*(.43+v*.30),-v*.52,-v*.14+Math.sin(u*Math.PI*2)*.025*v)}pos.needsUpdate=true;clothGeo.computeVertexNormals();red.side=T.DoubleSide;mesh(clothGeo,red,0,0,0,cape);var hem=[];for(i=0;i<=16;i++){u=i/16;hem.push(new T.Vector3((u-.5)*.73,-.52,-.14+Math.sin(u*Math.PI*2)*.025))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hem),16,.013,5,false),gold,0,0,0,cape);
 var tail=new T.Group();tail.position.set(0,.46,-.44);body.add(tail);parts.tail=tail;var tailCurve=new T.CatmullRomCurve3([new T.Vector3(0,.02,.01),new T.Vector3(.10,0,-.025),new T.Vector3(.14,-.09,-.03),new T.Vector3(.08,-.19,-.04),new T.Vector3(-.04,-.20,-.04),new T.Vector3(-.10,-.13,-.035),new T.Vector3(-.065,-.065,-.03),new T.Vector3(.005,-.075,-.02)]);mesh(new T.TubeGeometry(tailCurve,28,.045,8,false),stone,0,0,0,tail);
}

function p16Actor(g,key,height){var root=new T.Group(),body=new T.Group(),i;body.position.y=-height/2;body.scale.setScalar(height/1.7);root.add(body);var mats=[],parts={};function mat(c,metal){var m=p16Mat(c,metal);mats.push(m);return m}var stone=mat(0xbcb6aa),light=mat(0xe5ddc8),dark=mat(0x858178),ink=mat(0x293b45),white=mat(0xfff8e7),red=mat(0xa94e48),gold=mat(0xd2ad65,true),blue=mat(0x6fbccf,true);
 var lion=key.indexOf('l_')===0,chest=key==='chest';
 function orb(r,m,x,y,z,sx,sy,sz,par){return p16Orb(r,m,x,y,z,par||body,sx,sy,sz)}
 function mesh(geo,m,x,y,z,par){return p16Mesh(geo,m,x,y,z,par||body)}
 if(lion){
  p16Lion(g,body,parts,{stone:stone,light:light,dark:dark,ink:ink,white:white,red:red,gold:gold,blue:blue},height,mat);
 }else if(chest){mesh(p16Round(1.18,.75,.68,.12),mat(0x986c4b),0,.15,0);[-.38,.38].forEach(function(x){mesh(new T.BoxGeometry(.09,.70,.80),gold,x,.50,0)});var lid=new T.Group();lid.position.set(0,.83,-.35);body.add(lid);mesh(p16Round(1.25,.82,.16,.13),gold,0,0,.35,lid);orb(.30,mat(0xb78553),0,.08,.35,1.9,.55,1.25,lid);parts.lid=lid;orb(.10,gold,0,.58,.44,1,1,.35);
 }else{
  var colors={m_purple:0x8972b0,m_bucket:0x6594b3,m_cyclops:0x83ab70,m_red:0xb76563,m_slime:0x73ae82,m_cat:0x657ca2,m_fire:0xc87952,m_snow:0xb5cddd,s_wizard:0x8273a7,s_boar:0xa77c60,s_ghost:0xd0d2e1,m_bat:0x7e6d96,s_slime:0x70ad91,s_ice:0x85bed0,s_flame:0xd88c5c,m_yeti:0xcbd6d7,s_light:0xd5b973,s_cross:0x8b8ba0,s_helmet:0x8294aa},coat=mat(colors[key]||0x8d9fba),belly=mat(0xd4c6d8);orb(.43,coat,0,.65,0,1,1.15,.8);var head=new T.Group();head.position.set(0,1.23,0);body.add(head);parts.head=head;orb(.39,coat,0,0,0,1,1,.86);
  var eyes=key==='m_cyclops'?[0]:[-.13,.13];eyes.forEach(function(x){orb(x===0?.105:.078,white,x,.055,.32,1,1.15,.35,head);orb(x===0?.054:.039,ink,x,.045,.345,1,1.15,.3,head);var brow=orb(.10,coat,x,.15,.30,1,.22,.5,head);brow.rotation.z=x<0?-.22:.22});orb(.13,ink,0,-.14,.29,1,.42,.4,head);[-.08,.08].forEach(function(x){mesh(new T.ConeGeometry(.033,.10,6),white,x,-.10,.35,head).rotation.z=Math.PI});
  [-1,1].forEach(function(s){parts['arm'+s]=orb(.14,coat,s*.43,.78,.02,.75,1.5,.85);orb(.18,coat,s*.25,.17,.07,1,.65,1.15)});
  if(/purple|red|fire|yeti/.test(key)){[-1,1].forEach(function(s){var horn=mesh(new T.ConeGeometry(.11,.35,10),gold,s*.29,.38,-.025,head);horn.rotation.z=-s*.35})}
  if(/cat|boar|yeti/.test(key)){[-1,1].forEach(function(s){mesh(new T.ConeGeometry(.14,.26,7),coat,s*.26,.31,-.02,head).rotation.z=-s*.2});if(key==='s_boar'){orb(.16,mat(0xd6a194),0,-.08,.34,1.2,.65,.6,head);[-.14,.14].forEach(function(x){mesh(new T.ConeGeometry(.05,.20,8),white,x,-.12,.41,head)})}}
  if(/fire|flame|light|ice|snow/.test(key)){for(i=-1;i<=1;i++){var spike=mesh(new T.ConeGeometry(.12,.33+(.12*(i===0)),7),/ice|snow/.test(key)?blue:gold,i*.19,.36,-.02,head);spike.rotation.z=-i*.26}}
  if(key==='s_wizard'){mesh(new T.CylinderGeometry(.43,.43,.03,20),coat,0,.28,0,head);mesh(new T.ConeGeometry(.31,.55,16),coat,-.04,.56,0,head);orb(.06,gold,0,.38,.29,1,1,.3,head)}
  if(key==='m_bucket'){mesh(new T.CylinderGeometry(.42,.30,.56,16),coat,0,.42,0);p16Ring(.45,.025,gold,0,.94,0,body).rotation.y=Math.PI/2}
  if(key==='s_helmet'){mesh(new T.SphereGeometry(.43,16,10,0,Math.PI*2,0,Math.PI/2),mat(0xabb8c9,true),0,.10,0,head)}
  if(/purple|bat/.test(key)){[-1,1].forEach(function(s){var wing=new T.Shape();wing.moveTo(0,0);wing.lineTo(s*.53,.35);wing.lineTo(s*.62,-.12);wing.lineTo(s*.33,-.03);wing.lineTo(s*.12,-.29);wing.closePath();var m=mat(0x6b5c89);m.side=T.DoubleSide;var w=mesh(new T.ExtrudeGeometry(wing,{depth:.035,bevelEnabled:false}),m,s*.35,.90,-.12);parts['wing'+s]=w})}
  if(key==='m_purple'){var club=mesh(new T.CylinderGeometry(.07,.10,.66,8),mat(0x997457),.53,.82,.15);club.rotation.z=-.4;orb(.16,mat(0x997457),.67,1.15,.15,1,1.35,1)}
 }
 root.material={color:new T.Color(0xffffff),opacity:1,map:null,dispose:function(){}};root.userData.p16Actor={key:key,lion:lion,chest:chest,body:body,parts:parts,baseY:body.position.y,mats:mats.map(function(m){return {m:m,color:m.color.clone()}}),phase:0,lastX:0,lastZ:0,face:Math.PI};root.traverse(function(m){if(m.isMesh)m.castShadow=true});if(parts.head)p16Batch(parts.head,[parts.jaw,parts.eyeL,parts.eyeR,parts.mouth]);p16Batch(body,Object.keys(parts).reduce(function(a,k){return a.concat(parts[k])},[]));(g.p16.actors||(g.p16.actors=[])).push(root);return root;
}
var p16Sprite0=Game.prototype.sprite;Game.prototype.sprite=function(keys,h){if(this.p16&&(keys[0].indexOf('l_')===0||/^[ms]_/.test(keys[0])||keys[0]==='chest'))return p16Actor(this,keys[0],h);return p16Sprite0.call(this,keys,h)};
var p16SetSp0=Game.prototype.setSp;Game.prototype.setSp=function(sp,k,flip){if(sp.userData.p16Actor){sp.userData.p16Actor.frame=k;sp.userData.p16Actor.flip=flip;return}return p16SetSp0.call(this,sp,k,flip)};
function p16Tree(g,x,y,z,scale){var m=p16Mats(g),root=new T.Group();p16Mesh(new T.CylinderGeometry(.14,.25,1.55,8),m.wood,0,.78,0,root);p16Orb(.95,m.leaf,0,2,0,root,1,.9,.86);p16Orb(.66,m.leaf,-.61,1.78,.03,root,1,.85,.85);p16Orb(.64,m.leaf,.57,1.87,-.08,root,1,.9,.85);p16Orb(.35,m.grass,-.27,2.5,.07,root,1,.5,.8);root.position.set(x,y,z);root.scale.setScalar(scale||1);p16Batch(root,[]);g.sc.add(root);return root}
Game.prototype.tree=function(x,y,z){return p16Tree(this,x,y,z,1)};
function p16Flowers(root,x,y,z,m){for(var i=0;i<3;i++){var a=i*2.1;p16Orb(.17,m.leaf,x+Math.sin(a)*.16,y+.08,z+Math.cos(a)*.14,root,1,.45,.8);p16Orb(.14,m.flower,x+Math.sin(a)*.16,y+.25,z+Math.cos(a)*.14,root,1,.6,1)}p16Orb(.07,m.gold,x,y+.28,z+.02,root)}
function p16Pavilion(g,x,y,z,scale,kind){var m=p16Mats(g),root=new T.Group(),temple=/temple|censer|jiao|door|f_cny|lan/.test(kind||''),farm=/rice|tea|farm|chicken|fish/.test(kind||'');p16Mesh(p16Round(5,4,.28,.25),m.stone,0,0,0,root);p16Mesh(p16Round(3.8,2.8,2.3,.18),m.ivory,0,.28,0,root);var roof=new T.Mesh(new T.ConeGeometry(3.3,1.4,4),temple?m.roof:m.navy);roof.position.set(0,3.25,0);roof.rotation.y=Math.PI/4;roof.scale.z=.8;root.add(roof);[-1,1].forEach(function(s){p16Mesh(new T.CylinderGeometry(.10,.14,2.5,8),temple?m.roof:m.wood,s*1.7,1.5,1.3,root);p16Mesh(p16Round(.62,.12,.85,.12),m.blue,s*1.05,1.22,1.43,root);p16Mesh(new T.BoxGeometry(.045,.85,.03),m.ivory,s*1.05,1.65,1.53,root)});p16Mesh(p16Round(.82,.14,1.6,.12),m.blue,0,.35,1.43,root);p16Mesh(new T.BoxGeometry(2.4,.13,.15),m.gold,0,2.65,1.45,root);if(farm){for(var i=-2;i<=2;i++)p16Orb(.15,m.grass,i*.4,.45,2,root,1,1.5,.7)}root.position.set(x,y,z);root.scale.setScalar(scale||1);p16Batch(root,[]);g.sc.add(root);return root}
Game.prototype.bld=function(k,x,y,z,s){var g=this,m=p16Mats(g),p=p16Pavilion(g,x,y,z,.95,k);var art=new T.Mesh(new T.PlaneGeometry(1.5,1.3),new T.MeshBasicMaterial({map:g.imgTex(k),transparent:true}));art.position.set(0,1.65,1.55);p.add(art);return p};
var p16Ground0=Game.prototype.ground;Game.prototype.ground=function(x,y,z,w,d,top){var b=p16Ground0.apply(this,arguments);b.p16Ground=1;b.p16Path=top===this.z.path;return b};
var p16House0=Game.prototype.house;Game.prototype.house=function(x,z,col,w,h,d){var g=this,start=g.sc.children.length,b=p16House0.apply(g,arguments);g.sc.children.slice(start).forEach(function(o){if(o!==b.m)o.visible=false});b.p16House=1;var m=p16Mats(g),root=new T.Group();b.m.material.visible=false;b.m.children.forEach(function(o){o.visible=false});b.m.add(root);b.p16Art=root;p16Mesh(p16Round(w,d,h,.16),m.ivory,0,-h/2,0,root);var roof=p16Mesh(new T.ConeGeometry(w*.83,1.3,4),m.roof,0,h/2+.65,0,root);roof.rotation.y=Math.PI/4;roof.scale.z=d/w;p16Mesh(p16Round(1.3,.12,1.9,.18),m.blue,0,-h/2+.06,d/2+.02,root);[-1,1].forEach(function(s){p16Mesh(p16Round(.65,.10,.7,.12),m.glass,s*w*.33,.05,d/2+.03,root)});p16Mesh(new T.BoxGeometry(w+.1,.10,.12),m.gold,0,h/2-.15,d/2+.05,root);return b};
// Fit the complete caption into its own area instead of using one small font
// for both short names and long sentences.
function p16CardType(ctx,text,picture){
 var fs=picture?128:256,limit=picture?158:316,lines;
 do{ctx.font='900 '+fs+'px "Noto Sans TC","Microsoft JhengHei",sans-serif';lines=wrap(ctx,String(text),680);if(lines.length*fs*1.12<=limit||fs<=16)break;fs-=4}while(true);
 return {size:fs,lines:lines,lineHeight:fs*1.12};
}
var p16Card0=Game.prototype.card;
Game.prototype.card=function(text,k,w,h,col){
 var g=this;if(!g.p16)return p16Card0.apply(g,arguments);
 if(text==='要送的信'){var group=new T.Group(),m=p16Mats(g);p16Mesh(new T.BoxGeometry(.92,.61,.09),m.ivory,0,0,0,group);var flap=p16Mesh(new T.ConeGeometry(.40,.28,3),m.path,0,.11,.06,group);flap.rotation.z=Math.PI;p16Orb(.08,m.roof,0,-.02,.10,group,1,1,.3);return group}
 var cv=document.createElement('canvas');cv.width=768;cv.height=k?600:380;
 var ctx=cv.getContext('2d'),texture=new T.CanvasTexture(cv),typography;
 texture.encoding=T.sRGBEncoding;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;
 function paint(im){
  ctx.clearRect(0,0,cv.width,cv.height);ctx.fillStyle='#fffefa';rr(ctx,6,6,cv.width-12,cv.height-12,26);ctx.fill();
  ctx.lineWidth=10;ctx.strokeStyle='#aa7f30';ctx.stroke();
  if(k&&im){var scale=Math.min(650/im.width,350/im.height),iw=im.width*scale,ih=im.height*scale;ctx.drawImage(im,(cv.width-iw)/2,28+(350-ih)/2,iw,ih)}
  typography=p16CardType(ctx,text,!!k);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#102b4c';
  var ty=k?489:190;typography.lines.forEach(function(line,i){ctx.fillText(line,cv.width/2,ty-(typography.lines.length-1)*typography.lineHeight/2+i*typography.lineHeight)});
  texture.needsUpdate=true;
 }
 paint(null);if(k){var im=new Image();im.onload=function(){paint(im)};im.src=img(k)}
 var displayW=w>=2.2&&w<=3.4?w*1.16:w,height=displayW*cv.height/cv.width;
 var mesh=new T.Mesh(new T.PlaneGeometry(displayW,height),new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,fog:false,toneMapped:false}));
 mesh.userData.card=1;mesh.userData.cardText=String(text);mesh.userData.cardImage=k||null;mesh.userData.cardFont=typography.size;g.occ.push(mesh);
 p16Mesh(new T.BoxGeometry(displayW+.10,height+.10,.08),p16Mats(g).gold.clone(),0,0,-.055,mesh);return mesh;
};
function p16World(g){var p=g.p16,m=p16Mats(g),R=rng(g.seed+9083);ROOT.classList.add('sav16');g.ren.setPixelRatio(Math.min(global.devicePixelRatio||1,1.5));g.ren.outputEncoding=T.sRGBEncoding;g.ren.toneMapping=T.ACESFilmicToneMapping;g.ren.toneMappingExposure=1.0;g.ren.shadowMap.enabled=true;g.ren.shadowMap.type=T.PCFSoftShadowMap;
 g.sc.background=new T.Color(g.z.sky||0xaedbfa).convertSRGBToLinear();g.sc.fog=new T.Fog(new T.Color(g.z.sky||0xaedbfa).convertSRGBToLinear(),35,110);
 g.sc.children.forEach(function(o){if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===400&&o.position.y===-7)o.visible=false});
 var sky=document.createElement('canvas');sky.width=16;sky.height=256;var sx=sky.getContext('2d'),base=new T.Color(g.z.sky||0xaedbfa),gradient=sx.createLinearGradient(0,0,0,256);gradient.addColorStop(0,'#'+base.clone().lerp(new T.Color(0xffffff),.18).getHexString());gradient.addColorStop(.55,'#'+base.clone().lerp(new T.Color(0xffffff),.47).getHexString());gradient.addColorStop(1,'#f2f5e9');sx.fillStyle=gradient;sx.fillRect(0,0,16,256);p.sky=new T.CanvasTexture(sky);p.sky.encoding=T.sRGBEncoding;g.sc.background=new T.Color(g.z.sky||0x9fd8ff).convertSRGBToLinear();p.skyDome=new T.Mesh(new T.SphereGeometry(170,24,16),new T.MeshBasicMaterial({map:p.sky,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false}));p.skyDome.renderOrder=-10;p.skyDome.frustumCulled=false;g.sc.add(p.skyDome);g.sc.fog.color.copy(base.lerp(new T.Color(0xffffff),.42).convertSRGBToLinear());
 g.boxes.forEach(function(b){if(!b.m||b.p16Ground||b.p16House||b.crate)return;var geo=p16Round(b.w*2,b.d*2,b.h,.13);geo.translate(0,-b.h/2,0);b.m.geometry.dispose();b.m.geometry=geo;b.m.children.forEach(function(c){if(c.type==='LineSegments')c.visible=false});b.m.material.map=null;b.m.material.needsUpdate=true});
 g.sc.children.slice().forEach(function(o){if(!o.isMesh||!o.geometry||o.position.z!==-154)return;var q=o.geometry.parameters;if(q.width!==3||q.height!==1||q.depth!==3)return;o.material.map=null;o.material.color.setHex(o.position.x<0?0x89b5c6:0xd5b08b);o.material.needsUpdate=true;var rim=p16Mesh(p16Round(3.12,3.12,.12,.20),m.gold,0,.50,0,o);[-1,1].forEach(function(side){p16Mesh(new T.BoxGeometry(.08,.76,2.9),m.ivory,side*1.3,0,0,o)})});
 g.sc.children.forEach(function(o){if(o.type==='DirectionalLight'){p.sun=o;o.castShadow=true;o.intensity=1.05;o.shadow.mapSize.set(1024,1024);o.shadow.camera.left=-14;o.shadow.camera.right=14;o.shadow.camera.top=18;o.shadow.camera.bottom=-18;o.shadow.camera.far=55;o.shadow.normalBias=.05;g.sc.add(o.target)}});
 g.boxes.forEach(function(b,i){if(!b.p16Ground&&!b.crate)return;var root=new T.Group();b.m.material.visible=false;b.m.children.forEach(function(o){o.visible=false});b.m.add(root);b.p16Art=root;p16Mesh(p16Round(b.w*2,b.d*2,Math.max(.08,b.h-.20),.26),m.rock,0,-b.h/2,0,root);p16Mesh(p16Round(b.w*2+.02,b.d*2+.02,.20,.28),b.p16Path?m.path:m.grass,0,b.h/2-.20,0,root);
  if(b.crate){root.clear();b.m.material.visible=true;b.m.material.color.setHex(0xb58b61);b.m.material.map=null;[-1,1].forEach(function(s){p16Mesh(new T.BoxGeometry(.09,.95,1.03),m.gold,s*.39,0,0,root)});return}
  if(!b.ans&&b.d>2&&b.w>2){p16Flowers(root,-b.w+.35,b.h/2,b.d-.35,m);p16Flowers(root,b.w-.35,b.h/2,-b.d+.35,m)}
  if(b.w>1.5&&!b.p16Path){var rock=p16Mesh(new T.DodecahedronGeometry(1,0),m.rock,0,-b.h/2-.60,b.d*.08,root);rock.scale.set(b.w*.92,.95,b.d*.90)}
  if(b.d>3&&b.w>3&&!b.ans){var path=p16Mesh(p16Round(Math.min(3.1,b.w),b.d*2-.7,.018,.18),m.path,0,b.h/2+.002,0,root);[-1,1].forEach(function(side){p16Mesh(new T.BoxGeometry(.055,.022,b.d*2-.8),m.gold,side*Math.min(1.65,b.w*.5),b.h/2+.025,0,root);for(var zz=-b.d+.8;zz<b.d-.3;zz+=2.2){p16Mesh(p16Round(.40,.35,.028,.07),m.stone,side*(b.w-.4),b.h/2+.005,zz,root)}})}
  if(b.w>=5&&b.d>5){[-1,1].forEach(function(side){for(var zz=-b.d+1.5;zz<b.d;zz+=3){p16Mesh(p16Round(.75,.6,.22,.15),m.stone,side*(b.w-.55),b.h/2,zz,root);p16Flowers(root,side*(b.w-.55),b.h/2+.22,zz,m)}})}
  if(b.mv){var ring=p16Ring(Math.min(b.w,b.d)*.65,.035,m.blue,0,b.h/2+.015,0,root);ring.rotation.x=-Math.PI/2}
  p16Batch(root,[]);
 });
 // Real landmarks frame the native route, outside the walkable/collision corridor.
 p16Pavilion(g,-10.5,-1,-5,1.65,'school');p16Pavilion(g,11,-1,-10,1.2,'school');
 for(var i=0;i<8;i++){var side=i%2?-1:1,x=side*(13+R()*5),z=-18-i*24;p16Tree(g,x,-1,z,1.5+R()*.5);if(i%3===0)p16Pavilion(g,x+side*3,-1,z-8,1.15,(g.z.deco||[])[i%6])}
 // Low stone planters and a school welcome sign establish the starting plaza.
 [-1,1].forEach(function(s){p16Mesh(p16Round(1.25,.65,.45,.15),m.stone,s*4.8,.02,1,g.sc);p16Flowers(g.sc,s*4.8,.45,1,m);var post=p16Mesh(new T.CylinderGeometry(.11,.15,2.4,8),m.ivory,s*4.6,1.2,-10,g.sc);p16Mesh(new T.ConeGeometry(.26,.35,8),m.blue,s*4.6,2.58,-10,g.sc)});
 var sign=g.card(g.z.n+'・守護出發',null,2.4);sign.position.set(-4.2,1.8,-8.4);g.sc.add(sign);
 // Native round arena collision is untouched; rings, paving and columns add a sense of place.
 var paving=p16Mesh(new T.CylinderGeometry(12.9,12.9,.12,48),m.path,0,.055,-186,g.sc);var rim=p16Ring(11.7,.09,m.gold,0,.13,-186,g.sc);rim.rotation.x=-Math.PI/2;
 for(i=0;i<8;i++){var a=i*Math.PI/4,x=Math.sin(a)*12.4,z=-186+Math.cos(a)*12.4;p16Mesh(new T.CylinderGeometry(.29,.42,2.4,10),m.ivory,x,1.2,z,g.sc);p16Mesh(new T.ConeGeometry(.48,.6,8),m.blue,x,2.7,z,g.sc);p16Orb(.11,m.gold,x,3.05,z,g.sc)}
 p16Pavilion(g,0,-.5,-204,1.9,'school');
 p.danger=p16Mesh(new T.RingGeometry(1.0,1.13,36),new T.MeshBasicMaterial({color:0xe7a56a,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,.12,0,g.sc);p.danger.rotation.x=-Math.PI/2;
 p.ripple=p16Mesh(new T.RingGeometry(.45,.50,28),new T.MeshBasicMaterial({color:0xf6d992,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,.04,0,g.sc);p.ripple.rotation.x=-Math.PI/2;g.ring.material.color.setHex(0x81d1d8);
 // Keep native coin pickup objects; render their repeated geometry in three shared batches.
 p.coinBatches=[];if(g.coinsL.length){g.coinsL[0].m.children.forEach(function(part,j){var batch=new T.InstancedMesh(part.geometry,part.material,g.coinsL.length);batch.frustumCulled=false;g.sc.add(batch);p.coinBatches.push({m:batch,j:j})});g.coinsL.forEach(function(c){c.m.visible=false});p.coinMatrix=new T.Matrix4();p.coinZero=new T.Matrix4().makeScale(0,0,0)}
 var seen=[];g.sc.traverse(function(o){var a=o.material&&!o.userData.p16Actor?(Array.isArray(o.material)?o.material:[o.material]):[];a.forEach(function(mat){if(seen.indexOf(mat)>=0)return;seen.push(mat);if(mat.color&&!mat.userData.p16Linear)mat.color.convertSRGBToLinear();if(mat.emissive&&!mat.userData.p16Linear)mat.emissive.convertSRGBToLinear();if(mat.map){mat.map.encoding=T.sRGBEncoding;if(mat.map.image)mat.map.needsUpdate=true}})});
}
function p16Resize(g){var p=g.p16;if(!p||!p.dock||!g.alive)return;var w=ROOT.clientWidth,full=ROOT.clientHeight,top=Math.ceil(p.dock.getBoundingClientRect().height),h=Math.max(1,full-top);if(p.w===w&&p.h===h&&p.top===top)return;p.w=w;p.h=h;p.top=top;ROOT.style.setProperty('--sav-hud-height',top+'px');g.ren.setSize(w,h,false);g.cam.aspect=w/h;g.cam.fov=h>w?62:58;g.cam.updateProjectionMatrix()}
function p16UI(g){var p=g.p16,root=ROOT,dock=document.createElement('div');dock.className='sav16-dock';dock.setAttribute('role','region');dock.setAttribute('aria-label','任務與生命資訊');var top=root.querySelector('.sav-top'),progress=top.querySelector('.sav-prog');dock.appendChild(top);var mission=document.createElement('div');mission.className='sav16-mission';mission.innerHTML='<b></b><small></small>';dock.appendChild(mission);dock.appendChild(progress);dock.appendChild(root.querySelector('.sav-q'));dock.appendChild(root.querySelector('.sav-boss'));var tools=document.createElement('div');tools.className='sav16-tools';tools.innerHTML='<button aria-label="操作說明">?</button><button aria-label="顯示方向按鈕" aria-pressed="false">✥</button>';dock.appendChild(tools);root.appendChild(dock);p.dock=dock;p.mission=mission;dock.addEventListener('pointerdown',function(e){e.stopPropagation()});
 var pad=document.createElement('div');pad.className='sav16-pad';pad.hidden=true;pad.innerHTML=[['w','向前','↑'],['a','向左','←'],['s','向後','↓'],['d','向右','→']].map(function(a){return '<button data-key="'+a[0]+'" aria-label="'+a[1]+'移動">'+a[2]+'</button>'}).join('');root.appendChild(pad);tools.children[0].onclick=function(){g.ask('操作小幫手',[['知道了',null]]);var box=root.querySelector('.sav-mod:last-child .sav-card');if(box){var note=document.createElement('p');note.className='sav16-helptext';note.textContent='左側搖桿或方向按鈕移動；跳躍可以連按兩次。衝刺撞箱子、吼叫打怪與開門。信件和分類物品靠近就會自動拿起。電腦也可用方向鍵、空白鍵、Shift 衝刺、E 吼叫。';box.insertBefore(note,box.lastChild)}};tools.children[1].onclick=function(){pad.hidden=!pad.hidden;root.querySelector('.sav-stick').hidden=!pad.hidden;this.setAttribute('aria-pressed',String(!pad.hidden));this.setAttribute('aria-label',pad.hidden?'顯示方向按鈕':'隱藏方向按鈕')};
 pad.querySelectorAll('button').forEach(function(b){var key=b.dataset.key;b.addEventListener('pointerdown',function(e){e.preventDefault();b.setPointerCapture(e.pointerId);g.keys[key]=1;b.classList.add('held')});function release(){g.keys[key]=0;b.classList.remove('held')}b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();g.keys[key]=1}});b.addEventListener('keyup',release);b.addEventListener('blur',release)});
 [['j','↑','跳躍'],['r','◉','吼叫'],['d','↗','衝刺']].forEach(function(a){var b=root.querySelector('.sav-b.'+a[0]);b.innerHTML='<span aria-hidden="true">'+a[1]+'</span><small>'+a[2]+'</small>';b.setAttribute('aria-label',a[2]);b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();g[a[0]==='j'?'jump':a[0]==='r'?'roar':'dash']()}})});
 global.removeEventListener('resize',g.onResize);g.onResize=function(){p16Resize(g)};global.addEventListener('resize',g.onResize);if(global.ResizeObserver){p.observer=new ResizeObserver(function(){p16Resize(g)});p.observer.observe(dock);p.observer.observe(root)}p16Resize(g);
 var intro=root.querySelector('.sav-help');if(intro){intro.innerHTML='<div><b>①</b>沿著路線前進<br>靠近旗子記錄位置</div><div><b>②</b>看題目做動作<br>跳、吼、送信與分類</div><div><b>③</b>躲開魔王攻擊<br>答題放出超級吼聲</div>'}
}
var p16Hud0=Game.prototype.hud;Game.prototype.hud=function(){p16Hud0.call(this);if(this.p16&&ROOT){var hp=ROOT.querySelector('.sav-hp'),n=document.createElement('b');n.className='sav16-hp-count';n.textContent=this.hp+' / '+this.maxHp;hp.appendChild(n);hp.setAttribute('aria-label','生命 '+this.hp+' / '+this.maxHp)}};
function p16Animate(actor,dt,g,self){var a=actor.userData.p16Actor;if(!a)return;var t=g.p16.time,parts=a.parts,P=g.P;var speed=self?Math.hypot(P.vx,P.vz):Math.hypot(actor.position.x-a.lastX,actor.position.z-a.lastZ)/Math.max(dt,.001);a.lastX=actor.position.x;a.lastZ=actor.position.z;a.phase+=dt*Math.min(speed,9)*2.0;var move=Math.min(1,speed/6),still=g.p16.reduced;
 if(a.lion){var target=self&&speed>.1?Math.atan2(P.vx,P.vz):a.frame==='l_front'?0:a.frame==='l_side'?(a.flip?-Math.PI/2:Math.PI/2):a.frame==='l_back'?Math.PI:a.face;var diff=target-a.face;while(diff>Math.PI)diff-=Math.PI*2;while(diff<-Math.PI)diff+=Math.PI*2;a.face+=diff*Math.min(1,dt*12);actor.rotation.y=a.face;
  if(!still){var air=self&&!P.on,roar=self&&g.ringT>0?Math.min(1,g.ringT*4):0;
   parts.legs.forEach(function(leg,i){leg.rotation.x=air?-.32:Math.sin(a.phase+(i%2?Math.PI:0))*.40*move});
   if(parts.arms)parts.arms.forEach(function(arm,i){arm.rotation.x=-Math.sin(a.phase+(i%2?Math.PI:0))*.30*move-roar*.62;arm.rotation.z=(i?1:-1)*(.10+(air?.20:0)+roar*.16)});
   a.body.position.y=a.baseY+Math.sin(t*2.1)*.006+Math.abs(Math.sin(a.phase))*.018*move;a.body.rotation.x=self&&P.dash>0?.14:0;
   parts.scarf.rotation.x=Math.sin(t*3.5)*.035+move*.13;parts.scarf.rotation.z=Math.sin(a.phase)*move*.025;
   parts.tail.rotation.z=Math.sin(t*2.6)*.045+Math.sin(a.phase)*move*.08;parts.head.rotation.x=-roar*.10+Math.sin(t*1.8)*.010;
   parts.jaw.rotation.x=roar*.25;if(parts.mouth)parts.mouth.scale.y=1+roar*.38;
   var blink=t%4.7,eyeScale=blink>4.48?Math.max(.08,Math.abs((blink-4.59)/.11)):1;
   if(parts.eyeL)parts.eyeL.scale.y=eyeScale;if(parts.eyeR)parts.eyeR.scale.y=eyeScale;
  }
 }else if(a.chest){if(parts.lid&&g.ended)parts.lid.rotation.x+=( -1.1-parts.lid.rotation.x)*Math.min(1,dt*4)}else{var dx=P.x-actor.position.x,dz=P.z-actor.position.z;actor.rotation.y=Math.atan2(dx,dz);if(!still){if(parts.head)parts.head.rotation.z=Math.sin(t*2)*.035;[-1,1].forEach(function(s){if(parts['wing'+s])parts['wing'+s].rotation.y=s*Math.sin(t*3)*.18});if(g.boss&&g.boss.sp===actor&&g.boss.shoot<.65){a.body.rotation.x=-.13*Math.sin(t*16)}else a.body.rotation.x=0}}
 var tint=actor.material.color,op=actor.material.opacity,key=tint.getHexString()+':'+op;if(key!==a.lastTint){a.lastTint=key;a.mats.forEach(function(o){o.m.color.copy(o.color).multiply(tint);o.m.opacity=op;o.m.transparent=op<1})}
}
function p16Frame(g,dt){var p=g.p16;if(!p)return;p.time+=dt;var P=g.P;if(p.skyDome)p.skyDome.position.set(P.x,P.y,P.z);if(p.sun){p.sun.position.set(P.x+9,P.y+18,P.z+9);p.sun.target.position.set(P.x,P.y,P.z-7);p.sun.target.updateMatrixWorld()}
 (p.coinBatches||[]).forEach(function(batch){g.coinsL.forEach(function(c,i){if(c.on){c.m.updateMatrixWorld(true);batch.m.setMatrixAt(i,c.m.children[batch.j].matrixWorld)}else batch.m.setMatrixAt(i,p.coinZero)});batch.m.instanceMatrix.needsUpdate=true});
 if(P.z<-174&&g.shadow)g.shadow.position.y=P.y+.145;g.boxes.forEach(function(b){var art=b.p16Art;if(!art)return;var alpha=b.m.material.opacity,tint=b.p16Ground?b.m.material.color:null,tag=alpha+':'+(tint?tint.getHexString():'');if(art.userData.p16Alpha===tag)return;art.userData.p16Alpha=tag;art.traverse(function(o){if(!o.isMesh)return;if(!o.userData.p16FadeOwn){o.material=o.material.clone();o.userData.p16FadeOwn=1;o.userData.p16BaseColor=o.material.color.clone()}if(tint)o.material.color.copy(o.userData.p16BaseColor).multiply(tint);o.material.opacity=alpha;o.material.transparent=alpha<1})});
 (p.actors||[]).forEach(function(a){p16Animate(a,dt,g,a===g.me)});
 if(P.on&&!p.wasOn){p.ripple.position.set(P.x,P.y+(P.z<-174?.15:.04),P.z);p.ripple.material.opacity=.7;p.ripple.scale.set(1,1,1)}p.wasOn=!!P.on;if(p.ripple.material.opacity>0){p.ripple.material.opacity=Math.max(0,p.ripple.material.opacity-dt*2);var s=p.ripple.scale.x+dt*2;p.ripple.scale.set(s,s,1)}
 var boss=g.boss;if(boss&&boss.alive&&boss.shoot<.65&&!g.paused){p.danger.position.set(boss.x,.15,boss.z);var size=1.7+Math.sin(p.time*12)*.12;p.danger.scale.set(size,size,1);p.danger.material.opacity=.55}else p.danger.material.opacity=0;
 var phase=P.z<-176?'守護廣場':P.z<-140?'生活分類站':P.z<-94?'任務小屋':P.z<-71?'合作小徑':P.z<-56?'選擇庭院':'守護小徑';var task=g.ended?'守護任務完成':boss&&boss.alive?(boss.shoot<.65?'魔王正在蓄力，準備躲開！':'靠近吼叫，答題發動超級吼聲'):P.carry?'把信件送進正確的小屋':g.srt&&g.srt.held&&!g.solved.sort?'把物品搬到正確的分類籃':'沿著路線，完成家鄉任務';
 if(p.mission.querySelector('b').textContent!==phase+'・'+task)p.mission.querySelector('b').textContent=phase+'・'+task;var kinds=['plat','door','send','sort'].filter(function(k){return !!g.Q[k]}),total=kinds.length+1,done=kinds.filter(function(k){return g.solved[k]}).length+(boss&&!boss.alive?1:0);p.mission.querySelector('small').textContent=g.z.n+'　任務 '+done+' / '+total;ROOT.classList.toggle('sav16-questioning',!ROOT.querySelector('.sav-q').hidden);ROOT.classList.toggle('sav16-bossing',!!(boss&&boss.alive));ROOT.classList.toggle('sav16-ended',!!g.ended);
 [['d',P.dcd/.9],['r',P.rcd/.7]].forEach(function(a){var b=ROOT.querySelector('.sav-b.'+a[0]);b.style.setProperty('--cooldown',Math.round(a[1]*100)+'%');b.setAttribute('aria-disabled',String(a[1]>0))});p16Resize(g);
}
var p16Run0=Game.prototype.run;Game.prototype.run=function(){this.p16={time:0,actors:[],wasOn:true,reduced:global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches};ROOT.classList.add('sav16');p16Run0.call(this);p16World(this);p16UI(this)};
var p16Draw0=Game.prototype.draw;Game.prototype.draw=function(dt){p16Draw0.call(this,dt);p16Frame(this,dt)};
var p16Stop0=Game.prototype.stop;Game.prototype.stop=function(){if(this.p16&&this.p16.observer)this.p16.observer.disconnect();if(this.p16&&this.p16.sky)this.p16.sky.dispose();p16Stop0.call(this);(this.p16&&this.p16.actors||[]).forEach(function(a){a.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.isMesh&&o.material)o.material.dispose()})})};

var p16Lobby0=lobby;lobby=function(){p16Lobby0();if(ROOT)ROOT.classList.add('sav16')};

var p16ShowQ0=Game.prototype.showQ;Game.prototype.showQ=function(tr){p16ShowQ0.call(this,tr);var im=ROOT.querySelector('.sav-q.pic img');if(im){im.alt='題目圖片，點一下放大';im.tabIndex=0;im.setAttribute('role','button');im.setAttribute('aria-label','放大題目圖片');im.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();im.click()}})}};
