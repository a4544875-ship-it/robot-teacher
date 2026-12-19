// Static regression checks for the 2026-12 experience optimizations.
// Reads index.html as text only; does not execute the page.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
for(const marker of [
  'body.rt-playing nav.tabs{display:none!important}',
  "exitBtn.textContent='✕ 離開遊戲'",
  "e.key==='Escape'",
  '今天先玩這兩局','主線 1 局','錯題複習 1 局',
  '單局最高','累計積分','沒玩過就是 0 星',
  '已熟練重玩遞減','錯題修正加成','firstPlay)bonus+=30',
  '__rtReviewGame===gid',
])assert.ok(html.includes(marker),'missing marker: '+marker);
assert.ok(!html.includes("'<span class=\"best\">最高 '"),'unlabelled best score remains');
console.log('PASS: exit/safe-area, today next step, score labels and review rewards present.');
