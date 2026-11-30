const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'sw.js'),'utf8'),cache=vm.runInNewContext(source+';CORE.concat(HABITAT,HABITAT_V2)',{self:{addEventListener(){}}});
for(const url of cache){if(/^https?:/.test(url))continue;assert.ok(fs.existsSync(path.join(root,url.split('?')[0])),'Missing offline asset '+url)}
const page=fs.readFileSync(path.join(root,'games/lion-community/index.html'),'utf8');assert.ok(page.includes('<base href="../../">'));
for(const m of page.matchAll(/src="(assets\/[^\"]+)"/g))assert.ok(cache.includes(m[1]),'Missing game precache '+m[1]);assert.ok(cache.includes('games/lion-community/index.html?v=31.0.0'));
const main=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const u of ['assets/v29/community-core.js?v=31.0.0','assets/v31/community-host.js?v=31.0.0','assets/v15/adv.js?v=31.0.0'])assert.ok(main.includes(u)&&cache.includes(u));
console.log('PASS: '+cache.length+' cache URLs exist; production entry and versioned scene are precached.');
