// 把各來源的模型整理成遊戲用的「物件包」：貼圖顏色烘進頂點、統一一個材質、meshopt 壓縮。
// 用法：node build-packs.mjs <packs 資料夾> <雕塑輸出資料夾> <輸出資料夾>
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {weld,quantize,reorder} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';import path from 'path';
const [,,PACKS,RAW,OUT]=process.argv;await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
const index={};(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.name==='.git')continue;if(e.isDirectory())walk(p);else if(/\.(gltf|glb)$/.test(e.name)){const k=e.name.replace(/\.(gltf|glb)$/,'');(index[k]=index[k]||[]).push(p)}}})(PACKS);
const texc=new Map();async function pixels(t){if(!t)return null;const im=t.getImage(),k=im.length+':'+Buffer.from(im.slice(0,4000)).toString('base64').slice(-60);if(!texc.has(k))texc.set(k,await sharp(Buffer.from(im)).ensureAlpha().raw().toBuffer({resolveWithObject:true}));return texc.get(k)}
// 遠看、很小或大量重複的東西用比較少的面；數字是保留比例（沒列的照原樣）
const KEEP=[[/^car_/,1],[/^cone/,1],[/^flower/,.30],[/^bush/,.45],[/^cloud/,.62],[/^tree_round/,.50],[/^fruit_tree/,.46],[/^palm/,.42],[/^pine_snow/,.5],[/^cactus/,.5],[/^balloon/,.7],[/^coin/,.45],[/^temple/,.46],[/^paifang/,.55],[/^sanheyuan/,.6],[/^lanternpost/,.45],[/^(school|station|shop_|stall)/,.75],[/^seg_/,.85],[/^pad/,.8],[/^roof_/,.55],[/^gate/,.75],[/^finish/,.7],[/^castle/,.75],[/^skylantern/,.5],[/^rock[012]/,.6],[/^(gem_|jar_|plank_|book|ball|apple|cup|bag)/,.7]];
const PACK_KEEP={lion:.62,foe:.68,animals:.68,cars:.72,train:.66,bot:.68,chest:.65};
function slim(P,N,C,I,keep){ // 位置誤差優先，並看顧法線與顏色邊界
 const n=P.length/3,attr=new Float32Array(n*6);for(let i=0;i<n;i++)for(let k=0;k<3;k++){attr[i*6+k]=N[i*3+k];attr[i*6+3+k]=Math.sqrt(C[i*3+k])}
 const want=Math.floor(I.length/3*keep)*3;const [out]=MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(I),Float32Array.from(P),3,attr,6,[.25,.25,.25,1.2,1.2,1.2],null,want,.06,[]);return Array.from(out)}
const keepOf=(pack,item)=>{const k=KEEP.find(([re])=>re.test(item));return k?k[1]:PACK_KEEP[pack]||PACK_KEEP[pack.split('-')[0]]||1};
const r11=x=>Math.round(x*2048)/2048;
async function addMesh(doc,buf,mat,name,prims,keep=1){ // prims: {pos,nor,col,ind}
 const acc=(a,t)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);const P=[],N=[],C=[],I=[];for(const q of prims){const b=P.length/3;for(const v of q.pos)P.push(r11(v));for(const v of q.nor)N.push(v);for(const v of q.col)C.push(v);for(const v of q.ind)I.push(b+v)}
 let J=I;if(keep<1){J=slim(P,N,C,I,keep);const map=new Map(),p=[],n=[],c=[];J=J.map(i=>{if(!map.has(i)){map.set(i,p.length/3);for(let k=0;k<3;k++){p.push(P[i*3+k]);n.push(N[i*3+k]);c.push(C[i*3+k])}}return map.get(i)});P.length=N.length=C.length=0;for(const v of p)P.push(v);for(const v of n)N.push(v);for(const v of c)C.push(v)}
 T3.n+=J.length/3;return doc.createMesh(name).addPrimitive(doc.createPrimitive().setMaterial(mat).setIndices(acc(Uint32Array.from(J),'SCALAR')).setAttribute('POSITION',acc(Float32Array.from(P),'VEC3')).setAttribute('NORMAL',acc(Float32Array.from(N),'VEC3')).setAttribute('COLOR_0',acc(Uint16Array.from(C,x=>Math.round(Math.max(0,Math.min(1,x))*65535)),'VEC3').setNormalized(true)))}
