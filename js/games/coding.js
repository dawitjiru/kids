/* Robot Bay: sequencing and loops with a programmable robot, plus patterns. */
(function (BP) {
  "use strict";
  const { h, shuffle, pick, sample, between } = BP;

  /* S start · G goal · * star (collect all) · # rock · ~ water · . path */
  const PUZZLES = [
    { name: "First steps", map: ["....", "S..G", "....", "...."] },
    { name: "Going down", map: [".S..", "....", "....", ".G.."] },
    { name: "Turn the corner", map: ["S..#", "##..", "#...", "###G"] },
    { name: "Grab the star", map: ["S.*.", "....", ".#..", "...G"] },
    { name: "Snake path", map: ["S...", "###.", "....", "G###"] },
    { name: "Star garden", map: ["S.#..", "..#*.", "*....", ".##..", "...~G"] },
    { name: "Around the pond", map: ["S....", ".~~~.", ".~*~.", ".~.~.", "G...."] },
    { name: "Rocky road", map: ["S.#*.", "#...#", "..#..", "*#...", "...#G"] },
    { name: "Loop it!", loops: true, map: ["S.....", "......", "......", "......", "......", ".....G"] },
    { name: "Big zigzag", loops: true, map: ["S.....", "#####.", "......", ".#####", "......", "#####G"] },
    { name: "Star line", loops: true, map: ["S..*..", "#####.", "*.....", ".#####", "..*...", "#####G"] },
    { name: "Spiral", loops: true, map: ["S.....", "#####.", ".*..#.", ".#G.#.", ".####.", "......"] },
    { name: "The long way", loops: true, map: ["S......", "######.", "..*....", ".######", ".......", "######.", "G.....*"] },
    { name: "Treasure maze", loops: true, map: ["S..#*..", ".#.#.#.", ".#...#.", ".###.#.", "*....#.", "#####..", "G......"] },
    { name: "Robot master", loops: true, map: ["S.....*", "~~~~~#.", "*......", ".~~~~~~", "......*", "~~~~~~.", "G......"] },
  ];
  const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  const ARROW = { up: BP.ICON.up, down: BP.ICON.up.replace("<svg", '<svg style="transform:rotate(180deg)"'), left: BP.ICON.up.replace("<svg", '<svg style="transform:rotate(-90deg)"'), right: BP.ICON.up.replace("<svg", '<svg style="transform:rotate(90deg)"') };

  function parse(p) {
    const n = p.map.length;
    const cells = p.map.map((r) => r.split(""));
    let start, goal;
    const stars = [];
    cells.forEach((r, y) =>
      r.forEach((c, x) => {
        if (c === "S") start = [y, x];
        if (c === "G") goal = [y, x];
        if (c === "*") stars.push([y, x]);
      }),
    );
    return { n, cells, start, goal, stars };
  }
  const blocked = (P, y, x) => y < 0 || x < 0 || y >= P.n || x >= P.n || "#~".includes(P.cells[y][x]);

  /** Fewest blocks that solve the puzzle (BFS over position + stars collected). */
  function solve(p, loops) {
    const P = parse(p);
    const full = (1 << P.stars.length) - 1;
    const starAt = (y, x) => P.stars.findIndex(([a, b]) => a === y && b === x);
    const key = (y, x, m) => (y * 16 + x) * 256 + m;
    const seen = new Set([key(...P.start, 0)]);
    let frontier = [[...P.start, 0]];
    for (let d = 1; d < 80 && frontier.length; d++) {
      const next = [];
      for (const [y0, x0, m0] of frontier) {
        for (const [dy, dx] of Object.values(DIRS)) {
          let y = y0, x = x0, m = m0;
          for (let k = 1; k <= (loops ? P.n : 1); k++) {
            y += dy;
            x += dx;
            if (blocked(P, y, x)) break;
            const s = starAt(y, x);
            if (s >= 0) m |= 1 << s;
            if (m === full && y === P.goal[0] && x === P.goal[1]) return d;
            const kk = key(y, x, m);
            if (!seen.has(kk)) {
              seen.add(kk);
              next.push([y, x, m]);
            }
          }
        }
      }
      frontier = next;
    }
    return 99;
  }
  /** A puzzle drawn mirrored and/or flipped, so each level has up to four
      boards with the same difficulty. Tests turn this off with BP.ROBO.vary. */
  function variant(p) {
    if (!BP.ROBO.vary) return p;
    let map = p.map;
    if (Math.random() < 0.5) map = map.map((r) => [...r].reverse().join(""));
    if (Math.random() < 0.5) map = [...map].reverse();
    return { ...p, map };
  }
  BP.ROBO = { PUZZLES, solve, variant, vary: true };

  BP.registerGame({
    id: "robo-path",
    world: "coding",
    title: "Robo Path",
    icon: "🤖",
    how: "Give the robot arrow steps to reach the flag. Collect every star on the way!",
    // Pre-K and K: short paths; Grade 1: turns; Grade 2: stars and obstacles;
    // Grade 3: loops (CSTA K-2 1A-AP-10, grades 3-5 1B-AP-10).
    levels: PUZZLES.map((p, i) => ({ name: p.name, g: [0, 1, 2, 2, 3, 3, 3, 3][i] ?? 4, std: i < 8 ? "CSTA 1A-AP-10" : "CSTA 1B-AP-10" })),
    unlockAt: 1,
    play(api) {
      const puzzle = variant(PUZZLES[api.level - 1]);
      const P = parse(puzzle);
      const loops = !!puzzle.loops;
      const par = solve(puzzle, loops);
      const stepPar = solve(puzzle, false);
      const limit = loops ? par + 1 : Math.max(12, par + 4);
      let program = [];
      let running = false, attempts = 0;

      const board = h("div.grid-board", { style: `--n:${P.n}` });
      const cellEls = [];
      P.cells.forEach((r, y) =>
        r.forEach((c, x) => {
          const el = h("div.cell" + (c === "#" ? ".rock" : ""), c === "#" ? "🪨" : c === "~" ? "🌊" : c === "G" ? "🏁" : c === "*" ? h("span.emoji.star", "⭐") : "");
          if (c === "~") el.style.background = "#8fd3ff";
          cellEls.push(el);
          board.append(el);
        }),
      );
      const bot = h("div.bot.emoji", "🤖");
      board.append(bot);
      const place = (y, x) => {
        // --pad and --gap come from the board's CSS, so phones can shrink them.
        const cell = `((100% - 2 * var(--pad) - ${P.n - 1} * var(--gap)) / ${P.n})`;
        bot.style.width = `calc${cell}`;
        bot.style.height = bot.style.width;
        bot.style.left = `calc(var(--pad) + ${cell} * ${x} + var(--gap) * ${x})`;
        bot.style.top = `calc(var(--pad) + ${cell} * ${y} + var(--gap) * ${y})`;
      };
      place(...P.start);

      const progEl = h("div.program", { "aria-label": "Your program", role: "list" });
      const count = h("span.muted", { style: "font-size:15px;font-weight:900" });
      const fb = h("div.feedback");
      function drawProgram() {
        progEl.replaceChildren(
          ...program.map((c, k) =>
            h(
              "button.cmd" + (c.n > 1 ? ".loop" : ""),
              { role: "listitem", "aria-label": `${c.d} ${c.n > 1 ? c.n + " times" : ""}, tap to remove`, onclick: () => !running && (program.splice(k, 1), BP.sfx("tap"), drawProgram()) },
              BP.frag(`<span style="display:contents">${ARROW[c.d]}</span>`),
              c.n > 1 ? h("span.times", "×" + c.n) : null,
            ),
          ),
        );
        count.textContent = `${program.length} / ${limit} blocks`;
        palette.querySelectorAll("[data-d]").forEach((b) => (b.disabled = running || program.length >= limit));
        if (loopBtn) loopBtn.disabled = running || !program.length;
      }
      const palette = h("div.palette");
      ["up", "down", "left", "right"].forEach((d) =>
        palette.append(
          h("button.cmd", {
            "data-d": d,
            "aria-label": "Add " + d,
            onclick: () => {
              if (running || program.length >= limit) return;
              BP.sfx("pick");
              program.push({ d, n: 1 });
              drawProgram();
            },
          }, BP.frag(`<span style="display:contents">${ARROW[d]}</span>`)),
        ),
      );
      let loopBtn = null;
      if (loops) {
        loopBtn = h("button.cmd.loop", {
          style: "grid-column:1/-1;font-size:20px",
          "aria-label": "Repeat the last block",
          onclick: () => {
            if (running || !program.length) return;
            const last = program[program.length - 1];
            last.n = last.n >= P.n - 1 ? 1 : last.n + 1;
            BP.sfx("pick");
            drawProgram();
          },
        }, "🔁 Repeat last block ×2, ×3…");
        palette.append(loopBtn);
      }
      const runBtn = h("button.btn.good", { style: "width:100%", onclick: run }, BP.icon("play"), "Run!");
      const tools = h(
        "div.row",
        h("button.btn.small.ghost", { onclick: () => !running && (program.pop(), drawProgram()), "aria-label": "Undo" }, BP.icon("undo"), h("span.lbl", "Undo")),
        h("button.btn.small.ghost", { onclick: () => !running && ((program = []), drawProgram(), reset()), "aria-label": "Clear" }, BP.icon("trash"), h("span.lbl", "Clear")),
      );
      const goal = h(
        "p.robo-goal",
        loops
          ? `Use loops! You only have ${limit} blocks. Add an arrow, then tap 🔁 to repeat it. ⭐⭐⭐ = ${par} blocks.`
          : `Reach the 🏁${P.stars.length ? " and collect every ⭐" : ""}. ⭐⭐⭐ = ${par} blocks.`,
      );
      const levelBtn = h("button.btn.small.accent", { onclick: chooseLevel }, `Puzzle ${api.level} / ${PUZZLES.length}`);
      const panel = h("div.code-panel", h("h3", "Your code", count), progEl, palette, tools, runBtn, goal, levelBtn);

      api.prompt(loops ? "Use loops to save blocks!" : "Program the robot to reach the flag!", loops ? "Use repeat blocks to reach the flag with only a few blocks." : "Tap the arrows to tell the robot where to go. Then press run!");
      api.stage.append(h("div.robo", board, panel), fb);
      drawProgram();
      api.progress(0, 1);

      function reset() {
        place(...P.start);
        cellEls.forEach((c) => c.classList.remove("trail"));
        P.stars.forEach(([y, x]) => (cellEls[y * P.n + x].querySelector(".star")?.style.setProperty("opacity", "1")));
        bot.classList.remove("bonk", "win");
      }
      async function run() {
        if (running || !program.length) return;
        running = true;
        attempts++;
        reset();
        drawProgram();
        runBtn.disabled = true;
        fb.textContent = "";
        let [y, x] = P.start;
        const got = new Set();
        let fail = null;
        const blocks = progEl.children;
        outer: for (let k = 0; k < program.length; k++) {
          const c = program[k];
          blocks[k].classList.add("running");
          for (let r = 0; r < c.n; r++) {
            const [dy, dx] = DIRS[c.d];
            const ny = y + dy, nx = x + dx;
            if (blocked(P, ny, nx)) {
              bot.classList.add("bonk");
              BP.sfx("bonk");
              blocks[k].classList.add("bad");
              fail = ny < 0 || nx < 0 || ny >= P.n || nx >= P.n ? "Oops! The robot almost fell off the edge." : P.cells[ny][nx] === "~" ? "Splash! Robots can't swim." : "Bonk! The robot bumped into a rock.";
              break outer;
            }
            cellEls[y * P.n + x].classList.add("trail");
            y = ny;
            x = nx;
            place(y, x);
            BP.sfx("step");
            await BP.wait(BP.reduced ? 120 : 400);
            const si = P.stars.findIndex(([a, b]) => a === y && b === x);
            if (si >= 0 && !got.has(si)) {
              got.add(si);
              const st = cellEls[y * P.n + x].querySelector(".star");
              if (st) {
                st.style.opacity = "0";
                BP.burstAt(st, { n: 14 });
              }
              BP.sfx("coin");
            }
            if (y === P.goal[0] && x === P.goal[1] && got.size === P.stars.length) break outer;
          }
          blocks[k].classList.remove("running");
        }
        running = false;
        runBtn.disabled = false;
        if (!document.body.contains(board)) return;
        if (!fail && y === P.goal[0] && x === P.goal[1] && got.size === P.stars.length) {
          bot.classList.add("win");
          api.right(bot, "You did it!");
          fb.className = "feedback good";
          const used = program.length;
          const stars = used <= par ? 3 : used <= par + 2 ? 2 : 1;
          fb.textContent = stars === 3 ? "Perfect code!" : `Solved! Try it in ${par} blocks for 3 stars.`;
          api.later(() => api.finish({ stars, firstTry: attempts === 1 ? 1 : 0, total: 1 }), 1800);
          return;
        }
        if (!fail) fail = y === P.goal[0] && x === P.goal[1] ? "You reached the flag, but collect all the stars first!" : "The robot stopped before the flag. Add more steps!";
        fb.className = "feedback bad";
        fb.textContent = fail;
        api.wrong(bot, "Let's fix the code!");
        BP.say(fail + " Fix your code and try again.");
        drawProgram();
      }
      function chooseLevel() {
        const unl = BP.unlocked(api.def, api.profile);
        const band = BP.band(api.def, api.profile);
        const g = api.profile.games[api.def.id];
        const s = BP.sheet([
          h("h2", "Pick a puzzle"),
          h("div.level-grid", { style: "margin-top:16px" },
            PUZZLES.map((p, i) => {
              const n = i + 1, locked = n > unl;
              if (n < band.lo || n > band.hi) return null;
              return h("button.level-chip" + (n === api.level ? ".on" : "") + (locked ? ".locked" : ""), {
                disabled: locked,
                "aria-label": `Puzzle ${n} ${p.name}`,
                onclick: () => (s.close(), BP.go(`/play/robo-path/${n}`)),
              }, h("b", locked ? "🔒" : n), BP.stars(g?.best?.[n] || 0));
            }),
          ),
        ], { world: "coding" });
      }
      void stepPar;
    },
  });

  /* ---------- Pattern Machine ---------- */
  const SETS = [
    ["🔴", "🔵", "🟡", "🟢", "🟣", "🟠"],
    ["🍎", "🍌", "🍇", "🍓", "🍊", "🍐"],
    ["🐶", "🐱", "🐰", "🐸", "🐵", "🐼"],
    ["⭐", "❤️", "🔷", "🔺", "🌙", "☀️"],
    ["🚗", "🚌", "🚲", "🚀", "⛵", "🚂"],
    ["🌸", "🌻", "🌷", "🍀", "🍄", "🌵"],
    ["🐟", "🐙", "🦀", "🐳", "🐢", "🦈"],
    ["⚽", "🏀", "🎾", "🏈", "🏐", "⚾"],
    ["☀️", "☁️", "🌧️", "⛄", "🌈", "⚡"],
    ["🎸", "🥁", "🎺", "🎻", "🎹", "🎷"],
  ];
  const UNITS = { 1: ["AB"], 2: ["AAB", "ABB", "AB"], 3: ["ABC", "AABB", "ABBC", "ABAC"] };
  BP.registerGame({
    id: "patterns",
    world: "coding",
    title: "Pattern Machine",
    icon: "🧩",
    how: "Look at the pattern. What comes next?",
    levels: [
      { name: "AB patterns", g: 0 },
      { name: "Trickier patterns", g: 1 },
      { name: "ABC patterns", g: 2 },
      { name: "Number patterns", g: 3, std: "2.NBT.2" },
      { name: "Super sequences", g: 4, std: "3.OA.9" },
    ],
    play(api) {
      const L = api.level;
      BP.quiz(api, {
        rounds: 8,
        make() {
          if (L <= 3) {
            const unit = pick(UNITS[L]);
            const set = pick(SETS);
            const syms = sample(set, 3);
            const map = { A: syms[0], B: syms[1], C: syms[2] };
            const len = unit.length * 2 + between(1, unit.length);
            const seq = Array.from({ length: len + 1 }, (_, k) => map[unit[k % unit.length]]);
            const ans = seq.pop();
            const opts = shuffle([...new Set([ans, ...sample(set, 3, [ans])])].slice(0, L === 1 ? 3 : 4));
            return {
              prompt: "What comes <em>next</em>?",
              speak: "Look at the pattern. What comes next?",
              visual: h("div.pattern", seq.map((s, k) => h("span.pc.emoji", { style: `animation-delay:${k * 0.06}s` }, s)), h("span.pc.q", "?")),
              choices: opts.map((s) => ({ node: h("span.emoji", s), value: s, aria: s })),
              answer: ans,
            };
          }
          let seq, ans;
          if (L === 4) {
            const step = pick([1, 2, 5, 10, 3]);
            const start = pick([0, step, step * 2, between(1, 9)]);
            seq = Array.from({ length: 5 }, (_, k) => start + k * step);
            if (Math.random() < 0.3) seq.reverse();
          } else {
            const kind = pick(["mul", "add", "sub", "grow"]);
            if (kind === "mul") seq = Array.from({ length: 5 }, (_, k) => pick([1, 3])* 2 ** k);
            else if (kind === "add") {
              const st = pick([4, 6, 7, 8, 9, 11, 25]);
              const s0 = between(1, 20);
              seq = Array.from({ length: 5 }, (_, k) => s0 + k * st);
            } else if (kind === "sub") {
              const st = pick([3, 4, 5, 10]);
              const s0 = st * between(6, 10);
              seq = Array.from({ length: 5 }, (_, k) => s0 - k * st);
            } else seq = Array.from({ length: 5 }, (_, k) => 1 + (k * (k + 1)) / 2);
          }
          ans = seq.pop();
          const diff = Math.abs(seq[3] - seq[2]) || 1;
          const opts = shuffle([...new Set([ans, ans + diff, ans - diff, ans + 1].filter((x) => x >= 0))].slice(0, 4));
          while (opts.length < 4) opts.push(ans + opts.length * 2 + 3);
          return {
            prompt: "What number comes <em>next</em>?",
            speak: seq.join(", ") + ". What comes next?",
            visual: h("div.pattern", seq.map((s) => h("span.pc", s)), h("span.pc.q", "?")),
            choices: shuffle(opts).map((x) => ({ label: x, value: x })),
            answer: ans,
          };
        },
      });
    },
  });
})(window.BP);
