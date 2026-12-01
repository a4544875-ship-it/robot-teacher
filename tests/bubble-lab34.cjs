const assert=require('node:assert/strict'),K=require('../assets/v34/bubble-core');
let rounds=0,answers=0;
function select(s,values){const q=K.question(s),used=new Set();s.selected=values.map(v=>{const i=q.values.findIndex((n,i)=>n===v&&!used.has(i));assert(i>=0);used.add(i);return i;});}
for(const grade of [2,3,4])for(let level=0;level<3;level++)for(let variant=0;variant<8;variant++){
 let s=K.fresh(level,grade,variant);
 for(let stage=0;stage<3;stage++){
  const q=K.question(s),all=K.solutions(q);assert(all.length>=q.need,JSON.stringify({grade,level,variant,stage,q,all}));
  assert.equal(new Set(all.map(K.key)).size,all.length);if(grade===2)assert.equal(q.op,'add');
  for(const pair of all.slice(0,q.need)){
   select(s,pair);assert.equal(K.submit(s).type,'correct');answers++;
   if(s.rounds[stage].length<q.need){select(s,pair.slice().reverse());assert.equal(K.submit(s).type,'duplicate');assert.equal(s.rounds[stage].length,all.slice(0,q.need).indexOf(pair)+1);}
  }
  assert.equal(K.submit(s).type,'complete');assert(K.advance(s));s=K.restore(JSON.parse(JSON.stringify(s)));assert.equal(s.stage,stage+1);rounds++;
 }
 assert(s.done);assert.equal(K.submit(s).type,'finished');
}
let s=K.fresh(1);select(s,[7,9]);assert.equal(K.submit(s).type,'wrong','Even-only restriction applies even when sum matches');assert.equal(s.wrong,1);
s=K.fresh(1);s.rounds[0]=K.solutions(K.question(s)).slice(0,3);K.advance(s);select(s,[10,10]);assert.equal(K.submit(s).type,'wrong','Different-number condition applies to duplicate bubbles');
s=K.fresh();K.choose(s,0);K.choose(s,0);assert.deepEqual(s.selected,[]);assert.equal(K.submit(s).type,'incomplete');assert.equal(s.wrong,0);
const hint=K.hint(s);assert.equal(hint.indices.length,0);assert.equal(K.hint(s).indices.length,1);assert.equal(s.rounds[0].length,0,'Hints do not create solutions');
s=K.restore({v:34,level:0,stage:3,done:true,rounds:[[[1,9],[9,1],[99,-89]],[[2,10]],[[3,17]]],selected:[0,0,8,'1'],wrong:-2});assert.equal(s.stage,0);assert.equal(s.done,false);assert.equal(s.rounds[0].length,1);assert.deepEqual(s.rounds[1],[]);assert.deepEqual(s.selected,[]);assert.equal(s.wrong,0);
for(const raw of [null,{}, {v:34,rounds:{}},{v:34,rounds:[null,'bad',7]}, {v:34,level:Infinity,grade:NaN}])assert.doesNotThrow(()=>K.restore(raw));
console.log(JSON.stringify({rounds,answers,checks:'all plans solvable, three grades, duplicate/commutative solutions, number stock, constraints, stage completion, corrupt-save recovery, hints do not award progress',passed:true}));

let completed=K.fresh();completed.rounds[0]=K.solutions(K.question(completed)).slice(0,2);completed.hints=2;completed.selected=[0,1];let resumed=K.restore(completed);assert.equal(resumed.stage,1);assert.equal(resumed.hints,0);assert.deepEqual(resumed.selected,[]);
let sameBubble=K.fresh();sameBubble.rounds[0]=K.solutions(K.question(sameBubble)).slice(0,2);K.advance(sameBubble);const six=K.question(sameBubble).values.indexOf(6);sameBubble.selected=[six,six];assert.equal(K.submit(sameBubble).type,'incomplete');
