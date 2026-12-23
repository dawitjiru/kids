/* Game engine: worlds, the game registry, the shared play screen, the quiz
   helper most games build on, and the results + rewards screen. */
(function (BP) {
  "use strict";
  const { h, frag, store } = BP;

  BP.WORLDS = [
    { id: "letters", name: "Letter Land", emoji: "🔤", blurb: "ABCs, phonics and letter sounds" },
    { id: "words", name: "Word Woods", emoji: "📚", blurb: "Spelling, reading and grammar" },
    { id: "math", name: "Number Mountain", emoji: "🔢", blurb: "Counting, adding and telling time" },
    { id: "science", name: "Discovery Lab", emoji: "🔬", blurb: "Your body, animals and nature" },
    { id: "coding", name: "Robot Bay", emoji: "🤖", blurb: "Code a robot and solve patterns" },
    { id: "art", name: "Puzzle Park", emoji: "🎨", blurb: "Memory, shapes, colours and art" },
  ];
  BP.world = (id) => BP.WORLDS.find((w) => w.id === id);

  const games = [];
  BP.games = games;
  BP.registerGame = (def) => {
    def.levels = def.levels || [{ name: "Play", g: 0 }];
    games.push(def);
  };
  BP.game = (id) => games.find((g) => g.id === id);
  /** Games families can play in a world (the super admin can switch games off). */
  BP.gameOn ||= () => true;
  BP.gamesIn = (world) => games.filter((g) => g.world === world && BP.gameOn(g.id));

  /** The levels that match this child's grade, as { lo, hi } level numbers.
      Levels run in grade order, so a grade's levels sit together. A game with
      nothing at the child's grade offers the grade just below as review; a game
      with neither doesn't fit the child (null). Never anything harder.
      The super admin previews every level. */
  BP.band = (def, p) => {
    if (BP.cloud?.isAdmin) return { lo: 1, hi: def.levels.length };
    const at = (G) => def.levels.map((L, i) => ((L.g ?? 0) === G ? i + 1 : 0)).filter(Boolean);
    let ns = at(p.grade);
    if (!ns.length && p.grade > 0) ns = at(p.grade - 1);
    return ns.length ? { lo: ns[0], hi: ns[ns.length - 1] } : null;
  };
  /** Does this game have material for this child's grade? */
  BP.fits = (def, p) => !!BP.band(def, p) && BP.gameOn(def.id);
  /** The games in a world that fit this child. */
  BP.gamesFor = (world, p) => BP.gamesIn(world).filter((g) => !!BP.band(g, p));
  /** First level of the child's grade. */
  BP.startLevel = (def, p) => BP.band(def, p)?.lo || 1;
  /** "Grade 1" style label for a level, from its grade band. */
  BP.levelGrade = (L) => BP.store.GRADES[BP.clamp(L.g ?? 0, 0, 4)].short;
  /** Highest level the child may pick: the top of their grade's levels. */
  BP.unlocked = (def, p) => BP.band(def, p)?.hi || 1;
  /** Level to offer by default: where the child has got to, inside their grade. */
  BP.currentLevel = (def, p) => {
    const b = BP.band(def, p) || { lo: 1, hi: def.levels.length };
    return BP.clamp(p.games[def.id]?.level || b.lo, b.lo, b.hi);
  };

  const PRAISE = ["Great job!", "You got it!", "Awesome!", "Super!", "Brilliant!", "Way to go!", "Fantastic!", "Yes! Well done!", "Wow, smart thinking!", "Perfect!"];
  const ENCOURAGE = ["Almost! Try again.", "Oops, try another one!", "Keep going, you can do it!", "Not quite. Have another go!", "Hmm, look again!"];
  BP.praise = () => BP.pick(PRAISE);
  BP.encourage = () => BP.pick(ENCOURAGE);

  /* ---------- game intro sheet ---------- */
  BP.openGame = (id) => {
    const def = BP.game(id);
    const p = store.current();
    if (!def || !p) return;
    if (!BP.gameOn(def.id)) return BP.toast("This game is switched off for now.", "⏸️");
    const band = BP.band(def, p);
    if (!band) return BP.toast("This game is for a different grade.", "🎒");
    let chosen = BP.currentLevel(def, p);
    const unl = band.hi;
    const g = p.games[def.id];
    const chips = h("div.levels");
    const draw = () => {
      chips.replaceChildren(
        ...def.levels.map((L, i) => {
          const n = i + 1;
          if (n < band.lo || n > band.hi) return null;
          const locked = n > unl;
          return h(
            "button.level-chip" + (n === chosen ? ".on" : "") + (locked ? ".locked" : ""),
            {
              disabled: locked,
              "aria-pressed": String(n === chosen),
              "aria-label": `Level ${n}, ${BP.levelGrade(L)}: ${L.name}${locked ? " (locked)" : ""}`,
              onclick: () => {
                BP.sfx("tap");
                chosen = n;
                draw();
              },
            },
            h("b", locked ? "🔒" : n),
            h("span.lc-txt", h("small.lc-grade", BP.levelGrade(L)), L.name),
            !locked ? BP.stars(g?.best?.[n] || 0) : null,
          );
        }),
      );
    };
    draw();
    const play = h("button.btn.big.good", { "data-autofocus": true, onclick: () => (BP.sfx("pick"), BP.go(`/play/${def.id}/${chosen}`)) }, BP.icon("play"), "Play!");
    BP.sheet(
      [
        h("div.gicon.emoji", def.icon),
        h("h2", def.title),
        h("p.how", def.how),
        band.hi > band.lo ? chips : null,
        play,
      ],
      { world: def.world, onClose: () => BP.hush() },
    );
    BP.say(def.title + ". " + def.how);
  };

  /* ---------- the play screen ---------- */
  BP.route("/play/:id/:level", (app, id, levelStr) => {
    const def = BP.game(id);
    const p = store.current();
    const band = def && p && BP.band(def, p);
    if (!def || !p || !BP.gameOn(def.id) || !band) return BP.go("/", true);
    if (BP.onBreak && BP.onBreak()) return;
    // Only the levels that match the child's grade, even from a typed address.
    const asked = parseInt(levelStr, 10) || band.lo;
    if (asked < band.lo || asked > band.hi) return BP.go(`/play/${def.id}/${BP.clamp(asked, band.lo, band.hi)}`, true);
    const level = asked;
    const world = BP.world(def.world);
    const cleanups = [];
    const timers = new Set();
    let finished = false;
    const t0 = Date.now();

    const root = h("div.play", { style: `--w:var(--w-${def.world});--wd:var(--w-${def.world}-d)` });
    const bar = h("i");
    const sayBtn = h("button.icon-btn", { "aria-label": "Hear it again", title: "Hear it again" }, BP.icon("speaker"));
    const coinPill = h("span.pill.coins", h("span.emoji", "🪙"), h("span.n", p.coins));
    const top = h(
      "div.play-top",
      h("button.icon-btn", { "aria-label": "Back", onclick: () => (BP.sfx("tap"), BP.go("/world/" + def.world)) }, BP.icon("back")),
      h("h2", h("span.emoji", def.icon), h("span.t", def.title), h("span.lv", def.levels.length > 1 ? "· Lv " + level : "")),
      h("div.track", { role: "progressbar", "aria-label": "Progress", "aria-valuemin": 0, "aria-valuemax": 100 }, bar),
      sayBtn,
      coinPill,
    );
    const stage = h("div.stage");
    const pip = BP.mascot();
    const bubble = h("div.bubble", { "aria-hidden": "true" });
    const live = h("div.sr-only", { "aria-live": "polite" });
    root.append(top, stage, h("div.play-mascot", pip, bubble), live);
    app.append(root);

    let bubbleTimer = 0;
    let lastSpeech = def.how;
    const api = {
      def, level, levelDef: def.levels[level - 1], profile: p, world, stage, root,
      grade: p.grade,
      /** Show the main instruction (HTML allowed, app-authored) and read it out. */
      prompt(html, speak) {
        let el = stage.querySelector(":scope > .prompt");
        const text = speak ?? html.replace(/<[^>]+>/g, "");
        lastSpeech = text;
        const node = h("div.prompt", h("button.say", { "aria-label": "Hear it again", onclick: () => api.say(lastSpeech) }, BP.icon("speaker")), h("h2", { html }));
        if (el) el.replaceWith(node);
        else stage.prepend(node);
        live.textContent = text;
        api.say(text);
        return node;
      },
      say(text) {
        lastSpeech = text ?? lastSpeech;
        const btns = root.querySelectorAll(".say");
        return BP.say(lastSpeech, { onStart: () => btns.forEach((b) => b.classList.add("talking")) }).then(() =>
          btns.forEach((b) => b.classList.remove("talking")),
        );
      },
      sayOnly: (text) => BP.say(text),
      progress(done, total) {
        const pct = Math.round((100 * done) / Math.max(1, total));
        bar.style.width = pct + "%";
        top.querySelector(".track").setAttribute("aria-valuenow", pct);
      },
      pip(text, mood) {
        bubble.textContent = text;
        bubble.classList.add("show");
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => bubble.classList.remove("show"), 2200);
        if (mood) {
          pip.classList.remove("happy", "oops");
          void pip.getBoundingClientRect();
          pip.classList.add(mood);
        }
      },
      /** Celebrate a correct answer at an element. */
      right(el, text) {
        BP.sfx("right");
        if (el) BP.burstAt(el);
        const t = text || BP.praise();
        api.pip(t, "happy");
        live.textContent = t;
      },
      wrong(el, text) {
        BP.sfx("wrong");
        const t = text || BP.encourage();
        api.pip(t, "oops");
        live.textContent = t;
        if (navigator.vibrate) try { navigator.vibrate(60); } catch {}
      },
      later(fn, ms) {
        const id = setTimeout(() => {
          timers.delete(id);
          if (!finished) fn();
        }, ms);
        timers.add(id);
        return id;
      },
      onCleanup: (fn) => cleanups.push(fn),
      clear() {
        [...stage.children].forEach((c) => c.remove());
      },
      /** End the round. stars default from first-try accuracy. */
      finish({ firstTry = 0, total = 1, stars } = {}) {
        if (finished) return;
        finished = true;
        timers.forEach(clearTimeout);
        api.progress(1, 1);
        const acc = total ? firstTry / total : 1;
        const s = stars ?? (acc >= 0.9 ? 3 : acc >= 0.65 ? 2 : 1);
        const ms = Date.now() - t0;
        const res = store.record(p, { gameId: def.id, level, stars: s, firstTry, total, ms, maxLevel: band.hi, unlockAt: def.unlockAt || 2 });
        cleanups.forEach((f) => { try { f(); } catch {} });
        cleanups.length = 0;
        res.unlockedNew = !!res.levelUp && level < band.hi;
        res.canAdvance = level < band.hi && s >= (def.unlockAt || 2);
        results(root, { def, level, stars: s, res, firstTry, total, p });
      },
    };
    sayBtn.onclick = () => api.say();

    // keyboard shortcuts 1-9 for choices
    const onKey = (e) => {
      if (e.target.closest("input,textarea,select")) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) {
        const btns = stage.querySelectorAll(".choices > .choice:not(:disabled)");
        const all = stage.querySelectorAll(".choices > .choice");
        const b = all[n - 1];
        if (b && [...btns].includes(b)) b.click();
      }
    };
    document.addEventListener("keydown", onKey);

    try {
      def.play(api);
    } catch (err) {
      console.error(err);
      stage.replaceChildren(h("div.card", "Oops, this game had a hiccup. Please go back and try again."));
    }

    return () => {
      finished = true;
      timers.forEach(clearTimeout);
      cleanups.forEach((f) => { try { f(); } catch {} });
      document.removeEventListener("keydown", onKey);
    };
  });

  /* ---------- results ---------- */
  function results(root, { def, level, stars, res, firstTry, total, p }) {
    const stage = root.querySelector(".stage");
    root.querySelector(".play-mascot")?.remove();
    const starEls = [0, 1, 2].map(() => h("span", "⭐"));
    const msg = stars === 3 ? "Amazing!" : stars === 2 ? "Great work!" : "Good try!";
    const coins = h("span.n", "0");
    const actions = h("div.actions");
    const next = res.canAdvance;
    if (next) actions.append(h("button.btn.big.good", { onclick: () => BP.go(`/play/${def.id}/${level + 1}`) }, "Next level", BP.icon("play")));
    actions.append(
      h("button.btn" + (next ? ".accent" : ".big.good"), { onclick: () => BP.render() }, "Play again"),
      h("button.btn.ghost", { onclick: () => BP.go("/world/" + def.world) }, "More games"),
    );
    const card = h(
      "div.card.results",
      BP.mascot("happy"),
      h("h1", msg),
      h("div.big-stars", { "aria-label": `${stars} stars` }, starEls),
      total > 1 ? h("p.muted", { style: "font-weight:800" }, `${firstTry} of ${total} right on the first try`) : null,
      res.unlockedNew ? h("div.levelup", `⬆️ Level ${level + 1} unlocked!`) : null,
      h("div.rewards", h("div.reward", h("span.emoji", "🪙"), "+", coins), h("div.reward", { style: "animation-delay:.15s" }, h("span.emoji", "✨"), `+${10 + stars * 10} XP`)),
      res.sticker
        ? h(
            "div",
            h("p", { style: "font-weight:900;margin-bottom:6px" }, "New sticker for your book!"),
            h("div.sticker-reveal", h("div.inner", h("div.side.back"), h("div.side.front.emoji", res.sticker))),
          )
        : null,
      actions,
    );
    card.querySelector(".mascot").style.cssText = "margin:0 auto -6px;width:110px;height:110px";
    stage.replaceChildren(card);
    BP.sfx("win");
    BP.confetti({ n: 140 });
    starEls.forEach((el, i) => {
      if (i < stars)
        setTimeout(() => {
          el.classList.add("on");
          BP.sfx("star");
          BP.burstAt(el, { n: 18 });
        }, 350 + i * 380);
    });
    // count up coins
    let shown = 0;
    const iv = setInterval(() => {
      shown = Math.min(res.coins, shown + 1);
      coins.textContent = shown;
      if (shown % 3 === 0) BP.sfx("coin");
      if (shown >= res.coins) clearInterval(iv);
    }, 50);
    root.querySelector(".coins .n").textContent = p.coins;
    if (res.unlockedNew) setTimeout(() => BP.sfx("levelup"), 1300);
    BP.say(`${msg} You earned ${stars} ${stars === 1 ? "star" : "stars"}!` + (res.unlockedNew ? " You unlocked the next level!" : "") + (res.sticker ? " And a new sticker!" : ""));
  }

  /* ---------- quiz helper ---------- */
  /**
   * Runs a multiple-choice round.
   * make(i) returns { prompt, speak?, visual?, choices:[{label|html|node, value, aria, cls}], answer, cols?, text?, after? }
   */
  BP.quiz = (api, { rounds = 8, make, delay = 1100 }) => {
    let i = 0, firstTry = 0, missed = false, locked = false;
    const fb = h("div.feedback", { "aria-hidden": "true" });
    function next() {
      if (i >= rounds) return api.finish({ firstTry, total: rounds });
      api.progress(i, rounds);
      const q = make(i);
      missed = false;
      locked = false;
      api.clear();
      api.prompt(q.prompt, q.speak);
      if (q.visual) {
        const v = typeof q.visual === "string" ? frag(`<div class="visual">${q.visual}</div>`) : h("div.visual", q.visual);
        api.stage.append(v);
      }
      const cols = q.cols || Math.min(4, q.choices.length);
      // Phones squeeze to 2 columns, except 3-wide rows and short labels like "48".
      const short = !q.text && q.choices.every((c) => c.label != null && !c.node && !c.html && String(c.label).length <= 5);
      const grid = h("div.choices" + (cols === 3 ? ".c3" : "") + (short ? ".short" : ""), { style: `--cols:${cols}` });
      q.choices.forEach((c, k) => {
        const content = c.node || (c.html ? frag(`<span>${c.html}</span>`) : h("span", c.label));
        const b = h("button.choice" + (q.text ? ".text" : "") + (c.cls ? "." + c.cls : ""), { "aria-label": c.aria || c.label || undefined }, h("span.key", k + 1), content);
        b.onclick = async () => {
          if (locked) return;
          if (c.value === q.answer) {
            locked = true;
            if (!missed) firstTry++;
            b.classList.add("right");
            grid.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
            fb.className = "feedback good";
            fb.textContent = BP.praise();
            api.right(b, fb.textContent);
            if (q.after) await q.after(b);
            api.later(() => {
              i++;
              next();
            }, delay);
          } else {
            missed = true;
            b.classList.add("wrong");
            b.disabled = true;
            fb.className = "feedback bad";
            fb.textContent = q.hint || BP.encourage();
            api.wrong(b, fb.textContent);
            if (q.onWrong) q.onWrong(b);
          }
        };
        grid.append(b);
      });
      api.stage.append(grid, fb);
      fb.textContent = "";
      fb.className = "feedback";
    }
    next();
  };

  /** Turns an emoji + word into a choice node. */
  BP.pic = (emoji, word) => h("span", h("span.emoji", emoji), word ? h("small", word) : null);
})(window.BP);
