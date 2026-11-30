/* Ground-space navigation. Actor coordinates always describe the centre of its feet.
 * All input modes use the same footprint check; jumping never disables it. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object') module.exports = api;
  else root.CommunityNav = api;
})(typeof window === 'object' ? window : this, function () {
  'use strict';
  const radius = 11, cell = 4, cols = 384, rows = 256;
  const roads = [
    // Library plaza and its open southern exit.
    [[121,214],[174,179],[255,160],[353,158],[447,171],[507,196],[539,226],[548,256],[522,283],[481,307],[430,330],[383,358],[339,390],[292,418],[263,399],[294,353],[235,324],[167,301],[122,271],[111,240]],
    // Left curved street, traced between planted borders.
    [[233,290],[357,310],[371,347],[319,382],[292,420],[326,465],[395,504],[438,551],[464,604],[483,655],[535,705],[568,756],[585,807],[634,864],[702,915],[665,1023],[459,1023],[422,934],[374,873],[319,830],[279,784],[259,731],[257,673],[252,613],[229,558],[191,515],[153,473],[135,428],[144,380],[180,330]],
    // Post-office plaza.
    [[1031,215],[1083,180],[1176,161],[1284,164],[1389,183],[1461,217],[1481,249],[1455,280],[1401,305],[1358,329],[1322,357],[1305,405],[1245,433],[1216,407],[1190,369],[1152,330],[1109,297],[1062,276],[1030,244]],
    // Right street: river bank is the inner boundary, houses the outer boundary.
    [[1305,287],[1420,290],[1442,340],[1430,389],[1444,438],[1466,486],[1476,535],[1450,593],[1403,653],[1347,710],[1280,773],[1232,838],[1190,906],[1138,1023],[997,1023],[1037,922],[1082,849],[1121,777],[1166,717],[1210,662],[1262,607],[1296,554],[1291,507],[1255,469],[1269,425],[1286,378],[1272,336]],
    // Front promenade, outside the park's ornamental railing.
    [[303,796],[486,786],[606,782],[1007,779],[1204,752],[1265,805],[1215,875],[1157,943],[1080,1023],[579,1023],[533,969],[450,906],[365,854]],
    // Park plaza. The railing polygons below close its north/south boundaries.
    [[546,730],[562,682],[611,643],[691,614],[790,603],[891,613],[980,644],[1041,686],[1075,733],[1061,785],[1011,827],[912,854],[802,862],[694,850],[607,820],[559,777]],
    // Actual bridge deck, not the river below its arch.
    [[1027,419],[1080,400],[1138,402],[1210,427],[1273,463],[1314,497],[1290,526],[1238,498],[1177,469],[1122,450],[1073,451],[1037,456]],
    // Open side entrances into the park, away from the front railing.
    [[479,702],[561,695],[587,724],[574,773],[507,791],[479,754]],
    [[1038,662],[1124,662],[1209,641],[1287,603],[1360,621],[1370,670],[1311,724],[1220,780],[1100,821],[1035,783],[1039,731]]
  ];
  roads.push([[292,88],[320,89],[351,111],[372,141],[384,166],[415,182],[421,207],[377,214],[340,181],[333,151],[316,128],[292,115]]);
  roads.push([[337,285],[496,267],[506,285],[488,308],[449,331],[401,354],[363,381],[328,363],[341,329]]);
  const trail = [[327,431],[426,447],[536,473],[650,489],[788,493],[902,477],[974,451],[1039,433]];
  const trailWidth = 56;
  const obstacles = [
    // Peripheral houses, front flower beds, and facility bases are solid.
    [[1405,290],[1535,260],[1535,650],[1450,590],[1422,490],[1409,420],[1415,360]],
    [[0,740],[268,740],[302,808],[385,854],[438,898],[518,950],[571,1023],[0,1023]],
    [[1140,950],[1220,870],[1380,780],[1535,760],[1535,1023],[1095,1023]],
    // Physical footprints of the three rendered facilities (including their steps).
    [[232,221],[424,221],[456,270],[441,295],[243,295],[220,266]],
    [[1124,221],[1328,221],[1354,267],[1334,296],[1127,296],[1109,263]],
    [[696,709],[891,709],[918,751],[902,783],[703,783],[680,751]],
    // Park back railing and its planted base.
    [[587,643],[658,607],[759,581],[851,579],[951,601],[1015,636],[1001,653],[941,627],[848,605],[763,607],[671,630],[608,657]],
    // Park front railing: never allow a straight walk through it from the spawn.
    [[640,808],[697,834],[805,852],[904,840],[987,813],[1040,788],[1053,811],[1006,846],[913,877],[804,889],[698,878],[630,851]]
  ];
  const water = [
    [[997,296],[1054,306],[1136,342],[1209,390],[1219,414],[1188,420],[1110,375],[1042,346],[987,327]],
    [[1127,482],[1178,487],[1239,520],[1231,564],[1178,601],[1118,616],[1073,601],[1091,579],[1138,571],[1172,551],[1168,526],[1130,513]]
  ];
  function polygon(x, y, points) {
    let inside = false;
    for (let i=0,j=points.length-1;i<points.length;j=i++) {
      const a=points[i],b=points[j];
      if ((a[1]>y)!==(b[1]>y) && x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
    }
    return inside;
  }
  function segmentDistance(x,y,a,b) {
    const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
    return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
  }
  function ground(x,y) {
    if(x<20||y<20||x>1516||y>1004) return false;
    const onRoad=roads.some(p=>polygon(x,y,p))||trail.some((p,i)=>i&&segmentDistance(x,y,trail[i-1],p)<trailWidth/2);
    return onRoad&&!obstacles.some(p=>polygon(x,y,p))&&(!water.some(p=>polygon(x,y,p))||polygon(x,y,roads[6]));
  }
  // A conservative distance field covers the whole foot disk, including tiny
  // gaps between adjoining road polygons. Four neighbouring samples are checked.
  const fieldStep=2,fw=769,fh=513,field=new Float32Array(fw*fh);
  for(let y=0;y<fh;y++)for(let x=0;x<fw;x++)field[y*fw+x]=ground(x*fieldStep,y*fieldStep)?100000:0;
  const diagonal=Math.SQRT2;
  for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
    const i=y*fw+x;let d=field[i];
    if(x)d=Math.min(d,field[i-1]+1);if(y)d=Math.min(d,field[i-fw]+1);
    if(x&&y)d=Math.min(d,field[i-fw-1]+diagonal);if(x+1<fw&&y)d=Math.min(d,field[i-fw+1]+diagonal);field[i]=d;
  }
  for(let y=fh-1;y>=0;y--)for(let x=fw-1;x>=0;x--){
    const i=y*fw+x;let d=field[i];
    if(x+1<fw)d=Math.min(d,field[i+1]+1);if(y+1<fh)d=Math.min(d,field[i+fw]+1);
    if(x+1<fw&&y+1<fh)d=Math.min(d,field[i+fw+1]+diagonal);if(x&&y+1<fh)d=Math.min(d,field[i+fw-1]+diagonal);field[i]=d;
  }
  let connected=null;
  function canStand(x,y,padding=0) {
    if(x<2||y<2||x>1532||y>1020)return false;
    if(connected&&!connected[Math.floor(y/cell)*cols+Math.floor(x/cell)])return false;
    const xx=Math.floor(x/fieldStep),yy=Math.floor(y/fieldStep),i=yy*fw+xx;
    const clearance=Math.min(field[i],field[i+1],field[i+fw],field[i+fw+1])*fieldStep;
    return clearance>radius+padding+2;
  }
  function move(start,dx,dy) {
    let x=start.x,y=start.y;const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/1));
    for(let i=0;i<steps;i++) {
      const a=dx/steps,b=dy/steps;
      if(canStand(x+a,y+b)){x+=a;y+=b;}
      else if(canStand(x+a,y))x+=a;
      else if(canStand(x,y+b))y+=b;
    }
    return {x,y};
  }
  // Build once. The grid is a routing aid; exact footprints still validate every step.
  const walk=new Uint8Array(cols*rows);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)walk[y*cols+x]=canStand(x*cell+cell/2,y*cell+cell/2,2)?1:0;
  const point=i=>({x:(i%cols)*cell+cell/2,y:Math.floor(i/cols)*cell+cell/2});
  function nearest(x,y) {
    let best=-1,d=Infinity;
    for(let i=0;i<walk.length;i++)if(walk[i]){const p=point(i),q=(p.x-x)**2+(p.y-y)**2;if(q<d){best=i;d=q;}}
    return best;
  }
  function project(x,y) {if(canStand(x,y))return {x,y};return point(nearest(x,y));}
  function gridLine(a,b) {
    if(!connected)return true;
    let x=Math.floor(a.x/cell),y=Math.floor(a.y/cell),ex=Math.floor(b.x/cell),ey=Math.floor(b.y/cell);
    const dx=b.x-a.x,dy=b.y-a.y,sx=Math.sign(dx),sy=Math.sign(dy),tx=dx?cell/Math.abs(dx):Infinity,ty=dy?cell/Math.abs(dy):Infinity;
    let mx=dx?((dx>0?(x+1)*cell:x*cell)-a.x)/dx:Infinity,my=dy?((dy>0?(y+1)*cell:y*cell)-a.y)/dy:Infinity;
    for(let count=0;count<cols+rows+2;count++){
      if(x<0||y<0||x>=cols||y>=rows||!connected[y*cols+x])return false;
      if(x===ex&&y===ey)return true;
      if(Math.abs(mx-my)<1e-10){if(!connected[y*cols+x+sx]||!connected[(y+sy)*cols+x])return false;x+=sx;y+=sy;mx+=tx;my+=ty;}
      else if(mx<my){x+=sx;mx+=tx;}else{y+=sy;my+=ty;}
    }
    return false;
  }
  function clear(a,b) {
    if(!gridLine(a,b))return false;
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/1));
    for(let i=0;i<=n;i++){const t=i/n,pad=i>2&&i<n-2?1:0;if(!canStand(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,pad))return false;}
    return true;
  }
  // Remove inaccessible pockets behind facilities. Saved positions are projected
  // back to this connected street network rather than loading into a dead end.
  const seed=nearest(800,950),reachable=new Uint8Array(walk.length),queue=[seed];reachable[seed]=1;
  for(let n=0;n<queue.length;n++){
    const u=queue[n],x=u%cols,y=Math.floor(u/cols);
    for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
      const xx=x+dx,yy=y+dy,v=yy*cols+xx;
      if(xx>=0&&xx<cols&&yy>=0&&yy<rows&&walk[v]&&!reachable[v]&&clear(point(u),point(v))){reachable[v]=1;queue.push(v);}
    }
  }
  for(let i=0;i<walk.length;i++)if(!reachable[i])walk[i]=0;
  connected=walk;
  function findPath(start,target) {
    const a=nearest(start.x,start.y),b=nearest(target.x,target.y);
    const goal=canStand(target.x,target.y)?target:point(b);
    if(clear(start,goal))return [goal];
    const score=new Float64Array(walk.length).fill(Infinity),prev=new Int32Array(walk.length).fill(-1),closed=new Uint8Array(walk.length);
    // Binary min heap avoids scanning the whole open set on each pointer tap.
    const heap=[];function push(i,f){let n=heap.length;heap.push({i,f});while(n){const p=(n-1)>>1;if(heap[p].f<=f)break;heap[n]=heap[p];n=p;}heap[n]={i,f};}
    function pop(){const out=heap[0],tail=heap.pop();if(heap.length){let n=0;while(n*2+1<heap.length){let c=n*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=tail.f)break;heap[n]=heap[c];n=c;}heap[n]=tail;}return out.i;}
    const end=point(b),heuristic=i=>{const p=point(i);return Math.hypot(p.x-end.x,p.y-end.y)};
    score[a]=0;push(a,heuristic(a));
    while(heap.length){const u=pop();if(closed[u])continue;closed[u]=1;if(u===b)break;
      const ux=u%cols,uy=Math.floor(u/cols);
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;const x=ux+dx,y=uy+dy,v=y*cols+x;
        if(x<0||x>=cols||y<0||y>=rows||!walk[v]||closed[v])continue;
        if(dx&&dy&&(!walk[uy*cols+x]||!walk[y*cols+ux]))continue;
        if(!clear(point(u),point(v)))continue;
        const g=score[u]+Math.hypot(dx,dy)*cell;
        if(g<score[v]){score[v]=g;prev[v]=u;push(v,g+heuristic(v));}
      }
    }
    if(!closed[b])return [];
    const route=[];for(let i=b;i!==-1;i=prev[i])route.unshift(point(i));
    route.push(goal);const smooth=[];let at=start;
    for(let i=0;i<route.length;){let j=i;while(j+1<route.length&&clear(at,route[j+1]))j++;if(!clear(at,route[j]))return [];smooth.push(route[j]);at=route[j];i=j+1;}
    return smooth;
  }
  return {radius,roads,trail,trailWidth,obstacles,water,ground,canStand,move,project,clear,findPath,cell,cols,rows,walk,point};
});
