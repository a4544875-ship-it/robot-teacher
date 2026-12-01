(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Diner35=api})(typeof window==='object'?window:this,function(){
 'use strict';
 function assess(order,foods){
  const counts={};for(const k of order.tray||[])counts[k]=(counts[k]||0)+1;
  const need=order.need||{},keys=Object.keys(need),wrong=keys.filter(k=>counts[k]!==need[k]);
  if(!wrong.length&&Object.keys(counts).every(k=>need[k]))return {ok:true,issue:null,words:[],text:'餐點、顏色和份數都核對完成。'};
  const names=map=>{const out={};Object.keys(map).forEach(k=>{const name=foods[k]?.[0]||k;out[name]=(out[name]||0)+map[k]});return out;},wanted=names(need),actual=names(counts);
  const unexpected=Object.keys(actual).some(k=>!wanted[k]),missing=Object.keys(wanted).some(k=>!actual[k]);
  if(unexpected||missing)return {ok:false,issue:'kind',words:keys.filter(k=>!actual[foods[k]?.[0]||k]),text:'有餐點種類還沒對上。再聽食物名稱，核對托盤裡有沒有多放或少放一種。'};
  const colorMismatch=keys.some(k=>foods[k]?.[4]&&Object.keys(counts).some(other=>other!==k&&foods[other]?.[0]===foods[k][0]));
  if(colorMismatch)return {ok:false,issue:'color',words:wrong,text:'食物名稱對了，再聽顏色：red、green 等字會決定要選哪一份。'};
  return {ok:false,issue:'quantity',words:wrong,text:'食物種類對了，再聽份數。one、two、three 分別是一、二、三份；托盤上的每一份都要算進去。'};
 }
 return {assess};
});
