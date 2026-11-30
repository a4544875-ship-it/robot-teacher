/* Authenticated native-game adapter. No account identifiers travel in URLs. */
(function(root,factory){
  const api=factory(typeof module==='object'?require('../v29/community-core.js'):root.Community29);
  if(typeof module==='object')module.exports=api;else root.CommunityAdventure31=api;
})(typeof window==='object'?window:this,function(K){
  'use strict';
  const copy=o=>JSON.parse(JSON.stringify(o));
  const newRun=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  function createSession(C){
    const owner=C.owner,child=!!C.isKid(),eligible=child&&!!C.eligible();
    const slot=C.zone+(eligible?'':':practice');
    let live=true,run=null,memory=null,buffered=null,lastPersist=0;
    function guard(){if(!live||C.who()!==owner||!!C.isKid()!==child)throw Error('帳號已切換，請回大廳重新進入。');}
    function read(){
      guard();if(!child)return memory;
      const kid=C.Store.kid(owner)||{},all=kid.sa&&kid.sa.community31;
      return all&&all[slot]||null;
    }
    function write(fn){
      guard();if(!child){memory=fn(memory);return;}
      C.Store.mut(owner,function(kid){
        guard();kid.sa=kid.sa&&typeof kid.sa==='object'?kid.sa:{};
        kid.sa.community31=kid.sa.community31&&typeof kid.sa.community31==='object'?kid.sa.community31:{};
        const prev=kid.sa.community31[slot]||null;
        kid.sa.community31[slot]=fn(prev);
      });
    }
    function current(){const e=read();if(!e||e.run!==run)throw Error('這次冒險已在另一個畫面更新，請重新進入。');return e;}
    function load(){
      let e=read();
      if(!e||e.v!==31||typeof e.run!=='string'){
        write(()=>({v:31,run:newRun(),state:K.fresh(),receipt:null}));e=read();
      }
      run=e.run;buffered=K.restore(copy(e.state));lastPersist=Date.now();return copy(buffered);
    }
    function save(state,force=false){
      if(!state||state.v!==29)throw Error('冒險進度格式不正確。');
      const previous=current(),clean=K.restore(state);buffered=clean;
      if(previous.receipt&&!clean.done)throw Error('請使用「再探索一次」開始新的冒險。');
      const prior=K.restore(previous.state),digest=v=>JSON.stringify([v.carry,v.restored,v.round,v.done,v.miss]);
      if(JSON.stringify(prior)===JSON.stringify(clean))return true;
      if(!force&&digest(prior)===digest(clean)&&Date.now()-lastPersist<15000)return true;
      write(e=>{if(e.run!==run)throw Error('冒險已更新。');if(e.receipt&&!clean.done)throw Error('請使用「再探索一次」開始新的冒險。');return {...e,state:clean};});
      lastPersist=Date.now();return true;
    }
    function finish(state){
      const e=current();if(e.receipt)return copy(e.receipt);
      const clean=K.restore(state);
      if(!clean.done||!K.restore(e.state).done)throw Error('請先完成所有修復與迷霧任務。');
      if(!eligible){const r={status:'practice'};write(e=>({...e,receipt:r}));return r;}
      if(!C.eligible())throw Error('關卡開放狀態已改變，請回大廳確認。');
      // Claim before invoking the original reward path; reloads cannot grant twice.
      let claimed=false,existing=null;
      write(latest=>{if(latest.run!==run)throw Error('冒險已更新。');if(latest.receipt){existing=latest.receipt;return latest;}claimed=true;return {...latest,receipt:{status:'pending'}};});
      if(!claimed)return copy(existing);
      let receipt;
      try{receipt={...C.reward(clean),status:'complete'};}
      catch(error){return {status:'pending'};}
      write(latest=>({...latest,receipt}));return copy(receipt);
    }
    function restart(){
      const e=current();if(e.receipt&&e.receipt.status==='pending')throw Error('成果已保留，獎勵尚待確認，請先回大廳。');
      const next=newRun();write(latest=>{if(latest.run!==run)throw Error('冒險已更新。');return {v:31,run:next,state:K.fresh(),receipt:null};});run=next;buffered=K.fresh();lastPersist=Date.now();return K.fresh();
    }
    return {mode:eligible?'formal':'practice',load,save,finish,restart,loadBuffered:()=>buffered&&copy(buffered),stop(){try{if(buffered)save(buffered,true);}catch(e){}live=false;}};
  }
  function mount(C){
    const session=createSession(C),wrap=document.createElement('div'),frame=document.createElement('iframe'),loading=document.createElement('div');
    loading.style.cssText='position:absolute;inset:0;display:grid;place-content:center;gap:18px;text-align:center;background:#14385d;color:#fff5d4;font:20px system-ui';
    const message=document.createElement('p'),back=document.createElement('button');message.textContent='正在前往社區街道…';back.textContent='回冒險大廳';back.style.cssText='min-height:52px;border-radius:16px;padding:12px 24px;font:700 18px system-ui';back.onclick=C.exit;loading.append(message,back);
    const timer=setTimeout(()=>message.textContent='場景載入較久，可以返回後重試。',12000);
    wrap.style.cssText='position:absolute;inset:0;display:flex;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box;background:#14385d';
    frame.style.cssText='display:block;width:100%;height:100%;border:0;min-width:0;min-height:0';
    frame.title='小石獅守護家鄉・社區街道';
    frame.__communityHost={mode:session.mode,load:session.load,save:session.save,finish:session.finish,restart:session.restart,exit:C.exit,sfx:C.sfx,ready(){clearTimeout(timer);loading.remove();},failure(text){message.textContent=text||'場景載入未完成，請返回後重試。';}};
    frame.src='games/lion-community/index.html?v=31.0.0';
    C.root.replaceChildren(wrap);wrap.append(frame,loading);
    function flush(){try{const state=session.loadBuffered&&session.loadBuffered();if(state)session.save(state,true);}catch(e){}}
    window.addEventListener('pagehide',flush);
    return {stop(){window.removeEventListener('pagehide',flush);session.stop();clearTimeout(timer);frame.__communityHost=null;wrap.remove();}};
  }
  return {createSession,mount};
});
