const assert=require('node:assert/strict'),K=require('../assets/v29/community-core.js');
for(const raw of [null,{}, {v:29,restored:{}}, {v:29,restored:['library','library','bad'],carry:'book',x:NaN,y:Infinity}]){const s=K.restore(raw);assert.ok(Array.isArray(s.restored));assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.y));assert.equal(new Set(s.restored).size,s.restored.length)}
let s=K.fresh();assert.equal(K.act(s,'use','library').ok,false);assert.equal(K.act(s,'pick','book').ok,true);assert.equal(K.act(s,'pick','parcel').ok,false);assert.equal(K.act(s,'use','post-office').ok,false);assert.equal(s.carry,'book');assert.equal(K.act(s,'use','library').ok,true);assert.equal(K.act(s,'pick','book').ok,false);
for(const p of K.places.slice(1)){assert.ok(K.act(s,'pick',p.item).ok);assert.ok(K.act(s,'use',p.id).build);s=K.restore(JSON.parse(JSON.stringify(s)))}
assert.equal(K.act(s,'use','park-pavilion').ok,false);assert.equal(s.round,0);for(const p of K.places)assert.ok(K.act(s,'use',p.id).magic);assert.ok(s.done);assert.equal(K.act(s,'use','library').ok,false);assert.ok(K.restore(JSON.parse(JSON.stringify(s))).done);assert.equal(K.fresh().done,false);console.log('PASS: wrong destinations, carry limits, duplicate rewards, save recovery, challenge order and completion.');

assert.equal(K.restore({v:29,x:350,y:140}).y,140,'Upper staircase position must survive reload');
