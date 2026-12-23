const assert=require('node:assert/strict'),fs=require('node:fs');
const L=require('../assets/v24/layout.js');
const bounds={x:0,y:0,w:844,h:390};
// Static screen projection: unrelated moving obstacles never relocate a name.
const expected={x:370,y:180,w:100,h:44};
assert.deepEqual(L.anchor(420,224,100,44,bounds,[]),expected);
for(let x=0;x<250;x+=7)assert.deepEqual(L.anchor(420,224,100,44,bounds,[{x,y:40,w:90,h:60}]),expected);
// A moving camera moves label and object by exactly the same amount.
for(const [dx,dy]of [[10,0],[-30,12],[70,-50]]){const r=L.anchor(420+dx,224+dy,100,44,bounds,[]);assert.equal(r.x-expected.x,dx);assert.equal(r.y-expected.y,dy);}
assert.equal(L.anchor(420,224,100,44,bounds,[expected]),null,'Covered labels hide instead of jumping to a different object');
assert.equal(L.anchor(5,224,100,44,bounds,[]),null,'Offscreen labels are not pinned to screen edges');
const s=fs.readFileSync('assets/v24/game.js','utf8'),a=s.slice(s.indexOf('  function updateMarkers(){'),s.indexOf('  function updateWorld'));
assert(!/\.sort\(|Layout\.place|player\.(?:x|z)|Math\.hypot/.test(a),'Player position cannot reorder or relocate labels');
assert(a.includes("o.marker.style.left=x+'px'"));assert(a.includes("o.marker.style.top=y+'px'"));
assert(s.includes("$('.mission').appendChild($('#toast'))"));assert(s.includes("missionFooter.appendChild($('.context-info'))"));
assert(s.includes("const taskBottom=$('.mission-footer').getBoundingClientRect().bottom"),'Transient text must not reframe the camera');
console.log('PASS: anchored labels never reflow or pin to edges; camera motion preserves object alignment; messages and hints stay in the task panel.');