async function read(node,W,o){const out=[];const m=node.getMesh();if(!m)return out;for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),C=p.getAttribute('COLOR_0'),mt=p.getMaterial(),tx=C?null:await pixels(mt&&mt.getBaseColorTexture()),f=mt?mt.getBaseColorFactor():[1,1,1,1];const q={pos:[],nor:[],col:[],ind:[]};
  for(let i=0;i<P.getCount();i++){const v=P.getElement(i,[]),n=N.getElement(i,[]);let c;if(C)c=C.getElement(i,[]).slice(0,3);else if(tx&&U){const [u,w]=U.getElement(i,[]),x=((u%1+1)%1)*tx.info.width|0,y=((w%1+1)%1)*tx.info.height|0,k=(Math.min(y,tx.info.height-1)*tx.info.width+Math.min(x,tx.info.width-1))*4;c=[0,1,2].map(j=>lin(tx.data[k+j]/255)*f[j])}else c=f.slice(0,3);
   if(o.tint)c=o.tint(c,v,n);
   q.pos.push(...[0,1,2].map(k=>(W[k]*v[0]+W[4+k]*v[1]+W[8+k]*v[2]+W[12+k])*(o.s||1)));const r=[0,1,2].map(k=>W[k]*n[0]+W[4+k]*n[1]+W[8+k]*n[2]),l=Math.hypot(...r)||1;q.nor.push(...r.map(x=>x/l));q.col.push(...c)}
  const I=p.getIndices();if(I)for(let i=0;i<I.getCount();i++)q.ind.push(I.getScalar(i));else for(let i=0;i<P.getCount();i++)q.ind.push(i);out.push(q)}return out}
