(function(root,factory){if(typeof module==='object')module.exports=factory(require('../v29/community-core'));else root.CommunityMissions33=factory(root.Community29)})(typeof window==='object'?window:this,function(Base){
 'use strict';
 const books=[
  {id:'rabbit',title:'小兔的冒險',icon:'🐇',category:'故事'},
  {id:'trees',title:'認識社區的樹',icon:'🌳',category:'自然'},
  {id:'town',title:'我們的老街',icon:'🏘️',category:'家鄉'},
  {id:'moon',title:'月亮的圓缺',icon:'🌙',category:'自然'},
  {id:'bridge',title:'石橋的歷史',icon:'🌉',category:'家鄉'}
 ];
 const destinations=[{id:'library',name:'圖書館',address:'社區路 12 號',icon:'library'},{id:'park-pavilion',name:'社區公園',address:'公園路 8 號',icon:'park-pavilion'},{id:'post-office',name:'郵局',address:'社區路 21 號',icon:'post-office'}];
 const furnishings=[{id:'bench',name:'休憩長椅',art:'assets/img/gdi-bench-6a9fab33d5.webp',icon:'🪑',slot:'shade',why:'長椅放在樹蔭休憩區，大家可以乘涼休息。'},{id:'slide',name:'遊戲設施',art:'assets/img/gdi-slide-94676d5de4.webp',icon:'🛝',slot:'play',why:'遊戲設施放在活動區，和通道分開，大家走路比較安全。'},{id:'lamp',name:'入口照明',art:'assets/habitat/lamp.webp',icon:'🏮',slot:'edge',why:'照明放在入口旁，照亮出入口，也不占用通道。'}];
 const slots=[{id:'shade',name:'樹蔭休憩區'},{id:'play',name:'安全活動區'},{id:'path',name:'主要通道 · 保持暢通'},{id:'edge',name:'入口旁空地'}];
 function clamp(v,max){return Number.isInteger(v)?Math.max(0,Math.min(max,v)):0}
 function fresh(level=0,variant=0){return {v:33,variant:clamp(variant,999),level:clamp(level,2),x:800,y:950,carry:null,restored:[],round:0,done:false,miss:0,work:{library:[],mail:[],park:[]}}}
 function bookPlan(s){return books.slice(s.variant%2).concat(books.slice(0,s.variant%2)).slice(0,3+s.level)}
 function mailPlan(s){const all=['library','park-pavilion','post-office'],offset=(s.level+s.variant)%3;return all.slice(offset).concat(all.slice(0,offset)).slice(0,s.level===0?2:3)}
 function parkPlan(s){return furnishings.slice(0,s.level===0?2:3)}
 function taskDone(s,id){return id==='library'?s.work.library.length===bookPlan(s).length:id==='post-office'?s.work.mail.length===mailPlan(s).length:s.work.park.length===parkPlan(s).length}
 function restore(raw){if(!raw||raw.v!==33)return fresh();const s=fresh(raw.level,raw.variant),valid=Base.restore({...raw,v:29});s.x=valid.x;s.y=valid.y;s.miss=valid.miss;const w=raw.work||{};
  s.work.library=bookPlan(s).filter(b=>Array.isArray(w.library)&&w.library.includes(b.id)).map(b=>b.id);
  const mail=mailPlan(s);if(Array.isArray(w.mail)){for(let i=0;i<mail.length&&w.mail[i]===mail[i];i++)s.work.mail.push(mail[i])}
  s.work.park=parkPlan(s).filter(f=>Array.isArray(w.park)&&w.park.includes(f.id)).map(f=>f.id);
  s.restored=Base.places.filter(p=>valid.restored.includes(p.id)&&taskDone(s,p.id)).map(p=>p.id);
  s.carry=valid.carry;s.done=s.restored.length===3;return s;
 }
 function solve(s,id,value){if(s.done)return {ok:false,text:'本次探索已完成。'};const p=Base.places.find(p=>p.id===id);if(!p||s.carry!==p.item||s.restored.includes(id))return {ok:false,text:'先帶著物品前往設施。'};
  if(taskDone(s,id))return {ok:true,complete:true,text:'任務已完成，可以恢復設施。'};
  let correct=false,text='';
  if(id==='library'){const b=bookPlan(s).find(b=>!s.work.library.includes(b.id));correct=value===b.category;if(correct)s.work.library.push(b.id);text=correct?'《'+b.title+'》已放上'+b.category+'書架。':'看看書名與內容線索，再選適合的書架。';}
  if(id==='post-office'){const target=destinations.find(p=>p.id===mailPlan(s)[s.work.mail.length]);correct=value===target.id;if(correct)s.work.mail.push(value);text=correct?'地址核對正確，包裹送達'+target.name+'！':'門牌的路名和號碼都要相同，不能只看數字。';}
  if(id==='park-pavilion'){const f=parkPlan(s).find(f=>!s.work.park.includes(f.id));correct=value===f.slot;if(correct)s.work.park.push(f.id);text=correct?f.why:value==='path'?'這是主要通道，放置物品會擋住行人與輪椅。請保留通道。':'想想這件設施的用途，再選適合的位置。';}
  if(!correct)s.miss++;return {ok:correct,complete:taskDone(s,id),text};
 }
 function act(s,kind,id){if(s.done)return {ok:false,text:'這一關已完成'};if(kind==='pick'){const base={...s,v:29};const r=Base.act(base,kind,id);s.carry=base.carry;return r;}
  const p=Base.places.find(p=>p.id===id);if(!p)return {ok:false,text:'再靠近一點。'};
  if(s.restored.includes(id))return {ok:false,text:p.name+'已恢復開放。'};
  if(s.carry!==p.item){if(s.carry)s.miss++;return {ok:false,text:'這裡是'+p.name+'，請找合適的物品。'};}
  if(!taskDone(s,id))return {ok:true,task:true,text:'開始'+p.name+'任務'};
  s.carry=null;s.restored.push(id);s.done=s.restored.length===3;return {ok:true,build:true,text:p.name+'恢復開放！'+(s.done?'你完成了分類、配送與公共空間配置。':'繼續探索下一個任務。')};
 }
 return {places:Base.places,items:Base.items,books,destinations,furnishings,slots,fresh,restore,act,solve,bookPlan,mailPlan,parkPlan,taskDone};
});
