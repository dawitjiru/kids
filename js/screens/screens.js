/* App screens: onboarding, profile picker, home, worlds, stickers, shop,
   parent zone and the break screen. */
(function (BP) {
  "use strict";
  const { h, store } = BP;

  const need = () => {
    const p = store.current();
    if (!p) {
      BP.go(store.profiles().length ? "/profiles" : "/welcome", true);
      return null;
    }
    return p;
  };

  /* ---------- grown-up access ----------
     Passing the gate opens grown-up actions for 10 minutes. The very first
     player is made freely during setup; every later child needs a grown-up. */
  let parentUnlockedAt = 0;
  const grownUpOK = () => Date.now() - parentUnlockedAt < 10 * 60e3;
  BP.grownUpUnlock = () => (parentUnlockedAt = Date.now());
  BP.grownUpOK = grownUpOK;
  /* Leaving the grown-up screens locks them again, so a child who picks up
     the device can't walk back in: every grown-up visit needs the PIN. */
  const GROWN_UP = /^\/(parents|welcome|set-pin|admin)(\/|$)/;
  BP.onRoute = (path) => {
    if (!BP.cloud?.isAdmin && !GROWN_UP.test(path)) parentUnlockedAt = 0;
  };
  /** The super admin's message to every family, if there is one. */
  BP.announcement = () => {
    const text = BP.cloud?.appSettings?.announcement;
    return text ? h("div.card.announce-card", { role: "note" }, h("span.emoji", "📣"), h("p", text)) : null;
  };
  BP.addChild = () => {
    if ((!store.profiles().length && !BP.cloud?.user) || grownUpOK()) return BP.go("/welcome");
    BP.gate(() => {
      parentUnlockedAt = Date.now();
      BP.go("/welcome");
    }, "Grown-ups add players");
  };

  /* ---------- HUD ---------- */
  function hud(p, { home = false } = {}) {
    const streak = p.streak.count && (p.streak.last === BP.today() || isYesterday(p.streak.last)) ? p.streak.count : 0;
    return h(
      "header.hud",
      h("button.me", { onclick: () => (BP.sfx("tap"), BP.go("/profiles")), "aria-label": "Switch player" }, BP.avatar(p, 48), h("span", h("b", p.name), h("small", `${store.GRADES[p.grade].name} · Lv ${1 + Math.floor(p.xp / 200)}`))),
      h("span.spacer"),
      h("div.pills",
        h("span.pill.stars-pill", { title: "Stars" }, h("span.emoji", "⭐"), store.totalStars(p)),
        h("span.pill.coins", { title: "Coins" }, h("span.emoji", "🪙"), h("span.n", p.coins)),
        h("span.pill.hide-s", { title: "Day streak" }, h("span.emoji", "🔥"), streak),
      ),
      home ? null : h("button.icon-btn", { "aria-label": "Home", onclick: () => (BP.sfx("tap"), BP.go("/")) }, BP.icon("home")),
      h("button.icon-btn", { "aria-label": "Grown-ups", title: "Grown-ups", onclick: () => (BP.sfx("tap"), BP.go("/parents")) }, BP.icon("gear")),
    );
  }
  function isYesterday(d) {
    if (!d) return false;
    const y = new Date(Date.now() - 864e5);
    return d === y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
  }

  /* ---------- welcome / onboarding ---------- */
  BP.route("/welcome", (app) => {
    BP.applyTheme("sunny");
    if ((store.profiles().length || BP.cloud?.user) && !grownUpOK()) {
      // Someone reached the sign-up page directly: only a grown-up may add a child.
      const open = () => BP.gate(() => ((parentUnlockedAt = Date.now()), BP.render()), "Grown-ups add players");
      app.append(h("div.screen", h("div.card.gate", h("div", { style: "font-size:64px" }, "🔐"), h("h1", "Ask a grown-up"), h("p.muted", { style: "font-weight:700;margin:8px 0 18px" }, "Only a grown-up can add a new player."), h("button.btn.big", { onclick: open }, "Grown-up: open"), h("p", { style: "margin-top:16px" }, h("button.btn.small.ghost", { onclick: () => BP.go("/profiles") }, "Back")))));
      open();
      return;
    }
    const data = { name: "", avatar: 0, grade: 1 };
    let step = 0;
    const wrap = h("div.screen.welcome");
    app.append(wrap);
    const draw = () => {
      const dots = h("div.step-dots", [0, 1, 2].map((k) => h("i" + (k === step ? ".on" : ""))));
      let body;
      if (step === 0) {
        const input = h("input.name-input", { placeholder: "Type a name", maxlength: 18, value: data.name, "aria-label": "Your name", autocomplete: "off" });
        input.oninput = () => (data.name = input.value);
        // Braces matter: an on* handler that returns false cancels the key press.
        input.onkeydown = (e) => {
          if (e.key === "Enter") nextBtn.click();
        };
        body = h("div.step", h("h2", BP.cloud?.user ? "👋 Child's first name" : "👋 What's your name?"), input);
        setTimeout(() => input.focus(), 80);
      } else if (step === 1) {
        body = h("div.step", h("h2", "🎭 Pick your buddy"), h("div.pick-grid",
          store.AVATARS.map((a, k) => h("button.pick" + (k === data.avatar ? ".on" : ""), { "aria-label": "Avatar " + (k + 1), "aria-pressed": String(k === data.avatar), onclick: () => (BP.sfx("pick"), (data.avatar = k), draw()) }, BP.avatar({ avatar: k }, 64))),
        ));
      } else {
        body = h("div.step", h("h2", BP.cloud?.user ? "🎒 Which class are they in?" : "🎒 Which class are you in?"), h("div.grade-grid",
          store.GRADES.map((g) => h("button.pick" + (g.id === data.grade ? ".on" : ""), { "aria-pressed": String(g.id === data.grade), onclick: () => (BP.sfx("pick"), (data.grade = g.id), draw()) }, h("span.emoji", g.emoji), h("b", g.name), h("small", g.age))),
        ), h("p.muted", { style: "margin-top:12px;font-weight:700" }, "Every game shows the levels for this class only. A grown-up can change it in the parent zone."));
      }
      const back = h("button.btn.ghost", { onclick: () => (step ? (step--, draw()) : store.profiles().length ? BP.go("/profiles") : null), style: step || store.profiles().length ? "" : "visibility:hidden" }, "Back");
      const signOut = BP.cloud?.user && !store.profiles().length && step === 0 ? h("p", { style: "margin-top:14px" }, h("button.btn.small.ghost", { onclick: () => BP.signOutFlow() }, "Sign out")) : null;
      var nextBtn = h("button.btn.good", {
        onclick: () => {
          if (step === 0 && !data.name.trim()) {
            BP.toast("Type your name first!", "✏️");
            return;
          }
          BP.sfx("pick");
          if (step < 2) {
            step++;
            return draw();
          }
          const p = store.create(data);
          BP.confetti({ n: 160 });
          BP.sfx("win");
          BP.applyTheme(p.theme);
          BP.go("/");
          BP.say(`Welcome, ${p.name}! Let's play and learn!`);
        },
      }, step < 2 ? "Next ➜" : "Let's go! 🚀");
      wrap.replaceChildren(
        h("div.logo", BP.mascot(), h("span", "Bright", h("span.b2", "Path"), " Kids")),
        h("p.lead", "Learning games for curious kids · reading · math · science · coding · art"),
        h("div.card", dots, body, h("div.step-actions", back, nextBtn)),
        signOut,
      );
      wrap.querySelector(".logo .mascot").style.cssText = "width:96px;height:96px";
    };
    draw();
    BP.say(BP.cloud?.user ? "Let's add a player!" : "Hi! I'm Pip. What's your name?");
  });

  BP.route("/profiles", (app) => {
    BP.applyTheme(store.current()?.theme || "sunny");
    const ps = store.profiles();
    if (!ps.length) return BP.go("/welcome", true);
    app.append(
      h("div.screen.welcome",
        h("div.logo", BP.mascot(), h("span", "Bright", h("span.b2", "Path"), " Kids")),
        h("h1", { style: "font-size:36px;margin-top:10px" }, "Who's playing?"),
        h("div.profiles",
          ps.map((p) => h("button.profile", { onclick: () => {
            BP.sfx("pick");
            store.select(p.id);
            BP.applyTheme(p.theme);
            BP.go("/");
            BP.say(`Hi ${p.name}!`);
          } }, BP.avatar(p, 96), h("b", p.name), h("small", `⭐ ${store.totalStars(p)} · ${store.GRADES[p.grade].name}`))),
          ps.length < 8 ? h("button.profile.add", { onclick: () => (BP.sfx("tap"), BP.addChild()), "aria-label": "New player (grown-ups only)" }, h("span.avatar", { style: "--size:96px" }, h("span.face", "➕")), h("b", "New player"), h("small", "🔐 Grown-ups")) : null,
        ),
        h("div.row", { style: "justify-content:center;flex-wrap:wrap" },
          h("button.btn.ghost.small", { onclick: () => BP.go("/parents") }, BP.icon("gear"), "Grown-ups")),
        BP.announcement(),
      ),
    );
    app.querySelector(".logo .mascot").style.cssText = "width:96px;height:96px";
  });

  /* ---------- daily quest ---------- */
  function seeded(seed) {
    let s = 0;
    for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  function questFor(p) {
    const r = seeded(p.id + BP.today());
    const ok = BP.games.filter((g) => BP.fits(g, p));
    const worlds = BP.WORLDS.map((w) => w.id).sort(() => r() - 0.5);
    const picks = [];
    for (const w of worlds) {
      const gs = ok.filter((g) => g.world === w);
      if (gs.length) picks.push(gs[Math.floor(r() * gs.length)]);
      if (picks.length === 3) break;
    }
    return picks;
  }

  /* ---------- home ---------- */
  BP.route("/", (app) => {
    const p = need();
    if (!p) return;
    BP.applyTheme(p.theme);
    const quest = questFor(p);
    const day = store.day(p);
    const done = quest.filter((g) => day.done.includes(g.id)).length;
    const hour = new Date().getHours();
    const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const tip = done >= 3 ? "You finished today's quest! Free play time!" : `Let's do today's quest: ${3 - done} game${3 - done === 1 ? "" : "s"} to go!`;

    // Only worlds and games with material for this child's grade.
    const worlds = h("div.worlds", BP.WORLDS.filter((w) => BP.gamesFor(w.id, p).length).map((w, k) => {
      const gs = BP.gamesFor(w.id, p);
      const stars = gs.reduce((n, g) => n + store.gameStars(p, g.id), 0);
      return h(
        "button.world-card" + (w.id === "art" ? ".art-world" : ""),
        { style: `--w:var(--w-${w.id});--wd:var(--w-${w.id}-d);animation:pop-in .5s ${k * 0.06}s both`, onclick: () => (BP.sfx("pick"), BP.go("/world/" + w.id)), "aria-label": `${w.name}: ${w.blurb}` },
        BP.frag(worldArt(w.id)),
        h("span.big.emoji", { style: `animation-delay:-${k * 0.5}s` }, w.emoji),
        h("h3", w.name),
        h("p", w.blurb),
        h("span.meta", h("span.chip", "🎮 ", gs.length, " games"), h("span.chip", "⭐ ", stars)),
      );
    }));

    const C = 2 * Math.PI * 38;
    const ring = BP.frag(`<svg class="ring" viewBox="0 0 92 92"><circle class="track" cx="46" cy="46" r="38"/><circle class="fill" cx="46" cy="46" r="38" stroke-dasharray="${C}" stroke-dashoffset="${C}"/><text x="46" y="55" text-anchor="middle">${done}/3</text></svg>`);
    setTimeout(() => (ring.querySelector(".fill").style.strokeDashoffset = C * (1 - done / 3)), 120);
    const chestReady = done >= 3 && !day.chest;
    const chest = h(
      "button.chest" + (chestReady ? ".ready" : ""),
      { style: "width:100%;text-align:left", disabled: !chestReady, onclick: () => {
        if (!chestReady) return;
        day.chest = true;
        p.coins += 30;
        store.save(true);
        BP.sfx("levelup");
        BP.confetti({ n: 200, emoji: "🪙" });
        BP.toast("+30 coins from the treasure chest!", "🎁");
        BP.say("Wow! Thirty coins!");
        setTimeout(() => BP.render(), 1200);
      } },
      h("span.emoji", day.chest ? "🪙" : "🎁"),
      h("span", day.chest ? "Treasure collected! Come back tomorrow." : chestReady ? "Tap to open your treasure!" : "Finish 3 games to open the treasure chest"),
    );
    const side = h(
      "aside.quest",
      h("div.card",
        h("h3", "🗺️ Today's quest"),
        h("div.quest-ring", ring, h("p", { style: "font-weight:800" }, tip)),
        h("div.quest-list", quest.map((g) => h("button.quest-item" + (day.done.includes(g.id) ? ".done" : ""), { style: `--w:var(--w-${g.world})`, onclick: () => (BP.sfx("pick"), BP.openGame(g.id)) }, h("span.ic.emoji", g.icon), h("span", g.title, h("br"), h("small.muted", BP.world(g.world).name)), h("span.tick", day.done.includes(g.id) ? "✓" : "")))),
        chest,
      ),
      h("div.dock",
        h("button", { onclick: () => (BP.sfx("tap"), BP.go("/stickers")) }, h("span.emoji", "📒"), "Stickers"),
        h("button", { onclick: () => (BP.sfx("tap"), BP.go("/shop")) }, h("span.emoji", "🛍️"), "Shop"),
        h("button", { onclick: () => (BP.sfx("tap"), BP.go("/parents")) }, h("span.emoji", "👪"), "Grown-ups"),
      ),
    );

    const pip = BP.mascot();
    app.append(
      h("div.screen",
        hud(p, { home: true }),
        h("div.greet", pip, h("div.bubble", h("h1", `${hello}, ${p.name}!`), h("p", { style: "font-family:var(--font-body);font-weight:700;font-size:17px;margin-top:4px" }, done >= 3 ? tip : BP.pick(["Pick a world to explore, or start today's quest!", "What shall we learn today?", "Ready to earn some stars?"])))),
        h("div.home-grid", h("section", h("h2.section-title", "🌍 Choose a world"), worlds), side),
      ),
    );
    pip.style.cursor = "pointer";
    pip.style.pointerEvents = "auto";
    pip.addEventListener("click", () => {
      pip.classList.remove("happy");
      void pip.getBoundingClientRect();
      pip.classList.add("happy");
      BP.sfx("pick");
      BP.say(BP.pick([`Hi ${p.name}! Pick a world to explore.`, "I love learning with you!", "Did you know? An octopus has three hearts!", "Let's earn some stars!", "Tap a world to start playing!"]));
    });
  });

  function worldArt(id) {
    const a = {
      letters: '<svg class="art" viewBox="0 0 100 100"><circle cx="60" cy="60" r="40" fill="#fff" opacity=".18"/><text x="18" y="70" font-size="44" font-family="Fredoka" font-weight="700" fill="#fff" opacity=".35">Aa</text></svg>',
      words: '<svg class="art" viewBox="0 0 100 100"><circle cx="60" cy="60" r="40" fill="#fff" opacity=".18"/><path d="M30 40h40v40H30z" fill="#fff" opacity=".25"/><path d="M38 52h24M38 62h24M38 72h16" stroke="#fff" stroke-width="4" opacity=".5"/></svg>',
      math: '<svg class="art" viewBox="0 0 100 100"><polygon points="10,95 50,25 90,95" fill="#fff" opacity=".2"/><polygon points="38,46 50,25 62,46 56,42 50,48 44,42" fill="#fff" opacity=".5"/></svg>',
      science: '<svg class="art" viewBox="0 0 100 100"><circle cx="60" cy="60" r="40" fill="#fff" opacity=".18"/><circle cx="60" cy="60" r="8" fill="#fff" opacity=".5"/><ellipse cx="60" cy="60" rx="34" ry="12" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><ellipse cx="60" cy="60" rx="34" ry="12" fill="none" stroke="#fff" stroke-width="3" opacity=".5" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="34" ry="12" fill="none" stroke="#fff" stroke-width="3" opacity=".5" transform="rotate(-60 60 60)"/></svg>',
      coding: '<svg class="art" viewBox="0 0 100 100"><circle cx="60" cy="60" r="40" fill="#fff" opacity=".18"/><path d="M42 44L28 60l14 16M78 44l14 16-14 16M66 38L54 82" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/></svg>',
      art: '<svg class="art" viewBox="0 0 100 100"><circle cx="60" cy="60" r="40" fill="#fff" opacity=".25"/><circle cx="46" cy="48" r="7" fill="#ff5d8f" opacity=".6"/><circle cx="66" cy="44" r="7" fill="#3b9cf5" opacity=".6"/><circle cx="78" cy="62" r="7" fill="#14b88a" opacity=".6"/><circle cx="44" cy="70" r="7" fill="#8b5cf6" opacity=".6"/></svg>',
    };
    return a[id];
  }

  /* ---------- world ---------- */
  BP.route("/world/:id", (app, id) => {
    const p = need();
    if (!p) return;
    const w = BP.world(id);
    if (!w) return BP.go("/", true);
    BP.applyTheme(p.theme);
    const games = BP.gamesFor(id, p);
    if (!games.length) return BP.go("/", true);
    app.append(
      h("div.screen", { style: `--w:var(--w-${id});--wd:var(--w-${id}-d)` },
        hud(p),
        h("div.world-banner" + (id === "art" ? ".art-world" : ""),
          h("button.icon-btn", { "aria-label": "Back to worlds", onclick: () => (BP.sfx("tap"), BP.go("/")) }, BP.icon("back")),
          h("span.big.emoji", w.emoji),
          h("div", h("h1", w.name), h("p", w.blurb)),
        ),
        h("div.games", games.map((g, k) => {
          const rec = p.games[g.id];
          const lv = BP.currentLevel(g, p);
          const band = BP.band(g, p);
          return h(
            "button.game-tile",
            { style: `animation:pop-in .5s ${k * 0.06}s both`, onclick: () => (BP.sfx("pick"), BP.openGame(g.id)), "aria-label": `${g.title}. ${g.how}` },
            !rec ? h("span.ribbon", "New!") : null,
            band.hi > band.lo ? h("span.lvl", `Lv ${lv - band.lo + 1}/${band.hi - band.lo + 1}`) : null,
            h("span.gicon.emoji", g.icon),
            h("h3", g.title),
            h("p", g.how),
            BP.stars(rec?.best?.[lv] || 0),
          );
        })),
      ),
    );
    BP.say(w.name);
  });

  /* ---------- stickers ---------- */
  BP.route("/stickers", (app) => {
    const p = need();
    if (!p) return;
    BP.applyTheme(p.theme);
    const have = new Set(p.stickers);
    app.append(
      h("div.screen",
        hud(p),
        h("div.page-head", h("span.emoji", { style: "font-size:56px" }, "📒"), h("div", h("h1", "My Sticker Book"), h("p", { style: "font-weight:800" }, `${have.size} of ${BP.STICKERS.length} collected · earn stickers by getting 2+ stars`))),
        h("div.card.book", h("div.sticker-grid", BP.STICKERS.map((s, k) =>
          have.has(s)
            ? h("button.slot.have.emoji", { style: `--r:${((k * 37) % 17) - 8}deg;animation-delay:${k * 0.02}s`, "aria-label": "Sticker", onclick: (e) => (BP.sfx("star"), BP.burstAt(e.currentTarget, { n: 16 })) }, s)
            : h("span.slot", { "aria-label": "Empty sticker slot" }, "?"),
        ))),
      ),
    );
  });

  /* ---------- shop ---------- */
  const HATS = [
    { e: "🎀", price: 20 }, { e: "🧢", price: 30 }, { e: "👒", price: 40 }, { e: "🎓", price: 50 }, { e: "🎩", price: 60 }, { e: "⛑️", price: 60 }, { e: "🪖", price: 70 }, { e: "👑", price: 100 },
  ];
  BP.route("/shop", (app) => {
    const p = need();
    if (!p) return;
    BP.applyTheme(p.theme);
    let tab = "themes";
    const body = h("div");
    const tabs = h("div.tabs");
    const screen = h("div.screen");
    app.append(screen);
    function draw() {
      screen.replaceChildren(
        hud(p),
        h("div.page-head", h("span.emoji", { style: "font-size:56px" }, "🛍️"), h("div", h("h1", "Prize Shop"), h("p", { style: "font-weight:800" }, "Spend your coins on themes and hats!"))),
        tabs,
        body,
      );
      tabs.replaceChildren(
        ...[["themes", "🎨 Themes"], ["hats", "🎩 Hats"], ["avatar", "🐾 Buddy"]].map(([k, t]) => h("button.tab" + (tab === k ? ".on" : ""), { onclick: () => ((tab = k), BP.sfx("tap"), draw()) }, t)),
      );
      if (tab === "themes") {
        body.replaceChildren(h("div.shop-grid", Object.entries(BP.THEMES).map(([id, t]) => {
          const owned = p.owned.themes.includes(id);
          const using = p.theme === id;
          return h("div.item",
            h("div.preview", { "data-theme": id, style: "background:linear-gradient(180deg,var(--sky1),var(--sky2))" }, h("span.emoji", t.emoji)),
            h("b", t.name),
            using ? h("button.btn.small.ghost", { disabled: true }, "✓ Using")
              : owned ? h("button.btn.small", { onclick: () => {
                  p.theme = id;
                  store.save();
                  BP.applyTheme(id);
                  BP.sfx("pick");
                  draw();
                } }, "Use it")
              : h("button.btn.small.gold", { disabled: p.coins < t.price, onclick: () => buy(t.price, () => p.owned.themes.push(id), () => { p.theme = id; BP.applyTheme(id); }) }, `🪙 ${t.price}`),
          );
        })));
      } else if (tab === "hats") {
        body.replaceChildren(h("div.shop-grid",
          h("div.item", h("div.preview", { style: "background:var(--card-2)" }, BP.avatar({ ...p, hat: null }, 70)), h("b", "No hat"), p.hat ? h("button.btn.small", { onclick: () => { p.hat = null; store.save(); draw(); } }, "Wear") : h("button.btn.small.ghost", { disabled: true }, "✓ Wearing")),
          HATS.map((hat) => {
            const owned = p.owned.hats.includes(hat.e);
            return h("div.item",
              h("div.preview", { style: "background:var(--card-2);padding-top:20px" }, BP.avatar({ ...p, hat: hat.e }, 70)),
              h("b", "Hat"),
              p.hat === hat.e ? h("button.btn.small.ghost", { disabled: true }, "✓ Wearing")
                : owned ? h("button.btn.small", { onclick: () => { p.hat = hat.e; store.save(); BP.sfx("pick"); draw(); } }, "Wear")
                : h("button.btn.small.gold", { disabled: p.coins < hat.price, onclick: () => buy(hat.price, () => p.owned.hats.push(hat.e), () => (p.hat = hat.e)) }, `🪙 ${hat.price}`),
            );
          }),
        ));
      } else {
        body.replaceChildren(h("div.card", h("h2", { style: "margin-bottom:14px" }, "Change your buddy (free!)"), h("div.pick-grid",
          store.AVATARS.map((a, k) => h("button.pick" + (k === p.avatar ? ".on" : ""), { onclick: () => { p.avatar = k; store.save(); BP.sfx("pick"); draw(); } }, BP.avatar({ ...p, avatar: k }, 64))),
        )));
      }
    }
    function buy(price, own, apply) {
      if (!store.spend(p, price)) {
        BP.toast("Not enough coins yet. Play more games!", "🪙");
        return;
      }
      own();
      apply();
      store.save(true);
      BP.sfx("levelup");
      BP.confetti({ n: 120 });
      BP.toast("Yours now!", "🎉");
      draw();
    }
    draw();
  });

  /* ---------- grown-up gate ---------- */
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  BP.gate = (onPass, title = "Grown-ups only") => {
    if (BP.cloud?.user) return pinGate(onPass, title);
    const code = Array.from({ length: 3 }, () => BP.between(1, 9));
    let entered = [];
    const boxes = h("div.entered", code.map(() => h("i")));
    const drawBoxes = () => [...boxes.children].forEach((b, k) => (b.textContent = entered[k] ?? ""));
    const s = BP.sheet([
      h("div", { style: "font-size:56px" }, "🔐"),
      h("h2", title),
      h("p.how", { style: "margin-bottom:6px" }, "To continue, enter these numbers:"),
      h("div.digits", code.map((d) => NUMW[d]).join(" · ")),
      boxes,
      h("div.pad", [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => h("button", { onclick: () => press(n) }, n)), h("span"), h("button", { onclick: () => press(0) }, 0), h("button", { "aria-label": "Delete", onclick: () => (entered.pop(), drawBoxes()) }, "⌫")),
    ]);
    function press(n) {
      BP.sfx("tap");
      entered.push(n);
      drawBoxes();
      if (entered.length === 3) {
        if (entered.join("") === code.join("")) {
          s.close();
          onPass();
        } else {
          boxes.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 });
          setTimeout(() => ((entered = []), drawBoxes()), 350);
        }
      }
    }
  };

  /** Signed-in families: the parent's own PIN instead of number words. */
  function pinGate(onPass, title) {
    let entered = "", busy = false;
    const dots = h("div.entered.pin-dots", [0, 1, 2, 3].map(() => h("i")));
    const msg = h("p.pin-msg", { role: "status", "aria-live": "polite" });
    const draw = () => [...dots.children].forEach((b, k) => b.classList.toggle("on", k < entered.length));
    const s = BP.sheet([
      h("div", { style: "font-size:56px" }, "🔐"),
      h("h2", title),
      h("p.how", { style: "margin-bottom:6px" }, "Enter your parent PIN"),
      dots,
      msg,
      h("div.pad", [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => h("button", { onclick: () => press(n) }, n)), h("span"), h("button", { onclick: () => press(0) }, 0), h("button", { "aria-label": "Delete", onclick: () => ((entered = entered.slice(0, -1)), draw()) }, "⌫")),
      h("button.btn.small.ghost", { style: "margin-top:12px", onclick: () => (s.close(), forgotPin(onPass)) }, "Forgot PIN?"),
    ]);
    async function press(n) {
      if (busy || entered.length >= 4) return;
      BP.sfx("tap");
      entered += n;
      draw();
      if (entered.length < 4) return;
      busy = true;
      msg.textContent = "";
      try {
        if (await BP.cloud.checkPin(entered)) {
          BP.grownUpUnlock();
          s.close();
          return onPass();
        }
        msg.textContent = "That's not the PIN. Try again.";
      } catch (e) {
        msg.textContent = e.message;
      } finally {
        busy = false;
      }
      dots.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 });
      setTimeout(() => ((entered = ""), draw()), 350);
    }
  }
  /** Forgot the PIN: the account password lets the parent choose a new one. */
  function forgotPin(onPass) {
    const pw = h("input.sel.wide", { type: "password", autocomplete: "current-password", placeholder: "Account password", "aria-label": "Account password" });
    const msg = h("p.pin-msg", { role: "status" });
    const go = h("button.btn.good", { onclick: async () => {
      go.disabled = true;
      msg.textContent = "";
      try {
        await BP.cloud.checkPassword(pw.value);
        BP.grownUpUnlock();
        s.close();
        // After the new PIN: back to where the grown-up was, then carry on.
        const back = location.hash.slice(1) || "/";
        BP.afterPin = () => {
          BP.go(back, true);
          setTimeout(onPass, 0);
        };
        BP.go("/set-pin");
      } catch (e) {
        msg.textContent = e.message;
      }
      go.disabled = false;
    } }, "Continue");
    pw.onkeydown = (e) => {
      if (e.key === "Enter") go.click();
    };
    const s = BP.sheet([h("div", { style: "font-size:56px" }, "🔑"), h("h2", "Choose a new PIN"), h("p.how", `Enter the password for ${BP.cloud.user.email}.`), pw, msg, h("div", { style: "margin-top:14px" }, go)]);
    setTimeout(() => pw.focus(), 60);
  }

  /* ---------- parents ---------- */
  BP.route("/parents", (app) => {
    BP.applyTheme(store.current()?.theme || "sunny");
    if (!grownUpOK()) {
      app.append(h("div.screen", h("div.card.gate", h("div", { style: "font-size:64px" }, "👪"), h("h1", "Parent zone"), h("p.muted", { style: "font-weight:700;margin:8px 0 18px" }, "Progress reports and settings."), h("button.btn.big", { onclick: open }, "Open"), h("p", { style: "margin-top:16px" }, h("button.btn.small.ghost", { onclick: () => BP.go("/") }, "Back to games")))));
      function open() {
        BP.gate(() => {
          parentUnlockedAt = Date.now();
          BP.render();
        });
      }
      open();
      return;
    }
    parentsDashboard(app);
  });

  /** Every level taught at one grade, with its standard and the child's best stars. */
  function skillsByGrade(p, G, pickGrade) {
    const items = [];
    for (const w of BP.WORLDS) for (const g of BP.gamesIn(w.id)) g.levels.forEach((L, i) => (L.g ?? 0) === G && items.push({ w, g, L, n: i + 1 }));
    const best = (it) => p.games[it.g.id]?.best?.[it.n] || 0;
    const tried = items.filter((it) => best(it) > 0).length;
    const top = items.filter((it) => best(it) === 3).length;
    const tabs = h("div.tabs", { role: "tablist", "aria-label": "Grade" }, store.GRADES.map((gr) =>
      h("button.tab" + (gr.id === G ? ".on" : ""), { role: "tab", "aria-selected": String(gr.id === G), onclick: () => pickGrade(gr.id) }, gr.name, gr.id === p.grade ? ` · ${p.name}` : "")));
    const rows = items.map((it) => {
      const s = best(it);
      return h("tr", { style: `--w:var(--w-${it.w.id})` },
        h("td", it.g.icon, " ", it.g.title),
        h("td", `Level ${it.n}: ${it.L.name}`, it.L.std ? h("code.std.std-inline", it.L.std) : null),
        h("td.std-col", it.L.std ? h("code.std", it.L.std) : h("span.muted", "–")),
        h("td", s ? "⭐".repeat(s) : h("span.muted", "Not yet")));
    });
    return h("div.card",
      h("h2", "Skills by grade"),
      h("p.muted", { style: "font-weight:700;margin:-6px 0 12px" }, "Each level is matched to a grade. Codes are U.S. standards: Common Core for reading and math, NGSS for science, CSTA for coding."),
      tabs,
      h("p", { style: "font-weight:800;margin:12px 0" }, items.length ? `${store.GRADES[G].name}: ${tried} of ${items.length} skills practised · ${top} with 3 stars` : "No levels at this grade."),
      items.length ? h("div", { style: "overflow:auto" }, h("table.data.skills", h("thead", h("tr", ["Game", "Skill", "Standard", "Best"].map((t) => h("th" + (t === "Standard" ? ".std-col" : ""), t)))), h("tbody", rows))) : null,
    );
  }

  function fmtMin(ms) {
    const m = Math.round(ms / 60000);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} m`;
  }
  function parentsDashboard(app) {
    const ps = store.profiles();
    let sel = store.current()?.id || ps[0]?.id;
    let skillGrade = null; // grade tab in "Skills by grade"; null = the child's own grade
    const screen = h("div.screen.parents");
    app.append(screen);
    function draw() {
      const p = ps.find((x) => x.id === sel);
      const S = store.settings;
      const toggle = (key, label, sub) =>
        h("div.setting", h("div.txt", h("b", label), sub ? h("small", sub) : null), h("button.switch", { role: "switch", "aria-checked": String(!!S[key]), "aria-label": label, onclick: () => (store.setSetting(key, !S[key]), draw()) }));
      const select = (key, label, sub, options) =>
        h("div.setting", h("div.txt", h("b", label), sub ? h("small", sub) : null), h("select.sel", { "aria-label": label, onchange: (e) => (store.setSetting(key, isNaN(+e.target.value) ? e.target.value : +e.target.value), key === "motion" && BP.applyMotion(), draw()) }, options.map(([v, t]) => h("option", { value: v, selected: String(S[key]) === String(v) }, t))));

      /** Six reading voices, each with a button to hear it. */
      const voicePicker = () => h("div.setting.voice-setting",
        h("div.txt", h("b", "Reading voice"), h("small", BP.hasVoice ? "Who reads the games and stories aloud. Tap 🔊 to hear each one." : "Your browser doesn't support speech.")),
        h("div.voice-grid", { role: "radiogroup", "aria-label": "Reading voice" }, BP.VOICES.map((v) => {
          const on = (S.voiceName || "pixel") === v.id;
          const hello = () => BP.say(`Hi, I'm ${v.name}! Let's read and learn together.`, { as: v.id, force: true });
          return h("div.voice-card" + (on ? ".on" : ""),
            h("button.voice-pick", { role: "radio", "aria-checked": String(on), onclick: () => (store.setSetting("voiceName", v.id), hello(), draw()) },
              h("span.emoji", v.emoji), h("b", v.name), h("small", v.blurb)),
            h("button.voice-hear", { "aria-label": `Hear ${v.name}`, title: `Hear ${v.name}`, onclick: hello }, "🔊"));
        })));
      const header = h("div.page-head", h("span.emoji", { style: "font-size:56px" }, "👪"), h("div", h("h1", "Parent zone"), h("p", { style: "font-weight:800" }, BP.cloud?.user ? `Signed in as ${BP.cloud.user.email}. Progress is saved to your account. No ads, no tracking.` : "Everything is stored only on this device. No accounts, no ads, no tracking.")), h("span.spacer"), h("button.btn.ghost", { onclick: () => BP.go(store.current() ? "/" : "/profiles") }, BP.icon("back"), "Back to games"));
      const kids = h("div.tabs", ps.map((x) => h("button.tab" + (x.id === sel ? ".on" : ""), { onclick: () => ((sel = x.id), (skillGrade = null), draw()) }, BP.avatar(x, 26), " ", x.name)), h("button.tab", { onclick: () => BP.addChild() }, "➕ Add child"));

      const parts = [header, BP.announcement(), kids].filter(Boolean);
      if (BP.cloud?.user) parts.push(h("div.card.account",
        h("div", h("h2", "Your account"), h("p.muted", { style: "font-weight:700" }, BP.cloud.user.email),
          BP.cloud.syncError
            ? h("p.form-msg", "⚠️ Not saved to your account yet: " + BP.cloud.syncError)
            : h("p.form-msg.good", BP.cloud.syncedAt ? "✅ Saved to your account" : navigator.onLine ? "Saving…" : "Offline: will save when you're back online")),
        h("div.row", { style: "flex-wrap:wrap" },
          h("button.btn.small", { onclick: () => ((BP.afterPin = () => BP.go("/parents")), BP.go("/set-pin")) }, "🔐 Change PIN"),
          h("button.btn.small.ghost", { onclick: () => BP.signOutFlow() }, "Sign out"),
        )));
      if (p) {
        const days = Object.entries(p.days);
        const weekAgo = Date.now() - 7 * 864e5;
        const weekMs = days.filter(([d]) => new Date(d).getTime() >= weekAgo - 864e5).reduce((n, [, v]) => n + v.ms, 0);
        const allMs = days.reduce((n, [, v]) => n + v.ms, 0);
        const plays = p.history.length;
        const ans = Object.values(p.games).reduce((n, g) => n + g.answered, 0);
        const ok = Object.values(p.games).reduce((n, g) => n + g.firstTry, 0);
        parts.push(h("div.card", h("h2", `${p.name}'s progress`), h("div.kpis",
          kpi("Today", fmtMin(store.day(p).ms)), kpi("This week", fmtMin(weekMs)), kpi("All time", fmtMin(allMs)),
          kpi("Games finished", plays), kpi("Stars", store.totalStars(p)), kpi("First-try accuracy", ans ? Math.round((100 * ok) / ans) + "%" : "–"),
          kpi("Stickers", `${p.stickers.length}/${BP.STICKERS.length}`), kpi("Day streak", p.streak.count),
        )));
        parts.push(h("div.card", h("h2", "Skills by subject"), h("p.muted", { style: "font-weight:700;margin:-6px 0 14px" }, "First-try accuracy across all games in each world."), h("div.bars", BP.WORLDS.map((w) => {
          const gs = BP.gamesIn(w.id).map((g) => p.games[g.id]).filter(Boolean);
          const a = gs.reduce((n, g) => n + g.answered, 0), c = gs.reduce((n, g) => n + g.firstTry, 0);
          const pct = a ? Math.round((100 * c) / a) : 0;
          return h("div.bar-row", { style: `--w:var(--w-${w.id})` }, h("span", w.emoji, " ", w.name), h("div.bar", h("i", { style: `width:${pct}%` })), h("span", a ? pct + "%" : "–"));
        }))));
        parts.push(skillsByGrade(p, skillGrade ?? p.grade, (g) => ((skillGrade = g), draw())));
        const rows = BP.games.filter((g) => p.games[g.id]).map((g) => {
          const r = p.games[g.id];
          return h("tr", h("td", g.icon, " ", g.title), h("td", BP.world(g.world).name), h("td", `${BP.currentLevel(g, p)} / ${g.levels.length}`), h("td", r.plays), h("td", r.answered ? Math.round((100 * r.firstTry) / r.answered) + "%" : "–"), h("td", fmtMin(r.ms)));
        });
        parts.push(h("div.card", h("h2", "Games"), rows.length ? h("div", { style: "overflow:auto" }, h("table.data", h("thead", h("tr", ["Game", "World", "Level", "Plays", "Accuracy", "Time"].map((t) => h("th", t)))), h("tbody", rows))) : h("p.muted", "No games played yet."),
          h("div.row", { style: "margin-top:14px;flex-wrap:wrap" }, h("button.btn.small", { onclick: () => exportCSV(p) }, "⬇️ Export progress (CSV)"), h("a.btn.small.accent", { href: "workbook.html" }, "📘 Grade 2 weekly workbook")),
        ));
        const recent = p.history.slice(-10).reverse();
        if (recent.length) parts.push(h("div.card", h("h2", "Recent activity"), h("table.data", h("tbody", recent.map((r) => {
          const g = BP.game(r.g);
          return h("tr", h("td", new Date(r.t).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })), h("td", g ? g.icon + " " + g.title : r.g), h("td", "Level " + r.l), h("td", "⭐".repeat(r.s)), h("td", `${r.c}/${r.n}`));
        })))));
        parts.push(h("div.card", h("h2", `${p.name}'s profile`), h("div.settings",
          h("div.setting", h("div.txt", h("b", "Name")), h("input.sel", { value: p.name, maxlength: 18, onchange: (e) => (store.update(p.id, { name: e.target.value.trim() || p.name }), draw()) })),
          h("div.setting", h("div.txt", h("b", "Class / grade"), h("small", "Games and levels match this grade. Where a game has nothing for it, the grade just below is used as review.")), h("select.sel", { onchange: (e) => (store.update(p.id, { grade: +e.target.value }), draw()) }, store.GRADES.map((g) => h("option", { value: g.id, selected: g.id === p.grade }, `${g.name} (${g.age})`)))),
          h("div.setting", h("div.txt", h("b", "Reset progress"), h("small", "Clears stars, coins, stickers and history for this child.")), h("button.btn.small.ghost", { onclick: () => confirmThen(`Reset all of ${p.name}'s progress?`, () => (store.resetProgress(p.id), draw())) }, "Reset")),
          h("div.setting", h("div.txt", h("b", "Remove child"), h("small", "Deletes this profile from this device.")), h("button.btn.small", { style: "--b:var(--bad);--bd:var(--bad-d)", onclick: () => confirmThen(`Remove ${p.name} from this device?`, () => { store.remove(p.id); sel = store.profiles()[0]?.id; if (!sel) BP.go("/welcome"); else draw(); }) }, "Remove")),
        )));
      }
      parts.push(h("div.card", h("h2", "Settings"), h("div.settings",
        toggle("sfx", "Sound effects", "Chimes, pops and cheers."),
        toggle("voice", "Read aloud", BP.hasVoice ? "Pip reads every instruction out loud. Great for pre-readers." : "Your browser doesn't support speech."),
        toggle("music", "Background music", "Soft, gentle melody while playing."),
        select("voiceRate", "Voice speed", null, [[0.75, "Slow"], [0.92, "Normal"], [1.08, "Quick"]]),
        voicePicker(),
        select("motion", "Animations", "Reduce motion for children who prefer calm screens.", [["auto", "Follow device setting"], ["full", "Full animations"], ["reduce", "Reduced motion"]]),
        select("timeLimit", "Daily play limit", "Pip suggests a break when time is up.", [[0, "No limit"], [15, "15 minutes"], [20, "20 minutes"], [30, "30 minutes"], [45, "45 minutes"], [60, "1 hour"]]),
      ), !store.canSave ? h("p", { style: "color:var(--bad-d);font-weight:800;margin-top:10px" }, "⚠️ This browser is blocking storage, so progress will be lost when the page closes.") : null));
      screen.replaceChildren(...parts);
    }
    draw();
  }
  const kpi = (label, value) => h("div.kpi", h("small", label), h("b", String(value)));
  function confirmThen(text, fn) {
    const s = BP.sheet([h("div", { style: "font-size:52px" }, "⚠️"), h("h2", { style: "font-size:26px" }, text), h("p.how", "This can't be undone."), h("div.row", { style: "justify-content:center" }, h("button.btn.ghost", { onclick: () => s.close() }, "Cancel"), h("button.btn", { style: "--b:var(--bad);--bd:var(--bad-d)", onclick: () => (s.close(), fn()) }, "Yes, do it"))]);
  }
  function exportCSV(p) {
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [["Date", "Game", "World", "Level", "Stars", "First-try correct", "Questions", "Seconds"].join(",")];
    p.history.forEach((r) => {
      const g = BP.game(r.g);
      lines.push([new Date(r.t).toISOString(), g?.title || r.g, g ? BP.world(g.world).name : "", r.l, r.s, r.c, r.n, Math.round(r.ms / 1000)].map(q).join(","));
    });
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = h("a", { href: url, download: `${p.name.toLowerCase().replace(/\W+/g, "-")}-progress.csv` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  /* ---------- break time ---------- */
  let breakOverride = "";
  BP.onBreak = () => {
    const p = store.current();
    const lim = store.settings.timeLimit;
    if (!p || !lim || breakOverride === BP.today() + p.id) return false;
    if (store.day(p).ms < lim * 60e3) return false;
    BP.go("/break", true);
    return true;
  };
  BP.route("/break", (app) => {
    const p = store.current();
    const pip = BP.mascot();
    app.append(h("div.screen", h("div.card.break", pip, h("h1", "Time for a break! 🌙"), h("p", { style: "font-weight:800;margin:10px 0 20px;font-size:20px" }, `Great learning today${p ? ", " + p.name : ""}! Let's rest our eyes, stretch and play outside. See you next time!`),
      h("div.row", { style: "justify-content:center;flex-wrap:wrap" },
        h("button.btn.ghost", { onclick: () => BP.go("/stickers") }, "📒 Look at my stickers"),
        h("button.btn.small.ghost", { onclick: () => BP.gate(() => { breakOverride = BP.today() + (p?.id || ""); BP.go("/"); }, "Allow more play?") }, "Grown-up: keep playing"),
      ))));
    BP.say("Time for a break! Great learning today.");
  });
})(window.BP);
