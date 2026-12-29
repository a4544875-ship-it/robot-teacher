#!/usr/bin/env python3
"""把粉圓常用字（tools/fonts/huninn-core-src.woff2）切成 5 個 unicode-range 小包到 assets/fonts/hn/。
第 1 包 = 封面、選角色、密碼、大廳會用到的字（tools/fonts/first-screen-chars.txt）＋英數標點，會預先載入；
其餘依「在程式裡出現的次數」由多到少分包，畫面用到才下載。
跑完會把 index.html 裡 Huninn 的 @font-face 換成新的 unicode-range。新增大量中文字或改了封面文字時重跑。"""
import collections, glob, hashlib, os, re
from fontTools.ttLib import TTFont
from fontTools import subset
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SRC = 'tools/fonts/huninn-core-src.woff2'
cmap = set(TTFont(SRC).getBestCmap().keys())
first = set(ord(c) for c in open('tools/fonts/first-screen-chars.txt', encoding='utf8').read())
cnt = collections.Counter()
for f in ['index.html'] + glob.glob('assets/**/*.js', recursive=True):
    try:
        t = open(f, encoding='utf8', errors='ignore').read()
    except Exception:
        continue
    for ch in t:
        o = ord(ch)
        if o in cmap:
            cnt[o] += 1
s1 = (first & cmap) | set(o for o in cmap if o < 0x3000)
rest = sorted([o for o in cmap if o not in s1], key=lambda o: (-cnt[o], o))
chunks, i = [sorted(s1)], 0
for n in (500, 600, 700):
    chunks.append(sorted(rest[i:i + n])); i += n
chunks.append(sorted(rest[i:]))

def rng(cps):
    out, a = [], cps[0]; b = a
    for c in cps[1:]:
        if c == b + 1: b = c
        else: out.append((a, b)); a = b = c
    out.append((a, b))
    return ','.join('U+%X' % a if a == b else 'U+%X-%X' % (a, b) for a, b in out)

os.makedirs('assets/fonts/hn', exist_ok=True)
css, vers = [], []
for k, ch in enumerate(chunks):
    opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']; opt.notdef_outline = True; opt.name_IDs = ['*']
    f = TTFont(SRC); s = subset.Subsetter(opt); s.populate(unicodes=ch); s.subset(f); f.flavor = 'woff2'
    p = 'assets/fonts/hn/h%d.woff2' % k; f.save(p)
    hv = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]; vers.append(hv)
    print('h%d：%d 字，%d KB（v=%s）' % (k, len(ch), os.path.getsize(p) // 1024, hv))
    css.append('@font-face{font-family:"Huninn";src:url(assets/fonts/hn/h%d.woff2?v=%s) format("woff2");font-display:swap;unicode-range:%s}' % (k, hv, rng(ch)))
html = open('index.html', encoding='utf8').read()
html2 = re.sub(r'(@font-face\{font-family:"Huninn";src:url\(assets/fonts/hn/h\d\.woff2\?v=[0-9a-z]+\)[^}]*\})+', ''.join(css), html, count=1)
html2 = re.sub(r'assets/fonts/hn/h0\.woff2\?v=[0-9a-z]+" as="font"', 'assets/fonts/hn/h0.woff2?v=%s" as="font"' % vers[0], html2)
sw = open('sw.js', encoding='utf8').read()
for k, hv in enumerate(vers):
    sw = re.sub(r'assets/fonts/hn/h%d\.woff2\?v=[0-9a-z]+' % k, 'assets/fonts/hn/h%d.woff2?v=%s' % (k, hv), sw)
open('sw.js', 'w', encoding='utf8').write(sw)
assert html2 != html or ''.join(css) in html, '找不到 Huninn 的 @font-face'
open('index.html', 'w', encoding='utf8').write(html2)
print('index.html、sw.js 已更新（版號＝內容雜湊）。記得升 sw.js 的 CACHE 並跑 tools/build-artifact.py')
