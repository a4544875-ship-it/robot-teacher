/* 聲音修正（iPhone／iPad Safari）v2
 * 1. 靜音模式：把網頁的聲音當成「媒體播放」（navigator.audioSession），靜音鍵開著也有聲音。
 * 2. 音效突然不見：iOS 播語音或來通知時會把 AudioContext 切成 interrupted／suspended，每次手指點擊都把它叫回來。
 * 3. 語音卡住（再聽一次沒反應）：保留語音物件避免被回收、沒有在念時不呼叫 cancel、念不出來就自動重來一次。
 * 4. 自動挑英文／中文聲音；第一次手指點擊時先念一個無聲的字解鎖。
 */
(function () {
  var W = window;
  if (W.__rtAudioFix) return;
  W.__rtAudioFix = 2;

  /* ---------- 1. 音訊模式：當成媒體播放 ---------- */
  function setSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    } catch (e) {}
  }
  setSession();

  /* ---------- 2. 記住所有 AudioContext，被打斷就叫回來 ---------- */
  var ctxs = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (name) {
    var Orig = W[name];
    if (!Orig || Orig.__rtWrapped) return;
    var Wrapped = function (opts) {
      var c = opts === undefined ? new Orig() : new Orig(opts);
      ctxs.push(c);
      try {
        c.addEventListener('statechange', function () {
          if (c.state === 'interrupted' && !document.hidden) setTimeout(function () { wake(c); }, 400);
        });
      } catch (e) {}
      return c;
    };
    Wrapped.prototype = Orig.prototype;
    Wrapped.__rtWrapped = true;
    try { W[name] = Wrapped; } catch (e) {}
  });
  function wake(c) {
    try { if (c.state !== 'running' && c.state !== 'closed') c.resume(); } catch (e) {}
  }
  function wakeAll() {
    setSession();
    ctxs = ctxs.filter(function (c) { return c.state !== 'closed'; });
    ctxs.forEach(wake);
  }

  /* ---------- 3. 語音 ---------- */
  var ss = W.speechSynthesis;
  var keep = [], voices = [], unlocked = false, last = null;
  function load() { try { voices = ss.getVoices() || []; } catch (e) {} }
  function pick(lang) {
    if (!voices.length) load();
    var l = String(lang || '').toLowerCase(), p = l.split('-')[0];
    var norm = function (x) { return String(x.lang || '').toLowerCase().replace('_', '-'); };
    return voices.filter(function (x) { return norm(x) === l && x.localService; })[0] ||
      voices.filter(function (x) { return norm(x) === l; })[0] ||
      voices.filter(function (x) { return norm(x).indexOf(p) === 0; })[0] || null;
  }
  if (ss && !ss.__rtFix) {
    ss.__rtFix = 2;
    load();
    try { ss.addEventListener('voiceschanged', load); } catch (e) { try { ss.onvoiceschanged = load; } catch (_) {} }
    var orig = ss.speak.bind(ss), oc = ss.cancel.bind(ss), cancelAt = 0;
    /* 沒有在念的時候不要 cancel：iOS 上 cancel 完馬上 speak 常常會被吃掉 */
    ss.cancel = function () {
      var busy = false;
      try { busy = ss.speaking || ss.pending; } catch (e) {}
      if (!busy && !(last && !last.started && Date.now() - last.at < 2500)) return;
      cancelAt = Date.now();
      try { oc(); } catch (e) {}
    };
    function hold(u) {
      keep.push(u);
      if (keep.length > 8) keep.shift();
      var done = function () { var i = keep.indexOf(u); if (i >= 0) keep.splice(i, 1); };
      try { u.addEventListener('end', done); u.addEventListener('error', done); } catch (e) {}
    }
    function clone(u) {
      var n = new SpeechSynthesisUtterance(u.text);
      n.lang = u.lang; n.rate = u.rate; n.pitch = u.pitch; n.volume = u.volume;
      if (u.voice) n.voice = u.voice;
      n.onend = u.onend; n.onerror = u.onerror; n.onstart = u.onstart;
      return n;
    }
    function fire(u, retry) {
      try { if (u && !u.voice && u.lang) { var v = pick(u.lang); if (v) u.voice = v; } } catch (e) {}
      hold(u);
      var rec = { u: u, at: Date.now(), started: false };
      last = rec;
      try { u.addEventListener('start', function () { rec.started = true; }); } catch (e) {}
      try { if (ss.paused) ss.resume(); } catch (e) {}
      try { orig(u); } catch (e) {}
      /* 1.6 秒內都沒開始念、也沒在念：語音引擎卡住了，清掉重來一次 */
      if (!retry && String(u.text || '').trim()) setTimeout(function () {
        if (last !== rec || rec.started) return;
        var speaking = false;
        try { speaking = ss.speaking && !ss.pending; } catch (e) {}
        if (speaking) return;
        try { oc(); } catch (e) {}
        try { ss.resume(); } catch (e) {}
        setTimeout(function () { fire(clone(u), true); }, 120);
      }, 1600);
    }
    ss.speak = function (u) {
      wakeAll();
      if (Date.now() - cancelAt < 90) setTimeout(function () { fire(u); }, 120);
      else fire(u);
    };
  }

  /* ---------- 4. 每次手指點擊：叫醒音效、解鎖語音 ---------- */
  function onGesture() {
    wakeAll();
    if (ss && !unlocked) {
      unlocked = true;
      try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'en-US'; ss.__rtFix ? (keep.push(u), orig(u)) : ss.speak(u); } catch (e) {}
    }
  }
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (ev) {
    document.addEventListener(ev, onGesture, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    wakeAll();
    try { if (ss) ss.resume(); } catch (e) {}
  });
  W.RTAudioFix = { wake: wakeAll, contexts: function () { return ctxs.slice(); } };
})();
