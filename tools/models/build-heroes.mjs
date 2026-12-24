// 把雕塑好的頭接到 KayKit Adventurers (CC0) 的身體與骨架，重新配色，輸出 16 個冒險家與共用動作檔。
// 用法：node build-heroes.mjs <packs 資料夾> <heads 資料夾> <輸出資料夾>
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,quantize,prune,dedup,resample,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const [,,PACKS,HEADS,OUT]=process.argv;await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const SRC=PACKS+'/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/';
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
function hsv([r,g,b]){const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return[h,M?d/M:0,M]}
// main=主布料 trim=滾邊 lea=皮件 boot=靴子 skin=手；cape=披風
const AV={
 adv:{b:'Rogue',main:0x2f6fc4,trim:0x6fb0f0,lea:0x9a5f34,cape:0x2456a4},blue:{b:'Rogue',main:0x2352a0,trim:0x54a8f0,lea:0x46577c,cape:0x1c3f86},
 star:{b:'Rogue',main:0x2b3f7c,trim:0xf0b83c,lea:0x7a5434,cape:0x223468},ninja:{b:'Rogue',main:0x4a5a80,trim:0xc23340,lea:0x343f5c,cape:0xb02c3a},
 black:{b:'Knight',main:0x2c3c66,trim:0xe0a83a,lea:0xb98536,cape:0x1f2c50},knight:{b:'Knight',main:0xaebbd0,trim:0xf0c050,lea:0x9c6a35,cape:0x2f62c0},
 wizard:{b:'Mage',main:0x3050bc,trim:0xf2c24a,lea:0xd9962e,cape:0x263f9c},archer:{b:'Rogue',main:0x2f8a58,trim:0x74c67c,lea:0x8c5a30,cape:0x226e46},
 pirate:{b:'Mage',main:0x27666a,trim:0xf0c050,lea:0xa84a34,cape:0x8c2c34},tech:{b:'Rogue',main:0x2c4a78,trim:0x3ad0f0,lea:0x566b8c,cape:null},
 red:{b:'Knight',main:0x5a6078,trim:0xd84450,lea:0x7a4638,cape:0xc8303c},prince:{b:'Knight',main:0x3560b0,trim:0xf6d060,lea:0xd8a038,cape:0xc23444},
 cat:{b:'Rogue',main:0x3c4c78,trim:0x8fb4f4,lea:0x5a5470,cape:0x2c3a62},astro:{b:'Knight',main:0xf0f4fa,trim:0x4f8ae6,lea:0x3d74d0,cape:null},
 stargirl:{b:'Mage',main:0x3a55c4,trim:0xf6cc58,lea:0xe8a83c,cape:0x2c44a8},horn:{b:'Barbarian',main:0x8c2c3c,trim:0xf0c890,lea:0x4c3a44,cape:0x6a2030}};
function kind(b,[h,s,v],part,y){ // 依原始顏色判斷是布、皮件、滾邊還是皮膚
 const lum=v;
 if(b==='Knight'){if(s<.30)return v>.74?'trim':'main';if(h<40||h>340)return v>.9&&s<.45?'skin':'lea';return'main'}
 if(b==='Mage'){if(h>215&&h<290&&s>.15)return'main';if(s<.18)return'trim';if(h<45&&v>.93&&s<.5)return'skin';if(h<45||h>340)return part==='leg'?'boot':'lea';return'trim'}
 if(b==='Rogue'){if(h>120&&h<185)return v>.62?'trim':'main';if(h<45&&v>.93&&s<.42)return'skin';if(h<45||h>340)return'lea';return s<.2?'metal':'main'}
 if(h>180&&h<240&&s>.2)return'main';if(v>.9&&s<.15)return'trim';if(h<45&&v>.93&&s<.45)return'skin';if((h<30||h>340)&&s>.4)return'lea';return part==='leg'?'boot':'metal'}
