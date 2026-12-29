# 奇蹟知識島（robot-teacher）— Claude Code 工作說明

給小學生用的學習網頁遊戲（孩子帳號 id：`de` 三年級、`ren` 二年級）。
一律用繁體中文回覆。

## 部署方式
- 正式站：GitHub Pages，`master` 分支 → https://a4544875-ship-it.github.io/robot-teacher/
- 單檔版：`robot-teacher.html` 由 `python3 tools/build-artifact.py` 產生，**不要手改**。
- 改了 `index.html` 或 `assets/` 之後：
  1. `?v=` 查詢字串要升版（index.html 與 sw.js 兩邊）。
  2. `sw.js` 的 `const CACHE='robot-teacher-vN'` 要 +1，index.html 的 `rt-sw-reloaded-N` 跟著改成同一個數字；新增的檔案要加進 `CORE`。註冊網址固定是 `sw.js`（不要加 `?v=`，否則每次更新會重新整理兩次）。
  3. 重新跑 `tools/build-artifact.py`，連同 `robot-teacher.html` 一起 commit。
- 先開分支、推分支，確認沒問題再 `--ff-only` 合進 master。上正式站前先問 專案擁有者（他常會直接說「直接上」）。

## 一定要遵守
- 開工前先 `git fetch` 並以最新 `origin/master` 為基礎。專案擁有者 會自己在 GitHub 或其他對話改東西，**不可覆蓋他的修改**。
- 不要把任何 API key 寫進程式碼，也不要向他索取。
- 不要自己去 Firebase console 改 Firestore／RTDB 規則。
- 不要在正式站猜或輸入家長 PIN。
- 孩子的學習資料只有明確要求時才動。
- 不要抄競品（例如 JOJO）的設計。
- `*-source.js` 是給 `tools/sync-*.py` 用的來源檔，改遊戲時兩邊要同步，否則下次 sync 會被蓋回去。

## 架構速覽
- `index.html`：主程式，約 6,300 行，內嵌 JS 約 620 KB、CSS 約 150 KB。內嵌程式不是全域，外部模組透過橋接取得：`window.__town`、`GateV18.init({...})`、`window.Music` 等。
- `assets/vNN/`：依版本分資料夾的模組（v8 家庭、v9 實驗室、v10 進度、v13 家長、v15 社會／小鎮／小石獅、v16 高階題庫、v17 封面、v18 帳號門、v21 音樂、v23–v41 各遊戲）。
- 另有 專案擁有者 自己加的：`mobile-magic/`、`habitat*/`、`polish/`、`community/`、`word-island-v4*`、`english-premium-v3*`、`island-v2*`。
- `sw.js`：離線快取。
- 測試：`python3 -m http.server 8765` 後用 Playwright。登入流程：點 `#cvGo` → `.g18card[data-id="de"]` → 用 `#g18pad [data-k]` 輸入 PIN 兩次（中間停約 450ms）。

## 優化待辦
已完成（第一階段，CACHE v135）：重建單檔版、sw.js 補快取、刪除夜市（v27、v28）、刪除 4 張重複頭像、加 Lighthouse CI（`.github/workflows/lighthouse.yml`，只警告不擋）。

已完成（第二階段，CACHE v136）：外部程式移到畫面內容之後、程式載完前先顯示封面圖（`#gate.boot:empty`）、Firebase 背景載入（`window.__rtFbReady`）、`assets/art` 改存真正的 webp、`tools/check-sw.cjs` 與 `.github/workflows/check.yml` 自動檢查。Claude Artifact（機器人老師）已改成連到 GitHub 網站的入口頁，不再同步整個遊戲。

已完成（v138～v139）：數學打魔王移除（hide:1、不進今日任務、排行榜不列隱藏遊戲）、刪除 30 個沒用到的圖、小石獅未解鎖區「試玩一次」（adv.js `PREVIEW`）、數學新冒險「測量工坊」（`island-v2-source.js` 的 `v2measure`）、自然站試玩（`Store.sandbox()` 沙盒，回地圖／換分頁就丟掉）。

注意：`island-v2-source.js`、`english-premium-v3-source.js` 用 `tools/sync-adventure-sources.py` 同步進 index.html，改之前先確認兩邊一致。萬聖節 `assets/v8/hw-*.svg` 是動態組檔名，看起來沒引用也不能刪。

已完成（v140～v141）：單字圖／萬聖節圖改成閒置時預載；中文字型粉圓改自己放（`assets/fonts/huninn-core.woff2` 是遊戲用到的字，`huninn-ext.woff2` 用到才載；新增大量中文字時要重做 core，否則那些字會載 ext）；首頁 31 張圖 WebP q80 重新壓縮。Lighthouse 0.59、196 個請求。

已完成（分支，尚未上 master）：`games-v142` 數字魔法磚（v2bricks）、複習寶箱（`PGX.dueReview`／`rvAnswer`）、連擊手感（FEEL）；`td-v143`（疊在 v142 上）魔法城堡保衛戰：`assets/v43/td.js` 第一次玩才載入，題目由 `OB.tdQ(sub)` 提供，遊戲 id `td_e`、`td_m`、`td_s`（自然樂園的卡片在地圖下方另外插入）。

