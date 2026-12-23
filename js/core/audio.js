/* Sound effects are synthesised with Web Audio (no files to download), and
   prompts are read aloud with the browser's speech voices so pre-readers can
   play everything. */
(function (BP) {
  "use strict";
  let ctx = null;
  let master = null;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  // Unlock audio on the first touch (browsers require a gesture).
  const unlock = () => ac();
  window.addEventListener("pointerdown", unlock, { once: true, capture: true });
  window.addEventListener("keydown", unlock, { once: true, capture: true });

  function tone(freq, start, dur, { type = "sine", vol = 0.3, slide = 0, attack = 0.01 } = {}) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + start;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noise(start, dur, vol = 0.2, hp = 1200) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + start;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource();
    s.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = hp;
    const g = c.createGain();
    g.gain.value = vol;
    s.connect(f).connect(g).connect(master);
    s.start(t);
  }

  const N = (n) => 440 * Math.pow(2, (n - 69) / 12); // midi -> Hz

  const SFX = {
    tap: () => tone(N(84), 0, 0.07, { type: "triangle", vol: 0.18 }),
    pick: () => tone(N(79), 0, 0.09, { type: "triangle", vol: 0.2, slide: 1.3 }),
    right: () => {
      tone(N(76), 0, 0.14, { type: "triangle", vol: 0.28 });
      tone(N(81), 0.09, 0.14, { type: "triangle", vol: 0.28 });
      tone(N(88), 0.18, 0.28, { type: "sine", vol: 0.3 });
    },
    wrong: () => {
      tone(N(52), 0, 0.22, { type: "sine", vol: 0.28, slide: 0.7 });
      tone(N(48), 0.12, 0.26, { type: "sine", vol: 0.22, slide: 0.7 });
    },
    pop: () => {
      noise(0, 0.12, 0.35, 900);
      tone(N(90), 0, 0.08, { type: "sine", vol: 0.2, slide: 0.4 });
    },
    coin: () => {
      tone(N(83), 0, 0.08, { type: "square", vol: 0.08 });
      tone(N(88), 0.07, 0.25, { type: "square", vol: 0.08 });
    },
    star: () => {
      [88, 91, 96].forEach((n, i) => tone(N(n), i * 0.06, 0.25, { type: "sine", vol: 0.18 }));
    },
    flip: () => noise(0, 0.08, 0.15, 2500),
    whoosh: () => tone(N(60), 0, 0.3, { type: "sine", vol: 0.12, slide: 3 }),
    bonk: () => tone(N(45), 0, 0.18, { type: "square", vol: 0.1, slide: 0.6 }),
    step: () => tone(N(72), 0, 0.06, { type: "triangle", vol: 0.12 }),
    win: () => {
      const seq = [72, 76, 79, 84, 79, 84, 88];
      seq.forEach((n, i) => tone(N(n), i * 0.11, 0.22, { type: "triangle", vol: 0.24 }));
      tone(N(91), seq.length * 0.11, 0.6, { type: "sine", vol: 0.26 });
    },
    levelup: () => {
      [67, 71, 74, 79, 83, 86, 91].forEach((n, i) => tone(N(n), i * 0.07, 0.2, { type: "square", vol: 0.07 }));
    },
  };

  function sfx(name) {
    if (!BP.store.settings.sfx) return;
    try {
      SFX[name] && SFX[name]();
    } catch {}
  }

  /* ---------- speech ----------
     Six reading voices. Browsers only offer the voices installed on the
     device, so each one gets its own device voice where there are enough
     (a "she" or "he" voice as listed), plus its own pitch and speed. */
  const VOICES = [
    { id: "pixel", name: "Pixel", emoji: "🎈", blurb: "Bright and bubbly", like: "f", pitch: 1.3, rate: 1 },
    { id: "leo", name: "Leo", emoji: "🦁", blurb: "Warm and calm", like: "m", pitch: 0.95, rate: 0.95 },
    { id: "cypher", name: "Cypher", emoji: "🤖", blurb: "A cool robot", like: "m", pitch: 0.55, rate: 0.9 },
    { id: "spark", name: "Spark", emoji: "⚡", blurb: "Quick and cheerful", like: "f", pitch: 1.55, rate: 1.1 },
    { id: "rover", name: "Rover", emoji: "🐶", blurb: "Friendly and playful", like: "m", pitch: 1.2, rate: 1.03 },
    { id: "nova", name: "Nova", emoji: "🌙", blurb: "A soft storyteller", like: "f", pitch: 1.05, rate: 0.88 },
  ];
  const synth = window.speechSynthesis;
  const FEMALE = /female|aria|jenny|\bana\b|michelle|emma|sonia|libby|natasha|clara|samantha|\bava\b|allison|susan|karen|moira|tessa|fiona|victoria|zira|hazel|serena|kate|salli|joanna|kendra|kimberly|\bivy\b|\bamy\b|google us english/i;
  const MALE = /\bmale\b|guy|davis|tony|jason|christopher|eric|ryan|thomas|william|brian|andrew|roger|steffan|david|mark|alex|daniel|fred|\btom\b|aaron|arthur|oliver|george|james|matthew|justin|joey/i;
  const quality = (v) => (/natural|neural|online/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : /en-us/i.test(v.lang) ? 2 : 3);
  let picks = {};
  function chooseVoices() {
    if (!synth) return;
    const vs = synth.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang)).sort((a, b) => quality(a) - quality(b));
    const fem = vs.filter((v) => FEMALE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, "")));
    const mal = vs.filter((v) => !fem.includes(v) && MALE.test(v.name));
    const rest = vs.filter((v) => !fem.includes(v) && !mal.includes(v));
    const pools = { f: fem.length ? fem : rest.length ? rest : vs, m: mal.length ? mal : rest.length ? rest : vs };
    const used = { f: 0, m: 0 };
    picks = {};
    for (const c of VOICES) {
      const pool = pools[c.like];
      picks[c.id] = pool.length ? pool[used[c.like]++ % pool.length] : null;
    }
  }
  if (synth) {
    chooseVoices();
    synth.addEventListener?.("voiceschanged", chooseVoices);
  }
  const reader = (id) => VOICES.find((c) => c.id === (id || BP.store.settings.voiceName)) || VOICES[0];

  /** Speak text; resolves when finished (or immediately if voice is off).
      onWord(charIndex) follows along word by word where the device supports it. */
  function say(text, { rate, interrupt = true, onStart, onWord, as, force } = {}) {
    return new Promise((resolve) => {
      if (!synth || (!BP.store.settings.voice && !force) || !text) return resolve();
      try {
        if (interrupt) synth.cancel();
        const c = reader(as);
        const voice = picks[c.id];
        const u = new SpeechSynthesisUtterance(String(text).replace(/_+/g, " blank "));
        if (voice) u.voice = voice;
        u.lang = voice?.lang || "en-US";
        u.rate = (rate || BP.store.settings.voiceRate) * c.rate;
        u.pitch = c.pitch;
        let done = false;
        const fin = () => {
          if (!done) {
            done = true;
            resolve();
          }
        };
        u.onend = fin;
        u.onerror = fin;
        u.onstart = () => onStart && onStart();
        if (onWord) u.onboundary = (e) => (e.name === "word" || e.name == null) && onWord(e.charIndex);
        // Safety net: some engines never fire onend.
        setTimeout(fin, 1500 + (String(text).length * 110) / c.rate);
        synth.speak(u);
      } catch {
        resolve();
      }
    });
  }
  BP.VOICES = VOICES;
  BP.reader = reader;
  const hush = () => {
    try {
      synth && synth.cancel();
    } catch {}
  };

  /* ---------- gentle background music (optional, off by default) ---------- */
  let musicTimer = 0;
  function musicOn() {
    if (musicTimer || !ac()) return;
    const scale = [60, 62, 64, 67, 69, 72, 74, 76];
    const chords = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
    let beat = 0;
    const tick = () => {
      if (!BP.store.settings.music) return musicOff();
      const bar = Math.floor(beat / 8) % chords.length;
      if (beat % 8 === 0) chords[bar].forEach((n) => tone(N(n), 0, 2.2, { type: "sine", vol: 0.035, attack: 0.3 }));
      if (Math.random() < 0.62) tone(N(BP.pick(scale)), 0, 0.5, { type: "triangle", vol: 0.04, attack: 0.02 });
      beat++;
    };
    tick();
    musicTimer = setInterval(tick, 300);
  }
  function musicOff() {
    clearInterval(musicTimer);
    musicTimer = 0;
  }
  BP.on("settings", (s) => (s.music ? musicOn() : musicOff()));
  window.addEventListener(
    "pointerdown",
    () => {
      if (BP.store.settings.music) musicOn();
    },
    { once: true },
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      musicOff();
      hush();
    } else if (BP.store.settings.music) musicOn();
  });

  BP.sfx = sfx;
  BP.say = say;
  BP.hush = hush;
  BP.hasVoice = !!synth;
})(window.BP);
