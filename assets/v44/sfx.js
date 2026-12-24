/* ========== 奇蹟知識島 v44：全站共用音效包 ==========
   用 ZzFX 即時產生音效（Frank Force，MIT 授權，https://github.com/KilledByAPixel/ZzFX，授權全文 assets/v43/LICENSE-ZzFX.txt），沒有音檔。
   index.html 的 sfx() 會優先用這裡的聲音；這個檔還沒載入或瀏覽器不支援時，退回原本的簡單音效。
   RTSfx.init(取得 AudioContext 的函式, 是否靜音的函式)；RTSfx.play(名稱, 音高倍率, 延遲秒數) 播成功回傳 true。 */
(function(){
'use strict';
var zzfxR=32000,zzfxV=.3;
var zzfxG=(q=1,k=.05,c=220,e=0,t=0,u=.1,r=0,F=1,v=0,z=0,w=0,A=0,l=0,B=0,x=0,G=0,d=0,y=1,m=0,C=0)=>{let b=2*Math.PI,H=v*=500*b/zzfxR**2,I=(0<x?1:-1)*b/4,D=c*=(1+2*k*Math.random()-k)*b/zzfxR,Z=[],g=0,E=0,a=0,n=1,J=0,K=0,f=0,p,h;e=99+zzfxR*e;m*=zzfxR;t*=zzfxR;u*=zzfxR;d*=zzfxR;z*=500*b/zzfxR**3;x*=b/zzfxR;w*=b/zzfxR;A*=zzfxR;l=zzfxR*l|0;for(h=e+m+t+u+d|0;a<h;Z[a++]=f)++K%(100*G|0)||(f=r?1<r?2<r?3<r?Math.sin((g%b)**3):Math.max(Math.min(Math.tan(g),1),-1):1-(2*g/b%2+2)%2:1-4*Math.abs(Math.round(g/b)-g/b):Math.sin(g),f=(l?1-C+C*Math.sin(2*Math.PI*a/l):1)*(0<f?1:-1)*Math.abs(f)**F*q*zzfxV*(a<e?a/e:a<e+m?1-(a-e)/m*(1-y):a<e+m+t?y:a<h-d?(h-a-d)/u*y:0),f=d?f/2+(d>a?0:(a<h-d?1:(h-a)/d)*Z[a-d|0]/2):f),p=(c+=v+=z)*Math.sin(E*x-I),g+=p-p*B*(1-1E9*(Math.sin(a)+1)%2),E+=p-p*B*(1-1E9*(Math.sin(a)**2+1)%2),n&&++n>A&&(c+=w,D+=w,n=0),!l||++J%l||(c=D,v=H,n=n||1);return Z};;
/* 音色：音量, 隨機, 頻率, 起音, 持續, 釋放, 波形, 波形曲線, 滑音, 滑音變化, 跳音, 跳音時間, 重複, 雜訊, 調變, 位元, 延遲, 持續音量, 衰減 */
var FX={
  tap:[.35,0,620,.004,.01,.05,1,2,,,,,,,,,,.5],          /* 按鈕：輕輕的「啵」 */
  ok:[.5,0,660,.01,.07,.28,1,1.5,,,220,.07,,,,,,.8],     /* 答對：叮咚（音高往上跳） */
  star:[.3,0,1320,,.04,.25,,1.5,,,330,.05,.05,,,,,.7],    /* 連擊加碼：亮晶晶 */
  no:[.4,0,247,.01,.08,.22,1,1.5,-3,,,,,,,,,.6],          /* 答錯：柔和的「咚」 */
  pop:[.42,.05,520,,.02,.1,1,2,18,,,,,,,,,.5],            /* 小獎勵、出現 */
  bell:[.45,0,523,.01,.1,.32,1,1,,,,,,,,,,.7]             /* 過關小樂句用的鈴聲 */
};
var buf={},getX=null,isMuted=function(){return false};
function ctx(){try{return getX&&getX()}catch(e){return null}}
function play(n,rate,delay){var X=ctx();if(!X||isMuted()||!FX[n])return false;
  try{if(X.state!=='running')X.resume();if(!buf[n]){var d=zzfxG.apply(null,FX[n]),b=X.createBuffer(1,d.length,zzfxR),c=b.getChannelData(0);for(var i=0;i<d.length;i++)c[i]=d[i]||0;buf[n]=b}
    var s=X.createBufferSource(),g=X.createGain();g.gain.value=1.6;s.buffer=buf[n];s.playbackRate.value=rate||1;s.connect(g);g.connect(X.destination);s.start(X.currentTime+(delay||0));return true}catch(e){return false}}
window.RTSfx={init:function(gx,mf){getX=gx;if(mf)isMuted=mf},play:play,
  win:function(){if(!ctx()||isMuted())return false;[1,1.26,1.5,2].forEach(function(r,i){play('bell',r,i*.13)});return true}};
})();
