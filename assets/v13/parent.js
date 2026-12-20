/* v13 家長後台＋多家長帳號
   - 帳號：總管理員（原本的家長密碼）可以看所有孩子、管理角色與其他家長帳號；
     其他家長帳號只看得到被指派的孩子（kids 清單），看不到別人的孩子。
   - 帳號存在 settings/parent 的 acctJ（[{id,name,pin,kids:[],role}]），總管理員的密碼沿用原本的 pin。
   - 後台分頁：總覽／英文／數學／自然／社會／問答／每日／設定。
   注意：沒有伺服器帳號系統，分開是「畫面上看不到」，不是資料加密。 */
(function(global){
'use strict';
var THEMES=[['indigo','星空紫',['#3f51d9','#7b5cff','#b05cff']],['ocean','海洋藍',['#0e6fc4','#2a9be0','#36c2c9']],['forest','森林綠',['#1c7f53','#2fa671','#86c95f']],['sunset','夕陽橘',['#e0562e','#f5803e','#ffb24f']],['rose','櫻花粉',['#cc3d72','#ea6496','#ff9cc0']],['grape','葡萄紫',['#5d36b5','#8650d8','#bb78ee']],['gold','麥穗金',['#b47a0c','#d99a22','#efc552']],['slate','石墨灰',['#283548','#45556f','#7686a3']]];
function theme(k){for(var i=0;i<THEMES.length;i++)if(THEMES[i][0]===k)return THEMES[i][2];return THEMES[0][2]}
var PS2={e:'en',m:'math',s:'sci'};var SUBC={en:['🔤','英文','#2f7bf6','#e7f0ff'],math:['🔢','數學','#f07d16','#fff1e2'],sci:['🔬','自然','#1f9e6a','#e3f7ee'],soc:['🏙️','社會','#d2553f','#ffece6']};
var CSS=[
'.pd-acc.danger{margin-top:22px;box-shadow:0 0 0 2px #f3b8b0,0 6px 18px rgba(31,42,68,.07)}.pd-acc.danger>summary b{color:#b2321f}',
'.pd-acc{background:var(--pd-card);border-radius:20px;box-shadow:0 6px 18px rgba(31,42,68,.07);overflow:hidden}',
'.pd-acc>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px 16px;cursor:pointer;min-height:56px}.pd-acc>summary::-webkit-details-marker{display:none}',
'.pd-acc>summary .hd{flex:1;min-width:0;display:flex;flex-direction:column}.pd-acc>summary b{font-size:16px}.pd-acc>summary small{font-size:12.5px;color:var(--pd-soft);line-height:1.45}',
'.pd-acc>summary .ar{flex:none;font-size:22px;color:var(--pd-soft);transition:transform .2s}.pd-acc[open]>summary .ar{transform:rotate(90deg)}',
'.pd-accb{padding:0 16px 16px;display:flex;flex-direction:column;gap:10px}.pd-accb .pd-sec{box-shadow:none;background:none;padding:10px 0 0;border-radius:0;border-top:1px solid var(--pd-line)}.pd-accb .pd-sec h3{font-size:15px}',
'.pd-info>summary{list-style:none;display:inline-block;font-size:12.5px;font-weight:700;color:var(--pd-soft);cursor:pointer;padding:2px 0}.pd-info>summary::-webkit-details-marker{display:none}.pd-info .pd-note,.pd-info .mbtip{margin-top:4px}',
'.pd-today{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pd-today .big{border-radius:16px;padding:12px;background:var(--pd-bg2);min-width:0}.pd-today small{display:block;font-size:12.5px;color:var(--pd-soft);font-weight:700}.pd-today b{display:block;font-size:24px;line-height:1.25}.pd-today i{display:block;font-style:normal;font-size:12px;color:var(--pd-soft)}',
'.pd-qs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;font-size:14px}.pd-qs li{padding:6px 10px;border-radius:12px;background:var(--pd-bg2)}.pd-qs li.ok{opacity:.7;text-decoration:line-through}.pd-qs small{color:var(--pd-soft);font-weight:700}',
'.pd-more{border:0;border-radius:14px;padding:11px;font-weight:800;font-size:14.5px;background:color-mix(in srgb,var(--pt1) 12%,var(--pd-card));color:var(--pt1)}',
'.pd-mini{font-size:13.5px;color:var(--pd-soft);background:var(--pd-card);border-radius:16px;padding:10px 14px;box-shadow:0 4px 12px rgba(31,42,68,.06)}.pd-mini b{color:var(--pd-ink)}',
'.pd-px{color:#a23ff0;font-weight:700}',
'.pd-accb .pgp>h3.h{display:none}.pd-accb .rost{margin:0;padding:0;box-shadow:none;background:none}',
'.pd{--pd-ink:var(--ink,#1f2a44);--pd-soft:var(--ink-soft,#66728c);--pd-card:var(--surface,#fff);--pd-bg2:var(--surface-2,#f3f5fa);--pd-line:rgba(31,42,68,.09);display:flex;flex-direction:column;gap:14px;color:var(--pd-ink);padding-bottom:20px}',
'.pd *{box-sizing:border-box}.pd button{font-family:inherit;color:inherit;cursor:pointer}',
'.pd{--pt1:#3f51d9;--pt2:#7b5cff;--pt3:#b05cff}.pd-head{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:22px;color:#fff;background:linear-gradient(135deg,var(--pt1),var(--pt2) 60%,var(--pt3));box-shadow:0 10px 26px color-mix(in srgb,var(--pt1) 30%,transparent)}',
'.pd-head .av{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:22px;font-weight:800;background:rgba(255,255,255,.22)}',
'.pd-head .t{flex:1;min-width:0}.pd-head b{display:block;font-size:19px;line-height:1.2}.pd-head small{opacity:.88;font-size:12.5px}',
'.pd-head .role{display:inline-block;font-size:11px;font-weight:800;background:rgba(255,255,255,.25);border-radius:999px;padding:2px 8px;margin-left:6px;vertical-align:2px}',
'.pd-head .out{flex:none;border:0;border-radius:999px;padding:8px 12px;font-size:13px;font-weight:800;background:rgba(255,255,255,.2);color:#fff}',
'.pd-nav{position:sticky;top:0;z-index:5;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:6px;border-radius:18px;background:var(--pd-card);box-shadow:0 4px 14px rgba(31,42,68,.08);scrollbar-width:none}.pd-nav::-webkit-scrollbar{display:none}',
'.pd-nav button{border:0;border-radius:13px;padding:10px 4px;font-size:15px;font-weight:800;background:transparent;color:var(--pd-soft);white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}',
'.pd-nav button[aria-pressed="true"]{background:var(--pt1);color:#fff}',
'.pd-kids{display:flex;gap:8px;flex-wrap:wrap}.pd-kids button{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:5px 12px 5px 5px;font-weight:800;font-size:14px;background:var(--pd-card);box-shadow:inset 0 0 0 1.5px var(--pd-line)}',
'.pd-kids button .kav,.pd-kids button .kemo{width:28px;height:28px;font-size:20px;border-radius:50%}.pd-kids button[aria-pressed="true"]{box-shadow:inset 0 0 0 2.5px var(--pt1);background:color-mix(in srgb,var(--pt1) 14%,var(--pd-card))}',
'.pd-sec{background:var(--pd-card);border-radius:22px;padding:16px;box-shadow:0 6px 18px rgba(31,42,68,.07)}',
'.pd-sec>h3{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:17px}.pd-sec>h3 small{margin-left:auto;font-size:12px;font-weight:600;color:var(--pd-soft)}',
'.pd-note{font-size:12.5px;color:var(--pd-soft);line-height:1.55;margin:8px 0 0}',
'.pd-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}',
'.pd-tile{border-radius:16px;padding:12px;background:var(--pd-bg2);min-width:0}.pd-tile small{display:block;font-size:12px;color:var(--pd-soft);font-weight:700}.pd-tile b{display:block;font-size:22px;font-variant-numeric:tabular-nums;line-height:1.25;margin-top:2px}.pd-tile i{font-style:normal;font-size:12px;color:var(--pd-soft)}',
'.pd-tile b.l{font-size:16px;line-height:1.35}.pd-tile.c{background:var(--sb,#eef)}.pd-tile.c b{color:var(--sc,#333)}',
'.pd-kc{border-radius:22px;padding:14px;background:var(--pd-card);box-shadow:0 6px 18px rgba(31,42,68,.07);display:flex;flex-direction:column;gap:12px}',
'.pd-kc .top{display:flex;align-items:center;gap:10px}.pd-kc .top .kav,.pd-kc .top .kemo{width:48px;height:48px;font-size:34px;border-radius:50%}',
'.pd-kc .top b{font-size:19px}.pd-kc .top small{display:block;color:var(--pd-soft);font-size:12.5px}.pd-kc .top .go{margin-left:auto;border:0;border-radius:999px;padding:7px 12px;font-weight:800;font-size:13px;background:var(--pd-bg2)}',
'.pd-subs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
'.pd-sub{border:0;text-align:left;border-radius:16px;padding:10px;background:var(--sb);min-width:0}.pd-sub small{display:block;font-weight:800;color:var(--sc);font-size:12.5px}.pd-sub b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.pd-sub i{display:block;font-style:normal;font-size:11.5px;color:var(--pd-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.pd-alert{display:flex;gap:8px;align-items:flex-start;font-size:13px;border-radius:14px;padding:9px 11px;background:#fff6e5;color:#7a4b00;line-height:1.45}.pd-alert.ok{background:#e8f7ee;color:#17603a}',
'.pd-bar{height:8px;border-radius:999px;background:var(--pd-line);overflow:hidden}.pd-bar i{display:block;height:100%;border-radius:999px;background:var(--sc,#4a6cf7)}',
'.pd-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--pd-line)}.pd-row:first-child{border-top:0}.pd-row .n{flex:1;min-width:0}.pd-row .n b{display:block;font-size:14.5px}.pd-row .n small{display:block;font-size:12px;color:var(--pd-soft)}',
'.pd-row .v{flex:none;text-align:right;font-variant-numeric:tabular-nums;font-weight:800}.pd-row .v small{display:block;font-size:11.5px;color:var(--pd-soft);font-weight:600}',
'.pd-chips{display:flex;gap:6px;flex-wrap:wrap}.pd-chip{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:700;border-radius:999px;padding:4px 10px;background:var(--pd-bg2)}.pd-chip.bad{background:#ffebe8;color:#b2321f}.pd-chip.good{background:#e3f7ec;color:#17603a}',
'.pd-stars{color:#f5b301;letter-spacing:1px;font-size:13px}.pd-stars s{color:#d9dde7;text-decoration:none}',
'.pd-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.pd-unit{border-radius:14px;padding:10px;background:var(--pd-bg2);min-width:0}.pd-unit b{display:block;font-size:13.5px}.pd-unit small{font-size:12px;color:var(--pd-soft)}.pd-unit.now{box-shadow:inset 0 0 0 2px var(--sc)}.pd-unit.lock{opacity:.5}',
'.pd-chart{display:flex;align-items:flex-end;gap:5px;height:140px;padding-top:18px}.pd-chart .c{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;height:100%;justify-content:flex-end}',
'.pd-chart .c i{display:block;width:100%;max-width:26px;border-radius:7px 7px 3px 3px;background:linear-gradient(180deg,var(--pt2),var(--pt1));position:relative}.pd-chart .c i.z{background:var(--pd-line)}.pd-chart .c em{font-style:normal;font-size:10px;color:var(--pd-soft);white-space:nowrap}.pd-chart .c span{font-size:10px;font-weight:800;font-variant-numeric:tabular-nums}',
'.pd-chart .c.today i{background:linear-gradient(180deg,#ffb347,#ff7a2f)}',
'.pd-tbl{width:100%;border-collapse:collapse;font-size:13.5px;font-variant-numeric:tabular-nums}.pd-tbl th,.pd-tbl td{padding:8px 6px;border-top:1px solid var(--pd-line);text-align:right}.pd-tbl th:first-child,.pd-tbl td:first-child{text-align:left}.pd-tbl thead th{border-top:0;color:var(--pd-soft);font-size:12px}',
'.pd-scroll{overflow-x:auto}',
'.pd-q{border-top:1px solid var(--pd-line);padding:10px 0}.pd-q:first-child{border-top:0}.pd-q summary{cursor:pointer;list-style:none}.pd-q summary::-webkit-details-marker{display:none}.pd-q summary b{display:block;font-size:14.5px}.pd-q summary small{color:var(--pd-soft);font-size:12px}.pd-q .ans{margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--pd-bg2);font-size:13.5px;line-height:1.55}',
'.pd-btn{border:0;border-radius:12px;padding:9px 13px;font-size:14px;font-weight:800;background:var(--pd-bg2)}.pd .pd-btn.pri{background:var(--pt1);color:#fff}.pd-btn.dg{background:#ffe3df;color:#b2321f}.pd-btn.sm{padding:6px 10px;font-size:12.5px}',
'.pd-form{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:16px;background:var(--pd-bg2)}.pd-form input[type=text],.pd-form input[type=password]{width:100%;font-size:16px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--pd-line);background:var(--pd-card);color:var(--pd-ink)}',
'.pd-form label{font-size:13px;font-weight:800}.pd-pick{display:flex;gap:6px;flex-wrap:wrap}.pd-pick button{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:999px;padding:6px 11px;font-size:13.5px;font-weight:800;background:var(--pd-card);box-shadow:inset 0 0 0 1.5px var(--pd-line)}.pd-pick button[aria-pressed="true"]{background:#e7ecff;box-shadow:inset 0 0 0 2px #4a5cf0;color:#2b3bb8}',
'.pd-acct{display:flex;flex-direction:column;gap:8px;padding:12px 0;border-top:1px solid var(--pd-line)}.pd-acct:first-of-type{border-top:0}.pd-acct .h{display:flex;align-items:center;gap:10px}.pd-acct .h .av{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#e7ecff;color:#2b3bb8}.pd-acct .h b{display:block}.pd-acct .h small{color:var(--pd-soft);font-size:12px}',
'.pd-sw{display:flex;gap:10px;flex-wrap:wrap}.pd-sw button{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;padding:0;font-size:11.5px;font-weight:800;color:var(--pd-soft)}.pd-sw i{display:block;width:44px;height:44px;border-radius:14px;box-shadow:0 3px 8px rgba(0,0,0,.12)}.pd-sw button[aria-pressed="true"] i{box-shadow:0 0 0 3px #fff,0 0 0 5.5px var(--pd-ink)}.pd-sw button[aria-pressed="true"]{color:var(--pd-ink)}'+
'.pd-acct .act{display:flex;gap:6px;flex-wrap:wrap}.pd-msg{min-height:1.2em;font-size:13px;font-weight:700;color:#c43c2a}',
'.pd .rost,.pd .mbp{margin:0;background:none;box-shadow:none;padding:0}',
'.pd-sec .fm-rw{margin:0;box-shadow:none}',
/* 登入 */
'.pa-list{display:flex;flex-direction:column;gap:10px;width:100%;max-width:360px;margin:6px auto 0}',
'.pa-list button{display:flex;align-items:center;gap:12px;text-align:left;border:0;border-radius:18px;padding:12px 14px;background:var(--surface,#fff);box-shadow:0 6px 16px rgba(31,42,68,.1);color:var(--ink,#1f2a44)}',
'.pa-list .av{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:18px;background:#e7ecff;color:#2b3bb8}.pa-list .av.ad{background:linear-gradient(135deg,#3f51d9,#b05cff);color:#fff}',
'.pa-list b{display:block;font-size:16px}.pa-list small{display:block;font-size:12.5px;color:var(--ink-soft,#66728c)}',
'@media (max-width:380px){.pd-subs{grid-template-columns:1fr}.pd-sub{display:flex;align-items:center;gap:10px}.pd-sub b{margin-left:auto}}'
].join('');

global.ParentFactory=function(C){
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var S=C.Store,esc=C.esc,cur=null,tab='overview',kidSel=null,ui={},msgs={};
  /* ---------- 帳號 ---------- */
  function list(){var a=S.accts?S.accts():[];return Array.isArray(a)?a.filter(function(x){return x&&x.id}):[]}
  function adminName(){var a=list().filter(function(x){return x.id==='admin'})[0];return (a&&a.name)||'Carlos'}
  function parents(){return list().filter(function(x){return x.id!=='admin'})}
  function save(arr){S.setAccts(arr)}
  function upsert(o){var a=list().filter(function(x){return x.id!==o.id});a.push(o);save(a)}
  function acct(){if(!cur)return null;if(cur==='admin')return {id:'admin',name:adminName(),role:'admin'};return parents().filter(function(x){return x.id===cur})[0]||null}
  function isAdmin(){return cur==='admin'}
  function colorOf(id){if(id==='admin'){var a=list().filter(function(x){return x.id==='admin'})[0];return (a&&a.color)||'indigo'}var p=parents().filter(function(x){return x.id===id})[0];return (p&&p.color)||'ocean'}
  function avStyle(id){var t=theme(colorOf(id));return ' style="background:linear-gradient(135deg,'+t[0]+','+t[2]+');color:#fff"'}
  function setColor(c){if(isAdmin()){var arr=list().filter(function(x){return x.id!=='admin'}),old=list().filter(function(x){return x.id==='admin'})[0]||{id:'admin',name:adminName(),role:'admin'};old.color=c;arr.push(old);save(arr)}else{var a=acct();a.color=c;upsert(a)}}
  function kids(){var all=C.KIDS();if(!cur||isAdmin())return all;var a=acct();if(!a)return [];return all.filter(function(k){return (a.kids||[]).indexOf(k.id)>=0})}
  function initial(n){n=String(n||'?').trim();return esc(n.slice(0,1).toUpperCase())}
  function kidNames(ids){return C.KIDS().filter(function(k){return ids.indexOf(k.id)>=0}).map(function(k){return k.short}).join('、')||'還沒指派孩子'}

  /* ---------- 登入畫面（取代原本的單一家長密碼） ---------- */
  function renderPin(){var gate=C.gate();C.setGateMode('pin');if(!S.pinLoaded()){gate.innerHTML='<div class="gate-in"><div class="gmas">'+C.botSVG('')+'</div><h1>家長區</h1><div class="pinbox"><p>連線中，請稍等……</p><button class="btn ghost" id="pinBack">← 回去選帳號</button></div></div>';gate.querySelector('#pinBack').onclick=function(){C.sfx('tap');C.renderGate()};return}
    var ps=parents(),h='<div class="gate-in"><div class="gmas">'+C.botSVG('')+'</div><h1>家長區</h1><p class="sub">選你的家長帳號，再輸入 4 位數密碼。</p><div class="pa-list">';
    h+='<button data-pa="admin"><span class="av"'+avStyle('admin')+'>'+initial(adminName())+'</span><span><b>'+esc(adminName())+'</b><small>總管理員</small></span></button>';
    ps.forEach(function(p){h+='<button data-pa="'+esc(p.id)+'"><span class="av"'+avStyle(p.id)+'>'+initial(p.name)+'</span><span><b>'+esc(p.name)+'</b><small>'+esc(kidNames(p.kids||[]))+'</small></span></button>'});
    h+='</div><button class="btn ghost" id="pinBack" style="margin-top:14px">← 回去選帳號</button></div>';gate.innerHTML=h;
    gate.querySelector('#pinBack').onclick=function(){C.sfx('tap');C.renderGate()};
    gate.querySelectorAll('[data-pa]').forEach(function(b){b.onclick=function(){C.sfx('tap');pinFor(b.dataset.pa)}});
    if(!ps.length)pinFor('admin',true)}
  function pinFor(id,only){var gate=C.gate(),a=id==='admin'?{id:'admin',name:adminName(),pin:S.getPin()}:parents().filter(function(x){return x.id===id})[0];if(!a)return renderPin();
    var first=!a.pin,h='<div class="gate-in"><div class="gmas">'+C.botSVG('')+'</div><h1>'+esc(a.name)+'</h1><div class="pinbox"><p>'+(first?'第一次登入，請設定 4 位數密碼：':'請輸入 4 位數密碼：')+'</p>'+
      '<input id="pinIn" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="密碼">'+(first?'<input id="pinIn2" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="再輸入一次">':'')+
      '<div id="pinMsg" role="alert"></div><button class="btn" id="pinOk">'+(first?'設定並進入':'進入')+'</button><small>'+(id==='admin'?'總管理員':'只會看到指派給這個帳號的孩子。')+'</small>'+
      '<button class="btn ghost" id="pinBack">'+(only?'← 回去選帳號':'← 換一個家長帳號')+'</button></div></div>';gate.innerHTML=h;
    function go(){var v=gate.querySelector('#pinIn').value.trim(),msg=gate.querySelector('#pinMsg');if(!/^\d{4}$/.test(v)){msg.textContent='請輸入 4 個數字。';return}
      if(first){if(v!==gate.querySelector('#pinIn2').value.trim()){msg.textContent='兩次輸入不一樣，再試一次。';return}
        if(id==='admin')S.setPin(C.hashPin(v));else{a.pin=C.hashPin(v);upsert(a)}login(id);return}
      if(C.hashPin(v)===a.pin)login(id);else{C.sfx('no');msg.textContent='密碼不對喔。';gate.querySelector('#pinIn').value='';gate.querySelector('#pinIn').focus()}}
    gate.querySelector('#pinOk').onclick=go;gate.querySelectorAll('input').forEach(function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter')go()})});
    gate.querySelector('#pinBack').onclick=function(){C.sfx('tap');only?C.renderGate():renderPin()};gate.querySelector('#pinIn').focus()}
  function login(id){cur=id;tab='overview';kidSel=null;ui={};C.enter('parent')}
  function logout(){cur=null;C.logout()}

  /* ---------- 資料整理 ---------- */
  function subOf(gid){return gid==='soc'?'soc':C.MATH_IDS()[gid]?'math':C.SCI_IDS()[gid]||gid==='lab'?'sci':'en'}
  function dkey(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function days(n){var o=[],now=new Date();for(var i=0;i<n;i++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);o.push({k:dkey(d),d:d})}return o}
  function ds(id){var o=(S.kid(id)||{}).ds;return o&&typeof o==='object'?o:{}}
  function dsDay(id,k){var r=ds(id)[k];return r&&typeof r==='object'?r:null}
  function restNow(id){var r=(S.kid(id)||{}).rs||{},t=(S.kid(id)||{}).tm||{};if(r.u&&r.u>Date.now())return '😴 休息中，到 '+new Date(r.u).toTimeString().slice(0,5);if(t.off)return '休息提醒已關閉';return '本段連續已玩 '+Math.floor((+r.a||0)/60)+' / '+(+t.p||30)+' 分（休息提醒）'}
  function mins(n){n=+n||0;return n>=60?Math.floor(n/60)+' 小時 '+(n%60)+' 分':n+' 分鐘'}
  function dp(id){var o=(S.kid(id)||{}).dp;return o&&typeof o==='object'?o:{}}
  function sumDays(id,n){var o=dp(id),t=0;days(n).forEach(function(x){t+=+o[x.k]||0});return t}
  function actsOf(id){return S.activity().filter(function(a){return a.kid===id})}
  function lastSeen(id){var a=actsOf(id)[0];return a?a.ts:0}
  function ago(ts){if(!ts)return '還沒有紀錄';var d=Math.floor((Date.now()-ts)/864e5);if(d<=0){var h=Math.floor((Date.now()-ts)/36e5);return h<1?'剛剛':h+' 小時前'}return d===1?'昨天':d+' 天前'}
  function num(n){return (+n||0).toLocaleString()}
  function stars(n){n=Math.max(0,Math.min(3,n|0));return '<span class="pd-stars">'+'★'.repeat(n)+'<s>'+'★'.repeat(3-n)+'</s></span>'}
  function rvInfo(id,sub){var k=S.kid(id)||{},D=k.pg&&k.pg[sub],rv=D&&D.rv||{},t=C.dayN(),n=0,due=0,hard=[];for(var key in rv){var it=rv[key];if(!Array.isArray(it))continue;n++;if(+it[1]<=t)due++;if(+it[2]>=2)hard.push([key,+it[2],it[3]])}hard.sort(function(a,b){return b[1]-a[1]});return {n:n,due:due,hard:hard}}
  function progLine(id,sub){var P=C.PGX(),Sx=P&&P.state(id,sub);if(!Sx)return null;var stt=Sx.D&&Sx.D.st?Sx.D.st[Sx.uid]:null;return {S:Sx,ans:stt?+stt[0]:0,acc:stt&&+stt[0]?Math.round(100*(+stt[1]||0)/(+stt[0])):null,lead:Sx.cur-Sx.cal}}
  function gamesOf(id,sub){var g=(S.kid(id)||{}).byGame||{},o=[];for(var gid in g){if(subOf(gid)!==sub)continue;var x=g[gid];o.push({gid:gid,name:C.gInfo(gid),pts:+x.pts||0,plays:+x.plays||0,best:+x.best||0,v2:x.v2})}return o.sort(function(a,b){return b.pts-a.pts})}
  function weakWords(id){var k=S.kid(id)||{},m=k.m||{},o=[];C.WORDS.forEach(function(w){var e=m[w[0]];if(e&&C.Learn.st(k,w[0])===1)o.push(w)});return o}

  /* ---------- 共用元件 ---------- */
  var OPEN={};
  function acc(key,head,sub,body,open,cls){var o=OPEN[key]!=null?OPEN[key]:!!open;return '<details class="pd-acc'+(cls?' '+cls:'')+'" data-acc="'+key+'"'+(o?' open':'')+'><summary><span class="hd"><b>'+head+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="ar">›</span></summary><div class="pd-accb">'+body+'</div></details>'}
  function tierTxt(id,ps){var P=C.PGX();if(!P||!P.chal)return '';var l=P.chal(id,ps);return '<span style="color:'+['#e0a800','#2f7bf0','#a23ff0'][l]+'">★</span>'+['標準','進階','高手'][l]}
  function xeRow(id){var r=(S.kid(id)||{}).xe;return Array.isArray(r)?[0,1,2,3].map(function(i){return +r[i]||0}):[0,0,0,0]}
  function kidBtns(sel){var ks=kids();return '<div class="pd-kids">'+ks.map(function(k){return '<button data-kid="'+k.id+'" aria-pressed="'+(k.id===sel)+'">'+C.kface(k)+esc(k.short)+'</button>'}).join('')+'</div>'}
  function subTile(sub,label,val,sub2){var c=SUBC[sub]||SUBC[PS2[sub]];return '<div class="pd-tile c" style="--sb:'+c[3]+';--sc:'+c[2]+'"><small>'+c[0]+' '+label+'</small><b'+(String(val).replace(/<[^>]+>/g,'').length>7?' class="l"':'')+'>'+val+'</b>'+(sub2?'<i>'+sub2+'</i>':'')+'</div>'}
  function tile(label,val,sub2){return '<div class="pd-tile"><small>'+label+'</small><b>'+val+'</b>'+(sub2?'<i>'+sub2+'</i>':'')+'</div>'}
  function sec(title,body,right){return '<section class="pd-sec"><h3>'+title+(right?'<small>'+right+'</small>':'')+'</h3>'+body+'</section>'}
  function gameRows(id,sub){var gs=gamesOf(id,sub);if(!gs.length)return '<p class="pd-note">還沒有玩過這一科的遊戲。</p>';
    return gs.slice(0,12).map(function(g){return '<div class="pd-row"><div class="n"><b>'+g.name+'</b><small>玩了 '+g.plays+' 次・最高 '+num(g.best)+' 分'+(g.v2&&g.v2.stars?'・'+stars(g.v2.stars):'')+'</small></div><div class="v">'+num(g.pts)+'<small>累積分數</small></div></div>'}).join('')}
  function recentRows(id,sub,n){var a=actsOf(id).filter(function(x){return x.type==='game'&&subOf(x.gid)===sub}).slice(0,n||10);if(!a.length)return '<p class="pd-note">最近沒有這一科的遊戲紀錄。</p>';
    return a.map(function(x){var acc=x.total?Math.round(100*x.score/x.total):null;return '<div class="pd-row"><div class="n"><b>'+C.gInfo(x.gid)+'</b><small>'+esc(C.fmtTime(x.ts))+(x.total?'・答對 '+x.score+'/'+x.total:'')+'</small></div><div class="v">+'+num(x.pts)+(acc!==null?'<small>'+acc+'%</small>':'')+'</div></div>'}).join('')}
  function rvBlock(id,sub){var r=rvInfo(id,sub);if(!r.n)return '<div class="pd-alert ok">✅ 錯題箱是空的，目前沒有需要複習的題目。</div>';
    return '<div class="pd-tiles" style="margin-bottom:10px">'+tile('錯題箱',r.n+' 題')+tile('今天該複習',r.due+' 題')+tile('錯 2 次以上',r.hard.length+' 題')+'</div>'+
      (r.hard.length?'<div class="pd-chips">'+r.hard.slice(0,12).map(function(x){return '<span class="pd-chip bad">'+esc(x[0])+(x[2]&&x[2]!==0&&x[2]!=='0'?' = '+esc(String(x[2])):'')+' ×'+x[1]+'</span>'}).join('')+'</div><p class="pd-note">紅色是常錯的題目，可以陪孩子一起看看。答對後會隔 1、3、7、14 天再出現，連續答對就從錯題箱畢業。</p>':'')}
  function unitsBlock(id,sub){var p=progLine(id,sub);if(!p)return '<p class="pd-note">這個年級還沒有進度表。</p>';var Sx=p.S,c=(SUBC[sub]||SUBC[PS2[sub]])[2];
    return '<div class="pd-grid2" style="--sc:'+c+'">'+Sx.units.map(function(u,i){var now=i===Sx.cur,done=i<Sx.cur,stt=Sx.D&&Sx.D.st&&Sx.D.st[u[0]];
      return '<div class="pd-unit'+(now?' now':'')+(i>Sx.cur?' lock':'')+'"><b>'+(done?'✅ ':now?'📍 ':'')+(i+1)+'. '+esc(u[1])+'</b><small>第 '+u[2]+'～'+u[3]+' 週'+(Array.isArray(stt)&&+stt[0]?'・答 '+stt[0]+' 題 '+Math.round(100*(+stt[1]||0)/(+stt[0]))+'%':'')+(i===Sx.cal&&!now?'・學校在這':'')+'</small></div>'}).join('')+'</div>'}
  function progHead(id,sub){var p=progLine(id,sub);if(!p)return '';var Sx=p.S;
    return '<div class="pd-tiles">'+subTile(sub,'正在練',esc(Sx.U[1].replace(/^Unit \d+ /,'')),esc(Sx.book)+'・第 '+(Sx.cur+1)+' 單元')+tile('學校進度','第 '+(Sx.cal+1)+' 單元',Sx.manual?'家長手動設定':'依行事曆・第 '+Sx.sem.wk+' 週')+
      tile('本單元答題',p.ans+' 題',p.acc!==null?'正確率 '+p.acc+'%':'還沒開始')+tile('超前',p.lead>0?'⚡ '+p.lead+' 單元':'跟學校同步',p.lead>0?'熟練後自動前進':'答對 90% 且滿 20 題會前進')+'</div>'}

  /* ---------- 分頁：總覽 ---------- */
  function overview(){var ks=kids();if(!ks.length)return sec('👋 歡迎','<p>這個帳號還沒有被指派孩子。請總管理員到「設定 › 家長帳號」幫你勾選孩子。</p>');
    var h='<div id="pdFam"></div>';var today=days(1)[0].k;
    ks.forEach(function(k){var d=S.kid(k.id)||{},info=C.Learn.info(k.id),ls=lastSeen(k.id),t0=+dp(k.id)[today]||0,tm=+((dsDay(k.id,today)||{}).t)||0,done=info.p.filter(function(x,i){return x>=info.q[i].n}).length;
      var pe=progLine(k.id,'e'),pm=progLine(k.id,'m'),alerts=[],rvm=rvInfo(k.id,'m'),rve=rvInfo(k.id,'e');
      if(!ls||Date.now()-ls>3*864e5)alerts.push('⏰ '+(ls?'已經 '+Math.floor((Date.now()-ls)/864e5)+' 天沒來練習了':'還沒有開始玩'));
      if(rvm.hard.length+rve.hard.length>=5)alerts.push('📕 有 '+(rvm.hard.length+rve.hard.length)+' 題常錯的題目');
      if(pm&&pm.acc!==null&&pm.ans>=10&&pm.acc<60)alerts.push('🔢 數學「'+pm.S.U[1]+'」正確率 '+pm.acc+'%');
      if(pe&&pe.acc!==null&&pe.ans>=10&&pe.acc<60)alerts.push('🔤 英文「'+pe.S.U[1]+'」正確率 '+pe.acc+'%');
      h+='<div class="pd-kc"><div class="top">'+C.kface(k)+'<div><b>'+esc(k.name)+'</b><small>最近一次：'+ago(ls)+(info.streak?'・連續 '+info.streak+' 天 🔥':'')+'</small></div></div>'+
        '<div class="pd-today"><div class="big"><small>⏱️ 今天玩了（全天累計）</small><b>'+mins(tm)+'</b><i>'+esc(restNow(k.id))+'</i></div><div class="big"><small>✅ 今日任務</small><b>'+done+' / 3'+(info.done?' 🎉':'')+'</b><i>今天得 '+num(t0)+' 分</i></div></div>'+
        '<ul class="pd-qs">'+info.q.map(function(q,i){var ok=info.p[i]>=q.n;return '<li class="'+(ok?'ok':'')+'">'+(ok?'✅ ':'⬜ ')+esc(q.txt)+(!ok&&q.n>1&&info.p[i]?' <small>'+Math.min(info.p[i],q.n)+'/'+q.n+'</small>':'')+'</li>'}).join('')+'</ul>'+
        alerts.map(function(a){return '<div class="pd-alert">'+esc(a)+'</div>'}).join('')+
        '<button class="pd-more" data-goto="'+k.id+'">看 '+esc(k.short)+' 的學習狀況 ›</button></div>'});
    if(ks.length>1){var rk=ks.slice().sort(function(a,b){return sumDays(b.id,7)-sumDays(a.id,7)});h+='<div class="pd-mini">🏆 近 7 天：'+rk.map(function(k){return '<b>'+esc(k.short)+'</b> '+num(sumDays(k.id,7))+' 分'}).join('・')+'</div>'}
    return h}

  /* ---------- 分頁：孩子（各科一行，點開看細節） ---------- */
  function kidTab(){var ks=kids();if(!ks.length)return overview();if(!kidSel||!ks.some(function(k){return k.id===kidSel}))kidSel=ks[0].id;var id=kidSel,d=S.kid(id)||{},today=days(1)[0].k;
    var h=(ks.length>1?kidBtns(id):'')+'<div class="pd-mini">今天 <b>'+num(+dp(id)[today]||0)+'</b> 分・近 7 天 <b>'+num(sumDays(id,7))+'</b> 分・總分 <b>'+num(d.pts)+'</b> 分</div>';
    var pe=progLine(id,'e'),pm=progLine(id,'m'),ps=progLine(id,'s'),xe=xeRow(id),xn=xe.filter(function(x){return x>0}).length,mx=d.mx&&typeof d.mx==='object'?d.mx:{},mxn=Object.keys(mx).filter(function(k){return +mx[k]>0}).length,sx=d.sx&&typeof d.sx==='object'?d.sx:{},sxn=Object.keys(sx).filter(function(k){return +sx[k]>0}).length;
    var re=rvInfo(id,'e').n,rm=rvInfo(id,'m').n;
    h+=acc('en:'+id,'🔤 英文',[pe?esc(pe.S.U[1].replace(/^Unit \d+ /,'')):'',tierTxt(id,'e'),re?'錯題 '+re:'',xn?'<span class="pd-px">高手關 '+xn+'/4</span>':''].filter(Boolean).join('・'),subject('en'));
    h+=acc('math:'+id,'🔢 數學',[pm?esc(pm.S.U[1]):'',tierTxt(id,'m'),rm?'錯題 '+rm:'',mxn?'<span class="pd-px">高手關 '+mxn+' 單元</span>':''].filter(Boolean).join('・'),subject('math'));
    h+=acc('sci:'+id,'🔬 自然',[ps?esc(ps.S.U[1]):'',sxn?'<span class="pd-px">高手關 '+sxn+' 站</span>':''].filter(Boolean).join('・')||'自然探險島',subject('sci'));
    var S2=SO();if(S2){var R=S2.report(id),X=(d.so&&d.so.X)||{},exn=Object.keys(X).filter(function(k){return +X[k]>0}).length;h+=acc('soc:'+id,'🏙️ 社會','徽章 '+R.badges+' / '+R.total+(exn?'・<span class="pd-px">大考驗 '+exn+' 單元</span>':''),socTab())}
    var o=dp(id),played=days(14).filter(function(x){return +o[x.k]>0}).length;h+=acc('daily:'+id,'📅 每天紀錄','近 14 天有玩 '+played+' 天',daily());
    var qn=actsOf(id).filter(function(a){return a.type==='q'}).length;h+=acc('qa:'+id,'💬 問小機老師的問題',qn?qn+' 題':'還沒有問過',qa());
    return h}

  /* ---------- 社會（社會島、小石獅冒險、家鄉小鎮） ---------- */
  function SO(){return global.__soc||null}
  function socSub(id){var S2=SO();if(!S2)return '';var R=S2.report(id);return '<button class="pd-sub" data-jump="soc:'+id+'" style="--sb:'+SUBC.soc[3]+';--sc:'+SUBC.soc[2]+'"><small>🏙️ 社會</small><b>'+num(R.pts)+'</b><i>徽章 '+R.badges+' / '+R.total+'</i></button>'}
  function socTab(){var ks=kids();if(!ks.length)return overview();if(!kidSel||!ks.some(function(k){return k.id===kidSel}))kidSel=ks[0].id;var id=kidSel,S2=SO(),h='';
    if(!S2)return h+sec('🏙️ 社會','<p class="pd-note">社會島還在載入，等一下再切換一次。</p>');
    var R=S2.report(id),d=S.kid(id)||{},sa=d.sa||{},xp=+sa.xp||0,LV=[0,120,300,550,900,1350,1900,2600,3400,4300],lv=1;LV.forEach(function(v,i){if(xp>=v)lv=i+1});
    var acts=actsOf(id).filter(function(x){return x.type==='game'&&x.gid==='soc'}),wk=acts.filter(function(x){return Date.now()-x.ts<7*864e5}),T=global.__town,ts=T?T.stat(id):null;
    h+=sec('🏙️ 社會概況','<div class="pd-tiles">'+subTile('soc','累積分數',num(R.pts),'稱號：'+esc(R.town.name))+tile('家鄉徽章',R.badges+' / '+R.total,'每一課都 2 顆星才有徽章')+tile('星星',R.stars+' / '+R.maxStars,'')+
      tile('近 7 天玩了',wk.length+' 課',wk.length?'平均正確率 '+Math.round(100*wk.reduce(function(a,x){return a+(x.total?x.score/x.total:0)},0)/Math.max(1,wk.filter(function(x){return x.total}).length))+'%':'')+'</div>'+
      (R.real<3?'<p class="pd-note">社會課從三年級開始，現在是預習三年級的內容。</p>':''),R.grade+' 年級題庫');
    h+=sec('📘 單元進度',R.units.map(function(u){return '<div class="pd-row"><div class="n"><b>'+esc(u.n)+'</b><small>'+u.ls.map(function(l){return esc(l.n)+' '+stars(l.star)}).join('　')+'</small></div><div class="v">'+(u.ex?'<span style="color:#a23ff0;font-size:13px">大考驗 '+'★'.repeat(u.ex)+'</span> ':'')+(u.master?'🏆':u.badge?'🏅':'')+'</div></div>'}).join('')+'<p class="pd-note">🏅 家鄉徽章（每一課都 2 顆星）・🏆 全部 3 顆星・紫色星星是「單元大考驗」（拿到徽章後開放，10 題全對 3 星）。</p>');
    var wr=R.wrong.slice().sort(function(a,b){return (b.due?1:0)-(a.due?1:0)});
    if(wr.length)h+=sec('📕 社會錯題',wr.length?'<div class="pd-alert">有 '+wr.length+' 題答錯過，今天該複習的有 '+R.due+' 題（在社會島「錯題複習站」）。</div>'+wr.slice(0,20).map(function(w){return '<div class="pd-row"><div class="n"><b>'+esc(w.q)+'</b><small>'+(w.a?'答案：'+esc(w.a)+'・':'')+(w.due?'今天要複習':'複習排程第 '+(w.lv+1)+' 次')+'</small></div></div>'}).join(''):'<div class="pd-alert ok">✅ 目前沒有答錯要複習的題目。</div>');
    h+=sec('🦁 小石獅守護家鄉（3D 冒險）','<div class="pd-tiles">'+tile('冒險等級','Lv.'+lv,'經驗 '+num(xp))+tile('拿回的寶物',Object.keys(sa.t||{}).length+' 個','')+tile('家鄉幣',num(+sa.c||0)+' 個','冒險撿的＋星星換的')+'</div><p class="pd-note">外面的單元拿到家鄉徽章，冒險裡那一區才會開放。</p>');
    if(ts)h+=sec('🏡 家鄉小鎮','<div class="pd-tiles">'+tile('繁榮度',ts.pros+' 分',esc(ts.name))+tile('社會建築',ts.soc+' 棟','')+tile('自然設施',ts.sci+' 個','')+tile('土地',ts.land+'×'+ts.land,'社會分＋自然分越多越大')+'</div><p class="pd-note">社會破關解鎖建築、星星越多房子越大；自然破關可以鋪路、裝路燈、接水。</p>');
    if(acts.length)h+=sec('🕘 最近玩的',recentRows(id,'soc',8));return h}

  /* ---------- 分頁：各科 ---------- */
  /* 挑戰等級（金星標準／藍星進階／紫星高手） */
  function tierTile(id,ps){var P=C.PGX();if(!P||!P.chal||ps==='s')return '';var l=P.chal(id,ps),o=P.chObj(id,ps),hi=Math.max(+o.hi||0,l),N=['標準','進階','高手'],col=['#e0a800','#2f7bf0','#a23ff0'];
    return tile('挑戰等級','<span style="color:'+col[l]+'">★</span> '+N[l],(o.au===0?'家長固定':'自動升降')+'・最高到過 '+N[hi]+'・答對 ×'+[1,1.5,2][l])}
  function subject(sub){var ks=kids();if(!ks.length)return overview();if(!kidSel||!ks.some(function(k){return k.id===kidSel}))kidSel=ks[0].id;var id=kidSel,d=S.kid(id)||{},c=SUBC[sub],ps=sub==='en'?'e':sub==='math'?'m':'s';
    var h='',G=sub==='sci'?null:C.growOf(id,sub),pts=C.subPts(d,sub),acts=actsOf(id).filter(function(x){return x.type==='game'&&subOf(x.gid)===sub}),wk=acts.filter(function(x){return Date.now()-x.ts<7*864e5});
    h+=sec(c[0]+' '+c[1]+'概況','<div class="pd-tiles">'+subTile(sub,'累積分數',num(pts),G?'等級：'+esc(G.lv[1]):'等級：'+esc(C.scLevel(pts).name))+tile('近 7 天玩了',wk.length+' 局',wk.length?'平均正確率 '+Math.round(100*wk.reduce(function(a,x){return a+(x.total?x.score/x.total:0)},0)/Math.max(1,wk.filter(function(x){return x.total}).length))+'%':'')+
      (sub==='en'?tile('學會的單字',C.Learn.stats(id).w+' 個','要加強 '+C.Learn.stats(id).wl+' 個'):sub==='math'?tile('九九乘法學會',C.Learn.stats(id).t+' / 64','要加強 '+C.Learn.stats(id).tl+' 題'):tile('第一島印章',C.scStampsAny(id)+' / 10',''))+tierTile(id,ps)+'</div>');
    if(C.PGX()&&C.PGX().state(id,ps))h+=sec('📘 學校進度',progHead(id,ps)+'<details class="pd-info" style="margin-top:10px"><summary>📋 看全部單元</summary><div style="margin-top:8px">'+unitsBlock(id,ps)+'</div></details>',esc(C.PGX().state(id,ps).book));
    if(sub!=='sci'&&rvInfo(id,ps).n)h+=sec('📕 錯題箱',rvBlock(id,ps));
    if(sub==='en'){var ww=weakWords(id);if(ww.length)h+=sec('🔁 要加強的單字','<div class="pd-chips">'+ww.slice(0,30).map(function(w){return '<span class="pd-chip bad">'+w[1]+' '+esc(w[0])+' '+esc(w[2])+'</span>'}).join('')+'</div>');var xe=xeRow(id),XN=['拼字','文法','句子','閱讀'];h+=sec('🏆 英文高手關','<div class="pd-chips">'+XN.map(function(n,i){return '<span class="pd-chip">'+n+' '+(xe[i]?'<span class="pd-px">'+'★'.repeat(xe[i])+'</span>':'—')+'</span>'}).join('')+'</div>')}
    if(sub==='math'){var mu=d.mu||{},P=C.PGX(),Sx=P&&P.state(id,'m');if(Sx){var MX=d.mx||{},rows=Sx.units.filter(function(u,i){var r=mu[u[0]];return i===Sx.cur||(Array.isArray(r)&&(+r[0]||+r[1]||+r[2]))}).map(function(u){var r=Array.isArray(mu[u[0]])?mu[u[0]]:[0,0,0,0],x=+MX[u[0]]||0;return '<div class="pd-row"><div class="n"><b>'+esc(u[1])+'</b><small>'+stars(r[0])+' '+stars(r[1])+' '+stars(r[2])+(r[0]&&r[1]&&r[2]?'　高手關 '+(x?'<span class="pd-px">'+'★'.repeat(x)+'</span>':'還沒挑戰'):'')+'</small></div><div class="v">'+(r[3]?'🏅':'')+'</div></div>'}).join('');h+=sec('📘 課本闖關',rows,'玩過的單元')}}
    if(sub==='sci'){var stn=C.STN().map(function(s2){var r=C.scRowG(id,s2.k,C.scOwnG(id));return '<div class="pd-row"><div class="n"><b>'+esc(s2.zh)+'</b><small>'+stars(r[0])+' '+stars(r[1])+' '+stars(r[2])+(+((d.sx||{})[s2.k])?' <span style="color:#a23ff0">高手關 '+'★'.repeat(+d.sx[s2.k])+'</span>':'')+'</small></div><div class="v">'+(r[0]&&r[1]&&r[2]?'✅':'')+'</div></div>'}).join('');
      var L=(d.lab&&d.lab.st)||{},g=C.scOwnG(id),lab=Object.keys(C.LABN).map(function(k2){var r=L[k2+'@'+g];r=Array.isArray(r)?r:[0,0,0,0];return '<div class="pd-row"><div class="n"><b>'+esc(C.LABN[k2])+'</b><small>'+stars(r[0])+' '+stars(r[1])+' '+stars(r[2])+'</small></div><div class="v">'+(r[3]?'✅':'')+'</div></div>'}).join('');
      h+=sec('🏝️ 第一島：自然探險島',stn,g+' 年級題庫')+sec('🔬 第二島：奇蹟研究所','<details class="pd-info"><summary>📋 看各實驗室星星</summary>'+lab+'</details>',g+' 年級題庫')}
    if(gamesOf(id,sub).length)h+=sec('🎮 各遊戲累積','<details class="pd-info"><summary>📋 看每個遊戲</summary>'+gameRows(id,sub)+'</details>');if(actsOf(id).some(function(x){return x.type==='game'&&subOf(x.gid)===sub}))h+=sec('🕘 最近玩的',recentRows(id,sub,8));return h}

  /* ---------- 分頁：問答 ---------- */
  function qa(){var ks=kids();if(!ks.length)return overview();if(!kidSel||!ks.some(function(k){return k.id===kidSel}))kidSel=ks[0].id;var qs=actsOf(kidSel).filter(function(a){return a.type==='q'});
    var h=sec('💬 問小機老師的問題',qs.length?qs.slice(0,60).map(function(q){return '<details class="pd-q"><summary><b>'+esc(q.q)+'</b><small>'+esc(C.fmtTime(q.ts))+'・'+esc(q.subject||'全部')+'</small></summary><div class="ans">'+(q.a?esc(q.a).replace(/\n/g,'<br>'):'（沒有回答）')+'</div></details>'}).join(''):'<p class="pd-note">還沒有問過問題。</p>',qs.length+' 題');return h}

  /* ---------- 分頁：每日 ---------- */
  function daily(){var ks=kids();if(!ks.length)return overview();if(!kidSel||!ks.some(function(k){return k.id===kidSel}))kidSel=ks[0].id;var id=kidSel,o=dp(id),ds=days(14).reverse(),max=1,W=['日','一','二','三','四','五','六'];
    ds.forEach(function(x){max=Math.max(max,+o[x.k]||0)});var played=ds.filter(function(x){return +o[x.k]>0}).length;
    var chart='<div class="pd-chart">'+ds.map(function(x,i){var v=+o[x.k]||0;return '<div class="c'+(i===ds.length-1?' today':'')+'"><span>'+(v?num(v):'')+'</span><i class="'+(v?'':'z')+'" style="height:'+(v?Math.max(6,Math.round(100*v/max)):4)+'%"></i><em>'+(i===0||x.d.getDate()===1?(x.d.getMonth()+1)+'/':'')+x.d.getDate()+'</em></div>'}).join('')+'</div>';
    var h=sec('📅 近 14 天每天的分數',chart+'<div class="pd-tiles" style="margin-top:10px">'+tile('今天',num(+o[days(1)[0].k]||0)+' 分')+tile('近 7 天',num(sumDays(id,7))+' 分')+tile('14 天裡有玩',played+' 天')+tile('每天平均',num(Math.round(sumDays(id,14)/14))+' 分')+'</div><p class="pd-note">只算玩遊戲得到的分數（英文＋數學＋自然＋社會），家長加減分不算在內。</p>');
    var rows=days(14).map(function(x,i){var r=dsDay(id,x.k);return {x:x,i:i,r:r}}),any=rows.some(function(z){return z.r});
    h+=sec('📊 每天各科紀錄','<div class="pd-scroll"><table class="pd-tbl"><thead><tr><th>日期</th><th>🔤 英文</th><th>🔢 數學</th><th>🔬 自然</th><th>🏙️ 社會</th><th>局數</th><th>正確率</th><th>時間</th></tr></thead><tbody>'+rows.map(function(z){var r=z.r,x=z.x;return '<tr><td>'+(z.i===0?'今天 ':'')+(x.d.getMonth()+1)+'/'+x.d.getDate()+'（'+W[x.d.getDay()]+'）</td>'+(r?'<td>'+num(r.e)+'</td><td>'+num(r.m)+'</td><td>'+num(r.s)+'</td><td>'+num(r.o)+'</td><td>'+(+r.g||0)+'</td><td>'+(+r.n?Math.round(100*(+r.r||0)/(+r.n))+'%':'—')+'</td><td>'+(+r.t||0)+' 分</td>':'<td colspan="7" style="text-align:center;color:var(--pd-soft)">'+(+o[x.k]?'（這天還沒有分科紀錄）':'沒有玩')+'</td>')+'</tr>'}).join('')+'</tbody></table></div><p class="pd-note">'+(any?'每天的分科紀錄存在孩子自己的資料裡，保留 90 天。時間是「有在操作」的分鐘數，放著不動不算。':'分科紀錄從這次更新後開始累積，之後每天都會有英文、數學、自然、社會的分數、局數、正確率和遊玩時間。')+'</p>');
    var wk=days(7).map(function(x){return dsDay(id,x.k)||{}}),tot=function(f){return wk.reduce(function(a,r){return a+(+r[f]||0)},0)};
    if(any)h+=sec('⏱️ 近 7 天時間分配','<div class="pd-tiles">'+subTile('en','英文',mins(tot('te')))+subTile('math','數學',mins(tot('tm')))+subTile('sci','自然',mins(tot('ts')))+subTile('soc','社會',mins(tot('to')))+tile('💬 問小機',mins(tot('tq')))+'</div><p class="pd-note">一共 '+mins(tot('t'))+'。</p>');
    return h}

  /* ---------- 分頁：設定 ---------- */
  function settings(){var ks=kids(),h='',a=acct(),P=C.PGX();
    var thName=(THEMES.filter(function(t){return t[0]===colorOf(cur)})[0]||THEMES[0])[1];
    h+=acc('s-rest','⏰ 休息提醒',ks.map(function(k){var t=(S.kid(k.id)||{}).tm||{};return esc(k.short)+' '+(t.off?'關閉':'玩 '+(+t.p||30)+' 分休 '+(+t.r||10)+' 分')}).join('・'),restSec(ks));
    if(P&&ks.length)h+=acc('s-prog','📘 學校進度與挑戰等級',ks.map(function(k){var g=P.gradeStr(k.id);return esc(k.short)+(g?' '+g+'年級':'')}).join('・')+'・依行事曆自動跟進','<div id="pdProg">'+P.parentHtml(ks,C.kface,esc)+'</div>');
    h+=acc('s-fam','🎁 獎勵兌換','審核申請、兌換規則、調整分數','<div id="pdFam"></div>');
    h+=acc('s-theme','🎨 主題顏色',esc(thName),'<div class="pd-sw">'+THEMES.map(function(t){return '<button data-color="'+t[0]+'" aria-pressed="'+(colorOf(cur)===t[0])+'"><i style="background:linear-gradient(135deg,'+t[2][0]+','+t[2][1]+' 55%,'+t[2][2]+')"></i>'+t[1]+'</button>'}).join('')+'</div>');
    h+=acc('s-me','🔑 我的帳號',esc(a.name)+(isAdmin()?'・總管理員':''),'<div class="pd-acct" style="border:0;padding:0">'+
      (ui.me?'<div class="pd-form"><label>新名字（可不改）</label><input type="text" id="pdMeName" maxlength="12" value="'+esc(a.name)+'"><label>目前密碼</label><input type="password" id="pdMeOld" inputmode="numeric" maxlength="4"><label>新密碼（4 個數字，不改就留空）</label><input type="password" id="pdMeNew" inputmode="numeric" maxlength="4"><div class="pd-msg" id="pdMeMsg"></div><div class="act" style="display:flex;gap:8px"><button class="pd-btn pri" data-act="meSave">儲存</button><button class="pd-btn" data-act="meX">取消</button></div></div>':
      '<div class="act"><button class="pd-btn" data-act="me">✏️ 改名字或密碼</button></div>')+'</div>',!!ui.me);
    var kpin=ks.map(function(k){var has=!!(S.kid(k.id)||{}).pin;return '<div class="pd-row"><div class="n"><b>'+C.kface(k)+' '+esc(k.name)+'</b><small>'+(has?'已設定密碼':'還沒設密碼')+'</small></div>'+(has?'<button class="pd-btn sm" data-kpin="'+k.id+'">重設密碼</button>':'')+'</div>'}).join('')+'<p class="pd-note">重設後，孩子下次進來會重新設定自己的密碼。</p>';
    if(!isAdmin()){h+=acc('s-kpin','🔒 孩子的登入密碼','忘記密碼時可以重設',kpin);return h}
    /* 總管理員才有：家長帳號、角色管理、進階 */
    var ps=parents(),body='';
    body+='<div class="pd-acct" style="border:0"><div class="h"><span class="av"'+avStyle('admin')+'>'+initial(adminName())+'</span><div><b>'+esc(adminName())+'</b><small>總管理員</small></div></div></div>';
    ps.forEach(function(p){var ed=ui.edit===p.id;body+='<div class="pd-acct"><div class="h"><span class="av"'+avStyle(p.id)+'>'+initial(p.name)+'</span><div><b>'+esc(p.name)+'</b><small>看得到：'+esc(kidNames(p.kids||[]))+'・'+(p.pin?'已設定密碼':'第一次登入時設定密碼')+'</small></div></div>'+
      (ed?acctForm(p):'<div class="act"><button class="pd-btn sm" data-edit="'+p.id+'">✏️ 修改</button>'+(p.pin?'<button class="pd-btn sm" data-reset="'+p.id+'">🔑 重設密碼</button>':'')+'<button class="pd-btn sm dg" data-del="'+p.id+'">'+(ui.del===p.id?'⚠️ 再按一次確定刪除':'🗑 刪除')+'</button></div>')+'</div>'});
    body+=ui.edit==='new'?'<div class="pd-acct">'+acctForm(null)+'</div>':'<button class="pd-btn pri" data-act="new" style="margin-top:8px">＋ 新增家長帳號</button>';
    body+='<p class="pd-note">每個家長帳號只看得到勾選的孩子。同一個孩子可以給好幾個帳號（例如爸爸、媽媽）。密碼可以先留空，對方第一次登入時自己設定。</p>';
    h+=acc('s-acct','👨‍👩‍👧 家長帳號',(ps.length+1)+' 個帳號',body,!!ui.edit);
    h+=acc('s-roster','👥 孩子角色與密碼',C.KIDS().map(function(k){return esc(k.short)}).join('、'),'<div id="pdRoster">'+C.rosterHtml()+'</div><h4 style="margin:6px 0 0;font-size:14px">🔒 孩子的登入密碼</h4>'+kpin);
    var er=errSec();
    h+=acc('s-err','🛠 當機紀錄',(er.n?er.n+' 筆':'沒有紀錄')+(er.bg?'・另有 '+er.bg+' 筆切到背景（不算當機）':''),er.h);
    h+=acc('s-danger','⚠️ 危險區：全部歸零','不可復原，請小心','<p class="pd-note" style="margin:0 0 10px">會把「所有孩子」的分數、等級、問過的問題和遊戲紀錄全部清空，<b>沒辦法復原</b>。這和上面的「清除當機紀錄」不一樣。</p>'+(ui.clr?'<div><button class="pd-btn dg" data-act="clr2">⚠️ 再按一次「確定全部歸零」</button> <button class="pd-btn" data-act="clrX">取消</button></div>':'<div><button class="pd-btn dg" data-act="clr">全部歸零（分數、等級、紀錄）</button></div>'),!!ui.clr,'danger');
    return h}
  function acctForm(p){var sel=ui.kids||[];return '<div class="pd-form"><label>家長名字</label><input type="text" id="pdAName" maxlength="12" placeholder="例如：Leon 媽媽" value="'+esc(ui.name!=null?ui.name:(p?p.name:''))+'">'+
    '<label>看得到哪些孩子</label><div class="pd-pick">'+C.KIDS().map(function(k){return '<button data-pk="'+k.id+'" aria-pressed="'+(sel.indexOf(k.id)>=0)+'">'+C.kface(k)+esc(k.short)+'</button>'}).join('')+'</div>'+
    (p?'':'<label>密碼（4 個數字，可留空讓對方第一次登入時自己設）</label><input type="password" id="pdAPin" inputmode="numeric" maxlength="4">')+
    '<div class="pd-msg" id="pdAMsg"></div><div style="display:flex;gap:8px"><button class="pd-btn pri" data-act="aSave">'+(p?'儲存':'建立帳號')+'</button><button class="pd-btn" data-act="aX">取消</button></div></div>'}

  function restSec(ks){if(!ks.length)return '';var O=function(v,list,suf){return list.map(function(n){return '<option value="'+n+'"'+(n===v?' selected':'')+'>'+n+suf+'</option>'}).join('')};
    return (ks.map(function(k){var t=(S.kid(k.id)||{}).tm||{},p=+t.p||30,r=+t.r||10,rs=(S.kid(k.id)||{}).rs||{},resting=rs.u&&rs.u>Date.now();
      return '<div class="pd-row" style="flex-wrap:wrap"><div class="n" style="min-width:140px"><b>'+C.kface(k)+' '+esc(k.name)+'</b><small>'+esc(restNow(k.id))+'</small></div>'+
        '<label class="pd-chip" style="gap:6px"><input type="checkbox" data-rest-on="'+k.id+'"'+(t.off?'':' checked')+'> 開啟</label>'+
        '<select class="pd-chip" data-rest-p="'+k.id+'">'+O(p,[20,30,40,45,60],' 分鐘休息')+'</select><select class="pd-chip" data-rest-r="'+k.id+'">'+O(r,[5,10,15,20],' 分鐘')+'</select>'+
        (resting?'<button class="pd-btn sm" data-rest-end="'+k.id+'">結束休息</button>':'')+'</div>'}).join('')+
      '<p class="pd-note">孩子連續操作滿設定的時間，會出現全畫面的休息倒數（如果正在玩一局，會等這局結束，最多再 3 分鐘）。放下平板超過休息時間，就會重新計時。休息中可以按「家長解鎖」，輸入任何一個看得到這個孩子的家長密碼。</p>')}
  function errSec(){var ks=C.KIDS(),rows=[];ks.forEach(function(k){var a=(S.kid(k.id)||{}).er;if(Array.isArray(a))a.forEach(function(e){rows.push({k:k,e:e})})});
    var mine=global.__rtErrs?global.__rtErrs.all():[];rows.sort(function(a,b){return b.e.t-a.e.t});
    var TAB={chat:'問小機老師',game:'遊戲區',rank:'排行榜',rec:'紀錄／家長區',de:'紀錄／家長區'};
    var ISLE={en:'英文島',math:'數學島',sci:'自然島',soc:'社會島',lab:'奇蹟研究所'};
    function stallSec(e){var m=String(e.m||'').match(/([\d.]+)\s*秒/);return e.k==='stall'&&m?+m[1]:0}
    function isBg(e){return stallSec(e)>300}
    function where(e){var w=[];if(e.g)w.push('遊戲：'+C.gInfo(e.g));else if(e.tab)w.push(TAB[e.tab]||'其他畫面');if(e.o&&ISLE[e.o])w.push(ISLE[e.o]);return w.join('・')}
    function whoTxt(w){if(!w||w==='parent')return '家長';var k=ks.filter(function(x){return x.id===w})[0];return k?k.short:'家長'}
    function line(e,who){var bg=isBg(e),kind=bg?'🌙 切到背景，不算當機':e.k==='stall'?'🐢 畫面卡住':'⚠️ 程式錯誤';
      var title=bg?'切到背景約 '+Math.round(stallSec(e)/60)+' 分鐘（不算當機）':esc(e.m);
      return '<details class="pd-q"><summary><b>'+kind+'：'+title+(e.c>1?' ×'+e.c:'')+'</b><small>'+esc(C.fmtTime(e.t))+'・'+esc(who)+(e.d?'・'+esc(e.d):'')+(where(e)?'・'+esc(where(e)):'')+'</small></summary><div class="ans">'+(bg?'這是平板切到背景或鎖屏太久造成的，不是真的當機，可以不用理它。<br>':'')+(e.s?'位置：'+esc(e.s)+'<br>':'')+(e.st?esc(e.st)+'<br>':'')+'版本：'+esc(e.v||'—')+'</div></details>'}
    var all=rows.map(function(x){return x.e}).concat(mine),bgN=all.filter(isBg).length;
    return {n:all.length-bgN,bg:bgN,h:(rows.length?rows.slice(0,30).map(function(x){return line(x.e,x.k.short)}).join(''):'<div class="pd-alert ok">✅ 孩子們的裝置目前沒有回報錯誤。</div>')+
      '<h4 style="margin:14px 0 6px;font-size:14px">這台裝置</h4>'+(mine.length?mine.slice(0,10).map(function(e){return line(e,whoTxt(e.w))}).join(''):'<p class="pd-note">這台裝置沒有紀錄。</p>')+
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="pd-btn sm" data-act="errClr">清除當機紀錄</button></div><p class="pd-note">「⚠️ 程式錯誤」是程式出錯，「🐢 畫面卡住」是畫面卡住超過 2.5 秒；卡住超過 5 分鐘的多半是切到背景，會標成「🌙 切到背景，不算當機」。孩子說當機時，看這裡的時間、裝置和遊戲，就能知道是哪裡出問題，可以直接截圖給 Claude 看。</p>'}}
  /* ---------- 主畫面 ---------- */
  var TABS=[['overview','🏠 今天'],['kid','🧒 孩子'],['settings','⚙️ 設定']];
  function render(force){var el=C.PANELS.rec;if(!el)return;var ae=document.activeElement;if(!force&&ae&&el.contains(ae)&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;var a=acct();if(!a){cur='admin';a=acct()}
    var fam=null;if(tab==='overview'||tab==='settings'){try{C.renderPrev();fam=el.querySelector('.fm-parent');if(fam)fam.remove()}catch(e){}}
    if(['overview','kid','settings'].indexOf(tab)<0)tab='kid';var body=tab==='overview'?overview():tab==='kid'?kidTab():settings();
    var tc=theme(colorOf(cur));el.innerHTML='<div class="pd" style="--pt1:'+tc[0]+';--pt2:'+tc[1]+';--pt3:'+tc[2]+'"><div class="pd-head"><span class="av">'+initial(a.name)+'</span><div class="t"><b>'+esc(a.name)+(isAdmin()?'<span class="role">總管理員</span>':'')+'</b><small>'+(isAdmin()?'家長後台':'看得到：'+esc(kidNames(a.kids||[])))+'</small></div><button class="out" data-act="out">登出</button></div>'+
      '<nav class="pd-nav" aria-label="家長後台分頁">'+TABS.map(function(t){return '<button data-tab2="'+t[0]+'" aria-pressed="'+(t[0]===tab)+'">'+t[1]+'</button>'}).join('')+'</nav>'+body+'</div>';
    var slot=el.querySelector('#pdFam');if(slot){if(fam&&tab==='settings')slot.replaceWith(fam);else if(fam&&tab==='overview'&&!/目前沒有等待同意的申請/.test(fam.textContent)){var s2=document.createElement('section');s2.className='pd-sec';s2.innerHTML='<h3>🎁 有兌換申請等你同意</h3>';s2.appendChild(fam);slot.replaceWith(s2)}else slot.remove()}
    el.querySelectorAll('.pd-accb p.pd-note,.pd-accb .mbtip').forEach(function(p){if(p.closest('.pd-info')||p.textContent.length<46)return;var dd=document.createElement('details');dd.className='pd-info';dd.innerHTML='<summary>ⓘ 說明</summary>';p.parentNode.insertBefore(dd,p);dd.appendChild(p)});
    wire(el)}
  function wire(el){
    el.querySelectorAll('[data-tab2]').forEach(function(b){b.onclick=function(){C.sfx('tap');tab=b.dataset.tab2;ui={};render(true);try{C.PANELS.rec.scrollTop=0}catch(e){}}});
    el.querySelectorAll('[data-kid]').forEach(function(b){b.onclick=function(){C.sfx('tap');kidSel=b.dataset.kid;render(true)}});
    el.querySelectorAll('[data-goto]').forEach(function(b){b.onclick=function(){C.sfx('tap');kidSel=b.dataset.goto;tab='kid';render(true);try{C.PANELS.rec.scrollTop=0}catch(e){}}});
    el.querySelectorAll('[data-acc]').forEach(function(d){d.addEventListener('toggle',function(){OPEN[d.dataset.acc]=d.open})});
    el.querySelectorAll('[data-jump]').forEach(function(b){b.onclick=function(){C.sfx('tap');var p=b.dataset.jump.split(':');tab='kid';kidSel=p[1];OPEN[p[0]+':'+p[1]]=true;render(true);try{C.PANELS.rec.scrollTop=0}catch(e){}}});
    function on(sel,f){var x=el.querySelector(sel);if(x)x.onclick=f}
    on('[data-act="out"]',function(){C.sfx('tap');logout()});
    if(tab!=='settings')return;
    var pg=el.querySelector('#pdProg');if(pg&&C.PGX())C.PGX().parentWire(pg,kids());
    if(el.querySelector('#pdRoster'))C.rosterWire();
    on('[data-act="me"]',function(){ui.me=1;render(true)});on('[data-act="meX"]',function(){ui={};render(true)});
    on('[data-act="meSave"]',function(){var a=acct(),nm=el.querySelector('#pdMeName').value.trim().slice(0,12),o=el.querySelector('#pdMeOld').value.trim(),n=el.querySelector('#pdMeNew').value.trim(),m=el.querySelector('#pdMeMsg'),curPin=isAdmin()?S.getPin():a.pin;
      if(!nm){m.textContent='請輸入名字。';return}if(curPin&&C.hashPin(o)!==curPin){m.textContent='目前密碼不對喔。';return}if(n&&!/^\d{4}$/.test(n)){m.textContent='新密碼要 4 個數字。';return}
      if(isAdmin()){var arr=list().filter(function(x){return x.id!=='admin'});arr.push({id:'admin',name:nm,role:'admin',color:colorOf('admin')});save(arr);if(n)S.setPin(C.hashPin(n))}else{a.name=nm;if(n)a.pin=C.hashPin(n);upsert(a)}
      C.sfx('ok');C.say('帳號更新好了！','happy');ui={};render(true)});
    function tmSet(id,f){S.mut(id,function(k){var t=k.tm&&typeof k.tm==='object'?k.tm:(k.tm={});f(t)})}
    el.querySelectorAll('[data-rest-on]').forEach(function(b){b.onchange=function(){var v=b.checked;tmSet(b.dataset.restOn,function(t){if(v)delete t.off;else t.off=1});C.sfx('ok');render(true)}});
    el.querySelectorAll('[data-rest-p]').forEach(function(b){b.onchange=function(){var v=+b.value;tmSet(b.dataset.restP,function(t){t.p=v});C.sfx('ok');render(true)}});
    el.querySelectorAll('[data-rest-r]').forEach(function(b){b.onchange=function(){var v=+b.value;tmSet(b.dataset.restR,function(t){t.r=v});C.sfx('ok');render(true)}});
    el.querySelectorAll('[data-rest-end]').forEach(function(b){b.onclick=function(){S.mut(b.dataset.restEnd,function(k){k.rs={u:0,a:0,l:Date.now()}});C.sfx('ok');C.say('休息結束了，可以繼續玩！','happy');render(true)}});
    on('[data-act="errClr"]',function(){C.KIDS().forEach(function(k){if((S.kid(k.id)||{}).er)S.mut(k.id,function(d){delete d.er})});if(global.__rtErrs)global.__rtErrs.clear();C.sfx('ok');render(true)});
    el.querySelectorAll('[data-color]').forEach(function(b){b.onclick=function(){C.sfx('tap');setColor(b.dataset.color);render(true)}});
    el.querySelectorAll('[data-kpin]').forEach(function(b){b.onclick=function(){S.mut(b.dataset.kpin,function(d){delete d.pin});C.sfx('ok');C.say('孩子的密碼重設了，下次進來會重新設定。','happy');render(true)}});
    if(!isAdmin())return;
    on('[data-act="new"]',function(){C.sfx('tap');ui={edit:'new',kids:[],name:''};render(true)});
    el.querySelectorAll('[data-edit]').forEach(function(b){b.onclick=function(){var p=parents().filter(function(x){return x.id===b.dataset.edit})[0];ui={edit:p.id,kids:(p.kids||[]).slice(),name:p.name};render(true)}});
    el.querySelectorAll('[data-pk]').forEach(function(b){b.onclick=function(){var n=el.querySelector('#pdAName');ui.name=n?n.value:ui.name;var k=b.dataset.pk,i=ui.kids.indexOf(k);if(i>=0)ui.kids.splice(i,1);else ui.kids.push(k);render(true)}});
    on('[data-act="aX"]',function(){ui={};render(true)});
    on('[data-act="aSave"]',function(){var nm=el.querySelector('#pdAName').value.trim().slice(0,12),m=el.querySelector('#pdAMsg'),pinEl=el.querySelector('#pdAPin'),pin=pinEl?pinEl.value.trim():'';
      if(!nm){m.textContent='請輸入家長名字。';return}if(nm===adminName()||parents().some(function(x){return x.name===nm&&x.id!==ui.edit})){m.textContent='已經有同樣名字的帳號了。';return}
      if(!ui.kids.length){m.textContent='至少勾選一個孩子。';return}if(pin&&!/^\d{4}$/.test(pin)){m.textContent='密碼要 4 個數字，或留空。';return}
      if(ui.edit==='new')upsert({id:'pa'+Date.now().toString(36),name:nm,color:THEMES[(parents().length+1)%THEMES.length][0],kids:ui.kids.slice(),pin:pin?C.hashPin(pin):'',created:Date.now()});
      else{var p=parents().filter(function(x){return x.id===ui.edit})[0];if(p){p.name=nm;p.kids=ui.kids.slice();upsert(p)}}
      C.sfx('ok');C.say('家長帳號存好了！','happy');ui={};render(true)});
    el.querySelectorAll('[data-reset]').forEach(function(b){b.onclick=function(){var p=parents().filter(function(x){return x.id===b.dataset.reset})[0];if(!p)return;p.pin='';upsert(p);C.sfx('ok');C.say('密碼已重設，對方下次登入會重新設定。','happy');render(true)}});
    el.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(ui.del!==b.dataset.del){ui.del=b.dataset.del;render(true);return}save(list().filter(function(x){return x.id!==b.dataset.del}));C.sfx('no');C.say('家長帳號刪除了。','idle');ui={};render(true)}});
    on('[data-act="clr"]',function(){ui.clr=1;render(true)});on('[data-act="clrX"]',function(){ui={};render(true)});
    on('[data-act="clr2"]',function(){S.clearRecords();C.sfx('no');C.say('已經全部歸零囉！','happy');ui={};render(true)})}

  return {renderPin:renderPin,render:render,kids:kids,isAdmin:isAdmin,active:function(){return !!cur},reset:function(){cur=null}};
};
})(window);
