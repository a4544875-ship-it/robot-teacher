/* 奇蹟知識島 v4.0 — versioned, atomic offline assets; Firebase stays uncached. */
const CACHE='robot-teacher-v157';
const HABITAT_V2=["assets/habitat-v2/map-cloud.webp","assets/habitat-v2/map-moon.webp","assets/habitat-v2/map-autumn.webp","assets/habitat-v2/map-snow.webp","assets/habitat-v2/map-beach.webp","assets/habitat-v2/world-sky.webp","assets/habitat-v2/reward-mag2.webp","assets/habitat-v2/reward-ckt2.webp","assets/habitat-v2/reward-moon2.webp","assets/habitat-v2/reward-eco2.webp","assets/habitat-v2/reward-wx2.webp","assets/habitat-v2/reward-temp.webp","assets/habitat-v2/reward-pond.webp","assets/habitat-v2/reward-flow.webp","assets/habitat-v2/reward-sun.webp","assets/habitat-v2/reward-time.webp"];
const HABITAT=["assets/habitat/blossom-tree.webp","assets/habitat/cottage.webp","assets/habitat/flowers.webp","assets/habitat/fountain.webp","assets/habitat/fruit-tree.webp","assets/habitat/garden-map.webp","assets/habitat/gazebo.webp","assets/habitat/guardian.webp","assets/habitat/lamp.webp","assets/habitat/pond.webp","assets/habitat/rabbit.webp","assets/habitat/scene.css?v=1.2.0","assets/habitat/scene.js?v=1.2.0","assets/habitat/school.webp","assets/habitat/shop.webp","assets/habitat/sunflower.webp","assets/habitat/town-map.webp","assets/habitat/treehouse.webp","assets/habitat/windmill-body.webp","assets/habitat/windmill-rotor.webp"];
const CORE=["assets/rt-audio-fix.js?v=2.0.0", "assets/v44/sfx.js?v=1.0.0", "assets/v46/visit-cat.webp", "assets/v46/visit-dog.webp", "assets/v46/visit-duck.webp", "assets/v46/visit-turtle.webp", "assets/v46/visit-snail.webp", "assets/v46/visit-fox.webp", "assets/v46/visit-panda.webp", "assets/v46/visit-owl.webp", "assets/v46/visit-firefly.webp", "assets/v46/visit-magpie.webp", "assets/v46/visit-leopardcat.webp", "assets/v46/visit-bear.webp", "assets/v45/scia-map-kitchen.webp", "assets/v45/register.webp", "assets/v45/cny.js?v=1.1.0", "assets/v43/td.js?v=1.5.0", "assets/v43/td-audio.js?v=1.4.0", "assets/v43/cover-td.webp", "assets/v8/family.js?v=8.4.0", "assets/v9/lab.js?v=23.1.0", "assets/v9/lab-bank.js?v=9.2.0", "assets/v9/lab-bank-g2.js?v=9.2.0", "assets/v9/lab-bank-g4.js?v=9.2.0", "assets/v9/lab-studio.js?v=23.0.0", "assets/v9/lab.css?v=9.1.0", "assets/v9/art/aquatic.webp","assets/v9/art/circuit.webp","assets/v9/art/ecology.webp","assets/v9/art/magnet.webp","assets/v9/art/moon.webp","assets/v9/art/research-island.webp","assets/v9/art/reward-ckt2.svg","assets/v9/art/reward-eco2.svg","assets/v9/art/reward-flow.svg","assets/v9/art/reward-mag2.svg","assets/v9/art/reward-moon2.svg","assets/v9/art/reward-pond.svg","assets/v9/art/reward-sun.svg","assets/v9/art/reward-temp.svg","assets/v9/art/reward-time.svg","assets/v9/art/reward-wx2.svg","assets/v9/art/sun.webp","assets/v9/art/temperature.webp","assets/v9/art/time.webp","assets/v9/art/water.webp","assets/v9/art/weather.webp", "assets/v8/family.css?v=8.4.0", "assets/velocity-v4.js?v=47.1.0", "assets/math-v4.js?v=23.1.0", "assets/v10/progress.js?v=16.7.0", "assets/v11/esk.js?v=11.2.0", "assets/v12/tutor.js?v=12.1.0", "assets/v13/parent.js?v=16.5.0", "assets/v14/care.js?v=14.1.0", "assets/v15/social.js?v=27.7.0", "assets/v15/adv.js?v=47.1.0", "assets/v15/town.js?v=41.0.0", "assets/v16/expert-sci.js?v=16.3.0", "assets/v16/expert-soc.js?v=16.3.0", "assets/v16/expert-en.js?v=16.3.0", "assets/v17/cover.js?v=17.0.0", "assets/v18/gate.js?v=18.5.0", "assets/v18/av/adv.webp", "assets/v18/av/archer.webp", "assets/v18/av/astro.webp", "assets/v18/av/black.webp", "assets/v18/av/blue.webp", "assets/v18/av/cat.webp", "assets/v18/av/horn.webp", "assets/v18/av/knight.webp", "assets/v18/av/ninja.webp", "assets/v18/av/pirate.webp", "assets/v18/av/prince.webp", "assets/v18/av/red.webp", "assets/v18/av/star.webp", "assets/v18/av/tech.webp", "assets/v18/av/wizard.webp", "assets/v17/cover/bg.webp", "assets/v17/cover/rainbow.webp", "assets/v17/cover/star.webp", "assets/v17/cover/ship.webp", "assets/v17/cover/isle.webp", "assets/v17/cover/crown.webp", "assets/v17/cover/abc.webp", "assets/v17/cover/btn.webp", "assets/v17/cover/rocket.webp", "assets/v17/cover/title-mask.webp", "assets/expansion-v4.css?v=4.1.0", "assets/v4/boss-dragon.webp", "assets/v4/car-aero.webp", "assets/v4/car-nova.webp", "assets/v4/car-rally.webp", "assets/v4/cover-kart.webp", "assets/v4/cover-mbingo.webp", "assets/v4/cover-mbond.webp", "assets/v4/cover-mboss.webp", "assets/v4/cover-mcmp.webp", "assets/v4/cover-meteor.webp", "assets/v4/cover-msnake.webp", "assets/v4/cover-ttab.webp", "assets/v4/cover-v2clock.webp", "assets/v4/cover-v2fraction.webp"].concat(['./','index.html','manifest.webmanifest','castle-192.png','assets/island-v2.css','assets/english-premium-v3.css',
  ...['adventure-island','adventure-diner','adventure-tower','adventure-shoot'].map(n=>'assets/'+n+'.webp'),
  ...['cat','dog','pig','fish','bird','cow','duck','bee','egg','cake','book','bag','hat','car','ball','cup'].map(n=>'assets/word-'+n+'.webp'),
  ...['sky','kitchen','clock','moon','meadow','sound','owl','fox','robot','frog'].map(n=>'assets/'+n+'.webp')]);
