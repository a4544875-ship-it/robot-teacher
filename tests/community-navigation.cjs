const assert=require('node:assert/strict'),N=require('../assets/v30/community-nav'),K=require('../assets/v29/community-core');
const destinations=[K.fresh(),...K.items,...K.places.map(p=>({x:p.ex,y:p.ey}))];
for(const p of destinations)assert.ok(N.canStand(p.x,p.y),'Valid destination '+JSON.stringify(p));
let routes=0,samples=0;
for(const a of destinations)for(const b of destinations){const r=N.findPath(a,b);assert.ok(r.length);let at=a;for(const p of r){assert.ok(N.clear(at,p));for(let f=0;f<=1;f+=.01){assert.ok(N.canStand(at.x+(p.x-at.x)*f,at.y+(p.y-at.y)*f));samples++}at=p;}assert.ok(Math.hypot(at.x-b.x,at.y-b.y)<.1);routes++;}
for(const p of [[820,360],[1130,350],[1190,550],[340,270],[1230,260],[800,750],[800,875],[800,590],[100,700]])assert.equal(N.canStand(...p),false,'Forbidden '+p);
assert.ok(N.canStand(1130,426),'Actual bridge deck');
assert.ok(!N.clear({x:800,y:950},{x:800,y:814}),'Park front railing forces detour');
assert.ok(N.findPath({x:800,y:950},{x:800,y:814}).length>2);
// Check every walkable grid cell against large displacements in all directions.
let movements=0;for(let i=0;i<N.walk.length;i++)if(N.walk[i]){const p=N.point(i);for(const [dx,dy]of [[100,0],[-100,0],[0,100],[0,-100],[70,70],[-70,-70]]){const q=N.move(p,dx,dy);assert.ok(N.canStand(q.x,q.y));movements++;}}
// All navigation cells must belong to the same connected network.
const start=N.walk.findIndex(Boolean),queue=[start],seen=new Set(queue);for(let n=0;n<queue.length;n++){const i=queue[n],x=i%N.cols,y=Math.floor(i/N.cols);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,j=yy*N.cols+xx;if(xx>=0&&xx<N.cols&&yy>=0&&yy<N.rows&&N.walk[j]&&!seen.has(j)&&N.clear(N.point(i),N.point(j))){seen.add(j);queue.push(j)}}}
const total=N.walk.reduce((a,b)=>a+b,0);assert.equal(seen.size,total,'No disconnected traps');
console.log(JSON.stringify({routes,pathSamples:samples,collisionMovements:movements,connectedWalkCells:total,passed:true}));

let followed=0;
for(const a of destinations)for(const b of destinations){let at={x:a.x,y:a.y},steps=0;for(const target of N.findPath(at,b)){while(Math.hypot(target.x-at.x,target.y-at.y)>.05&&steps<2000){const len=Math.hypot(target.x-at.x,target.y-at.y),step=Math.min(52.5,len);at=N.move(at,(target.x-at.x)/len*step,(target.y-at.y)/len*step);assert.ok(N.canStand(at.x,at.y));steps++;}assert.ok(steps<2000,'Follower stuck');}assert.ok(Math.hypot(at.x-b.x,at.y-b.y)<.1);followed++;}
let at={x:780,y:490},length=0;for(const p of N.findPath(at,{x:1350,y:515})){length+=Math.hypot(p.x-at.x,p.y-at.y);at=p;}assert.ok(length<700,'Bridge crossing must not detour round the park');console.log(JSON.stringify({runtimeFollowerRoutes:followed,bridgeRouteLength:length,passed:true}));

const highlighted=[[350,140],[420,195],[500,250],[430,315],[1060,225],[1210,330],[1260,370],[1080,430],[1140,435],[1210,465],[1280,500],[650,900],[800,915],[1000,890],[500,880],[1110,680],[1180,670],[1130,730],[590,830]];
for(const [x,y]of highlighted){assert.ok(N.canStand(x,y),'Highlighted paved area '+x+','+y);let at=K.fresh();const r=N.findPath(at,{x,y});assert.ok(r.length);for(const p of r){let count=0;while(Math.hypot(p.x-at.x,p.y-at.y)>.05&&count++<2000){const d=Math.hypot(p.x-at.x,p.y-at.y),step=Math.min(52.5,d);at=N.move(at,(p.x-at.x)/d*step,(p.y-at.y)/d*step);}assert.ok(count<2000);}assert.ok(Math.hypot(at.x-x,at.y-y)<.1);}
console.log(JSON.stringify({highlightedPavementDestinations:highlighted.length,passed:true}));
