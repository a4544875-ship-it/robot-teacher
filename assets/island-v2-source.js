/* Additive expansion inside the original application closure. No Firebase migration. */
var V2=(function(){
  'use strict';
  var active=null, serial=0;
  var PATH='assets/';
  var META={
    v2post:{id:'v2post',hide:1,zh:'天空快遞',en:'Sky Post',ico:'📮',bg:'sky',sub:'en',d:'聽懂包裹、拼出單字，讓飛船完成送貨！'},
    v2phonics:{id:'v2phonics',zh:'字母魔法學院',en:'Phonics Academy',ico:'🔤',bg:'sky',cover:'v45/cover-phonics',sub:'en',d:'大小寫配對、聽單字找開頭字母、找中間的母音，再把字母拼成單字。'},
    v2cash:{id:'v2cash',zh:'魔法星餐廳收銀台',en:'Diner Cashier',ico:'🪙',bg:'kitchen',cover:'v45/cover-cashier',sub:'math',d:'當餐廳收銀員：數錢、付剛好的錢、算算要找多少，再把零錢找給客人。'},
    v2kitchen:{id:'v2kitchen',zh:'魔法廚房實驗室',en:'Kitchen Lab',ico:'🧪',bg:'v45/scia-bg5',cover:'v45/scia-st_kitchen',sub:'sci',d:'三上「廚房裡的科學」：什麼會溶解、怎樣溶得快，再用紫高麗菜汁分辨酸和鹼。'},
    v2fraction:{id:'v2fraction',zh:'分數魔法廚房',en:'Fraction Kitchen',ico:'🥧',bg:'kitchen',sub:'math',d:'親手分派、組合切片，從幾分之一到異分母加減。'},
    v2bricks:{id:'v2bricks',zh:'數字魔法磚',en:'Number Bricks',ico:'🧱',bg:'clock',sub:'math',d:'用千、百、十、一的魔法磚拼出數字，排排糖果學乘法和除法。'},
    v2measure:{id:'v2measure',zh:'測量工坊',en:'Measure Workshop',ico:'📏',bg:'clock',sub:'math',d:'用尺量長度、比角的大小、數面積、倒水量容量。'},
    v2clock:{id:'v2clock',zh:'時鐘修理師',en:'Clock Workshop',ico:'🕰️',bg:'clock',sub:'math',d:'修好時鐘、安排出發時間，練習讀鐘與時間計算。'},
    smoon:{id:'smoon',zh:'月相觀測站',en:'Moon Observatory',ico:'🌙',bg:'moon',sub:'sci',station:'moon',d:'月亮不會自己發光！觀察亮面、月相與變化。',levels:[['月亮觀察員','辨認月亮的亮面與月相'],['月相時間軸','排出月相變化的順序'],['月亮小偵探','理解月相與觀察方法']]},
    ssound:{id:'ssound',zh:'聲音魔法工坊',en:'Sound Studio',ico:'🎵',bg:'sound',sub:'sci',station:'sound',d:'操作振動實驗，分清音量與音高。',levels:[['看見振動','觀察物體振動與聲音'],['音量調音師','比較振動幅度與音量'],['音高實驗室','比較振動快慢與音高']]},
    swind:{id:'swind',zh:'風力工程師',en:'Wind Lab',ico:'🌬️',bg:'meadow',sub:'sci',station:'wind',d:'轉動風車、觀察空氣流動，公平比較風力。',levels:[['讓風車轉動','調整風力觀察轉速'],['風向偵探','學會辨認風從哪裡來'],['公平實驗','一次只改一個條件']]},
    sweather:{id:'sweather',zh:'天氣觀測家',en:'Weather Watch',ico:'🌦️',bg:'meadow',sub:'sci',station:'weather',d:'讀溫度、看雨量、整理觀測紀錄。',levels:[['今天的天氣','選擇觀測工具'],['觀測小日記','讀懂簡單天氣數據'],['氣象小偵探','用紀錄比較天氣']]},
    sinsect:{id:'sinsect',zh:'昆蟲探索隊',en:'Insect Quest',ico:'🦋',bg:'meadow',sub:'sci',station:'insect',d:'觀察身體構造、昆蟲分類與蝴蝶生命週期。',levels:[['誰是昆蟲','觀察成蟲身體與腳'],['蝴蝶的一生','排列完全變態的階段'],['生態守護員','探索昆蟲與自然的關係']]}
  };
  function pick(a){return a[rand(a.length)]}
  function mix(a){return shuffle(a.slice())}
  function bind(el,event,fn){if(el)el.addEventListener(event,fn)}
  function el(sel){return active&&active.root?active.root.querySelector(sel):null}
  function alive(s){return s===active&&!s.done&&who===s.kid}
  function give(n){if(!isKid())return;roundPts+=n*10;Store.award(who,n*10,curGame);plusFx(n*10)}
  function talk(t,lang){if(muted||!window.speechSynthesis)return;try{var u=new SpeechSynthesisUtterance(t);u.lang=lang||'zh-TW';u.rate=.82;window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}catch(e){}}
  function stop(){serial++;if(active){active.done=true;active=null}try{window.speechSynthesis.cancel()}catch(e){}}
  function companion(m){return m.id==='v2post'||m.id==='v2phonics'?'owl':m.id==='v2fraction'||m.id==='v2cash'?'fox':m.id==='v2kitchen'?'frog':m.id==='v2clock'||m.id==='v2measure'||m.id==='v2bricks'?'robot':'frog'}
  function world(s,body){
    s.root=gBody;gBody.innerHTML='<section class="v2world'+(s.meta.id==='swind'?' a23-science':'')+'" style="background-image:url('+PATH+s.meta.bg+'.webp)"><div class="v2hud"><span>'+s.meta.ico+' '+esc(s.meta.zh)+' · '+egrade+'年級</span><button id="v2Leave" aria-label="離開新版遊戲">← '+(s.meta.station?'回小島':'回選單')+'</button></div><div class="v2glass">'+body+'</div></section>';
    bind(el('#v2Leave'),'click',function(){var m=s.meta;stop();if(m.station)station(m);else backGameHome()});
  }
  function start(m,level){
    cleanupGame();shell(m.zh);Music.play(m.sub==='sci'?'sci':m.sub==='math'?'math':'en');Learn.round0();
    var s={meta:m,level:level||0,kid:who,token:++serial,index:0,total:m.station?5:8,right:0,wrong:0,first:0,tries:0,streak:0,bestCombo:0,done:false,review:[],seen:[],grade:EGRADES.indexOf(egrade)+2,started:Date.now()};active=s;
    world(s,'<div class="v2intro">'+(m.cover&&m.id!=='v2kitchen'?'<img class="v2cover" src="'+PATH+m.cover+'.webp" alt="">':'<img class="v2companion" src="'+PATH+companion(m)+'.webp" alt="探險夥伴">')+'<span class="v2badge">'+(m.station?'第 '+(s.level+1)+' 關 · '+esc(m.levels[s.level][0]):'全新互動冒險')+'</span><h2>'+esc(m.zh)+'</h2><p>'+esc(m.d)+'</p><ul><li>每次挑戰 '+s.total+' 個任務，沒有倒數壓力。</li><li>答錯會有提示，可以再試；第一次答對比例決定星星。</li><li>做對任務 +10 分，完成後顯示學習摘要。</li></ul><button class="v2action" id="v2Begin">開始探險 ✦</button></div>');
    bind(el('#v2Begin'),'click',function(){if(alive(s)){sfx('tap');next(s)}});say('準備好了嗎？這次一起探索「'+m.zh+'」！','happy');
  }
  function station(m){
    cleanupGame();shell(m.zh);var r=isKid()?scRow(who,m.station):[0,0,0,0];
    gBody.innerHTML='<section class="v2station"><div class="v2station-head" style="background-image:linear-gradient(transparent,#152c47bb),url('+PATH+m.bg+'.webp)"><span>'+m.ico+' 自然探索</span><h2>'+esc(m.zh)+'</h2><p>'+esc(m.d)+'</p></div><span class="v2badge">'+(r[3]?'✅ 已收集印章':'三關完成，收集自然印章與 5 💧')+'</span>'+m.levels.map(function(l,i){var open=i===0||r[i-1]>0;return '<button class="v2level" data-v2-level="'+i+'"'+(open?'':' disabled')+'><b>'+(open?i+1:'🔒')+'</b><span><strong>'+esc(l[0])+'</strong><small>'+esc(open?l[1]:'先完成前一關')+'</small></span><i class="v2stars">'+'★'.repeat(r[i])+'☆'.repeat(3-r[i])+'</i></button>'}).join('')+'<p class="v2hint">二年級可當生活課程探索；高年級是基礎複習與延伸。這些活動不代表完整年級課綱。</p></section>';
    var sxw=document.createElement('div');sxw.className='sxwrap';sxw.innerHTML=sxBtn(m.station,!!(r[0]&&r[1]&&r[2]));var vs=gBody.querySelector('.v2station');if(vs)vs.appendChild(sxw);sxBind(gBody,m.station,function(){station(m)});
    gBody.querySelectorAll('[data-v2-level]').forEach(function(b){bind(b,'click',function(){start(m,+b.dataset.v2Level)})});say('選一關，開始做小小研究員！','happy');
  }
  function frame(s,q){
    world(s,'<div class="v2eyebrow"><span>任務 '+(s.index+1)+' / '+s.total+'</span><span>✦ 連續答對 '+s.streak+'</span></div><div class="v2progress"><i style="width:'+(s.index/s.total*100)+'%"></i></div><h2 class="v2question">'+esc(q.title)+'</h2><p class="v2hint">'+esc(q.hint||'觀察一下，再試試看。')+'</p><div id="v2Task"></div><div id="v2Feed" role="status" aria-live="polite"></div>');
  }
  function mark(s,ok){
    if(s.meta.sub==='en'){if(s.q.word){if(ok)Learn.ok(s.q.word);else Learn.bad(s.q.word)}else if(ok)Learn.pt('en')}/* 字母魔法學院的大小寫、開頭字母題沒有單字，也要算進「答對英文」任務 */
    if(s.meta.sub==='sci')Learn.sci(s.q.key||('v2:'+s.meta.id+':'+s.level+':'+s.index),ok);
    if(s.meta.sub==='math'&&ok)Learn.mathok();
  }
  function answer(s,ok,why,button){
    if(!alive(s)||s.locked)return;
    s.tries++;mark(s,ok);s.locked=true;
    if(ok){s.right++;if(s.tries===1)s.first++;s.streak++;s.bestCombo=Math.max(s.bestCombo,s.streak);give(1);sfx('ok');if(button){button.classList.add('right');confetti(button,14)}var worldNode=el('.v2world');if(worldNode)worldNode.classList.add('v2success');}
    else{s.wrong++;s.streak=0;sfx('no');if(button)button.classList.add('wrong');if(s.review.indexOf(why)<0)s.review.push(why)}
    var feed=el('#v2Feed');feed.innerHTML='<div class="v2feedback'+(ok?'':' bad')+'"><b>'+(ok?'✦ 做到了！':'再觀察一次，你可以的！')+'</b><p>'+esc(why)+'</p><button class="v2action" id="v2Continue">'+(ok?s.index+1>=s.total?'看看這次的成果 🏆':'下一個任務 →':'照提示再試一次 ↻')+'</button></div>';
    bind(el('#v2Continue'),'click',function(){if(!alive(s))return;s.locked=false;if(ok){s.index++;s.tries=0;s.lastAnswer=null;next(s)}else render(s)});
    feed.scrollIntoView({block:'nearest',behavior:REDUCED?'auto':'smooth'});
  }
  function next(s){if(!alive(s))return;if(s.index>=s.total){result(s);return}s.q=make(s);s.locked=false;render(s)}
  function options(s,q,visual){
    var opts=mix(q.opts);el('#v2Task').innerHTML=(visual?'<div class="v2visual">'+visual+'</div>':'')+'<div class="v2options'+(q.big?' big':'')+'">'+opts.map(function(o,i){return '<button data-v2-option="'+i+'">'+(o.icon?'<span class="v2option-icon">'+o.icon+'</span>':'')+esc(o.label)+'</button>'}).join('')+'</div>';
    el('#v2Task').querySelectorAll('[data-v2-option]').forEach(function(b){bind(b,'click',function(){answer(s,!!opts[+b.dataset.v2Option].ok,q.why,b)})});
  }
  function choices(title,correct,wrong,why,visual,key){return {kind:'choice',title:title,opts:[{label:correct,ok:true}].concat(wrong.map(function(t){return {label:t,ok:false}})),why:why,visual:visual,key:key}}
  function moonSVG(phase,size){var n=((phase%8)+8)%8,r=40,body='';
    if(n===4)body='<circle cx="50" cy="50" r="40" fill="#ffe8b0"/>';
    else if(n!==0){var waxing=n<4,angle=(waxing?n:8-n)*Math.PI/4,points=[],term=[];
      for(var j=0;j<=80;j++){var y=-r+2*r*j/80,x=Math.sqrt(Math.max(0,r*r-y*y));points.push((50+(waxing?x:-x)).toFixed(3)+','+(50+y).toFixed(3));term.unshift((50+(waxing?1:-1)*Math.cos(angle)*x).toFixed(3)+','+(50+y).toFixed(3))}
      body='<path d="M'+points.concat(term).join('L')+'Z" fill="#ffe8b0"/>';
    }
    return '<svg class="v2moon" viewBox="0 0 100 100" role="img" aria-label="'+['新月','眉月','上弦月','盈凸月','滿月','虧凸月','下弦月','殘月'][n]+'"><circle cx="50" cy="50" r="40" fill="#283b63"/>'+body+'<circle cx="50" cy="50" r="40" fill="none" stroke="#748dac" stroke-width="2"/></svg>';
  }
  function clockSVG(h,m){var a=(h%12+m/60)*30,b=m*6;var nums='';for(var i=1;i<=12;i++){var rad=(i*30-90)*Math.PI/180;nums+='<text x="'+(140+98*Math.cos(rad))+'" y="'+(148+98*Math.sin(rad))+'" text-anchor="middle" fill="#253753" font-size="19" font-weight="700">'+i+'</text>'}
    return '<svg class="v2clock" viewBox="0 0 280 280" role="img" aria-label="時鐘顯示 '+h+' 點 '+m+' 分"><circle cx="140" cy="140" r="131" fill="#e6bd77"/><circle cx="140" cy="140" r="120" fill="#fffcf1" stroke="#aecfc8" stroke-width="4"/>'+nums+'<line x1="140" y1="140" x2="140" y2="79" stroke="#253753" stroke-width="10" stroke-linecap="round" transform="rotate('+a+' 140 140)"/><line x1="140" y1="140" x2="140" y2="47" stroke="#079e93" stroke-width="6" stroke-linecap="round" transform="rotate('+b+' 140 140)"/><circle cx="140" cy="140" r="10" fill="#ffbd54" stroke="#253753" stroke-width="3"/></svg>';
  }
  function windSVG(speed){return window.Adventure23.windScene(speed)}
  function soundVisual(amp,rate){return '<div class="v2soundwave" role="img" aria-label="振動示意，非實際聲波測量" style="--amp:'+amp+'px;--rate:'+rate+'s">'+Array.from({length:16},function(_,i){return '<i style="--i:'+i+'"></i>'}).join('')+'</div>'}
  /* ---- v42 測量工坊：長度（公分、毫米）、角、面積、容量（公升、毫升），對齊康軒二上、三上 ---- */
  function rulerSVG(mm,unit,label,fix){var cm=fix||Math.max(5,Math.ceil(mm/10)+1),W=cm*40+40,ticks='';
    for(var k=0;k<=cm*10;k++){var x=20+k*4,big=k%10===0,mid=k%5===0;if(unit==='cm'&&!big)continue;ticks+='<line x1="'+x+'" y1="58" x2="'+x+'" y2="'+(big?34:mid?42:48)+'" stroke="#3b4a66" stroke-width="'+(big?2:1)+'"/>'+(big?'<text x="'+x+'" y="28" font-size="13" text-anchor="middle" fill="#253753">'+(k/10)+'</text>':'')}
    return '<svg viewBox="0 0 '+W+' 96" style="width:min(100%,'+Math.min(W*1.6,560)+'px)" role="img" aria-label="'+esc(label||'尺')+'"><rect x="20" y="62" width="'+(mm*4)+'" height="20" rx="4" fill="#ff9f43" stroke="#c46f1c"/><rect x="8" y="10" width="'+(W-16)+'" height="50" rx="8" fill="#fff4d0" stroke="#d7b45a" stroke-width="2"/>'+ticks+'<text x="'+(W-14)+'" y="22" font-size="11" text-anchor="end" fill="#7a6a3a">公分</text></svg>'}
  function angleSVG(deg,arm,tag){var r=deg*Math.PI/180,L=arm||90,x=24+L*Math.cos(r),y=120-L*Math.sin(r),a=26,ax=24+a*Math.cos(r),ay=120-a*Math.sin(r);
    return '<svg viewBox="0 0 150 140" style="width:130px" role="img" aria-label="角 '+esc(tag||'')+'"><path d="M'+(24+a)+' 120 A'+a+' '+a+' 0 '+(deg>180?1:0)+' 0 '+ax.toFixed(1)+' '+ay.toFixed(1)+'" fill="none" stroke="#ff6a5c" stroke-width="3"/>'+(deg===90?'<rect x="24" y="106" width="14" height="14" fill="none" stroke="#ff6a5c" stroke-width="2"/>':'')+
      '<line x1="24" y1="120" x2="'+(24+L)+'" y2="120" stroke="#253753" stroke-width="5" stroke-linecap="round"/><line x1="24" y1="120" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="#253753" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="120" r="5" fill="#253753"/>'+(tag?'<text x="120" y="24" font-size="22" font-weight="700" fill="#2b6fe0">'+tag+'</text>':'')+'</svg>'}
  function gridSVG(cells,w,h,fill){var s=22,o='';for(var y=0;y<h;y++)for(var x=0;x<w;x++){var on=cells.some(function(c){return c[0]===x&&c[1]===y});o+='<rect x="'+(4+x*s)+'" y="'+(4+y*s)+'" width="'+s+'" height="'+s+'" fill="'+(on?(fill||'#7fc8ff'):'#fff')+'" stroke="'+(on?'#1f5fae':'#c3d2ee')+'" stroke-width="'+(on?1.6:1)+'"/>'}
    return '<svg viewBox="0 0 '+(8+w*s)+' '+(8+h*s)+'" style="width:min(100%,'+(w*s*1.5)+'px)" role="img" aria-label="方格">'+o+'</svg>'}
  function rectSVG(a,b){var W=Math.min(220,a*22),H=Math.min(140,b*22);return '<svg viewBox="0 0 280 200" style="width:min(100%,300px)" role="img" aria-label="長方形 長 '+a+' 公分 寬 '+b+' 公分"><rect x="'+(140-W/2)+'" y="'+(95-H/2)+'" width="'+W+'" height="'+H+'" fill="#bfe3ff" stroke="#2b6fe0" stroke-width="3"/><text x="140" y="'+(95+H/2+26)+'" text-anchor="middle" font-size="18" fill="#253753">'+a+' 公分</text><text x="'+(140+W/2+10)+'" y="100" font-size="18" fill="#253753">'+b+' 公分</text></svg>'}
  function cupSVG(ml,max){max=max||1000;var H=180,lv=Math.max(0,Math.min(1,ml/max))*H,ticks='';for(var v=100;v<=max;v+=100){var y=200-v/max*H;ticks+='<line x1="70" y1="'+y+'" x2="'+(v%500===0?96:86)+'" y2="'+y+'" stroke="#3b4a66" stroke-width="'+(v%500===0?2:1)+'"/><text x="102" y="'+(y+5)+'" font-size="12" fill="#253753">'+v+'</text>'}
    return '<svg viewBox="0 0 220 214" style="width:min(100%,230px)" role="img" aria-label="量杯，單位毫升"><path d="M60 16 L60 200 Q60 206 66 206 L154 206 Q160 206 160 200 L160 16" fill="#f4fbff" stroke="#7fa7d9" stroke-width="3"/><rect x="62" y="'+(200-lv)+'" width="96" height="'+lv+'" fill="#5ab4ff" opacity=".8"/>'+ticks+'<text x="168" y="30" font-size="12" fill="#5b6b8c">毫升</text></svg>'}
  function nearOpts(ans,steps,fmt,min){var o=[ans];mix(steps).forEach(function(d){var v=ans+d;if(o.length<4&&v>=(min||1)&&o.indexOf(v)<0)o.push(v)});return o.map(function(v){return fmt(v)})}
  function measureQ(i,g){var topic=i%4;
    /* 長度 */
    if(topic===0){
      if(g<=2){var n=2+rand(8);if(i%8===4)return {kind:'len',unit:'cm',target:n*10,title:'拉動滑桿，量出一條 '+n+' 公分的緞帶。',why:'從 0 開始量，緞帶的尾巴對齊 '+n+'，就是 '+n+' 公分。'};
        var o=nearOpts(n,[1,-1,2,-2],function(v){return v+' 公分'});return choices('這條緞帶有多長？',o[0],o.slice(1),'緞帶從 0 開始，尾巴對到 '+n+'，所以是 '+n+' 公分。',rulerSVG(n*10,'cm','尺和緞帶'),'m:len')}
      var c=1+rand(g>=4?11:7),mm=1+rand(9),tot=c*10+mm;
      if(i%8===4)return {kind:'len',unit:'mm',target:tot,title:'拉動滑桿，畫出 '+c+' 公分 '+mm+' 毫米 長的線。',why:c+' 公分 '+mm+' 毫米 = '+tot+' 毫米。1 公分 = 10 毫米，每一小格是 1 毫米。'};
      if(g>=4&&i%8===0){var c2=1+rand(5),m2=1+rand(9),sum=tot+c2*10+m2,o2=nearOpts(sum,[10,-10,1,-1,9],function(v){return v+' 毫米'});return choices(c+' 公分 '+mm+' 毫米 + '+c2+' 公分 '+m2+' 毫米 = 幾毫米？',o2[0],o2.slice(1),'先都換成毫米：'+tot+' + '+(c2*10+m2)+' = '+sum+' 毫米。',null,'m:len+')}
      var asMM=i%8===0,o3=asMM?nearOpts(tot,[10,-10,1,-1],function(v){return v+' 毫米'}):nearOpts(tot,[10,-10,1,-1],function(v){return Math.floor(v/10)+' 公分 '+(v%10)+' 毫米'});
      return choices(asMM?'這根鉛筆是幾毫米？':'這根鉛筆是幾公分幾毫米？',o3[0],o3.slice(1),'從 0 開始數：'+c+' 個大格是 '+c+' 公分，再多 '+mm+' 小格是 '+mm+' 毫米，合起來 '+tot+' 毫米。',rulerSVG(tot,'mm','尺和鉛筆'),'m:mm')}
    /* 角（二年級改成容量比較） */
    if(topic===1){
      if(g<=2){var a=3+rand(5),b=a-1-rand(2),names=mix([['水壺','🫖'],['水瓶','🍶'],['臉盆','🪣']]).slice(0,2);
        return choices(names[0][0]+'裝的水倒了 '+a+' 杯，'+names[1][0]+'裝的水倒了 '+b+' 杯（同一種杯子）。哪一個裝得比較多？',names[0][1]+' '+names[0][0],[names[1][1]+' '+names[1][0],'一樣多'],'用同樣大小的杯子量，倒出的杯數越多，裝的水就越多：'+a+' 杯比 '+b+' 杯多。',null,'m:cap2')}
      if(g>=4&&i%8===5){var d=pick([30,45,60,90,120,150]),od=nearOpts(d,[30,-30,15,-15,60],function(v){return v+' 度'},10);return choices('用量角器量，這個角是幾度？',od[0],od.slice(1),'把量角器的中心對準角的頂點、0 度線對齊一邊，另一邊指到 '+d+' 度。直角是 90 度。',angleSVG(d,100),'m:deg')}
      if(i%8===1){var right=pick(['甲','乙','丙']),tags=['甲','乙','丙'],other=mix([40,55,130,145]);var vis='<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">'+tags.map(function(t,k){return angleSVG(t===right?90:other[k],70+rand(30),t)}).join('')+'</div>';
        return choices('哪一個角是「直角」？',right,tags.filter(function(t){return t!==right}),'直角的兩邊互相垂直，就像書本的角；可以用三角板的直角去比一比。',vis,'m:right')}
      var big=55+rand(80),small=big-20-rand(25),bigTag=pick(['甲','乙']),smallTag=bigTag==='甲'?'乙':'甲',v2='<div style="display:flex;justify-content:center;gap:10px">'+(bigTag==='甲'?angleSVG(big,60,'甲')+angleSVG(small,110,'乙'):angleSVG(small,110,'甲')+angleSVG(big,60,'乙'))+'</div>';
      return choices('哪一個角比較大？',bigTag,[smallTag,'一樣大'],'角的大小看兩邊「張開」多少，跟邊畫得長或短沒有關係。'+bigTag+'張開得比較大。',v2,'m:angle')}
    /* 面積 */
    if(topic===2){
      if(g<=2){var n1=4+rand(6),n2=n1+(rand(2)?1:-1)*(1+rand(2));function blob(n){var c=[];for(var k=0;k<n;k++)c.push([k%4,Math.floor(k/4)]);return c}
        var tg=n1>n2?'甲':'乙';return choices('甲和乙哪一個比較大（面積比較大）？',tg,[tg==='甲'?'乙':'甲','一樣大'],'數一數格子：甲有 '+n1+' 格、乙有 '+n2+' 格，格子多的面積比較大。','<div style="display:flex;gap:16px;justify-content:center;align-items:flex-start"><div style="text-align:center"><b>甲</b>'+gridSVG(blob(n1),4,3,'#7fc8ff')+'</div><div style="text-align:center"><b>乙</b>'+gridSVG(blob(n2),4,3,'#ffb27f')+'</div></div>','m:area2')}
      if(g>=4&&i%8===6){var L=3+rand(8),W=2+rand(6),oa=nearOpts(L*W,[L,-L,W,-W,L+W],function(v){return v+' 平方公分'});return choices('這個長方形的面積是幾平方公分？',oa[0],oa.slice(1),'長方形面積 = 長 × 寬 = '+L+' × '+W+' = '+(L*W)+' 平方公分。',rectSVG(L,W),'m:areaF')}
      var w=3+rand(3),h=2+rand(3),cells=[];for(var y=0;y<h;y++)for(var x=0;x<w;x++)cells.push([x,y]);
      if(i%8===6&&g>=3){var cut=1+rand(Math.min(w,h)-1);cells=cells.filter(function(c){return !(c[0]>=w-cut&&c[1]<cut)})}
      var oc=nearOpts(cells.length,[1,-1,2,-2,w],function(v){return v+' 平方公分'});
      return choices('每一小格是 1 平方公分。藍色圖形的面積是多少？',oc[0],oc.slice(1),'數一數藍色有 '+cells.length+' 格，每格 1 平方公分，所以面積是 '+cells.length+' 平方公分。',gridSVG(cells,w,h),'m:area')}
    /* 容量 */
    if(g<=2){var p=2+rand(6),qn=p+1+rand(3);return choices('大瓶的水可以倒滿 '+qn+' 杯，小瓶可以倒滿 '+p+' 杯。大瓶比小瓶多幾杯？',(qn-p)+' 杯',[(qn-p+1)+' 杯',(qn+p)+' 杯'],'用同樣的杯子比：'+qn+' − '+p+' = '+(qn-p)+' 杯。',null,'m:cap2b')}
    var ml=(2+rand(8))*100;
    if(i%8===3)return {kind:'pour',target:ml,max:1000,title:'倒水到 '+ml+' 毫升，讓魔法藥水剛剛好。',why:'量杯上每一條短線是 100 毫升，對齊 '+ml+' 的刻度就是 '+ml+' 毫升。'};
    if(g>=4||i%8===7){var Lt=1+rand(g>=4?4:2),rest=(1+rand(9))*100,tot2=Lt*1000+rest,oL=nearOpts(tot2,[100,-100,900,-900,1000],function(v){return v+' 毫升'},100);
      return choices(Lt+' 公升 '+rest+' 毫升 = 幾毫升？',oL[0],oL.slice(1),'1 公升 = 1000 毫升，所以 '+Lt+' 公升 = '+(Lt*1000)+' 毫升，再加 '+rest+' 毫升 = '+tot2+' 毫升。',null,'m:L')}
    var om=nearOpts(ml,[100,-100,200,-200],function(v){return v+' 毫升'},100);
    return choices('量杯裡有多少毫升的水？',om[0],om.slice(1),'看水面對齊的刻度：'+ml+' 毫升。每一條短線是 100 毫升。',cupSVG(ml,1000),'m:mL')}
  /* ---- v42 數字魔法磚：用千、百、十、一的積木拼數（位值），用排列做乘法與除法；對齊康軒二上、三上 ---- */
  var ZHD=['零','一','二','三','四','五','六','七','八','九'];
  function zhNum(n){if(n===0)return '零';var u=['','十','百','千'],d=String(n).split('').map(Number),L=d.length,o='',zero=false;
    for(var k=0;k<L;k++){var v=d[k],p=L-1-k;if(v===0){zero=true;continue}if(zero&&o)o+='零';zero=false;o+=(v===1&&p===1&&k===0&&L===2?'':ZHD[v])+u[p]}return o}
  function brickSVG(c){/* c=[千,百,十,一]：每一位一組，會自動換行，數量多也看得清楚 */
    var K=[['千','width:46px;height:46px;border-radius:6px;background-color:#8d6cf2;background-image:linear-gradient(90deg,#ffffff40 1px,transparent 1px),linear-gradient(#ffffff40 1px,transparent 1px);background-size:15.3px 15.3px;box-shadow:inset 0 -4px 0 #4b2fb0'],
      ['百','width:36px;height:36px;border-radius:5px;background-color:#2b8af0;background-image:linear-gradient(90deg,#ffffff40 1px,transparent 1px),linear-gradient(#ffffff40 1px,transparent 1px);background-size:12px 12px;box-shadow:inset 0 -3px 0 #1a5aa8'],
      ['十','width:11px;height:46px;border-radius:3px;background-color:#33b06a;background-image:linear-gradient(#ffffff55 1px,transparent 1px);background-size:11px 9.2px;box-shadow:inset 0 -3px 0 #1f7a46'],
      ['一','width:13px;height:13px;border-radius:3px;background:#f29a00;box-shadow:inset 0 -2px 0 #b86f00']];
    var groups=K.map(function(k,i){if(!c[i])return '';var b='';for(var n=0;n<c[i];n++)b+='<i style="display:block;'+k[1]+'"></i>';
      return '<div style="display:grid;gap:4px;justify-items:center;min-width:0"><div style="display:flex;flex-wrap:wrap;gap:4px;align-items:flex-end;justify-content:center;max-width:'+(i===0?150:i===1?124:i===2?110:90)+'px">'+b+'</div><small style="color:#5b6b8c;font-weight:700">'+c[i]+' 個'+k[0]+'</small></div>'}).join('');
    return '<div role="img" aria-label="積木：'+c[0]+' 個千、'+c[1]+' 個百、'+c[2]+' 個十、'+c[3]+' 個一" style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:flex-end;min-height:70px">'+(groups||'<small style="color:#8a97b5">還沒有放魔法磚</small>')+'</div>'}
  function arraySVG(r,c,emoji){var s=26,W=Math.max(1,c)*s+12,Hh=Math.max(1,r)*s+12,o='';for(var y=0;y<r;y++)for(var x=0;x<c;x++)o+='<circle cx="'+(6+x*s+s/2)+'" cy="'+(6+y*s+s/2)+'" r="10" fill="'+(emoji==='cookie'?'#e0a050':'#ff6a8c')+'" stroke="#00000022"/><circle cx="'+(3+x*s+s/2)+'" cy="'+(3+y*s+s/2)+'" r="3" fill="#ffffff88"/>';
    return '<svg viewBox="0 0 '+W+' '+Hh+'" style="width:min(100%,'+Math.min(520,W*1.6)+'px);max-height:260px" role="img" aria-label="'+r+' 排，每排 '+c+' 個">'+o+'</svg>'}
  function bricksQ(i,g){var kind=i%4;
    if(kind===0||kind===2){/* 位值：拼出指定的數 */
      var n=g<=2?100+rand(101):g===3?1000+rand(9000):1000+rand(9000),useZh=g>=3&&kind===2,digits=String(n).padStart(4,'0').split('').map(Number);
      if(g<=2&&n<=200&&kind===2){var ones=rand(10),tens=rand(10);n=100+tens*10+ones;digits=[0,1,tens,ones]}
      return {kind:'place',target:digits,cols:g<=2?[1,2,3]:[0,1,2,3],title:'用魔法磚拼出 '+(useZh?'「'+zhNum(n)+'」':n)+'。',why:n+' = '+(digits[0]?digits[0]+' 個千、':'')+digits[1]+' 個百、'+digits[2]+' 個十、'+digits[3]+' 個一。'+(digits.indexOf(0)>0?'某一位是 0，那一種磚就放 0 個。':'')}}
    if(kind===1){/* 看積木說數字 */
      var c=g<=2?[0,1+rand(1),rand(10),rand(10)]:[1+rand(9),rand(10),rand(10),rand(10)];if(g>=3&&rand(3)===0)c[1+rand(3)]=0;
      var v=c[0]*1000+c[1]*100+c[2]*10+c[3],swap=String(v).split('').reverse().join(''),wrong=[v+(c[2]?-10:10),v+(c[1]?-100:100),+swap!==v?+swap:v+1].filter(function(x,k,a){return x>0&&x!==v&&a.indexOf(x)===k});
      while(wrong.length<3)wrong.push(v+wrong.length*11+1);
      return choices('這些魔法磚合起來是多少？',String(v),wrong.slice(0,3).map(String),'數一數：'+(c[0]?c[0]+' 個千是 '+c[0]*1000+'，':'')+c[1]+' 個百是 '+c[1]*100+'，'+c[2]+' 個十是 '+c[2]*10+'，'+c[3]+' 個一是 '+c[3]+'，合起來 '+v+'。',brickSVG(c),'m:place-read')}
    /* 排列：乘法（二年級起）與除法（三年級起） */
    var a=g<=2?2+rand(8):2+rand(8),b=g<=2?pick([2,3,4,5,8]):2+rand(8);
    if(g>=3&&i%8===7)return {kind:'array',mode:'div',total:a*b,cols:b,target:[a,b],title:'有 '+(a*b)+' 顆糖果，每排放 '+b+' 顆，可以排成幾排？把糖果排好。',why:(a*b)+' ÷ '+b+' = '+a+'，排成 '+a+' 排、每排 '+b+' 顆，剛好排完。'};
    return {kind:'array',mode:'mul',target:[a,b],title:'排出 '+a+' 排、每排 '+b+' 顆糖果，一共有幾顆？',why:a+' 排、每排 '+b+' 顆，就是 '+a+' × '+b+' = '+(a*b)+' 顆。'}}
  /* ---- 字母魔法學院（自然發音）：大小寫、開頭字母、中間母音、拼字；只唸整個單字，不唸單獨的音（語音合成唸單音不準） ---- */
  var PHW=[['cat','🐱','貓'],['dog','🐶','狗'],['pig','🐷','豬'],['bus','🚌','公車'],['sun','☀️','太陽'],['bed','🛏️','床'],['box','📦','盒子'],['hat','🎩','帽子'],['cup','☕','杯子'],['fox','🦊','狐狸'],['bag','👜','包包'],['map','🗺️','地圖'],['hen','🐔','母雞'],['bat','🦇','蝙蝠'],['ant','🐜','螞蟻'],['egg','🥚','蛋'],['ten','🔟','十'],['red','🔴','紅色'],['jet','✈️','噴射機'],['van','🚐','廂型車'],['web','🕸️','蜘蛛網'],['pen','🖊️','筆'],['leg','🦵','腿'],['mop','🧹','拖把'],['log','🪵','木頭'],['bug','🐛','蟲'],['nut','🥜','堅果'],['six','6️⃣','六'],['lip','👄','嘴唇'],['wig','💇','假髮']],
    PHD=[['ship','🚢','船','sh'],['fish','🐟','魚','sh'],['shell','🐚','貝殼','sh'],['chick','🐥','小雞','ch'],['chair','🪑','椅子','ch'],['cheese','🧀','起司','ch'],['three','3️⃣','三','th'],['bath','🛁','洗澡','th'],['duck','🦆','鴨子','ck'],['sock','🧦','襪子','ck'],['clock','⏰','時鐘','ck'],['lunch','🍱','午餐','ch']],
    PHC={b:'dpq',d:'bpq',p:'qbd',q:'pgd',g:'qjy',m:'nwh',n:'mhu',u:'nvw',a:'eoc',e:'aoc',i:'jlt',l:'ift',h:'nkb',f:'tkh',t:'fli',c:'kso',k:'chx',s:'czx',r:'nvh',w:'mvu',v:'wuy',y:'vjg',o:'aec',j:'igy',x:'kzs',z:'sxn'};
  function phPick(s,list){var left=list.filter(function(w){return s.seen.indexOf(w[0])<0}),w=pick(left.length?left:list);s.seen.push(w[0]);return w}
  function phonicsQ(i,g,s){var q=phonicsQ0(i,g,s);q.big=true;return q}
  function phonicsQ0(i,g,s){var k=i%4;
    if(k===0){var L=pick('abdefghmnqrtuy'.split('')),wr=PHC[L].split(''),up=i%8===0;
      return up?choices('找出大寫「'+L.toUpperCase()+'」的小寫字母',L,wr,'大寫 '+L.toUpperCase()+' 的小寫是 '+L+'。','<div class="v2bigletter">'+L.toUpperCase()+'</div>')
        :choices('找出小寫「'+L+'」的大寫字母',L.toUpperCase(),wr.map(function(c){return c.toUpperCase()}),'小寫 '+L+' 的大寫是 '+L.toUpperCase()+'。','<div class="v2bigletter">'+L+'</div>')}
    if(k===1&&g>=3&&i%8===5){var d=phPick(s,PHD),dg=['sh','ch','th','ck'].filter(function(x){return x!==d[3]});
      return {kind:'hear',say:d[0],title:'聽聽看：'+d[2]+'（'+d[0].replace(d[3],'__')+'）少了哪兩個字母？',visual:'<div class="v2bigemoji">'+d[1]+'</div><div class="v2bigletter sm">'+d[0].replace(d[3],'__')+'</div>',
        opts:[{label:d[3],ok:true}].concat(dg.map(function(x){return {label:x,ok:false}})),why:d[0]+' 裡面是「'+d[3]+'」：'+d[0]+'。'}}
    var w=phPick(s,k===2?PHW.filter(function(x){return /^[^aeiou][aeiou][^aeiou]$/.test(x[0])}):PHW),c0=w[0][0];
    if(k===1)return {kind:'hear',say:w[0],title:'聽聽看：'+w[2]+'的英文是哪個字母開頭？',visual:'<div class="v2bigemoji">'+w[1]+'</div>',
      opts:[{label:c0,ok:true}].concat(PHC[c0].split('').map(function(x){return {label:x,ok:false}})),why:w[0]+' 是「'+c0+'」開頭：'+c0+' - '+w[0].slice(1)+'。'};
    if(k===2){var v=w[0][1],vs='aeiou'.split('').filter(function(x){return x!==v});vs=mix(vs).slice(0,3);
      return {kind:'hear',say:w[0],title:'聽聽看：'+w[2]+'的中間是哪個母音？',visual:'<div class="v2bigemoji">'+w[1]+'</div><div class="v2bigletter sm">'+w[0][0]+' _ '+w[0].slice(2)+'</div>',
        opts:[{label:v,ok:true}].concat(vs.map(function(x){return {label:x,ok:false}})),why:'中間是「'+v+'」：'+w[0].split('').join(' - ')+'，合起來就是 '+w[0]+'。'}}
    return {kind:'spell',send:'完成拼字 ✨',title:'聽聽看，把字母拼成「'+w[2]+'」',hint:'先按「聽單字」，照聲音從第一個字母開始排。',word:w,why:w[0].split('').join(' - ')+'，合起來就是 '+w[0]+'。'}}
  /* ---- 魔法星餐廳收銀台（二年級錢幣 N-2-5、找錢）：數錢、付剛好、算找錢、親手找零。
     錢幣有圖（assets/v45/coin-*.webp）就用圖，沒有就用 CSS 畫的 Q 版硬幣與紙鈔 ---- */
  var CASH_IMG={1:'assets/v45/coin-1.webp',5:'assets/v45/coin-5.webp',10:'assets/v45/coin-10.webp',50:'assets/v45/coin-50.webp',100:'assets/v45/bill-100.webp',500:'assets/v45/bill-500.webp',1000:'assets/v45/bill-1000.webp'},MENU=[['🍔','漢堡'],['🍟','薯條'],['🥤','果汁'],['🍦','冰淇淋'],['🍕','披薩'],['🌭','熱狗'],['🍩','甜甜圈'],['🥪','三明治'],['🍰','蛋糕'],['🍙','飯糰']];
  function coinH(v,small){if(CASH_IMG&&CASH_IMG[v])return '<img class="v2money'+(v>=100?' bill':'')+(small?' sm':'')+'" src="'+CASH_IMG[v]+'" alt="'+v+' 元">';
    return '<span class="v2money '+(v>=100?'bill b'+v:'coin c'+v)+(small?' sm':'')+'" aria-label="'+v+' 元"><b>'+v+'</b></span>'}
  function cashSet(g){return g<=2?[1,5,10,50,100]:[1,5,10,50,100,500]}
  function payWith(total,set){var out=[],left=total,big=set.slice().reverse();big.forEach(function(v){while(left>=v&&out.length<9){out.push(v);left-=v}});return left?null:out}
  function cashQ(i,g){var k=i%4,set=cashSet(g),cap=g<=2?100:(g===3?500:1000),it=pick(MENU);
    if(k===0){var n=g<=2?3+rand(3):4+rand(3),pile=[],tot=0;for(var j=0;j<n;j++){var v=pick(set.slice(0,g<=2?(j===0&&rand(3)===0?5:4):5));pile.push(v);tot+=v}pile.sort(function(a,b){return b-a});
      var wr=mix([tot+1,tot-1,tot+5,tot-5,tot+10,tot-10].filter(function(x){return x>0&&x!==tot})).slice(0,3).map(String);
      return choices('客人把錢放在櫃台上，一共是多少元？',tot+' 元',wr.map(function(x){return x+' 元'}),'把大的錢先加：'+pile.join(' + ')+' = '+tot+' 元。','<div class="v2pile">'+pile.map(function(v){return coinH(v)}).join('')+'</div>')}
    var price=g<=2?(10+rand(18)*5):(30+rand(Math.floor((cap-40)/5))*5);if(k===3&&g<=2)price=Math.max(12,price-rand(4));
    if(k===1)return {kind:'money',mode:'pay',target:price,set:set,title:it[0]+' '+it[1]+'要 '+price+' 元，把剛好的錢放進托盤。',hint:'點下面的錢放進托盤；點托盤裡的錢可以拿回來。',why:price+' 元可以這樣付：'+(payWith(price,set)||[]).join(' + ')+' = '+price+' 元。'};
    var paid=g<=2?(price<50?50:100):(price<100?100:price<500?500:1000);
    var chg=paid-price;
    if(k===2){var wr2=mix([chg+5,chg-5,chg+10,chg-10,price,chg+1].filter(function(x){return x>0&&x!==chg})).slice(0,3);
      return choices('客人買'+it[1]+'（'+price+' 元），付了 '+paid+' 元。要找多少元？',chg+' 元',wr2.map(function(x){return x+' 元'}),paid+' − '+price+' = '+chg+'，要找 '+chg+' 元。','<div class="v2pile"><span class="v2menu">'+it[0]+'<small>'+price+' 元</small></span><span class="v2arrow">⬅</span>'+coinH(paid)+'</div>')}
    return {kind:'money',mode:'change',target:chg,set:set.filter(function(v){return v<paid}),paid:paid,price:price,title:'客人買'+it[1]+'（'+price+' 元），付了 '+paid+' 元。把要找的錢放進托盤！',hint:'先算算要找多少，再把錢放進托盤。',why:paid+' − '+price+' = '+chg+'，找 '+(payWith(chg,set)||[]).join(' + ')+' = '+chg+' 元。'}}
  /* ---- 魔法廚房實驗室（三上「廚房裡的科學」：溶解、加快溶解、飽和、紫高麗菜汁分辨酸鹼）。
     器材有圖（window.__labImg）就用圖，沒有就用表情符號 ---- */
  var LABI={beaker:'assets/v45/lab-beaker.webp',sugar:'assets/v45/lab-sugar.webp',salt:'assets/v45/lab-salt.webp',spoon:'assets/v45/lab-spoon.webp',lemon:'assets/v45/lab-lemon.webp',vinegar:'assets/v45/lab-vinegar.webp',soda:'assets/v45/lab-soda.webp',cabbage:'assets/v45/lab-cabbage.webp',soap:'assets/v45/lab-soap.webp'},LCOL={red:['#ff5c8a','粉紅色'],green:['#3cc79a','綠色'],purple:['#8a4fd6','紫色'],blue:['#4a7bff','藍色']};
  function labIco(k,emo){return LABI[k]?'<img class="v2labimg" src="'+LABI[k]+'" alt="">':'<span class="v2labemo">'+emo+'</span>'}
  function labRow(){return '<div class="v2labrow">'+Array.prototype.join.call(arguments,'')+'</div>'}
  function beaker(col,inner){return '<div class="v2beaker"><div class="liq" style="background:'+col+'">'+(inner||'')+'</div></div>'}
  var KQ=[
    function(){var it=pick([['糖','sugar','🍬',1,'糖會溶解在水裡，看不見了，水會變甜。'],['鹽','salt','🧂',1,'鹽會溶解在水裡，看不見了，水會變鹹。'],['沙子','','🏖️',0,'沙子不會溶解，攪完會沉到杯底。'],['麵粉','','🌾',0,'麵粉不會溶解，水會變混濁，放一陣子會沉下去。'],['小石頭','','🪨',0,'石頭不會溶解，一直留在杯底。'],['食用油','','🫗',0,'油不會溶在水裡，會浮在水面上。']]);
      return choices('把「'+it[0]+'」放進水裡攪一攪，它會溶解嗎？',it[3]?'會溶解':'不會溶解',[it[3]?'不會溶解':'會溶解'],it[4],labRow(labIco(it[1],it[2]))+beaker('rgba(120,190,255,.55)'))},
    function(){var c=pick([['用熱水','用冰水'],['一直攪拌','放著不動'],['把方糖壓碎成小塊','整顆方糖直接放']]);
      return choices('怎樣做，方糖會溶解得比較快？',c[0],[c[1],'兩種一樣快'],'溫度高、有攪拌、顆粒小，溶解都會比較快。這次的答案是「'+c[0]+'」。',labRow(labIco('sugar','🧊'),labIco('spoon','🥄')))},
    function(){return choices('在一杯水裡一直加鹽、一直攪拌，最後會怎樣？','鹽沉在杯底，溶不下了',['鹽永遠都溶得完','水會變成冰'],'一杯水能溶解的鹽有限，溶不下的鹽就會沉在杯底，這叫做「飽和」。',beaker('rgba(120,190,255,.55)','<i class="salt"></i>'))},
    function(){return choices('糖溶解在水裡以後，跑到哪裡去了？','還在水裡，只是看不見',['消失不見了','跑到空氣裡'],'糖還在水裡，只是分散成看不見的小粒子，所以水喝起來是甜的。',labRow(labIco('sugar','🍬'))+beaker('rgba(120,190,255,.55)'))},
    function(){var it=pick([['檸檬汁','lemon','🍋','red','酸性'],['醋','vinegar','🍶','red','酸性'],['肥皂水','soap','🫧','green','鹼性'],['小蘇打水','soda','🧂','green','鹼性'],['清水','beaker','💧','purple','中性']]),ok=LCOL[it[3]],wr=Object.keys(LCOL).filter(function(k){return k!==it[3]}).slice(0,3);
      var q=choices('紫高麗菜汁加入「'+it[0]+'」，會變成什麼顏色？',ok[1],wr.map(function(k){return LCOL[k][1]}),it[0]+'是'+it[4]+'，紫高麗菜汁會變成'+ok[1]+'。酸性變粉紅、鹼性變綠、中性還是紫色。',labRow(labIco(it[1],it[2]),labIco('cabbage','🥬'))+beaker(LCOL.purple[0]));
      q.opts.forEach(function(o){Object.keys(LCOL).forEach(function(k){if(LCOL[k][1]===o.label)o.icon='<i class="v2swatch" style="background:'+LCOL[k][0]+'"></i>'})});return q},
    function(){var want=pick(['red','green']);return {kind:'litmus',target:want,title:'選一樣東西加進紫高麗菜汁，讓它變成'+LCOL[want][1]+'！',hint:'酸性的東西會變粉紅，鹼性的東西會變綠。',
      items:[['檸檬汁','lemon','🍋','red'],['肥皂水','soap','🫧','green'],['清水','beaker','💧','purple'],['醋','vinegar','🍶','red'],['小蘇打水','soda','🧂','green']],why:want==='red'?'檸檬汁和醋是酸性，會讓紫高麗菜汁變粉紅。':'肥皂水和小蘇打水是鹼性，會讓紫高麗菜汁變綠。'}},
    function(){var it=pick([['要把沙子和水分開，可以用什麼方法？','用濾紙過濾',['用力攪拌','加更多水'],'把混了沙子的水倒進濾紙，水會流下去，沙子會留在濾紙上。'],['做實驗的時候，實驗用的東西可以嚐嚐看嗎？','不可以，要聽老師的指示',['可以，嚐一下沒關係','偷偷嚐就好'],'實驗用的材料不一定能吃，不可以隨便嚐或聞，要聽老師和大人的指示。'],['用熱水做溶解實驗時，要注意什麼？','小心燙，請大人幫忙',['用手直接摸熱水','越燙越好玩'],'熱水會燙傷，要請大人幫忙倒，也不要用手碰。']]);
      return choices(it[0],it[1],it[2],it[3],labRow(labIco('beaker','🧪')))}];
  function kitchenQ(i,g,s){var order=[0,1,4,5,2,3,4,6];return KQ[order[i%8]]()}
  function make(s){var m=s.meta,g=s.grade,i=s.index,lv=s.level,csub=m.station?null:m.id==='v2post'?'e':m.sub==='math'?'m':null,CL=csub&&isKid()&&PGX&&PGX.chal?PGX.chal(who,csub):0;g=Math.min(6,g+CL);/* 挑戰等級越高，題目照高年級出 */
    if(m.id==='v2phonics')return phonicsQ(i,g,s);
    if(m.id==='v2post'){
      var list=Learn.boost(poolW(),false),remaining=list.filter(function(w){return s.seen.indexOf(w[0])<0}),w=Learn.pick(remaining.length?remaining:list);s.seen.push(w[0]);var stage=g>=3&&(CL>=2?i%3!==0:i%2===1)?'spell':'delivery';
      if(stage==='spell')return {kind:'spell',title:'包裹標籤掉了！拼出「'+w[2]+'」。',hint:'點字母放到標籤上；點已放的字母可以收回。',word:w,why:w[0]+' 的意思是「'+w[2]+'」。'};
      return {kind:'delivery',title:'聽聽看，飛船要送哪個包裹？',hint:'按「聽單字」可重聽。需要時也能顯示單字。',word:w,opts:[{label:w[2],icon:w[1],ok:true}].concat(others(w,3).map(function(x){return {label:x[2],icon:x[1],ok:false}})),why:w[0]+' 的意思是「'+w[2]+'」。'};
    }
    if(m.id==='v2fraction'){
      var den=pick(g<=2?[2,3,4]:g===3?[3,4,6,8]:g===4?[4,6,8,10,12]:[6,8,10,12,16]),num=g===2?1:1+rand(den-1),title='把派分成 '+den+' 等份，送出 '+num+'/'+den+' 個派。',why='一個派平均分成 '+den+' 份，每份是 1/'+den+'；'+num+' 份就是 '+num+'/'+den+'。';
      if(g>=3&&i%3===1){var a=1+rand(den-2),b=1+rand(den-a);num=a+b;title='先送 '+a+'/'+den+'，再送 '+b+'/'+den+'，一共要幾片？';why='分母相同，每片大小相同，分子相加：'+a+'/'+den+' + '+b+'/'+den+' = '+num+'/'+den+'。'}
      if(g>=4&&i%3===2){var from=2+rand(den-1),take=1+rand(from-1);num=from-take;title='有 '+from+'/'+den+' 個派，吃掉 '+take+'/'+den+'，留下幾片？';why='分母不變，分子相減：'+from+'/'+den+' − '+take+'/'+den+' = '+num+'/'+den+'。'}
      if(g>=5&&i%2===1){var pair=pick([[2,3,6],[3,4,12],[2,5,10],[3,6,6],[4,6,12]]);den=pair[2];var left=den/pair[0],right=den/pair[1];num=left+right;title='客人要 1/'+pair[0]+' + 1/'+pair[1]+' 個派，請用 '+den+' 等份的派表示。';why='先通分：1/'+pair[0]+' = '+left+'/'+den+'，1/'+pair[1]+' = '+right+'/'+den+'，相加是 '+num+'/'+den+'。'}
      return {kind:'fraction',title:title,hint:'每一片都一樣大。點切片，選好後按「上菜」。',den:den,num:num,why:why};
    }
    if(m.id==='v2clock'){
      var h=1+rand(12),minute=g<=2?pick([0,5,10,15,20,25,30,35,40,45,50,55]):rand(60),end=h*60+minute,txt='把時鐘修成 '+h+' 點 '+minute+' 分。',why='長針指分鐘、短針指小時。分鐘每增加 5，長針走一個數字；短針也會慢慢往下一個小時移動。';
      if(g>=3&&i%2===1){var delta=pick(g===3?[10,15,20,30]:[25,35,45,75,90]);end=(h*60+minute+delta)%720;txt='現在 '+h+' 點 '+minute+' 分，再過 '+delta+' 分鐘，時鐘是幾點？';var eh=Math.floor(end/60)%12||12,em=end%60;why='先加分鐘，滿 60 分鐘進 1 小時。答案是 '+eh+' 點 '+em+' 分。這裡使用 12 小時鐘面。'}
      if(g>=5&&i%4===3){var times=2+rand(3),duration=pick([15,20,25,30]);end=(h*60+minute+times*duration)%720;txt='從 '+h+' 點 '+minute+' 分開始，完成 '+times+' 項任務，每項 '+duration+' 分鐘，結束時是幾點？';why='總共 '+times+' × '+duration+' = '+(times*duration)+' 分鐘，加到起始時間，再把每 60 分鐘換成 1 小時。結束是 '+(Math.floor(end/60)%12||12)+' 點 '+end%60+' 分。'}
      return {kind:'clock',title:txt,hint:'使用小時與分鐘選單調整時鐘，再按「完成修理」。',h:Math.floor(end/60)%12||12,m:end%60,why:why};
    }
    if(m.id==='v2measure')return measureQ(i,g);
    if(m.id==='v2bricks')return bricksQ(i,g);
    if(m.id==='v2cash')return cashQ(i,g);
    if(m.id==='v2kitchen')return kitchenQ(i,g,s);
    if(m.id==='smoon')return moonQuestion(lv,i,g);
    if(m.id==='ssound')return soundQuestion(lv,i,g);
    if(m.id==='swind'){if(!s.windPlan)s.windPlan={force:mix([0,1,2,3]),dirs:mix([0,1,2,3]),offset:rand(8)};return windQuestion(lv,i,g,s.windPlan)}
    if(m.id==='sweather')return weatherQuestion(lv,i,g);
    if(m.id==='sinsect')return insectQuestion(lv,i,g);
  }
  function moonQuestion(lv,i,g){
    var names=['新月','眉月','上弦月','盈凸月','滿月','虧凸月','下弦月','殘月'];
    if(lv===0){var phase=pick(g===2?[0,2,4,6]:[0,1,2,3,4,5,6,7]);return choices('這個月亮看起來最像哪一種月相？',names[phase],mix(names.filter(function(x){return x!==names[phase]})).slice(0,g===2?2:3),'這是'+names[phase]+'。亮面來自太陽照射；圖中採臺灣常見的示意方向，真實角度會隨時間與位置改變。',moonSVG(phase),'v2:moon:phase:'+phase)}
    if(lv===1){var steps=g===2?['新月','上弦月','滿月','下弦月']:['新月','眉月','上弦月','盈凸月','滿月','虧凸月','下弦月','殘月'];var n=rand(steps.length);return choices('從「'+steps[n]+'」開始，月相依序會走向哪一個？',steps[(n+1)%steps.length],mix(steps.filter(function(x){return x!==steps[(n+1)%steps.length]})).slice(0,3),'這裡用'+(g===2?'四個主要階段':'八個常見階段')+'描述約一個月的月相循環；變化是逐漸發生的，不是一天就跳到下一個階段。','<div class="v2timeline"><span>'+steps[n]+'</span><span>→</span><span>？</span></div>','v2:moon:order:'+n)}
    var bank=[['月亮的亮光主要從哪裡來？','反射太陽光',['月亮自己發光','地球的路燈'],'月亮反射太陽光，我們看到的亮面會隨太陽、地球與月亮的相對位置改變。'],['想比較月相，怎樣記錄比較好？','記下日期、時間與月亮形狀',['只看一次就下結論','每次都忘記日期'],'連續記錄日期、觀察時間與形狀，才能比較月相的變化。'],['白天有可能看見月亮嗎？','有可能',['一定不可能','只有下雨才可能'],'白天也可能看見月亮，取決於月亮在天空的位置和天空亮度。'],['滿月之後，亮面通常如何變化？','逐漸變小',['立刻完全消失','永遠保持圓形'],'滿月後進入虧月階段，可見亮面逐漸變小。'],['觀察太陽與月亮，哪個行為安全？','不要直接盯著太陽',['用望遠鏡直接看太陽','盯著太陽找月亮'],'不能直接盯著太陽，也不能用一般望遠鏡看太陽。觀察月亮時仍要注意周遭安全。']];var b=bank[i%bank.length];return choices(b[0],b[1],b[2],b[3],moonSVG(pick([1,2,4,6])),'v2:moon:concept:'+i);
  }
  function soundQuestion(lv,i,g){
    if(lv===0){var bank=[['敲一下鼓，聲音主要怎麼產生？','鼓面振動',['鼓面變色','鼓面發光'],'物體振動可以產生聲音。用手輕觸正在響的鼓面，可感受振動。'],['輕輕按住正在響的音叉，聲音通常如何？','變小或停止',['變得更高','一定變大'],'按住音叉會讓振動減弱，聲音也會減弱或停止。'],['聲音能透過什麼傳到耳朵？','空氣等介質',['只有光線','只有顏色'],'聲音需要介質傳播，例如空氣、水與固體。'],['輕敲與重敲同一面鼓，通常哪個較大聲？','重敲',['輕敲','永遠一樣'],'在其他條件相同時，較大的振動幅度通常產生較大的音量。'],['想保護耳朵，應該怎麼做？','避免長時間聽過大音量',['把耳機一直開到最大','靠近非常大的聲音'],'避免過大音量，適度休息，也不要貼近發出巨大聲音的物體。']];var b=bank[i%5];return choices(b[0],b[1],b[2],b[3],soundVisual(55,.65),'v2:sound:basic:'+i)}
    var target=pick([1,2,3]);return {kind:'sound',title:lv===1?'把音量模型調成「'+['','小聲','中等','大聲'][target]+'」。':'把音高模型調成「'+['','低音','中音','高音'][target]+'」。',hint:lv===1?'操作「振動幅度」，觀察示意的振動大小。':'操作「振動快慢」，觀察示意變化。',axis:lv===1?'amplitude':'frequency',target:target,why:lv===1?'在其他條件相同時，振動幅度越大，音量通常越大。音量和音高是不同的概念。':'振動越快，頻率越高，音高越高；這不代表音量一定越大。',key:'v2:sound:'+lv+':'+target};
  }
  function windQuestion(lv,i,g,plan){return window.Adventure23.windQuestions(lv,i,g,windSVG,choices,Math.random,plan)}
  function weatherQuestion(lv,i,g){
    if(lv===0){var bank=[['要量氣溫，使用哪種工具？','溫度計',['雨量筒','指南針'],'溫度計測量溫度；雨量筒測量降雨量，指南針指示方向。','🌡️'],['要記錄下了多少雨，使用哪種工具？','雨量筒',['時鐘','放大鏡'],'雨量筒收集並測量降雨量；同樣的觀測方法才能公平比較。','🌧️'],['記錄天氣時，哪項資料有幫助？','日期、時間、氣溫與天氣',['只寫自己的名字','只寫喜歡的顏色'],'日期、時間與觀測項目是比較天氣的重要紀錄。','📔'],['雷雨時，哪個做法安全？','到安全室內避雨',['站在大樹下','留在空曠操場'],'雷雨時到安全室內，不躲在孤立大樹下，也避開空曠地。','⛈️'],['要量空氣溫度，哪種位置較合適？','通風且避免陽光直射',['貼在發熱電器旁','放在太陽直射處'],'避免陽光直射與熱源干擾，才能較接近要測量的空氣溫度。','🌡️']];var b=bank[i%5];return choices(b[0],b[1],b[2],b[3],'<div class="v2weather">'+b[4]+'</div>','v2:weather:tools:'+i)}
    if(lv===1){var temp=pick([16,20,24,28,32]);return choices('看溫度計，氣溫是多少？','攝氏 '+temp+' 度',['攝氏 '+(temp+4)+' 度','攝氏 '+(temp-4)+' 度'],'°C 是攝氏溫度符號。這次的讀數是攝氏 '+temp+' 度。','<svg viewBox="0 0 160 180" width="160" role="img" aria-label="攝氏 '+temp+' 度"><rect x="54" y="12" width="30" height="124" rx="15" fill="#fff" stroke="#597d8a" stroke-width="3"/><rect x="63" y="'+(120-temp*2)+'" width="12" height="'+(temp*2)+'" rx="6" fill="#f4846b"/><circle cx="69" cy="143" r="23" fill="#f4846b" stroke="#597d8a" stroke-width="3"/>'+[0,10,20,30,40,50].map(function(v){return '<path d="M88 '+(120-v*2)+'h8" stroke="#597d8a" stroke-width="2"/><text x="104" y="'+(125-v*2)+'" fill="#253753" font-size="14">'+v+'</text>'}).join('')+'<text x="102" y="155" fill="#253753" font-size="16">°C</text></svg>','v2:weather:temperature:'+temp)}
    var rain=mix([rand(4),4+rand(6),10+rand(10)]),max=Math.max.apply(null,rain),min=Math.min.apply(null,rain),labels=['星期一','星期二','星期三'],wantMin=i%2===1,win=rain.indexOf(wantMin?min:max),graph='<svg class="v2rainchart" viewBox="0 0 320 180" role="img" aria-label="三天雨量長條圖"><path d="M35 12V145H305" stroke="#647d89" stroke-width="2" fill="none"/>'+rain.map(function(n,j){var height=n*5,x=55+j*84;return '<rect x="'+x+'" y="'+(145-height)+'" width="46" height="'+height+'" rx="7" fill="#3caca3"/><text x="'+(x+23)+'" y="'+(136-height)+'" text-anchor="middle" fill="#253753" font-size="16">'+n+' mm</text><text x="'+(x+23)+'" y="168" text-anchor="middle" fill="#253753" font-size="14">'+labels[j]+'</text>'}).join('')+'</svg>';
    if(g>=3&&i===4)return choices('雨量最多的一天，比最少的一天多幾毫米？',String(max-min)+' 毫米',[String(max-min+2)+' 毫米',String(max-min+5)+' 毫米'],'最大值 '+max+' 減去最小值 '+min+'，差是 '+(max-min)+' 毫米。',graph,'v2:weather:difference');
    return choices('觀察三天的雨量，哪天'+(wantMin?'最少':'最多')+'？',labels[win],labels.filter(function(x){return x!==labels[win]}),'用相同方法測量，才能比較數值；'+labels[win]+'的紀錄 '+rain[win]+' 毫米'+(wantMin?'最小':'最大')+'。這是這三天的紀錄，不能推論以後每天都一樣。',graph,'v2:weather:compare');
  }
  function insectQuestion(lv,i,g){
    if(lv===0){var insects=[['蝴蝶','🦋'],['蜜蜂','🐝'],['螞蟻','🐜'],['瓢蟲','🐞']],non=[['蜘蛛','🕷️'],['蝸牛','🐌'],['蚯蚓','🪱'],['螃蟹','🦀']];var w=pick(insects);return {kind:'choice',title:'哪一個是昆蟲？',hint:'觀察成蟲：身體分頭、胸、腹，通常有三對腳。',opts:[{label:w[0],icon:w[1],ok:true}].concat(mix(non).slice(0,g===2?2:3).map(function(n){return {label:n[0],icon:n[1],ok:false}})),why:w[0]+'是昆蟲。昆蟲成蟲有三對腳；蜘蛛有四對腳，不是昆蟲。圖示是辨識提示，外形細節應搭配真實觀察。',key:'v2:insect:classify:'+w[0]}}
    if(lv===1){var species=g===2?'蝴蝶':['蝴蝶','蜜蜂','瓢蟲','蚊子','甲蟲'][i%5];return {kind:'sequence',title:'幫'+species+'排出生命週期。',hint:'按順序選：從卵開始，接著會變成什麼？',items:['卵',species==='蝴蝶'?'幼蟲（毛毛蟲）':'幼蟲','蛹','成蟲（'+species+'）'],why:species+'經過卵 → 幼蟲 → 蛹 → 成蟲，稱為完全變態。不是所有昆蟲都有蛹的階段。',key:'v2:insect:lifecycle:'+species}}
    var bank=[['蜜蜂拜訪花朵，可能幫助植物什麼？','傳粉',['把根拔起來','把花變成石頭'],'蜜蜂等昆蟲訪花時，可能把花粉帶到其他花朵，幫助傳粉。'],['所有昆蟲都一定有翅膀嗎？','不一定',['一定都有','一定都沒有'],'不是所有昆蟲都有翅膀；是否有翅膀不能單獨作為昆蟲判斷標準。'],['昆蟲成蟲的腳主要長在哪裡？','胸部',['頭部','腹部'],'昆蟲成蟲的三對腳長在胸部。'],['觀察昆蟲時，哪個做法較好？','保持距離，觀察後不破壞環境',['任意踩死牠們','把所有昆蟲都帶回家'],'尊重生物與棲地，保持適當距離，不碰不認識的昆蟲。'],['蜘蛛有八隻腳，屬於昆蟲嗎？','不屬於昆蟲',['屬於昆蟲','所有小動物都是昆蟲'],'蜘蛛是蛛形類；昆蟲成蟲是六隻腳，也就是三對腳。']];var b=bank[i%5];return choices(b[0],b[1],b[2],b[3],'<div class="v2bug">🐞</div>','v2:insect:concept:'+i);
  }
  function render(s){if(!alive(s))return;var q=s.q;frame(s,q);var t=el('#v2Task');
    var heading=el('.v2question');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
    if(q.kind==='choice'){options(s,q,q.visual);return}
    if(q.kind==='litmus'){var picked=false;
      t.innerHTML='<div class="v2visual" id="v2Lit">'+beaker(LCOL.purple[0])+'</div><div class="v2options">'+q.items.map(function(it,j){return '<button data-lit="'+j+'">'+labIco(it[1],it[2])+'<span>'+esc(it[0])+'</span></button>'}).join('')+'</div>';
      el('#v2Task').querySelectorAll('[data-lit]').forEach(function(b){bind(b,'click',function(){if(s.locked||picked)return;picked=true;var it=q.items[+b.dataset.lit],liq=el('#v2Lit .liq');if(liq)liq.style.background=LCOL[it[3]][0];sfx('pop');
        setTimeout(function(){answer(s,it[3]===q.target,it[0]+'讓紫高麗菜汁變成'+LCOL[it[3]][1]+'。'+q.why,b);if(it[3]!==q.target)setTimeout(function(){picked=false;var l=el('#v2Lit .liq');if(l)l.style.background=LCOL.purple[0]},900)},650)})});return}
    if(q.kind==='money'){var tray=[];
      t.innerHTML='<div class="v2visual"><div class="v2pile"><img class="v2register" src="assets/v45/register.webp" alt="收銀機">'+(q.mode==='change'?'<span class="v2menu">💰<small>收到 '+q.paid+' 元</small></span>':'')+'<div class="v2tray" id="v2Tray" aria-label="托盤"></div></div><p class="v2sum" id="v2Sum"></p></div><div class="v2wallet" id="v2Wallet">'+q.set.map(function(v){return '<button data-mv="'+v+'" aria-label="放 '+v+' 元">'+coinH(v,1)+'</button>'}).join('')+'</div><button class="v2action" id="v2Send">'+(q.mode==='pay'?'付錢 ✨':'找錢給客人 ✨')+'</button>';
      function draw(){var sum=tray.reduce(function(a,b){return a+b},0);el('#v2Tray').innerHTML=tray.length?tray.map(function(v,j){return '<button data-tr="'+j+'" aria-label="拿回 '+v+' 元">'+coinH(v,1)+'</button>'}).join(''):'<span class="v2empty">托盤是空的</span>';
        el('#v2Sum').textContent='托盤裡：'+sum+' 元';el('#v2Send').disabled=!tray.length;
        el('#v2Tray').querySelectorAll('[data-tr]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;tray.splice(+b.dataset.tr,1);sfx('tap');draw()})})}
      el('#v2Wallet').querySelectorAll('[data-mv]').forEach(function(b){bind(b,'click',function(){if(s.locked||tray.length>=12)return;tray.push(+b.dataset.mv);tray.sort(function(a,b){return b-a});sfx('tap');draw()})});
      bind(el('#v2Send'),'click',function(){var sum=tray.reduce(function(a,b){return a+b},0);answer(s,sum===q.target,(sum===q.target?'':'托盤裡是 '+sum+' 元，'+(sum>q.target?'太多了':'還不夠')+'。')+q.why)});draw();return}
    if(q.kind==='hear'){options(s,q,q.visual);t.insertAdjacentHTML('afterbegin','<div class="v2options"><button id="v2Listen">🔊 再聽一次</button></div>');bind(el('#v2Listen'),'click',function(){talk(q.say,'en-US')});setTimeout(function(){if(!s.locked)talk(q.say,'en-US')},350);return}
    if(q.kind==='delivery'){
      options(s,q,'<div class="v2airship">🛩️</div>');t.insertAdjacentHTML('afterbegin','<div class="v2options"><button id="v2Listen">🔊 聽單字</button><button id="v2Reveal">💡 顯示單字</button></div><div class="v2word" id="v2Word" hidden>'+esc(q.word[0])+'</div>');
      bind(el('#v2Listen'),'click',function(){talk(q.word[0],'en-US')});bind(el('#v2Reveal'),'click',function(){el('#v2Word').hidden=false});return;
    }
    if(q.kind==='spell'){
      var chars=q.word[0].split(''),tiles=mix(chars.map(function(c,j){return {c:c,id:j}})),chosen=[];
      t.innerHTML='<div class="v2visual"><div class="v2parcel">'+q.word[1]+'</div></div><button class="v2action" id="v2Listen">🔊 聽單字</button><div class="v2slots" id="v2Slots"></div><div class="v2letters" id="v2Letters"></div><button class="v2action" id="v2Send">'+esc(q.send||'貼標籤，送出包裹')+'</button>';
      function draw(){el('#v2Slots').innerHTML=chars.map(function(_,j){return '<button class="v2slot" data-slot="'+j+'" aria-label="'+(chosen[j]?'收回字母 '+chosen[j].c:'第 '+(j+1)+' 個字母')+'">'+(chosen[j]?chosen[j].c:'')+'</button>'}).join('');el('#v2Letters').innerHTML=tiles.map(function(v){return '<button class="v2letter" data-tile="'+v.id+'"'+(chosen.some(function(x){return x.id===v.id})?' disabled':'')+'>'+v.c+'</button>'}).join('');el('#v2Send').disabled=chosen.length!==chars.length;
        el('#v2Letters').querySelectorAll('[data-tile]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;chosen.push(tiles.filter(function(v){return v.id===+b.dataset.tile})[0]);sfx('tap');draw()})});el('#v2Slots').querySelectorAll('[data-slot]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;if(chosen[+b.dataset.slot]){chosen.splice(+b.dataset.slot,1);draw()}})})}
      bind(el('#v2Listen'),'click',function(){talk(q.word[0],'en-US')});bind(el('#v2Send'),'click',function(){answer(s,chosen.map(function(x){return x.c}).join('')===q.word[0],q.why)});draw();return;
    }
    if(q.kind==='fraction'){
      var on=[];t.innerHTML='<div class="v2visual"><div class="v2pie" id="v2Pie"></div></div><div class="v2slices">'+Array.from({length:q.den},function(_,j){return '<button class="v2slice" data-slice="'+j+'" aria-label="第 '+(j+1)+' 片" aria-pressed="false">'+(j+1)+'</button>'}).join('')+'</div><div class="v2fraction" id="v2FracCount"></div><button class="v2action" id="v2Serve">上菜 ✦</button>';
      function draw(){var grad=Array.from({length:q.den},function(_,j){return (on.indexOf(j)>=0?'#f59e61':'#f7e8a9')+' '+(j*360/q.den)+'deg '+((j+1)*360/q.den-.8)+'deg, #cc9c57 '+((j+1)*360/q.den-.8)+'deg '+((j+1)*360/q.den)+'deg'}).join(',');el('#v2Pie').style.background='conic-gradient('+grad+')';el('#v2FracCount').textContent='已選 '+on.length+' / '+q.den+' 片（就是 '+on.length+'/'+q.den+' 個派）';el('#v2Serve').disabled=on.length===0;el('#v2Serve').textContent=on.length===0?'先點派片，再上菜':'上菜 ✦';t.querySelectorAll('[data-slice]').forEach(function(b){var yes=on.indexOf(+b.dataset.slice)>=0;b.classList.toggle('on',yes);b.setAttribute('aria-pressed',String(yes))})}
      t.querySelectorAll('[data-slice]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;var n=+b.dataset.slice,j=on.indexOf(n);if(j<0)on.push(n);else on.splice(j,1);sfx('tap');draw()})});bind(el('#v2Serve'),'click',function(){answer(s,on.length===q.num,q.why)});draw();return;
    }
    if(q.kind==='place'){
      var cnt=[0,0,0,0],NM=['千','百','十','一'];
      t.innerHTML='<div class="v2visual" id="v2Bricks"></div><div class="v2options" style="grid-template-columns:repeat('+q.cols.length+',minmax(0,1fr))">'+q.cols.map(function(c){return '<div style="display:grid;gap:6px;text-align:center"><b style="font-size:17px">'+NM[c]+'</b><button data-pl="'+c+'" data-d="1" aria-label="加一個'+NM[c]+'">＋</button><span class="v2fraction" id="v2Cnt'+c+'" style="margin:0">0</span><button data-pl="'+c+'" data-d="-1" aria-label="拿掉一個'+NM[c]+'">－</button></div>'}).join('')+'</div><button class="v2action" id="v2Done">拼好了 ✦</button>';
      function drawB(){el('#v2Bricks').innerHTML=brickSVG(cnt);q.cols.forEach(function(c){el('#v2Cnt'+c).textContent=cnt[c]+' 個'})}
      t.querySelectorAll('[data-pl]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;var c=+b.dataset.pl,v=cnt[c]+ +b.dataset.d;if(v<0||v>9)return;cnt[c]=v;sfx('tap');drawB()})});
      bind(el('#v2Done'),'click',function(){answer(s,q.cols.every(function(c){return cnt[c]===q.target[c]}),q.why,el('#v2Done'))});drawB();return;
    }
    if(q.kind==='array'){
      var rows=1,cols=q.mode==='div'?q.cols:1;
      t.innerHTML='<div class="v2visual" id="v2Arr"></div><p class="v2hint" id="v2ArrInfo"></p><div class="v2options">'+(q.mode==='div'?'':'<button data-ar="c" data-d="-1">每排少 1 顆</button><button data-ar="c" data-d="1">每排多 1 顆</button>')+'<button data-ar="r" data-d="-1">少 1 排</button><button data-ar="r" data-d="1">多 1 排</button></div><button class="v2action" id="v2Done">排好了 ✦</button>';
      function drawA(){el('#v2Arr').innerHTML=arraySVG(rows,cols);el('#v2ArrInfo').textContent=q.mode==='div'?(q.total-rows*cols>0?'還有 '+(q.total-rows*cols)+' 顆糖果沒排。':q.total-rows*cols<0?'糖果不夠排這麼多排囉！':'糖果剛好排完！'):'現在排了 '+rows+' 排，每排 '+cols+' 顆。'}
      t.querySelectorAll('[data-ar]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;var d=+b.dataset.d;if(b.dataset.ar==='r')rows=Math.max(1,Math.min(10,rows+d));else cols=Math.max(1,Math.min(10,cols+d));sfx('tap');drawA()})});
      bind(el('#v2Done'),'click',function(){answer(s,rows===q.target[0]&&cols===q.target[1],q.why,el('#v2Done'))});drawA();return;
    }
    if(q.kind==='len'){
      var fixCm=q.unit==='cm'?12:15,stepV=q.unit==='cm'?10:1;
      t.innerHTML='<div class="v2visual" id="v2Ruler"></div><label class="v2lablabel" for="v2Slider"><span>拉到的長度</span><b id="v2SliderValue"></b></label><input class="v2range" id="v2Slider" type="range" min="0" max="'+(fixCm*10)+'" step="'+stepV+'" value="0"><div class="v2options"><button id="v2Minus">－ 1 '+(q.unit==='cm'?'公分':'毫米')+'</button><button id="v2Plus">＋ 1 '+(q.unit==='cm'?'公分':'毫米')+'</button></div><button class="v2action" id="v2Done">量好了 ✦</button>';
      function fmtL(v){return q.unit==='cm'?(v/10)+' 公分':Math.floor(v/10)+' 公分 '+(v%10)+' 毫米'}
      function drawL(){var v=+el('#v2Slider').value;el('#v2Ruler').innerHTML=rulerSVG(v,q.unit,'尺',fixCm);el('#v2SliderValue').textContent=fmtL(v)}
      function nudge(d){if(s.locked)return;var sl=el('#v2Slider');sl.value=Math.max(0,Math.min(fixCm*10,+sl.value+d*stepV));sfx('tap');drawL()}
      bind(el('#v2Slider'),'input',drawL);bind(el('#v2Minus'),'click',function(){nudge(-1)});bind(el('#v2Plus'),'click',function(){nudge(1)});
      bind(el('#v2Done'),'click',function(){answer(s,+el('#v2Slider').value===q.target,q.why,el('#v2Done'))});drawL();return;
    }
    if(q.kind==='pour'){
      var amt=0;t.innerHTML='<div class="v2visual" id="v2Cup"></div><div class="v2options"><button id="v2Less">倒掉 100 毫升</button><button id="v2More">＋ 倒入 100 毫升</button></div><p class="v2hint">看量杯上的刻度，倒到剛剛好再按完成。</p><button class="v2action" id="v2Done">完成 ✦</button>';
      function drawP(){el('#v2Cup').innerHTML=cupSVG(amt,q.max)}
      bind(el('#v2More'),'click',function(){if(s.locked||amt>=q.max)return;amt+=100;sfx('tap');drawP()});bind(el('#v2Less'),'click',function(){if(s.locked||amt<=0)return;amt-=100;sfx('tap');drawP()});
      bind(el('#v2Done'),'click',function(){answer(s,amt===q.target,q.why,el('#v2Done'))});drawP();return;
    }
    if(q.kind==='clock'){
      t.innerHTML='<div class="v2visual" id="v2ClockFace"></div><div class="v2controls"><label>小時<select id="v2Hour" aria-label="小時">'+Array.from({length:12},function(_,j){return '<option value="'+(j+1)+'">'+(j+1)+' 點</option>'}).join('')+'</select></label><label>分鐘<select id="v2Minute" aria-label="分鐘">'+Array.from({length:60},function(_,j){return '<option value="'+j+'">'+j+' 分</option>'}).join('')+'</select></label></div><button class="v2action" id="v2Repair">完成修理 ✦</button>';
      function draw(){el('#v2ClockFace').innerHTML=clockSVG(+el('#v2Hour').value,+el('#v2Minute').value)}bind(el('#v2Hour'),'change',draw);bind(el('#v2Minute'),'change',draw);bind(el('#v2Repair'),'click',function(){answer(s,+el('#v2Hour').value===q.h&&+el('#v2Minute').value===q.m,q.why)});draw();return;
    }
    if(q.kind==='wind'||q.kind==='sound'){
      var val=1,min=q.kind==='wind'?0:1;
      t.innerHTML='<div class="v2visual" id="v2Lab"></div><label class="v2lablabel" for="v2Slider"><span>'+(q.kind==='wind'?'風力':q.axis==='amplitude'?'振動幅度':'振動快慢')+'</span><b id="v2SliderValue"></b></label><input class="v2range" id="v2Slider" type="range" min="'+min+'" max="3" step="1" value="1"><p class="v2hint">'+(q.kind==='wind'?'這是同一風車的簡化模型。':'動畫是概念示意；音量與音高在此分開控制。')+'</p>'+(q.kind==='sound'?'<button class="v2action" id="v2Hear">🔊 聽聽模型聲音</button>':'')+'<button class="v2action" id="v2Observe">記錄觀察結果 ✦</button>';
      function draw(){val=+el('#v2Slider').value;el('#v2SliderValue').textContent=q.kind==='wind'?['無風','弱風','中風','強風'][val]:q.axis==='amplitude'?['','小','中','大'][val]:['','慢','中','快'][val];el('#v2Lab').innerHTML=q.kind==='wind'?windSVG(val):soundVisual(q.axis==='amplitude'?val*25:50,q.axis==='frequency'?1.5/val:.65)}
      bind(el('#v2Slider'),'input',draw);bind(el('#v2Observe'),'click',function(){answer(s,val===q.target,q.why)});bind(el('#v2Hear'),'click',function(){tone(q.axis==='frequency'?[0,220,440,880][val]:440,0,.5,'sine',q.axis==='amplitude'?[0,.025,.05,.08][val]:.05)});draw();return;
    }
    if(q.kind==='sequence'){
      var seq=[],all=mix(q.items);t.innerHTML='<div class="v2visual"><div class="v2bug">🦋</div></div><div class="v2timeline" id="v2Order"></div><div class="v2options" id="v2OrderButtons"></div><button class="v2action" id="v2OrderReset">↻ 重新排列</button><button class="v2action" id="v2OrderSubmit">完成生命週期 ✦</button>';
      function draw(){el('#v2Order').innerHTML=seq.map(function(x,j){return '<span>'+(j+1)+'. '+esc(x)+'</span>'}).join('');el('#v2OrderButtons').innerHTML=all.map(function(x,j){return '<button data-order="'+j+'"'+(seq.indexOf(x)>=0?' disabled':'')+'>'+esc(x)+'</button>'}).join('');el('#v2OrderSubmit').disabled=seq.length!==q.items.length;el('#v2OrderButtons').querySelectorAll('[data-order]').forEach(function(b){bind(b,'click',function(){if(s.locked)return;seq.push(all[+b.dataset.order]);draw()})})}
      bind(el('#v2OrderReset'),'click',function(){if(s.locked)return;seq=[];draw()});bind(el('#v2OrderSubmit'),'click',function(){answer(s,seq.join('|')===q.items.join('|'),q.why)});draw();return;
    }
  }
  function result(s){
    if(!alive(s))return;var acc=s.first/s.total,stars=acc>=.9?3:acc>=.7?2:acc>=.6?1:0,passed=stars>0,stamp=false,dew=0;
    if(passed){give(3);if(stars===3)give(2)}
    if(s.meta.station&&isKid()){
      Store.mut(who,function(k){var sc=k.sc||(k.sc={}),r=scRow(who,s.meta.station).slice(0,4);while(r.length<4)r.push(0);r[s.level]=Math.max(+r[s.level]||0,stars);if(r[0]&&r[1]&&r[2]&&!r[3]){r[3]=1;stamp=true;k.water=(k.water||0)+5;dew=5}sc[scKey(s.meta.station)]=r});
      if(stamp)give(10);if(stars)Learn.star(stars);
      var old=scLevel(subPts(Store.kid(who),'sci')-roundPts).i,current=scLevel(subPts(Store.kid(who),'sci')).i;
      Store.mut(who,function(k){var before=typeof k.scl==='number'?k.scl:old;if(current>before){k.water=(k.water||0)+(current-before)*3;dew+=(current-before)*3}k.scl=Math.max(before,current)});
    }
    if(isKid())Store.mut(who,function(k){var b=k.byGame[s.meta.id]||(k.byGame[s.meta.id]={pts:0,plays:0,best:0});b.v2={stars:Math.max(stars,b.v2?b.v2.stars||0:0),first:s.first,total:s.total,wrong:s.wrong,grade:egrade,seconds:Math.round((Date.now()-s.started)/1000),review:s.review.slice(0,3),updated:Date.now()}});
    Learn.play(s.meta.id);var pts=roundPts,bonus=isKid()?Store.finishGame(who,s.meta.id,{score:s.first,total:s.total,roundPts:pts,eg:egrade}):0;s.done=true;
    var review=s.review.length?s.review.slice(0,3):[s.q.why];
    world(s,'<div class="v2result"><span class="v2big" style="font-size:65px">'+(passed?'🏆':'🌱')+'</span><h2>'+(passed?'這次探險完成了！':'完成練習，再試一次會更熟！')+'</h2><div class="v2stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><div class="v2score">+'+(pts+bonus)+' 分</div><div class="v2metrics"><span>首次答對 '+s.first+'/'+s.total+'</span><span>最高連對 '+s.bestCombo+'</span></div>'+(stamp?'<p class="v2badge">✅ 新印章！自然 +100 分，獲得 5 💧</p>':'')+(dew?'<p class="v2hint">本輪印章與升級共獲得 '+dew+' 💧，可以到花園使用。</p>':'')+'<div class="v2review"><b>帶走的小知識</b>'+review.map(function(x){return '<p>'+esc(x)+'</p>'}).join('')+'</div><p class="v2hint">首次答對達 60% 才取得過關星星；重試仍能學習並得分。</p><div class="v2buttons"><button class="v2action" id="v2Again">再玩一次 ↻</button><button class="v2action" id="v2ResultBack">'+(s.meta.station?'回小島':'回選單')+'</button></div>'+(s.meta.station&&passed&&s.level<2?'<button class="v2action" id="v2NextLevel">下一關 →</button>':'')+'</div>');
    bind(el('#v2Again'),'click',function(){start(s.meta,s.level)});bind(el('#v2ResultBack'),'click',function(){var m=s.meta;stop();if(m.station)station(m);else backGameHome()});bind(el('#v2NextLevel'),'click',function(){start(s.meta,s.level+1)});if(passed){sfx('win');confetti(null,38)}say(passed?'完成了！把今天的新知識帶回花園吧！':'你完成練習了！照著提示再挑戰一次。','happy');
  }
  function install(){
    Object.keys(META).forEach(function(id){var m=META[id];if(m.sub==='math')MATH_IDS[id]=1;if(m.sub==='sci')SCI_IDS[id]=1;
      if(m.cover)PIC[id]=PATH+m.cover+'.webp';
      GAMES.push({id:id,hide:m.hide?1:undefined,sub:m.sub==='en'?undefined:m.sub,cls:'v2new feat'+(m.cover?' v2cov':''),ico:m.ico,img:m.cover?id:undefined,tag:'新冒險',zh:m.zh,en:m.en,d:m.d});
      GAME_FN[id]=function(){if(m.station)station(m);else start(m,0)};
      if(m.station){var s=STK[m.station];s.on=1;s.gz=m.zh;s.lv=m.levels;s.rz='自然印章與 5 💧';s.v2=true}
    });
    var cleanup0=cleanupGame;cleanupGame=function(){stop();cleanup0()};
    var home0=renderGameHome;renderGameHome=function(){home0();var gates=$('#gatesBox');if(gates&&!gOpen&&!gates.querySelector('.v2welcome')){var banner=document.createElement('div');banner.className='v2welcome';banner.innerHTML='<small>ADVENTURE EDITION · 2.0</small><h2>'+esc(nm())+'，今天想發現什麼？</h2><p>聽單字、修時鐘、做實驗。每一次探索，都是讓知識島長大的魔法。</p>';gates.prepend(banner)}var upd=document.querySelector('.gupd');if(upd)upd.textContent='新版 2.0 · 新增八款互動冒險與自然五站';
      if(gOpen==='sci'){var gb=$('#games');if(!gb.querySelector('.v2natureshelf')){var shelf=document.createElement('div');shelf.className='v2natureshelf';shelf.innerHTML=STN.map(function(s){var m=META[s.id],r=scRow(who,s.k);return '<button data-nature="'+s.id+'"><span>'+(m?m.ico:({mag:'🧲',circ:'💡',water:'💧',plant:'🌱',animal:'🐾'}[s.k]))+'</span><strong>'+esc(s.zh)+'</strong><small>'+(r[3]?'✅ 已收集印章':r[0]+r[1]+r[2]+' / 9 星')+'</small></button>'}).join('');gb.appendChild(shelf);shelf.querySelectorAll('[data-nature]').forEach(function(b){bind(b,'click',function(){startGame(GAMES.filter(function(g){return g.id===b.dataset.nature})[0])})})}}
    };
    var oldGate=renderGate;renderGate=function(){oldGate();gate.querySelectorAll('.kidcard').forEach(function(b){b.style.minHeight='112px'})};
    var rec0=renderRec;renderRec=function(){rec0();if(!who)return;var box=document.createElement('section');box.className='v2records';var ids=isKid()?[who]:recFilter==='all'?KIDS.map(function(k){return k.id}):[recFilter],rows=[];
      ids.forEach(function(id){var k=Store.kid(id);Object.keys(META).forEach(function(gid){var b=k.byGame[gid];if(b&&b.v2)rows.push({id:id,m:META[gid],v:b.v2})})});rows.sort(function(a,b){return b.v.updated-a.v.updated});if(!rows.length)return;
      box.innerHTML='<h3>📔 新冒險學習摘要</h3>'+rows.slice(0,12).map(function(r){return '<div class="v2record"><strong>'+esc(kidOf(r.id).short)+' · '+r.m.ico+' '+esc(r.m.zh)+'</strong><p>'+esc(r.v.grade||'')+'年級 · 首次答對 '+r.v.first+'/'+r.v.total+' · 重試 '+(r.v.wrong||0)+' 次 · 最高 '+r.v.stars+' 星</p>'+(r.v.review||[]).map(function(t){return '<p>💡 '+esc(t)+'</p>'}).join('')+'<small>'+new Date(r.v.updated).toLocaleString('zh-TW')+'</small></div>'}).join('');PANELS.rec.prepend(box);
    };
    var book0=renderBook;renderBook=function(){book0();if(!bookEl||!bookId)return;var k=Store.kid(bookId),rows=[];Object.keys(META).forEach(function(id){var b=k.byGame[id];if(b&&b.v2&&b.v2.review&&b.v2.review.length)rows.push({m:META[id],review:b.v2.review})});if(!rows.length)return;var section=document.createElement('section');section.className='v2records';section.innerHTML='<h3>💡 新冒險複習提示</h3>'+rows.map(function(r){return '<div class="v2record"><strong>'+r.m.ico+' '+esc(r.m.zh)+'</strong>'+r.review.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'}).join('');var target=bookEl.querySelector('#bkReviewPane')||bookEl.querySelector('.in');if(target)target.appendChild(section)};
    window.MiracleIslandV2={version:'2.0.0',games:Object.keys(META),stop:stop};
  }
  install();return {stop:stop};
})();
