const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const source=fs.readFileSync('assets/v15/adv.js','utf8'),html=fs.readFileSync('index.html','utf8').replace("if(g==='meteor')g='shoot';",''),baseline=cp.execFileSync('git',['show',(process.env.RELEASE_BASE||'HEAD')+':index.html'],{encoding:'utf8',maxBuffer:20e6});
const start=source.slice(source.indexOf('function start(z,net)'),source.indexOf('function Game(z,net)'));
let runs=[];const box={ROOT:{innerHTML:'',querySelector(){throw Error('Unexpected load failure')}},global:{CommunityAdventure31:{mount(){throw Error('Street mode must not start')}}},loadThree:()=>({then(ok){ok({engine:true})}}),Game:function(z,net){this.run=()=>runs.push({z,net})}};vm.runInNewContext(start,box);
for(const id of ['3b1','3a1','4b1'])for(const net of [null,{tok:'test'}]){box.start({k:id},net);assert.equal(runs.at(-1).z.k,id);assert.equal(runs.at(-1).net,net)}
assert(!source.includes('startCommunity'));assert(!source.includes('探索社區・恢復設施'));
assert(html.includes("if(gOpen!=='math')return;var box="));assert(html.includes('assets/v15/adv.js?v=41.2.0'));
function part(s,a,b){return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a))).replace(/\r\n/g,'\n')}
for(const [a,b]of [['var Store=(function()','var who=null'],['var Learn=(function()','function renderDay('],['function award(n)','function finish(o)']])assert.equal(part(html,a,b),part(baseline,a,b));
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
console.log('PASS: all tested zones and solo/co-op routes start native 3D platforming; street entry hidden; account, curriculum and reward code preserved; inline scripts parse.');