已完成（feat-v146）：城堡保衛戰社會版（`td_so`，題目來自 `SOCX.tdPool`）、今日城堡挑戰（`k.tdd`）、流星魔法；英文新冒險「字母魔法學院」（`v2phonics`）、數學「魔法星餐廳收銀台」（`v2cash`，錢幣圖放 `window.__cashImg`）、自然「魔法廚房實驗室」（`v2kitchen`，器材圖放 `window.__labImg`）；全站音效包 `assets/v44/sfx.js`（ZzFX）；新年活動 `assets/v45/cny.js`（2027/1/30～2/20，網址加 `?cnytest` 測試，資料 `k.cny`）；高手關題庫改成用到才載入（`needExpert`）。新圖已接上（art-v147，`assets/v45/`）：城堡三張地圖（一般模式隨機、今日挑戰依日期）、流星圖、新年期間魔王換年獸；錢幣與收銀機；廚房實驗室改成自然地圖下方的延伸島（`.sxmap2`）＋站內背景與器材圖；字母學院與收銀台封面；花園魔法裝飾 `kpot`、`cnylantern`、`cnylion`、`cnytree`（`gdMagic`）。

已完成（分支 opt-v157，尚未上 master）：
- sw.js 安裝改成「只下載有改的檔案」：網址有 `?v=` 或檔名有 10 碼雜湊、而且舊快取有的直接沿用，其他用 If-None-Match／If-Modified-Since 問伺服器（304 就沿用）。**所以改了檔案內容一定要升 `?v=` 或換雜湊檔名**，否則舊快取會被沿用。
- 中文字型切成 5 包 `assets/fonts/hn/h0..h4-<雜湊>.woff2`（unicode-range），首屏只載 h0。新增大量中文字後跑 `python3 tools/build-font-slices.py`（來源 `tools/fonts/huninn-core-src.woff2`、首屏字 `tools/fonts/first-screen-chars.txt`），它會自動改 index.html 與 sw.js。
- 封面 `assets/v17/cover/bg.webp` 壓到 143 KB 並 preload；Google 英文字型改成不擋畫面。
- 數學新冒險（island-v2-source.js）：`v2scale` 魔法秤、`v2decimal` 小數果汁吧、`v2circle` 圓形魔法陣、`v2table` 小鎮統計站、`v2calendar` 魔法月曆；二年級自動降難度；12/30 起進今日任務。
- 社會三下改成南一版（social.js 的 MAP 與 v157 搬題區塊）：3b1 居住的地方、3b2 地方生活、3b3 生活理財、3b4 居住地方的地名與故事；移除 3bx。town.js、adv.js（含 v47/lion-source.js 再跑 sync-lion.py）、expert-soc.js 同步改。三上仍是舊單元（孩子已有紀錄，先不動）。
- 補課綱缺口（island-v2-source.js）：數學 `v2story` 應用題偵探、`v2divide` 分糖果工廠、`v2pattern` 規律魔法陣（展開圖 NETS 前 6 個可摺、後 3 個不可摺，已用摺疊模擬驗證）、統計站二年級加分類；自然 `v2force`、`v2earth`、`v2change`（題庫 `SQ`，卡片插在自然地圖下方，跟 td_s 同一段）；英文 `v2talk` 教室對話站（`kind:'hear'` 自動唸）。12/31 起進今日任務。
- 花園：每日天氣 `gwDay()`（晴／雨／彩虹，兄弟同一天相同）、季節 `gwSeason()`；雨天自動澆水一次（`k.wx`）；彩虹日稀有動物較常來；數學花園配種 `fbBreed`（相鄰兩束花每天一次，圖鑑 `k.fb.s`，顏色用 `FB_BASE` 換算 hue-rotate）。

已完成（分支 vocab-v158，CACHE v158）：
- 英文單字對照「臺中市國小常用英文 300 字彙表」補第一批 80 字（WORDS 尾端 v158 區塊，等級 1＝二年級、2＝三年級、3＝四年級），全部列進 NO_PHOTO_WORDS（只用表情符號，不抓維基百科照片）。注意 progress.js 的 NEWW 執行時還會再加 127 字，算字數要兩邊一起算。
- `window.__wSame(a,b)`：同字、同圖、同中文或同義字群（W_SYN：father/dad 等）視為同一個；index 的 `others`／`wUniq`、progress.js 的 `others`、esk.js 挑錯誤選項都用它，避免兩個正確答案或兩個一樣的圖。
- 第二批待做（105 字）：星期、月份、代名詞、疑問詞、介系詞、be 動詞、冠詞與片語（book bag、ice cream 等），適合做成句子／聽力遊戲，不適合圖片題。

接下來：
1. **esbuild 壓縮合併**、**拆分 index.html 內嵌 620 KB JS**、各遊戲 lazy load：大工程，分批做，每批用 Playwright 驗證。
