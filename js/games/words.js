/* Word Woods: spelling, vocabulary, reading comprehension and grammar. */
(function (BP) {
  "use strict";
  const { h, shuffle, pick, sample, withDistractors } = BP;
  const ABC = "abcdefghijklmnopqrstuvwxyz";

  /* ---------- Word Builder ---------- */
  BP.registerGame({
    id: "word-builder",
    world: "words",
    title: "Word Builder",
    icon: "🧱",
    how: "Tap the letters in order to spell the word.",
    levels: [
      { name: "3-letter words", g: 1, std: "L.K.2d" },
      { name: "4-letter words", g: 2, std: "L.1.2d" },
      { name: "5-letter words", g: 3, std: "L.2.2d" },
      { name: "Listen & spell", g: 3, std: "L.2.2d" },
      { name: "Long words", g: 4, std: "L.3.2f" },
    ],
    play(api) {
      const L = api.level;
      const rounds = 6;
      const listen = L === 4;
      const words = sample(listen ? BP.DICTATION : BP.SPELL[L === 5 ? 3 : L - 1], rounds);
      let i = 0, firstTry = 0;

      function round() {
        if (i >= rounds) return api.finish({ firstTry, total: rounds });
        api.progress(i, rounds);
        api.clear();
        const w = words[i];
        let pos = 0, missed = false;
        if (listen) api.prompt(`Listen and spell the word.`, `Spell the word: ${w}. ${w}.`);
        else api.prompt(`Spell <em>${w}</em>`, `Can you spell ${w}?`);
        const hearBtn = h("button.btn.small.accent", { onclick: () => api.say(w) }, "🔊 Hear word");
        const visual = listen
          ? h("div.visual", h("div.emoji.hero", "👂"), hearBtn)
          : h("div.visual", h("div.emoji.hero", BP.PIC[w]));
        const slots = h("div.slots", [...w].map((c) => h("span.sl", { style: L === 1 ? "color:color-mix(in srgb,var(--ink) 22%,transparent)" : "" }, L === 1 ? c : "")));
        const decoys = L === 1 ? 0 : L === 2 ? 1 : 2;
        const extra = sample(ABC.split("").filter((c) => !w.includes(c)), decoys);
        const tiles = h("div.tiles");
        const fb = h("div.feedback");
        const hint = h("button.btn.small.ghost", { onclick: () => {
          missed = true;
          const t = [...tiles.children].find((t) => !t.classList.contains("used") && t.dataset.c === w[pos]);
          if (t) BP.burstAt(t, { n: 10 }), t.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 600, iterations: 2 });
        } }, "💡 Hint");
        shuffle([...w, ...extra]).forEach((c, k) => {
          const t = h("button.tile", { "data-c": c, style: `animation-delay:${k * 0.04}s`, "aria-label": "Letter " + c }, c);
          t.onclick = () => {
            if (pos >= w.length) return;
            if (c === w[pos]) {
              BP.sfx("pick");
              t.classList.add("used");
              const s = slots.children[pos];
              s.textContent = c;
              s.style.color = "";
              s.classList.add("filled");
              pos++;
              if (pos === w.length) {
                if (!missed) firstTry++;
                slots.classList.add("win");
                fb.className = "feedback good";
                fb.textContent = BP.praise();
                api.right(slots);
                BP.say(`${[...w].join(", ")}. ${w}!`, { rate: 0.95 });
                api.later(() => {
                  i++;
                  round();
                }, 2200);
              }
            } else {
              missed = true;
              t.classList.remove("wrong");
              void t.offsetWidth;
              t.classList.add("wrong");
              fb.className = "feedback bad";
              fb.textContent = `Not “${c}”. What comes next?`;
              api.wrong(t, fb.textContent);
            }
          };
          tiles.append(t);
        });
        api.stage.append(visual, slots, tiles, h("div.row", hint), fb);
      }
      round();
    },
  });

  /* ---------- Describer ---------- */
  BP.registerGame({
    id: "describer",
    world: "words",
    title: "What Am I?",
    icon: "🕵️",
    how: "Read the clues and guess what it is. Fewer clues is extra clever!",
    levels: [
      { name: "All the clues", g: 0, std: "SL.K.2" },
      { name: "One clue at a time", g: 2, std: "L.1.5b" },
      { name: "Detective", g: 3, std: "RF.2.4" },
    ],
    play(api) {
      const L = api.level;
      const items = sample(BP.RIDDLES, 7);
      const all = BP.RIDDLES.map((r) => r.w);
      let current;
      BP.quiz(api, {
        rounds: items.length,
        delay: 1700,
        make(i) {
          const r = items[i];
          current = r;
          let shown = L === 1 ? 3 : 1;
          const box = h("div.clues");
          const more = h("button.btn.small.accent", "💡 Another clue");
          const draw = () => {
            box.replaceChildren(
              ...r.c.map((c, k) => h("div.clue" + (k < shown ? "" : ".hidden"), h("span.n", k + 1), k < shown ? c : "…")),
            );
            more.disabled = shown >= 3;
            more.style.display = shown >= 3 ? "none" : "";
          };
          more.onclick = () => {
            shown = Math.min(3, shown + 1);
            draw();
            api.say(r.c[shown - 1]);
          };
          draw();
          const n = L === 1 ? 3 : L === 2 ? 4 : 6;
          const opts = withDistractors(r.w, all, n);
          return {
            prompt: "What am I?",
            speak: r.c.slice(0, shown).join(" ") + " What am I?",
            visual: h("div", { style: "display:grid;gap:12px;justify-items:center;width:min(640px,100%)" }, box, more),
            choices: opts.map((w) => ({ node: BP.pic(BP.PIC[w], w), value: w, aria: w })),
            cols: n === 6 ? 3 : n,
            answer: r.w,
            hint: "Not that one. Here's another clue!",
            onWrong() {
              if (shown < 3) {
                shown++;
                draw();
                api.say(r.c[shown - 1]);
              }
            },
            after: () => {
              shown = 3;
              draw();
              return BP.say(`I am a ${r.w}!`);
            },
          };
        },
      });
      void current;
    },
  });

  /* ---------- Story Time ---------- */
  BP.registerGame({
    id: "story-time",
    world: "words",
    title: "Story Time",
    icon: "📖",
    how: "Read a story or listen to it, then answer the questions about it.",
    levels: [
      { name: "Tiny tales", g: 0, std: "RL.K.1" },
      { name: "Short stories", g: 1, std: "RL.K.1" },
      { name: "Stories & facts", g: 2, std: "RL.1.1" },
      { name: "Chapter readers", g: 3, std: "RL.2.1" },
      { name: "Big readers", g: 4, std: "RL.3.1" },
    ],
    play(api) {
      const L = api.level;
      const pool = BP.STORIES.filter((s) => s.g === api.levelDef.g);
      const g = BP.store.game(api.profile, "story-time");
      g.read = g.read || [];
      const unread = pool.filter((s) => !g.read.includes(s.t));
      const story = pick(unread.length ? unread : pool);
      if (!g.read.includes(story.t)) g.read.push(story.t);
      let reading = false;

      // Each word is a button: tap it to hear it. Reading aloud lights up
      // each word as it is spoken (or the whole sentence on devices that
      // don't report words).
      const sentWords = [];
      const sents = story.s.map((s, k) => {
        const words = [];
        let at = 0;
        const parts = s.split(/(\s+)/).map((w) => {
          if (/^\s+$/.test(w) || !w) return (at += w.length), w;
          const el = h("span.w", { onclick: () => BP.say(w.replace(/[^\w'-]/g, "")) }, w);
          words.push({ el, from: at, to: at + w.length });
          at += w.length;
          return el;
        });
        sentWords[k] = words;
        return h("span.sent", ...parts, " ");
      });
      const readBtn = h("button.btn.accent", "🔊 Read to me");
      async function readAloud() {
        if (reading) {
          reading = false;
          BP.hush();
          return;
        }
        reading = true;
        readBtn.textContent = "⏹ Stop";
        const clear = () => root.querySelectorAll(".w.now").forEach((x) => x.classList.remove("now"));
        for (let k = 0; k < story.s.length && reading; k++) {
          sents.forEach((x) => x.classList.remove("reading"));
          sents[k].classList.add("reading");
          await BP.say(story.s[k], {
            rate: BP.store.settings.voiceRate * 0.95,
            onWord: (ci) => {
              const w = sentWords[k].find((x) => ci >= x.from && ci < x.to + 1);
              if (!w) return;
              clear();
              w.el.classList.add("now");
            },
          });
          clear();
        }
        sents.forEach((x) => x.classList.remove("reading"));
        reading = false;
        readBtn.textContent = "🔊 Read to me";
      }
      readBtn.onclick = readAloud;
      api.onCleanup(() => (reading = false));

      const root = h(
        "div.card.story",
        h("div.pic.emoji", story.pic),
        h("h2", story.t),
        h("div.text", sents),
        h("div.row", { style: "justify-content:center;margin-top:22px;flex-wrap:wrap" }, readBtn, h("button.btn.good", { onclick: () => ((reading = false), BP.hush(), questions()) }, "I'm ready! ➜")),
      );
      api.prompt(L === 1 ? "Listen to the story. Then answer the questions." : "Read the story. Tap any word to hear it.");
      api.stage.append(root);
      api.progress(0, 1);
      if (L === 1) api.later(readAloud, 1600);

      /* ---------- follow-up questions ---------- */
      function questions() {
        const qs = story.q;
        let i = 0, firstTry = 0;
        const lookBack = () => h("button.btn.small.ghost.look-back", { onclick: () => BP.sheet([h("h2", story.t), h("div.story", { style: "text-align:left;padding:10px 0" }, h("div.text", story.s.join(" ")))]) }, "📖 Look back at the story");
        function next() {
          if (i >= qs.length) return api.finish({ firstTry, total: qs.length });
          api.progress(i, qs.length);
          const q = qs[i];
          api.clear();
          const fb = h("div.feedback", { "aria-hidden": "true" });
          let missed = false;
          const done = () => {
            if (!missed) firstTry++;
            api.later(() => (i++, next()), 1200);
          };
          const miss = (el, hint) => {
            missed = true;
            fb.className = "feedback bad";
            fb.textContent = hint || BP.encourage();
            api.wrong(el, fb.textContent);
          };
          const good = (el, text) => {
            fb.className = "feedback good";
            fb.textContent = text || BP.praise();
            api.right(el, fb.textContent);
          };

          if (q.type === "find") {
            // Tap the sentence in the story that answers the question.
            api.prompt(q.q);
            const list = h("div.find-list", story.s.map((t, k) => {
              const b = h("button.find-sent", { onclick: () => {
                if (b.disabled) return;
                if (k === q.a) {
                  b.classList.add("right");
                  list.querySelectorAll("button").forEach((x) => (x.disabled = true));
                  good(b, "You found it!");
                  BP.say(t);
                  done();
                } else {
                  b.classList.add("wrong");
                  b.disabled = true;
                  miss(b, "Not that one. Read the question again.");
                }
              } }, t);
              return b;
            }));
            api.stage.append(list, fb);
            return;
          }

          if (q.type === "order") {
            // Tap the events in the order they happened.
            api.prompt(q.q, q.q + " Tap what happened first.");
            const placed = h("ol.order-done");
            const left = shuffle(q.steps.map((t, k) => ({ t, k })));
            let want = 0;
            const pile = h("div.order-pile", left.map(({ t, k }) => {
              const b = h("button.order-step", { onclick: () => {
                if (k === want) {
                  BP.sfx("pick");
                  b.remove();
                  placed.append(h("li", t));
                  BP.say(t);
                  want++;
                  if (want === q.steps.length) {
                    good(placed, "That's the right order!");
                    done();
                  }
                } else {
                  b.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 260 });
                  miss(b, want === 0 ? "What happened first?" : "What happened next?");
                }
              } }, t);
              return b;
            }));
            api.stage.append(placed, pile, lookBack(), fb);
            return;
          }

          // Choose the answer.
          api.prompt(q.q);
          const opts = shuffle(q.o.map((o, k) => ({ o, e: q.e?.[k] })));
          const grid = h("div.choices" + (q.e ? ".c3" : ""), { style: `--cols:${q.e ? 3 : 1}` }, opts.map(({ o, e }, k) => {
            const b = h("button.choice" + (q.e ? "" : ".text"), { "aria-label": o }, h("span.key", k + 1), e ? BP.pic(e, o) : h("span", o));
            b.onclick = () => {
              if (b.disabled) return;
              if (o === q.a) {
                b.classList.add("right");
                grid.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
                good(b);
                done();
              } else {
                b.classList.add("wrong");
                b.disabled = true;
                miss(b);
              }
            };
            return b;
          }));
          api.stage.append(lookBack(), grid, fb);
        }
        next();
      }
    },
  });

  /* ---------- Word Detective (grammar) ---------- */
  const TYPE = {
    n: { name: "noun", kid: "naming word", help: "A noun names a person, place or thing." },
    v: { name: "verb", kid: "action word", help: "A verb is an action, something you can do." },
    a: { name: "adjective", kid: "describing word", help: "An adjective describes a noun: big, red, happy." },
  };
  const parse = (s) => s.split(" ").map((t) => {
    const [w, tag] = t.split(/[:/]/);
    return { w, tag: t.includes(":") ? tag : null, punct: /^[.?!]$/.test(w) };
  });

  BP.registerGame({
    id: "word-detective",
    world: "words",
    title: "Word Detective",
    icon: "🔍",
    how: "Find the noun, verb or adjective hiding in each sentence.",
    levels: [
      { name: "Nouns", g: 1, std: "L.K.1b" },
      { name: "Verbs", g: 1, std: "L.K.1b" },
      { name: "Adjectives", g: 2, std: "L.1.1f" },
      { name: "Mix it up", g: 3, std: "L.2.1" },
    ],
    play(api) {
      const L = api.level;
      const rounds = 8;
      let i = 0, firstTry = 0;
      const recent = [];
      function round() {
        if (i >= rounds) return api.finish({ firstTry, total: rounds });
        api.progress(i, rounds);
        api.clear();
        const type = L === 4 ? pick(["n", "v", "a"]) : ["n", "v", "a"][L - 1];
        const cands = BP.SENTENCES.map(parse).filter((ws) => ws.some((x) => x.tag === type) && !recent.includes(ws.map((x) => x.w).join(" ")));
        const ws = pick(cands);
        recent.push(ws.map((x) => x.w).join(" "));
        if (recent.length > 6) recent.shift();
        const T = TYPE[type];
        api.prompt(`Tap the <em>${T.name}</em> (${T.kid})`, `${ws.map((x) => x.w).join(" ")}. Tap the ${T.name}, the ${T.kid}.`);
        let missed = false, done = false;
        const fb = h("div.feedback");
        const sentence = h("div.sentence");
        ws.forEach((x, k) => {
          if (x.punct) return sentence.lastChild?.append(x.w);
          const word = k === 0 ? BP.cap(x.w) : x.w;
          const b = h("button.word-btn", { style: `animation-delay:${k * 0.05}s` }, word);
          b.onclick = () => {
            if (done) return;
            if (x.tag === type) {
              done = true;
              if (!missed) firstTry++;
              ws.forEach((y, j) => y.tag === type && sentence.children[j]?.classList.add("right"));
              fb.className = "feedback good";
              fb.textContent = `Yes! “${x.w}” is a ${T.name}.`;
              api.right(b, fb.textContent);
              BP.say(fb.textContent);
              api.later(() => {
                i++;
                round();
              }, 1900);
            } else {
              missed = true;
              b.classList.add("wrong");
              b.disabled = true;
              fb.className = "feedback bad";
              fb.textContent = x.tag ? `“${x.w}” is a ${TYPE[x.tag].name}. ${T.help}` : `Not that one. ${T.help}`;
              api.wrong(b, "Look again!");
              BP.say(fb.textContent);
            }
          };
          sentence.append(b);
        });
        api.stage.append(sentence, h("div.legend", h("span", "🏷️ noun = naming word"), h("span", "🏃 verb = action word"), h("span", "🌈 adjective = describing word")), fb);
      }
      round();
    },
  });

  /* ---------- Opposite Pairs (memory) ---------- */
  BP.registerGame({
    id: "opposites",
    world: "words",
    title: "Opposite Pairs",
    icon: "↔️",
    how: "Flip two cards to find words that are opposites, like hot and cold.",
    levels: [
      { name: "Picture pairs", g: 1, std: "L.K.5b" },
      { name: "6 pairs", g: 2, std: "L.1.5" },
      { name: "Word wizard", g: 3, std: "L.2.5" },
    ],
    play(api) {
      const L = api.level;
      const n = [4, 6, 8][L - 1];
      const pairs = sample(BP.OPPOSITES.filter(([a, b]) => L === 3 || (BP.OPP_PICS[a] && BP.OPP_PICS[b])), n);
      BP.memory(api, {
        pairs: pairs.map((pr) => pr.map((w) => ({ label: w, emoji: L < 3 ? BP.OPP_PICS[w] : null, say: w }))),
        cols: 4,
        matchSay: (a, b) => `${a.say} and ${b.say} are opposites!`,
      });
    },
  });

  /* ---------- Word Sort ---------- */
  BP.registerGame({
    id: "word-sort",
    world: "words",
    title: "Word Sort",
    icon: "🗂️",
    how: "Is it a noun, a verb, or an adjective? Put each word in the right box.",
    levels: [
      { name: "Noun or verb", g: 2, std: "L.1.1" },
      { name: "Noun, verb, adjective", g: 4, std: "L.3.1a" },
    ],
    play(api) {
      BP.sorter(api, {
        set: "wordtypes",
        bins: api.level === 1 ? ["n", "v"] : ["n", "v", "a"],
        count: 10,
        showWord: true,
        say: (item, bin) => `${item[0]} is ${bin.id === "a" ? "an" : "a"} ${bin.name.toLowerCase()}.`,
      });
    },
  });
})(window.BP);
