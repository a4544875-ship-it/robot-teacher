"""Generate an untracked, cloud-disconnected guardian QA fixture from current source."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=(root/'index.html').read_text(encoding='utf-8')
s=s[:s.index('<script>\n// 可安裝')]+s[s.index('<script>/* v14'):]
a=s.index('Store.connect();');b=s.index('renderCover();',a)+len('renderCover();')
fixture="""
renderGameHome();
if(window.GateV18)GateV18.init({KIDS:KIDS,Store:Store,kidOf:kidOf,growOf:growOf,subPts:subPts,scLevel:scLevel,esc:esc,sfx:sfx,confetti:confetti,hashPin:hashPin,enter:enter,renderPin:renderPin,Music:Music,PIC:PIC,gate:gate,setMode:function(m){gateMode=m},getMode:function(){return gateMode}});
var qaArgs=new URLSearchParams(location.search);
Store.mut('de',function(k){k.gr='四';if(!qaArgs.has('keep')){if(k.so)delete k.so.guardian27;k.pts=100;k.byGame={};} });enter('de');gOpen='soc';renderGameHome();
if(qaArgs.has('safe')){var qs=document.createElement('style');qs.textContent='.g27-shell{padding-left:44px!important;padding-right:20px!important;padding-bottom:20px!important}';document.head.appendChild(qs);}
if(qaArgs.has('play'))window.__socialGuardian27.open();
"""
s=s[:a]+fixture+s[b:]
assert 'Store.connect();' not in s and 'firebase-app-compat.js' not in s
(root/'preview-v27.html').write_text(s,encoding='utf-8')
print('Generated isolated preview-v27.html; keep untracked.')
