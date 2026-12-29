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
    v2scale:{id:'v2scale',zh:'魔法秤',en:'Magic Scale',ico:'⚖️',bg:'clock',sub:'math',d:'讀秤、換算公斤和公克、估一估多重；二年級用蹺蹺板比輕重。'},
    v2decimal:{id:'v2decimal',zh:'小數果汁吧',en:'Decimal Juice Bar',ico:'🧃',bg:'kitchen',sub:'math',d:'量杯裡的 0.1 公升、數線上的小數，比大小、加加減減。'},
    v2circle:{id:'v2circle',zh:'圓形魔法陣',en:'Circle Magic',ico:'⭕',bg:'clock',sub:'math',d:'圓心、半徑、直徑，認識正方形和長方形；二年級認識形狀。'},
    v2table:{id:'v2table',zh:'小鎮統計站',en:'Town Data Desk',ico:'📊',bg:'clock',sub:'math',d:'看懂統計表和圖畫統計，找最多、算相差、加總。'},
    v2calendar:{id:'v2calendar',zh:'魔法月曆',en:'Magic Calendar',ico:'📅',bg:'clock',sub:'math',d:'看月曆找星期幾、算過幾天、認識大月小月；三年級加上日時分秒換算。'},
    v2story:{id:'v2story',zh:'應用題偵探',en:'Word Problem Detective',ico:'🔍',bg:'clock',sub:'math',d:'兩步驟應用題、估一估大約多少；先想先算什麼，再算什麼。'},
    v2divide:{id:'v2divide',zh:'分糖果工廠',en:'Candy Sharing Factory',ico:'🍬',bg:'kitchen',sub:'math',d:'平分、分裝，有餘數的除法，還有「至少要幾輛車」的生活題。'},
    v2pattern:{id:'v2pattern',zh:'規律魔法陣',en:'Pattern Magic',ico:'🔷',bg:'clock',sub:'math',d:'找圖形和數字的規律、正方體展開圖、剪剪拼拼；二年級量周長。'},
    v2force:{id:'v2force',zh:'力與光實驗室',en:'Force & Light Lab',ico:'🔦',bg:'kitchen',sub:'sci',d:'推力拉力、彈性和摩擦力；光直直走、遇到鏡子會反射。'},
    v2earth:{id:'v2earth',zh:'大地探險隊',en:'Earth Explorers',ico:'⛰️',bg:'kitchen',sub:'sci',d:'礫石砂黏土、水和風改變地表、地震來了怎麼辦。'},
    v2change:{id:'v2change',zh:'變化魔法屋',en:'Change Magic House',ico:'🔥',bg:'kitchen',sub:'sci',d:'重量和體積、燃燒三條件、生鏽和發酵，溫度帶來的變化。'},
    v2talk:{id:'v2talk',zh:'教室對話站',en:'Classroom Talk',ico:'💬',bg:'sky',sub:'en',d:'聽懂老師的教室英文、學會招呼和回應，拍拍音節、找重音。'},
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
  function companion(m){return m.id==='v2post'||m.id==='v2phonics'||m.id==='v2talk'?'owl':m.id==='v2fraction'||m.id==='v2cash'?'fox':m.id==='v2kitchen'||m.id==='v2earth'||m.id==='v2change'?'frog':m.id==='v2force'?'owl':m.id==='v2clock'||m.id==='v2measure'||m.id==='v2bricks'||m.id==='v2scale'||m.id==='v2circle'||m.id==='v2table'||m.id==='v2calendar'||m.id==='v2story'||m.id==='v2pattern'?'robot':m.id==='v2decimal'||m.id==='v2divide'?'fox':'frog'}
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
  /* ===== v157 下學期新冒險：魔法秤、小數果汁吧、圓形魔法陣、小鎮統計站、魔法月曆 ===== */
  function w3(correct,cands,fmt){fmt=fmt||function(v){return String(v)};var c=fmt(correct),out=[];mix(cands).forEach(function(v){var t=fmt(v);if(out.length<3&&t!==c&&out.indexOf(t)<0)out.push(t)});return [c,out]}
  function svgWrap(W,H,label,body){return '<svg viewBox="0 0 '+W+' '+H+'" style="width:min(100%,'+Math.min(W*1.4,520)+'px)" role="img" aria-label="'+esc(label)+'">'+body+'</svg>'}
  /* ---- 魔法秤 ---- */
  function dialSVG(val,max,major,minor,unitTxt,label){var cx=130,cy=130,r=100,b='<circle cx="130" cy="130" r="118" fill="#fff8e8" stroke="#c99a3b" stroke-width="6"/><circle cx="130" cy="130" r="104" fill="#fff" stroke="#e6d3a6"/>';
    for(var v=0;v<max;v+=minor){var a=-Math.PI/2+2*Math.PI*v/max,big=v%major===0,r1=big?84:92;b+='<line x1="'+(cx+Math.cos(a)*r1).toFixed(1)+'" y1="'+(cy+Math.sin(a)*r1).toFixed(1)+'" x2="'+(cx+Math.cos(a)*r).toFixed(1)+'" y2="'+(cy+Math.sin(a)*r).toFixed(1)+'" stroke="#3b4a66" stroke-width="'+(big?3:1.2)+'"/>';
      if(big)b+='<text x="'+(cx+Math.cos(a)*68).toFixed(1)+'" y="'+(cy+Math.sin(a)*68+5).toFixed(1)+'" font-size="14" font-weight="700" text-anchor="middle" fill="#253753">'+unitTxt(v)+'</text>'}
    var a=-Math.PI/2+2*Math.PI*val/max;b+='<line x1="130" y1="130" x2="'+(cx+Math.cos(a)*92).toFixed(1)+'" y2="'+(cy+Math.sin(a)*92).toFixed(1)+'" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/><circle cx="130" cy="130" r="9" fill="#e5484d"/>';
    return svgWrap(260,260,label,b)}
  var WITEMS=[['🍎','蘋果'],['🍉','西瓜'],['🎒','書包'],['🐱','小貓'],['📚','一疊書'],['🥕','紅蘿蔔'],['🧸','玩具熊'],['🍍','鳳梨']];
  function seesawSVG(L,R,heavyLeft){var t=heavyLeft?8:-8;return svgWrap(320,170,'蹺蹺板比重量','<polygon points="160,150 140,170 180,170" fill="#8a5a2b"/><g transform="rotate('+t+' 160 150)"><rect x="30" y="142" width="260" height="10" rx="5" fill="#c98b4a"/><text x="70" y="128" font-size="48" text-anchor="middle">'+L+'</text><text x="250" y="128" font-size="48" text-anchor="middle">'+R+'</text></g>')}
  function kgTxt(gm){var k=Math.floor(gm/1000),r=gm%1000;return (k?k+' 公斤':'')+(k&&r?' ':'')+(r||!k?r+' 公克':'')}
  function scaleQ(i,g){var t=i%4;
    if(g<=2){
      if(t===0||t===2){var it=mix(WITEMS).slice(0,2),hl=rand(2)===0;return choices('蹺蹺板往哪邊沉？哪一個比較重？',it[hl?0:1][1],[it[hl?1:0][1],'一樣重'],'蹺蹺板往重的那一邊沉下去，所以'+it[hl?0:1][1]+'比較重。',seesawSVG(it[0][0],it[1][0],hl),'m:wt-cmp')}
      if(t===1){var a=3+rand(6),b=1+rand(a-1),x=w3(a-b,[a-b+1,a-b-1,a+b,a-b+2].filter(function(v){return v>0}),function(v){return v+' 個積木'});return choices('蘋果和 '+a+' 個積木一樣重，香蕉和 '+b+' 個積木一樣重。蘋果比香蕉重幾個積木？',x[0],x[1],a+' − '+b+' = '+(a-b)+'，蘋果比香蕉重 '+(a-b)+' 個積木。',null,'m:wt-unit')}
      var kg=2+rand(8),x2=w3(kg,[kg+1,kg-1,kg+2,kg-2].filter(function(v){return v>0}),function(v){return v+' 公斤'});return choices('秤上的指針指著幾公斤？',x2[0],x2[1],'指針停在 '+kg+'，所以是 '+kg+' 公斤。',dialSVG(kg,10,1,1,function(v){return v},'秤'),'m:wt-read')}
    if(t===0){if(i%8===0){var v=(1+rand(18))*50,x=w3(v,[v+50,v-50,v+100,v-100,1000-v].filter(function(z){return z>0&&z<1000}),function(z){return z+' 公克'});return choices('秤上的東西有多重？',x[0],x[1],'一大格是 100 公克，一小格是 50 公克，指針指在 '+v+'，所以是 '+v+' 公克。',dialSVG(v,1000,100,50,function(z){return z},'1000 公克的秤'),'m:wt-read')}
      var gm=1000+(1+rand(9))*100,x3=w3(gm,[gm+100,gm-100,gm+1000,gm-200],kgTxt);return choices('這個秤最多 2 公斤。指針指著多重？',x3[0],x3[1],'一大格是 1 公斤，每一小格是 100 公克。指針過了 1 公斤再多 '+(gm-1000)+' 公克，所以是 '+kgTxt(gm)+'。',dialSVG(gm,2000,1000,100,function(z){return z/1000+'kg'},'2 公斤的秤'),'m:wt-read2')}
    if(t===1){var k=1+rand(4),r=(1+rand(9))*100,tot=k*1000+r;
      if(rand(2))return (function(){var x=w3(tot,[k*100+r,tot+100,tot-100,k*1000+r*10],function(z){return z+' 公克'});return choices(k+' 公斤 '+r+' 公克 = 幾公克？',x[0],x[1],'1 公斤 = 1000 公克，'+k+' 公斤 = '+(k*1000)+' 公克，再加 '+r+' 公克，共 '+tot+' 公克。',null,'m:kg-g')})();
      var x4=w3(tot,[tot+1000,tot-1000,tot+100,k*1000+Math.round(r/10)],kgTxt);return choices(tot+' 公克 = 幾公斤幾公克？',x4[0],x4[1],'每 1000 公克是 1 公斤：'+tot+' 公克 = '+k+' 公斤 '+r+' 公克。',null,'m:g-kg')}
    if(t===2){var a1=1+rand(4),a2=(1+rand(4))*100,b1=1+rand(3),b2=(1+rand(4))*100,add=rand(2)===0||a1*1000+a2<=b1*1000+b2;
      if(add){var s=(a1+b1)*1000+a2+b2,x5=w3(s,[s+1000,s-100,s+100,s-1000],kgTxt);return choices('媽媽買了 '+a1+' 公斤 '+a2+' 公克的米和 '+b1+' 公斤 '+b2+' 公克的麵粉，一共多重？',x5[0],x5[1],'公斤加公斤、公克加公克：'+(a1+b1)+' 公斤 '+(a2+b2)+' 公克。',null,'m:kg+')}
      var big=a1*1000+a2,sm=b1*1000+b2,d=big-sm;if(a2<b2){a2=b2+100;big=a1*1000+a2;d=big-sm}var x6=w3(d,[d+1000,d+100,d-100,big+sm],kgTxt);return choices('西瓜重 '+kgTxt(big)+'，鳳梨重 '+kgTxt(sm)+'。西瓜比鳳梨重多少？',x6[0],x6[1],'公斤減公斤、公克減公克：'+kgTxt(d)+'。',null,'m:kg-')}
    var Q=[['一瓶 1 公升的水大約重？','1 公斤',['1 公克','10 公斤','100 公克'],'1 公升的水大約是 1 公斤重。'],['一顆蘋果大約重？','200 公克',['200 公斤','2 公克','20 公斤'],'一顆蘋果大約 200 公克，用手掂一掂就知道不會到公斤那麼重。'],['一枚 1 元硬幣大約重？','4 公克',['4 公斤','400 公克','40 公斤'],'硬幣很輕，大約只有幾公克。'],['三年級小朋友大約重？','30 公斤',['30 公克','300 公斤','3 公斤'],'小朋友的體重用「公斤」量，大約 20～40 公斤。'],['哪一個用「公斤」量比較適合？','一袋米',['一顆糖果','一枝鉛筆','一張貼紙'],'很重的東西用公斤，很輕的東西用公克。一袋米比較重。']],q=Q[(i>>2)%Q.length];return choices(q[0],q[1],q[2],q[3],null,'m:wt-sense')}
  /* ---- 小數果汁吧 ---- */
  function juiceSVG(tenths){var full=Math.floor(tenths/10),part=tenths%10,n=full+(part?1:0),W=Math.max(1,n)*120+20,b='';
    for(var c=0;c<Math.max(1,n);c++){var x=20+c*120,fill=c<full?10:part;for(var k=0;k<10;k++){var y=170-k*15;b+='<rect x="'+x+'" y="'+y+'" width="90" height="15" fill="'+(k<fill?'#ffb547':'#fff')+'" stroke="#c2873a" stroke-width="1.2"/>'}b+='<text x="'+(x+45)+'" y="205" font-size="14" text-anchor="middle" fill="#253753">1 公升</text>'}
    return svgWrap(W,215,'量杯裡的果汁',b)}
  function lineSVG(lo,hi,step,val,lab){var n=Math.round((hi-lo)/step),W=Math.min(560,n*28+60),dx=(W-60)/n,b='<line x1="30" y1="60" x2="'+(W-30)+'" y2="60" stroke="#253753" stroke-width="3"/>';
    for(var k=0;k<=n;k++){var v=lo+k*step,x=30+k*dx,big=Math.abs(v-Math.round(v))<1e-9;b+='<line x1="'+x.toFixed(1)+'" y1="'+(big?46:52)+'" x2="'+x.toFixed(1)+'" y2="'+(big?74:68)+'" stroke="#253753" stroke-width="'+(big?2.5:1.2)+'"/>';if(big||lab)b+='<text x="'+x.toFixed(1)+'" y="96" font-size="14" font-weight="700" text-anchor="middle" fill="#253753">'+(Math.round(v*10)/10)+'</text>'}
    var xv=30+(val-lo)/step*dx;b+='<polygon points="'+xv.toFixed(1)+',42 '+(xv-9).toFixed(1)+',22 '+(xv+9).toFixed(1)+',22" fill="#e5484d"/>';return svgWrap(W,110,'數線',b)}
  function d1(v){return (Math.round(v*10)/10).toString()}
  function decimalQ(i,g){var t=i%4;
    if(g<=2){var lo=0,hi=20,v=1+rand(19);if(t%2===0){var x=w3(v,[v+1,v-1,v+2,v-2].filter(function(z){return z>=0&&z<=20}));return choices('紅色箭頭指著數線上的哪個數？',x[0],x[1],'從 0 開始一格一格往右數，箭頭停在 '+v+'。',lineSVG(lo,hi,1,v,false),'m:nl-int')}
      var a=2+rand(10),b=1+rand(6),x2=w3(a+b,[a+b+1,a+b-1,a-b,a+b+2]);return choices('在數線上從 '+a+' 往右走 '+b+' 格，會到哪個數？',x2[0],x2[1],a+' 往右 '+b+' 格就是 '+a+' + '+b+' = '+(a+b)+'。',lineSVG(0,20,1,a,false),'m:nl-add')}
    if(t===0){var tn=1+rand(19);if(tn%10===0)tn++;var x3=w3(tn/10,[tn/10+.1,tn/10-.1,tn,(tn%10)/10+1].filter(function(z){return z>0}),function(z){return d1(z)+' 公升'});return choices('量杯裡一共有幾公升果汁？（每個量杯是 1 公升，分成 10 格）',x3[0],x3[1],'1 公升平分成 10 格，1 格是 0.1 公升。'+(tn>=10?'滿滿 1 杯是 1 公升，':'')+'數一數共 '+tn+' 格，就是 '+d1(tn/10)+' 公升。',juiceSVG(tn),'m:dec-read')}
    if(t===1){var vv=1+rand(19);if(vv%10===0)vv+=1;var x4=w3(vv/10,[vv/10+.1,vv/10-.1,vv/10+1,vv].filter(function(z){return z>0}),d1);return choices('紅色箭頭指著多少？',x4[0],x4[1],'0 到 1 之間平分成 10 小格，每格 0.1。箭頭在第 '+vv+' 小格，就是 '+d1(vv/10)+'。',lineSVG(0,2,.1,vv/10,false),'m:dec-line')}
    if(t===2){var p=1+rand(19),q=1+rand(19);while(q===p)q=1+rand(19);var A=d1(p/10),B=d1(q/10);return choices(A+' 和 '+B+' 哪一個比較大？',p>q?A:B,[p>q?B:A,'一樣大'],'比一比有幾個 0.1：'+A+' 是 '+p+' 個 0.1，'+B+' 是 '+q+' 個 0.1，所以 '+(p>q?A:B)+' 比較大。',null,'m:dec-cmp')}
    var a5=1+rand(9),b5=1+rand(9),plus=rand(2)===0;if(!plus&&a5<b5){var tmp=a5;a5=b5;b5=tmp}if(!plus&&a5===b5)a5++;var big5=rand(2)?10:0,A5=(big5+a5)/10,B5=b5/10,R5=plus?A5+B5:A5-B5,x5=w3(R5,[R5+.1,R5-.1,R5+1,plus?A5-B5:A5+B5].filter(function(z){return z>=0&&Math.abs(z-R5)>1e-9}),d1);
    return choices(plus?'杯子裡有 '+d1(A5)+' 公升果汁，再倒進 '+d1(B5)+' 公升，一共幾公升？':'杯子裡有 '+d1(A5)+' 公升果汁，喝掉 '+d1(B5)+' 公升，還剩幾公升？',x5[0],x5[1],'把小數點對齊，一位一位算：'+d1(A5)+(plus?' + ':' − ')+d1(B5)+' = '+d1(R5)+'。',null,plus?'m:dec+':'m:dec-')}
  /* ---- 圓形魔法陣 ---- */
  function circleSVG(mark){var b='<circle cx="130" cy="120" r="90" fill="#eaf6ff" stroke="#2f80ed" stroke-width="4"/><circle cx="130" cy="120" r="5" fill="#253753"/>';
    if(mark==='r')b+='<line x1="130" y1="120" x2="208" y2="75" stroke="#e5484d" stroke-width="5"/>';
    if(mark==='d')b+='<line x1="40" y1="120" x2="220" y2="120" stroke="#e5484d" stroke-width="5"/>';
    if(mark==='c')b+='<circle cx="130" cy="120" r="10" fill="none" stroke="#e5484d" stroke-width="5"/>';
    if(mark==='p')b+='<circle cx="130" cy="120" r="90" fill="none" stroke="#e5484d" stroke-width="8"/>';
    if(mark==='x')b+='<line x1="60" y1="70" x2="215" y2="140" stroke="#e5484d" stroke-width="5"/>';
    return svgWrap(260,240,'圓',b)}
  function rectSVG(w,h,showLen){var s=22,W=w*s,H=h*s,ox=(300-W)/2,oy=20;return svgWrap(300,H+70,'四邊形','<rect x="'+ox+'" y="'+oy+'" width="'+W+'" height="'+H+'" fill="#fff3d6" stroke="#c98b4a" stroke-width="4"/>'+(showLen?'<text x="'+(ox+W/2)+'" y="'+(oy+H+26)+'" font-size="15" font-weight="700" text-anchor="middle" fill="#253753">'+w+' 公分</text><text x="'+(ox+W+10)+'" y="'+(oy+H/2+5)+'" font-size="15" font-weight="700" fill="#253753">'+h+' 公分</text>':''))}
  var SHAPES=[['三角形',3,'<polygon points="130,20 40,180 220,180" fill="#ffe1e6" stroke="#e5484d" stroke-width="4"/>'],['正方形',4,'<rect x="50" y="20" width="160" height="160" fill="#e5f6ff" stroke="#2f80ed" stroke-width="4"/>'],['長方形',4,'<rect x="20" y="50" width="220" height="110" fill="#eaffe6" stroke="#2f9e44" stroke-width="4"/>'],['圓形',0,'<circle cx="130" cy="100" r="85" fill="#fff3d6" stroke="#c98b4a" stroke-width="4"/>'],['五邊形',5,'<polygon points="130,15 220,80 185,185 75,185 40,80" fill="#f1e6ff" stroke="#7a4cff" stroke-width="4"/>']];
  function circleQ(i,g){var t=i%4;
    if(g<=2){var s=SHAPES[rand(SHAPES.length)];if(t%2===0){var x=w3(s[0],SHAPES.map(function(z){return z[0]}));return choices('這是什麼形狀？',x[0],x[1],'看邊和角：'+(s[1]?s[0]+'有 '+s[1]+' 條邊、'+s[1]+' 個角。':'圓形沒有邊也沒有角，是一條彎彎的線圍起來。'),svgWrap(260,200,s[0],s[2]),'m:shape')}
      var s2=SHAPES.filter(function(z){return z[1]})[rand(4)],x2=w3(s2[1],[3,4,5,6,0]);return choices('這個'+s2[0]+'有幾個角？',x2[0],x2[1],'一個一個角數過去：'+s2[0]+'有 '+s2[1]+' 個角。',svgWrap(260,200,s2[0],s2[2]),'m:shape-n')}
    if(t===0){var mk=['r','d','c','p'][rand(4)],nm={r:'半徑',d:'直徑',c:'圓心',p:'圓周'}[mk],x3=w3(nm,['半徑','直徑','圓心','圓周']);return choices('紅色標出來的是圓的什麼？',x3[0],x3[1],{r:'從圓心連到圓周上的線段是「半徑」。',d:'穿過圓心、兩端都在圓周上的線段是「直徑」。',c:'圓正中間的那一點是「圓心」，圓規的針就插在這裡。',p:'圍成圓的那一條彎彎的線叫「圓周」。'}[mk],circleSVG(mk),'m:circle-part')}
    if(t===1){var r=2+rand(9),toD=rand(2)===0,ans=toD?r*2:r,x4=w3(ans,[ans+1,ans-1,toD?r:r*2,ans*2,ans+2].filter(function(z){return z>0}),function(z){return z+' 公分'});return choices(toD?'一個圓的半徑是 '+r+' 公分，直徑是幾公分？':'一個圓的直徑是 '+(r*2)+' 公分，半徑是幾公分？',x4[0],x4[1],'直徑是半徑的 2 倍：'+(toD?r+' × 2 = '+(r*2):(r*2)+' ÷ 2 = '+r)+' 公分。',circleSVG(toD?'r':'d'),'m:circle-rd')}
    if(t===2){var Q=[['用圓規畫圓，圓規兩腳張開 4 公分，畫出來的圓半徑是多少？','4 公分',['8 公分','2 公分','4 毫米'],'圓規兩腳張開的距離就是半徑。'],['同一個圓裡，所有的半徑都一樣長嗎？','都一樣長',['不一樣長','只有兩條一樣長','看位置決定'],'圓周上每一點到圓心的距離都相同，所以半徑都一樣長。'],['紅色線段沒有穿過圓心，它是直徑嗎？','不是直徑',['是直徑','是半徑','是圓心'],'直徑一定要穿過圓心。這條線沒有穿過圓心，所以不是直徑。'],['一個圓有幾條直徑？','無數條',['1 條','2 條','4 條'],'穿過圓心的線段都是直徑，可以畫出無數條。']],q=Q[(i>>2)%Q.length];return choices(q[0],q[1],q[2],q[3],q[0].indexOf('紅色')>=0?circleSVG('x'):null,'m:circle-c')}
    var sq=rand(2)===0,w=3+rand(6),h=sq?w:Math.max(2,w-1-rand(3));if(!sq&&h===w)h=w-1;var Q2=rand(3);
    if(Q2===0)return choices('這個四邊形是正方形還是長方形？',sq?'正方形':'長方形',[sq?'長方形':'正方形','三角形','圓形'],sq?'四條邊一樣長、四個角都是直角，是正方形。':'四個角都是直角，對邊一樣長、長邊和短邊不一樣，是長方形。',rectSVG(w,h,true),'m:rect');
    if(Q2===1)return choices((sq?'正方形':'長方形')+'有幾個直角？','4 個',['2 個','3 個','0 個'],'正方形和長方形的四個角都是直角。',rectSVG(w,h,false),'m:rect-ang');
    var pr=2*(w+h),x5=w3(pr,[w+h,w*h,pr+2,pr-2].filter(function(z){return z>0}),function(z){return z+' 公分'});return choices('這個'+(sq?'正方形':'長方形')+'四條邊加起來一共幾公分？',x5[0],x5[1],(sq?'正方形四邊一樣長：'+w+' × 4 = '+pr:'長方形兩條長邊、兩條短邊：'+w+' + '+h+' + '+w+' + '+h+' = '+pr)+' 公分。',rectSVG(w,h,true),'m:rect-p')}
  /* ---- 小鎮統計站 ---- */
  var TFR=[['🍎','蘋果'],['🍌','香蕉'],['🍇','葡萄'],['🍉','西瓜'],['🍓','草莓']];
  function tableSVG(head,rows,label){var cw=Math.max(80,Math.floor(300/head.length)),W=cw*head.length+20,H=36*(rows.length+1)+20,b='';
    head.forEach(function(h,c){b+='<rect x="'+(10+c*cw)+'" y="10" width="'+cw+'" height="36" fill="#2f80ed"/><text x="'+(10+c*cw+cw/2)+'" y="34" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">'+esc(h)+'</text>'});
    rows.forEach(function(r,y){r.forEach(function(v,c){b+='<rect x="'+(10+c*cw)+'" y="'+(46+y*36)+'" width="'+cw+'" height="36" fill="'+(y%2?'#f3f8ff':'#fff')+'" stroke="#c9d9ee"/><text x="'+(10+c*cw+cw/2)+'" y="'+(70+y*36)+'" font-size="15" text-anchor="middle" fill="#253753">'+esc(String(v))+'</text>'})});
    return svgWrap(W,H,label,b)}
  function pictoSVG(data){var H=data.length*44+20,b='';data.forEach(function(d,y){b+='<text x="10" y="'+(40+y*44)+'" font-size="15" font-weight="700" fill="#253753">'+esc(d[1])+'</text>';for(var k=0;k<d[2];k++)b+='<text x="'+(70+k*30)+'" y="'+(42+y*44)+'" font-size="24">'+d[0]+'</text>'});return svgWrap(400,H,'圖畫統計',b)}
  function tableQ(i,g){var t=i%4,fr=mix(TFR).slice(0,g<=2?3:4),cnt=fr.map(function(){return 2+rand(g<=2?6:10)});
    while(new Set(cnt).size<cnt.length)cnt=fr.map(function(){return 2+rand(g<=2?6:10)});
    var mxI=cnt.indexOf(Math.max.apply(null,cnt)),mnI=cnt.indexOf(Math.min.apply(null,cnt));
    if(g<=2){var data=fr.map(function(f,k){return [f[0],f[1],cnt[k]]});
      if(t===2){var CL=[['水果',['🍎 蘋果','🍌 香蕉','🍇 葡萄','🍓 草莓']],['文具',['✏️ 鉛筆','📏 尺','📒 筆記本','✂️ 剪刀']],['動物',['🐶 小狗','🐱 小貓','🐰 兔子','🐟 魚']]],ca=mix(CL).slice(0,2),na=1+rand(4),nb=1+rand(4);while(nb===na)nb=1+rand(4);var items=mix(ca[0][1]).slice(0,na).concat(mix(ca[1][1]).slice(0,nb)),askA=rand(2)===0,ans=askA?na:nb,xc=w3(ans,[na+nb,askA?nb:na,ans+1,ans-1].filter(function(v){return v>0}),function(v){return v+' 個'});
        return choices('把下面的東西分成「'+ca[0][0]+'」和「'+ca[1][0]+'」兩類。「'+(askA?ca[0][0]:ca[1][0])+'」有幾個？　'+mix(items).join('、'),xc[0],xc[1],'先一個一個分類：'+ca[0][0]+'有 '+na+' 個，'+ca[1][0]+'有 '+nb+' 個。',null,'m:classify')}
      if(t%3===0)return choices('全班最喜歡哪一種水果的人最多？',fr[mxI][1],fr.filter(function(f,k){return k!==mxI}).map(function(f){return f[1]}),'數一數每一排的圖案，'+fr[mxI][1]+'有 '+cnt[mxI]+' 個，最多。',pictoSVG(data),'m:picto-max');
      var k=rand(fr.length),x=w3(cnt[k],[cnt[k]+1,cnt[k]-1,cnt[k]+2].filter(function(z){return z>0}),function(z){return z+' 人'});return choices('喜歡'+fr[k][1]+'的有幾人？（一個圖案代表 1 人）',x[0],x[1],'數一數'+fr[k][1]+'那一排有 '+cnt[k]+' 個圖案，就是 '+cnt[k]+' 人。',pictoSVG(data),'m:picto-n')}
    var rows=fr.map(function(f,k){return [f[0]+' '+f[1],cnt[k]]}),tb=tableSVG(['水果','人數'],rows,'喜歡的水果統計表');
    if(t===0)return choices('三年二班喜歡哪一種水果的人最多？',fr[mxI][1],fr.filter(function(f,k){return k!==mxI}).map(function(f){return f[1]}).slice(0,3),'比較「人數」那一欄，'+fr[mxI][1]+' '+cnt[mxI]+' 人最多。',tb,'m:tab-max');
    if(t===1){var d=cnt[mxI]-cnt[mnI],x2=w3(d,[d+1,d-1,cnt[mxI]+cnt[mnI],d+2].filter(function(z){return z>0}),function(z){return z+' 人'});return choices('喜歡'+fr[mxI][1]+'的比喜歡'+fr[mnI][1]+'的多幾人？',x2[0],x2[1],cnt[mxI]+' − '+cnt[mnI]+' = '+d+' 人。',tb,'m:tab-diff')}
    if(t===2){var sum=cnt.reduce(function(a,b){return a+b},0),x3=w3(sum,[sum+1,sum-1,sum+2,sum-2,sum+10],function(z){return z+' 人'});return choices('這張表一共統計了幾人？',x3[0],x3[1],'把每一種水果的人數加起來：'+cnt.join(' + ')+' = '+sum+' 人。',tb,'m:tab-sum')}
    var cls=['一班','二班'],bg=cls.map(function(){return [2+rand(12),2+rand(12)]}),rows2=cls.map(function(c,k){return [c,bg[k][0],bg[k][1]]}),tb2=tableSVG(['班級','男生','女生'],rows2,'二維統計表'),qa=rand(3);
    if(qa===0){var c2=rand(2),sx=rand(2),v=bg[c2][sx],x4=w3(v,[bg[c2][1-sx],bg[1-c2][sx],v+1,v-1].filter(function(z){return z>0}),function(z){return z+' 人'});return choices(cls[c2]+'的'+(sx?'女生':'男生')+'有幾人？',x4[0],x4[1],'先找「'+cls[c2]+'」那一列，再往右找「'+(sx?'女生':'男生')+'」那一欄，交叉的格子是 '+v+'。',tb2,'m:tab2-read')}
    var sx2=rand(2),tot2=bg[0][sx2]+bg[1][sx2],x5=w3(tot2,[tot2+1,tot2-1,bg[0][0]+bg[0][1],tot2+2].filter(function(z){return z>0}),function(z){return z+' 人'});return choices('兩班的'+(sx2?'女生':'男生')+'一共有幾人？',x5[0],x5[1],'把「'+(sx2?'女生':'男生')+'」那一欄上下相加：'+bg[0][sx2]+' + '+bg[1][sx2]+' = '+tot2+' 人。',tb2,'m:tab2-sum')}
  /* ---- 魔法月曆 ---- */
  var WK=['日','一','二','三','四','五','六'];
  function mdays(y,m){return new Date(y,m,0).getDate()}
  function calSVG(y,m,hl){var first=new Date(y,m-1,1).getDay(),n=mdays(y,m),rowsN=Math.ceil((first+n)/7),cw=44,b='<text x="164" y="26" font-size="18" font-weight="800" text-anchor="middle" fill="#253753">'+y+' 年 '+m+' 月</text>';
    WK.forEach(function(w,c){b+='<text x="'+(10+c*cw+cw/2)+'" y="54" font-size="14" font-weight="700" text-anchor="middle" fill="'+(c===0||c===6?'#e5484d':'#253753')+'">'+w+'</text>'});
    for(var d=1;d<=n;d++){var p=first+d-1,c=p%7,r=Math.floor(p/7),x=10+c*cw,yy=64+r*38,on=hl&&hl.indexOf(d)>=0;b+='<rect x="'+(x+2)+'" y="'+yy+'" width="'+(cw-4)+'" height="34" rx="8" fill="'+(on?'#ffcf3d':'#fff')+'" stroke="#d9e3f0"/><text x="'+(x+cw/2)+'" y="'+(yy+23)+'" font-size="15" font-weight="'+(on?800:600)+'" text-anchor="middle" fill="'+(c===0||c===6?'#e5484d':'#253753')+'">'+d+'</text>'}
    return svgWrap(328,64+rowsN*38+10,y+'年'+m+'月月曆',b)}
  function calendarQ(i,g){var t=i%4,y=2027,m=1+rand(12),n=mdays(y,m);
    if(t===0){var d=1+rand(n),wd=new Date(y,m-1,d).getDay(),x=w3('星期'+WK[wd],WK.map(function(w){return '星期'+w}));return choices(m+' 月 '+d+' 日是星期幾？',x[0],x[1],'在月曆上找到 '+d+' 號，往上看它在哪一欄：星期'+WK[wd]+'。',calSVG(y,m,[d]),'m:cal-wd')}
    if(t===1){if(rand(2)){var d2=1+rand(n-8),k=[7,3,5,7][rand(4)],dd=d2+k,x2=w3(dd,[dd+1,dd-1,d2+k*2,dd+7].filter(function(z){return z>0&&z<=31}),function(z){return m+' 月 '+z+' 日'});return choices('今天是 '+m+' 月 '+d2+' 日，再過 '+k+' 天是幾月幾日？',x2[0],x2[1],d2+' + '+k+' = '+dd+'，所以是 '+m+' 月 '+dd+' 日。'+(k===7?'過 7 天剛好是下個星期的同一天。':''),calSVG(y,m,[d2]),'m:cal-add')}
      var wd2=rand(7),cnt=0,list=[];for(var q=1;q<=n;q++)if(new Date(y,m-1,q).getDay()===wd2){cnt++;list.push(q)}var x3=w3(cnt,[4,5,3,6]);return choices(y+' 年 '+m+' 月有幾個星期'+WK[wd2]+'？',x3[0],x3[1],'數一數星期'+WK[wd2]+'那一欄：'+list.join('、')+' 號，共 '+cnt+' 個。',calSVG(y,m,list),'m:cal-cnt')}
    if(t===2){var Q=[['一年有幾個月？','12 個月',['10 個月','7 個月','30 個月'],'一年有 1 月到 12 月，共 12 個月。'],['一個星期有幾天？','7 天',['5 天','10 天','12 天'],'星期日、一、二、三、四、五、六，共 7 天。'],['下面哪一個月有 31 天（大月）？',['1 月','3 月','5 月','7 月','8 月','10 月','12 月'][rand(7)],['4 月','6 月','9 月'],'大月有 31 天：1、3、5、7、8、10、12 月。4、6、9、11 月是小月，有 30 天。'],['2027 年的 2 月有幾天？','28 天',['30 天','31 天','29 天'],'2 月比較特別，平年有 28 天，閏年有 29 天。2027 年是平年，有 28 天。'],['下面哪一個月只有 30 天（小月）？',['4 月','6 月','9 月','11 月'][rand(4)],['1 月','7 月','12 月'],'小月有 30 天：4、6、9、11 月。'],['星期三的後兩天是星期幾？','星期五',['星期四','星期六','星期一'],'星期三往後數兩天：星期四、星期五。']],qq=Q[(i>>2)%Q.length];return choices(qq[0],qq[1],qq[2],qq[3],null,'m:cal-fact')}
    if(g<=2){var wdA=rand(7),k2=1+rand(5),ans=(wdA+k2)%7,x4=w3('星期'+WK[ans],WK.map(function(w){return '星期'+w}));return choices('今天是星期'+WK[wdA]+'，再過 '+k2+' 天是星期幾？',x4[0],x4[1],'從星期'+WK[wdA]+'往後數 '+k2+' 天，是星期'+WK[ans]+'。一個星期 7 天，數完星期六就回到星期日。',null,'m:cal-wk')}
    var T=[['1 天 = 幾小時？','24 小時',['12 小時','60 小時','10 小時'],'一天有 24 小時。'],['1 小時 = 幾分鐘？','60 分鐘',['100 分鐘','24 分鐘','30 分鐘'],'1 小時 = 60 分鐘。']],h=1+rand(3),mm=(1+rand(5))*10,mi=2+rand(4);
    T.push([h+' 小時 '+mm+' 分鐘 = 幾分鐘？',(h*60+mm)+' 分鐘',[(h*100+mm)+' 分鐘',(h*60+mm+10)+' 分鐘',(h+mm)+' 分鐘'],h+' 小時 = '+(h*60)+' 分鐘，再加 '+mm+' 分鐘，共 '+(h*60+mm)+' 分鐘。']);
    T.push([mi+' 分鐘 = 幾秒？',(mi*60)+' 秒',[(mi*100)+' 秒',(mi*10)+' 秒',(mi*60+30)+' 秒'],'1 分鐘 = 60 秒，'+mi+' × 60 = '+(mi*60)+' 秒。']);
    T.push(['2 天 = 幾小時？','48 小時',['24 小時','36 小時','60 小時'],'1 天 24 小時，2 天就是 24 × 2 = 48 小時。']);
    var tq=T[rand(T.length)];return choices(tq[0],tq[1],tq[2],tq[3],null,'m:time-unit')}

  /* ===== v157 補課綱缺口：應用題偵探（兩步驟、估算）、分糖果工廠（有餘數除法、平分）、規律魔法陣（規律、展開圖、周長） ===== */
  var PPL=['小明','小華','小美','阿寶','小安','小芸'],THG=[['彈珠','顆'],['貼紙','張'],['餅乾','片'],['鉛筆','枝'],['糖果','顆']];
  function storyQ(i,g){var t=i%4,p=pick(PPL),th=pick(THG),u=th[1],fmt=function(v){return v+' '+u};
    if(g<=2){
      if(t===0||t===2){var a=20+rand(70),b=10+rand(40),ra=Math.round(a/10)*10,rb=Math.round(b/10)*10,s=ra+rb,x=w3(s,[s+10,s-10,a+b,s+20].filter(function(v){return v>0}),function(v){return '大約 '+v});
        return choices(p+'有 '+a+' '+u+th[0]+'，又拿到 '+b+' '+u+'。用「估一估」：大約有幾'+u+'？（先把兩個數都看成最接近的整十）',x[0],x[1],a+' 大約是 '+ra+'，'+b+' 大約是 '+rb+'，'+ra+' + '+rb+' = '+s+'。',null,'m:est2')}
      if(t===1){var a1=30+rand(40),b1=5+rand(15),c1=5+rand(15),r=a1-b1-c1,x1=w3(r,[r+b1,r+c1,a1-b1,r+10,r-1].filter(function(v){return v>0}),fmt);
        return choices(p+'有 '+a1+' '+u+th[0]+'，送給妹妹 '+b1+' '+u+'，又送給弟弟 '+c1+' '+u+'，還剩幾'+u+'？',x1[0],x1[1],'先算送出去：'+a1+' − '+b1+' = '+(a1-b1)+'，再 '+(a1-b1)+' − '+c1+' = '+r+'。',null,'m:two2')}
      var k=2+rand(4),n=2+rand(4),add=1+rand(6),tot=k*n+add,x2=w3(tot,[k*n,tot+k,tot-1,k+n+add],fmt);
      return choices('每盒有 '+k+' '+u+th[0]+'，'+p+'買了 '+n+' 盒，又多拿 '+add+' '+u+'，一共有幾'+u+'？',x2[0],x2[1],'先算 '+n+' 盒：'+k+' × '+n+' = '+(k*n)+'，再加 '+add+'：'+tot+'。',null,'m:two2b')}
    if(t===0){var A=100+rand(800),B=100+rand(800),rA=Math.round(A/100)*100,rB=Math.round(B/100)*100,plus=rand(2)===0||A<B;if(!plus&&rA<=rB){plus=true}
      var E=plus?rA+rB:rA-rB,x3=w3(E,[E+100,E-100,E+200,plus?A+B:A-B].filter(function(v){return v>0}),function(v){return '大約 '+v+' 元'});
      return choices(plus?'書包 '+A+' 元、外套 '+B+' 元。估一估，兩樣大約共要多少元？（先看成最接近的整百）':'媽媽帶了 '+A+' 元，買了 '+B+' 元的東西。估一估，大約剩多少元？（先看成最接近的整百）',x3[0],x3[1],A+' 大約是 '+rA+'，'+B+' 大約是 '+rB+'，'+rA+(plus?' + ':' − ')+rB+' = '+E+'。',null,'m:est3')}
    if(t===1){var per=3+rand(7),bx=2+rand(5),kids=[2,3,4,5,6].filter(function(z){return per*bx%z===0&&per*bx/z>1}),kk=kids.length?pick(kids):1;
      if(kk===1){per=4;bx=3;kk=2}var each=per*bx/kk,x4=w3(each,[per*bx,each+1,each-1,per+bx].filter(function(v){return v>0}),fmt);
      return choices('一盒有 '+per+' '+u+th[0]+'，買了 '+bx+' 盒，平分給 '+kk+' 個人，每人分到幾'+u+'？',x4[0],x4[1],'先算全部：'+per+' × '+bx+' = '+(per*bx)+'，再平分：'+(per*bx)+' ÷ '+kk+' = '+each+'。',null,'m:two3a')}
    if(t===2){var a5=2+rand(4),b5=2+rand(5),c5=2+rand(4),r5=a5*b5*c5,x5=w3(r5,[a5*b5+c5,r5+a5*b5,a5+b5+c5,r5-c5].filter(function(v){return v>0}),function(v){return v+' 顆'});
      return choices('一包有 '+a5+' 顆糖，一盒有 '+b5+' 包，'+p+'買了 '+c5+' 盒，一共有幾顆糖？',x5[0],x5[1],'連乘：'+a5+' × '+b5+' = '+(a5*b5)+'（一盒），'+(a5*b5)+' × '+c5+' = '+r5+'。',null,'m:two3b')}
    var price=10+rand(40),n6=2+rand(4),pay=Math.ceil(price*n6/100)*100;if(pay===price*n6)pay+=100;var ch=pay-price*n6,x6=w3(ch,[pay-price,price*n6,ch+price,ch-10].filter(function(v){return v>0}),function(v){return v+' 元'});
    return choices('一枝筆 '+price+' 元，'+p+'買了 '+n6+' 枝，付了 '+pay+' 元，可以找回多少元？',x6[0],x6[1],'先算總價：'+price+' × '+n6+' = '+(price*n6)+' 元，再 '+pay+' − '+(price*n6)+' = '+ch+' 元。',null,'m:two3c')}
  function candySVG(total,group,label){var cols=Math.min(10,total),rows=Math.ceil(total/cols),b='';for(var k=0;k<total;k++){var gi=Math.floor(k/group),full=gi<Math.floor(total/group),x=16+(k%cols)*26,y=18+Math.floor(k/cols)*26;b+='<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(full?['#ff7aa8','#6cc4ff','#ffc84a','#7ad27a','#b18cff','#ff9e5e'][gi%6]:'#c9cfd8')+'" stroke="#fff" stroke-width="2"/>'}
    return svgWrap(cols*26+8,rows*26+12,label,b)}
  function divideQ(i,g){var t=i%4,th=pick(THG),u=th[1];
    if(g<=2){var per=2+rand(4),n=2+rand(4),tot=per*n;
      if(t%2===0){var x=w3(per,[per+1,per-1,n,tot].filter(function(v){return v>0}),function(v){return v+' '+u});return choices(tot+' '+u+th[0]+'平分給 '+n+' 個人，每人分到幾'+u+'？',x[0],x[1],'一人一'+u+'輪流分，分完每人有 '+per+' '+u+'。'+n+' × '+per+' = '+tot+'。',candySVG(tot,per,'平分糖果'),'m:share2')}
      var x2=w3(n,[n+1,n-1,per,tot].filter(function(v){return v>0}),function(v){return v+' 人'});return choices(tot+' '+u+th[0]+'，每人分 '+per+' '+u+'，可以分給幾個人？',x2[0],x2[1],'每 '+per+' '+u+'圈成一份，共圈出 '+n+' 份。',candySVG(tot,per,'分裝'),'m:share2b')}
    var d=2+rand(8),q=2+rand(8),r=rand(d),tot2=d*q+r;
    if(t===0){var x3=w3(q+' 顆，剩 '+r+' 顆',[(q+1)+' 顆，剩 '+r+' 顆',q+' 顆，剩 '+(r+1)+' 顆',(q-1)+' 顆，剩 '+(r+d)+' 顆',q+' 顆，剩 '+(r?0:1)+' 顆']);
      return choices(tot2+' 顆糖平分給 '+d+' 個人，每人分到幾顆？還剩幾顆？',x3[0],x3[1],d+' × '+q+' = '+(d*q)+'，'+tot2+' − '+(d*q)+' = '+r+'。剩下的 '+r+' 顆比 '+d+' 少，不能再平分。',candySVG(tot2,d,'有餘數的除法'),'m:div-r')}
    if(t===1){var x4=w3(tot2+' ÷ '+d+' = '+q+' … '+r,[tot2+' ÷ '+d+' = '+(q+1)+' … '+r,tot2+' ÷ '+d+' = '+q+' … '+(r+d),tot2+' ÷ '+d+' = '+(q-1)+' … '+(r+d)].filter(function(z){return z!==tot2+' ÷ '+d+' = '+q+' … '+r}));
      return choices('哪一個算式是對的？（… 後面是餘數）',x4[0],x4[1],d+' × '+q+' + '+r+' = '+tot2+'，而且餘數 '+r+' 一定要比除數 '+d+' 小。',null,'m:div-eq')}
    if(t===2){var cap=3+rand(5),ppl=10+rand(30);if(ppl%cap===0)ppl++;var need=Math.ceil(ppl/cap),x5=w3(need,[need-1,need+1,Math.floor(ppl/cap)+2].filter(function(v){return v>0}),function(v){return v+' 輛'});
      return choices(ppl+' 個人去郊遊，每輛車最多坐 '+cap+' 人，至少要幾輛車？',x5[0],x5[1],ppl+' ÷ '+cap+' = '+Math.floor(ppl/cap)+' … '+(ppl%cap)+'，剩下的 '+(ppl%cap)+' 人也要坐車，所以要再多 1 輛，共 '+need+' 輛。',null,'m:div-up')}
    var big=Math.floor(tot2/d)*d===tot2?tot2+1:tot2,qq=Math.floor(big/d),rr=big%d,x6=w3(qq,[qq+1,qq-1,big-d].filter(function(v){return v>0}),function(v){return v+' 盒'});
    return choices(big+' 顆蛋，每 '+d+' 顆裝一盒，可以裝滿幾盒？',x6[0],x6[1],big+' ÷ '+d+' = '+qq+' … '+rr+'，剩下 '+rr+' 顆裝不滿一盒，所以只能裝滿 '+qq+' 盒。',null,'m:div-down')}
  /* 展開圖：0~5 是能摺成正方體的，6~8 不能 */
  var NETS=[[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]],[[0,0],[0,1],[1,1],[2,1],[3,1],[3,2]],[[1,0],[0,1],[1,1],[2,1],[3,1],[2,2]],[[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]],[[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]],[[0,1],[1,1],[2,1],[2,0],[3,0],[4,0]],
    [[0,1],[1,1],[2,1],[3,1],[1,0],[2,0]],[[0,0],[1,0],[2,0],[3,0],[4,0],[2,1]],[[0,0],[1,0],[0,1],[1,1],[2,1],[3,1]]];
  function netSVG(n){var c=26,mx=0,my=0;n.forEach(function(p){mx=Math.max(mx,p[0]);my=Math.max(my,p[1])});return '<svg viewBox="0 0 '+((mx+1)*c+8)+' '+((my+1)*c+8)+'" style="width:'+((mx+1)*c+8)+'px;max-width:100%" aria-hidden="true">'+n.map(function(p){return '<rect x="'+(4+p[0]*c)+'" y="'+(4+p[1]*c)+'" width="'+c+'" height="'+c+'" fill="#ffe7a6" stroke="#c98b4a" stroke-width="2"/>'}).join('')+'</svg>'}
  function gridShapeSVG(cells){var c=30,mx=0,my=0;cells.forEach(function(p){mx=Math.max(mx,p[0]);my=Math.max(my,p[1])});var W=(mx+3)*c,H=(my+3)*c,b='';for(var x=0;x<=mx+2;x++)for(var y=0;y<=my+2;y++)b+='<rect x="'+(x*c)+'" y="'+(y*c)+'" width="'+c+'" height="'+c+'" fill="none" stroke="#d9e3f0"/>';
    cells.forEach(function(p){b+='<rect x="'+((p[0]+1)*c)+'" y="'+((p[1]+1)*c)+'" width="'+c+'" height="'+c+'" fill="#b9e6ff" stroke="#2f80ed" stroke-width="2"/>'});return svgWrap(W,H,'方格上的圖形',b)}
  function perim(cells){var set={},p=0;cells.forEach(function(c){set[c[0]+','+c[1]]=1});cells.forEach(function(c){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){if(!set[(c[0]+d[0])+','+(c[1]+d[1])])p++})});return p}
  var SHP=[[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[3,0]]];
  function patternQ(i,g){var t=i%4;
    if(t===0){var EM=[['🔴','🔵'],['⭐','🌙','☀️'],['🍎','🍎','🍌'],['🐶','🐱','🐱']],pat=pick(EM),n=pat.length,len=n*2+1+rand(n),seq=[];for(var k=0;k<len;k++)seq.push(pat[k%n]);var ans=pat[len%n],opts=[];['🔴','🔵','⭐','🌙','☀️','🍎','🍌','🐶','🐱'].forEach(function(e){if(e!==ans&&opts.length<3&&(pat.indexOf(e)>=0||opts.length<1))opts.push(e)});while(opts.length<3){var e2=pick(['🟢','🟡','🌸','🍇']);if(opts.indexOf(e2)<0&&e2!==ans)opts.push(e2)}
      return choices('照規律，下一個是什麼？　'+seq.join(' ')+' ？',ans,opts,'每 '+n+' 個一組重複：'+pat.join(' ')+'，所以下一個是 '+ans+'。',null,'m:pat-shape')}
    if(t===1){var st=1+rand(g<=2?10:20),d=g<=2?pick([2,5,10]):pick([3,4,6,7,9,11,25]),mul=g>2&&rand(3)===0,s=[st];for(var k2=1;k2<5;k2++)s.push(mul?s[k2-1]*2:s[k2-1]+d);if(mul&&s[0]>12){s=[1,2,4,8,16];}var nx=mul?s[4]*2:s[4]+d,x=w3(nx,[nx+1,nx-1,mul?s[4]+s[3]:nx+d,nx-d],function(v){return String(v)});
      return choices('找規律：'+s.slice(0,5).join('、')+'、？',x[0],x[1],mul?'每一個數都是前一個的 2 倍，'+s[4]+' × 2 = '+nx+'。':'每次都多 '+d+'，'+s[4]+' + '+d+' = '+nx+'。',null,'m:pat-num')}
    if(g<=2){var sh=pick(SHP),pp=perim(sh),x2=w3(pp,[pp+2,pp-2,sh.length,pp+1].filter(function(v){return v>0}),function(v){return v+' 公分'});
      return choices('每一小格的邊長是 1 公分。藍色圖形一圈（周長）是幾公分？',x2[0],x2[1],'沿著藍色圖形的外框走一圈，一條邊一條邊數，共 '+pp+' 條，所以周長 '+pp+' 公分。',gridShapeSVG(sh),'m:perim')}
    if(t===2){var good=rand(2)===0,ni=good?rand(6):6+rand(3);return choices('這個展開圖，可以摺成一個正方體嗎？',good?'可以摺成正方體':'不能摺成正方體',[good?'不能摺成正方體':'可以摺成正方體'],good?'把中間連成一排的面當成側面，上下各有一面當蓋子和底，剛好圍成正方體。':'摺起來會有兩個面疊在一起，另一邊卻空著，所以摺不成正方體。',netSVG(NETS[ni]),'m:net')}
    var Q=[['兩個一樣的直角三角形，可以拼成下面哪一種形狀？','長方形',['圓形','五邊形','半圓形'],'兩個一樣的直角三角形，把長邊（斜邊）對齊拼起來，就是長方形（或正方形）。'],['一張正方形紙沿著對角線剪開，會得到什麼？','2 個一樣的三角形',['2 個長方形','4 個正方形','1 個圓形'],'正方形沿對角線剪開，得到兩個一樣大的三角形。'],['把長方形剪成兩半再重新拼起來，面積會怎樣？','面積不變',['面積變大','面積變小','面積變成 0'],'剪開再拼，紙的大小沒有增加也沒有減少，所以面積不變。'],['一個正方體有幾個面？','6 個',['4 個','8 個','12 個'],'正方體有上、下、前、後、左、右 6 個面，每個面都是正方形。'],['正方體的展開圖，一共有幾個正方形？','6 個',['4 個','5 個','8 個'],'正方體有 6 個面，所以展開圖有 6 個正方形。']],q=Q[(i>>2)%Q.length];
    return choices(q[0],q[1],q[2],q[3],null,'m:cut')}

  /* ===== v157 自然缺口：力與光實驗室、大地探險隊、變化魔法屋 ===== */
  function arrowSVG(items,label){var b='';items.forEach(function(it,k){var y=40+k*60;b+='<rect x="20" y="'+(y-18)+'" width="44" height="36" rx="6" fill="#ffd98a" stroke="#c98b4a" stroke-width="2"/><text x="42" y="'+(y+6)+'" font-size="18" text-anchor="middle">📦</text><line x1="70" y1="'+y+'" x2="'+(70+it[0])+'" y2="'+y+'" stroke="#e5484d" stroke-width="6"/><polygon points="'+(74+it[0])+','+y+' '+(60+it[0])+','+(y-10)+' '+(60+it[0])+','+(y+10)+'" fill="#e5484d"/><text x="'+(86+it[0])+'" y="'+(y+6)+'" font-size="16" font-weight="800" fill="#253753">'+it[1]+'</text>'});return svgWrap(320,items.length*60+20,label,b)}
  function mirrorSVG(){return svgWrap(300,170,'光照到鏡子','<rect x="40" y="140" width="220" height="10" fill="#9fc6e8" stroke="#4a7aa8"/><line x1="40" y1="20" x2="150" y2="138" stroke="#ffb800" stroke-width="5"/><line x1="150" y1="138" x2="260" y2="20" stroke="#ffb800" stroke-width="5" stroke-dasharray="8 6"/><text x="40" y="16" font-size="22">🔦</text><text x="250" y="16" font-size="14" font-weight="800" fill="#253753">？</text><text x="128" y="166" font-size="13" fill="#253753">鏡子</text>')}
  function layersSVG(){return svgWrap(280,190,'倒進水裡沉澱的土','<rect x="70" y="10" width="140" height="170" rx="10" fill="#e6f4ff" stroke="#6b8aa8" stroke-width="3"/><rect x="74" y="140" width="132" height="36" fill="#9a7b5a"/><rect x="74" y="110" width="132" height="30" fill="#c9a77a"/><rect x="74" y="86" width="132" height="24" fill="#a88c7a" opacity=".85"/><text x="220" y="164" font-size="13" fill="#253753">A</text><text x="220" y="130" font-size="13" fill="#253753">B</text><text x="220" y="102" font-size="13" fill="#253753">C</text>')}
  var SQ={
   v2force:[
    ['用手把門推開，這是哪一種力？','推力',['拉力','磁力','沒有用力'],'把東西往外推開，是推力；往自己這邊拉，是拉力。'],
    ['拉開抽屜時，手對抽屜用的是什麼力？','拉力',['推力','浮力','磁力'],'往自己的方向拉，就是拉力。'],
    ['用力捏黏土，黏土變扁了。這說明力可以改變物體的什麼？','形狀',['顏色','重量','味道'],'力可以改變物體的形狀，也可以改變它的運動。'],
    ['踢足球時，球從停著變成飛出去。這說明力可以改變什麼？','物體的運動',['物體的顏色','物體的材料','物體的味道'],'力可以讓停著的東西動起來，也可以讓動的東西停下或轉彎。'],
    ['圖中用箭頭表示推箱子的力，哪一個箱子被推的力最大？','箭頭最長的 C',['箭頭最短的 A','B','三個一樣大'],'箭頭越長，代表力越大；箭頭指的方向就是用力的方向。',function(){return arrowSVG([[40,'A'],[90,'B'],[150,'C']],'用箭頭表示力')}],
    ['拉長橡皮筋，一放手它就縮回去。這是因為橡皮筋有什麼性質？','彈性',['磁性','溶解','導電'],'受力會變形、不受力會恢復原狀，這種性質叫彈性。'],
    ['彈簧下面掛越重的東西，彈簧會怎麼樣？','拉得越長',['變得越短','完全不變','變成紅色'],'掛的東西越重，拉彈簧的力越大，彈簧伸得越長。彈簧秤就是用這個道理。'],
    ['下面哪一個東西「沒有」用到彈性？','玻璃杯',['彈簧床','橡皮筋','跳跳球'],'玻璃杯受力不會變形再恢復，用力太大反而會破。'],
    ['在粗糙的地毯上推玩具車，比在光滑的地板上推難，是因為什麼？','地毯的摩擦力比較大',['地毯比較香','玩具車變重了','地板有磁力'],'表面越粗糙，摩擦力越大，東西越不容易滑動。'],
    ['手電筒的光可以穿過彎彎的水管照到另一頭嗎？','不行，光是直直前進的',['可以，光會轉彎','只有晚上可以','光會變成水'],'光沿著直線前進，所以遇到彎曲的管子就照不過去。'],
    ['手電筒照向鏡子，光會怎樣？','被鏡子反射，改變方向',['穿過鏡子消失','被鏡子吃掉','變成聲音'],'光照到鏡子這種光滑的表面，會反射回來、改變前進的方向。',mirrorSVG],
    ['汽車的照後鏡可以看到後面的車，是利用光的什麼性質？','反射',['溶解','彈性','蒸發'],'後面車子的光照到鏡子反射進司機眼睛，所以看得到後方。'],
    ['潛望鏡可以從牆後面看到另一邊，裡面主要裝了什麼？','兩面鏡子',['一顆燈泡','一塊磁鐵','一個彈簧'],'光照到上面的鏡子轉彎往下，再被下面的鏡子反射進眼睛。'],
    ['我們看得到書上的字，是因為什麼？','光照到書再反射進眼睛',['眼睛會發光','書會發光','字會發出聲音'],'大部分物體自己不發光，是反射了光，我們才看得到。'],
    ['影子是怎麼產生的？','光直直前進被物體擋住',['光會轉彎','物體會發黑光','影子是水做的'],'光沿直線前進，被不透光的物體擋住，後面就形成影子。'],
    ['用放大鏡和鏡子比較，鏡子主要的作用是？','反射光',['讓字變大','讓東西變熱','發出聲音'],'鏡子會反射光，所以可以照出我們的樣子。']],
   v2earth:[
    ['礫石、砂、黏土三種，顆粒最大的是哪一種？','礫石',['砂','黏土','一樣大'],'礫石顆粒最大，砂其次，黏土的顆粒最細小。'],
    ['把相同的水倒進礫石、砂、黏土，哪一種的水流得最快、最不保水？','礫石',['黏土','砂','一樣快'],'礫石顆粒大、縫隙大，水很快就流走；黏土縫隙小，最能保水。'],
    ['哪一種土最能把水留住？','黏土',['礫石','沙漠的沙','石頭'],'黏土顆粒細、縫隙小，最能保水，但太黏也容易積水。'],
    ['把土倒進水裡攪一攪再靜置，最下面沉的是哪一種？','顆粒最大、最重的礫石（A）',['最細的黏土（C）','砂（B）','全部浮在水上'],'顆粒越大越重越先沉到底，所以由下往上是礫石、砂、黏土。',layersSVG],
    ['土壤裡黑黑的、由落葉和動物遺體分解變成的東西叫什麼？','腐植質',['礫石','鹽巴','塑膠'],'腐植質讓土壤更肥沃，適合植物生長。'],
    ['大石頭經過很久的風吹、日曬、雨淋，慢慢碎裂變小，這叫什麼？','風化',['融化','溶解','發酵'],'岩石長時間受到風、水、溫度變化的影響而碎裂，叫做風化。'],
    ['河流的上游水流很急，常常會把河道切得深深的，這是水的什麼作用？','侵蝕',['堆積','蒸發','凝固'],'流水沖刷地表、帶走土石，叫侵蝕。'],
    ['河流到了下游，水流變慢，砂和泥會怎樣？','慢慢沉下來堆積',['往上飛','變成岩石馬上消失','往上游流回去'],'水流變慢，搬不動的砂土就堆積下來，形成平原或沙洲。'],
    ['海浪長時間拍打海岸的岩石，會形成什麼？','海蝕洞、海蝕平台等地形',['高山','火山','冰河'],'海浪的侵蝕會把海岸雕出各種特別的地形，例如野柳。'],
    ['沙漠裡的岩石被風吹得奇形怪狀，主要是什麼的作用？','風',['雪','火','動物'],'風帶著沙粒長時間吹打岩石，也會改變地表。'],
    ['地震發生時，在教室裡應該怎麼做？','趴下、掩護、穩住',['馬上衝出教室','站到窗戶旁邊','搭電梯下樓'],'先趴下、躲到桌子下掩護頭頸、抓穩桌腳，等搖晃停了再依指示疏散。'],
    ['地震時為什麼不能搭電梯？','電梯可能停電卡住或故障',['電梯太慢','電梯會變熱','電梯不准小孩搭'],'地震可能造成停電或電梯故障，被困在裡面很危險。'],
    ['家裡的「防災包」最適合放什麼？','水、乾糧、手電筒、急救用品',['玩具和遊戲機','漫畫書','新衣服'],'防災包要放災難時維持生活和安全需要的東西。'],
    ['台灣為什麼常常發生地震？','台灣在板塊交界的地方',['台灣太熱','台灣的人太多','台灣常下雨'],'台灣位在歐亞板塊和菲律賓海板塊交界，板塊擠壓所以地震多。'],
    ['山坡地大量砍樹，下大雨時容易發生什麼？','土石流',['下雪','地震','日食'],'樹根能抓住土壤，砍掉樹木後土石容易被大雨沖下來。'],
    ['下面哪一個做法可以減少土壤被雨水沖走？','多種樹、種草保護地表',['把山坡的樹砍光','在河邊亂倒垃圾','把草地鋪滿水泥再沖水'],'植物的根能抓住土壤，減少侵蝕。']],
   v2change:[
    ['一樣大小的鐵塊和木塊，哪一個比較重？','鐵塊',['木塊','一樣重','看顏色決定'],'體積一樣時，不同材料的重量不一樣，鐵塊比木塊重。'],
    ['比較兩個東西有多重，最準確的工具是？','秤',['尺','溫度計','時鐘'],'用秤可以量出重量；用手掂只能大約比較。'],
    ['把石頭放進裝水的量杯，水位上升了，水位上升的多少代表什麼？','石頭的體積',['石頭的重量','石頭的顏色','石頭的溫度'],'石頭佔了水的空間，水位上升多少就是石頭的體積。'],
    ['一公斤的棉花和一公斤的鐵，哪一個比較重？','一樣重',['鐵比較重','棉花比較重','不能比較'],'都是一公斤，重量一樣；只是棉花的體積大很多。'],
    ['把一塊黏土捏成小狗的形狀，黏土的重量會怎樣？','不變',['變重','變輕','變成 0'],'形狀改變了，但黏土的多少沒變，所以重量不變。'],
    ['東西要燒起來，需要哪三樣條件？','可以燒的東西、空氣（氧氣）、夠高的溫度',['水、沙、石頭','冰塊、風、鹽','只要有火柴盒'],'可燃物、助燃物（氧氣）和達到燃點的溫度，缺一樣就燒不起來。'],
    ['用杯子蓋住點燃的蠟燭，蠟燭很快熄滅了，原因是？','杯子裡的空氣（氧氣）用完了',['杯子太冷','蠟燭變重了','杯子有磁力'],'燃燒需要氧氣，蓋住後氧氣用完，火就熄滅。'],
    ['油鍋起火時，最好的滅火方法是？','關火並蓋上鍋蓋',['用水潑','用嘴吹','用扇子搧'],'蓋上鍋蓋隔絕空氣；油鍋起火用水潑會讓火噴濺更危險。'],
    ['鐵釘放在潮濕的地方很容易生鏽，生鏽需要什麼？','水和空氣',['只要陽光','只要黑暗','只要冷氣'],'鐵和水、空氣中的氧氣作用，就會生鏽。'],
    ['下面哪一個方法最能防止腳踏車生鏽？','保持乾燥，塗油或上漆',['常常淋雨','泡在水裡','用鹽水擦'],'隔絕水和空氣、保持乾燥，就不容易生鏽。'],
    ['做麵包時麵團會膨脹，是什麼的作用？','酵母菌發酵',['鹽巴融化','麵粉生鏽','麵團燃燒'],'酵母菌發酵會產生氣體，讓麵團膨脹鬆軟。'],
    ['麵團放在哪裡發酵得比較快？','溫暖的地方',['冷凍庫','冰塊上','冰箱裡'],'溫暖的溫度讓酵母菌比較活潑，發酵比較快。'],
    ['牛奶放在室溫太久會變酸，放冰箱比較不容易壞，是因為？','溫度低，細菌長得慢',['冰箱有香味','冰箱會發光','牛奶怕黑'],'低溫讓細菌生長變慢，食物就比較不容易腐壞。'],
    ['方糖放進熱水和冷水，哪一杯溶解得比較快？','熱水',['冷水','一樣快','都不會溶解'],'溫度越高，糖溶解得越快。'],
    ['下面哪一種變化「不能」再變回原來的樣子？','紙燒成灰',['冰融化成水','水結成冰','巧克力融化再凝固'],'燃燒是不可逆的變化；融化和凝固可以來回變化。'],
    ['鐵生鏽以後，鐵鏽和原本的鐵一樣嗎？','不一樣，變成了新的物質',['完全一樣','只是變髒了','擦一擦就回去了'],'生鏽是鐵變成新的物質（鐵鏽），顏色和性質都改變了。']]};
  function sciQ(m,i,s){var P=SQ[m.id];if(!s.qo||s.qo.length<s.total){var idx=[];for(var k=0;k<P.length;k++)idx.push(k);s.qo=mix(idx)}var q=P[s.qo[i%s.qo.length]];return choices(q[0],q[1],q[2].slice(),q[3],q[4]?q[4]():null,'s:'+m.id)}

  /* ===== v157 英文缺口：教室對話站（教室用語、招呼與回應、音節、重音、語調） ===== */
  var TCMD=[['Stand up.','站起來'],['Sit down.','坐下'],['Open your book.','打開你的書'],['Close your book.','闔上你的書'],['Raise your hand.','舉手'],['Line up.','排隊'],['Be quiet, please.','請安靜'],['Listen carefully.','仔細聽'],['Look at the board.','看黑板'],['Take out your pencil.','拿出你的鉛筆'],['Come here, please.','請過來'],['Clean up your desk.','整理你的桌子']];
  var TRESP=[['How are you?','I\'m fine, thank you.',['Goodbye.','I\'m ten.','It\'s a cat.']],['Thank you.','You\'re welcome.',['Good morning.','I\'m sorry.','Yes, it is.']],['Nice to meet you.','Nice to meet you, too.',['See you.','No, thanks.','I\'m hungry.']],['I\'m sorry.','That\'s OK.',['You\'re welcome.','Good night.','How old are you?']],['What\'s your name?','My name is Dave.',['I\'m fine.','It\'s red.','I like apples.']],['How old are you?','I\'m nine years old.',['I\'m fine.','My name is Ray.','It\'s Monday.']],['Good morning!','Good morning!',['Good night!','Goodbye!','You\'re welcome.']],['See you tomorrow.','See you.',['Nice to meet you.','Thank you.','I\'m sorry.']],['May I go to the restroom?','Yes, you may.',['No, I\'m fine.','It\'s a pen.','I\'m eight.']]];
  var TSYL=[['cat','🐱',1],['dog','🐶',1],['fish','🐟',1],['apple','🍎',2],['tiger','🐯',2],['monkey','🐒',2],['pencil','✏️',2],['rabbit','🐰',2],['banana','🍌',3],['elephant','🐘',3],['computer','💻',3],['butterfly','🦋',3],['hamburger','🍔',3],['watermelon','🍉',4],['kangaroo','🦘',3],['pizza','🍕',2]];
  var TSTR=[['apple','AP-ple',['ap-PLE']],['banana','ba-NA-na',['BA-na-na','ba-na-NA']],['computer','com-PU-ter',['COM-pu-ter','com-pu-TER']],['elephant','EL-e-phant',['el-E-phant','el-e-PHANT']],['tomato','to-MA-to',['TO-ma-to','to-ma-TO']],['guitar','gui-TAR',['GUI-tar']],['balloon','bal-LOON',['BAL-loon']],['kangaroo','kan-ga-ROO',['KAN-ga-roo','kan-GA-roo']],['monkey','MON-key',['mon-KEY']],['potato','po-TA-to',['PO-ta-to','po-ta-TO']],['giraffe','gi-RAFFE',['GI-raffe']],['pizza','PIZ-za',['piz-ZA']]];
  var TCUL=[['在日本，人們打招呼常常怎麼做？','鞠躬',['碰鼻子','雙手合十','拍肩膀'],'日本人見面常常彎腰鞠躬表示禮貌。'],['在泰國，人們打招呼常常怎麼做？','雙手合十',['鞠躬','擁抱親臉頰','握拳碰碰'],'泰國人雙手合十放在胸前，說 Sawasdee。'],['在美國，第一次見面的大人常常怎麼打招呼？','握手並說 Nice to meet you.',['跪下來','雙手合十','背對對方'],'握手是很多西方國家常見的打招呼方式。'],['紐西蘭的毛利人有一種傳統打招呼方式是？','碰碰鼻子和額頭',['鞠躬','握拳','拍手三下'],'毛利人的傳統招呼叫 hongi，鼻子和額頭輕輕相碰。'],['英文問句 Are you OK? 唸的時候，句子最後的聲音通常？','往上揚 ↗',['往下降 ↘','完全不變','要大叫'],'用 Yes 或 No 回答的問句，句尾通常上揚。'],['英文 I like cats. 這種一般的句子，句尾聲音通常？','往下降 ↘',['往上揚 ↗','突然停住','唱成歌'],'一般的直述句，句尾通常下降。']];
  function talkQ(i,g,s){var t=i%4,q;
    if(t===0){var c=pick(TCMD),x=w3(c[1],TCMD.map(function(z){return z[1]}));q=choices('老師說了一句話，是什麼意思？',x[0],x[1],c[0]+' 的意思是「'+c[1]+'」。',null,'e:cmd');q.kind='hear';q.say=c[0];return q}
    if(t===1){var r=pick(TRESP);q=choices('朋友對你說：「'+r[0]+'」你要怎麼回答？',r[1],r[2].slice(),'聽到 '+r[0]+'，可以回答 '+r[1],null,'e:resp');q.kind='hear';q.say=r[0];return q}
    if(t===2||g<=2&&t===3&&i%8===3){var w=pick(TSYL),x2=w3(w[2]+' 拍',[1,2,3,4].map(function(n){return n+' 拍'}));q=choices('聽一聽，'+w[1]+' '+w[0]+' 要拍幾下（有幾個音節）？',x2[0],x2[1],w[0]+' 有 '+w[2]+' 個音節，一個音節拍一下。',null,'e:syl');q.kind='hear';q.say=w[0];return q}
    if(i%8===3){var st=pick(TSTR);q=choices('聽一聽，'+st[0]+' 哪個部分唸得最重？（大寫是重音）',st[1],st[2].slice(),st[0]+' 的重音在 '+st[1]+'，大寫的地方要唸重、唸長一點。',null,'e:stress');q.kind='hear';q.say=st[0];if(q.opts.length<3)q.opts.push({label:'每個部分一樣重',ok:false});return q}
    var cu=TCUL[(i>>2)%TCUL.length];return choices(cu[0],cu[1],cu[2].slice(),cu[3],null,'e:culture')}

  function make(s){var m=s.meta,g=s.grade,i=s.index,lv=s.level,csub=m.station?null:m.id==='v2post'?'e':m.sub==='math'?'m':null,CL=csub&&isKid()&&PGX&&PGX.chal?PGX.chal(who,csub):0;g=Math.min(6,g+CL);/* 挑戰等級越高，題目照高年級出 */
    if(m.id==='v2phonics')return phonicsQ(i,g,s);
    if(m.id==='v2talk')return talkQ(i,g,s);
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
    if(m.id==='v2scale')return scaleQ(i,g);if(m.id==='v2decimal')return decimalQ(i,g);if(m.id==='v2circle')return circleQ(i,g);if(m.id==='v2table')return tableQ(i,g);if(m.id==='v2calendar')return calendarQ(i,g);if(m.id==='v2story')return storyQ(i,g);if(m.id==='v2divide')return divideQ(i,g);if(m.id==='v2pattern')return patternQ(i,g);if(SQ[m.id])return sciQ(m,i,s);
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
