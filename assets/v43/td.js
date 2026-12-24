/* ========== 魔法城堡保衛戰 v43（塔防） ==========
   index.html 第一次玩才載入這個檔，然後呼叫 TD.start(容器, api)；離開遊戲時 cleanupGame() 會呼叫 TD.stop()。
   玩法：答對題目得到魔法石 → 點發光的圓台蓋魔法塔 → 擋住沿著石板路走向城堡的搗蛋怪。第 7 波是混亂大魔王。
   題目全部來自 api.q()（原本的英文／數學／自然題庫），第 4 波與魔王前會出現「封印咒語」複習之前答錯的題目。
   畫面用 Canvas 2D 畫（720×1080 的邏輯座標，CSS 自動縮放），題目、按鈕、選單都是一般 HTML，方便點、也方便讀。 */
(function(){
'use strict';
var W=720,H=1080,B='assets/v43/',M='assets/img/soc-';
var ART={bg:B+'td-bg.webp',pad:B+'td-pad.webp',gem:B+'td-gem.webp',boss:B+'td-boss.webp'};
for(var i=1;i<=6;i++)ART['t'+i]=B+'td-tower-'+i+'.webp';
var MON={slime:'m_slime-33463e739f',bucket:'m_bucket-a8238b8361',ghost:'s_ghost-81bf0f068a',flame:'s_flame-39fb9b5c8a',blue:'m_blue-a6832d7e3f',
  cat:'m_cat-393fc44c0b',cyclops:'m_cyclops-89819c131e',snow:'m_snow-0ba0748eb8',yeti:'m_yeti-9c9f48f018',boar:'s_boar-36a29e728e',fire:'m_fire-ca98132cfa',
  red:'m_red-be2e84ba0b',purple:'m_purple-284915f07d',ice:'s_ice-f78be6d0b8',wizard:'s_wizard-77e657a88c',bat:'m_bat-ade099acb1',kslime:'s_slime-7869c7f330'};
for(var k in MON)ART[k]=M+MON[k]+'.webp';
ART.meteor='assets/v45/td-meteor.webp';
/* 三張地圖：草地（原本）、冰雪、火山；石板路顏色跟著地圖換，才看得清楚 */
var MAPS={grass:{n:'草原城堡',img:null,road:['rgba(60,45,20,.28)','#c9ad7a','#ecdcb4','rgba(185,150,95,.7)']},
  ice:{n:'冰雪城堡',img:'assets/v45/td-bg-ice.webp',road:['rgba(40,60,110,.32)','#8299c0','#e6eef8','rgba(120,150,195,.75)']},
  volcano:{n:'火山城堡',img:'assets/v45/td-bg-volcano.webp',road:['rgba(20,8,0,.4)','#5e4632','#8f7155','rgba(255,170,80,.65)']}},MAPK=['grass','ice','volcano'];
function loadImg(k,url){if(IM[k]||!url)return Promise.resolve();return new Promise(function(res){var im=new Image();im.onload=function(){IM[k]=im;res()};im.onerror=function(){res()};im.src=url})}
function nianOn(){try{return !!(global_cny()&&IM.nian)}catch(e){return false}}
function global_cny(){return window.RTCny&&window.RTCny.active&&window.RTCny.active()}

/* 搗蛋怪：hp、sp 是倍率，sz 是畫的大小，dmg 是走到城堡扣幾顆心 */
var ET={slime:{hp:1,sp:1,sz:66},bucket:{hp:1.2,sp:.95,sz:68},blue:{hp:1.1,sp:1,sz:68},cat:{hp:1,sp:1.1,sz:66},
  ghost:{hp:.6,sp:1.45,sz:58},flame:{hp:.6,sp:1.5,sz:58},bat:{hp:.75,sp:1.4,sz:66},
  cyclops:{hp:1.6,sp:.85,sz:74},snow:{hp:1.5,sp:.85,sz:74},fire:{hp:1.4,sp:.95,sz:72},red:{hp:1.4,sp:.95,sz:72},
  yeti:{hp:2.4,sp:.7,sz:84},boar:{hp:2.2,sp:.75,sz:78},ice:{hp:1.8,sp:.8,sz:68},purple:{hp:2,sp:.85,sz:76},wizard:{hp:1.5,sp:.9,sz:66},kslime:{hp:3,sp:.7,sz:82,dmg:2}};
var WAVES=[[['slime',6]],[['slime',4],['bucket',4],['cat',2]],[['ghost',5],['blue',5]],[['cyclops',4],['flame',6],['bat',3]],
  [['snow',5],['fire',4],['boar',2]],[['yeti',3],['red',4],['ice',3],['ghost',6]],[['purple',3],['wizard',4],['kslime',2],['boss',1]]];
var NW=WAVES.length;
/* 今日城堡挑戰：每天固定一種特殊規則（大家同一天玩到的一樣），用日期當種子 */
var MODS={fast:{n:'⚡ 搗蛋怪跑得比較快',sp:1.2},rich:{n:'💎 魔法石大放送：一開始就有 14 顆',gems:14},fragile:{n:'🏰 城堡只有 6 顆心',hp:6},tough:{n:'🛡️ 搗蛋怪比較耐打',hpm:1.25}},MODK=['fast','rich','fragile','tough'];
function hashS(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rngOf(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
/* 魔法塔：c 價錢、r 射程、cd 冷卻秒數、d 傷害 */
var TW=[null,
  {n:'字母魔法塔',s:'連發魔法方塊',c:4,r:190,cd:.55,d:2,col:'#5fd3ff'},
  {n:'數字齒輪砲',s:'砲彈會爆炸',c:5,r:215,cd:1.35,d:6,sp:62,col:'#ffcf4a'},
  {n:'實驗燒瓶塔',s:'毒霧持續傷害',c:5,r:185,cd:1.1,d:2,sp:72,poi:1.6,col:'#6ee07a'},
  {n:'石獅守衛',s:'近身猛力吼',c:6,r:145,cd:.9,d:6,col:'#ffb36b'},
  {n:'冰晶塔',s:'讓怪物變慢',c:5,r:175,cd:1,d:1,slow:.5,col:'#a9ecff'},
  {n:'雷電風車塔',s:'閃電一次打很多隻',c:7,r:175,cd:1.6,d:3,ch:3,col:'#fff36b'}];
var P=[[150,1130],[150,905],[565,905],[565,690],[155,690],[155,480],[565,480],[565,305],[360,305],[360,200]];
var PADS=[[330,1012],[520,1012],[330,797],[470,797],[655,797],[300,585],[450,585],[88,392],[255,392],[420,392],[655,585]];
var SEG=[],LEN=0;(function(){for(var i=1;i<P.length;i++){var a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);SEG.push({a:a,b:b,l:l,s:LEN});LEN+=l}})();
function posAt(s){if(s<=0)return {x:P[0][0],y:P[0][1],dx:0};for(var i=0;i<SEG.length;i++){var g=SEG[i];if(s<=g.s+g.l){var t=(s-g.s)/g.l;return {x:g.a[0]+(g.b[0]-g.a[0])*t,y:g.a[1]+(g.b[1]-g.a[1])*t,dx:g.b[0]-g.a[0]}}}
  var e=P[P.length-1];return {x:e[0],y:e[1],dx:0}}

var IM={},imgP=null;
function loadArt(){if(imgP)return imgP;imgP=Promise.all(Object.keys(ART).map(function(k){return new Promise(function(res){var im=new Image();im.decoding='async';im.onload=function(){IM[k]=im;res()};im.onerror=function(){res()};im.src=ART[k]})}));return imgP}

var CSS='.td{display:grid;gap:10px;justify-items:center;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;padding-bottom:6px}'+
'.tdstage{container-type:inline-size;position:relative;width:min(100%,420px);aspect-ratio:2/3;border-radius:18px;overflow:hidden;box-shadow:0 6px 22px rgba(40,30,90,.25);background:#7cc46a;touch-action:manipulation}'+
'.tdstage canvas{display:block;width:100%;height:100%}'+
'.tdhud{position:absolute;left:0;right:0;top:0;display:flex;gap:6px;align-items:center;padding:8px;pointer-events:none;flex-wrap:wrap}'+
'.tdpill{white-space:nowrap;display:inline-flex;align-items:center;gap:4px;background:rgba(32,24,80,.72);color:#fff;border-radius:999px;padding:4px 10px;font-weight:700;font-size:15px;line-height:1.2;font-variant-numeric:tabular-nums;box-shadow:0 2px 6px rgba(0,0,0,.2)}'+
'.tdpill img{width:20px;height:20px}.tdpill.gem{background:rgba(26,60,160,.8)}.tdpill.bump{animation:tdbump .35s}'+
'.tdhud .sp{flex:1}.tdhud button{pointer-events:auto;border:0;border-radius:999px;background:rgba(255,255,255,.9);color:#3a2f7a;font-weight:800;font-size:14px;padding:6px 11px;min-height:34px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.2)}'+
'.tdhud button[aria-pressed=true]{background:#ffd54a}'+
'.tdtip{position:absolute;left:50%;top:104px;transform:translateX(-50%);width:max-content;max-width:92%;background:rgba(255,255,255,.94);color:#3a2f7a;border-radius:14px;padding:8px 12px;font-weight:700;font-size:15px;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.2);pointer-events:none}'+
'.tdgo{position:absolute;left:50%;top:50px;transform:translateX(-50%);border:0;border-radius:999px;background:linear-gradient(#ff8a5b,#f0554a);color:#fff;font-weight:800;font-size:17px;padding:10px 18px;min-height:48px;box-shadow:0 4px 0 #b83a33,0 6px 14px rgba(0,0,0,.25);cursor:pointer;white-space:nowrap}'+
'.tdgo small{font-size:12px;opacity:.9;margin-left:6px}.tdgo:active{transform:translateX(-50%) translateY(3px);box-shadow:0 1px 0 #b83a33}'+
'.tdbb{position:absolute;left:50%;top:50px;transform:translateX(-50%);width:66%;height:22px;border-radius:11px;background:#3b2266;box-shadow:0 0 0 3px rgba(30,15,60,.75);overflow:hidden;pointer-events:none}'+
'.tdbb i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#d68bff,#a34ee6);transition:width .2s}.tdbb span{position:relative;z-index:1;display:block;text-align:center;color:#fff;font-weight:800;font-size:13px;line-height:22px}'+
'.tdban{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);background:rgba(40,25,100,.86);color:#fff;border-radius:18px;padding:14px 22px;font-size:22px;font-weight:800;text-align:center;pointer-events:none;animation:tdban 1.8s forwards;white-space:nowrap}'+
'.tdban small{display:block;font-size:14px;font-weight:600;opacity:.9;margin-top:4px}'+
'.tdmenu{position:absolute;z-index:3;width:min(92%,300px);background:#fffaf0;border-radius:16px;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.35);color:#3a2f7a}'+
'.tdmenu h4{margin:0 0 6px;font-size:15px;display:flex;justify-content:space-between;align-items:center}.tdmenu h4 button{border:0;background:none;font-size:22px;line-height:1;color:#7a6fb0;cursor:pointer;min-width:34px;min-height:34px}'+
'.tdmg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}'+
'.tdmg button,.tdup{border:2px solid #e6dcff;background:#fff;border-radius:12px;padding:4px 2px 6px;display:flex;flex-direction:column;align-items:center;gap:1px;font:inherit;color:#3a2f7a;cursor:pointer;min-height:44px}'+
'.tdmg img{height:52px;width:auto;max-width:100%}.tdmg b{font-size:12px;line-height:1.2}.tdmg small{font-size:11px;color:#7a6fb0;line-height:1.2}'+
'.tdc{display:inline-flex;align-items:center;gap:2px;font-weight:800;font-size:13px;color:#2950c8}.tdc img{width:16px;height:16px}'+
'.tdmg button:disabled,.tdup:disabled{opacity:.45;cursor:default}.tdmg button.need .tdc{color:#c0392b}'+
'.tdup{flex-direction:row;justify-content:center;gap:8px;width:100%;padding:8px;font-weight:800;font-size:15px;margin-top:6px}'+
'.tdinfo{font-size:13px;line-height:1.5;margin:0 0 4px}'+
'.tdq{width:min(100%,560px);background:#fff;border-radius:18px;padding:10px 12px 12px;box-shadow:0 3px 12px rgba(60,40,140,.12);display:flex;flex-direction:column;gap:8px}'+
'.tdqh{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;color:#7a6fb0}.tdqh img{width:16px;height:16px;vertical-align:-3px}'+
'.tdqa{min-height:52px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center;font-size:18px;font-weight:700;color:#2d2466;line-height:1.4}'+
'.tdqa .tdbig{font-size:28px}.tdemo{font-size:40px;line-height:1;font-family:var(--font-emoji,inherit)}.tdemo.s{font-size:34px}.tdqimg{width:56px;height:56px;object-fit:contain}.tdkind{font-size:12px;background:#efe9ff;border-radius:999px;padding:2px 8px;color:#6a5bc0}'+
'.tdqa .say{border:0;background:#efe9ff;border-radius:999px;font-size:18px;min-width:40px;min-height:40px;cursor:pointer}'+
'.tdqo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tdqo.tf{grid-template-columns:1fr 1fr}'+
'.tdqo button{min-height:52px;border:2px solid #ddd3ff;background:#f8f5ff;border-radius:14px;font:inherit;font-size:18px;font-weight:700;color:#2d2466;cursor:pointer;padding:6px;line-height:1.25;touch-action:manipulation}'+
'.tdqo.long button{font-size:15px;line-height:1.25}.tdqo button:active{transform:scale(.97)}.tdqo button.ok{background:#c9f5cf;border-color:#46b65a}.tdqo button.no{background:#ffd9d6;border-color:#e2584c}.tdqo button.dim{opacity:.5}'+
'.tdqf{position:absolute;left:8px;right:8px;bottom:8px;z-index:2;background:rgba(255,255,255,.95);border-radius:14px;padding:7px 10px;box-shadow:0 3px 10px rgba(0,0,0,.2);font-size:14px;font-weight:600;color:#3d3380;text-align:center;line-height:1.45;pointer-events:none}.tdqf:empty{display:none}.tdqf b{color:#2d8a3e}.tdqf .bar{display:block;height:5px;border-radius:3px;background:#ddd3ff;margin:4px auto 0;width:80%;overflow:hidden}.tdqf .bar i{display:block;height:100%;background:#8c7cf0;transform-origin:left;animation:tdbar linear forwards}'+
'.tdfly{position:fixed;z-index:60;width:28px;height:28px;pointer-events:none;transition:transform .55s cubic-bezier(.4,-.3,.6,1),opacity .55s}'+
'.tdmod{position:absolute;inset:0;z-index:4;background:rgba(30,20,70,.55);display:flex;justify-content:center;padding:10px;overflow-y:auto}.tdmod .box{margin:auto}'+
'.tdmod .box{background:#fffaf0;border-radius:18px;padding:14px;width:100%;max-width:340px;color:#2d2466;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35)}'+
'.tdmod h3{margin:0 0 4px;font-size:19px}.tdmod p{margin:4px 0;font-size:14px;line-height:1.5}.tdmod .q{font-size:20px;font-weight:800;margin:8px 0}'+
'.tdmod .o{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.tdmod .o button,.tdmod .act{min-height:48px;border:2px solid #ddd3ff;background:#fff;border-radius:12px;font:inherit;font-size:17px;font-weight:700;color:#2d2466;cursor:pointer}'+
'.tdmod .o button.ok{background:#c9f5cf;border-color:#46b65a}.tdmod .o button.no{background:#ffd9d6;border-color:#e2584c}'+
'.tdmod .act{width:100%;margin-top:8px;background:#7c6cf0;border-color:#7c6cf0;color:#fff}.tdmod .act.alt{background:#fff;color:#5b4fc0}'+
'body.tdplay header.top{display:none}'+
'.tdhud button.met{position:relative;display:inline-flex;align-items:center;gap:2px}.tdhud button.met img{width:22px;height:22px;object-fit:contain}.tdhud button.met small{font-size:10px;font-weight:800;color:#7a5a00}.tdhud button.met.ready{background:#ffd54a;animation:tdglow 1s ease-in-out infinite}'+
'@keyframes tdglow{50%{box-shadow:0 0 0 5px rgba(255,213,74,.55)}}.tdstage.shake{animation:tdshake .45s}@keyframes tdshake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}'+
'.tdstart .box{max-width:360px;text-align:left}.tdstart h3{text-align:center}.tdday{background:#f3eeff;border-radius:14px;padding:10px 12px;margin-top:10px}.tdday h4{margin:0 0 4px;font-size:16px}.tdday .rule{font-weight:800;color:#b5520a;margin:2px 0 6px}.tdday ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.tdday li{display:flex;justify-content:space-between;gap:8px;background:#fff;border-radius:10px;padding:6px 10px;font-size:14px}.tdday .tip{font-size:12px;color:#6a5bc0;margin:6px 0 0}'+
'.tdload{padding:40px 10px;text-align:center;font-size:18px;font-weight:700;color:#6a5bc0}'+
'@keyframes tdban{0%{opacity:0;transform:translate(-50%,-40%) scale(.8)}12%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}'+
'@keyframes tdbump{50%{transform:scale(1.25)}}@keyframes tdbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}'+
'@media (max-height:760px) and (max-width:600px){.tdqh{display:none}}'+
'@container (max-width:320px){.tdhud{gap:3px;padding:5px}.tdpill{font-size:12px;padding:2px 5px;gap:2px}.tdpill img{width:14px;height:14px}.tdhud button{font-size:12px;padding:3px 4px;min-height:30px;min-width:28px}.tdhud .wi{display:none}.tdgo{font-size:15px;padding:8px 14px;min-height:44px}.tdgo small{display:none}.tdtip{font-size:13px;top:94px}.tdbb{width:80%}}'+
'@container (max-width:300px){.tdstart .box{padding:10px}.tdstart h3{font-size:16px}.tdday{padding:7px 8px;margin-top:6px}.tdday h4{font-size:14px}.tdday .rule{font-size:13px}.tdday li{padding:4px 8px;font-size:13px}.tdday .tip{display:none}.tdmod .act{min-height:40px;font-size:15px;margin-top:6px}}'+
'@container (max-width:256px){.tdhud{gap:2px;padding:4px}.tdpill{font-size:11px;padding:2px 4px}.tdpill img{width:12px;height:12px}.tdhud button{min-width:26px;padding:2px 3px;font-size:11px}}'+
'@media (max-height:700px) and (max-width:600px){.tdqa{font-size:16px;min-height:40px}.tdqa .tdbig{font-size:23px}.tdqo button{font-size:15px;min-height:42px}.tdemo{font-size:32px}.tdqimg{width:44px;height:44px}}'+
'@media (max-width:600px){.tdqo.four{grid-template-columns:repeat(4,1fr)}.tdqo.four button{padding:4px 2px}.tdhud{gap:4px;padding:6px;flex-wrap:nowrap}.tdpill{font-size:13px;padding:3px 7px;gap:3px}.tdpill img{width:16px;height:16px}.tdhud button{font-size:13px;padding:4px 8px;min-height:32px}.tdbb{top:44px}.tdgo{top:44px}.tdtip{top:98px;font-size:14px}.tdq{padding:8px 10px 10px;gap:6px}.tdqa{min-height:46px;font-size:17px}.tdqa .tdbig{font-size:26px}.tdqo{gap:6px}.tdqo button{min-height:46px;font-size:17px}}'+
'@media (min-width:860px) and (min-aspect-ratio:5/4){.td{grid-template-columns:auto minmax(320px,440px);align-items:start;justify-content:center}.tdq{position:sticky;top:8px}}'+
'@media (prefers-reduced-motion:reduce){.tdban{animation:none}.tdfly{transition:none}}';

var S=null;
/* 聲音：有 td-audio.js（ZzFX）就用它，沒有就退回 app 原本的簡單音效 */
function snd(n,fb,v){if(window.TDA)TDA.play(n,v);else if(fb&&S)S.api.sfx(fb)}
function jin(n,fb){if(window.TDA)TDA.jingle(n);else if(fb&&S)S.api.sfx(fb)}
function mus(on){if(window.TDA)TDA.music(on)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function gemI(){return '<img src="'+ART.gem+'" alt="">'}

function start(root,api){stop();
  if(!document.getElementById('tdCss')){var st=el('style');st.id='tdCss';st.textContent=CSS;document.head.appendChild(st)}
  root.innerHTML='<div class="tdload">🏰 城堡準備中…</div>';
  /* 一般模式每次隨機一張地圖；今日挑戰在開場選完再換成當天的地圖。新年活動期間魔王換成年獸 */
  var mk=MAPK[Math.floor(Math.random()*MAPK.length)];
  loadArt().then(function(){return Promise.all([loadImg('map_'+mk,MAPS[mk].img),global_cny()?loadImg('nian','assets/v45/td-boss-nian.webp'):0])}).then(function(){if(!api.alive())return;build(root,api,mk)})}

function build(root,api,mk){
  var s=S={api:api,root:root,run:true,paused:false,fast:false,t:0,hp:10,gems:8,wave:0,state:'prep',prep:25,spawn:[],spawnT:0,
    en:[],tw:{},pr:[],fx:[],txt:[],right:0,asked:0,streak:0,seen:{},q:null,lock:0,menu:null,boss:null,rvDone:{},raf:0,last:0,popT:0,kills:0,mc:0,metReady:false,mod:{},daily:false,rng:Math.random,map:mk||'grass'};
  root.innerHTML='';
  var wrap=el('div','td');root.appendChild(wrap);
  var stage=el('div','tdstage');wrap.appendChild(stage);
  var cv=el('canvas');cv.width=W;cv.height=H;cv.setAttribute('role','img');cv.setAttribute('aria-label','魔法城堡戰場：點發光的圓台可以蓋魔法塔');stage.appendChild(cv);
  s.cv=cv;s.cx=cv.getContext('2d');s.stage=stage;
  var hud=el('div','tdhud','<span class="tdpill" id="tdHp">❤️ 10</span><span class="tdpill gem" id="tdGem">'+gemI()+' 8</span><span class="tdpill" id="tdWave" title="第幾波"><span class="wi">🌊 </span>1/'+NW+'</span><span class="sp"></span>'+
    '<button id="tdMet" class="met" aria-label="流星魔法：連續答對 5 題可以用">'+(IM.meteor?'<img src="'+ART.meteor+'" alt="">':'☄️')+'<small>0/5</small></button>'+(api.toggleMute?'<button id="tdSnd" aria-label="聲音開關">'+(api.muted&&api.muted()?'🔇':'🔊')+'</button>':'')+'<button id="tdFast" aria-pressed="false" aria-label="加速">⏩</button><button id="tdPause" aria-label="暫停">⏸️</button>');
  stage.appendChild(hud);
  s.tip=el('div','tdtip');stage.appendChild(s.tip);
  s.fb=el('div','tdqf');s.fb.id='tdFb';s.fb.setAttribute('aria-live','polite');stage.appendChild(s.fb);
  s.bb=el('div','tdbb','<i></i><span>'+(nianOn()?'🧨 年獸':'混亂大魔王')+'</span>');s.bb.hidden=true;stage.appendChild(s.bb);
  s.go=el('button','tdgo');s.go.type='button';stage.appendChild(s.go);
  var q=el('div','tdq','<div class="tdqh"><span>答對 +2 '+gemI()+' 魔法石</span><span id="tdStreak"></span></div><div class="tdqa" id="tdAsk"></div><div class="tdqo" id="tdOpts"></div>');
  wrap.appendChild(q);s.qel=q;
  s.bg=prerender(s.map);
  cv.addEventListener('pointerdown',onTap);
  s.go.addEventListener('click',function(){api.sfx('tap');if(s.state==='prep'){var early=s.prep>3;startWave(early)}});
  hud.querySelector('#tdFast').addEventListener('click',function(){s.fast=!s.fast;this.setAttribute('aria-pressed',s.fast?'true':'false');api.sfx('tap')});
  var sb=hud.querySelector('#tdSnd');if(sb)sb.addEventListener('click',function(){api.toggleMute();sb.textContent=api.muted()?'🔇':'🔊';if(window.TDA)TDA.tick()});
  hud.querySelector('#tdPause').addEventListener('click',function(){api.sfx('tap');pause(true)});
  s.met=hud.querySelector('#tdMet');s.met.addEventListener('click',cast);
  q.querySelector('#tdOpts').addEventListener('click',onAns);
  q.querySelector('#tdAsk').addEventListener('click',function(e){if(e.target.closest('.say')&&s.q&&s.q.speak)api.speak(s.q.speak)});
  s.onVis=function(){if(document.hidden&&s.run&&!s.paused&&!s.over)pause(true)};document.addEventListener('visibilitychange',s.onVis);
  /* 矮的手機：玩這個遊戲時先收起最上面的小機老師列，讓戰場和題目一個畫面放得下（離開遊戲就恢復） */
  if(innerWidth<=600&&innerHeight<=820)document.body.classList.add('tdplay');
  newQ();hudUp();prepUI();fit();s.onRs=function(){fit();closeMenu()};window.addEventListener('resize',s.onRs);
  s.onDoc=function(e){if(S&&S.menu&&!S.menu.el.contains(e.target)&&e.target!==S.cv)closeMenu()};document.addEventListener('pointerdown',s.onDoc,true);
  api.say('答對題目拿魔法石，蓋魔法塔保護城堡！','happy');metUp();
  if(api.daily)startMenu();
  if(window.TDA){TDA.start(function(){return api.muted?api.muted():false},api.audio);mus(true)}
  /* 點畫面任何地方（題目、按鈕、戰場）都順便喚醒聲音，iPhone 需要手指點了才能出聲 */
  wrap.addEventListener('pointerdown',function(){if(window.TDA)TDA.resume()},true);
  s.last=performance.now();s.raf=requestAnimationFrame(loop);
}

/* ---------- 戰場大小：手機上讓戰場＋題目剛好一個畫面放得下，不用捲動就能答題 ---------- */
function fit(){var s=S;if(!s)return;var st=s.stage,wrap=st.parentNode,wide=matchMedia('(min-width:860px) and (min-aspect-ratio:5/4)').matches;
  var top=st.getBoundingClientRect().top,n=st.parentNode;while(n&&n!==document.documentElement){top+=n.scrollTop||0;n=n.parentNode}
  /* 題目區高度：英文、自然的答案有時比較長要排兩列，用兩列的高度來算，戰場才不會答題時忽大忽小 */
  var o=s.qel.querySelector('#tdOpts'),b0=o.firstChild,one=b0&&o.lastChild.offsetTop===b0.offsetTop,extra=!wide&&one&&s.api.sub!=='m'&&b0?b0.offsetHeight+6:0;
  var qh=wide?0:s.qel.offsetHeight+extra+10,h=Math.max(300,innerHeight-top-qh-12),w=Math.min(wide?520:wrap.clientWidth,h*2/3);
  st.style.width=Math.round(Math.max(Math.min(240,wrap.clientWidth),w))+'px'}

/* ---------- 背景＋石板路：只畫一次 ---------- */
function prerender(mk){var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),M=MAPS[mk]||MAPS.grass,bgi=IM['map_'+mk]||IM.bg,rd=IM['map_'+mk]?M.road:MAPS.grass.road;
  if(bgi)x.drawImage(bgi,0,0,W,H);else{x.fillStyle='#7cc46a';x.fillRect(0,0,W,H)}
  function path(){x.beginPath();x.moveTo(P[0][0],P[0][1]);for(var i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1])}
  x.lineJoin='round';x.lineCap='round';
  path();x.strokeStyle=rd[0];x.lineWidth=88;x.stroke();
  path();x.strokeStyle=rd[1];x.lineWidth=78;x.stroke();
  path();x.strokeStyle=rd[2];x.lineWidth=64;x.stroke();
  x.save();path();x.setLineDash([16,24]);x.strokeStyle=rd[3];x.lineWidth=5;x.stroke();x.restore();
  return c}

/* ---------- 題目 ---------- */
function newQ(){var s=S;s.q=s.api.q(s.seen);s.asked++;s.tries=0;
  var a=s.qel.querySelector('#tdAsk'),o=s.qel.querySelector('#tdOpts');
  a.innerHTML=s.q.ask+(s.q.speak&&!s.q.rev?'<button class="say" aria-label="再唸一次">🔊</button>':'');
  var four=!s.q.tf&&innerWidth<=600&&s.q.opts.length===4&&s.q.opts.every(function(x){return x.h.replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,'&').length<=6});
  var long=s.q.opts.some(function(x){return x.h.replace(/<[^>]*>/g,'').length>9});
  o.className='tdqo'+(s.q.tf?' tf':four?' four':'')+(long?' long':'');
  o.innerHTML=s.q.opts.map(function(x,i){return '<button type="button" data-i="'+i+'">'+x.h+'</button>'}).join('');
  s.fb.innerHTML='';
  if(s.q.speak&&!s.q.rev)s.api.speak(s.q.speak)}
function onAns(e){var s=S,b=e.target.closest('button');if(!b||!s||s.lock>0||s.over||s.modal)return;
  var x=s.q.opts[+b.dataset.i],btns=s.qel.querySelectorAll('#tdOpts button'),fb=s.fb;
  btns.forEach(function(bt,i){if(s.q.opts[i].ok)bt.classList.add('ok');else if(bt===b)bt.classList.add('no');else bt.classList.add('dim')});
  s.q.mark(x.ok);
  if(x.ok){s.right++;s.streak++;if(!s.metReady&&++s.mc>=5){s.metReady=true;setTimeout(function(){if(S===s)banner('☄️ 流星魔法準備好了！','按上面的 ☄️ 打倒所有搗蛋怪')},500)}metUp();var g=2+(s.streak%3===0?1:0);addGems(g,b);s.api.award(1);s.api.sfx('ok');
    if(s.q.sub==='e')s.api.speak(s.q.speak);
    fb.innerHTML='<b>答對了！+'+g+' 魔法石</b>'+(g>2?'（連續 3 題加 1）':'');s.lock=.45}
  else{s.streak=0;if(!s.metReady)s.mc=0;metUp();s.api.sfx('no');
    fb.innerHTML='正確答案是「'+esc(s.q.ans)+'」'+(s.q.why&&s.q.why!==s.q.ans?'<br>'+esc(s.q.why):'')+'<span class="bar"><i style="animation-duration:2.6s"></i></span>';s.lock=2.6}
  var sk=s.qel.querySelector('#tdStreak');sk.textContent=s.streak>=2?'🔥 連續 '+s.streak+' 題':'';
  s.pendingQ=true}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function addGems(n,from){var s=S;s.gems+=n;hudUp(true);
  if(from&&!s.api.reduced){var r=from.getBoundingClientRect(),t=s.stage.querySelector('#tdGem').getBoundingClientRect(),f=el('img','tdfly');f.src=ART.gem;f.alt='';
    f.style.left=(r.left+r.width/2-14)+'px';f.style.top=(r.top+r.height/2-14)+'px';document.body.appendChild(f);
    requestAnimationFrame(function(){f.style.transform='translate('+(t.left-r.left-r.width/2+14)+'px,'+(t.top-r.top-r.height/2+14)+'px) scale(.7)';f.style.opacity='.4'});
    setTimeout(function(){f.remove();snd('gem')},560)}
  if(s.menu)openMenu(s.menu.i)}
function hudUp(bump){var s=S,st=s.stage;st.querySelector('#tdHp').textContent='❤️ '+s.hp;
  var g=st.querySelector('#tdGem');g.innerHTML=gemI()+' '+s.gems;if(bump){g.classList.remove('bump');void g.offsetWidth;g.classList.add('bump')}
  st.querySelector('#tdWave').innerHTML=(s.wave>=NW-1&&s.state!=='prep'?'👑<span class="wi"> 魔王</span>':'<span class="wi">🌊 </span>'+Math.min(NW,s.wave+1)+'/'+NW)}

/* ---------- 波次 ---------- */
function prepUI(){var s=S;if(s.state!=='prep'){s.go.hidden=true;s.tip.hidden=true;return}
  /* 第 2 波以後不用按開始：休息幾秒自動來襲，這段時間可以蓋塔、升級 */
  if(s.wave>0){s.go.hidden=true;s.tip.hidden=false;s.tip.innerHTML='⏳ 下一波 '+Math.max(1,Math.ceil(s.prep))+' 秒後來襲！快蓋塔、升級';return}
  s.go.hidden=false;s.go.innerHTML='⚔️ 開始第 '+(s.wave+1)+' 波<small>'+Math.ceil(s.prep)+' 秒'+(s.prep>3?'・提早 +1 '+gemI().replace('<img','<img style="width:14px;height:14px;vertical-align:-2px"'):'')+'</small>';
  var built=Object.keys(s.tw).length;
  s.tip.hidden=built>0;s.tip.innerHTML=s.gems>=4?'👆 點發光的圓台蓋魔法塔！':'答對下面的題目，收集魔法石 '+gemI().replace('<img','<img style="width:16px;height:16px;vertical-align:-3px"')}
function startWave(early){var s=S;if(s.state!=='prep')return;
  if(early&&s.wave===0)addGems(1);
  var rvAt=s.wave===3||s.wave===NW-1;if(rvAt&&!s.rvDone[s.wave]){s.rvDone[s.wave]=1;var items=s.api.review(3);if(items.length){review(items,function(){startWave(false)});return}}
  closeMenu();s.state='wave';var list=[];WAVES[s.wave].forEach(function(x){for(var i=0;i<x[1];i++)list.push(x[0])});
  var boss=list.indexOf('boss');if(boss>=0)list.splice(boss,1);
  /* 打散，但同類放附近比較好看 */
  s.spawn=list.map(function(t,i){return {t:t,k:i+s.rng()*3}}).sort(function(a,b){return a.k-b.k}).map(function(x){return x.t});
  if(boss>=0)s.spawn.splice(Math.floor(s.spawn.length/2),0,'boss');
  s.spawnT=.3;prepUI();hudUp();
  banner(s.wave===NW-1?'👑 魔王波！':'第 '+(s.wave+1)+' 波來了！',s.wave===NW-1?'混亂大魔王要來搶城堡的魔法寶石了':'');
  snd('horn','pop')}
function waveClear(){var s=S;s.wave++;
  if(s.wave>=NW)return end(true);
  s.state='prep';s.prep=7;addGems(3);banner('擋住了！','魔法石 +3，下一波馬上來');jin('clear','win');prepUI();hudUp()}
function spawnOne(t){var s=S,w=s.wave,hb=(8+6*w+(w>=4?5*(w-3):0))*[1,1.25,1.5][s.api.tier|0]*(s.hp<=4?.8:1);/* 後面幾波比較硬；進階、高手等級怪物比較耐打 *//* 心剩 4 顆以下，怪物血量打八折，讓卡住的孩子還有機會 */
  if(t==='boss'){var bh=420*[1,1.25,1.5][s.api.tier|0],b={t:'boss',boss:1,hp:bh,mx:bh,sp:28,s:0,sz:150,slow:0,poi:0,poiT:0,dmg:5,ph:Math.random()*6,sum:6};s.en.push(b);s.boss=b;if(nianOn())banner('🧨 年獸出現了！','新年的魔法塔最怕年獸啦，打倒牠！');else banner('👑 混亂大魔王出現了！','集中火力打倒它！');snd('boss');if(window.TDA)TDA.boss(true);return}
  var e=ET[t],hm=s.mod.hpm||1,sm=s.mod.sp||1;s.en.push({t:t,hp:hb*e.hp*hm,mx:hb*e.hp*hm,sp:62*e.sp*sm,s:-10,sz:e.sz,slow:0,poi:0,poiT:0,dmg:e.dmg||1,ph:Math.random()*6})}

/* ---------- 蓋塔選單 ---------- */
function onTap(ev){var s=S;if(!s||s.over||s.paused)return;var r=s.cv.getBoundingClientRect(),x=(ev.clientX-r.left)*W/r.width,y=(ev.clientY-r.top)*H/r.height;
  var best=-1,bd=70;PADS.forEach(function(p,i){var d=Math.hypot(p[0]-x,p[1]-y+10);if(d<bd){bd=d;best=i}});
  if(best<0){closeMenu();return}s.api.sfx('tap');openMenu(best)}
function closeMenu(){var s=S;if(s&&s.menu){s.menu.el.remove();s.menu=null}}
function openMenu(i){var s=S;closeMenu();var p=PADS[i],t=s.tw[i],m=el('div','tdmenu');m.setAttribute('role','dialog');
  if(!t){m.setAttribute('aria-label','蓋魔法塔');m.innerHTML='<h4>蓋哪一座魔法塔？<button aria-label="關閉">×</button></h4><div class="tdmg">'+
    TW.slice(1).map(function(w,j){var ok=s.gems>=w.c;return '<button type="button" data-t="'+(j+1)+'" class="'+(ok?'':'need')+'"'+(ok?'':' disabled')+'><img src="'+ART['t'+(j+1)]+'" alt=""><b>'+w.n+'</b><small>'+w.s+'</small><span class="tdc">'+gemI()+' '+w.c+'</span></button>'}).join('')+'</div>';
    m.querySelector('.tdmg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;build1(i,+b.dataset.t)})}
  else{var w=TW[t.k],uc=upCost(t);m.setAttribute('aria-label',w.n);
    m.innerHTML='<h4>'+w.n+' '+'★'.repeat(t.lv)+'<button aria-label="關閉">×</button></h4><p class="tdinfo">'+w.s+'。打倒了 '+t.kills+' 隻搗蛋怪。</p>'+
      (t.lv<3?'<button type="button" class="tdup"'+(s.gems>=uc?'':' disabled')+'>⬆️ 升級到 '+'★'.repeat(t.lv+1)+' <span class="tdc">'+gemI()+' '+uc+'</span></button>'+(s.gems>=uc?'':'<p class="tdinfo" style="text-align:center;margin-top:4px">還差 '+(uc-s.gems)+' 顆魔法石，多答幾題吧！</p>'):'<p class="tdinfo">已經是最強的三星魔法塔了！</p>');
    var ub=m.querySelector('.tdup');if(ub)ub.addEventListener('click',function(){if(ub.disabled)return;s.gems-=uc;t.lv++;hudUp(true);ring(p[0],p[1]-30,'#ffe066',70);snd('up','win');openMenu(i)})}
  m.querySelector('h4 button').addEventListener('click',function(){S.api.sfx('tap');closeMenu()});
  s.stage.appendChild(m);var sr=s.stage.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight,px=p[0]/W*sr.width,py=p[1]/H*sr.height;
  var left=Math.max(6,Math.min(sr.width-mw-6,px-mw/2)),top=py-mh-30;if(top<44)top=Math.min(sr.height-mh-6,py+30);
  m.style.left=left+'px';m.style.top=Math.max(44,top)+'px';s.menu={el:m,i:i};
  var f=m.querySelector('.tdmg button:not([disabled]),.tdup:not([disabled])');if(f&&!('ontouchstart' in window))f.focus({preventScroll:true})}
function upCost(t){var c=TW[t.k].c;return t.lv===1?Math.ceil(c*1.2):Math.ceil(c*1.6)}
function build1(i,k){var s=S,w=TW[k];if(s.gems<w.c)return;s.gems-=w.c;s.tw[i]={k:k,lv:1,cd:.2,kills:0,pop:0};closeMenu();hudUp(true);prepUI();
  var p=PADS[i];ring(p[0],p[1]-20,w.col,80);snd('build','win');toastTxt(p[0],p[1]-110,w.n+'！','#fff')}

/* ---------- 開場：一般模式／今日城堡挑戰（顯示兄弟今天的成績） ---------- */
function startMenu(){var s=S,api=s.api,dk=api.daily.key(),mk=MODK[hashS(dk)%MODK.length],m=MODS[mk],mp=MAPK[(hashS(dk+'/map')>>>3)%MAPK.length],b=api.daily.board()||[];s.modal=true;
  var rows=b.length?b.map(function(r){return '<li><b>'+esc(r.name)+'</b><span>'+(r.score!=null?r.score+' 分'+(r.win?' 🏆':''):'今天還沒挑戰')+'</span></li>'}).join(''):'<li><span>今天還沒有人挑戰</span></li>';
  var md=el('div','tdmod tdstart','<div class="box"><h3>🏰 魔法城堡保衛戰</h3><button class="act" type="button" data-m="n">⚔️ 一般模式</button>'+
    '<div class="tdday"><h4>📅 今日城堡挑戰・'+MAPS[mp].n+'</h4><p class="rule">'+m.n+'</p><ul>'+rows+'</ul><p class="tip">每天規則都不一樣，看誰今天守得最好！分數＝過關 1000＋剩下的心 ×50＋答對 ×10</p></div>'+
    '<button class="act alt" type="button" data-m="d">📅 挑戰今日城堡</button></div>');
  md.addEventListener('click',function(e){var bt=e.target.closest('[data-m]');if(!bt)return;api.sfx('tap');md.remove();s.modal=false;if(bt.dataset.m==='d')applyDaily(dk,mk);s.last=performance.now()});
  s.stage.appendChild(md)}
function applyDaily(dk,mk){var s=S,m=MODS[mk],mp=MAPK[(hashS(dk+'/map')>>>3)%MAPK.length];s.daily=true;s.mod=m;s.rng=rngOf(hashS(dk+'/td'));if(m.hp)s.hp=m.hp;if(m.gems)s.gems=m.gems;hudUp();prepUI();banner('📅 今日城堡挑戰：'+MAPS[mp].n,m.n);
  if(mp!==s.map)loadImg('map_'+mp,MAPS[mp].img).then(function(){if(S!==s)return;s.map=mp;s.bg=prerender(mp)})}

/* ---------- 流星魔法：連續答對 5 題可以放一次，打倒畫面上所有小怪（魔王扣一大段血） ---------- */
function metUp(){var s=S;if(!s||!s.met)return;s.met.classList.toggle('ready',s.metReady);s.met.querySelector('small').textContent=s.metReady?'GO':s.mc+'/5'}
function cast(){var s=S;if(!s||s.over||s.modal||s.paused)return;
  if(!s.metReady){s.api.sfx('tap');s.api.say('連續答對 5 題，就能放流星魔法！（現在 '+s.mc+' 題）','think');return}
  if(!s.en.some(function(e){return e.hp>0&&e.s>=0})){s.api.say('等搗蛋怪出現再用流星魔法吧！','think');return}
  s.metReady=false;s.mc=0;metUp();snd('meteor');s.fx.push({k:'met',t:0,d:.55,x0:80,y0:-60,x1:380,y1:600})}
function metHit(){var s=S;s.en.forEach(function(e){if(e.hp<=0)return;hit(e,e.boss?e.mx*.12:e.mx*.7+10,null)});
  ring(380,600,'#ffb347',260);ring(380,600,'#fff36b',180);snd('boom');poof(380,600,'#ffcf6b');toastTxt(360,520,'☄️ 流星魔法！','#fff36b');
  if(!s.api.reduced){s.stage.classList.remove('shake');void s.stage.offsetWidth;s.stage.classList.add('shake')}}

/* ---------- 封印咒語（複習之前答錯的題目） ---------- */
function review(items,done){var s=S,i=-1,got=0,m=el('div','tdmod');m.setAttribute('role','dialog');m.setAttribute('aria-label','封印咒語');s.stage.appendChild(m);s.modal=true;
  function next(){i++;if(i>=items.length)return fin();var it=items[i],opts=shuffleA([it.a].concat(it.opts)),tries=0;
    m.innerHTML='<div class="box"><h3>🔮 封印咒語 '+(i+1)+' / '+items.length+'</h3><p>之前答錯的題目，第一次就答對 +4 魔法石！</p>'+(it.emo?'<div class="tdemo">'+it.emo+'</div>':'')+
      '<div class="q">'+esc(it.sub==='m'?it.q+(/[=？?]$/.test(it.q)?'':' = ？'):it.q)+'</div><div class="o">'+opts.map(function(o,j){return '<button type="button" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+'</div><p id="tdRf"></p></div>';
    m.querySelector('.o').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;var ok=opts[+b.dataset.j]===it.a;
      if(ok){b.classList.add('ok');m.querySelectorAll('.o button').forEach(function(x){x.disabled=true});
        if(tries===0){s.api.rvAnswer(it,true);got++;addGems(4,b);s.api.award(1)}s.api.sfx('ok');if(it.sub==='e')s.api.speak(it.a);
        m.querySelector('#tdRf').textContent=tries===0?'封印成功！+4 魔法石':'答對了！這題過幾天會再出現。';setTimeout(next,1000)}
      else{tries++;b.classList.add('no');b.disabled=true;s.api.sfx('no');m.querySelector('#tdRf').textContent='再想一想！';if(tries===1)s.api.rvAnswer(it,false)}})}
  function fin(){m.innerHTML='<div class="box"><h3>'+(got?'✨ 封印完成！':'💪 下次一定可以')+'</h3><p>'+(got?'答對 '+got+' 題，得到 '+(got*4)+' 顆魔法石。':'這些題目過幾天會再出現。')+'</p><button class="act" type="button">出發！</button></div>';
    var gone=false;function go(){if(gone||!S)return;gone=true;m.remove();s.modal=false;done()}
    m.querySelector('.act').addEventListener('click',function(){s.api.sfx('tap');go()});setTimeout(go,1600)}
  next()}
function shuffleA(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ---------- 暫停／結束 ---------- */
function pause(on){var s=S;if(!s||s.over)return;s.paused=on;var old=s.stage.querySelector('.tdmod.pz');if(old)old.remove();mus(!on);if(!on)return;
  var m=el('div','tdmod pz','<div class="box"><h3>⏸️ 暫停中</h3><p>城堡在等你回來！</p><button class="act" type="button" data-a="go">繼續玩</button><button class="act alt" type="button" data-a="end">結束這一局</button></div>');
  m.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;s.api.sfx('tap');if(b.dataset.a==='go'){s.last=performance.now();pause(false)}else{m.remove();end(false,true)}});
  s.stage.appendChild(m)}
function end(win,quit){var s=S;if(s.over)return;s.over=true;closeMenu();
  mus(false);if(win){s.api.award(5);jin('win','win');banner('🏆 城堡守住了！','')}else if(!quit){jin('lose');banner('城堡被攻破了…','')}
  var o={win:!!win,score:s.right,total:s.asked,icon:win?'🏆':quit?'🏰':'💥',
    title:win?'城堡守住了！':quit?'先休息一下':'城堡被攻破了！',
    text:(win?'你打倒了'+(nianOn()?'年獸':'混亂大魔王')+'，':'你撐到了第 '+Math.min(NW,s.wave+1)+' 波，')+'答對 '+s.right+' 題、打倒 '+s.kills+' 隻搗蛋怪。'+(win?'剩下 '+s.hp+' 顆心！':'多答題、多蓋塔，下次一定守得住！'),
    say:win?'太厲害了！城堡守住了！':'再挑戰一次，一定可以！'};
  if(s.daily&&!quit&&s.api.daily){var sc=(win?1000:s.wave*100)+s.hp*50+s.right*10,best=s.api.daily.save({score:sc,win:win,hp:s.hp,right:s.right,wave:s.wave});
    o.text+='今日城堡挑戰 '+sc+' 分'+(best&&best>sc?'（你今天最高 '+best+' 分）':best===sc?'，是你今天的最高分！':'')}
  setTimeout(function(){if(!s.api.alive())return;stop();s.api.finish(o)},quit?0:1600)}
function banner(t,sub){var s=S;var b=el('div','tdban',esc(t)+(sub?'<small>'+esc(sub)+'</small>':''));s.stage.appendChild(b);setTimeout(function(){b.remove()},1850)}

/* ---------- 特效 ---------- */
function ring(x,y,col,r){S.fx.push({k:'ring',x:x,y:y,col:col,r:r||60,t:0,d:.5})}
function toastTxt(x,y,t,col){S.txt.push({x:x,y:y,t:t,col:col||'#fff',a:0})}
function poof(x,y,col){var s=S;if(s.api.reduced)return;for(var i=0;i<8;i++){var a=Math.PI*2*i/8;s.fx.push({k:'dot',x:x,y:y,vx:Math.cos(a)*120,vy:Math.sin(a)*120-40,col:col,t:0,d:.45})}}

/* ---------- 主迴圈 ---------- */
function loop(now){var s=S;if(!s||!s.run)return;
  if(!s.api.alive()){stop();return}
  var dt=Math.min(.05,(now-s.last)/1000);s.last=now;
  var vis=s.cv.offsetParent!==null;
  if(!s.paused&&!s.modal&&vis&&!s.over){step(dt*(s.fast?2:1));stepUI(dt)}
  else if(s.over)stepFx(dt);
  if(vis)draw();
  if(window.TDA&&(s.tk=(s.tk||0)+1)%20===0)TDA.tick();
  s.raf=requestAnimationFrame(loop)}
function stepUI(dt){var s=S;if(s.lock>0){s.lock-=dt;if(s.lock<=0&&s.pendingQ){s.pendingQ=false;newQ()}}}
function step(dt){var s=S;s.t+=dt;
  if(s.state==='prep'){var p0=Math.ceil(s.prep);s.prep-=dt;if(Math.ceil(s.prep)!==p0){prepUI();if(s.wave>0&&s.prep>0&&s.prep<=3)snd('tick')}if(s.prep<=0)startWave(false)}
  else{if(s.spawn.length){s.spawnT-=dt;if(s.spawnT<=0){var t=s.spawn.shift();spawnOne(t);s.spawnT=t==='ghost'||t==='flame'||t==='bat'?.6:.95}}
    else if(!s.en.length)waveClear()}
  /* 搗蛋怪移動 */
  for(var i=s.en.length-1;i>=0;i--){var e=s.en[i];e.ph+=dt*8;
    if(e.slow>0)e.slow-=dt;if(e.poiT>0){e.poiT-=dt;hit(e,e.poi*dt,null,true)}
    if(e.hp<=0)continue;
    e.s+=e.sp*(e.slow>0?(e.slowF||.5):1)*dt;
    if(e.boss){e.sum-=dt;if(e.sum<=0){e.sum=9;for(var j=0;j<2;j++){var hb=8+5*s.wave;s.en.push({t:'slime',hp:hb,mx:hb,sp:62,s:Math.max(0,e.s-30-j*30),sz:60,slow:0,poi:0,poiT:0,dmg:1,ph:Math.random()*6})}
      var bp=posAt(e.s);toastTxt(bp.x,bp.y-100,'召喚小怪！','#ffd2ff');snd('summon');ring(bp.x,bp.y-40,'#c07bff',90)}}
    if(e.s>=LEN){s.en.splice(i,1);s.hp=Math.max(0,s.hp-e.dmg);hudUp();ring(360,200,'#ff6a6a',90);toastTxt(360,170,'-'+e.dmg+' ❤️','#ffdede');snd('hurt');if(e.boss)s.boss=null;
      if(s.hp<=0){end(false);return}}}
  /* 魔法塔攻擊 */
  Object.keys(s.tw).forEach(function(pi){var t=s.tw[pi],w=TW[t.k],p=PADS[pi],m=Math.pow(1.5,t.lv-1),R=w.r+20*(t.lv-1),ox=p[0],oy=p[1]-46;
    t.cd-=dt;if(t.pop>0)t.pop-=dt;if(t.cd>0)return;
    var tg=null,bs=-1,inr=[];s.en.forEach(function(e){if(e.hp<=0||e.s<0)return;var q=posAt(e.s);if(Math.hypot(q.x-p[0],q.y-p[1])<=R){inr.push(e);if(e.s>bs){bs=e.s;tg=e}}});
    if(!tg)return;t.cd=w.cd*Math.pow(.9,t.lv-1);t.pop=.15;var tp=posAt(tg.s);snd('t'+t.k,null,.8);
    if(t.k===1)s.pr.push({k:1,x:ox,y:oy,tg:tg,v:900,d:w.d*m,col:w.col,src:t});
    else if(t.k===2)s.pr.push({k:2,x:ox,y:oy,sx:ox,sy:oy,tx:tp.x,ty:tp.y-20,tg:tg,f:0,T:.55,d:w.d*m,spl:62,col:w.col,src:t});
    else if(t.k===3)s.pr.push({k:3,x:ox,y:oy,sx:ox,sy:oy,tx:tp.x,ty:tp.y-20,tg:tg,f:0,T:.6,d:w.d*m,spl:72,poi:w.poi*m,col:w.col,src:t});
    else if(t.k===4){hit(tg,w.d*m,t);s.fx.push({k:'roar',x:ox,y:oy+10,tx:tp.x,ty:tp.y-20,t:0,d:.3})}
    else if(t.k===5)s.pr.push({k:5,x:ox,y:oy,tg:tg,v:700,d:w.d*m,slow:.5-.05*(t.lv-1),col:w.col,src:t});
    else if(t.k===6){var n=w.ch+t.lv-1,hs=inr.sort(function(a,b){return b.s-a.s}).slice(0,n),pts=[[ox,oy-20]];hs.forEach(function(e){var q=posAt(e.s);pts.push([q.x,q.y-20]);hit(e,w.d*m,t)});s.fx.push({k:'zap',pts:pts,t:0,d:.25})}});
  /* 子彈 */
  for(var k=s.pr.length-1;k>=0;k--){var b=s.pr[k];
    if(b.k===1||b.k===5){if(b.tg.hp<=0||s.en.indexOf(b.tg)<0){s.pr.splice(k,1);continue}var q=posAt(b.tg.s),dx=q.x-b.x,dy=q.y-20-b.y,d=Math.hypot(dx,dy),st=b.v*dt;
      if(d<=st+8){hit(b.tg,b.d,b.src);if(b.k===5){b.tg.slow=1.8;b.tg.slowF=b.slow;}s.pr.splice(k,1)}else{b.x+=dx/d*st;b.y+=dy/d*st}}
    else{b.f+=dt/b.T;if(b.tg.hp>0&&s.en.indexOf(b.tg)>=0){var q2=posAt(b.tg.s);b.tx+=(q2.x-b.tx)*.15;b.ty+=(q2.y-20-b.ty)*.15}
      var f=Math.min(1,b.f);b.x=b.sx+(b.tx-b.sx)*f;b.y=b.sy+(b.ty-b.sy)*f-Math.sin(f*Math.PI)*90;
      if(b.f>=1){s.pr.splice(k,1);ring(b.tx,b.ty,b.col,b.spl);snd(b.k===2?'boom':'splash',null,.8);s.en.forEach(function(e){if(e.hp<=0)return;var q3=posAt(e.s),dd=Math.hypot(q3.x-b.tx,q3.y-20-b.ty);
        if(dd<=b.spl){hit(e,e===b.tg?b.d:b.d*.6,b.src);if(b.k===3){e.poi=Math.max(e.poi,b.poi);e.poiT=3}}})}}}
  /* 清掉打倒的 */
  for(var z=s.en.length-1;z>=0;z--){var e2=s.en[z];if(e2.hp<=0){var q4=posAt(e2.s);s.en.splice(z,1);s.kills++;poof(q4.x,q4.y-25,e2.boss?'#c07bff':'#fff4a8');
    if(e2.boss){s.boss=null;addGems(6);toastTxt(q4.x,q4.y-120,'打倒大魔王！+6','#fff36b');snd('boom');jin('clear','win');if(window.TDA)TDA.boss(false)}
    else if(s.t-s.popT>.08){s.popT=s.t;snd('kill','pop',.8)}}}
  stepFx(dt)}
function stepFx(dt){var s=S;
  for(var i=s.fx.length-1;i>=0;i--){var f=s.fx[i];f.t+=dt;if(f.k==='met'&&f.t>=f.d&&!f.hit){f.hit=1;metHit()}if(f.k==='dot'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt}if(f.t>=f.d)s.fx.splice(i,1)}
  for(var j=s.txt.length-1;j>=0;j--){var t=s.txt[j];t.a+=dt;t.y-=30*dt;if(t.a>1.1)s.txt.splice(j,1)}}
function hit(e,d,src,dot){if(e.hp<=0)return;e.hp-=d;if(!dot)e.hurt=.12;if(e.hp<=0&&src)src.kills++}

/* ---------- 畫面 ---------- */
function draw(){var s=S,x=s.cx;x.drawImage(s.bg,0,0);
  var any=Object.keys(s.tw).length,cheap=s.gems>=4;
  /* 圓台 */
  PADS.forEach(function(p,i){if(s.tw[i])return;var gl=cheap&&!s.over;
    if(gl){x.save();x.globalAlpha=.35+.25*Math.sin(s.t*4+i);x.fillStyle='#fff7a8';x.beginPath();x.ellipse(p[0],p[1],62,40,0,0,Math.PI*2);x.fill();x.restore()}
    if(IM.pad)x.drawImage(IM.pad,p[0]-50,p[1]-47,100,94);
    if(gl&&!any&&s.state==='prep'){x.save();x.font='bold 30px sans-serif';x.textAlign='center';x.fillText('👆',p[0]+4,p[1]-48+Math.sin(s.t*5)*6);x.restore()}});
  /* 依 y 排序畫塔和怪，前面的蓋後面的 */
  var L=[];Object.keys(s.tw).forEach(function(i){L.push({y:PADS[i][1],tw:i})});s.en.forEach(function(e){if(e.s<-5)return;var q=posAt(e.s);L.push({y:q.y,e:e,q:q})});
  L.sort(function(a,b){return a.y-b.y});
  L.forEach(function(o){if(o.tw!=null)drawTower(x,+o.tw);else drawEnemy(x,o.e,o.q)});
  /* 子彈 */
  s.pr.forEach(function(b){x.save();x.fillStyle=b.col;x.shadowColor=b.col;x.shadowBlur=12;
    if(b.k===1){x.translate(b.x,b.y);x.rotate(s.t*8);x.fillRect(-8,-8,16,16)}
    else if(b.k===5){x.beginPath();x.moveTo(b.x,b.y-11);x.lineTo(b.x+7,b.y);x.lineTo(b.x,b.y+11);x.lineTo(b.x-7,b.y);x.fill()}
    else{x.beginPath();x.arc(b.x,b.y,b.k===2?11:10,0,Math.PI*2);x.fill();if(b.k===2){x.fillStyle='#7a5a1a';x.beginPath();x.arc(b.x-3,b.y-3,4,0,Math.PI*2);x.fill()}}
    x.restore()});
  /* 特效 */
  s.fx.forEach(function(f){var k=f.t/f.d;x.save();
    if(f.k==='ring'){x.globalAlpha=1-k;x.strokeStyle=f.col;x.lineWidth=6;x.beginPath();x.arc(f.x,f.y,f.r*(.3+.7*k),0,Math.PI*2);x.stroke()}
    else if(f.k==='dot'){x.globalAlpha=1-k;x.fillStyle=f.col;x.beginPath();x.arc(f.x,f.y,6,0,Math.PI*2);x.fill()}
    else if(f.k==='zap'){x.globalAlpha=1-k;x.strokeStyle='#fff36b';x.lineWidth=5;x.shadowColor='#ffe600';x.shadowBlur=14;x.beginPath();
      f.pts.forEach(function(p,i){if(!i){x.moveTo(p[0],p[1]);return}var a=f.pts[i-1];for(var j=1;j<=4;j++){var tt=j/4;x.lineTo(a[0]+(p[0]-a[0])*tt+(j<4?(Math.random()-.5)*22:0),a[1]+(p[1]-a[1])*tt+(j<4?(Math.random()-.5)*22:0))}});x.stroke()}
    else if(f.k==='met'){var mx=f.x0+(f.x1-f.x0)*k,my=f.y0+(f.y1-f.y0)*k;x.globalAlpha=1;
      var gr=x.createLinearGradient(mx,my,mx-160,my-260);gr.addColorStop(0,'rgba(255,240,150,.95)');gr.addColorStop(.4,'rgba(255,140,60,.7)');gr.addColorStop(1,'rgba(200,80,255,0)');
      x.strokeStyle=gr;x.lineCap='round';x.lineWidth=46;x.beginPath();x.moveTo(mx,my);x.lineTo(mx-150,my-250);x.stroke();
      if(IM.meteor){x.save();x.translate(mx,my);x.rotate(Math.atan2(f.y1-f.y0,f.x1-f.x0)-Math.atan2(1,-1));var mw=170;x.drawImage(IM.meteor,-mw*.32,-mw*.68,mw,mw*IM.meteor.height/IM.meteor.width);x.restore()}
      else{x.fillStyle='#fff6c8';x.shadowColor='#ffb347';x.shadowBlur=40;x.beginPath();x.arc(mx,my,30,0,Math.PI*2);x.fill()}}
    else if(f.k==='roar'){x.globalAlpha=1-k;x.strokeStyle='#ffb36b';x.lineWidth=7;var mx=f.x+(f.tx-f.x)*k,my=f.y+(f.ty-f.y)*k;for(var r=0;r<3;r++){x.beginPath();x.arc(mx,my,14+r*12,0,Math.PI*2);x.stroke()}}
    x.restore()});
  s.txt.forEach(function(t){x.save();x.globalAlpha=Math.max(0,1-t.a/1.1);x.font='bold 30px sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle='rgba(40,25,90,.85)';x.strokeText(t.t,t.x,t.y);x.fillStyle=t.col;x.fillText(t.t,t.x,t.y);x.restore()});
  /* 魔王血條（HTML，放在上方資訊列下面） */
  var bb=s.bb,on=!!(s.boss&&s.boss.hp>0);if(bb.hidden===on)bb.hidden=!on;if(on)bb.firstChild.style.width=Math.max(0,100*s.boss.hp/s.boss.mx)+'%'}
function drawTower(x,i){var s=S,t=s.tw[i],p=PADS[i],im=IM['t'+t.k];if(IM.pad)x.drawImage(IM.pad,p[0]-50,p[1]-47,100,94);if(!im)return;
  var sc=(1+.07*(t.lv-1))*(t.pop>0?1.06:1),h=118*sc,w=h*im.width/im.height;if(w>120*sc){w=120*sc;h=w*im.height/im.width}
  x.drawImage(im,p[0]-w/2,p[1]-h+8,w,h);
  if(t.lv>1){x.save();x.font='bold 20px sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='#5a3d00';var st='★'.repeat(t.lv);x.strokeText(st,p[0],p[1]+38);x.fillStyle='#ffd84a';x.fillText(st,p[0],p[1]+38);x.restore()}
  if(s.menu&&s.menu.i===i){x.save();x.strokeStyle='rgba(255,255,255,.7)';x.setLineDash([10,10]);x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],TW[t.k].r+20*(t.lv-1),0,Math.PI*2);x.stroke();x.restore()}}
function drawEnemy(x,e,q){var im=e.boss?(nianOn()&&IM.nian?IM.nian:IM.boss):IM[e.t];var bob=Math.sin(e.ph)*(e.boss?3:4),sz=e.sz,h=sz,w=sz;
  if(im){w=sz*Math.min(1.25,im.width/im.height);h=w*im.height/im.width}
  x.save();x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(q.x,q.y+2,w*.38,9,0,0,Math.PI*2);x.fill();
  x.translate(q.x,q.y-h/2-6+bob);if(q.dx<0)x.scale(-1,1);
  if(e.hurt>0){e.hurt-=.016;x.filter='brightness(1.8)'}
  if(e.slow>0&&!e.hurt)x.filter='hue-rotate(160deg) saturate(.8) brightness(1.1)';
  if(im)x.drawImage(im,-w/2,-h/2,w,h);else{x.font=sz+'px sans-serif';x.textAlign='center';x.fillText('👾',0,sz/3)}
  x.restore();
  if(e.poiT>0){x.save();x.fillStyle='rgba(110,224,122,.55)';x.beginPath();x.arc(q.x+12,q.y-h-4+Math.sin(e.ph)*3,6,0,Math.PI*2);x.fill();x.restore()}
  if(!e.boss&&e.hp<e.mx){var bw=w*.8;x.fillStyle='rgba(40,20,60,.75)';x.fillRect(q.x-bw/2-2,q.y-h-18,bw+4,10);x.fillStyle=e.hp/e.mx>.4?'#6ee07a':'#ff7a6a';x.fillRect(q.x-bw/2,q.y-h-16,bw*Math.max(0,e.hp/e.mx),6)}}

function stop(){document.body.classList.remove('tdplay');if(window.TDA)TDA.stop();var s=S;if(!s)return;if(s.api.onStop)try{s.api.onStop()}catch(e){}s.run=false;cancelAnimationFrame(s.raf);document.removeEventListener('visibilitychange',s.onVis);window.removeEventListener('resize',s.onRs);document.removeEventListener('pointerdown',s.onDoc,true);closeMenu();S=null}
window.TD={start:start,stop:stop,_s:function(){return S},_cfg:{TW:TW,WAVES:WAVES,PADS:PADS}};
})();
