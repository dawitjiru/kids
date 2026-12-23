/* Letter Land: letter recognition and phonics. */
(function (BP) {
  "use strict";
  const { h, shuffle, pick, sample } = BP;
  const ABC = "abcdefghijklmnopqrstuvwxyz".split("");
  const BALLOON_COLORS = ["#ff5d8f", "#8b5cf6", "#3b9cf5", "#14b88a", "#ff9f1c", "#f7b500", "#e5484d", "#00bfa5"];
  // Letters young children most often mix up are kept apart in early levels.
  const TRICKY = { b: "dpq", d: "bpq", p: "bdq", q: "bdp", m: "nw", n: "mu", u: "n", w: "m" };

  /* ---------- Letter Pop ---------- */
  BP.registerGame({
    id: "letter-pop",
    world: "letters",
    title: "Letter Pop",
    icon: "🎈",
    how: "Listen, then pop the balloon with the right letter!",
    levels: [
      { name: "Big letters", g: 0, std: "RF.K.1d" },
      { name: "Small letters", g: 1, std: "RF.K.1d" },
      { name: "Letter partners", g: 1, std: "RF.K.1d" },
      { name: "Letter sounds", g: 1, std: "RF.K.3a" },
    ],
    play(api) {
      const L = api.level;
      const rounds = 8;
      const targets = sample(ABC, rounds);
      let i = 0, firstTry = 0, missed = false, busy = false;
      const box = h("div.sky-box" + (BP.reduced ? ".calm" : ""), { role: "group", "aria-label": "Balloons" });
      const fb = h("div.feedback");
      api.stage.append(box, fb);

      function shown(ch) {
        return L === 1 ? ch.toUpperCase() : ch;
      }
      function round() {
        if (i >= rounds) return api.finish({ firstTry, total: rounds });
        api.progress(i, rounds);
        const t = targets[i];
        missed = false;
        busy = false;
        const T = t.toUpperCase();
        if (L === 1) api.prompt(`Pop the letter <em>${T}</em>!`, `Pop the letter ${T}!`);
        else if (L === 2) api.prompt(`Pop the small <em>${t}</em>!`, `Pop the small letter ${t}!`);
        else if (L === 3) api.prompt(`Find the partner of <em>${T}</em>!`, `Find the small letter that goes with big ${T}!`);
        else api.prompt(`Which letter makes this sound? <button class="btn small accent" data-snd>🔊 Hear it</button>`, `Which letter makes the sound: ${BP.LETTER_SOUND[t]}?`);
        const snd = api.stage.querySelector("[data-snd]");
        if (snd) snd.onclick = () => api.say(`${BP.LETTER_SOUND[t]}`);

        const avoid = L < 3 ? [] : (TRICKY[t] || "").split("");
        const others = sample(ABC.filter((c) => !avoid.includes(c)), 4, [t]);
        const letters = shuffle([t, ...others]);
        box.replaceChildren();
        const lanes = shuffle([0, 1, 2, 3, 4]);
        const speed = [11, 10, 9, 8.5][L - 1];
        letters.forEach((ch, k) => {
          const lane = lanes[k];
          const dur = speed + Math.random() * 2.5;
          const b = h(
            "button.balloon",
            {
              "aria-label": "Letter " + shown(ch),
              style: `left:calc((100% - 112px) * ${lane / 4} + ${BP.between(2, 8)}px);--c:${BALLOON_COLORS[(k + i) % BALLOON_COLORS.length]};--dur:${dur}s;--delay:-${(k * dur) / 5 + Math.random()}s`,
            },
            h("span.ball", shown(ch)),
          );
          if (BP.reduced) b.style.top = 12 + ((k * 37) % 50) + "%";
          b.onclick = () => {
            if (busy) return;
            if (ch === t) {
              busy = true;
              if (!missed) firstTry++;
              b.classList.add("popped");
              BP.sfx("pop");
              api.right(b);
              fb.className = "feedback good";
              fb.textContent = BP.praise();
              BP.say(L === 4 ? `${t.toUpperCase()}! ${BP.LETTER_SOUND[t]}` : shown(ch).toUpperCase() === shown(ch) ? `${T}!` : `small ${t}!`);
              api.later(() => {
                i++;
                fb.textContent = "";
                round();
              }, 1300);
            } else {
              missed = true;
              b.classList.remove("nope");
              void b.offsetWidth;
              b.classList.add("nope");
              fb.className = "feedback bad";
              fb.textContent = `That's ${L === 1 ? shown(ch) : "“" + ch + "”"}. Try again!`;
              api.wrong(b, fb.textContent);
            }
          };
          box.append(b);
        });
      }
      round();
    },
  });

  /* ---------- First Sound ---------- */
  const CVC_MIDDLE = ["cat", "dog", "pig", "hen", "fox", "bus", "sun", "bed", "bat", "hat", "box", "web", "map", "bug", "van", "cup", "net",
    "jam", "jet", "pen", "pot", "mop", "leg", "lip", "bun", "nut", "pin", "hut", "yak", "dig"];
  const CVC_LAST = ["cat", "dog", "pig", "hen", "fox", "bus", "sun", "bed", "bat", "hat", "box", "web", "map", "bug", "van", "cup", "net", "drum", "frog", "nest", "lamp", "fish", "duck", "bell",
    "jam", "jet", "pen", "pot", "mop", "leg", "lip", "nut", "pin", "hut", "crab", "worm", "milk", "hand", "seal", "goat", "fork"];
  const lastSound = (w) => (w.endsWith("ck") ? "k" : w.endsWith("sh") ? "sh" : w.endsWith("ll") ? "l" : w.slice(-1));

  BP.registerGame({
    id: "first-sound",
    world: "letters",
    title: "Sound Safari",
    icon: "🦁",
    how: "Look at the picture, say the word, and find its sound.",
    levels: [
      { name: "First sounds", g: 0, std: "RF.K.2d" },
      { name: "More first sounds", g: 1, std: "RF.K.2d" },
      { name: "Last sounds", g: 1, std: "RF.K.2d" },
      { name: "Middle sounds", g: 2, std: "RF.1.2c" },
    ],
    play(api) {
      const L = api.level;
      const letters = Object.keys(BP.FIRST);
      const used = new Set();
      BP.quiz(api, {
        rounds: 8,
        make() {
          if (L <= 2) {
            let w;
            do {
              const l = pick(letters);
              w = pick(BP.FIRST[l]);
            } while (used.has(w));
            used.add(w);
            const ans = w[0];
            const pool = letters.filter((x) => x !== ans && !(TRICKY[ans] || "").includes(x));
            const opts = shuffle([ans, ...sample(pool, L === 1 ? 2 : 3)]);
            return {
              prompt: `What sound does <em>${w}</em> start with?`,
              speak: `${w}. What sound does ${w} start with?`,
              visual: h("div.emoji.hero", BP.PIC[w]),
              choices: opts.map((c) => ({ label: L === 1 ? c.toUpperCase() + c : c, value: c, aria: "Letter " + c })),
              answer: ans,
              after: (btn) => {
                const v = api.stage.querySelector(".visual");
                v.append(h("div", { style: "font:600 48px var(--font-head);margin-top:6px" }, h("span", { style: "color:var(--w)" }, w[0]), w.slice(1)));
                return BP.say(`${ans}. ${w}!`);
              },
            };
          }
          if (L === 3) {
            let w;
            do w = pick(CVC_LAST);
            while (used.has(w));
            used.add(w);
            const ans = lastSound(w);
            const pool = ["t", "g", "n", "x", "s", "d", "p", "b", "m", "k", "l", "sh", "st"].filter((x) => x !== ans);
            return {
              prompt: `What sound does <em>${w}</em> end with?`,
              speak: `${w}. What sound does ${w} end with?`,
              visual: h("div.emoji.hero", BP.PIC[w]),
              choices: shuffle([ans, ...sample(pool, 3)]).map((c) => ({ label: c, value: c })),
              answer: ans,
              after: () => BP.say(`${w}. It ends with ${ans}.`),
            };
          }
          let w;
          do w = pick(CVC_MIDDLE);
          while (used.has(w));
          used.add(w);
          const ans = w[1];
          return {
            prompt: `Which vowel is in the middle of <em>${w[0]} _ ${w[2]}</em>?`,
            speak: `${w}. Which vowel is in the middle?`,
            visual: h("div", { style: "display:grid;justify-items:center;gap:8px" }, h("div.emoji.hero", BP.PIC[w]), h("div.slots", h("span.sl.filled", w[0]), h("span.sl", "?"), h("span.sl.filled", w[2]))),
            choices: ["a", "e", "i", "o", "u"].map((c) => ({ label: c, value: c })),
            cols: 5,
            answer: ans,
            after: () => {
              const s = api.stage.querySelectorAll(".visual .sl")[1];
              s.textContent = ans;
              s.classList.add("filled");
              return BP.say(`${w}!`);
            },
          };
        },
      });
    },
  });

  /* ---------- Letter Partners (memory) ---------- */
  BP.registerGame({
    id: "letter-match",
    world: "letters",
    title: "Letter Partners",
    icon: "🃏",
    how: "Flip the cards and match each big letter with its small partner.",
    levels: [
      { name: "3 pairs", g: 0, std: "RF.K.1d" },
      { name: "6 pairs", g: 1, std: "RF.K.1d" },
      { name: "8 pairs", g: 1, std: "RF.K.1d" },
    ],
    play(api) {
      const n = [3, 6, 8][api.level - 1];
      const letters = sample(ABC, n);
      BP.memory(api, {
        pairs: letters.map((c) => [
          { label: c.toUpperCase(), say: "big " + c },
          { label: c, say: "small " + c },
        ]),
        cols: n === 3 ? 3 : 4,
      });
    },
  });
})(window.BP);
