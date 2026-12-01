(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.BubbleLab34=api})(typeof window==='object'?window:this,function(){
 'use strict';
 const plans=[
  [{target:10,values:[1,9,2,8,3,7,4,6],need:2},{target:12,values:[2,10,3,9,4,8,6,6],need:3},{target:20,values:[3,17,5,15,8,12,10,10],need:3}],
  [{target:16,values:[2,14,4,12,6,10,7,9],need:3,rule:'even'},{target:20,values:[2,18,4,16,8,12,10,10],need:3,rule:'different'},{target:18,values:[1,2,3,4,5,6,7,8],need:3,count:3}],
  [{target:24,values:[2,12,3,8,4,6,5,7],need:3,op:'mul'},{target:36,values:[2,18,3,12,4,9,6,6],need:2,op:'mul',rule:'small'},{target:24,values:[1,2,3,4,6,8,9,12],need:3,count:3,op:'mul'}]
 ];
 const secondGrade=[{target:14,values:[1,13,2,12,4,10,7,7],need:3,rule:'different'},{target:20,values:[2,18,4,16,6,14,9,11],need:3,rule:'even'},{target:24,values:[2,4,6,8,10,12,14,16],need:3,count:3}];
 const int=(n,max,min=0)=>Number.isInteger(n)?Math.max(min,Math.min(max,n)):min;
 function question(s,stage=s.stage){const base=s.level===2&&s.grade===2?secondGrade[stage]:plans[s.level][stage];if(!base)return null;const shift=(s.variant+stage*3)%8;return {...base,op:base.op||'add',count:base.count||2,values:base.values.slice(shift).concat(base.values.slice(0,shift))};}
 const key=values=>values.slice().sort((a,b)=>a-b).join(',');
 function validate(q,values){if(!q||!Array.isArray(values)||values.length!==q.count)return false;const stock=q.values.slice();for(const n of values){const i=stock.indexOf(n);if(i<0)return false;stock.splice(i,1)}if(q.rule==='even'&&values.some(v=>v%2))return false;if(q.rule==='different'&&new Set(values).size!==values.length)return false;if(q.rule==='small'&&values.some(v=>v>9))return false;return values.reduce((a,b)=>q.op==='mul'?a*b:a+b,q.op==='mul'?1:0)===q.target;}
 function solutions(q){const out=[],seen=new Set();function visit(start,values){if(values.length===q.count){if(validate(q,values)&&!seen.has(key(values))){seen.add(key(values));out.push(values.slice())}return;}for(let i=start;i<q.values.length;i++)visit(i+1,values.concat(q.values[i]));}visit(0,[]);return out;}
 function fresh(level=0,grade=3,variant=0){return {v:34,level:int(level,2),grade:int(grade,4,2),variant:int(variant,999),stage:0,rounds:[[],[],[]],selected:[],wrong:0,hints:0,done:false};}
 function restore(raw){if(!raw||raw.v!==34)return fresh();const s=fresh(raw.level,raw.grade,raw.variant);for(let i=0;i<3;i++){const q=question(s,i),seen=new Set(),rows=Array.isArray(raw.rounds?.[i])?raw.rounds[i]:[];for(const row of rows){if(validate(q,row)&&!seen.has(key(row))&&s.rounds[i].length<q.need){s.rounds[i].push(row.slice().sort((a,b)=>a-b));seen.add(key(row));}}if(i&&s.rounds[i-1].length<question(s,i-1).need)s.rounds[i]=[];}
  s.stage=s.rounds.findIndex((rows,i)=>rows.length<question(s,i).need);s.done=s.stage===-1;if(s.done)s.stage=3;else s.selected=[...new Set((raw.stage===s.stage&&Array.isArray(raw.selected)?raw.selected:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<8))].slice(0,question(s).count);s.wrong=int(raw.wrong,9999);s.hints=raw.stage===s.stage?int(raw.hints,2):0;return s;}
 function choose(s,index){if(s.done||!Number.isInteger(index)||index<0||index>7)return false;const at=s.selected.indexOf(index);if(at>=0)s.selected.splice(at,1);else if(s.selected.length<question(s).count)s.selected.push(index);else return false;return true;}
 function submit(s){if(s.done)return {type:'finished',text:'這趟探索已完成。'};const q=question(s);if(s.rounds[s.stage].length>=q.need)return {type:'complete',text:'這個海域已完成，可以前往下一站。'};const values=s.selected.map(i=>q.values[i]),sign=q.op==='mul'?' × ':' + ';
  if(values.length!==q.count||new Set(s.selected).size!==s.selected.length)return {type:'incomplete',text:'先選 '+q.count+' 顆不同的泡泡。相同數字可以出現在不同泡泡上。'};
  if(!validate(q,values)){s.wrong++;let text;if(q.rule==='even'&&values.some(v=>v%2))text='這一站限定偶數。找能兩兩配成一組的數字。';else if(q.rule==='different'&&new Set(values).size!==values.length)text='這一站的數字不能相同，換一種組合。';else if(q.rule==='small'&&values.some(v=>v>9))text='每顆數字都要在 9 以內，再找找其他因數。';else {const actual=values.reduce((a,b)=>q.op==='mul'?a*b:a+b,q.op==='mul'?1:0);text=values.join(sign)+' = '+actual+'，'+(actual<q.target?'還沒到':'超過了')+'目標 '+q.target+'。試著換一顆。';}return {type:'wrong',text};}
  const rows=s.rounds[s.stage];if(rows.some(r=>key(r)===key(values)))return {type:'duplicate',text:'這組已經找過了。交換前後順序仍是同一組，試試不同數字。'};
  rows.push(values.slice().sort((a,b)=>a-b));s.selected=[];return {type:'correct',complete:rows.length>=q.need,text:values.join(sign)+' = '+q.target+'，發現新的組合！'};
 }
 function advance(s){if(s.done||s.rounds[s.stage].length<question(s).need)return false;s.stage++;s.done=s.stage===3;s.selected=[];s.hints=0;return true;}
 function hint(s){if(s.done)return null;const q=question(s),found=new Set(s.rounds[s.stage].map(key)),answer=solutions(q).find(r=>!found.has(key(r)));if(!answer)return null;s.hints=Math.min(2,s.hints+1);if(s.hints===1)return {indices:[],text:q.op==='mul'?'想想乘法表：有哪些數字相乘能得到目標？':'先固定一個小數字，想想另一部分還差多少。'};
  const first=q.values.indexOf(answer[0]);return {indices:[first],text:'先試試發光的 '+answer[0]+'，再找還需要的數字。'};
 }
 return {fresh,restore,question,validate,solutions,choose,submit,advance,hint,key};
});
