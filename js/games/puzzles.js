/* Puzzle Park: memory, shapes & colours, and the paint studio.
   Also defines BP.memory, the card-matching engine. */
(function (BP) {
  "use strict";
  const { h, frag, shuffle, pick, sample } = BP;

  /* ---------- memory engine ---------- */
  /** pairs: [[faceA, faceB], …] where a face is {label?, emoji?, say?} */
  BP.memory = (api, { pairs, cols = 4, matchSay }) => {
    const cards = shuffle(pairs.flatMap((pr, id) => pr.map((f) => ({ ...f, id }))));
    const grid = h("div.memory", { style: `--cols:${cols};--w-max:${cols * 150}px` });
    let open = [], matched = 0, moves = 0, lock = false;
    const fb = h("div.feedback");
    api.prompt("Find the matching pairs!", "Flip two cards. Can you find the matching pairs?");
    api.progress(0, pairs.length);
    cards.forEach((c, k) => {
      const face = h("div.face", c.emoji ? h("span", { style: "display:grid;gap:2px;justify-items:center" }, h("span.emoji", c.emoji), c.label ? h("span", { style: "font-size:clamp(14px,2.4vw,22px)" }, c.label) : null) : c.label);
      const el = h("button.mcard", { "aria-label": "Card " + (k + 1), style: `animation:pop-in .4s ${k * 0.03}s both` }, h("div.in", h("div.back", "?"), face));
      el.onclick = () => {
        if (lock || el.classList.contains("flip") || el.classList.contains("done")) return;
        BP.sfx("flip");
        el.classList.add("flip");
        el.setAttribute("aria-label", c.label || c.say || "card");
        if (c.say) BP.say(c.say);
        open.push({ el, c });
        if (open.length === 2) {
          moves++;
          lock = true;
          const [a, b] = open;
          if (a.c.id === b.c.id) {
            setTimeout(() => {
              a.el.classList.add("done");
              b.el.classList.add("done");
              a.el.disabled = b.el.disabled = true;
              matched++;
              api.progress(matched, pairs.length);
              api.right(b.el);
              if (matchSay) BP.say(matchSay(a.c, b.c));
              open = [];
              lock = false;
              if (matched === pairs.length) {
                const n = pairs.length;
                const stars = moves <= Math.ceil(n * 1.5) ? 3 : moves <= Math.ceil(n * 2.3) ? 2 : 1;
                fb.className = "feedback good";
                fb.textContent = `All pairs found in ${moves} moves!`;
                // accuracy for the parent report: 1.5 moves per pair counts as perfect
                const firstTry = Math.round(n * Math.min(1, (n * 1.5) / moves));
                api.later(() => api.finish({ stars, firstTry, total: n }), 1400);
              }
            }, 450);
          } else {
            setTimeout(() => {
              a.el.classList.remove("flip");
              b.el.classList.remove("flip");
              a.el.setAttribute("aria-label", "Card");
              b.el.setAttribute("aria-label", "Card");
              open = [];
              lock = false;
            }, 1000);
          }
        }
      };
      grid.append(el);
    });
    api.stage.append(grid, fb);
  };

  const MEMORY_SETS = [
    ["🐶", "🐱", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐧", "🦉", "🐙"],
    ["🍎", "🍌", "🍇", "🍓", "🍒", "🍉", "🍍", "🥕", "🌽", "🍩", "🍪", "🧁", "🍕", "🥨", "🍦", "🍋"],
    ["🚗", "🚌", "🚂", "🚀", "🚁", "⛵", "🚲", "🛸", "🚜", "🚒", "🏎️", "✈️"],
    ["🐳", "🐬", "🐟", "🐠", "🐡", "🦈", "🐙", "🦑", "🦀", "🦞", "🐢", "🦭", "🐚", "🐋"],
    ["⚽", "🏀", "🏈", "⚾", "🎾", "🏐", "🏓", "🏸", "🥊", "⛸️", "🛹", "🎳"],
    ["🎸", "🥁", "🎺", "🎷", "🎻", "🎹", "🪕", "🎤", "🎧", "📯"],
    ["☀️", "🌙", "⭐", "☁️", "🌧️", "⛈️", "❄️", "🌈", "🌪️", "🌊", "🔥", "⚡"],
    ["🦄", "🐉", "🧚", "🧜", "🧞", "🏰", "👑", "🪄", "🔮", "💎", "🗝️", "📜"],
  ];
  BP.registerGame({
    id: "memory",
    world: "art",
    title: "Memory Match",
    icon: "🎴",
    how: "Flip two cards at a time and remember where the pictures are.",
    levels: [
      { name: "3 pairs", g: 0 },
      { name: "6 pairs", g: 1 },
      { name: "8 pairs", g: 2 },
      { name: "10 pairs", g: 3 },
    ],
    play(api) {
      const n = [3, 6, 8, 10][api.level - 1];
      const set = sample(pick(MEMORY_SETS), n);
      BP.memory(api, { pairs: set.map((e) => [{ emoji: e }, { emoji: e }]), cols: n === 3 ? 3 : n === 10 ? 5 : 4 });
    },
  });

  /* ---------- shapes & colours ---------- */
  const COLORS = {
    red: "#ef4444", blue: "#3b82f6", green: "#22c55e", yellow: "#facc15", purple: "#a855f7", orange: "#f97316", pink: "#ec4899", brown: "#92591f",
  };
  const poly = (n, r = 44, rot = -90) =>
    Array.from({ length: n }, (_, k) => {
      const a = ((rot + (360 / n) * k) * Math.PI) / 180;
      return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  const SHAPES = {
    circle: { sides: 0, d: (c) => `<circle cx="50" cy="50" r="42" fill="${c}"/>` },
    square: { sides: 4, d: (c) => `<rect x="10" y="10" width="80" height="80" rx="6" fill="${c}"/>` },
    triangle: { sides: 3, d: (c) => `<polygon points="50,8 93,88 7,88" fill="${c}" stroke-linejoin="round"/>` },
    rectangle: { sides: 4, d: (c) => `<rect x="4" y="24" width="92" height="52" rx="6" fill="${c}"/>` },
    star: { sides: 10, d: (c) => `<polygon points="${Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 19 : 46, a = ((-90 + 36 * k) * Math.PI) / 180; return `${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`; }).join(" ")}" fill="${c}"/>` },
    heart: { sides: 0, d: (c) => `<path d="M50 88 C10 60 6 30 26 20 C40 13 50 26 50 32 C50 26 60 13 74 20 C94 30 90 60 50 88Z" fill="${c}"/>` },
    oval: { sides: 0, d: (c) => `<ellipse cx="50" cy="50" rx="44" ry="28" fill="${c}"/>` },
    diamond: { sides: 4, d: (c) => `<polygon points="50,6 86,50 50,94 14,50" fill="${c}"/>` },
    pentagon: { sides: 5, d: (c) => `<polygon points="${poly(5)}" fill="${c}"/>` },
    hexagon: { sides: 6, d: (c) => `<polygon points="${poly(6, 44, 0)}" fill="${c}"/>` },
    octagon: { sides: 8, d: (c) => `<polygon points="${poly(8, 44, 22.5)}" fill="${c}"/>` },
  };
  const shapeSVG = (s, c) => `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true"><g stroke="rgb(0 0 0 / .12)" stroke-width="3">${SHAPES[s].d(COLORS[c] || c)}</g></svg>`;
  BP.shapeSVG = shapeSVG;

  BP.registerGame({
    id: "shapes",
    world: "art",
    title: "Shapes & Colors",
    icon: "🔷",
    how: "Listen carefully and tap the right shape or color.",
    levels: [
      { name: "Colors", g: 0 },
      { name: "Shapes", g: 0, std: "K.G.2" },
      { name: "Color + shape", g: 1, std: "K.G.2" },
      { name: "Count the sides", g: 3, std: "2.G.1" },
    ],
    play(api) {
      const L = api.level;
      const basic = ["circle", "square", "triangle", "rectangle", "star", "heart", "oval", "diamond"];
      const cnames = Object.keys(COLORS);
      BP.quiz(api, {
        rounds: 8,
        make() {
          if (L === 1) {
            const cs = sample(cnames, 4);
            const ans = cs[0];
            const shp = pick(basic);
            return {
              prompt: `Tap the <em style="color:${COLORS[ans]}">${ans}</em> one!`,
              speak: `Tap the ${ans} one!`,
              choices: shuffle(cs).map((c) => ({ html: shapeSVG(shp, c), value: c, aria: c })),
              answer: ans,
              after: () => BP.say(ans + "!"),
            };
          }
          if (L === 2) {
            const ss = sample(basic, 4);
            const ans = ss[0];
            const col = pick(cnames);
            return {
              prompt: `Tap the <em>${ans}</em>!`,
              speak: `Tap the ${ans}!`,
              choices: shuffle(ss).map((s) => ({ html: shapeSVG(s, col), value: s, aria: s })),
              answer: ans,
              after: () => BP.say(`A ${ans}!`),
            };
          }
          if (L === 3) {
            const s1 = pick(basic), c1 = pick(cnames);
            const pool = [];
            // distractors share either the colour or the shape, so both words matter
            pool.push([s1, pick(cnames.filter((c) => c !== c1))]);
            pool.push([pick(basic.filter((s) => s !== s1)), c1]);
            pool.push([pick(basic.filter((s) => s !== s1)), pick(cnames.filter((c) => c !== c1))]);
            const opts = shuffle([[s1, c1], ...pool]);
            return {
              prompt: `Tap the <em>${c1} ${s1}</em>!`,
              speak: `Tap the ${c1} ${s1}!`,
              choices: opts.map(([s, c]) => ({ html: shapeSVG(s, c), value: s + c, aria: `${c} ${s}` })),
              answer: s1 + c1,
            };
          }
          const sided = ["triangle", "square", "pentagon", "hexagon", "octagon"];
          const ss = sample(sided, 4);
          const ans = ss[0];
          const n = SHAPES[ans].sides;
          return {
            prompt: `Which shape has <em>${n} sides</em>?`,
            speak: `Which shape has ${n} sides?`,
            choices: shuffle(ss).map((s) => ({ node: h("span", frag(shapeSVG(s, pick(cnames))), h("small", s)), value: s, aria: s })),
            answer: ans,
            after: () => BP.say(`A ${ans} has ${n} sides!`),
          };
        },
      });
    },
  });

  /* ---------- Paint Studio ---------- */
  const F = (id, d, fill = "#ffffff") => d.replace("/>", ` data-fill="${id}" fill="${fill}" stroke="#2c2c3a" stroke-width="3" stroke-linejoin="round"/>`);
  const PAGES = [
    {
      icon: "🏡", name: "Sunny house",
      svg: () => [
        F("sky", '<rect x="0" y="0" width="400" height="220"/>'),
        F("ground", '<path d="M0 220 Q100 200 200 214 T400 206 V300 H0Z"/>'),
        F("sun", '<circle cx="330" cy="60" r="32"/>'),
        F("cloud", '<path d="M60 70 a22 22 0 0 1 40 -10 a26 26 0 0 1 48 8 a18 18 0 0 1 4 34 h-88 a18 18 0 0 1 -4 -32z"/>'),
        F("house", '<rect x="120" y="140" width="140" height="100"/>'),
        F("roof", '<polygon points="105,145 190,80 275,145"/>'),
        F("door", '<rect x="172" y="180" width="36" height="60" rx="4"/>'),
        F("win1", '<rect x="134" y="160" width="28" height="28"/>'),
        F("win2", '<rect x="218" y="160" width="28" height="28"/>'),
        F("trunk", '<rect x="318" y="170" width="18" height="60"/>'),
        F("leaves", '<circle cx="327" cy="152" r="38"/>'),
        F("flower", '<circle cx="60" cy="250" r="12"/>'),
        F("flower2", '<circle cx="96" cy="262" r="10"/>'),
      ].join(""),
    },
    {
      icon: "🐠", name: "Happy fish",
      svg: () => [
        F("sea", '<rect x="0" y="0" width="400" height="300"/>'),
        F("sand", '<path d="M0 250 Q120 230 220 246 T400 240 V300 H0Z"/>'),
        F("tail", '<polygon points="270,150 340,100 340,200"/>'),
        F("body", '<ellipse cx="190" cy="150" rx="100" ry="66"/>'),
        F("fin", '<path d="M170 88 Q200 50 240 96Z"/>'),
        F("fin2", '<path d="M180 210 Q200 246 230 206Z"/>'),
        F("stripe", '<path d="M210 90 Q230 150 210 210 L232 206 Q252 150 232 96Z"/>'),
        F("eye", '<circle cx="132" cy="134" r="16"/>'),
        F("weed1", '<path d="M40 250 Q20 200 46 160 Q60 200 52 250Z"/>'),
        F("weed2", '<path d="M360 246 Q340 196 368 150 Q382 200 372 246Z"/>'),
        F("bub1", '<circle cx="86" cy="70" r="12"/>'),
        F("bub2", '<circle cx="64" cy="40" r="8"/>'),
        F("shell", '<path d="M290 260 a18 18 0 0 1 36 0z"/>'),
      ].join(""),
    },
    {
      icon: "🚀", name: "Space trip",
      svg: () => [
        F("space", '<rect x="0" y="0" width="400" height="300"/>'),
        F("planet", '<circle cx="320" cy="220" r="56"/>'),
        F("ring", '<ellipse cx="320" cy="220" rx="86" ry="16"/>'),
        F("moon", '<circle cx="70" cy="60" r="28"/>'),
        F("flame", '<path d="M170 236 Q190 290 210 236Z"/>'),
        F("fin1", '<polygon points="156,190 130,236 166,226"/>'),
        F("fin2", '<polygon points="224,190 250,236 214,226"/>'),
        F("rocket", '<path d="M190 40 Q236 90 226 230 L154 230 Q144 90 190 40Z"/>'),
        F("nose", '<path d="M190 40 Q210 58 218 84 L162 84 Q170 58 190 40Z"/>'),
        F("window", '<circle cx="190" cy="130" r="20"/>'),
        F("star1", '<polygon points="100,180 105,194 120,194 108,203 113,218 100,209 87,218 92,203 80,194 95,194"/>'),
        F("star2", '<circle cx="290" cy="60" r="8"/>'),
      ].join(""),
    },
    {
      icon: "🦋", name: "Butterfly",
      svg: () => [
        F("bg", '<rect x="0" y="0" width="400" height="300"/>'),
        F("wing1", '<path d="M196 140 Q120 30 70 80 Q40 130 196 150Z"/>'),
        F("wing2", '<path d="M204 140 Q280 30 330 80 Q360 130 204 150Z"/>'),
        F("wing3", '<path d="M196 152 Q90 170 110 226 Q150 250 196 160Z"/>'),
        F("wing4", '<path d="M204 152 Q310 170 290 226 Q250 250 204 160Z"/>'),
        F("spot1", '<circle cx="120" cy="96" r="16"/>'),
        F("spot2", '<circle cx="280" cy="96" r="16"/>'),
        F("body", '<ellipse cx="200" cy="160" rx="10" ry="56"/>'),
        F("head", '<circle cx="200" cy="96" r="14"/>'),
        F("flowerA", '<circle cx="60" cy="256" r="20"/>'),
        F("flowerB", '<circle cx="340" cy="256" r="20"/>'),
        F("grass", '<path d="M0 280 Q200 250 400 280 V300 H0Z"/>'),
      ].join(""),
    },
  ];
  const PALETTE = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#14b8a6", "#3b82f6", "#6366f1", "#a855f7", "#ec4899", "#92591f", "#111827", "#ffffff", "#fde68a", "#bae6fd", "#bbf7d0", "#fbcfe8", "#d6d3d1", "#7dd3fc"];

  BP.registerGame({
    id: "paint",
    world: "art",
    title: "Paint Studio",
    icon: "🖌️",
    how: "Pick a color and tap a part of the picture to paint it. Make it yours!",
    levels: [{ name: "Free paint", g: 0 }],
    play(api) {
      let page = 0, color = PALETTE[0];
      const history = [];
      const card = h("div.canvas-card");
      const doneBtn = h("button.btn.good", { style: "width:100%" }, "🎉 I'm done!");
      const colors = h("div.colors", PALETTE.map((c, k) =>
        h("button.swatch" + (k === 0 ? ".on" : ""), { style: `--c:${c}`, "aria-label": "Color " + (k + 1), onclick: (e) => {
          color = c;
          BP.sfx("tap");
          colors.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("on", s === e.currentTarget));
        } }),
      ));
      const picks = h("div.page-picks", PAGES.map((p, k) => h("button" + (k === 0 ? ".on" : ""), { "aria-label": p.name, onclick: (e) => {
        page = k;
        picks.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.currentTarget));
        draw();
      } }, h("span.emoji", p.icon))));
      function draw() {
        history.length = 0;
        card.innerHTML = `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${PAGES[page].name}">${PAGES[page].svg()}</svg>`;
        card.querySelectorAll("[data-fill]").forEach((el) =>
          el.addEventListener("click", () => {
            history.push([el, el.getAttribute("fill")]);
            el.setAttribute("fill", color);
            BP.sfx("pop");
            check();
          }),
        );
        check();
      }
      function painted() {
        const all = [...card.querySelectorAll("[data-fill]")];
        return all.filter((e) => e.getAttribute("fill") !== "#ffffff").length / all.length;
      }
      function check() {
        const p = painted();
        api.progress(Math.round(p * 100), 100);
        doneBtn.disabled = p < 0.6;
        doneBtn.title = p < 0.6 ? "Paint a bit more first!" : "";
      }
      function save() {
        const svg = card.querySelector("svg");
        const data = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        img.onload = () => {
          const cv = document.createElement("canvas");
          cv.width = 1200;
          cv.height = 900;
          const ctx = cv.getContext("2d");
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          const a = document.createElement("a");
          a.download = `my-${PAGES[page].name.toLowerCase().replace(/\s+/g, "-")}.png`;
          a.href = cv.toDataURL("image/png");
          a.click();
          BP.toast("Picture saved!", "🖼️");
        };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
      }
      doneBtn.onclick = () => {
        if (painted() < 0.6) return api.pip("Paint a bit more first!", "oops");
        api.finish({ stars: 3, firstTry: 1, total: 1 });
      };
      const side = h(
        "div.paint-side",
        h("div.card", { style: "padding:14px" }, h("b", { style: "display:block;margin-bottom:10px" }, "Colors"), colors),
        h("div.row", { style: "flex-wrap:wrap" },
          h("button.btn.small.ghost", { onclick: () => { const x = history.pop(); if (x) x[0].setAttribute("fill", x[1]), check(); } }, BP.icon("undo"), "Undo"),
          h("button.btn.small.ghost", { onclick: save }, "💾 Save"),
        ),
        doneBtn,
        h("div.card", { style: "padding:14px" }, h("b", { style: "display:block;margin-bottom:10px" }, "Pictures"), picks),
      );
      api.prompt("Pick a color, then tap the picture to paint!");
      api.stage.append(h("div.paint", card, side));
      draw();
    },
  });
})(window.BP);