CORE.push('assets/mobile-magic/theme.css?v=4.4.0','assets/mobile-magic/ui.js?v=4.4.0','assets/mobile-magic/sky-mobile.webp',
  'assets/mobile-magic/island-en.webp','assets/mobile-magic/island-math.webp','assets/mobile-magic/island-sci.webp','assets/mobile-magic/island-soc.webp','assets/mobile-magic/scene-dragon.webp','assets/mobile-magic/castle-surround.webp','assets/mobile-magic/crest.webp','assets/mobile-magic/wizard-preview.webp','assets/mobile-magic/garden-entry.webp','assets/mobile-magic/town-entry.webp','assets/mobile-magic/quest-scroll.webp');
CORE.push('assets/v15/adv-premium.css?v=1.1.0');
CORE.push('assets/v35/diner.css?v=35.0.0','assets/v35/diner-learning.js?v=35.0.0','assets/v36/circuit.js?v=36.0.0','assets/v36/circuit.css?v=36.0.0');
CORE.push('assets/v21/music.js?v=21.0.0');
CORE.push('assets/community/ui.css?v=1.0.0');
CORE.push('assets/word-island-v4.css?v=4.1.0');
CORE.push('assets/fonts/hn/h0.woff2?v=d21251ca','assets/fonts/hn/h1.woff2?v=4de39215','assets/fonts/hn/h2.woff2?v=32114d4f','assets/fonts/hn/h3.woff2?v=b4c63d79','assets/fonts/hn/h4.woff2?v=f28b6062');
CORE.push('assets/island-v2.css?v=2.4.0','assets/english-premium-v3.css?v=3.0.0');
CORE.push('assets/polish/experience.css?v=1.2.0','assets/polish/experience.js?v=1.2.0','assets/polish/learning-book.webp','assets/v18/av/stargirl.webp');
CORE.push('assets/v23/adventure.js?v=23.0.0','assets/v23/questions.js?v=23.0.0','assets/v23/adventure.css?v=23.0.0','assets/v23/wind-meadow.webp','assets/v23/wind-rotor.webp');
CORE.push("assets/v24/assets/desert-cover.webp","assets/v24/assets/forest-station-cover.webp","assets/v24/assets/LICENSE-three.txt","assets/v24/assets/snow-cover.webp","assets/v24/assets/starlight-cover.webp","assets/v24/assets/three-r128.min.js?v=24.0.0","assets/v24/avatars.js?v=41.0.0","assets/v47/models.js?v=47.1.0","assets/v47/gltf-loader.min.js?v=47.1.0","assets/v47/meshopt_decoder.js?v=47.1.0","assets/v24/core.js?v=24.0.1","assets/v24/game.js?v=47.2.1","assets/v24/layout.js?v=41.1.0","assets/v24/index.html","assets/v24/map.css?v=24.0.0","assets/v24/style.css?v=24.0.3");
CORE.push('assets/v25/english.js?v=47.0.0','assets/v25/english.css?v=25.0.0','assets/v25/carnival.css?v=25.0.0','assets/v25/carnival-wide.webp','assets/v25/carnival-portrait.webp');
CORE.push('assets/v26/science-core.js?v=26.0.0','assets/v26/science.js?v=36.0.0','assets/v26/science.css?v=26.0.0','assets/v26/research-hall.webp','assets/v26/emperor-penguin.webp','assets/v26/tomato-anatomy.webp');
const SCIENCE26_OBJECTS=["assets/img/scio-clip-529ff6d83f.webp","assets/img/scio-nail-67e6b6902e.webp","assets/img/scio-alcan-70c739a647.webp","assets/img/scio-foil-cbc4e0cf10.webp","assets/img/scio-wspoon-906e984f6c.webp","assets/img/scio-ruler-7973e987f1.webp","assets/img/scio-eraser-2dc18c1243.webp","assets/img/scio-paper-c37ec611d1.webp","assets/img/scio-battery-3396699659.webp","assets/img/scio-bulb0-1cc610c497.webp","assets/img/scio-bulb1-c91752680c.webp","assets/img/scio-swon-0cd5bb7026.webp","assets/img/scio-swoff-e293a85c6d.webp","assets/img/scio-ice-b7ab78c184.webp","assets/img/scio-cupw-582b0ccdc9.webp","assets/img/scio-shirt-5b187c332f.webp","assets/img/scio-seed-be9db2fcce.webp","assets/img/scio-st0-d39c031c61.webp","assets/img/scio-st1-eeac2724e0.webp","assets/img/scio-st2-d1dc55d37a.webp","assets/img/scio-st3-151c340f27.webp","assets/img/scio-st4-363ae15425.webp","assets/img/scio-wilt-0089daeb50.webp","assets/img/scio-lion-ef025aee9c.webp","assets/img/scio-frog-af3ff9e542.webp","assets/img/scia-st_mag-0e349eb4e1.webp","assets/img/scia-st_circ-d0cdafbe3f.webp","assets/img/scia-st_water-9ed309adcd.webp","assets/img/scia-st_plant-69df9aa3fd.webp","assets/img/scia-st_animal-479878468a.webp","assets/img/soc-ii_chicken-197fdd2e52.webp"];
SCIENCE26_OBJECTS.forEach(function(url){if(CORE.indexOf(url)<0)CORE.push(url)});
const GUARDIAN27_ART=["assets/img/tn-pp_boy_f-9958a4a920.webp","assets/img/tn-pp_girl_f-c2ad86faa6.webp","assets/img/tn-pp_mom_f-0b35395f03.webp","assets/img/tn-pp_grandpa_f-8cb4b4fd4c.webp","assets/img/soc-ex_tea-bfa4aa6b29.webp","assets/img/soc-i_tangyuan-ba85e9dcff.webp","assets/img/soc-l_paint-6896f40a66.webp","assets/img/soc-l_flute-491931aaa1.webp","assets/img/soc-ex_story-9b940475d2.webp","assets/img/soc-l_ball-96caff3103.webp","assets/img/soc-k_trash-c9db75e502.webp","assets/img/tn-stage-1d493dd2a8.webp","assets/img/tn-recycle-5f91633a4b.webp"];
GUARDIAN27_ART.forEach(function(url){if(CORE.indexOf(url)<0)CORE.push(url)});
CORE.push('games/lion-community/index.html','games/lion-community/index.html?v=31.0.0','assets/v29/community-core.js?v=31.0.0','assets/v29/community-game.js?v=31.0.0','assets/v30/community-nav.js?v=31.0.0','assets/v30/lion-actor.js?v=31.0.0','assets/v31/community-host.js?v=31.0.0','assets/v29/book.webp','assets/v29/community-world.webp','assets/v29/library.webp','assets/v29/mist-monster.webp','assets/v29/parcel.webp','assets/v29/park-pavilion.webp','assets/v29/post-office.webp','assets/v29/repair-kit.webp','assets/v30/lion-back.webp','assets/v30/lion-front.webp','assets/v30/lion-side.webp');
const IMG_CACHE='rt-img-1',MODEL_CACHE='rt-model-47-1';
const STATIC_HOSTS=['cdnjs.cloudflare.com','www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
CORE.push('assets/v36/explorations.js?v=36.1.0','games/bubble-explore/index.html','games/community-explore/index.html','assets/v33/game.js?v=36.1.0','assets/v33/mission-ui.js?v=36.1.0','assets/v33/missions.css?v=36.1.0','assets/v33/missions.js?v=36.1.0','assets/v34/bubble-core.js?v=36.1.0','assets/v34/bubble.css?v=36.1.0','assets/v34/bubble.js?v=36.1.0');
CORE.push('assets/v38/lion-polish.css?v=38.0.0');
CORE.push('assets/v39/island-path.webp?v=39.0.0','assets/v39/island-grass.webp?v=39.0.0','assets/v39/island-cliff.webp?v=39.0.0');
CORE.push('assets/v41/frame-budget.js?v=41.0.0','assets/v41/play.css?v=41.2.0','assets/v41/word-island.css?v=41.1.0');
/* 安裝新版（v157）：只下載真的有改的檔案。
   - 網址有版號（?v=）或檔名有內容雜湊：沒改名就是沒改，直接從舊快取複製。
   - 其他檔案：帶著舊版的 ETag／Last-Modified 問伺服器，回 304（沒改）就沿用舊的。
   - 首頁一律抓最新。任何一個檔案抓不到就整個放棄這次安裝，舊版照常使用，不會半套更新。 */
const VERSIONED=/[?&]v=|-[0-9a-f]{10}\.[a-z0-9]+(\?|$)/i;
async function oldHit(url,olds){for(const c of olds){const r=await c.match(url);if(r)return r}return null}
async function getFresh(url){let last;for(let i=0;i<2;i++){try{const r=await fetch(url,{cache:'no-store'});if(r.ok)return r;last=new Error(r.status+' '+url)}catch(e){last=e}}throw last}
async function installOne(cache,url,olds){
  const page=url==='index.html'||url===''||url==='./'||/\.html(\?|$)/.test(url);
  const prev=page?null:await oldHit(url,olds);
  if(prev&&VERSIONED.test(url)){await cache.put(url,prev.clone());return 'reuse'}
  if(prev){const h={},et=prev.headers.get('ETag'),lm=prev.headers.get('Last-Modified');if(et)h['If-None-Match']=et;if(lm)h['If-Modified-Since']=lm;
    if(et||lm){try{const r=await fetch(url,{cache:'no-store',headers:h});if(r.status===304){await cache.put(url,prev.clone());return 'same'}if(r.ok){await cache.put(url,r);return 'new'}}catch(e){}}}
  if(url===''||url==='./'){const r=await (self.__idx||(self.__idx=getFresh('index.html')));await cache.put(url,r.clone());return 'reuse'}
  if(url==='index.html'){const r=await (self.__idx||(self.__idx=getFresh('index.html')));await cache.put(url,r.clone());return 'new'}
  await cache.put(url,await getFresh(url));return 'new'}
self.addEventListener('install',event=>{
  self.__idx=null;
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE),keys=await caches.keys();
    const olds=await Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith('robot-teacher-')||k===IMG_CACHE)).map(k=>caches.open(k)));
    const list=[...new Set(CORE.concat(HABITAT,HABITAT_V2))],stat={reuse:0,same:0,new:0};let i=0;
    async function worker(){while(i<list.length){const u=list[i++];stat[await installOne(cache,u,olds)]++}}
    await Promise.all([1,2,3,4,5,6].map(worker));
    self.__installStat=stat;
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('robot-teacher-')&&k!==CACHE)||(k.startsWith('rt-model-')&&k!==MODEL_CACHE)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url),same=url.origin===self.location.origin;
  const page=same&&(req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('index.html'));
  if(page){
    /* 頁面：先用快取立刻打開，同時在背景抓新版存起來（下次打開就是新版）。
       每次上線都會升 CACHE 版號，新的 sw.js 啟用後會自動重新整理一次，所以改版還是馬上看得到。 */
    const cachePageKey=url.pathname.endsWith('/assets/v24/index.html')?url.origin+url.pathname:req;
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE),hit=await cache.match(cachePageKey);
      const net=fetch(req,{cache:'no-store'}).then(async res=>{if(!res.ok)throw new Error('page unavailable');await cache.put(cachePageKey,res.clone());return res});
      if(hit){event.waitUntil(net.catch(()=>{}));return hit}
      try{return await net}catch(e){return await cache.match('index.html')||Response.error()}
    })());return;
  }
  if(same&&/\/assets\/v47\/[^/]+\.glb$/.test(url.pathname)){
    /* 3D 模型：玩到哪一款才下載，下載後長期保存；網址帶版號，改版模型才會重新下載 */
    event.respondWith((async()=>{const cache=await caches.open(MODEL_CACHE),hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res})());return;
  }
  if(same&&url.pathname.indexOf('/assets/img/')>=0){
    /* 圖片檔名含內容雜湊，內容不會變：放在獨立的長期快取，改版也不用重新下載 */
    event.respondWith((async()=>{const cache=await caches.open(IMG_CACHE),hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res})());return;
  }
  if(same){
    event.respondWith((async()=>{const cache=await caches.open(CACHE),hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res})());return;
  }
  if(STATIC_HOSTS.includes(url.hostname)){
    const network=fetch(req).then(async res=>{if(res.ok||res.type==='opaque'){const cache=await caches.open(CACHE);await cache.put(req,res.clone())}return res});
    event.waitUntil(network.catch(()=>{}));
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req))||network));
  }
});
