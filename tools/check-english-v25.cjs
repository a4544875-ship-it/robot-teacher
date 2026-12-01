const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm'),E=require('../assets/v25/english.js');
let seed=93419,R=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
let questions=0,letters=0;for(const word of ['cat','book','ball','orange','elephant'])for(let floor=0;floor<12;floor++){let q=E.towerQuestion([word,'','',1],floor,false,R);assert.equal(q.blanks.length,floor<4?1:floor<8?2:word.length);while(q.step<q.blanks.length){let choices=E.towerChoices(q,R);assert.equal(choices.length,4);assert.equal(new Set(choices).size,4);assert(choices.includes(q.w[0][q.blanks[q.step]]));E.advanceTower(q);letters++;}questions++;}
for(let floor=0;floor<13;floor++){assert(E.dropFloor(floor,false)>=Math.floor(floor/4)*4);assert.equal(E.dropFloor(floor,true),Math.max(0,floor-1));}
for(let i=0;i<12;i++){const q=E.towerQuestion(['book','','',1],i,true,R);assert.equal(q.blanks.length,1,'Classic connected races keep one-letter questions');}
const tiny=[['cat']],deck=E.deck(tiny,tiny,a=>a.slice(),10);assert.equal(deck.length,10);assert(deck.every(x=>x===tiny[0]));assert.deepEqual(E.deck([],[],a=>a,10),[]);
assert.deepEqual([0,2,3,5,6,9].map(n=>E.shootingMode(n,false)),['listen','listen','listen','listen','listen-word','listen-word']);
for(let n=0;n<10;n++){assert.equal(E.shootingMode(n,true),'listen','Connected races use the same listening format throughout');}
let grids=0;for(const [w,h]of [[312,250],[320,400],[391,580],[768,750],[1000,520]])for(const n of [3,4]){const points=E.targetGrid(w,h,n);assert.equal(points.length,n);points.forEach(p=>{assert(p.size>=44);assert(p.x-p.size*.58>=0&&p.x+p.size*.58<=w);assert(p.y-p.size*.65>=0&&p.y+p.size*.80<=h);});grids++;}
let carnivalGrids=0;for(const [w,h]of [[180,155],[273,190],[320,290],[367,500],[600,450],[700,650]])for(const n of [3,4]){const area={x:200,y:60,w,h},points=E.carnivalGrid(area,n);const rects=points.map(p=>({x:p.x-p.size*.56,y:p.y-p.size*.60,w:p.size*1.12,h:p.size*1.3}));for(const r of rects){assert(r.x>=area.x&&r.y>=area.y);assert(r.x+r.w<=area.x+w+.01&&r.y+r.h<=area.y+h+.01);}for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];assert(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y));}carnivalGrids++;}
assert.equal(new Set(E.towerChoices(E.towerQuestion(['cat','','',1],0,false,()=>0),()=>0)).size,4,'Constant RNG must not hang choice generation');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n'),html=read('index.html'),base=cp.execFileSync('git',['show','02408fd:index.html'],{cwd:root,encoding:'utf8',maxBuffer:30e6}).replace(/\r\n/g,'\n');
function slice(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)}
for(const [a,b]of [['var Store=(function()','var who=null'],['var Learn=(function()','function renderDay('],['function growth(','var Store=(function()'],['function mq(R,kind,b,tb,n)','  function mqs('],['function vsPeers(','  function arc('],['/* WORD_ISLAND_V24_START */','/* WORD_ISLAND_V24_END */']])assert.equal(slice(html,a,b),slice(base,a,b),'Unrelated records/curriculum/network/Word Island code changed');
for(const p of ['assets/v25/english.js','assets/v25/integration-source.js'])new vm.Script(read(p),{filename:p});for(const [i,m]of [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].entries())if(m[1].trim())new vm.Script(m[1],{filename:'native-'+i});assert(html.includes(read('assets/v25/integration-source.js').trim()));
assert(html.includes(read('assets/english-premium-ui-source.js').trim()));
for(const p of cp.execFileSync('git',['ls-tree','-r','--name-only','02408fd','assets/v24'],{cwd:root,encoding:'utf8'}).trim().split('\n')){assert.equal(cp.execFileSync('git',['hash-object',p],{cwd:root,encoding:'utf8'}).trim(),cp.execFileSync('git',['rev-parse','02408fd:'+p],{cwd:root,encoding:'utf8'}).trim(),'Completed Word Island asset changed: '+p);}
console.log(JSON.stringify({towerPlans:questions,validatedLetters:letters,targetGrids:grids,carnivalGrids,checks:'progressive spelling, protected checkpoints, full decks, unique choices, composed target fields, classic race format, original persistence/curriculum/network and every Word Island asset unchanged'},null,2));

// Moving or hiding an entry must leave its id available to historical record readers.
const games=vm.runInNewContext(html.slice(html.indexOf('var GAMES=['),html.indexOf('/* 已下架的舊遊戲'))+';GAMES');
const ids=list=>Array.from(list,g=>g.id);
assert(!ids(games.filter(g=>!g.hide)).includes('meteor'));
assert(games.some(g=>g.id==='meteor'),'Historical meteor records retain their name');
assert.deepEqual(ids(games.filter(g=>g.casual)),['kart','msnake']);
for(const id of ['obby','tower','shoot','diner','mbond','mboss'])assert(games.some(g=>g.id===id&&!g.hide&&!g.casual));
console.log('PASS: learning / casual grouping and historical ids preserved.');
