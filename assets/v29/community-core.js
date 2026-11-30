(function(r,f){const k=f();if(typeof module==='object')module.exports=k;else r.Community29=k})(typeof window==='object'?window:this,function(){
 const places=[{id:'library',name:'圖書館',x:340,y:280,ex:340,ey:337,item:'book',use:'借書、閱讀',question:'想借一本故事書，要去哪裡？'},{id:'post-office',name:'郵局',x:1230,y:280,ex:1220,ey:332,item:'parcel',use:'寄信、寄包裹',question:'要把包裹寄給遠方的朋友，要去哪裡？'},{id:'park-pavilion',name:'社區公園',x:800,y:765,ex:800,ey:814,item:'repair-kit',use:'散步、遊戲、休閒',question:'想和朋友散步、玩溜滑梯，要去哪裡？'}];
 const items=[{id:'book',name:'故事書',x:365,y:630},{id:'parcel',name:'郵包',x:1290,y:650},{id:'repair-kit',name:'修復工具',x:780,y:490}];
 function fresh(){return {v:29,x:800,y:950,carry:null,restored:[],round:0,done:false,miss:0}}
 function restore(t){if(!t||t.v!==29)return fresh();const s=fresh();s.restored=[...new Set((Array.isArray(t.restored)?t.restored:[]).filter(id=>places.some(p=>p.id===id)))];s.carry=items.some(p=>p.id===t.carry)&&!places.some(p=>p.item===t.carry&&s.restored.includes(p.id))?t.carry:null;s.round=s.restored.length===3?Math.max(0,Math.min(3,t.round|0)):0;s.done=s.round===3;s.miss=Number.isFinite(t.miss)?Math.max(0,Math.min(999,Math.floor(t.miss))):0;s.x=Number.isFinite(t.x)?Math.max(20,Math.min(1516,t.x)):800;s.y=Number.isFinite(t.y)?Math.max(20,Math.min(1004,t.y)):920;return s}
 function act(s,kind,id){if(s.done)return {ok:false,text:'這一關已完成'};
 if(kind==='pick'){const i=items.find(p=>p.id===id);if(!i||s.carry||places.some(p=>p.item===id&&s.restored.includes(p.id)))return {ok:false,text:'手上已經有物品，先送到合適的地方。'};s.carry=id;return {ok:true,text:'拿到'+i.name+'，看看哪個設施用得到！'}}
 const p=places.find(p=>p.id===id);if(!p)return {ok:false,text:'再靠近一點。'};
 if(s.restored.length===3){const target=places[s.round];if(target.id!==id){s.miss++;return {ok:false,text:'這裡可以'+p.use+'。再想想這次需要哪個設施。'}};s.round++;s.done=s.round===3;return {ok:true,magic:true,text:s.done?'迷霧散開了，社區重新開放！':'設施選對了！石獅的吼聲打散一層迷霧。'}}
 if(s.restored.includes(id))return {ok:false,text:p.name+'已經恢復，可以'+p.use+'。'};
 if(s.carry!==p.item){if(s.carry)s.miss++;return {ok:false,text:'這裡是'+p.name+'，可以'+p.use+'。找找合適的物品。'}};
 s.carry=null;s.restored.push(id);return {ok:true,build:true,text:p.name+'修復完成！大家又能'+p.use+'了。'};
 }
 return {places,items,fresh,restore,act};
});
