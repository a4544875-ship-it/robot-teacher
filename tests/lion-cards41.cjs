const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const premium=fs.readFileSync('assets/v15/adv-premium-source.js','utf8'),native=fs.readFileSync('assets/v15/adv.js','utf8'),p41=fs.readFileSync('assets/v41/lion-source.js','utf8');
const wrap=native.slice(native.indexOf('function wrap('),native.indexOf('Game.prototype.sprite=',native.indexOf('function wrap(')));
const typography=premium.slice(premium.indexOf('function p16CardType('),premium.indexOf('var p16Card0='));
const box={};vm.createContext(box);vm.runInContext(wrap+typography,box);
const ctx={font:'',measureText(text){const size=+this.font.match(/(\d+)px/)[1];return {width:[...text].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.58)*size,0)}}};
for(const picture of [false,true])for(const text of ['班會討論','資源回收','圖書館','遵守交通規則並留意來往車輛','這是一個用來檢查完整內容不被截斷的比較長的選項說明']){
 const r=box.p16CardType(ctx,text,picture);assert.equal(r.lines.join(''),text);assert(r.lines.length*r.lineHeight<=(picture?158:316));assert(r.lines.every(s=>ctx.measureText(s).width<=680));if(!picture&&text.length<=4)assert(r.size>=160,'Short names must use the available card area');
}
assert(premium.includes('fog:false,toneMapped:false'));assert(premium.includes("ctx.fillStyle='#102b4c'"));
class Node{constructor(tag){this.tag=tag;this.children=[];this.hidden=true;this.style={setProperty(){}}}setAttribute(){}appendChild(c){this.children.push(c)}set textContent(s){this.text=s;this.children=[]}get textContent(){return this.text||''}}
const choiceBox={p16Resize(){},ROOT:{classList:{add(){},remove(){}}},document:{createElement:tag=>new Node(tag)},img:k=>'assets/'+k+'.webp'};vm.createContext(choiceBox);
vm.runInContext(p41.slice(p41.indexOf('function p41ReadableChoices('),p41.indexOf('function p41Frame(')),choiceBox);
const card=(text,x)=>({position:{x},userData:{cardText:text}}),panel=new Node('section');
const g={P:{z:-55},solved:{},p41:{choicePanel:panel,choiceKey:''},plat:[{cardM:card('右邊內容',4.6)},{cardM:card('左邊內容',-4.6)},{cardM:card('中間內容',0)}]};
choiceBox.p41ReadableChoices(g);assert.equal(panel.hidden,false);const list=panel.children[1];assert.deepEqual(list.children.map(n=>n.children[1].textContent),['左邊內容','中間內容','右邊內容']);assert(list.children.every(n=>n.tag==='div'),'Readable references may not become answer buttons');
g.solved.plat=true;choiceBox.p41ReadableChoices(g);assert(panel.hidden);g.solved.plat=false;g.P.z=-72;choiceBox.p41ReadableChoices(g);assert(panel.hidden);
assert(!/Store\.|C\.(?:award|finish)|g\.(?:boxes|occ)\.push|P\.(?:x|y|z|vx|vy|vz|on|jumps)\s*=/.test(p41));
console.log('PASS: full captions fit; short names use 160px+ texture fonts; text ignores scene fog/tone mapping; readable options match left/centre/right without answer controls or physics changes.');
