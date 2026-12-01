const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),K=require('../assets/v35/diner-learning');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),foods=vm.runInNewContext('('+html.match(/var DN_F=(\{[\s\S]*?\});/)[1]+')');
const order=(need,tray)=>({need,tray});
assert(K.assess(order({ra:2},['ra','ra']),foods).ok);
assert.equal(K.assess(order({ra:2},['ga','ga']),foods).issue,'color');
assert.equal(K.assess(order({ra:2},['ra','ga']),foods).issue,'color');
assert.equal(K.assess(order({ra:2},['ra']),foods).issue,'quantity');
assert.equal(K.assess(order({ra:2},['ra','ra','ra']),foods).issue,'quantity');
assert.equal(K.assess(order({ra:2},['banana','banana']),foods).issue,'kind');
assert.equal(K.assess(order({ra:1,banana:1},['ra']),foods).issue,'kind');
assert.equal(K.assess(order({ra:1},['ra','potion']),foods).issue,'kind');
assert(K.assess(order({burger:1,juice:1},['juice','burger']),foods).ok,'Tray order does not matter');
assert.equal(K.assess(order({burger:1},['unknown']),foods).issue,'kind');
const source=fs.readFileSync(require('node:path').join(__dirname,'../assets/english-premium-v3-source.js'),'utf8').trim();assert(html.includes(source),'Native diner source and its embedded copy must match');
new vm.Script(source);console.log('PASS: food kind, quantity and colour diagnosis, mixed dishes, unknown foods and native-source parity.');

assert.deepEqual(K.assess(order({ra:1,banana:1},['ra']),foods).words,['banana']);
assert.deepEqual(K.assess(order({ra:1},['ra','potion']),foods).words,[]);
assert(!source.includes('id="v3DinerClassic"'),'Duplicate practice entry is removed; underlying legacy implementation remains available');
