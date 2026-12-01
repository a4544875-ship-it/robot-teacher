const assert=require('node:assert/strict'),K=require('../assets/v36/circuit'),Science=require('../assets/v26/science-core');
const ports=['bp','bm','la','lb'],edges=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edges.push([ports[i],ports[j]]);
let cases=0;for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++)for(const reversed of [false,true])for(const closed of [false,true])for(let orientation=0;orientation<4;orientation++){
 const links=[orientation&1?edges[i].slice().reverse():edges[i],orientation&2?edges[j].slice().reverse():edges[j]],r=K.analyze(links,closed,reversed);assert.equal(r.lit,Science.connected(links,closed),JSON.stringify({links,closed,reversed,r}));
 if(r.lit){assert.equal(r.wires[0][0],reversed?'bm':'bp');assert.equal(r.wires[1][1],reversed?'bp':'bm');assert.notEqual(r.bulb[0],r.bulb[1]);}cases++;
}
assert.equal(K.analyze([['bp','la']]).type,'open');assert(K.analyze([['bp','la']]).text.includes('電池負極'));
assert.equal(K.analyze([['bp','la'],['bm','lb']],false).type,'switch');
assert.equal(K.analyze([['bp','la'],['bm','la']]).type,'short');
assert.equal(K.analyze([['bp','bm']]).type,'short');
assert(K.analyze([['bp','la'],['bm','la']],false).text.includes('接通後會形成短路'));
assert.equal(K.analyze([['bp','xx']]).type,'invalid');
assert.equal(K.analyze([['bp','bp']]).type,'invalid');
assert.equal(K.label('bm',true),'電池正極');
const history=[],links=[['bp','la'],['bm','lb']];K.record(history,links,false,false);K.record(history,links.map(l=>l.slice().reverse()),false,false);assert.equal(history.length,1,'Identical physical wiring is deduplicated');K.record(history,links,true,false);assert.equal(history.length,2);assert.equal(history[1].lit,true);links[0][0]='la';assert.equal(history[0].connections[0],'電池正極 → 燈泡接點 A','Observations must be independent snapshots');
for(let i=0;i<12;i++)K.record(history,[['bp','la']],!!(i%2),false);assert.equal(history.length,8);
K.record(history,[['bp','bm']],true,false,true);assert(history.at(-1).blocked);assert(history.at(-1).description.startsWith('接法未執行'));
console.log(JSON.stringify({circuitConfigurations:cases,checks:'native correctness parity, both bulb orientations, reversed battery labels and flow, open switch, missing terminals, short circuits, independent and bounded observation history',passed:true}));
