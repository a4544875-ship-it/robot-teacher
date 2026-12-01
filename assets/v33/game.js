/* Community pilot: shared ground collision, textured character rig and atomic animated interactions. */
(() => {
  'use strict';
  const K=CommunityMissions33,N=CommunityNav,$=s=>document.querySelector(s);
  const canvas=$('canvas'),ctx=canvas.getContext('2d'),stage=$('#stage'),panel=$('#panel');
  const host=window.frameElement&&window.frameElement.__communityHost||null;
  if(location.pathname.indexOf('/games/lion-community/')!==-1&&!host){document.querySelector('#app').innerHTML='<header><h1>請從社會遊戲樂園進入</h1></header><p style="padding:24px"><a style="color:white" href="./">回遊戲首頁選擇帳號</a></p>';return;}
  const key=(window.frameElement&&window.frameElement.__explorationConfig||{}).storageKey||document.body.dataset.storageKey||'lion-community33-pilot',reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let s;try{s=K.restore(host?host.load():JSON.parse(localStorage.getItem(key)))}catch(e){if(host){if(host.failure)host.failure(e.message);$('#goal b').textContent=e.message;$('#act').disabled=true;if($('#exit'))$('#exit').onclick=host.exit;return;}s=K.fresh()}
  Object.assign(s,N.project(s.x,s.y));
  const art={},files=['community-world','library','post-office','park-pavilion','mist-monster','book','parcel','repair-kit'];
  let rig,ready=false,paused=true,last=0,time=0,saveClock=0,noticeUntil=4,jumping=0;
  let move={x:0,y:0},route=null,routeName='',particles=[],near=null,keys={},action=null,finishAt=0;
  let W=0,H=0,scale=1,camera={x:0,y:0},facing='down',walking=false,cycle=0,stepClock=0,blockedMark=null;
  const builds={};let safeHead=96;
  function setText(e,t){if(e.textContent!==t){e.textContent=t;return true}return false}
  function measureHud(){safeHead=$('#goal').offsetTop+$('#goal').offsetHeight+12}
  function save(force=false){try{if(host)host.save(s,force);else localStorage.setItem(key,JSON.stringify(s));return true;}catch(e){if(host)paused=true;toast(host?e.message:'這個瀏覽器暫時無法保存進度。',8);return false;}}
  function toast(t,seconds=3){$('#notice').textContent=t;noticeUntil=time+seconds;$('#notice').hidden=false}
  function show(html){
    panel.classList.remove('mission-panel');paused=true;keys={};move={x:0,y:0};walking=false;if(panel.open)panel.close();panel.innerHTML=html;panel.showModal();
    panel.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{panel.close();paused=false;last=0});
  }
  function intro(){
    const canChoose=!s.carry&&!s.restored.length&&!Object.values(s.work).some(a=>a.length);
    show('<img src="assets/v29/community-world.webp" alt="社區街道"><h2>讓家鄉重新熱鬧起來！</h2><p>找回物品，前往設施，親手整理書架、核對配送地址、配置公園。每一處都需要不同的本領。</p><p class="hint">沿道路移動，靠近門口按右下角互動。任務中會暫停行走；隨時可回街道，完成數會保留。</p>'+(canChoose?'<div class="difficulty" aria-label="選擇任務難度">'+['入門','進階','挑戰'].map((n,i)=>'<button data-level="'+i+'" aria-pressed="'+(s.level===i)+'">'+n+'</button>').join('')+'<p id="levelHelp" class="hint"></p>':'<p class="hint">目前難度：'+['入門','進階','挑戰'][s.level]+'</p>')+'<p class="hint">延伸練習的進度保存在本機，與正式積分分開。</p><button data-close class="primary">'+(canChoose?'開始冒險':'繼續冒險')+'</button>');
    if(canChoose){const help=()=>$('#levelHelp').textContent=['3 本書、2 件配送、2 項公園配置；配送提供地點名稱。','4 本書、3 件配送、3 項公園配置；靠完整地址找地點。','5 本書、3 件配送、3 項公園配置；依完整清單順序配送，不再逐件提示地址。'][s.level];help();panel.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{s.level=+b.dataset.level;save();panel.querySelectorAll('[data-level]').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));help()});}
  }
  function finish(){
    finishAt=0;let receipt=null;if(host){try{receipt=host.finish(s);}catch(e){show('<h2>成果尚未確認</h2><p>'+e.message+'</p><button data-close>回到街道</button>');return;}}
    const rewards=receipt?(receipt.status==='complete'?'<p class="hint">過關成果已記錄<br>'+('★'.repeat(receipt.stars||0))+'<br>經驗 +'+(+receipt.xp||0)+' · 家鄉幣 +'+(+receipt.coins||0)+' · 社會分 +'+(+receipt.social||0)+'</p>':receipt.status==='pending'?'<p class="hint">成果已保留，獎勵尚待確認；不會重複發放。</p>':'<p class="hint">體驗完成！取得本單元的家鄉徽章後，可挑戰正式過關獎勵。</p>'):'<p class="hint">學習主題：公共設施用途、書籍分類、地址辨識與公共空間通行。本次不計正式積分。</p>';
    show('<h2>社區重新開放了！</h2><p>你完成了書籍分類、地址核對與公園配置，三處設施重新開放！</p><p>✓ 圖書館：依書籍內容分類，方便大家找書<br>✓ 郵局：核對路名與門牌，正確配送<br>✓ 公園：依用途配置，保留公共通道</p>'+rewards+'<div class="choices"><button id="again">再探索一次</button><button data-close>看看修復成果</button></div>');
    $('#again').onclick=()=>{try{s=host?K.restore(host.restart()):K.fresh(s.level,(s.variant+1)%1000);}catch(e){let error=panel.querySelector('[role=alert]');if(!error){error=document.createElement('p');error.setAttribute('role','alert');panel.appendChild(error)}error.textContent=e.message;return;}Object.assign(s,N.project(s.x,s.y));route=null;action=null;jumping=0;particles=[];Object.keys(builds).forEach(k=>delete builds[k]);save();panel.close();paused=false;last=0;updateHud();intro()};
  }
  function resize(){
    const r=stage.getBoundingClientRect();W=r.width;H=r.height;const d=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);
    scale=Math.max(H/1024,W/1536,W<650?.95:Math.min(1.1,Math.max(.85,W/1100)));measureHud();
  }
  function sprite(name,x,y,w,h,alpha=1){const im=art[name];if(!im)return;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(im,x-w/2,y-h,w,h);ctx.restore()}
  function label(text,x,y){
    ctx.font='700 '+17/scale+'px system-ui';const w=ctx.measureText(text).width+20/scale;
    ctx.fillStyle='#fff9e9ed';ctx.beginPath();ctx.roundRect(x-w/2,y,w,29/scale,8/scale);ctx.fill();
    ctx.fillStyle='#224f6b';ctx.textAlign='center';ctx.fillText(text,x,y+21/scale);
  }
  function face(dx,dy){if(Math.hypot(dx,dy)<.01)return;facing=Math.abs(dx)>Math.abs(dy)*1.15?(dx<0?'left':'right'):(dy<0?'up':'down')}
  function objective(){
    if(s.done)return '社區已恢復，四處看看吧！';
    if(action)return action.kind==='pick'?'彎身拿取'+action.target.name:action.kind==='deliver'?'把物品交到'+action.target.name:'石獅發動守護吼聲！';
    if(s.restored.length===3)return '迷霧挑戰：'+K.places[s.round].question;
    return s.carry?'把'+K.items.find(i=>i.id===s.carry).name+'送到合適的設施':'沿街道探索，找回散落的物品';
  }
  function updateHud(){
    const title=objective();let changed=setText($('#goal b'),title);
    changed=setText($('#goal span'),s.done?'三種任務已完成 · 社區重新開放':s.restored.length===3?'迷霧 '+s.round+' / 3 · 在正確設施門口吼叫':'修復 '+s.restored.length+' / 3 · 草地、河流與建築物不能穿越')||changed;
    near=null;let best=74;
    const options=s.carry||s.restored.length===3?K.places:K.items.filter(i=>!K.places.some(p=>p.item===i.id&&s.restored.includes(p.id)));
    for(const p of options){const x=p.ex??p.x,y=p.ey??p.y,d=Math.hypot(s.x-x,s.y-y);if(d<best&&N.clear(s,{x,y})){near=p;best=d;}}
    setText($('#act'),s.done?'查看成果':action?'動作中…':near?(s.restored.length===3?'吼叫・'+near.name:s.carry?'進入'+near.name+'任務':'拿起'+near.name):(s.carry||s.restored.length===3?'靠近門口':'靠近物品'));
    $('#act').disabled=!!action||(!near&&!s.done);$('#jump').disabled=!!action;$('#map').disabled=!!action;if(changed)measureHud();
  }
  function burst(x,y,n=20){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*150,vy:-Math.random()*130,life:1.1,total:1.1,type:'spark'})}
  function interact(){
    if(paused||action)return;if(s.done){finish();return}if(!near)return;
    const kind=s.restored.length===3?'roar':s.carry?'deliver':'pick',command=kind==='pick'?'pick':'use';
    const preview=K.act(K.restore(JSON.parse(JSON.stringify(s))),command,near.id);
    if(!preview.ok){K.act(s,command,near.id);save();toast(preview.text);return}
    if(preview.task){CommunityMissionUI33.open({s,K,place:near,show,panel,save,commit:()=>{paused=false;last=0;interact()}});return;}
    if(host&&host.sfx)host.sfx('tap');
    action={kind,command,target:near,item:kind==='pick'?near.id:s.carry,elapsed:0,duration:kind==='pick'?.95:kind==='deliver'?1.6:1.25};
    route=null;move={x:0,y:0};keys={};walking=false;jumping=0;
    face(near.x-s.x,near.y-s.y);updateHud();
  }
  function commitAction(){
    const a=action,r=K.act(s,a.command,a.target.id);action=null;
    if(r.ok){if(!save())return;if(host&&host.sfx)host.sfx('win');burst(a.target.x,a.target.y-20);if(r.build)builds[a.target.id]=time;if(s.done)finishAt=time+1.1;}
    toast(r.text);updateHud();
  }
  function navigate(x,y,name='目的地'){
    const next=N.findPath(s,{x,y});if(!next.length){toast('這裡沒有可通行的路，請改點道路。');return}
    route=next;routeName=name;blockedMark=null;
    toast('沿道路前往'+name,1.6);
  }
  if($('#exit')){$('#exit').setAttribute('aria-label','冒險說明');$('#exit').onclick=()=>{save(true);intro()};}
  $('#act').onclick=interact;
  $('#jump').onclick=()=>{if(!paused&&!action&&jumping<=0)jumping=.65};
  $('#pause').onclick=()=>{save();show('<h2>休息一下</h2><p>探索與修復進度已保存。尚未完成的交付動作，會在回來後繼續。</p><button data-close>繼續冒險</button>')};
  $('#map').onclick=()=>{
    show('<h2>社區導覽</h2><p>石獅會沿道路繞開建築物、河流與欄杆。</p><div class="choices">'+K.places.map((p,i)=>'<button data-go="'+i+'">'+p.name+'<br><small>'+(s.restored.includes(p.id)?'已恢復':'待修復')+'</small></button>').join('')+'</div>'+(!s.carry&&s.restored.length<3?'<h3>尋找物品</h3><div class="choices">'+K.items.filter(i=>!K.places.some(p=>p.item===i.id&&s.restored.includes(p.id))).map(i=>'<button data-item="'+i.id+'">'+i.name+'</button>').join('')+'</div>':'')+'<p class="hint">公園從側邊入口進出；中央步道可以通往橋面。</p><button data-close>回到街道</button>');
    panel.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const p=K.items.find(i=>i.id===b.dataset.item);navigate(p.x,p.y,p.name);panel.close();paused=false;last=0});
    panel.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const p=K.places[+b.dataset.go];navigate(p.ex,p.ey,p.name);panel.close();paused=false;last=0});
  };
  canvas.onpointerup=e=>{
    if(paused||action)return;const r=canvas.getBoundingClientRect(),x=camera.x+(e.clientX-r.left)/scale,y=camera.y+(e.clientY-r.top)/scale;
    const building=K.places.find(p=>x>p.x-150&&x<p.x+150&&y>p.y-230&&y<p.y+15);
    if(building){navigate(building.ex,building.ey,building.name);return}
    if(!N.canStand(x,y)){route=null;blockedMark={x,y,t:time};toast('這裡不能走，請點道路或橋面。',1.8);return}
    navigate(x,y,'這裡');
  };
  const joy=$('#joy'),knob=joy.querySelector('i');
  function stick(e){
    if(action||paused)return;const r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),l=Math.max(1,Math.hypot(x,y));
    move={x:x/l,y:y/l};knob.style.transform='translate('+move.x*25+'px,'+move.y*25+'px)';route=null;
  }
  function release(){move={x:0,y:0};knob.style.transform=''}
  joy.onpointerdown=e=>{if(paused||action)return;joy.setPointerCapture(e.pointerId);stick(e)};
  joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))stick(e)};
  joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=release;
  addEventListener('keydown',e=>{
    if(panel.open||action)return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
    keys[e.key.toLowerCase()]=true;
    if(e.key.toLowerCase()==='e'&&!e.repeat)interact();
    if(e.key===' '&&jumping<=0)jumping=.65;
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))route=null;
  });
  addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
  addEventListener('blur',()=>{keys={};release();save()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){save(true);keys={};release();paused=true;if(!panel.open)show('<h2>進度已保存</h2><button data-close>繼續探索</button>')}});
  panel.addEventListener('cancel',()=>{paused=false;last=0});addEventListener('resize',resize);
  function simulate(dt){
    time+=dt;walking=false;
    if(action){action.elapsed=Math.min(action.duration,action.elapsed+dt);if(action.elapsed>=action.duration)commitAction();}
    else{
      let dx=move.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=move.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),remaining=Infinity;
      if(!dx&&!dy&&route?.length){const p=route[0],len=Math.hypot(p.x-s.x,p.y-s.y);if(len<.05){route.shift();if(!route.length){route=null;toast('抵達'+routeName,1.4)}}else{dx=(p.x-s.x)/len;dy=(p.y-s.y)/len;remaining=len;}}
      const n=Math.max(1,Math.hypot(dx,dy)),step=Math.min(210*dt,remaining),before={x:s.x,y:s.y},next=N.move(s,dx/n*step,dy/n*step);
      Object.assign(s,next);const travelled=Math.hypot(s.x-before.x,s.y-before.y);walking=travelled>.05;
      if(walking){face(s.x-before.x,s.y-before.y);cycle+=travelled/100;stepClock+=travelled;
        if(stepClock>36&&!reduced){stepClock=0;particles.push({x:s.x+(Math.sin(cycle*Math.PI*2)>0?12:-12),y:s.y,vx:0,vy:-10,life:.4,total:.4,type:'dust'});}
      }
    }
    jumping=Math.max(0,jumping-dt);saveClock+=dt;if(saveClock>1){save();saveClock=0}
    particles=particles.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.type==='spark')p.vy+=130*dt;return p.life>0});
    if(finishAt&&time>=finishAt&&!panel.open)finish();updateHud();
  }
  function path(points){ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));}
  function trailArt(){
    const c=document.createElement('canvas');c.width=1536;c.height=1024;
    const g=c.getContext('2d');g.lineJoin=g.lineCap='round';
    function line(width,color){g.beginPath();N.trail.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.strokeStyle=color;g.lineWidth=width;g.stroke()}
    line(64,'#57674855');line(59,'#b89a66');line(54,'#f6d694');line(49,'#e7cda5');
    const sample=document.createElement('canvas');sample.width=192;sample.height=72;
    sample.getContext('2d').drawImage(art['community-world'],700,944,192,72,0,0,192,72);
    line(49,g.createPattern(sample,'repeat'));
    return c;
  }
  function ambient(){
    if(reduced)return;
    ctx.save();ctx.beginPath();N.water.forEach(p=>{ctx.moveTo(...p[0]);p.slice(1).forEach(q=>ctx.lineTo(...q));ctx.closePath()});ctx.clip();
    ctx.strokeStyle='#e5ffff75';ctx.lineWidth=1.6;
    for(let i=0;i<22;i++){const x=1010+(i*61)%235+Math.sin(time+i)*7,y=306+(i*39+time*25)%315;ctx.beginPath();ctx.ellipse(x,y,9+Math.sin(time*2+i)*3,2,0,0,Math.PI);ctx.stroke();}ctx.restore();
    for(let i=0;i<7;i++){const x=600+Math.sin(time*.4+i*2.1)*250,y=300+(i*51+time*9)%280;ctx.fillStyle='#fff1bb80';ctx.beginPath();ctx.ellipse(x,y,2,4,Math.sin(time+i),0,Math.PI*2);ctx.fill();}
  }
  function drawRoute(){
    if(route?.length){ctx.save();ctx.strokeStyle='#337fa55e';ctx.lineWidth=3;ctx.setLineDash([3,12]);ctx.beginPath();ctx.moveTo(s.x,s.y);route.forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke();ctx.setLineDash([]);const p=route[route.length-1];ctx.strokeStyle='#2d7ba6bb';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y,15,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
    if(blockedMark&&time-blockedMark.t<1){ctx.strokeStyle='#cb704d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(blockedMark.x-8,blockedMark.y-8);ctx.lineTo(blockedMark.x+8,blockedMark.y+8);ctx.moveTo(blockedMark.x+8,blockedMark.y-8);ctx.lineTo(blockedMark.x-8,blockedMark.y+8);ctx.stroke();}
  }
  function transfer(){
    if(!action||action.kind==='roar')return;
    const a=action,p=a.elapsed/a.duration,t=Math.max(0,Math.min(1,(p-.15)/.65));if(p<.15||p>.9)return;
    const from=a.kind==='pick'?{x:a.target.x,y:a.target.y-30}:{x:s.x+22,y:s.y-65};
    const to=a.kind==='pick'?{x:s.x+22,y:s.y-65}:{x:a.target.x,y:a.target.y-30};
    const x=from.x+(to.x-from.x)*t,y=from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*70;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*Math.PI)*.25);sprite(a.item,0,20,55,55);ctx.restore();
  }
  function render(){
    camera.x=Math.max(0,Math.min(1536-W/scale,s.x-W/scale/2));camera.y=Math.max(0,Math.min(1024-H/scale,s.y-H/scale*(H<320?.84:.65)));
    if((s.y-camera.y)*scale-142*scale<safeHead)camera.y=s.y-(safeHead+142*scale)/scale;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#abd7f3';ctx.fillRect(0,0,W,H);ctx.save();ctx.scale(scale,scale);ctx.translate(-camera.x,-camera.y);
    ctx.drawImage(art['community-world'],0,0,1536,1024);ctx.drawImage(art.trail,0,0);ambient();drawRoute();
    const layers=K.places.map(p=>({y:p.y,draw:()=>{
      const restored=s.restored.includes(p.id),age=builds[p.id]===undefined?Infinity:time-builds[p.id],blend=Math.min(1,age/1.2);
      if(!restored||blend<1)sprite(p.id+'-dim',p.x,p.y,330,250,restored?1-blend:1);
      if(restored){const grow=reduced?1:1+Math.sin(Math.min(1,age/1.2)*Math.PI)*.035;const w=p.id==='park-pavilion'?230:330,h=p.id==='park-pavilion'?180:250;sprite(p.id,p.x,p.y,w*grow,h*grow,blend);}
      if(p.id==='park-pavilion'&&restored){const positions={bench:[710,760,64,55],slide:[900,785,64,74],lamp:[880,700,36,68]};for(const id of s.work.park){const a=positions[id];if(a)sprite(id,...a);}}
      label(p.name,p.ex,p.ey+18);
    }}));
    K.items.forEach(i=>{if(s.carry===i.id||K.places.some(p=>p.item===i.id&&s.restored.includes(p.id)))return;if(action?.kind==='pick'&&action.item===i.id&&action.elapsed/action.duration>.15)return;
      layers.push({y:i.y,draw:()=>{ctx.fillStyle='#233f5524';ctx.beginPath();ctx.ellipse(i.x,i.y,21,7,0,0,Math.PI*2);ctx.fill();sprite(i.id,i.x,i.y+(reduced?0:Math.sin(time*2)*3),70,64);label(i.name,i.x,i.y+12);}});
    });
    if(s.restored.length===3&&!s.done)layers.push({y:460,draw:()=>{sprite('mist-monster',915,460+(reduced?0:Math.sin(time*2)*8),170,160);label('剩餘 '+(3-s.round)+' 層迷霧',915,474)}});
    layers.push({y:s.y,draw:()=>{
      const hop=jumping>0?Math.sin((1-jumping/.65)*Math.PI)*55:0;
      ctx.fillStyle='#183c5433';ctx.beginPath();ctx.ellipse(s.x,s.y,27-hop*.12,10-hop*.025,0,0,Math.PI*2);ctx.fill();
      rig.draw(ctx,{x:s.x,y:s.y,facing,walking,cycle,time,hop,action:action?{kind:action.kind,progress:action.elapsed/action.duration}:null,reduced});
      if(s.carry&&!(action?.kind==='deliver'&&action.elapsed/action.duration>.15))sprite(s.carry,s.x+(facing==='left'?-27:27),s.y-55-hop+(walking?Math.sin(cycle*Math.PI*2)*3:0),47,46);
    }});
    layers.sort((a,b)=>a.y-b.y).forEach(l=>l.draw());transfer();
    if(action?.kind==='roar'){
      const p=action.elapsed/action.duration;ctx.save();ctx.strokeStyle='#f6d77fbf';ctx.lineWidth=3;
      for(let i=0;i<3;i++){const r=(p*95+i*26)%90;ctx.globalAlpha=(1-r/90)*.8;ctx.beginPath();ctx.ellipse(s.x,s.y-66,r,r*.65,0,0,Math.PI*2);ctx.stroke();}
      if(p>.35){ctx.globalAlpha=Math.sin((p-.35)/.65*Math.PI);ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(action.target.x,action.target.y-50);ctx.quadraticCurveTo(850,100,915,370);ctx.stroke();}ctx.restore();
    }
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.total);ctx.fillStyle=p.type==='dust'?'#f4e3c6':'#ffe398';ctx.beginPath();ctx.ellipse(p.x,p.y,p.type==='dust'?7:4,p.type==='dust'?3:4,0,0,Math.PI*2);ctx.fill();}
    ctx.restore();ctx.globalAlpha=1;if(time>noticeUntil&&!$('#notice').hidden)$('#notice').hidden=true;
  }
  function frame(ts){requestAnimationFrame(frame);if(!ready)return;const dt=Math.min(.25,last?(ts-last)/1000:0);last=ts;if(!paused)simulate(dt);render();}
  function load(name,url){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{art[name]=im;resolve()};im.onerror=()=>reject(new Error(name));im.src=url})}
  Promise.all([...files.map(n=>load(n,'assets/v29/'+n+'.webp')),...K.furnishings.map(f=>load(f.id,f.art)),...['front','back','side'].map(n=>load('lion-'+n,'assets/v30/lion-'+n+'.webp'))]).then(()=>{
    for(const name of files.filter(n=>n!=='community-world')){
      const src=art[name],c=document.createElement('canvas');c.width=K.places.some(p=>p.id===name)?660:320;c.height=Math.round(c.width*src.height/src.width);c.getContext('2d').drawImage(src,0,0,c.width,c.height);art[name]=c;
      if(K.places.some(p=>p.id===name)){const dim=document.createElement('canvas');dim.width=c.width;dim.height=c.height;const d=dim.getContext('2d');d.filter='saturate(.25) brightness(.75)';d.globalAlpha=.65;d.drawImage(c,0,0);art[name+'-dim']=dim;}
    }
    art.trail=trailArt();rig=LionActor.create({front:art['lion-front'],back:art['lion-back'],side:art['lion-side']});ready=true;resize();updateHud();if(host&&host.ready)host.ready();if(s.done)finish();else intro();requestAnimationFrame(frame);
  }).catch(e=>{$('#goal b').textContent='圖片載入未完成，請重新開啟';toast(e.message);if(host&&host.failure)host.failure('場景載入未完成，請返回後重試。')});
})();
