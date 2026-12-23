const fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n'),html=read('index.html'),old=cp.execFileSync('git',['show',(process.env.RELEASE_BASE||'HEAD')+':index.html'],{encoding:'utf8',maxBuffer:30e6}).replace(/\r\n/g,'\n');
function learn(s){return s.slice(s.indexOf('var Learn=(function()'),s.indexOf('/* ---- 今日任務卡',s.indexOf('var Learn=(function()')));}
assert.equal(learn(html).replace("if(g==='meteor')g='shoot';",''),learn(old),'Only the retired-game task alias may change learning code');
const games=[...html.matchAll(/\{id:'([^']+)'[^\n]*?zh:'([^']+)'/g)].map(m=>({id:m[1],ico:'',zh:m[2]}));
function load(s){const box={GAMES:games,STN:[{id:'sound',on:true}],PGX:{grade:()=>3}};vm.createContext(box);vm.runInContext(learn(s),box);return box.Learn;}
const before=load(old),after=load(html);let replacements=0,days=0;
for(const id of ['de','ren','leo','test-child'])for(let n=0;n<365;n++){
 const d=new Date(Date.UTC(2026,11,23+n)).toISOString().slice(0,10),a=JSON.parse(JSON.stringify(before.quests(id,d))),b=JSON.parse(JSON.stringify(after.quests(id,d)));
 a.forEach(q=>{if(q.g==='meteor'){q.g='shoot';q.txt='玩一局  '+games.find(g=>g.id==='shoot').zh;replacements++;}});
 assert.deepEqual(b,a,'Task order, targets and quantities must otherwise remain identical');assert(!b.some(q=>q.g==='meteor'));days++;
}
assert(replacements>0);
const Budget=require('../assets/v41/frame-budget.js'),budget=new Budget(1.5);let now=1,changes=[];
for(let i=0;i<450;i++){now+=50;const ratio=budget.sample(now,true);if(ratio!==null)changes.push(ratio);}
assert.deepEqual(changes,[1.25,1]);assert.equal(budget.ratio,1);budget.sample(now,false);assert.equal(budget.frames,0);
const smooth=new Budget(1.5);for(let i=0;i<1800;i++)assert.equal(smooth.sample(i*16.67,true),null);assert.equal(smooth.ratio,1.5);
const lion=read('assets/v41/lion-source.js');assert(!/Store\.|C\.(?:award|finish)|g\.(?:boxes|occ)\.push|P\.(?:x|y|z|vx|vy|vz|on|jumps)\s*=/.test(lion));
assert.equal(read('assets/v24/core.js'),cp.execFileSync('git',['show','HEAD:assets/v24/core.js'],{encoding:'utf8'}).replace(/\r\n/g,'\n'),'Adventure Island rules and difficulty are retained');
for(const f of ['assets/v41/frame-budget.js','assets/v41/lion-source.js','assets/v24/game.js','assets/v24/avatars.js','sw.js'])new vm.Script(read(f));
console.log(JSON.stringify({dailyTaskDays:days,replacements,taskOrderAndRewards:'retained',slowFrameRatios:changes,stableFrames:'unchanged',adventureRules:'byte-identical',lionPhysics:'no writes'},null,2));
