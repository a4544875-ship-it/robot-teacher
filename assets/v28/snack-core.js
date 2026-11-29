/* A self-contained social-studies pilot. No accounts, points or curriculum records are written. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Snack28Core=api;})(typeof window==='object'?window:this,function(){
 'use strict';
 const LEVELS=[
  {name:'入門',hint:'標亮重點，安心練習',people:10,budget:110,packs:[[10,110,3],[5,50,4],[10,90,3]]},
  {name:'進階',hint:'自己比較，搭配採買',people:10,budget:110,packs:[[6,60,3],[4,42,4],[10,90,3]]},
  {name:'高手',hint:'遇到新需求，調整計畫',people:10,budget:150,packs:[[6,60,1],[4,42,3],[10,90,3]]}
 ];
 const SHOPS=[{id:'pine',name:'松鼠點心屋',short:'松鼠',color:'blue',keeper:'老闆阿松'},
  {id:'river',name:'河狸烘焙坊',short:'河狸',color:'mint',keeper:'店長小河'},
  {id:'fox',name:'狐狸特賣攤',short:'狐狸',color:'rose',keeper:'老闆小狐'}];
 const LESSONS=[{id:'3b2-2',name:'聰明的消費',goal:'依需要購買，比較價格與份量。'},
  {id:'3b3-1',name:'消費停看聽',goal:'查看有效期限，保留購買證明。'}];
 function scenario(d=0){d=Math.max(0,Math.min(2,Math.trunc(Number(d)||0)));const l=LEVELS[d];return {id:'snack28-'+d,difficulty:d,...l,date:'6 月 10 日',day:10,lessons:LESSONS,
  shops:SHOPS.map((p,i)=>({...p,servings:l.packs[i][0],price:l.packs[i][1],stock:l.packs[i][2],expiry:i===2?9:12,expiryLabel:i===2?'6 月 9 日':'6 月 12 日'}))};}
 function fresh(d=0){return {version:28,difficulty:scenario(d).difficulty,cart:{pine:0,river:0,fox:0},seen:[],event:false,receipt:false,done:false,attempts:0};}
 function target(s,t){return s.people+(s.difficulty===2&&t.event?2:0);}
 function totals(s,t){let cost=0,servings=0;const expired=[];s.shops.forEach(p=>{const q=t.cart[p.id]||0;cost+=q*p.price;servings+=q*p.servings;if(q&&p.expiry<s.day)expired.push(p.id);});return {cost,servings,expired,remaining:s.budget-cost,need:target(s,t)};}
 function optimal(s,t){let best=Infinity;for(let a=0;a<=s.shops[0].stock;a++)for(let b=0;b<=s.shops[1].stock;b++){
  const cost=a*s.shops[0].price+b*s.shops[1].price,servings=a*s.shops[0].servings+b*s.shops[1].servings;
  if(servings>=target(s,t)&&cost<=s.budget)best=Math.min(best,cost);
 }return best;}
 function inspect(t,id){if(!SHOPS.some(p=>p.id===id)||t.done)return false;if(!t.seen.includes(id))t.seen.push(id);return true;}
 function setQuantity(s,t,id,n){const p=s.shops.find(p=>p.id===id);if(!p||t.done||!Number.isInteger(n)||n<0||n>p.stock)return false;t.cart[id]=n;t.receipt=false;return true;}
 function evaluate(s,t){const x=totals(s,t),issues=[];
  if(x.expired.length)issues.push({key:'expiry',title:'先換掉超過期限的點心',text:'活動是 '+s.date+'，有效期限要能涵蓋這一天。回攤位換一份，大家才能安心享用。',shop:x.expired[0]});
  if(x.cost>s.budget)issues.push({key:'budget',title:'預算還差 '+(x.cost-s.budget)+' 元',text:'先比較每包的份量與價格，試試不同的搭配。'});
  if(x.servings<x.need)issues.push({key:'quantity',title:'還少 '+(x.need-x.servings)+' 人份',text:'這次要照顧 '+x.need+' 位小朋友。每包份量不同，可以搭配購買。'});
  const valid=issues.length===0,smart=valid&&x.cost===optimal(s,t);
  return {...x,valid,smart,issues,stars:valid?1+(smart?1:0)+(t.receipt?1:0):0};}
 function submit(s,t){if(t.done)return {kind:'done',result:evaluate(s,t)};t.attempts++;const e=evaluate(s,t);if(!e.valid)return {kind:'adjust',result:e};if(s.difficulty===2&&!t.event){t.event=true;t.receipt=false;return {kind:'event',result:evaluate(s,t)};}return {kind:'checkout',result:e};}
 function finish(s,t){const e=evaluate(s,t);if(!e.valid||s.difficulty===2&&!t.event)return false;t.done=true;return true;}
 function restore(raw){if(!raw||raw.version!==28||!Number.isInteger(raw.difficulty)||raw.difficulty<0||raw.difficulty>2)return null;const s=scenario(raw.difficulty),t=fresh(raw.difficulty);
  s.shops.forEach(p=>{const q=raw.cart?.[p.id];t.cart[p.id]=Number.isInteger(q)&&q>=0&&q<=p.stock?q:0;});
  t.seen=[...new Set((Array.isArray(raw.seen)?raw.seen:[]).filter(id=>SHOPS.some(p=>p.id===id)))];t.event=s.difficulty===2&&raw.event===true;t.receipt=raw.receipt===true;t.attempts=Math.max(0,Math.min(9999,raw.attempts|0));t.done=raw.done===true&&evaluate(s,t).valid&&(s.difficulty!==2||t.event);return t;
 }
 return {LEVELS,SHOPS,LESSONS,scenario,fresh,target,totals,optimal,inspect,setQuantity,evaluate,submit,finish,restore};
});
