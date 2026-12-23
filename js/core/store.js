/* Local, private storage: everything stays on this device (no accounts, no
   network). One record holds every child profile plus the family settings. */
(function (BP) {
  "use strict";
  const KEY = "brightpath-kids:v1";

  const GRADES = [
    { id: 0, short: "Pre-K", name: "Pre-K", age: "Age 3–4", emoji: "🧸" },
    { id: 1, short: "K", name: "Kindergarten", age: "Age 5–6", emoji: "🎒" },
    { id: 2, short: "Grade 1", name: "Grade 1", age: "Age 6–7", emoji: "✏️" },
    { id: 3, short: "Grade 2", name: "Grade 2", age: "Age 7–8", emoji: "📘" },
    { id: 4, short: "Grade 3", name: "Grade 3", age: "Age 8–9", emoji: "🚀" },
  ];
  const AVATARS = [
    { f: "🦊", c: "#ffd7b5" }, { f: "🐼", c: "#e3ecf5" }, { f: "🐯", c: "#ffe2a8" }, { f: "🐸", c: "#cdf3c0" },
    { f: "🦄", c: "#f6d9ff" }, { f: "🐙", c: "#ffd1dc" }, { f: "🐨", c: "#dde3ea" }, { f: "🦁", c: "#ffe9b0" },
    { f: "🐵", c: "#f3dcc4" }, { f: "🐧", c: "#cfe8ff" }, { f: "🐰", c: "#ffe4ef" }, { f: "🐻", c: "#ecd5bf" },
  ];

  const DEFAULT_SETTINGS = {
    sfx: true,
    voice: true,
    music: false,
    voiceRate: 0.92,
    voiceName: "pixel", // reading voice: pixel | leo | cypher | spark | rover | nova
    motion: "auto", // auto | reduce | full
    timeLimit: 0, // minutes per day, 0 = no limit
  };

  let db = { profiles: [], current: null, settings: { ...DEFAULT_SETTINGS } };
  let canSave = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      db = { ...db, ...parsed, settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) } };
    }
  } catch {
    canSave = false;
  }

  /* Data version 2: Word Builder's "Listen & spell" moved from level 5 to
     level 4 (levels now run in grade order), so swap saved results. */
  if ((db.v || 1) < 2) {
    for (const p of db.profiles) {
      const g = p.games?.["word-builder"];
      if (g) [g.best[4], g.best[5]] = [g.best[5], g.best[4]];
      if (g) for (const k of [4, 5]) if (g.best[k] == null) delete g.best[k];
      for (const r of p.history || []) if (r.g === "word-builder" && (r.l === 4 || r.l === 5)) r.l = 9 - r.l;
    }
    db.v = 2;
  }

  let saveTimer = 0;
  function save(now) {
    clearTimeout(saveTimer);
    const run = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(db));
        canSave = true;
      } catch {
        canSave = false;
      }
      BP.emit?.("saved");
    };
    if (now) run();
    else saveTimer = setTimeout(run, 120);
  }
  window.addEventListener("pagehide", () => save(true));

  function newProfile({ name, avatar, grade }) {
    return {
      id: BP.uid(),
      name: name.trim().slice(0, 18) || "Explorer",
      avatar: avatar ?? 0,
      grade: grade ?? 1,
      theme: "sunny",
      hat: null,
      coins: 20,
      xp: 0,
      stickers: [],
      owned: { themes: ["sunny", "ocean"], hats: [] },
      games: {},
      history: [],
      days: {}, // date -> { ms, done: [gameIds], chest: bool }
      streak: { count: 0, last: null },
      created: Date.now(),
    };
  }

  const store = {
    GRADES,
    AVATARS,
    get canSave() {
      return canSave;
    },
    get settings() {
      return db.settings;
    },
    setSetting(k, v) {
      db.settings[k] = v;
      save();
      BP.emit("settings", db.settings);
    },
    profiles: () => db.profiles,
    current() {
      return db.profiles.find((p) => p.id === db.current) || null;
    },
    select(id) {
      db.current = id;
      save();
    },
    signOut() {
      db.current = null;
      save();
    },
    create(data) {
      const p = newProfile(data);
      db.profiles.push(p);
      db.current = p.id;
      save();
      return p;
    },
    update(id, patch) {
      const p = db.profiles.find((x) => x.id === id);
      if (p) Object.assign(p, patch);
      save();
      return p;
    },
    remove(id) {
      db.profiles = db.profiles.filter((p) => p.id !== id);
      if (db.current === id) db.current = null;
      save(true);
    },
    resetProgress(id) {
      const p = db.profiles.find((x) => x.id === id);
      if (!p) return;
      const fresh = newProfile(p);
      Object.assign(p, { ...fresh, id: p.id, name: p.name, avatar: p.avatar, grade: p.grade, created: p.created });
      save(true);
    },
    save,

    /* ---- per-game progress ---- */
    game(p, id) {
      return (p.games[id] ||= { level: null, best: {}, plays: 0, firstTry: 0, answered: 0, ms: 0, last: 0 });
    },
    day(p, date = BP.today()) {
      return (p.days[date] ||= { ms: 0, done: [], chest: false });
    },
    addTime(p, ms) {
      if (!p || ms <= 0) return;
      store.day(p).ms += ms;
      save();
    },
    totalStars(p) {
      let n = 0;
      for (const g of Object.values(p.games)) for (const s of Object.values(g.best)) n += s;
      return n;
    },
    gameStars(p, id) {
      const g = p.games[id];
      if (!g) return 0;
      return Object.values(g.best).reduce((a, b) => a + b, 0);
    },
    /** Record a finished round; returns what the child earned. */
    record(p, { gameId, level, stars, firstTry, total, ms, maxLevel, unlockAt = 2 }) {
      const g = store.game(p, gameId);
      const prevBest = g.best[level] || 0;
      g.best[level] = Math.max(prevBest, stars);
      g.plays++;
      g.firstTry += firstTry;
      g.answered += total;
      g.ms += ms;
      g.last = Date.now();
      let levelUp = false;
      if (stars >= unlockAt && level < maxLevel && (g.level || 1) <= level) {
        g.level = level + 1;
        levelUp = true;
      } else if (!g.level) g.level = level;

      const coins = stars * 5 + (prevBest === 0 ? 5 : 0);
      p.coins += coins;
      p.xp += 10 + stars * 10;

      let sticker = null;
      if (stars >= 2) {
        const missing = BP.STICKERS.filter((s) => !p.stickers.includes(s));
        if (missing.length && (prevBest < 2 || Math.random() < 0.6)) {
          sticker = BP.pick(missing);
          p.stickers.push(sticker);
        }
      }

      const d = store.day(p);
      if (!d.done.includes(gameId)) d.done.push(gameId);
      const t = BP.today();
      if (p.streak.last !== t) {
        const y = new Date(Date.now() - 864e5);
        const yk = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
        p.streak.count = p.streak.last === yk ? p.streak.count + 1 : 1;
        p.streak.last = t;
      }

      p.history.push({ t: Date.now(), g: gameId, l: level, s: stars, c: firstTry, n: total, ms });
      if (p.history.length > 400) p.history.splice(0, p.history.length - 400);
      save(true);
      return { coins, sticker, levelUp, newLevel: g.level, firstStars: prevBest === 0 };
    },
    spend(p, amount) {
      if (p.coins < amount) return false;
      p.coins -= amount;
      save();
      return true;
    },
    exportJSON: () => JSON.stringify(db, null, 2),

    /* ---- parent account (see cloud.js) ---- */
    /** Which parent account the profiles on this device belong to. */
    get owner() {
      return db.owner || null;
    },
    /** Replace this device's family with one loaded from the account. */
    loadFamily(owner, profiles, settings) {
      const keep = db.owner === owner ? db.current : null;
      db.owner = owner;
      db.profiles = profiles;
      if (settings) db.settings = { ...DEFAULT_SETTINGS, ...settings };
      db.current = profiles.some((p) => p.id === keep) ? keep : null;
      save(true);
    },
    /** Signing out: nothing of this family stays on the device. */
    clearAll() {
      db = { v: 2, profiles: [], current: null, owner: null, settings: { ...DEFAULT_SETTINGS } };
      save(true);
    },
    claim(owner) {
      db.owner = owner;
      save(true);
    },
  };

  BP.store = store;

  /* tiny event bus */
  const subs = {};
  BP.on = (ev, fn) => ((subs[ev] ||= []).push(fn), () => (subs[ev] = subs[ev].filter((f) => f !== fn)));
  BP.emit = (ev, data) => (subs[ev] || []).slice().forEach((f) => f(data));
})(window.BP);
