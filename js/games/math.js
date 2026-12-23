/* Number Mountain: counting, place value, arithmetic, comparing and time. */
(function (BP) {
  "use strict";
  const { h, frag, shuffle, pick, between } = BP;
  const THINGS = ["🍎", "⭐", "🐥", "🍓", "🎈", "🐞", "🌸", "🍪", "🐟", "🚗", "🦋", "🍩", "🐢", "🍋", "🧁", "🐝", "🌻", "🍒", "🐸", "⚽", "🦆", "🍄"];

  /** 4 nearby numeric options including the answer, never negative. */
  function nearby(ans, n = 4, spread = 3) {
    const set = new Set([ans]);
    let guard = 0;
    while (set.size < n && guard++ < 200) {
      const d = between(-spread, spread);
      if (d && ans + d >= 0) set.add(ans + d);
    }
    let k = 1;
    while (set.size < n) set.add(ans + spread + k++);
    return shuffle([...set]);
  }
  const say = (n) => String(n);

  /* ---------- Count & Tap ---------- */
  function blocksSVG(tens, ones) {
    let s = "";
    for (let t = 0; t < tens; t++) {
      s += `<g transform="translate(${t * 26} 0)"><rect width="20" height="200" rx="4" fill="#3b9cf5" stroke="#1c74c4" stroke-width="2"/>`;
      for (let k = 1; k < 10; k++) s += `<line x1="0" x2="20" y1="${k * 20}" y2="${k * 20}" stroke="#1c74c4" stroke-width="2"/>`;
      s += "</g>";
    }
    const ox = tens * 26 + 16;
    for (let o = 0; o < ones; o++) s += `<rect x="${ox + (o % 3) * 24}" y="${200 - 20 - Math.floor(o / 3) * 24}" width="20" height="20" rx="4" fill="#ff9f1c" stroke="#d97d00" stroke-width="2"/>`;
    const w = ox + 3 * 24;
    return `<svg viewBox="-4 -4 ${w + 8} 208" style="width:min(${Math.max(180, w * 1.4)}px,100%);height:auto;max-height:230px">${s}</svg>`;
  }
  /** Hundreds flats, tens rods and ones cubes, at one scale. */
  function placeSVG(hund, tens, ones) {
    const c = 9; // one cube
    let s = "", x = 0;
    const grid = (x0, w, hgt) => {
      let g = "";
      for (let k = 1; k < 10; k++) {
        if (w > c) g += `<line x1="${x0 + k * c}" x2="${x0 + k * c}" y1="0" y2="${hgt}" stroke="#1d9b6c" stroke-width="1"/>`;
        g += `<line x1="${x0}" x2="${x0 + w}" y1="${k * c}" y2="${k * c}" stroke="${w > c ? "#1d9b6c" : "#1c74c4"}" stroke-width="1"/>`;
      }
      return g;
    };
    for (let k = 0; k < hund; k++, x += 10 * c + 10) s += `<rect x="${x}" width="${10 * c}" height="${10 * c}" rx="3" fill="#3ccf91" stroke="#1d9b6c" stroke-width="2"/>${grid(x, 10 * c, 10 * c)}`;
    for (let k = 0; k < tens; k++, x += c + 5) s += `<rect x="${x}" width="${c}" height="${10 * c}" rx="2" fill="#3b9cf5" stroke="#1c74c4" stroke-width="2"/>${grid(x, c, 10 * c)}`;
    x += 6;
    for (let o = 0; o < ones; o++) s += `<rect x="${x + (o % 3) * (c + 3)}" y="${10 * c - c - Math.floor(o / 3) * (c + 3)}" width="${c}" height="${c}" rx="2" fill="#ff9f1c" stroke="#d97d00" stroke-width="1.5"/>`;
    const w = x + 3 * (c + 3);
    return `<svg viewBox="-3 -3 ${w + 6} ${10 * c + 6}" style="width:min(${w * 1.6}px,100%);height:auto;max-height:200px">${s}</svg>`;
  }

  BP.registerGame({
    id: "count-tap",
    world: "math",
    title: "Count & Tap",
    icon: "🧮",
    how: "Count the things and tap the right number.",
    levels: [
      { name: "Up to 5", g: 0, std: "K.CC.4" },
      { name: "Up to 10", g: 1, std: "K.CC.5" },
      { name: "Up to 20", g: 1, std: "K.CC.5" },
      { name: "Tens & ones", g: 2, std: "1.NBT.2" },
      { name: "Hundreds, tens & ones", g: 3, std: "2.NBT.1" },
    ],
    play(api) {
      const L = api.level;
      let last = -1;
      BP.quiz(api, {
        rounds: 8,
        make() {
          let n;
          do n = L === 1 ? between(1, 5) : L === 2 ? between(3, 10) : L === 3 ? between(11, 20) : L === 4 ? between(12, 99) : between(101, 399);
          while (n === last);
          last = n;
          const thing = pick(THINGS);
          let visual;
          if (L <= 2) visual = h("div.count-box", Array.from({ length: n }, (_, k) => h("span.emoji", { style: `animation-delay:${k * 0.05}s` }, thing)));
          else if (L === 3) {
            const groups = [];
            for (let k = 0; k < n; k += 5) groups.push(h("div.grp", Array.from({ length: Math.min(5, n - k) }, () => h("span.emoji", thing))));
            visual = h("div.count-box", groups);
          } else if (L === 4) visual = frag(`<div class="card blocks-card">${blocksSVG(Math.floor(n / 10), n % 10)}<div class="muted">🟦 = 10 &nbsp; 🟧 = 1</div></div>`);
          else visual = frag(`<div class="card blocks-card">${placeSVG(Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10)}<div class="muted">🟩 = 100 &nbsp; 🟦 = 10 &nbsp; 🟧 = 1</div></div>`);
          const H = Math.floor(n / 100), T = Math.floor(n / 10) % 10, O = n % 10;
          let choices;
          if (L === 5) {
            const near = shuffle([n + 1, n - 1, n + 10, n - 10, n + 100, n - 100, H * 100 + O * 10 + T].filter((x) => x !== n && x > 0));
            choices = shuffle([n, ...[...new Set(near)].slice(0, 3)]);
          } else choices = nearby(n, L === 1 ? 3 : 4, L === 4 ? 10 : 3);
          return {
            prompt: L >= 4 ? "How many blocks are there?" : `How many <em>${thing}</em> can you count?`,
            speak: L === 5 ? "Count the hundreds, the tens and the ones. How many blocks?" : L === 4 ? "Count the tens and the ones. How many blocks?" : "How many can you count?",
            visual,
            choices: choices.map((x) => ({ label: x, value: x })),
            answer: n,
            after: () => BP.say(L === 5 ? `${H} hundreds, ${T} tens and ${O} ones make ${n}!` : L === 4 ? `${T} tens and ${O} ones make ${n}!` : `${n}!`),
          };
        },
      });
    },
  });

  /* ---------- Math Racer ---------- */
  const RACE_LEVELS = [
    { name: "Add to 5", g: 1, std: "K.OA.5", pace: 9 },
    { name: "Add to 10", g: 1, std: "K.OA.2", pace: 8 },
    { name: "Add & subtract to 10", g: 2, std: "1.OA.6", pace: 8 },
    { name: "Within 20", g: 2, std: "1.OA.6", pace: 8 },
    { name: "Two-digit sums", g: 3, std: "2.NBT.5", pace: 10 },
    { name: "Times tables", g: 4, std: "3.OA.7", pace: 8 },
    { name: "Multiply & divide", g: 4, std: "3.OA.7", pace: 8 },
  ];
  function makeProblem(L) {
    let a, b, op, ans;
    switch (L) {
      case 1: a = between(0, 4); b = between(1, 5 - a); op = "+"; break;
      case 2: a = between(1, 9); b = between(1, 10 - a); op = "+"; break;
      case 3: op = pick(["+", "−"]); if (op === "+") { a = between(1, 9); b = between(1, 10 - a); } else { a = between(2, 10); b = between(1, a); } break;
      case 4: op = pick(["+", "−"]); if (op === "+") { a = between(3, 15); b = between(2, 20 - a); } else { a = between(8, 20); b = between(2, a - 1); } break;
      case 5: op = pick(["+", "−"]); if (op === "+") { a = between(10, 60); b = between(5, 99 - a); } else { a = between(30, 99); b = between(5, a - 10); } break;
      case 6: a = pick([2, 3, 4, 5, 10]); b = between(1, 10); op = "×"; break;
      default: op = pick(["×", "÷"]); if (op === "×") { a = between(2, 10); b = between(2, 10); } else { b = between(2, 10); ans = between(2, 10); a = b * ans; } break;
    }
    if (ans == null) ans = op === "+" ? a + b : op === "−" ? a - b : a * b;
    return { a, b, op, ans };
  }
  BP.registerGame({
    id: "math-racer",
    world: "math",
    title: "Math Racer",
    icon: "🏎️",
    how: "Answer each sum to zoom your car to the finish line. Can you beat the blue car?",
    levels: RACE_LEVELS,
    play(api) {
      const L = api.level;
      const rounds = 10;
      const me = h("span.car", "🏎️");
      const rival = h("span.car.rival", "🚙");
      const race = h("div.race", { "aria-hidden": "true" }, h("div.lane", me), h("div.lane", rival));
      let mine = 0, theirs = 0, beaten = false, won = false;
      const pace = RACE_LEVELS[L - 1].pace;
      const iv = setInterval(() => {
        if (won || beaten) return;
        theirs += 100 / (rounds * pace * 4);
        if (theirs >= 100) {
          theirs = 100;
          beaten = true;
          api.pip("The blue car finished. Keep going, you can still finish!", "oops");
        }
        rival.style.left = `calc(${theirs}% - ${theirs * 0.5}px)`;
      }, 250);
      api.onCleanup(() => clearInterval(iv));
      const pics = (n, e) => h("span.pics", h("span.emoji", e.repeat(n) || " "));
      BP.quiz(api, {
        rounds,
        delay: 800,
        make(i) {
          const p = makeProblem(L);
          const spread = L >= 5 ? 10 : 3;
          let opts = nearby(p.ans, 4, spread);
          const e = pick(["🍎", "🍓", "⭐", "🐥"]);
          return {
            prompt: `Question ${i + 1} of ${rounds}`,
            speak: `${p.a} ${p.op === "+" ? "plus" : p.op === "−" ? "minus" : p.op === "×" ? "times" : "divided by"} ${p.b}`,
            visual: h(
              "div",
              { style: "display:grid;gap:16px;justify-items:center;width:100%" },
              race,
              h("div.math-q", `${p.a} ${p.op} ${p.b} = ?`),
              L === 1 && p.a + p.b > 0 ? h("div.row", { style: "justify-content:center;flex-wrap:wrap" }, pics(p.a, e), h("b", { style: "font-size:36px" }, "+"), pics(p.b, e)) : null,
            ),
            choices: opts.map((x) => ({ label: x, value: x })),
            answer: p.ans,
            after: () => {
              mine = Math.min(100, ((i + 1) / rounds) * 100);
              me.style.left = `calc(${mine}% - ${mine * 0.5}px)`;
              BP.sfx("whoosh");
              if (i + 1 === rounds && !beaten) {
                won = true;
                api.pip("You won the race! 🏆", "happy");
                BP.toast("You won the race!", "🏆");
              }
              return BP.say(`${p.ans}!`);
            },
          };
        },
      });
    },
  });

  /* ---------- Croc Compare ---------- */
  const SYM = { ">": "is greater than", "<": "is less than", "=": "is equal to" };
  BP.registerGame({
    id: "croc-compare",
    world: "math",
    title: "Croc Compare",
    icon: "🐊",
    how: "The hungry crocodile always eats the bigger number! Pick the right sign.",
    levels: [
      { name: "Which has more?", g: 0, std: "K.CC.6" },
      { name: "Numbers to 20", g: 1, std: "K.CC.7" },
      { name: "Numbers to 100", g: 2, std: "1.NBT.3" },
      { name: "Compare sums", g: 2, std: "1.OA.7" },
      { name: "Numbers to 1,000", g: 3, std: "2.NBT.4" },
    ],
    play(api) {
      const L = api.level;
      BP.quiz(api, {
        rounds: 8,
        make() {
          if (L === 1) {
            let a = between(1, 8), b;
            do b = between(1, 8);
            while (b === a);
            const e = pick(THINGS);
            const grp = (n) => h("span.dots", Array.from({ length: n }, () => h("span.emoji", e)));
            return {
              prompt: `Which side has <em>more</em>?`,
              speak: "Which side has more?",
              choices: [
                { node: h("span.num-card", { style: "box-shadow:none;min-height:0" }, grp(a)), value: "a", aria: `${a}` },
                { node: h("span.num-card", { style: "box-shadow:none;min-height:0" }, grp(b)), value: "b", aria: `${b}` },
              ],
              cols: 2,
              answer: a > b ? "a" : "b",
              after: () => BP.say(`${Math.max(a, b)} is more than ${Math.min(a, b)}!`),
            };
          }
          let A, B, la, lb;
          if (L === 4) {
            const x = between(1, 9), y = between(1, 9), z = Math.random() < 0.25 ? x + y : between(2, 18);
            A = x + y;
            B = z;
            la = `${x}+${y}`;
            lb = `${z}`;
          } else if (L === 5) {
            A = between(100, 999);
            const r = Math.random();
            // Mostly the same hundreds, so the tens and ones decide.
            B = r < 0.15 ? A : r < 0.65 ? Math.floor(A / 100) * 100 + between(0, 99) : between(100, 999);
            la = A;
            lb = B;
          } else {
            const max = L === 2 ? 20 : 100;
            A = between(0, max);
            B = Math.random() < 0.2 ? A : between(0, max);
            la = A;
            lb = B;
          }
          const ans = A > B ? ">" : A < B ? "<" : "=";
          const slot = h("div.croc-slot", "?");
          return {
            prompt: `Feed the crocodile: pick <em>&gt;</em>, <em>&lt;</em> or <em>=</em>`,
            speak: `Compare ${la} and ${lb}.`,
            visual: h("div.compare", h("div.num-card", String(la)), slot, h("div.num-card", String(lb))),
            choices: [">", "<", "="].map((s) => ({
              node: h("span", h("span", { style: "font-size:56px" }, s), h("small", s === ">" ? "🐊 eats left" : s === "<" ? "eats right 🐊" : "same")),
              value: s,
              aria: SYM[s],
            })),
            cols: 3,
            answer: ans,
            after: () => {
              slot.textContent = ans;
              slot.classList.add("filled");
              return BP.say(`${la} ${SYM[ans]} ${lb}.`);
            },
          };
        },
      });
    },
  });

  /* ---------- Tell the Time ---------- */
  function clockSVG(hh, mm) {
    let ticks = "";
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2, r1 = k % 5 ? 84 : 78, r2 = 89;
      ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + r2 * Math.sin(a)}" y2="${100 - r2 * Math.cos(a)}" stroke="${k % 5 ? "#b9c2d6" : "#23335c"}" stroke-width="${k % 5 ? 1.5 : 3}" stroke-linecap="round"/>`;
    }
    let nums = "";
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2;
      nums += `<text x="${100 + 64 * Math.sin(a)}" y="${100 - 64 * Math.cos(a) + 8}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="22" fill="#23335c">${n}</text>`;
    }
    const ha = ((hh % 12) + mm / 60) * 30, ma = mm * 6;
    return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="Clock">
      <circle cx="100" cy="100" r="98" fill="#ff9f1c"/><circle cx="100" cy="100" r="92" fill="#fff"/>
      ${ticks}${nums}
      <g class="hand" style="transform:rotate(${ha}deg)"><line x1="100" y1="108" x2="100" y2="52" stroke="#23335c" stroke-width="8" stroke-linecap="round"/></g>
      <g class="hand" style="transform:rotate(${ma}deg)"><line x1="100" y1="112" x2="100" y2="24" stroke="#ff5d8f" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="100" cy="100" r="7" fill="#23335c"/></svg>`;
  }
  const fmt = (hh, mm) => `${hh}:${String(mm).padStart(2, "0")}`;
  const words = (hh, mm) => {
    const next = (hh % 12) + 1;
    if (mm === 0) return `${hh} o'clock`;
    if (mm === 30) return `half past ${hh}`;
    if (mm === 15) return `quarter past ${hh}`;
    if (mm === 45) return `quarter to ${next}`;
    return `${hh} ${mm < 10 ? "oh " + mm : mm}`;
  };
  BP.registerGame({
    id: "clock",
    world: "math",
    title: "Tick-Tock Time",
    icon: "⏰",
    how: "Read the clock. The short hand shows the hour, the long hand shows the minutes.",
    levels: [
      { name: "O'clock", g: 2, std: "1.MD.3" },
      { name: "Half past", g: 2, std: "1.MD.3" },
      { name: "Quarter hours", g: 3, std: "2.MD.7" },
      { name: "5 minutes", g: 3, std: "2.MD.7" },
      { name: "To the minute", g: 4, std: "3.MD.1" },
    ],
    play(api) {
      const L = api.level;
      const mins = [[0], [0, 30], [0, 15, 30, 45], [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], Array.from({ length: 60 }, (_, k) => k)][L - 1];
      let last = "";
      BP.quiz(api, {
        rounds: 8,
        make() {
          let hh, mm;
          do {
            hh = between(1, 12);
            mm = pick(mins);
          } while (fmt(hh, mm) === last);
          last = fmt(hh, mm);
          const opts = new Set([fmt(hh, mm)]);
          while (opts.size < 4) {
            const r = Math.random();
            const h2 = r < 0.4 ? ((hh + between(1, 11) - 1) % 12) + 1 : hh;
            const m2 = r < 0.4 ? mm : L === 1 ? 0 : L === 5 ? (mm + pick([-5, -3, -2, -1, 1, 2, 3, 5, 10]) + 60) % 60 : pick(mins.length > 1 ? mins : [0, 30]);
            if (L === 1 && h2 === hh) continue;
            opts.add(fmt(h2, m2));
            if (opts.size < 4 && L === 1) opts.add(fmt(((hh + between(1, 11) - 1) % 12) + 1, 0));
          }
          return {
            prompt: "What time is it?",
            speak: "What time does the clock show?",
            visual: clockSVG(hh, mm),
            choices: shuffle([...opts]).map((t) => ({ label: t, value: t, aria: t })),
            answer: fmt(hh, mm),
            after: () => BP.say(`It's ${words(hh, mm)}!`),
          };
        },
      });
    },
  });
  void say;
})(window.BP);