const REF={Knight:{main:.55,lea:.72,trim:.82},Mage:{main:.46,trim:.62,lea:.85,boot:.7},Rogue:{main:.45,trim:.76,lea:.72,metal:.7},Barbarian:{main:.5,trim:.95,lea:.7,metal:.55,boot:.42}};
const cache={};async function body(b){if(cache[b])return cache[b];const doc=await io.read(SRC+b+'.glb');const tex=doc.getRoot().listTextures()[0];const{data,info}=await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({resolveWithObject:true});return cache[b]={doc,data,info}}
const KEEP={Idle:1,Walking_A:1,Running_A:1,Jump_Idle:1,Cheer:1,Interact:1,Throw:1,'Hit_A':1,'2H_Melee_Idle':1};
const isHelper=n=>/IK|control|handslot|root$/i.test(n)&&n!=='root';
for(const [id,A]of Object.entries(AV)){
 const {doc:src,data,info}=await body(A.b);const doc=new Document();doc.getRoot().getAsset().generator='miracle heroes / KayKit CC0';const buf=doc.createBuffer();
 const skinS=src.getRoot().listSkins()[0],jointsS=skinS.listJoints();
 // 骨架（去掉 IK 輔助骨）
 const map=new Map(),scene=doc.createScene('s');
 const rootBone=jointsS.find(j=>!jointsS.includes(j.getParentNode()));
 const keepJ=j=>!isHelper(j.getName())||j===rootBone;
 function copy(n,par){if(!keepJ(n))return;const m=doc.createNode(n.getName()).setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale());map.set(n,m);par.addChild(m);n.listChildren().filter(c=>jointsS.includes(c)).forEach(c=>copy(c,m))}
 const rig=doc.createNode('Rig');scene.addChild(rig);copy(rootBone,rig);
 const jointsD=[...map.values()],idxOf=j=>{let k=j;while(k&&!map.has(k))k=k.getParentNode();return jointsD.indexOf(map.get(k||rootBone))};
 const ibmS=skinS.getInverseBindMatrices();const ibm=new Float32Array(jointsD.length*16);[...map.keys()].forEach((s,i)=>{ibm.set(ibmS.getElement(jointsS.indexOf(s),[]),i*16)});
 const pos=[],nor=[],colr=[],jo=[],we=[],ind=[];
 const pal={main:A.main,trim:A.trim,lea:A.lea,boot:A.boot??A.lea,metal:0xc8d2e0};
 function px(u,v){const x=Math.min(info.width-1,Math.max(0,Math.floor((u%1)*info.width))),y=Math.min(info.height-1,Math.max(0,Math.floor((v%1)*info.height))),i=(y*info.width+x)*4;return[data[i]/255,data[i+1]/255,data[i+2]/255]}
 for(const n of src.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const nm=n.getName();const isCape=/_Cape$/.test(nm);if(!(/_(ArmLeft|ArmRight|Body|LegLeft|LegRight)$/.test(nm)||(isCape&&A.cape!=null)))continue;
  const skinned=!!n.getSkin(),W=skinned?null:n.getWorldMatrix(),bone=skinned?0:idxOf(n.getParentNode()),part=/Leg/.test(nm)?'leg':/Arm/.test(nm)?'arm':'body';
  for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),J=p.getAttribute('JOINTS_0'),Wt=p.getAttribute('WEIGHTS_0'),base=pos.length/3;
   for(let i=0;i<P.getCount();i++){let v=P.getElement(i,[]),q=N.getElement(i,[]);if(W){v=[0,1,2].map(k=>W[k]*v[0]+W[4+k]*v[1]+W[8+k]*v[2]+W[12+k]);q=[0,1,2].map(k=>W[k]*q[0]+W[4+k]*q[1]+W[8+k]*q[2]);const l=Math.hypot(...q);q=q.map(x=>x/l)}
    pos.push(...v);nor.push(...q);const c=px(...U.getElement(i,[]));const h=hsv(c);let out;
    if(isCape){const t=hex(A.cape),k=Math.min(1.35,Math.max(.6,.55+h[2]*.7));out=t.map(x=>lin(Math.min(1,x*k)))}
    else{const kd=kind(A.b,h,part,v[1]);if(kd==='skin')out=hex(0xffd3b0).map(lin);else{const t=hex(pal[kd]),k=Math.min(1.3,Math.max(.62,h[2]/((REF[A.b][kd])||.7)));out=t.map(x=>lin(Math.min(1,x*(.35+.65*k))))}}
    if(id==='astro'&&part!=='body'&&!isCape&&0)out=out;
    colr.push(...out);
    if(skinned){const j=J.getElement(i,[]),w=Wt.getElement(i,[]);jo.push(...j.map((x,k)=>w[k]>0?idxOf(jointsS[x]):0));we.push(...w)}else{jo.push(bone,0,0,0);we.push(1,0,0,0)}}
   const I=p.getIndices();for(let i=0;i<I.getCount();i++)ind.push(base+I.getScalar(i))}}
 const hd=await io.read(`${HEADS}/head_${id}.glb`);const hb=jointsD.findIndex(j=>j.getName()==='head');
 for(const m of hd.getRoot().listMeshes())for(const p of m.listPrimitives()){const base=pos.length/3,P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),C=p.getAttribute('COLOR_0');for(let i=0;i<P.getCount();i++){pos.push(...P.getElement(i,[]));nor.push(...N.getElement(i,[]));colr.push(...C.getElement(i,[]).slice(0,3));jo.push(hb,0,0,0);we.push(1,0,0,0)}const I=p.getIndices(),n=P.getCount(),at=new Float32Array(n*6),nn=N.getArray(),cc=C.getArray();for(let i=0;i<n;i++)for(let k=0;k<3;k++){at[i*6+k]=nn[i*3+k];at[i*6+3+k]=Math.sqrt(cc[i*3+k])}
  const src=Uint32Array.from({length:I.getCount()},(_,i)=>I.getScalar(i));const [o]=MeshoptSimplifier.simplifyWithAttributes(src,P.getArray(),3,at,6,[.25,.25,.25,1.2,1.2,1.2],null,Math.floor(src.length/3*.6)*3,.05,[]);for(const i of o)ind.push(base+i)}
 const acc=(a,t,T=Float32Array)=>doc.createAccessor().setType(t).setArray(new T(a)).setBuffer(buf);
 const mat=doc.createMaterial('vc').setRoughnessFactor(.72).setMetallicFactor(0);
 const c16=doc.createAccessor().setType('VEC3').setNormalized(true).setArray(Uint16Array.from(colr,x=>Math.round(Math.min(1,Math.max(0,x))*65535))).setBuffer(buf);
 const prim=doc.createPrimitive().setMaterial(mat).setIndices(acc(ind,'SCALAR',Uint32Array)).setAttribute('POSITION',acc(pos,'VEC3')).setAttribute('NORMAL',acc(nor,'VEC3')).setAttribute('COLOR_0',c16).setAttribute('JOINTS_0',acc(jo,'VEC4',Uint8Array)).setAttribute('WEIGHTS_0',acc(we,'VEC4'));
 const skin=doc.createSkin('skin').setInverseBindMatrices(acc(ibm,'MAT4')).setSkeleton(rig);jointsD.forEach(j=>skin.addJoint(j));
 scene.addChild(doc.createNode('hero').setMesh(doc.createMesh('hero').addPrimitive(prim)).setSkin(skin));
 await doc.transform(prune({keepAttributes:true}),weld(),quantize({quantizePosition:14,quantizeNormal:8,quantizeWeight:8,pattern:/^(POSITION|NORMAL|WEIGHTS_0)$/}),meshopt({encoder:MeshoptEncoder,level:'medium'}));
 await io.write(`${OUT}/hero-${id}.glb`,doc);
 if(id==='adv'){ // 共用動作
  const ad=new Document(),ab=ad.createBuffer(),as=ad.createScene('a'),nm=new Map();
  (function cp(n,par){const m=ad.createNode(n.getName()).setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale());nm.set(n.getName(),m);par.addChild(m);n.listChildren().filter(c=>map.has(c)).forEach(c=>cp(c,m))})(rootBone,as);
  for(const an of src.getRoot().listAnimations()){if(!KEEP[an.getName()])continue;const na=ad.createAnimation(an.getName());for(const ch of an.listChannels()){const t=ch.getTargetNode();if(!t||!nm.has(t.getName())||ch.getTargetPath()==='scale')continue;const s=ch.getSampler();const inp=ad.createAccessor().setType('SCALAR').setArray(s.getInput().getArray().slice()).setBuffer(ab),o=ad.createAccessor().setType(s.getOutput().getType()).setArray(s.getOutput().getArray().slice()).setNormalized(s.getOutput().getNormalized()).setBuffer(ab);const ns=ad.createAnimationSampler().setInput(inp).setOutput(o).setInterpolation(s.getInterpolation());na.addSampler(ns).addChannel(ad.createAnimationChannel().setTargetNode(nm.get(t.getName())).setTargetPath(ch.getTargetPath()).setSampler(ns))}}
  await ad.transform(resample({tolerance:.002}),dedup(),meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(`${OUT}/hero-anim.glb`,ad)}
 console.log(id,A.b,'tris',ind.length/3,'KB',(fs.statSync(`${OUT}/hero-${id}.glb`).size/1024).toFixed(0));
}
console.log('anim KB',(fs.statSync(`${OUT}/hero-anim.glb`).size/1024).toFixed(0));
