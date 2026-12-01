const assert=require('node:assert/strict'),K=require('../assets/v33/missions');
let answers=0;
for(let level=0;level<3;level++){
 let s=K.fresh(level);
 assert.equal(K.solve(s,'library','故事').ok,false,'Cannot answer without finding supplies');
 for(const place of K.places){
  assert(K.act(s,'pick',place.item).ok);
  assert.equal(K.act(s,'use',place.id).task,true,'Delivery alone must not restore the building');
  assert.equal(s.restored.includes(place.id),false);
  assert.equal(K.solve(s,place.id,'not-a-valid-answer').ok,false);
  const startMiss=s.miss;
  while(!K.taskDone(s,place.id)){
   const value=place.id==='library'?K.bookPlan(s).find(b=>!s.work.library.includes(b.id)).category:place.id==='post-office'?K.mailPlan(s)[s.work.mail.length]:K.parkPlan(s).find(f=>!s.work.park.includes(f.id)).slot;
   assert(K.solve(s,place.id,value).ok);answers++;
   s=K.restore(JSON.parse(JSON.stringify(s)));
   assert.equal(s.miss,startMiss,'Restoring a correct answer must not count as a mistake');
  }
  assert.equal(K.solve(s,place.id,'duplicate').complete,true);
  assert.equal(K.act(s,'use',place.id).build,true);
  assert.equal(K.act(s,'pick',place.item).ok,false);
  s=K.restore(JSON.parse(JSON.stringify(s)));
 }
 assert.equal(s.done,true);assert.equal(s.restored.length,3);
 assert.equal(K.solve(s,'library','故事').ok,false);
 assert.equal(K.restore(s).done,true);
}
const corrupt=K.restore({v:33,level:99,x:NaN,y:Infinity,done:true,restored:['library','library','post-office','park-pavilion'],work:{library:['fake'],mail:['park-pavilion','library'],park:['fake']}});
assert.equal(corrupt.done,false);assert.deepEqual(corrupt.restored,[]);assert.deepEqual(corrupt.work.mail,[]);assert(Number.isFinite(corrupt.x));
for(const w of [null,{}, {library:'rabbit',mail:{},park:7}])assert.doesNotThrow(()=>K.restore({v:33,work:w}));
let s=K.fresh();K.act(s,'pick','repair-kit');const wrong=K.solve(s,'park-pavilion','path');assert(!wrong.ok);assert(wrong.text.includes('輪椅'));assert.equal(s.work.park.length,0);
assert.equal(K.restore({v:29,done:true,restored:['library','post-office','park-pavilion']}).done,false,'Pilot never migrates or reinterprets live saves');
console.log(JSON.stringify({levels:3,correctAnswers:answers,checks:'supply gates, substantive tasks before repair, mid-task recovery, invalid answers, accessible paths, no premature completion, separate save versions',passed:true}));

for(let level=0;level<3;level++){const a=K.fresh(level,0),b=K.fresh(level,1);assert.notDeepEqual(K.bookPlan(a).map(b=>b.id),K.bookPlan(b).map(b=>b.id));assert.notDeepEqual(K.mailPlan(a),K.mailPlan(b));assert.equal(K.restore(b).variant,1);}
console.log('PASS: replay variation survives saved progress.');

const N=require('../assets/v30/community-nav');for(const [x,y]of [[710,760],[900,785],[880,700]])assert.equal(N.canStand(x,y),false,'Furnishings stay outside walkable roads');
