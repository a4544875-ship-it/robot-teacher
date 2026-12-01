(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Circuit36=api})(typeof window==='object'?window:this,function(){
 'use strict';
 const ports=['bp','bm','la','lb'];
 function label(id,reversed){return {bp:reversed?'電池負極':'電池正極',bm:reversed?'電池正極':'電池負極',la:'燈泡接點 A',lb:'燈泡接點 B'}[id]||'未知接點';}
 function signature(links,closed){return (closed?'closed:':'open:')+links.map(l=>l.slice().sort().join('-')).sort().join('|');}
 function analyze(links,closed=true,reversed=false){
  if(!Array.isArray(links)||links.some(l=>!Array.isArray(l)||l.length!==2||l[0]===l[1]||l.some(p=>!ports.includes(p))))return {type:'invalid',lit:false,text:'接點資料不完整，請重新選擇兩個不同接點。',wires:[]};
  const graph={bp:[],bm:[],la:[],lb:[]};for(const [a,b]of links){graph[a].push(b);graph[b].push(a)}
  const queue=['bp'],visited=new Set(queue);for(let i=0;i<queue.length;i++)for(const n of graph[queue[i]])if(!visited.has(n)){queue.push(n);visited.add(n)}
  if(visited.has('bm'))return {type:'short',lit:false,text:'兩個電池接點經電線直接相連，沒有經過燈泡。'+(closed?'這是短路接法，請拆線調整。':'目前開關斷開；接通後會形成短路，請先拆線調整。'),wires:[]};
  const pos=reversed?'bm':'bp',neg=reversed?'bp':'bm',entry=graph[pos].find(p=>p==='la'||p==='lb'),exit=entry==='la'?'lb':'la';
  const complete=links.length===2&&entry&&graph[neg].includes(exit);
  if(complete&&!closed)return {type:'switch',lit:false,text:'電線已接成迴路，但開關留有缺口，所以燈泡不亮。試著接通開關再比較。',wires:[]};
  if(complete)return {type:'lit',lit:true,text:'燈泡亮了！電池兩端分別接到燈泡不同接點，形成完整迴路。',wires:[[pos,entry],[exit,neg]],bulb:[entry,exit]};
  const missing=ports.filter(p=>!graph[p].length);
  return {type:'open',lit:false,text:missing.length?'還有接點沒有連上：'+missing.map(p=>label(p,reversed)).join('、')+'。燈泡尚未形成完整迴路。':'這些電線還沒有讓電池兩端經過燈泡形成一圈，請檢查接法。',wires:[]};
 }
 function record(history,links,closed,reversed,blocked=false){const result=analyze(links,closed,reversed),key=(blocked?'blocked:':'tested:')+signature(links,closed);if(history.at(-1)?.key===key)return result;history.push({key,type:result.type,lit:result.lit,blocked,description:(blocked?'接法未執行：':'觀察：')+result.text,connections:links.map(l=>l.map(p=>label(p,reversed)).join(' → ')),closed:!!closed});if(history.length>8)history.shift();return result;}
 return {label,signature,analyze,record};
});
