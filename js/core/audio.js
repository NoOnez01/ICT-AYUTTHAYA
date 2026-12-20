/* =========================================================
   AUDIO — เสียงประกอบสังเคราะห์ด้วย Web Audio API
   ไม่ต้องใช้ไฟล์เสียง จึงทำงานแบบออฟไลน์ได้
   - เสียงเอฟเฟกต์ (เปิด/ปิดได้)
   - ดนตรีบรรยากาศ บันไดเสียงเพนทาโทนิกคล้ายระนาด (เปิด/ปิดได้)
   ========================================================= */
(function (AY) {
  'use strict';

  var ctx = null, master = null, musicGain = null, musicTimer = null;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(master);
    return ctx;
  }

  function soundOn() { return AY.store.get().settings.sound; }

  /* โน้ตแบบเครื่องตีไม้ (ระนาด) */
  function mallet(freq, t, dur, vol, dest) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 3.98;
    var g2 = ctx.createGain(); g2.gain.value = 0.18;
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(dest || master);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  /* เสียงฆ้อง: ความถี่ไม่ลงตัวหลายชั้น */
  function gong(freq, t, vol) {
    [1, 2.02, 2.74, 3.76].forEach(function (m, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      o.connect(g); g.connect(master);
      var v = vol / (i + 1.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6 - i * 0.4);
      o.start(t); o.stop(t + 2.8);
    });
  }

  function noise(t, dur, vol, fromHz, toHz) {
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(fromHz, t);
    f.frequency.exponentialRampToValueAtTime(toHz, t + dur);
    var g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  // บันไดเสียงเพนทาโทนิก (โด เร มี ซอล ลา)
  var PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

  var SFX = {
    tap: function (t) { mallet(880, t, 0.09, 0.06); },
    open: function (t) { mallet(523.25, t, 0.18, 0.08); mallet(783.99, t + 0.05, 0.22, 0.06); },
    page: function (t) { noise(t, 0.28, 0.12, 900, 3200); },
    correct: function (t) { [0, 2, 4, 7].forEach(function (n, i) { mallet(PENTA[n] * 1, t + i * 0.08, 0.35, 0.12); }); },
    wrong: function (t) { mallet(196, t, 0.4, 0.14); mallet(185, t + 0.12, 0.45, 0.1); },
    coin: function (t) { mallet(1318.5, t, 0.12, 0.08); mallet(1760, t + 0.07, 0.25, 0.08); },
    xp: function (t) { mallet(659.25, t, 0.15, 0.07); mallet(987.77, t + 0.06, 0.2, 0.06); },
    achievement: function (t) { gong(130.81, t, 0.32); [4, 5, 7, 9].forEach(function (n, i) { mallet(PENTA[n], t + 0.25 + i * 0.1, 0.5, 0.1); }); },
    gate: function (t) { gong(98, t, 0.35); noise(t + 0.1, 1.6, 0.06, 200, 900); },
    ship: function (t) { noise(t, 1.2, 0.08, 300, 1200); },
    unlock: function (t) { [2, 4, 7, 9].forEach(function (n, i) { mallet(PENTA[n], t + i * 0.06, 0.3, 0.09); }); }
  };

  /* ดนตรีประกอบ: ใช้ไฟล์ของผู้ใช้ (key "bgm") ถ้ามี ไม่เช่นนั้นสังเคราะห์ */
  var bgmEl = null, musicPaused = false;
  function startMusic() {
    if (musicTimer || (bgmEl && !bgmEl.paused)) return;
    if (AY.voice) {
      AY.voice.resolve('bgm').then(function (r) {
        var st = AY.store.get().settings;
        if (!st.sound || !st.music || musicPaused) return;
        if (r) {
          if (!bgmEl || bgmEl.dataset.src !== r.url) { if (bgmEl) bgmEl.pause(); bgmEl = new Audio(r.url); bgmEl.dataset.src = r.url; bgmEl.loop = true; bgmEl.volume = 0.35; }
          bgmEl.play().catch(function () { /* ต้องรอผู้ใช้โต้ตอบก่อน */ });
        } else startSynth();
      });
    } else startSynth();
  }
  /* ดนตรีบรรยากาศแบบสุ่มในบันไดเพนทาโทนิก */
  function startSynth() {
    if (!ensure() || musicTimer) return;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setTargetAtTime(0.5, ctx.currentTime, 0.8);
    var step = 0;
    var pattern = [0, 2, 4, 2, 3, 4, 5, 4, 2, 4, 3, 2, 0, 1, 2, 4];
    function tick() {
      var t = ctx.currentTime + 0.05;
      var n = pattern[step % pattern.length] + (Math.random() < 0.18 ? 2 : 0);
      mallet(PENTA[Math.min(n, PENTA.length - 1)], t, 0.6, 0.05, musicGain);
      if (step % 4 === 0) mallet(PENTA[0] / 2, t, 1.4, 0.05, musicGain);
      if (step % 16 === 0) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 65.41;
        o.connect(g); g.connect(musicGain);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.06, t + 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
        o.start(t); o.stop(t + 5.2);
      }
      step++;
    }
    tick();
    musicTimer = setInterval(tick, 420);
  }

  function stopMusic() {
    if (bgmEl) bgmEl.pause();
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (ctx && musicGain) musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  }

  /* อ่านออกเสียงภาษาไทยด้วย Web Speech API (ถ้าเครื่องรองรับ) */
  var voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    var list = window.speechSynthesis.getVoices();
    voice = list.find(function (v) { return /th(-|_)?TH/i.test(v.lang) || /^th/i.test(v.lang); }) || null;
    return voice;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  AY.audio = {
    play: function (name) {
      if (!soundOn() || !SFX[name]) return;
      // เบราว์เซอร์อนุญาตเสียงหลังผู้ใช้โต้ตอบครั้งแรกเท่านั้น
      if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      if (!ensure()) return;
      try { SFX[name](ctx.currentTime + 0.01); } catch (e) { /* ignore */ }
    },
    setSound: function (on) {
      AY.store.update(function (s) { s.settings.sound = on; }, 'settings');
      if (!on) { stopMusic(); AY.audio.stopSpeak(); }
      else if (AY.store.get().settings.music) startMusic();
    },
    setMusic: function (on) {
      AY.store.update(function (s) { s.settings.music = on; }, 'settings');
      if (on && soundOn()) startMusic(); else stopMusic();
    },
    /** หยุดดนตรีชั่วคราวระหว่างอัดเสียง */
    setMusicPaused: function (p) {
      musicPaused = p;
      if (p) stopMusic(); else AY.audio.resumeMusicIfWanted();
    },
    /** เปลี่ยนไฟล์ดนตรีแล้วเริ่มเล่นใหม่ */
    reloadMusic: function () {
      stopMusic(); if (bgmEl) { bgmEl = null; }
      AY.audio.resumeMusicIfWanted();
    },
    resumeMusicIfWanted: function () {
      var st = AY.store.get().settings;
      if (st.sound && st.music) startMusic();
    },
    canSpeak: function () { return 'speechSynthesis' in window && !!(voice || pickVoice()); },
    speak: function (text, onEnd) {
      var st = AY.store.get().settings;
      if (!st.sound || !st.narration || !AY.audio.canSpeak()) { if (onEnd) onEnd(false); return false; }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH'; u.voice = voice; u.rate = 0.95;
      u.onend = function () { if (onEnd) onEnd(true); };
      u.onerror = function () { if (onEnd) onEnd(false); };
      window.speechSynthesis.speak(u);
      return true;
    },
    stopSpeak: function () { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
  };
  AY.bus.on('voice', function (key) { if (key === 'bgm') AY.audio.reloadMusic(); });
})(window.AY);