const T3={n:0};const T4=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],I4=T4(0,0,0);
// KayKit 的草地偏黃、石頭偏灰藍：調成跟遊戲現有島嶼一致的清新綠
const fresh=c=>{const [r,g,b]=c;if(g>r*1.02&&g>b*3&&r>b*2.5)return[r*.42,g*.86,b*1.6+.04];return c};
const P={
 village:{kay:{house_a:'building_home_A_blue',house_b:'building_home_B_blue',house_c:'building_home_A_red',house_d:'building_home_B_yellow',castle:'building_castle_blue',market:'building_market_blue',tavern:'building_tavern_blue',tower_a:'building_tower_A_blue',tower_b:'building_tower_B_blue',windmill:'building_windmill_blue',watermill:'building_watermill_blue',well:'building_well_blue',lumbermill:'building_lumbermill_blue',mine:'building_mine_blue',blacksmith:'building_blacksmith_blue',barrel:'barrel',crate:'crate_A_big',crate_open:'crate_open',crate_veg:'crate_long_B',sack:'sack',wheelbarrow:'wheelbarrow',lumber:'resource_lumber',stones:'resource_stone',tent:'tent',target:'target',fence:'fence_wood_straight',fence_stone:'fence_stone_straight',flag:'flag_blue',bucket:'bucket_water',grain:'building_grain'},other:{lantern:'lantern_standing',lamp:'post_lantern',bench:'bench',arch:'arch'},tint:fresh},
 nature:{kay:{hill_trees:'hills_A_trees',hill_c:'hills_C_trees',mountain_a:'mountain_A_grass_trees',mountain_b:'mountain_B_grass_trees',mountain_rock:'mountain_C',rock_a:'rock_single_A',rock_b:'rock_single_B',rock_c:'rock_single_C',rock_d:'rock_single_D',rock_e:'rock_single_E',pine_a:'tree_single_A',pine_b:'tree_single_B',pines:'trees_B_medium',reed:'waterplant_C',lily:'waterlily_A'},tint:fresh,
  other:{pumpkin:'pumpkin_orange',path_a:'path_A',path_b:'path_B',path_d:'path_D',pine_orange:'tree_pine_orange_large',pine_yellow:'tree_pine_yellow_large'},
  raw:{'misc.glb':/^(tree_round|fruit_tree|bush|flower\d|palm|cactus|pine_snow|star_tree|crystal|cloud\d)$/}},
 city:{kay:Object.fromEntries(['A','B','C','D','E','F','G','H'].map(k=>['b_'+k.toLowerCase(),'building_'+k+'_withoutBase'])),other:{streetlight:'streetlight',traffic:'trafficlight_A',hydrant:'firehydrant',citybench:'bench',citybush:'bush',taxi:'car_taxi',sedan:'car_sedan',wagon:'car_stationwagon',hatch:'car_hatchback',police:'car_police',watertower:'watertower',tents:'decoration-tents'},prefer:'City-Builder'},
 taiwan:{raw:{'taiwan.glb':/^(school|temple|sanheyuan|shop_|stall|paifang|station|lantern|sky|rice)/}},tower:{raw:{'taiwan.glb':/^(seg_|roof_|pad)/}},
 cars:{raw:{'cars.glb':/./,'taiwan.glb':/^(cone|gate|finish)$/}},train:{raw:{'train.glb':/./}},bot:{raw:{'bot.glb':/./}},animals:{raw:{'animals.glb':/./}},lion:{raw:{'lion.glb':/./}},
 items:{raw:{'misc.glb':/^(gem_|jar_|plank_|book|ball$|apple|cup|bag|coin|crystal)/}},sky:{raw:{'misc.glb':/^(ship|rock\d|balloon\d|cloud\d)$/}},chest:{raw:{'chest.glb':/./}}
};
for(const k of ['m_purple','m_bat','m_bucket','m_slime','s_slime','m_cyclops','m_snow','m_yeti','m_red','m_fire','s_flame','s_ghost','s_wizard','s_boar','s_ice','m_cat','s_light','s_cross','s_helmet'])P['foe-'+k]={raw:{[k+'.glb']:/./}};
const only=process.argv.slice(5);
for(const [name,D]of Object.entries(P)){if(only.length&&!only.includes(name))continue;
 const doc=new Document(),buf=doc.createBuffer(),scene=doc.createScene('s'),mat=doc.createMaterial('vc').setRoughnessFactor(.75).setMetallicFactor(0);let tri=0;T3.n=0;
 for(const [it,src]of [...Object.entries(D.kay||{}),...Object.entries(D.other||{})]){let c=index[src];if(!c){console.log('missing',src);continue}
  c=c.slice().sort((a,b)=>(D.prefer&&b.includes(D.prefer)?1:0)-(D.prefer&&a.includes(D.prefer)?1:0)||(b.endsWith('.gltf')?1:0)-(a.endsWith('.gltf')?1:0));
  const d=await io.read(c[0]);const parts=[];for(const n of d.getRoot().listNodes())parts.push(...await read(n,n.getWorldMatrix(),{tint:D.tint}));for(const q of parts)tri+=q.ind.length/3;scene.addChild(doc.createNode(it).setMesh(await addMesh(doc,buf,mat,it,parts,keepOf(name,it))))}
 for(const [file,re]of Object.entries(D.raw||{})){const d=await io.read(path.join(RAW,file));for(const top of d.getRoot().listScenes()[0].listChildren()){if(!re.test(top.getName()))continue;
   async function copy(n){const m=doc.createNode(n.getName());m.setTranslation(n.getTranslation().map(r11));const ps=await read(n,I4,{});if(ps.length){m.setMesh(await addMesh(doc,buf,mat,n.getName(),ps,keepOf(name,top.getName())));for(const q of ps)tri+=q.ind.length/3}for(const c of n.listChildren())m.addChild(await copy(c));return m}
   let node=await copy(top);const kids=node.listChildren();if(kids.length===1&&!node.getMesh()&&!kids[0].listChildren().length){const k=kids[0];k.setName(node.getName());node=k} // 單一零件就攤平
   scene.addChild(node)}}
 await doc.transform(weld(),quantize({pattern:/^NORMAL$/,quantizeNormal:8}),reorder({encoder:MeshoptEncoder,target:'size'}));
 doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
 await io.write(`${OUT}/${name}.glb`,doc);console.log(name.padEnd(14),'items',scene.listChildren().length,'tris',tri,'->',T3.n,'KB',(fs.statSync(`${OUT}/${name}.glb`).size/1024).toFixed(0))}
