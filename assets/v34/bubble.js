(()=>{'use strict';
 const K=BubbleLab34,$=s=>document.querySelector(s),storage=(window.frameElement&&window.frameElement.__explorationConfig||{}).storageKey||document.body.dataset.storageKey||'bubble-lab34-pilot';
 let s;try{s=K.restore(JSON.parse(localStorage.getItem(storage)))}catch(e){s=K.fresh()}
 let feedback=s.done?'這趟探索已完成，可以查看筆記或開始下一趟。':s.rounds.some(r=>r.length)?'已接回上次的進度，繼續找新的組合吧！':'試著找到第一組數字。',feedbackType='',hinted=[],audio=null,sound=false;
 const names=['珍珠淺灘','珊瑚花園','水晶海溝'],levels=['入門','進階','挑戰'];
 function persist(next){try{localStorage.setItem(storage,JSON.stringify(next));return true}catch(e){feedback='進度尚未保存，請保留這個頁面，稍後再試。';feedbackType='wrong';render();if($('#panel').open){let warning=$('#panel [role=alert]');if(!warning){warning=document.createElement('p');warning.setAttribute('role','alert');$('#panel').appendChild(warning)}warning.textContent=feedback;}return false}}
 function change(fn){const next=JSON.parse(JSON.stringify(s)),result=fn(next);if(!persist(next))return null;s=next;return {result};}
 function chime(good){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(good?660:230,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(good?990:180,audio.currentTime+.13);gain.gain.setValueAtTime(.0001,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.06,audio.currentTime+.02);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.2);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.22)}catch(e){}}
 function render(){
  const q=K.question(s),done=s.done;
  $('#chapter').textContent=done?'探索完成':'海域 '+(s.stage+1)+' / 3 · '+names[s.stage];$('#level').textContent=s.grade+' 年級 · '+levels[s.level];
  $('#title').textContent=done?'珊瑚海恢復光彩了！':'找出 '+q.need+' 種不同組合';$('#operator').textContent=done?'這次學到不同的解法':(q.op==='mul'?'相乘':'相加')+'得到目標';$('#target').textContent=done?'✓':q.target;
  const rule=done?'打開探索筆記，看看你的發現。':'每次用 '+q.count+' 顆泡泡'+({even:' · 每顆都要是偶數',different:' · 數字不能相同',small:' · 每顆都不超過 9'}[q.rule]||'');$('#rule').textContent=rule;
  const count=done?0:s.rounds[s.stage].length;$('#progress').textContent=done?'三個海域都完成了！':'已發現 '+count+' / '+q.need+' 種';$('#pearls').innerHTML=done?'':Array.from({length:q.need},(_,i)=>'<i class="pearl '+(i<count?'filled':'')+'"></i>').join('');
  const board=$('#bubbles'),focusIndex=document.activeElement?.dataset.bubble;board.innerHTML=done?'':q.values.map((n,i)=>'<button class="bubble '+(hinted.includes(i)?'hinted':'')+'" style="--i:'+i+'" data-bubble="'+i+'" aria-label="數字 '+n+'，第 '+(i+1)+' 顆" aria-pressed="'+s.selected.includes(i)+'"'+(count>=q.need?' disabled':'')+'>'+n+'</button>').join('');
  board.querySelectorAll('button').forEach(b=>b.onclick=()=>{const r=change(next=>K.choose(next,+b.dataset.bubble));if(!r)return;hinted=[];feedback=r.result?'可以再點一次收回，選好後確認組合。':'已選滿 '+q.count+' 顆，先收回一顆再換。';feedbackType='';render();});
  if(focusIndex!==undefined)board.querySelector('[data-bubble="'+focusIndex+'"]')?.focus({preventScroll:true});
  const values=done?[]:s.selected.map(i=>q.values[i]),sign=q?.op==='mul'?' × ':' ＋ ';
  $('#expression').textContent=done?'每個目標，都有不同解法':Array.from({length:q.count},(_,i)=>values[i]??'？').join(sign)+' ＝ ？';renderModel(q,values);
  $('#feedback').textContent=feedback;$('#feedback').className=feedbackType;
  $('#check').textContent=done?'再探索一次':count>=q.need?(s.stage===2?'完成探索':'前往下一海域'):'確認組合';$('#clear').disabled=done||!s.selected.length||count>=q.need;$('#hint').disabled=done||count>=q.need;
  const found=s.rounds.flatMap((rows,i)=>rows.map(r=>({r,q:K.question(s,i)})));$('#foundCount').textContent='· '+found.length+' 種發現';$('#found').innerHTML=found.map(({r,q})=>'<span>'+r.join(q.op==='mul'?' × ':' ＋ ')+' ＝ '+q.target+'</span>').join('')||'<p>找到組合後，就會記錄在這裡。</p>';
 }
 function renderModel(q,values){const el=$('#model');el.innerHTML='';el.style.display='';el.style.gridTemplateColumns='';if(!q)return;
  if(q.op==='mul'){const total=values.reduce((a,b)=>a*b,1);if(values.length===2&&total<=60){el.style.display='grid';el.style.gridTemplateColumns='repeat('+values[1]+',12px)';el.style.width='max-content';el.innerHTML=Array.from({length:total},(_,i)=>'<i class="part'+(Math.floor(i/values[1])%3)+'"></i>').join('');el.setAttribute('aria-label',values[0]+' 組，每組 '+values[1]+' 個');}else{el.style.width='';el.innerHTML='<p>把每顆數字看成因數，試試不同的乘法組合。</p>';el.setAttribute('aria-label','乘法組合提示');}return;}
  el.style.width='';const sum=values.reduce((a,b)=>a+b,0),total=Math.min(40,Math.max(q.target,sum));el.innerHTML=Array.from({length:total},(_,i)=>{let used=0,part=-1;for(let n=0;n<values.length;n++){used+=values[n];if(i<used){part=n;break}}return '<i'+(part>=0?' class="part'+part+'"':'')+'></i>'}).join('');el.setAttribute('aria-label','用不同顏色表示選取數字的數量，灰色是尚未補足的部分');
 }
 function show(html){const p=$('#panel');if(p.open)p.close();p.innerHTML=html;p.showModal();p.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>p.close());}
 function setup(){let level=s.level,grade=s.grade;const hasProgress=s.rounds.some(r=>r.length);
  show('<img src="assets/v4/cover-mbond.webp" alt="魔法珊瑚海"><h2>讓泡泡帶你發現不同解法</h2><p>找出多種數字組合，逐步挑戰限制條件。沒有倒數，可以慢慢想；提示與數量圖會陪你探索。</p><label>年級<select id="grade">'+[2,3,4].map(g=>'<option value="'+g+'"'+(g===grade?' selected':'')+'>'+g+' 年級</option>').join('')+'</select></label><div class="levels" aria-label="難度">'+levels.map((l,i)=>'<button data-level="'+i+'" aria-pressed="'+(i===level)+'">'+l+'</button>').join('')+'</div><p id="levelHelp"></p><p>延伸練習的進度保存在本機，與正式積分分開。</p><div class="dialog-actions">'+(hasProgress?'<button data-close>繼續原進度</button>':'')+'<button id="start" class="primary">'+(hasProgress?'開始新的一趟':'開始探索')+'</button></div>');
  const help=()=>$('#levelHelp').textContent=level===0?'用兩顆泡泡探索加法，一個目標找出多種組合。':level===1?'加入偶數、不同數字的限制，最後用三顆泡泡湊數。':grade===2?'加深加法組合與條件判斷，最後挑戰三顆湊數。':'探索因數與乘法組合，最後使用三顆泡泡相乘。';help();
  $('#grade').onchange=e=>{grade=+e.target.value;help()};$('#panel').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{level=+b.dataset.level;$('#panel').querySelectorAll('[data-level]').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));help()});
  $('#start').onclick=()=>{const next=K.fresh(level,grade,(s.variant+1)%1000);try{if(hasProgress)localStorage.setItem(storage+'-previous',JSON.stringify(s));}catch(e){$('#levelHelp').textContent='暫時無法備份原進度，請先繼續原本的探索。';return;}if(!persist(next))return;s=next;feedback='試著找到第一組數字。';feedbackType='';hinted=[];$('#panel').close();render();};
 }
 function finish(){show('<img src="assets/v4/cover-mbond.webp" alt="恢復光彩的珊瑚海"><h2>三個海域都完成了！</h2><p>你找到 '+s.rounds.flat().length+' 種不同組合，也練習了數字之間的關係。</p><p>重玩時泡泡位置會改變；你也可以選擇更進階的條件。</p><div class="dialog-actions"><button data-close>看看探索筆記</button><button id="again" class="primary">選擇下一趟</button></div>');$('#again').onclick=setup;}
 $('#pause').onclick=()=>{show('<h2>休息一下，再出發</h2><p>點泡泡選取，再點一次可以收回。要找的是不同的數字組合，交換順序不會多算一組。任務完成後按「前往下一海域」。</p><p>選擇與組合會自動暫存。</p><div class="dialog-actions"><button data-close class="primary">繼續探索</button><button id="settings">選擇新難度</button></div>');$('#settings').onclick=setup;};
 $('#sound').onclick=()=>{sound=!sound;$('#sound').setAttribute('aria-pressed',String(sound));$('#sound').setAttribute('aria-label',sound?'關閉音效':'開啟音效');if(sound)chime(true);};
 $('#clear').onclick=()=>{if(change(next=>next.selected=[])){hinted=[];feedback='已收回選擇，再試另一種組合。';feedbackType='';render()}};
 $('#hint').onclick=()=>{const changed=change(next=>K.hint(next));if(!changed?.result)return;hinted=changed.result.indices;feedback=changed.result.text;feedbackType='';render();};
 $('#check').onclick=()=>{if(s.done){setup();return;}const q=K.question(s);if(s.rounds[s.stage].length>=q.need){if(change(next=>K.advance(next))){hinted=[];feedback=s.done?'所有海域完成！看看筆記裡的不同解法。':'新的海域，注意這次的條件！';feedbackType='';render();if(s.done)finish()}return;}
  const changed=change(next=>K.submit(next));if(!changed)return;const result=changed.result;feedback=result.text;feedbackType=result.type==='correct'?'correct':result.type==='wrong'?'wrong':'';hinted=[];render();if(result.type==='correct'){chime(true);const ocean=$('.ocean');ocean.classList.remove('success-glow');void ocean.offsetWidth;ocean.classList.add('success-glow')}else if(result.type==='wrong')chime(false);
 };
 addEventListener('pagehide',()=>persist(s));render();if(s.done)finish();else setup();
})();
