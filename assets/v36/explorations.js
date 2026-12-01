/* Extra learning journeys: separate account-scoped browser progress, no native rewards. */
(function(root){
 'use strict';
 let active=null;
 const games={bubble:{path:'games/bubble-explore/',title:'珊瑚海・多解探索'},community:{path:'games/community-explore/',title:'小石獅・社區新任務'}};
 function stop(){if(active){const a=active;active=null;a.frame.remove();a.wrap.remove();if(a.focus&&a.focus.isConnected)a.focus.focus();}}
 function open(id,owner){
  stop();const game=games[id];if(!game)return;
  const focus=document.activeElement,wrap=document.createElement('section'),bar=document.createElement('header'),back=document.createElement('button'),title=document.createElement('strong'),frame=document.createElement('iframe');
  wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label',game.title);wrap.style.cssText='position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#12345d;color:#fff6dc;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  bar.style.cssText='display:flex;align-items:center;gap:12px;padding:6px 12px;flex:none;font:700 16px system-ui';
  back.textContent='返回遊戲';back.style.cssText='font:700 16px system-ui;min-height:44px;padding:8px 16px;border:1px solid #d8bd74;border-radius:12px;background:#fff9e7;color:#173e62';back.onclick=stop;title.textContent=game.title;
  frame.title=game.title;frame.style.cssText='border:0;flex:1;min-height:0;width:100%;background:#12345d';
  frame.__explorationConfig={storageKey:'rt-explore36-'+id+'-'+String(owner)};
  bar.append(back,title);wrap.append(bar,frame);document.body.append(wrap);active={wrap,frame,focus};frame.src=game.path+'?v=36.1.0';back.focus();
 }
 root.Explorations36={open,stop};
})(window);
