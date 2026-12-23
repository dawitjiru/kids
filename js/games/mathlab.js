/* Math Lab (Number Mountain): hands-on math for every grade. Each round is a
   short story problem the child solves by building it, then a follow-up
   question about what they built.
     Pre-K  fill a basket (counting out)      K.CC.5
     K      ten frame: add and take away       K.OA.2
     G1     build with tens and ones           1.NBT.2
     G2     number line hops                   2.NBT.5
     G3     arrays for multiplication          3.OA.1
     G3     fraction bars                      3.NF.1 */
(function (BP) {
  "use strict";
  const { h, shuffle, pick, between } = BP;
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  /** Runs `rounds` building tasks. make(i, t) draws one; t.good/t.miss/t.done report. */
  function lab(api, rounds, make) {
    let i = 0, firstTry = 0;
    function next() {
      if (i >= rounds) return api.finish({ firstTry, total: rounds });
      api.progress(i, rounds);
      api.clear();
      const fb = h("div.feedback", { "aria-hidden": "true" });
      let missed = false, over = false;
      const t = {
        fb,
        miss(el, hint) {
          missed = true;
          fb.className = "feedback bad";
          fb.textContent = hint || BP.encourage();
          api.wrong(el, fb.textContent);
          BP.say(fb.textContent);
        },
        good(el, text) {
          fb.className = "feedback good";
          fb.textContent = text || BP.praise();
          api.right(el, fb.textContent);
        },
        done(text) {
          if (over) return;
          over = true;
          if (!missed) firstTry++;
          const go = () => api.later(() => (i++, next()), 900);
          if (text) BP.say(text).then(go);
          else go();
        },
        /** Follow-up: choose the number. */
        ask(where, question, answer, options, after) {
          const box = h("div.lab-ask", h("p.lab-q", question));
          const grid = h("div.choices.c3.short", { style: "--cols:3" }, shuffle(options).map((o) => {
            const b = h("button.choice", { "aria-label": String(o) }, h("span", String(o)));
            b.onclick = () => {
              if (b.disabled) return;
              if (o === answer) {
                b.classList.add("right");
                grid.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
                t.good(b);
                t.done(after);
              } else {
                b.classList.add("wrong");
                b.disabled = true;
                t.miss(b);
              }
            };
            return b;
          }));
          box.append(grid);
          where.replaceWith(box);
          BP.say(question);
          setTimeout(() => box.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
        },
      };
      make(i, t);
      api.stage.append(fb);
    }
    next();
  }
  /** Three different answer options near n (never negative). */
  const near = (n, steps = [1, 2, 10]) => {
    const s = new Set([n]);
    for (const d of shuffle(steps.flatMap((x) => [x, -x]))) if (s.size < 3 && n + d >= 0) s.add(n + d);
    let k = 3;
    while (s.size < 3) s.add(n + k++);
    return [...s];
  };
  const checkBtn = (label = "Check ✓") => h("button.btn.good.lab-check", label);

  /* ---------- Pre-K: fill the basket ---------- */
  const BASKET = [["🍓", "strawberries"], ["🍎", "apples"], ["⭐", "stars"], ["🥚", "eggs"], ["🐟", "fish"], ["🍪", "cookies"],
    ["🥕", "carrots"], ["🌸", "flowers"], ["🐞", "ladybugs"], ["🧸", "teddy bears"], ["🍋", "lemons"], ["🎈", "balloons"], ["🍌", "bananas"], ["🐚", "shells"]];
  function basket(api, t, last) {
    let n;
    do n = between(1, 5);
    while (n === last.n);
    last.n = n;
    const [e, name] = pick(BASKET);
    api.prompt(`Put <b>${n}</b> ${e} in the basket.`, `Put ${WORDS[n]} ${name} in the basket. Tap to add one at a time.`);
    let count = 0;
    const inside = h("div.lab-basket-in");
    const tally = h("div.lab-tally", "0");
    const redraw = () => {
      inside.replaceChildren(...Array.from({ length: count }, (_, k) => h("button.lab-item", { "aria-label": "Take one out", onclick: () => ((count = Math.max(0, count - 1)), BP.sfx("tap"), redraw()) }, e)));
      tally.textContent = count;
    };
    const add = h("button.lab-source", { "aria-label": `Add one ${name.slice(0, -1)}` }, h("span.emoji", e), h("small", "Tap to add"));
    add.onclick = () => {
      if (count >= 10) return;
      count++;
      BP.sfx("pop");
      BP.say(WORDS[count]);
      redraw();
    };
    const check = checkBtn("Done ✓");
    check.onclick = () => {
      if (count === n) {
        t.good(inside, `${WORDS[n][0].toUpperCase() + WORDS[n].slice(1)}!`);
        check.disabled = add.disabled = true;
        t.done(`You put ${WORDS[n]} ${name} in the basket!`);
      } else t.miss(check, count < n ? `Not yet! You need ${WORDS[n]}. Add more.` : `Too many! You need ${WORDS[n]}. Tap one to take it out.`);
    };
    api.stage.append(h("div.lab-row", add, h("div.lab-basket", h("span.lab-goal", n), inside, h("div.lab-basket-front", "🧺")), tally), check);
  }

  /* ---------- K: ten frame ---------- */
  const FRAME = [["🦆", "ducks", "in the pond", "swim over", "fly away"], ["🐦", "birds", "on a branch", "land on it", "fly away"], ["🐸", "frogs", "on a log", "hop on", "hop away"], ["🐞", "ladybugs", "on a leaf", "crawl over", "crawl away"],
    ["🐟", "fish", "in the tank", "swim in", "swim away"], ["🐝", "bees", "on a flower", "buzz over", "buzz away"], ["🐧", "penguins", "on the ice", "slide over", "dive away"],
    ["🦋", "butterflies", "in the garden", "flutter in", "flutter away"], ["🐿️", "squirrels", "in the tree", "climb up", "run away"]];
  function tenFrame(api, t, i) {
    const [e, name, where, come, go] = pick(FRAME);
    const add = i % 2 === 0;
    const a = add ? between(1, 7) : between(3, 10);
    const b = add ? between(1, 10 - a) : between(1, a - 1);
    const cells = Array.from({ length: 10 }, (_, k) => (k < a ? "was" : "empty"));
    api.prompt(add ? `${a} ${e} are ${where}. <b>${b}</b> more ${come}.` : `${a} ${e} are ${where}. <b>${b}</b> ${go}.`,
      add ? `${WORDS[a]} ${name} are ${where}. ${WORDS[b]} more ${come}. Tap the empty boxes to add ${WORDS[b]}.` : `${WORDS[a]} ${name} are ${where}. ${WORDS[b]} ${go}. Tap ${WORDS[b]} ${name} to make them ${go}.`);
    const frame = h("div.tenframe");
    const status = h("p.lab-hint");
    const draw = () => {
      frame.replaceChildren(...cells.map((c, k) => h("button.tf-cell." + c, {
        "aria-label": c === "empty" ? "Empty box" : c === "gone" ? `A ${name.slice(0, -1)} that left` : name.slice(0, -1),
        onclick: () => {
          if (add) {
            if (c === "empty") cells[k] = "new";
            else if (c === "new") cells[k] = "empty";
            else return;
          } else {
            if (c === "was") cells[k] = "gone";
            else if (c === "gone") cells[k] = "was";
            else return;
          }
          BP.sfx("tap");
          draw();
        },
      }, c === "empty" ? "" : e)));
      const changed = cells.filter((c) => c === (add ? "new" : "gone")).length;
      status.textContent = add ? `Added: ${changed}` : `Gone: ${changed}`;
    };
    draw();
    const check = checkBtn();
    const answer = add ? a + b : a - b;
    check.onclick = () => {
      const changed = cells.filter((c) => c === (add ? "new" : "gone")).length;
      if (changed !== b) return t.miss(check, changed < b ? `${add ? "Add" : "Tap"} ${b - changed} more.` : `That's too many. You need ${b}.`);
      frame.querySelectorAll("button").forEach((x) => (x.disabled = true));
      t.good(frame, "Good building!");
      t.ask(check, add ? `How many ${name} now?` : `How many ${name} are left?`, answer, near(answer, [1, 2]), `${a} ${add ? "plus" : "take away"} ${b} is ${answer}.`);
    };
    api.stage.append(frame, status, check);
  }

  /* ---------- Grade 1: tens and ones ---------- */
  function placeValue(api, t, last) {
    let n;
    do n = between(11, 99);
    while (n === last.n || n % 10 === 0);
    last.n = n;
    api.prompt(`Build the number <b>${n}</b>.`, `Build the number ${n}. Use tens and ones.`);
    let tens = 0, ones = 0;
    const area = h("div.pv-area");
    const count = h("p.lab-hint");
    const draw = () => {
      area.replaceChildren(
        h("div.pv-tens", Array.from({ length: tens }, () => h("button.pv-rod", { "aria-label": "Take away a ten", onclick: () => ((tens--), BP.sfx("tap"), draw()) }))),
        h("div.pv-ones", Array.from({ length: ones }, () => h("button.pv-cube", { "aria-label": "Take away a one", onclick: () => ((ones--), BP.sfx("tap"), draw()) }))),
      );
      count.textContent = `${tens} ten${tens === 1 ? "" : "s"} and ${ones} one${ones === 1 ? "" : "s"}`;
    };
    draw();
    const addTen = h("button.btn.pv-add-ten", { onclick: () => tens < 9 && ((tens++), BP.sfx("pop"), draw()) }, "＋ Ten");
    const addOne = h("button.btn.pv-add-one", { onclick: () => {
      if (tens * 10 + ones >= 99) return;
      ones++;
      BP.sfx("pop");
      if (ones === 10) {
        // Ten ones make a ten: trade them in.
        ones = 0;
        tens++;
        BP.toast("10 ones make 1 ten!", "🔁");
        BP.say("Ten ones make one ten!");
      }
      draw();
    } }, "＋ One");
    const check = checkBtn();
    check.onclick = () => {
      const v = tens * 10 + ones;
      if (v === n) {
        area.querySelectorAll("button").forEach((x) => (x.disabled = true));
        addTen.disabled = addOne.disabled = check.disabled = true;
        t.good(area, `${tens} tens and ${ones} ones!`);
        t.done(`${tens} tens and ${ones} ones make ${n}.`);
      } else t.miss(check, tens * 10 !== Math.floor(n / 10) * 10 ? `Look at the tens. ${n} has ${Math.floor(n / 10)} tens.` : `Look at the ones. ${n} has ${n % 10} ones.`);
    };
    api.stage.append(h("div.row.pv-buttons", addTen, addOne), area, count, check);
  }

  /* ---------- Grade 2: number line hops ---------- */
  const HOPPERS = [["🐸", "Frog"], ["🐰", "Bunny"], ["🦘", "Kangaroo"], ["🦗", "Cricket"], ["🐿️", "Squirrel"], ["🐇", "Hare"]];
  function numberLine(api, t, i) {
    const [e, who] = pick(HOPPERS);
    const add = i % 3 !== 2;
    const d = between(11, 29);
    const s = add ? between(12, 70) : between(d + 8, 95);
    const end = add ? s + d : s - d;
    const lo = Math.min(s, end) - 2, hi = Math.max(s, end) + 2;
    api.prompt(add ? `${e} ${who} is on <b>${s}</b>. Hop forward <b>${d}</b>.` : `${e} ${who} is on <b>${s}</b>. Hop back <b>${d}</b>.`,
      `${who} is on ${s}. Hop ${add ? "forward" : "back"} ${d}. Use hops of ten and hops of one.`);
    let pos = s;
    const hops = [];
    const svgBox = h("div.nl-box");
    const info = h("p.lab-hint");
    const W = (hi - lo) * 22 + 40;
    const x = (v) => 20 + (v - lo) * 22;
    const draw = () => {
      let g = `<line x1="10" x2="${W - 10}" y1="70" y2="70" stroke="#5b6b91" stroke-width="3"/>`;
      for (let v = lo; v <= hi; v++) {
        const big = v % 10 === 0, mid = v % 5 === 0;
        g += `<line x1="${x(v)}" x2="${x(v)}" y1="${big ? 58 : mid ? 62 : 65}" y2="${big ? 82 : mid ? 78 : 75}" stroke="#5b6b91" stroke-width="${big ? 3 : 2}"/>`;
        if (mid || v === s) g += `<text x="${x(v)}" y="100" text-anchor="middle" font-size="${v === s ? 17 : 14}" font-weight="${v === s ? 900 : 700}" fill="#23335c">${v}</text>`;
      }
      let p = s;
      for (const hp of hops) {
        const q = p + hp, mx = (x(p) + x(q)) / 2, arc = Math.abs(hp) >= 10 ? 46 : 22;
        g += `<path d="M${x(p)} 64 Q${mx} ${64 - arc * 1.6} ${x(q)} 64" fill="none" stroke="${Math.abs(hp) >= 10 ? "#3b9cf5" : "#ff9f1c"}" stroke-width="3"/>`;
        g += `<text x="${mx}" y="${64 - arc * 0.9}" text-anchor="middle" font-size="12" font-weight="900" fill="#23335c">${hp > 0 ? "+" : "−"}${Math.abs(hp)}</text>`;
        p = q;
      }
      g += `<text x="${x(pos)}" y="56" text-anchor="middle" font-size="28">${e}</text>`;
      svgBox.innerHTML = `<svg viewBox="0 0 ${W} 110" style="width:${W}px;max-width:none;height:auto" role="img" aria-label="Number line, ${who} is on ${pos}">${g}</svg>`;
      requestAnimationFrame(() => (svgBox.scrollLeft = x(pos) - svgBox.clientWidth / 2));
      const moved = Math.abs(pos - s);
      info.textContent = `${add ? "Hopped forward" : "Hopped back"}: ${moved} of ${d}`;
    };
    draw();
    const sign = add ? 1 : -1;
    const hop = (n) => {
      if (Math.abs(pos + sign * n - s) > d) return t.miss(svgBox, `That's too far. You need ${d - Math.abs(pos - s)} more.`);
      hops.push(sign * n);
      pos += sign * n;
      BP.sfx("pick");
      draw();
      if (Math.abs(pos - s) === d) {
        btns.querySelectorAll("button").forEach((b) => (b.disabled = true));
        t.good(svgBox, `${d} ${add ? "forward" : "back"}!`);
        t.ask(btns, `Where did ${who} land?`, end, near(end, [1, 10]), `${s} ${add ? "plus" : "minus"} ${d} is ${end}.`);
      }
    };
    const btns = h("div.row.nl-buttons",
      h("button.btn.nl-ten", { onclick: () => hop(10) }, add ? "Hop +10" : "Hop −10"),
      h("button.btn.nl-one", { onclick: () => hop(1) }, add ? "Hop +1" : "Hop −1"),
      h("button.btn.ghost.small", { onclick: () => {
        if (!hops.length) return;
        pos -= hops.pop();
        draw();
      } }, "↩ Undo"));
    api.stage.append(svgBox, info, btns);
  }

  /* ---------- Grade 3: arrays ---------- */
  const ARRAYS = [["🧁", "cupcakes", "The baker puts"], ["🌷", "tulips", "Grandpa plants"], ["🪑", "chairs", "The class sets out"], ["🍪", "cookies", "Dad bakes"],
    ["🥚", "eggs", "The farmer packs"], ["🍎", "apples", "Mom lines up"], ["🚗", "cars", "The parking lot has"], ["🌻", "sunflowers", "The class grows"],
    ["🧃", "juice boxes", "The coach sets out"], ["🪴", "plants", "The gardener puts"]];
  function arrays(api, t, last) {
    const [e, name, who] = pick(ARRAYS);
    let r, c;
    do (r = between(2, 5)), (c = between(2, 6));
    while (`${r}x${c}` === last.n);
    last.n = `${r}x${c}`;
    api.prompt(`${who} <b>${r}</b> rows of <b>${c}</b> ${e}. Build the array.`, `${who} ${r} rows of ${c} ${name}. Build the array with rows and columns.`);
    let rows = 1, cols = 1;
    const grid = h("div.array-grid");
    const draw = () => {
      grid.style.setProperty("--cols", cols);
      grid.replaceChildren(...Array.from({ length: rows * cols }, () => h("span.emoji", e)));
      rowN.textContent = rows;
      colN.textContent = cols;
    };
    const rowN = h("b"), colN = h("b");
    const step = (label, get, set, max) => h("div.stepper", h("span", label),
      h("button.btn.small", { "aria-label": `Fewer ${label.toLowerCase()}`, onclick: () => get() > 1 && (set(get() - 1), BP.sfx("tap"), draw()) }, "−"),
      label === "Rows" ? rowN : colN,
      h("button.btn.small", { "aria-label": `More ${label.toLowerCase()}`, onclick: () => get() < max && (set(get() + 1), BP.sfx("tap"), draw()) }, "+"));
    const steppers = h("div.row.steppers", step("Rows", () => rows, (v) => (rows = v), 6), step("Columns", () => cols, (v) => (cols = v), 8));
    draw();
    const check = checkBtn();
    check.onclick = () => {
      if (rows === r && cols === c) {
        steppers.querySelectorAll("button").forEach((b) => (b.disabled = true));
        t.good(grid, `${r} rows of ${c}!`);
        t.ask(check, `How many ${name} in all? ${r} × ${c} = ?`, r * c, near(r * c, [r, c, 1]), `${r} times ${c} is ${r * c}.`);
      } else t.miss(check, rows !== r ? `Check the rows. You need ${r} rows.` : `Check the columns. Each row needs ${c}.`);
    };
    api.stage.append(steppers, grid, check);
  }

  /* ---------- Grade 3: fraction bars ---------- */
  const frac = (n, d) => h("span.frac", h("span", n), h("span", d));
  function fractions(api, t, i) {
    const d = pick([2, 3, 4, 6, 8]);
    const n = between(1, d - 1);
    if (i % 2 === 0) {
      api.prompt(`Shade <span class="frac"><span>${n}</span><span>${d}</span></span> of the bar.`, `Shade ${n} out of ${d} equal parts. Tap the parts to color them.`);
      const shaded = new Set();
      const bar = h("div.frac-bar", { style: `--d:${d}` }, Array.from({ length: d }, (_, k) => {
        const b = h("button.frac-part", { "aria-label": `Part ${k + 1}`, "aria-pressed": "false", onclick: () => {
          shaded.has(k) ? shaded.delete(k) : shaded.add(k);
          b.classList.toggle("on", shaded.has(k));
          b.setAttribute("aria-pressed", String(shaded.has(k)));
          BP.sfx("tap");
        } });
        return b;
      }));
      const check = checkBtn();
      check.onclick = () => {
        if (shaded.size === n) {
          bar.querySelectorAll("button").forEach((b) => (b.disabled = true));
          check.disabled = true;
          t.good(bar);
          const part = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"] }[d];
          t.done(`${n} out of ${d} equal parts is ${WORDS[n]} ${part[n > 1 ? 1 : 0]}.`);
        } else t.miss(check, `Count the shaded parts. You need ${n}.`);
      };
      api.stage.append(bar, h("p.lab-hint", `The bar has ${d} equal parts.`), check);
    } else {
      api.prompt("What fraction of the bar is shaded?", `What fraction of the bar is shaded? Count the shaded parts and all the parts.`);
      const bar = h("div.frac-bar.show", { style: `--d:${d}` }, Array.from({ length: d }, (_, k) => h("span.frac-part" + (k < n ? ".on" : ""))));
      const opts = shuffle([`${n}/${d}`, `${d - n}/${d}`, `${n}/${d + (d < 8 ? 1 : -1)}`, `${d}/${n}`].filter((v, k, a) => a.indexOf(v) === k)).slice(0, 3);
      if (!opts.includes(`${n}/${d}`)) opts[0] = `${n}/${d}`;
      const grid = h("div.choices.c3", { style: "--cols:3" }, shuffle(opts).map((o) => {
        const [a, b] = o.split("/");
        const btn = h("button.choice", { "aria-label": `${a} over ${b}` }, frac(a, b));
        btn.onclick = () => {
          if (btn.disabled) return;
          if (o === `${n}/${d}`) {
            btn.classList.add("right");
            grid.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
            t.good(btn);
            t.done(`${n} of ${d} equal parts are shaded.`);
          } else {
            btn.classList.add("wrong");
            btn.disabled = true;
            t.miss(btn, "The top number counts the shaded parts. The bottom number counts all the parts.");
          }
        };
        return btn;
      }));
      api.stage.append(bar, grid);
    }
  }

  BP.registerGame({
    id: "math-lab",
    world: "math",
    title: "Math Lab",
    icon: "🧪",
    how: "Solve story problems by building them: baskets, ten frames, blocks, number lines, arrays and fraction bars.",
    levels: [
      { name: "Fill the basket", g: 0, std: "K.CC.5" },
      { name: "Ten frame: add & take away", g: 1, std: "K.OA.2" },
      { name: "Build with tens & ones", g: 2, std: "1.NBT.2" },
      { name: "Number line hops", g: 3, std: "2.NBT.5" },
      { name: "Build arrays", g: 4, std: "3.OA.1" },
      { name: "Fraction bars", g: 4, std: "3.NF.1" },
    ],
    play(api) {
      const L = api.level;
      const last = {};
      const run = [basket, tenFrame, placeValue, numberLine, arrays, fractions][L - 1];
      lab(api, 6, (i, t) => run(api, t, run === basket || run === placeValue || run === arrays ? last : i));
    },
  });
})(window.BP);
