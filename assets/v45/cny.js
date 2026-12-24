/* ========== 奇蹟知識島 v45：農曆新年活動（2027 春節） ==========
   活動期間：2027-01-30 ～ 2027-02-20（除夕 2/5、春節 2/6、元宵 2/20）。其他日子完全不會出現。
   - 收集紅包：每天完成今日任務 +1；活動期間守住魔法城堡（打倒魔王）再 +1（每天一次）。資料存在 k.cny。
   - 集到 4／8／12 個紅包各送水滴；新年裝飾圖（assets/v45/gdi-cny-*.webp）到了以後再加花園裝飾。
   - 新年英文單字在活動期間加進題庫（主程式讀 RTCny.words、RTCny.pool）。
   測試：網址加上 ?cnytest 可以在平常日子看到活動。 */
(function(global){
'use strict';
var FROM=[2027,1,30],TO=[2027,2,20],NEED=[4,8,12],PRIZE={4:10,8:20,12:30},IMG='assets/v45/';
function ymd(d){return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function active(){try{if(/[?&]cnytest\b/.test(location.search))return true}catch(e){}var n=ymd(new Date());return n>=FROM[0]*10000+FROM[1]*100+FROM[2]&&n<=TO[0]*10000+TO[1]*100+TO[2]}
function daysLeft(){var end=new Date(TO[0],TO[1]-1,TO[2]),now=new Date();now.setHours(0,0,0,0);return Math.max(0,Math.round((end-now)/864e5))}
/* 有圖就用圖（主程式會檢查 RTCny.art），沒有就用表情符號 */
var WORDS=[['lantern','🏮','燈籠',1],['dumpling','🥟','水餃',1],['firecracker','🧨','鞭炮',1],['fireworks','🎆','煙火',1],['dragon','🐉','龍',1],['tangerine','🍊','橘子',1],['couplets','🧧','春聯',1]];
function norm(c){c=c&&typeof c==='object'?c:{};return {c:+c.c||0,days:c.days&&typeof c.days==='object'?c.days:{},td:c.td&&typeof c.td==='object'?c.td:{},got:c.got&&typeof c.got==='object'?c.got:{}}}
var F=null,css=false;
function addCss(){if(css)return;css=true;var st=document.createElement('style');st.textContent=
  '.cny-pill{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;border:0;border-radius:18px;padding:12px 14px;margin:10px 0 0;background:#b3121f url('+IMG+'cny-banner.webp) center/cover no-repeat;text-shadow:0 2px 3px rgba(80,0,0,.7);color:#fff;font:inherit;cursor:pointer;box-shadow:0 4px 12px rgba(164,22,26,.3);text-align:left}'+
  '.cny-pill{flex-wrap:wrap}.cny-pill>span:nth-child(2){flex:1;min-width:0}.cny-pill .bag{margin-left:0!important;max-width:none!important;width:100%;justify-content:space-between!important;box-sizing:border-box}.cny-pill .bag img{width:7%!important;height:auto!important;max-width:26px}'+
  '.cny-pill .ic{width:42px;height:42px;flex:none}.cny-pill .ic img{width:100%;height:100%;object-fit:contain}.cny-pill>span:nth-child(2){background:rgba(120,0,10,.45);border-radius:12px;padding:4px 8px}'+
  '.cny-pill .bag{background:rgba(120,0,10,.45);border-radius:12px;padding:4px}.cny-pill .bag img{width:18px;height:18px;opacity:.3}.cny-pill .bag img.on{opacity:1}'+
  '.cny-pill b{font-size:17px;display:block}.cny-pill small{opacity:.92;font-size:13px}.cny-pill .bag{margin-left:auto;display:flex;gap:2px;flex-wrap:wrap;max-width:46%;justify-content:flex-end}'+
  '.cny-pill .bag i{font-style:normal;font-size:18px;opacity:.35}.cny-pill .bag i.on{opacity:1}';
  document.head.appendChild(st)}
function kidC(id){return norm((F.Store.kid(id)||{}).cny)}
function give(id,why){var got=0,prize=0;F.Store.mut(id,function(k){var c=norm(k.cny);c.c++;got=c.c;if(PRIZE[got]&&!c.got[got]){c.got[got]=1;prize=PRIZE[got];k.water=(+k.water||0)+prize}k.cny=c});return {n:got,prize:prize}}
function announce(r,why){setTimeout(function(){F.sfx('win');F.confetti(null,40);
  F.say('🧧 '+why+'，得到 1 個紅包！（'+r.n+' 個）'+(r.prize?' 集到 '+r.n+' 個紅包，送你 '+r.prize+' 💧！':''),'happy');if(F.refresh)F.refresh()},1200)}
/* 今日任務全部完成 → 1 個紅包（每天一次） */
function dayCheck(){if(!F||!F.isKid()||!active())return;var id=F.who(),k=F.Store.kid(id)||{},d=k.day,t=F.today(),c=kidC(id);
  if(!d||!d.done||(d.d&&d.d!==t)||c.days[t])return;var r=null;
  F.Store.mut(id,function(kk){var cc=norm(kk.cny);if(cc.days[t])return;cc.days[t]=1;kk.cny=cc});r=give(id);announce(r,'完成今天的任務')}
/* 守住魔法城堡 → 1 個紅包（每天一次） */
function tdWin(){if(!F||!F.isKid()||!active())return;var id=F.who(),t=F.today(),c=kidC(id);if(c.td[t])return;
  F.Store.mut(id,function(kk){var cc=norm(kk.cny);cc.td[t]=1;kk.cny=cc});announce(give(id),'打倒魔王守住城堡')}
function pill(){if(!F||!F.isKid()||!active())return null;addCss();var c=kidC(F.who()),max=NEED[NEED.length-1],b='';
  for(var i=0;i<max;i++)b+='<img class="'+(i<c.c?'on':'')+'" src="'+IMG+'cny-hongbao.webp" alt="">';
  var nx=NEED.filter(function(n){return n>c.c})[0],left=daysLeft();
  var el=document.createElement('button');el.type='button';el.className='cny-pill';
  el.innerHTML='<span class="ic"><img src="'+IMG+'cny-lantern.webp" alt=""></span><span><b>新年慶典・收集紅包 '+Math.min(c.c,max)+' / '+max+'</b><small>'+(nx?'再 '+(nx-c.c)+' 個換 '+PRIZE[nx]+' 💧':'全部集滿了！新年快樂！')+'・'+(left?'還有 '+left+' 天':'最後一天')+'</small></span><span class="bag">'+b+'</span>';
  el.addEventListener('click',function(){F.sfx('tap');F.say('新年慶典：每天完成今日任務拿 1 個紅包，守住魔法城堡再拿 1 個！集到 4、8、12 個都有水滴，還能解鎖花園的新年燈籠、小舞獅和紅包橘子樹。英文遊戲也會出現 lantern、dumpling、dragon 這些新年單字喔！','happy')});
  return el}
global.RTCny={active:active,words:WORDS,pool:WORDS.map(function(w){return w[0]}),img:IMG,art:true,
  init:function(f){F=f},dayCheck:dayCheck,tdWin:tdWin,pill:pill};
})(window);
