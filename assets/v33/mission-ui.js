(function(root){'use strict';
 root.CommunityMissionUI33={open({s,K,place,show,panel,save,commit}){
  let result=null;
  const furnishing=f=>'<img class="mission-furnishing" src="'+f.art+'" alt="'+f.name+'">';
  const image=(name,alt)=>'<img class="mission-object" src="assets/v29/'+name+'.webp" alt="'+alt+'">';
  function draw(){
   const done=K.taskDone(s,place.id),book=result?.ok?K.bookPlan(s).find(b=>b.id===s.work.library.at(-1)):K.bookPlan(s).find(b=>!s.work.library.includes(b.id)),mail=K.destinations.find(d=>d.id===K.mailPlan(s)[Math.max(0,s.work.mail.length-(result?.ok?1:0))]),f=result?.ok?K.parkPlan(s).find(f=>f.id===s.work.park.at(-1)):K.parkPlan(s).find(f=>!s.work.park.includes(f.id));
   let title,body,count,total;
   if(place.id==='library'){
    title='讓每一本書找到家';count=s.work.library.length;total=K.bookPlan(s).length;
    body=done?'<div class="mission-success">'+image('library','圖書館')+'<h3>書架整理好了！</h3><p>分類能讓大家更容易找到想讀的書。</p></div>':'<div class="mission-specimen">'+image('book','待歸還的書')+'<div><span class="mission-symbol">'+book.icon+'</span><h3>'+book.title+'</h3><p>把這本書放到合適的書架。</p></div></div><div class="mission-shelves">'+['故事','自然','家鄉'].map(c=>'<button data-answer="'+c+'"><span aria-hidden="true"><img class="shelf-art" src="assets/polish/learning-book.webp" alt=""></span>'+c+'書架</button>').join('')+'</div>';
   }else if(place.id==='post-office'){
    title='地址正確，包裹才送得到';count=s.work.mail.length;total=K.mailPlan(s).length;
    body=done?'<div class="mission-success">'+image('parcel','郵包')+'<h3>包裹都送達了！</h3><p>核對完整路名與門牌，才能送到正確地點。</p></div>':'<div class="mission-specimen">'+image('parcel','郵包')+'<div><span class="mission-eyebrow">'+(s.level===2?'依序配送 · 第 '+(s.work.mail.length+1-(result?.ok?1:0))+' 站':'收件地址')+'</span><h3>'+(s.level===2?'按清單順序送達':mail.address)+'</h3>'+ (s.level===0?'<p>收件地點：'+mail.name+'</p>':'<p>請核對地圖門牌，選擇收件地點。</p>')+'</div></div>'+(s.level===2?'<ol class="mission-manifest">'+K.mailPlan(s).map((id,i)=>'<li>'+K.destinations.find(d=>d.id===id).address+(i<s.work.mail.length?' ✓':'')+'</li>').join('')+'</ol>':'')+'<div class="mission-address-map" aria-label="社區配送地圖">'+K.destinations.map(d=>'<button data-answer="'+d.id+'">'+image(d.icon,d.name)+'<b>'+d.name+'</b><span>'+d.address+'</span></button>').join('')+'</div><p class="mission-note">這些門牌是遊戲任務地址。</p>';
   }else{
    title='一起打造好走又好玩的公園';count=s.work.park.length;total=K.parkPlan(s).length;
    body=done?'<div class="mission-success">'+image('park-pavilion','公園')+'<h3>公園準備開放！</h3><p>遊戲、休憩與照明各有位置；主要通道保持暢通。</p></div>':'<div class="mission-specimen">'+furnishing(f)+'<div><span class="mission-eyebrow">這次要放置</span><h3>'+f.name+'</h3><p>選一個合適的位置。主要通道不能放東西。</p></div></div><div class="mission-park" aria-label="公園配置圖">'+K.slots.map(slot=>{const placed=K.parkPlan(s).find(o=>s.work.park.includes(o.id)&&o.slot===slot.id);return '<button class="plot plot-'+slot.id+(placed?' occupied':'')+'" data-answer="'+slot.id+'"><span aria-hidden="true">'+(placed?furnishing(placed):slot.id==='shade'?'<img class="mission-furnishing" src="assets/habitat/blossom-tree.webp" alt="">':slot.id==='play'?'✦':slot.id==='path'?'↔':'<img class="mission-furnishing" src="assets/habitat/cottage.webp" alt="">')+'</span><b>'+slot.name+'</b>'+(placed?'<small>已放置'+placed.name+'</small>':'')+'</button>'}).join('')+'</div>';
   }
   show('<div class="mission-top"><div><span class="mission-eyebrow">'+['入門','進階','挑戰'][s.level]+' · '+place.name+'</span><h2>'+title+'</h2></div><button data-close>回到街道</button></div><div class="mission-progress" role="progressbar" aria-label="任務完成數" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+count+'"><span style="width:'+count/total*100+'%"></span></div><p class="mission-count">完成 '+count+' / '+total+'</p>'+body+'<p class="mission-feedback '+(result?.ok?'correct':'')+'" role="status">'+(result?result.text:'親自操作，讓設施恢復服務。')+'</p>'+(done?'<button id="missionCommit" class="primary">完成任務，恢復設施</button>':result?.ok?'<button id="missionNext" class="primary">繼續任務</button>':''));
   panel.classList.add('mission-panel');panel.dataset.outcome=result?.ok?'correct':'';
   if(result?.ok&&!done){panel.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);panel.querySelector('#missionNext').onclick=()=>{result=null;draw()};}
   panel.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const before=K.restore(JSON.parse(JSON.stringify(s)));result=K.solve(s,place.id,b.dataset.answer);if(!save(true)){Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,before);result=null;panel.querySelector('.mission-feedback').textContent='進度尚未保存。請先保留這個頁面，稍後再試。';return;}draw();if(!result.ok)panel.querySelector('.mission-feedback').focus();});
   const fb=panel.querySelector('.mission-feedback');fb.tabIndex=-1;
   if(done)panel.querySelector('#missionCommit').onclick=()=>{panel.close();commit()};
  }
  draw();
 }};
})(window);
