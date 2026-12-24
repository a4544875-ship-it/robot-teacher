/* ========== 魔法城堡保衛戰 v43：音效與背景音樂 ==========
   聲音全部用程式即時產生，沒有音檔：
   - 音效：ZzFX（Frank Force，MIT 授權，https://github.com/KilledByAPixel/ZzFX，授權全文 LICENSE-ZzFX.txt）
   - 背景音樂：ZzFXM（Keith Clark、Frank Force，MIT 授權，https://github.com/keithclark/ZzFXM，授權全文 LICENSE-ZzFXM.txt）
   下面 zzfxG（產生聲音）與 zzfxM（把樂譜合成成音樂）兩個函式取自上面兩個專案，其餘是這個遊戲自己的音色和曲子。
   用法：TDA.start(是否靜音的函式) → TDA.play('build') 播音效、TDA.music(true/false)、TDA.boss(true) 魔王波加快、TDA.stop()。 */
(function(){
'use strict';
var zzfxR=32000,zzfxV=.3;
var zzfxG=(q=1,k=.05,c=220,e=0,t=0,u=.1,r=0,F=1,v=0,z=0,w=0,A=0,l=0,B=0,x=0,G=0,d=0,y=1,m=0,C=0)=>{let b=2*Math.PI,H=v*=500*b/zzfxR**2,I=(0<x?1:-1)*b/4,D=c*=(1+2*k*Math.random()-k)*b/zzfxR,Z=[],g=0,E=0,a=0,n=1,J=0,K=0,f=0,p,h;e=99+zzfxR*e;m*=zzfxR;t*=zzfxR;u*=zzfxR;d*=zzfxR;z*=500*b/zzfxR**3;x*=b/zzfxR;w*=b/zzfxR;A*=zzfxR;l=zzfxR*l|0;for(h=e+m+t+u+d|0;a<h;Z[a++]=f)++K%(100*G|0)||(f=r?1<r?2<r?3<r?Math.sin((g%b)**3):Math.max(Math.min(Math.tan(g),1),-1):1-(2*g/b%2+2)%2:1-4*Math.abs(Math.round(g/b)-g/b):Math.sin(g),f=(l?1-C+C*Math.sin(2*Math.PI*a/l):1)*(0<f?1:-1)*Math.abs(f)**F*q*zzfxV*(a<e?a/e:a<e+m?1-(a-e)/m*(1-y):a<e+m+t?y:a<h-d?(h-a-d)/u*y:0),f=d?f/2+(d>a?0:(a<h-d?1:(h-a)/d)*Z[a-d|0]/2):f),p=(c+=v+=z)*Math.sin(E*x-I),g+=p-p*B*(1-1E9*(Math.sin(a)+1)%2),E+=p-p*B*(1-1E9*(Math.sin(a)**2+1)%2),n&&++n>A&&(c+=w,D+=w,n=0),!l||++J%l||(c=D,v=H,n=n||1);return Z};
var zzfxM=(instruments, patterns, sequence, BPM = 125) => {
  let instrumentParameters;
  let i;
  let j;
  let k;
  let note;
  let sample;
  let patternChannel;
  let notFirstBeat;
  let stop;
  let instrument;
  let pitch;
  let attenuation;
  let outSampleOffset;
  let isSequenceEnd;
  let sampleOffset = 0;
  let nextSampleOffset;
  let sampleBuffer = [];
  let leftChannelBuffer = [];
  let rightChannelBuffer = [];
  let channelIndex = 0;
  let panning = 0;
  let hasMore = 1;
  let sampleCache = {};
  let beatLength = zzfxR / BPM * 60 >> 2;

  // for each channel in order until there are no more
  for(; hasMore; channelIndex++) {

    // reset current values
    sampleBuffer = [hasMore = notFirstBeat = pitch = outSampleOffset = 0];

    // for each pattern in sequence
    sequence.map((patternIndex, sequenceIndex) => {
      // get pattern for current channel, use empty 1 note pattern if none found
      patternChannel = patterns[patternIndex][channelIndex] || [0, 0, 0];

      // check if there are more channels
      hasMore |= !!patterns[patternIndex][channelIndex];

      // get next offset, use the length of first channel
      nextSampleOffset = outSampleOffset + (patterns[patternIndex][0].length - 2 - !notFirstBeat) * beatLength;
      // for each beat in pattern, plus one extra if end of sequence
      isSequenceEnd = sequenceIndex == sequence.length - 1;
      for (i = 2, k = outSampleOffset; i < patternChannel.length + isSequenceEnd; notFirstBeat = ++i) {

        // <channel-note>
        note = patternChannel[i];

        // stop if end, different instrument or new note
        stop = i == patternChannel.length + isSequenceEnd - 1 && isSequenceEnd ||
            instrument != (patternChannel[0] || 0) | note | 0;

        // fill buffer with samples for previous beat, most cpu intensive part
        for (j = 0; j < beatLength && notFirstBeat;

            // fade off attenuation at end of beat if stopping note, prevents clicking
            j++ > beatLength - 99 && stop ? attenuation += (attenuation < 1) / 99 : 0
        ) {
          // copy sample to stereo buffers with panning
          sample = (1 - attenuation) * sampleBuffer[sampleOffset++] / 2 || 0;
          leftChannelBuffer[k] = (leftChannelBuffer[k] || 0) - sample * panning + sample;
          rightChannelBuffer[k] = (rightChannelBuffer[k++] || 0) + sample * panning + sample;
        }

        // set up for next note
        if (note) {
          // set attenuation
          attenuation = note % 1;
          panning = patternChannel[1] || 0;
          if (note |= 0) {
            // get cached sample
            sampleBuffer = sampleCache[
              [
                instrument = patternChannel[sampleOffset = 0] || 0,
                note
              ]
            ] = sampleCache[[instrument, note]] || (
                // add sample to cache
                instrumentParameters = [...instruments[instrument]],
                instrumentParameters[2] *= 2 ** ((note - 12) / 12),

                // allow negative values to stop notes
                note > 0 ? zzfxG(...instrumentParameters) : []
            );
          }
        }
      }

      // update the sample offset
      outSampleOffset = nextSampleOffset;
    });
  }

  return [leftChannelBuffer, rightChannelBuffer];
};
/* ---- 音效（ZzFX 參數：音量, 隨機, 頻率, 起音, 持續, 釋放, 波形, 波形曲線, 滑音, 滑音變化, 跳音, 跳音時間, 重複, 雜訊, 調變, 位元, 延遲, 持續音量, 衰減, 顫音） ---- */
var FX={
  t1:[.18,.05,1200,,.01,.07,,1.6,-28,,,,,,,,,.5],            /* 字母塔：魔法方塊咻 */
  t2:[.35,.05,180,.01,.03,.12,2,1.5,-10,,,,,.4],              /* 齒輪砲：發射 */
  t3:[.22,.1,520,.01,.02,.1,1,1,9,,,,,,,,,.6],                /* 燒瓶：丟出去 */
  t4:[.4,.1,120,.03,.12,.22,2,2,-2,,,,,.6,18,,,.7],           /* 石獅：吼 */
  t5:[.2,.03,1700,,.02,.12,,2,,,500,.03,,,,,,.6],              /* 冰晶：叮 */
  t6:[.35,.3,700,,.04,.2,4,3,,,,,.04,1.2,,.4,,.5],             /* 雷電：劈哩 */
  boom:[.45,.1,80,.01,.06,.3,4,2,-4,,,,,1.4,,.3,,.55,.08],     /* 爆炸 */
  splash:[.3,.2,320,.01,.04,.18,4,1,,,,,,.7,,,,.5],             /* 毒霧潑開 */
  kill:[.3,.05,500,,.02,.12,1,2,18,,,,,,,,,.5],                 /* 打倒搗蛋怪 */
  hurt:[.5,.1,160,.01,.1,.35,2,2,-8,,,,,.5,,,,.5],              /* 城堡被打 */
  build:[.45,,523,.01,.08,.25,1,1,,,262,.07,,,,,,.8],          /* 蓋塔 */
  up:[.45,,659,.01,.1,.3,1,1,,,330,.05,.05,,,,,.8],            /* 升級 */
  horn:[.4,,196,.06,.28,.3,2,1.4,,,,,,,3,,,.8],                /* 一波開始的號角 */
  boss:[.6,.05,55,.15,.5,.8,2,2,-1,,,,,.6,4,,.12,.6],          /* 魔王出現 */
  summon:[.35,.1,300,.02,.1,.3,3,1,-6,,,,,.3,10,,,.6],         /* 魔王召喚 */
  gem:[.22,,1400,,.03,.12,,1.5,,,700,.03,,,,,,.7],              /* 魔法石入袋 */
  meteor:[.5,.05,900,.05,.35,.4,4,1.5,-6,,,,,1.2,,.2,,.6,.1],      /* 流星落下 */
  tick:[.15,,880,,.01,.04,,1,,,,,,,,,,.5]                        /* 倒數 */
};
var JING={clear:[[523,0],[659,.1],[784,.2],[1047,.32]],win:[[523,0],[659,.12],[784,.24],[1047,.36],[784,.52],[1047,.64],[1319,.8]],lose:[[392,0],[349,.2],[311,.4],[262,.62]]};
var BELL=[.4,,523,.01,.12,.35,1,1,,,,,,,,,,.7];

/* ---- 背景音樂「城堡保衛戰」：C 大調、128 BPM、8 小節一輪（約 30 秒）----
   樂器 0 主旋律、1 低音、2 分解和弦、3 大鼓、4 小鼓、5 鈸；音符 12 = 樂器本身的頻率，每 +1 升半音，0 = 延續 */
var INS=[[.55,0,261.63,.01,.1,.14,1,1.3,,,,,,,,,.04,.65,.05],[.7,0,65.41,.005,.07,.08,1,2,,,,,,,,,,.8,.03],[.16,0,261.63,.004,.02,.06,2,1,,,,,,,,,,.5,.02],
  [.9,0,62,.002,.03,.13,0,2,-6,,,,,,,,,.8,.05],[.32,0,220,.002,.02,.1,4,1,,,,,,1,,,,.4,.06],[.12,0,5000,.001,.005,.035,4,1,,,,,,2,,,,.3]];
var CH={C:[12,16,19,24],G:[7,11,14,19],Am:[9,12,16,21],F:[5,9,12,17],Em:[4,7,11,16],Dm:[2,5,9,14]},RT={C:12,G:19,Am:21,F:17,Em:16,Dm:14};
function bar(ch){var t=CH[ch],r=RT[ch],ar=[],bs=[];for(var i=0;i<16;i++){ar.push(t[[0,1,2,3,2,1,0,1][i%8]]+.55);bs.push(i%4===0?r:i%4===2?r+12:0)}return [ar,bs]}
function drums(fill){var k=[],s=[],h=[];for(var i=0;i<16;i++){k.push(i===0||i===8||(fill&&i===14)?12:0);s.push(i===4||i===12||(fill&&(i===13||i===15))?12:0);h.push(i%2===0?12.4:0)}return [k,s,h]}
function pat(c1,c2,m1,m2,fill){var a=bar(c1),b=bar(c2),d1=drums(0),d2=drums(fill);
  return [[0,0].concat(m1,m2),[1,0].concat(a[1],b[1]),[2,.3].concat(a[0],b[0]),[3,0].concat(d1[0],d2[0]),[4,0].concat(d1[1],d2[1]),[5,-.3].concat(d1[2],d2[2])]}
var _=0,PATS=[
  pat('C','G',[24,_,_,_,28,_,_,_,31,_,_,_,28,_,26,_],[26,_,_,_,23,_,_,_,19,_,_,_,_,_,_,_]),
  pat('Am','F',[21,_,24,_,28,_,_,_,26,_,24,_,21,_,_,_],[17,_,21,_,24,_,_,_,26,_,24,_,23,_,_,_]),
  pat('C','G',[28,_,28,_,31,_,28,_,24,_,_,_,26,_,28,_],[26,_,_,_,31,_,_,_,26,_,23,_,19,_,_,_]),
  pat('F','G',[29,_,_,_,28,_,26,_,24,_,_,_,21,_,24,_],[26,_,_,_,28,_,26,_,23,_,_,_,24,_,_,_],1),
  pat('Am','Em',[33,_,31,_,28,_,_,_,31,_,28,_,26,_,_,_],[28,_,_,_,23,_,26,_,28,_,_,_,_,_,_,_]),
  pat('F','C',[29,_,28,_,26,_,24,_,26,_,28,_,29,_,_,_],[28,_,_,_,24,_,_,_,28,_,31,_,36,_,_,_]),
  pat('Dm','G',[26,_,29,_,33,_,_,_,31,_,29,_,28,_,26,_],[26,_,_,_,23,_,_,_,26,_,_,_,31,_,_,_],1)];
var SEQ=[0,1,2,3,4,5,6,3];

var MV=.85,getX=null,X=null,master=null,mus=null,musG=null,buf={},song=null,mutedFn=function(){return false},want=false,bossOn=false,last={},rendering=false;
/* 盡量跟 app 共用同一個 AudioContext：iPhone 上兩個 AudioContext 會互搶，開戰時 app 播按鍵音就把城堡音樂停掉 */
function ctx(){var c=null;try{c=getX&&getX()}catch(e){}
  if(c&&c!==X){if(mus){try{mus.stop()}catch(e){}mus=null}X=c;master=null;buf={};song=song&&song.length?song:null}
  if(!X)try{X=new (window.AudioContext||window.webkitAudioContext)()}catch(e){X=null}
  if(X&&!master){master=X.createGain();master.gain.value=2.2;master.connect(X.destination);musG=X.createGain();musG.gain.value=MV;musG.connect(X.destination)}
  return X}
function toBuf(chs){var b=X.createBuffer(chs.length,chs[0].length||1,zzfxR);chs.forEach(function(d,i){b.getChannelData(i).set(d)});return b}
function play(n,vol){if(mutedFn()||!ctx())return;var now=X.currentTime;if(last[n]&&now-last[n]<.07)return;last[n]=now;
  var p=FX[n];if(!p)return;if(!buf[n])buf[n]=toBuf([zzfxG.apply(null,p)]);var s=X.createBufferSource(),g=X.createGain();g.gain.value=vol==null?1:vol;s.buffer=buf[n];s.connect(g);g.connect(master);s.start()}
function jingle(k){if(mutedFn()||!ctx())return;var b=buf['bell']||(buf['bell']=toBuf([zzfxG.apply(null,BELL)]));JING[k].forEach(function(n){var s=X.createBufferSource();s.buffer=b;s.playbackRate.value=n[0]/523;s.connect(master);s.start(X.currentTime+n[1])})}
/* 音樂在背景執行緒合成，手機上才不會卡一下；不支援就退回直接合成 */
function clean(a){var f=new Float32Array(a.length);for(var i=0;i<a.length;i++)f[i]=a[i]||0;return f}
function render(){if(song||rendering||!ctx())return;rendering=true;
  function done(chs){try{song=toBuf(chs)}catch(e){}rendering=false;sync()}
  try{var src='var zzfxR='+zzfxR+',zzfxV='+zzfxV+';var zzfxG='+zzfxG+';var zzfxM='+zzfxM+';'+clean+
      'onmessage=function(e){var s=zzfxM(e.data[0],e.data[1],e.data[2],e.data[3]),a=clean(s[0]),b=clean(s[1]);postMessage([a,b],[a.buffer,b.buffer])}';
    var url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(url);
    w.onmessage=function(e){w.terminate();URL.revokeObjectURL(url);done(e.data)};
    w.onerror=function(){w.terminate();URL.revokeObjectURL(url);setTimeout(function(){var s=zzfxM(INS,PATS,SEQ,128);done([clean(s[0]),clean(s[1])])},50)};
    w.postMessage([INS,PATS,SEQ,128])}
  catch(e){setTimeout(function(){var s=zzfxM(INS,PATS,SEQ,128);done([clean(s[0]),clean(s[1])])},50)}}
function sync(){if(!X)return;var on=want&&!mutedFn()&&song;
  if(on&&!mus){mus=X.createBufferSource();mus.buffer=song;mus.loop=true;mus.playbackRate.value=bossOn?1.12:1;mus.connect(musG);musG.gain.cancelScheduledValues(X.currentTime);musG.gain.setValueAtTime(0,X.currentTime);musG.gain.linearRampToValueAtTime(MV,X.currentTime+1);mus.start()}
  else if(!on&&mus){try{mus.stop()}catch(e){}mus.disconnect();mus=null}
  if(mus)mus.playbackRate.value=bossOn?1.12:1}
window.TDA={
  start:function(fn,gx){if(fn)mutedFn=fn;if(gx)getX=gx;if(ctx()&&X.state!=='running')try{X.resume()}catch(e){}render()},
  resume:function(){if(ctx()&&X.state!=='running')try{X.resume()}catch(e){}sync()},
  play:play,jingle:jingle,
  music:function(on){want=!!on;if(on)render();sync()},
  boss:function(on){bossOn=!!on;sync()},
  tick:function(){sync()},
  stop:function(){want=false;bossOn=false;sync()},
  _state:function(){return {ctx:X&&X.state,song:!!song,playing:!!mus,want:want,boss:bossOn,fx:Object.keys(buf).length}},_song:function(){return zzfxM(INS,PATS,SEQ,128)},_fx:function(n){return zzfxG.apply(null,FX[n])},_R:function(){return zzfxR}};
})();
