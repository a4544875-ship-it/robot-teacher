const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const K=require('../assets/v28/snack-core.js');
let combinations=0,validPlans=0;
for(let d=0;d<3;d++){
 const s=K.scenario(d);
 for(const event of d===2?[false,true]:[false]){
  let cheapest=Infinity,solutions=0;
  for(let a=0;a<=s.shops[0].stock;a++)for(let b=0;b<=s.shops[1].stock;b++)for(let c=0;c<=s.shops[2].stock;c++){
   const t=K.fresh(d);t.event=event;t.cart={pine:a,river:b,fox:c};const e=K.evaluate(s,t);combinations++;
   if(e.valid){solutions++;validPlans++;assert(!c,'Expired food must never pass');assert(e.cost<=s.budget&&e.servings>=e.need);cheapest=Math.min(cheapest,e.cost);}
   if(c)assert(e.issues.some(i=>i.key==='expiry'));
  }
  assert(solutions>0,'Every difficulty and changed requirement must have a solution');
  assert.equal(K.optimal(s,{event}),cheapest);
 }
}
assert.equal(K.scenario(1.8).difficulty,1);
const easy=K.scenario(0),t=K.fresh();assert.equal(K.submit(easy,t).kind,'adjust');
assert(!K.setQuantity(easy,t,'river',5));assert(!K.setQuantity(easy,t,'river',1.5));assert(!K.setQuantity(easy,t,'invalid',1));
K.setQuantity(easy,t,'river',2);assert.equal(K.submit(easy,t).kind,'checkout');t.receipt=true;assert(K.finish(easy,t));assert.equal(K.evaluate(easy,t).stars,3);assert.equal(K.submit(easy,t).kind,'done');assert(!K.setQuantity(easy,t,'river',0));assert(K.restore(t).done);
const dear=K.fresh();K.setQuantity(easy,dear,'pine',1);dear.receipt=true;assert.equal(K.evaluate(easy,dear).stars,2,'Valid alternative purchase still succeeds');
const expert=K.scenario(2),h=K.fresh(2);K.setQuantity(expert,h,'pine',1);K.setQuantity(expert,h,'river',1);assert(!K.finish(expert,h));assert.equal(K.submit(expert,h).kind,'event');assert.equal(K.target(expert,h),12);assert.equal(K.submit(expert,h).kind,'adjust');K.setQuantity(expert,h,'pine',0);K.setQuantity(expert,h,'river',3);assert.equal(K.submit(expert,h).kind,'checkout');assert(K.finish(expert,h));assert.equal(K.evaluate(expert,h).cost,126);
const dirty=K.restore({version:28,difficulty:0,cart:{pine:100,river:-1,fox:'4'},seen:['bad','river','river'],done:true});assert.deepEqual(dirty.cart,{pine:0,river:0,fox:0});assert.deepEqual(dirty.seen,['river']);assert(!dirty.done);assert.equal(K.restore({version:28,difficulty:99}),null);
for(const f of ['snack-core.js','snack-mission.js'])new vm.Script(fs.readFileSync(path.join(__dirname,'../assets/v28',f),'utf8'));
const ui=fs.readFileSync(path.join(__dirname,'../assets/v28/snack-mission.js'),'utf8');assert(!/Store\.|fetch\(|firebase|finishGame|\.award\(/.test(ui),'Pilot must not change native or cloud records');
const preview=fs.readFileSync(path.join(__dirname,'../preview-v28.html'),'utf8');assert(!/sw\.js|firebase|Store\./.test(preview));
const report={combinations,validPlans,difficulties:3,incident:true,alternativePlans:true,expiredFoodRejected:true,invalidStorageSanitized:true,nativeWrites:false};console.log(JSON.stringify(report,null,2));
if(process.env.SNACK28_REPORT)fs.writeFileSync(process.env.SNACK28_REPORT,JSON.stringify(report,null,2));
