#!/usr/bin/env node
/* 檢查離線快取清單（sw.js）有沒有漏掉或寫錯：
   1. 清單裡每個檔案都真的存在
   2. index.html 一打開就會載入的本機檔案，都有放進清單
   3. index.html 註冊 sw.js 用的版號，跟 sw.js 的 CACHE 版號一致
   用法：node tools/check-sw.cjs（GitHub Actions 每次 push 也會自動跑） */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const src = read('sw.js');
const fake = { addEventListener() {}, skipWaiting() {}, clients: { claim() {} } };
const sw = new Function('self', 'caches', 'fetch', src + ';return {CORE,HABITAT,HABITAT_V2,CACHE}')(fake, {}, () => {});
const list = sw.CORE.concat(sw.HABITAT || [], sw.HABITAT_V2 || []);
const problems = [];

for (const u of list) {
  if (!fs.existsSync(path.join(root, u.split('?')[0]))) problems.push('清單裡的檔案不存在：' + u);
}
const html = read('index.html');
const refs = [...html.matchAll(/(?:src|href)="(assets\/[^"'+]+)"/g)].map(m => m[1]);
for (const r of new Set(refs)) {
  if (!list.includes(r)) problems.push('首頁會載入、但沒放進離線快取：' + r);
}
const cacheN = (sw.CACHE.match(/v(\d+)$/) || [])[1];
/* 註冊網址固定用 sw.js（不帶版號，否則每次更新會裝兩次、頁面重新整理兩次）；
   index.html 的 rt-sw-reloaded-N（新版就緒時重新整理一次的記號）要跟 CACHE 版號一樣 */
if (/sw\.js\?v=/.test(html)) problems.push('index.html 註冊 service worker 請用固定的 sw.js，不要加 ?v=');
const relN = (html.match(/rt-sw-reloaded-(\d+)/) || [])[1];
if (cacheN && relN && cacheN !== relN) problems.push(`版號不一致：sw.js 是 ${sw.CACHE}，index.html 的 rt-sw-reloaded 是 ${relN}`);
const dup = list.filter((u, i) => list.indexOf(u) !== i);
if (dup.length) problems.push('清單裡有重複：' + [...new Set(dup)].join(', '));

if (problems.length) {
  console.error('離線快取檢查發現 ' + problems.length + ' 個問題：\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`離線快取檢查通過：${sw.CACHE}，共 ${list.length} 個檔案，首頁引用 ${new Set(refs).size} 個都有快取。`);
