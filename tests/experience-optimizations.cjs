// Static regression checks for the 2026-12 experience optimizations.
// Reads files as text only; does not execute the page.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const island=fs.readFileSync(path.join(__dirname,'../assets/v24/index.html'),'utf8');
const islandJs=fs.readFileSync(path.join(__dirname,'../assets/v24/game.js'),'utf8');
for(const marker of [
  'body.rt-playing nav.tabs{display:none!important}',
  '#gPlay .gbar{position:sticky',
  "exitBtn.textContent='✕'",
  'trappedDialogs',
  'body .v2toast{pointer-events:none!important',
  'body .rt-warn{pointer-events:none!important',
  "e.key==='Escape'",
  '⭐ 推薦','🩹 錯題','+100','rt-review','奇蹟知識島金藍徽章風',
  '錯題直達',
  "gameById('tower')","gameById('mbingo')",
  "document.querySelector('#mSolo')",
  '單局最高','累計積分',
  '已熟練重玩遞減','錯題修正加成','firstPlay)bonus+=30',
  '__rtRecommendGame===gid',
])assert.ok(html.includes(marker),'missing marker: '+marker);
// The floating exit must never sit over the answer area again.
assert.ok(!/\.rt-exit\{[^}]*bottom:/.test(html),'floating exit is back at the bottom');
assert.ok(!html.includes("'<span class=\"best\">最高 '"),'unlabelled best score remains');
assert.ok(island.includes('id="welcome-map"'),'word island welcome has no exit');
assert.ok(islandJs.includes("$('#welcome-map').onclick"),'welcome exit not wired');
console.log('PASS: no floating exit over games, trapped-dialog exit, today next step, direct review, score labels and review rewards present.');

for(const verbose of ['今天先玩這兩局','不用想先玩哪個','分數怎麼看','完成 +100 分</small>'])assert.ok(!html.includes(verbose),'verbose recommendation copy returned: '+verbose);
// Cover cards: white fade overlay must cover the whole card, or the dark
// gradient layer shows as a blue bar cutting the description text.
const polishCss=fs.readFileSync(path.join(__dirname,'../assets/polish/experience.css'),'utf8');
assert.ok(!/cover:before\{max-height:(110|75)px/.test(polishCss),'cover overlay height cap brings back the blue bar');
assert.ok(polishCss.includes('.v4-menu-cover:before{max-height:none!important}'),'menu cover overlay not uncapped');
console.log('PASS: game cover cards have no blue bar under the big image.');
// v130 all-optimization batch
for(const marker of [
  'rt-rank-fold','rtNextStep','rt-currency','點一下直接去做這個任務',
  '⭐ 推薦 \'','sxSay','暫停 \'','社會\':[\'什麼是鄉鎮市區？\'',
])assert.ok(html.includes(marker),'missing v130 marker: '+marker);
const mathV4=fs.readFileSync(path.join(__dirname,'../assets/math-v4.js'),'utf8');
assert.ok(mathV4.includes('started=false'),'snake must wait for first input');
assert.ok(mathV4.includes('小蛇才會開始走'),'snake start hint missing');
console.log('PASS: v130 quest shortcuts, rank folding, next step, snake waits for input.');

// v133 focus mode + continue-last pinned
assert.ok(polishCss.includes('body.rt-playing .top .hud{display:none!important}'),'focus mode must hide scores while playing');
assert.ok(polishCss.includes('.polish-continue-badge'),'continue badge style missing');
const polishJs=fs.readFileSync(path.join(__dirname,'../assets/polish/experience.js'),'utf8');
assert.ok(polishJs.includes('rt-last-game'),'last game not remembered');
assert.ok(polishJs.includes('▶ 繼續上次'),'continue-last badge missing');
console.log('PASS: v133 focus mode and continue-last pinned.');
