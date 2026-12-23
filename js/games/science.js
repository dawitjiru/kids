/* Discovery Lab: body parts, habitats, food groups, sink/float, living things.
   Also defines BP.sorter, the drag-or-tap sorting engine. */
(function (BP) {
  "use strict";
  const { h, frag, shuffle, sample } = BP;

  /* ---------- drawings ---------- */
  const SKIN = "#f5c6a0", SKIN_D = "#e0a57c", HAIR = "#5b3a29";
  const FACE = {
    vb: [400, 400],
    svg: `
    <rect width="400" height="400" rx="24" fill="#eaf6ff"/>
    <rect x="170" y="330" width="60" height="70" fill="${SKIN_D}"/>
    <path d="M90 400 Q100 352 170 350 L230 350 Q300 352 310 400Z" fill="#3b9cf5"/>
    <ellipse cx="76" cy="218" rx="22" ry="32" fill="${SKIN_D}"/><ellipse cx="324" cy="218" rx="22" ry="32" fill="${SKIN_D}"/>
    <ellipse cx="78" cy="218" rx="11" ry="18" fill="#d18e66"/><ellipse cx="322" cy="218" rx="11" ry="18" fill="#d18e66"/>
    <ellipse cx="200" cy="212" rx="124" ry="140" fill="${SKIN}"/>
    <path d="M78 190 Q70 70 200 64 Q330 70 322 190 Q300 120 250 112 Q200 140 120 118 Q90 140 78 190Z" fill="${HAIR}"/>
    <path d="M118 166 Q150 148 180 162" stroke="${HAIR}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M220 162 Q250 148 282 166" stroke="${HAIR}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="150" cy="198" rx="24" ry="18" fill="#fff"/><ellipse cx="250" cy="198" rx="24" ry="18" fill="#fff"/>
    <circle cx="152" cy="199" r="11" fill="#4a3426"/><circle cx="252" cy="199" r="11" fill="#4a3426"/>
    <circle cx="156" cy="195" r="4" fill="#fff"/><circle cx="256" cy="195" r="4" fill="#fff"/>
    <path d="M200 210 Q190 250 184 258 Q200 268 216 258 Q210 250 200 210" fill="${SKIN_D}"/>
    <ellipse cx="128" cy="262" rx="24" ry="14" fill="#ff9fb0" opacity=".55"/><ellipse cx="272" cy="262" rx="24" ry="14" fill="#ff9fb0" opacity=".55"/>
    <path d="M150 288 Q200 340 250 288 Q200 304 150 288Z" fill="#c0395a"/>
    <path d="M160 292 Q200 302 240 292 L238 300 Q200 308 162 300Z" fill="#fff"/>`,
    parts: {
      hair: [200, 88], forehead: [200, 132], eyebrow: [252, 156], eye: [150, 199], ear: [326, 222], nose: [200, 246],
      cheek: [276, 262], mouth: [200, 312], teeth: [212, 298], chin: [200, 340], neck: [200, 372],
    },
  };
  const BODY = {
    vb: [320, 520],
    svg: `
    <rect width="320" height="520" rx="24" fill="#eaf6ff"/>
    <ellipse cx="160" cy="506" rx="110" ry="10" fill="#000" opacity=".08"/>
    <path d="M100 150 Q72 160 66 220 L56 290" stroke="${SKIN}" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M220 150 Q248 160 254 220 L264 290" stroke="${SKIN}" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M100 150 Q76 160 70 200" stroke="#ff9f1c" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M220 150 Q244 160 250 200" stroke="#ff9f1c" stroke-width="30" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="308" r="18" fill="${SKIN}"/><circle cx="266" cy="308" r="18" fill="${SKIN}"/>
    <g stroke="${SKIN}" stroke-width="7" stroke-linecap="round"><path d="M44 318 L38 334M52 324 L50 340M60 323 L62 338M68 314 L76 326"/><path d="M276 318 L282 334M268 324 L270 340M260 323 L258 338M252 314 L244 326"/></g>
    <path d="M128 296 L122 400 L118 470" stroke="${SKIN}" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M192 296 L198 400 L202 470" stroke="${SKIN}" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M96 288 L224 288 L230 350 L170 350 L160 320 L150 350 L90 350Z" fill="#3b4a8a"/>
    <ellipse cx="104" cy="486" rx="28" ry="14" fill="${SKIN}"/><ellipse cx="216" cy="486" rx="28" ry="14" fill="${SKIN}"/>
    <g fill="${SKIN_D}"><circle cx="80" cy="484" r="5"/><circle cx="82" cy="494" r="4"/><circle cx="240" cy="484" r="5"/><circle cx="238" cy="494" r="4"/></g>
    <rect x="96" y="140" width="128" height="160" rx="30" fill="#ff9f1c"/>
    <path d="M140 140 Q160 162 180 140" fill="${SKIN}"/>
    <rect x="146" y="112" width="28" height="34" fill="${SKIN_D}"/>
    <circle cx="160" cy="70" r="50" fill="${SKIN}"/>
    <path d="M110 70 Q110 18 160 18 Q212 18 210 70 Q196 40 160 42 Q124 40 110 70Z" fill="${HAIR}"/>
    <circle cx="142" cy="72" r="6" fill="#4a3426"/><circle cx="178" cy="72" r="6" fill="#4a3426"/>
    <path d="M144 94 Q160 106 176 94" stroke="#c0395a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="76" r="9" fill="${SKIN_D}"/><circle cx="210" cy="76" r="9" fill="${SKIN_D}"/>
    <circle cx="160" cy="250" r="5" fill="#d97d00"/>`,
    parts: {
      head: [160, 40], neck: [160, 128], shoulder: [224, 150], chest: [160, 186], arm: [64, 236], elbow: [256, 226],
      tummy: [160, 252], wrist: [262, 288], hand: [54, 310], fingers: [266, 338], hip: [214, 296], leg: [124, 360],
      knee: [198, 400], ankle: [118, 466], foot: [216, 488], toes: [240, 490],
    },
  };
  const BODY_LEVELS = [
    { name: "Touch the face", g: 0, pic: FACE, mode: "tap", parts: ["eye", "nose", "mouth", "ear", "hair", "chin"] },
    { name: "Touch the body", g: 0, pic: BODY, mode: "tap", parts: ["head", "hand", "foot", "arm", "leg", "tummy", "knee"] },
    { name: "Label the face", g: 1, pic: FACE, mode: "label", parts: ["hair", "eyebrow", "eye", "ear", "nose", "mouth", "cheek", "chin"] },
    { name: "Label the body", g: 2, pic: BODY, mode: "label", parts: ["head", "neck", "shoulder", "arm", "elbow", "hand", "tummy", "leg", "knee", "foot"] },
    { name: "Body expert", g: 3, pic: BODY, mode: "label", parts: ["neck", "shoulder", "chest", "elbow", "wrist", "fingers", "hip", "knee", "ankle", "toes"] },
  ];

  BP.registerGame({
    id: "body-builder",
    world: "science",
    title: "Body Builder",
    icon: "🧍",
    how: "Learn the parts of your body! Drag each label to the right spot, or tap a label then tap a dot.",
    levels: BODY_LEVELS,
    play(api) {
      const L = BODY_LEVELS[api.level - 1];
      const pic = L.pic;
      const [W, H] = pic.vb;
      const order = shuffle(L.parts);
      const inner = h("div", { style: "position:relative;width:100%;height:100%" }, frag(`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${pic.svg}</svg>`));
      const board = h("div.body-board", { style: `aspect-ratio:${W}/${H};padding:0;overflow:visible;max-height:none;width:min(100%, calc(${(W / H).toFixed(3)} * var(--board-vh, 64vh)));max-width:${W > H ? 600 : 440}px` }, inner);
      const pins = {};
      let firstTry = 0, doneCount = 0, selected = null;
      const fb = h("div.feedback");
      const tried = new Set();

      shuffle(L.parts).forEach((part, k) => {
        const [x, y] = pic.parts[part];
        const pin = h("button.pin", { style: `left:${(x / W) * 100}%;top:${(y / H) * 100}%`, "aria-label": L.mode === "tap" ? "Body part " + (k + 1) : "Spot " + (k + 1), "data-part": part }, L.mode === "tap" ? "?" : k + 1);
        pins[part] = pin;
        inner.append(pin);
      });

      function place(part, pin) {
        pin.classList.add("done");
        pin.disabled = true;
        inner.append(h("span.tag", { style: `left:${pin.style.left};top:${pin.style.top}` }, part));
        doneCount++;
        if (!tried.has(part)) firstTry++;
        api.progress(doneCount, L.parts.length);
        api.right(pin, `Yes, the ${part}!`);
        BP.say(`${part}!`);
        fb.className = "feedback good";
        fb.textContent = BP.praise();
        if (doneCount === L.parts.length) api.later(() => api.finish({ firstTry, total: L.parts.length }), 1600);
      }
      function miss(part, pin) {
        tried.add(part);
        pin.classList.remove("wrong");
        void pin.offsetWidth;
        pin.classList.add("wrong");
        setTimeout(() => pin.classList.remove("wrong"), 500);
        fb.className = "feedback bad";
        fb.textContent = L.mode === "tap" ? "Not there. Try another spot!" : `That's not the ${part}. Try another dot!`;
        api.wrong(pin, fb.textContent);
      }

      if (L.mode === "tap") {
        let qi = 0;
        const ask = () => {
          if (qi >= order.length) return;
          api.prompt(`Touch the <em>${order[qi]}</em>!`, `Touch the ${order[qi]}!`);
        };
        Object.entries(pins).forEach(([part, pin]) => {
          pin.onclick = () => {
            const want = order[qi];
            if (part === want) {
              place(part, pin);
              qi++;
              api.later(ask, 1200);
            } else miss(want, pin);
          };
        });
        api.stage.append(board, fb);
        api.progress(0, order.length);
        ask();
        return;
      }

      // label mode: drag a chip onto a pin, or tap chip then pin
      const tray = h("div.label-tray");
      const chips = {};
      const select = (part) => {
        selected = part;
        Object.entries(chips).forEach(([p, c]) => c.classList.toggle("sel", p === part));
        Object.values(pins).forEach((p) => p.classList.toggle("target-hot", !!part && !p.disabled));
      };
      const tryDrop = (part, pin) => {
        if (!pin || pin.disabled) return false;
        if (pin.dataset.part === part) {
          chips[part].classList.add("used");
          select(null);
          place(part, pin);
          return true;
        }
        miss(part, pin);
        return false;
      };
      shuffle(L.parts).forEach((part, k) => {
        const c = h("button.label-chip", { style: `animation-delay:${k * 0.05}s` }, part);
        chips[part] = c;
        let ghost = null, sx = 0, sy = 0, moved = false;
        c.addEventListener("pointerdown", (e) => {
          sx = e.clientX;
          sy = e.clientY;
          moved = false;
          c.setPointerCapture(e.pointerId);
        });
        c.addEventListener("pointermove", (e) => {
          if (!c.hasPointerCapture(e.pointerId)) return;
          if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
            moved = true;
            ghost = h("div.label-chip.dragging", part);
            document.body.append(ghost);
            select(part);
          }
          if (ghost) {
            ghost.style.left = e.clientX + "px";
            ghost.style.top = e.clientY + "px";
          }
        });
        let dragged = false;
        const end = (e) => {
          if (!ghost) return;
          ghost.remove();
          ghost = null;
          dragged = true;
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const pin = el && el.closest(".pin");
          if (!tryDrop(part, pin)) select(part);
        };
        c.addEventListener("pointerup", end);
        c.addEventListener("pointercancel", () => ghost && (ghost.remove(), (ghost = null)));
        // Tap / click / keyboard selects (a drag also ends in a click, so skip that one)
        c.addEventListener("click", () => {
          if (dragged) return void (dragged = false);
          BP.sfx("tap");
          BP.say(part);
          select(selected === part ? null : part);
        });
        tray.append(c);
      });
      Object.values(pins).forEach((pin) => {
        pin.onclick = () => {
          if (selected) tryDrop(selected, pin);
          else {
            fb.className = "feedback";
            fb.textContent = "First pick a word, then tap its dot.";
          }
        };
      });
      api.prompt("Put each word on the right part of the body.", "Drag each word to the right part of the body.");
      api.stage.append(h("div.body-wrap", board, h("div", h("p.muted", { style: "font-weight:800;text-align:center;margin-bottom:10px" }, "Tap or drag a word to its dot"), tray)), fb);
      api.progress(0, L.parts.length);
    },
  });

  /* ---------- the sorter ---------- */
  /**
   * opts: { set, bins: [binIds], count, showWord, say(item, bin) }
   * Items are [word, emoji, binId].
   */
  BP.sorter = (api, opts) => {
    const set = BP.SORTS[opts.set];
    const bins = set.bins.filter((b) => opts.bins.includes(b.id));
    const items = shuffle(set.items.filter((it) => opts.bins.includes(it[2])));
    // balance the bins
    const per = Math.ceil(opts.count / bins.length);
    const picked = shuffle(bins.flatMap((b) => items.filter((it) => it[2] === b.id).slice(0, per))).slice(0, opts.count);
    let i = 0, firstTry = 0, missed = false, busy = false;
    const fb = h("div.feedback");
    const holder = h("div", { style: "min-height:200px;display:grid;place-items:center" });
    const binEls = bins.map((b) => h("button.bin", { style: `--bin:${b.c}`, "data-bin": b.id, "aria-label": b.name }, h("span.emoji", b.emoji), h("b", b.name), h("div.got")));
    const binGrid = h("div.bins", { style: `--cols:${bins.length > 4 ? 3 : bins.length}` }, binEls);
    api.prompt(opts.prompt || "Where does it go? Drag it or tap a box.", opts.prompt || "Where does it go?");
    api.stage.append(holder, binGrid, fb);

    function show() {
      if (i >= picked.length) return api.finish({ firstTry, total: picked.length });
      api.progress(i, picked.length);
      missed = false;
      busy = false;
      const it = picked[i];
      const card = h("div.sort-item", { role: "img", "aria-label": it[0] }, h("span.emoji", it[1]), h("b", it[0]));
      holder.replaceChildren(card);
      BP.say(it[0]);
      drag(card);
    }
    function choose(binId, el) {
      if (busy) return;
      const it = picked[i];
      const bin = bins.find((b) => b.id === binId);
      if (binId === it[2]) {
        busy = true;
        if (!missed) firstTry++;
        el.classList.remove("right");
        void el.offsetWidth;
        el.classList.add("right");
        el.querySelector(".got").append(h("span.emoji", it[1]));
        const card = holder.firstChild;
        if (card && !BP.reduced) {
          const a = card.getBoundingClientRect(), b = el.getBoundingClientRect();
          card.style.transition = "transform .45s cubic-bezier(.5,0,.75,0), opacity .45s";
          card.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.2)`;
          card.style.opacity = "0";
        } else if (card) card.remove();
        const line = opts.say ? opts.say(it, bin) : `${it[0]}: ${bin.name}!`;
        fb.className = "feedback good";
        fb.textContent = line;
        api.right(el, BP.praise());
        BP.say(line);
        api.later(() => {
          i++;
          fb.textContent = "";
          show();
        }, 1700);
      } else {
        missed = true;
        el.classList.remove("wrong");
        void el.offsetWidth;
        el.classList.add("wrong");
        fb.className = "feedback bad";
        fb.textContent = `Hmm, not ${bin.name}. Try another box!`;
        api.wrong(el, fb.textContent);
        const card = holder.firstChild;
        if (card) card.style.transform = "";
      }
    }
    binEls.forEach((b) => (b.onclick = () => choose(b.dataset.bin, b)));

    function drag(card) {
      let sx, sy, on = false, over = null;
      card.addEventListener("pointerdown", (e) => {
        sx = e.clientX;
        sy = e.clientY;
        on = true;
        card.setPointerCapture(e.pointerId);
        card.classList.add("dragging");
      });
      card.addEventListener("pointermove", (e) => {
        if (!on) return;
        card.style.transform = `translate(${e.clientX - sx}px, ${e.clientY - sy}px) rotate(${(e.clientX - sx) / 30}deg)`;
        card.style.pointerEvents = "none";
        const el = document.elementFromPoint(e.clientX, e.clientY);
        card.style.pointerEvents = "";
        const bin = el && el.closest(".bin");
        if (over !== bin) {
          over && over.classList.remove("hover");
          bin && bin.classList.add("hover");
          over = bin;
        }
      });
      const up = () => {
        if (!on) return;
        on = false;
        card.classList.remove("dragging");
        if (over) {
          over.classList.remove("hover");
          const b = over;
          over = null;
          choose(b.dataset.bin, b);
        } else card.style.transform = "";
      };
      card.addEventListener("pointerup", up);
      card.addEventListener("pointercancel", up);
    }
    show();
  };

  /* ---------- sort games ---------- */
  BP.registerGame({
    id: "animal-homes",
    world: "science",
    title: "Animal Homes",
    icon: "🐘",
    how: "Help each animal find its home: the farm, the ocean, the jungle, the snowy poles, the desert or the forest.",
    levels: [
      { name: "Farm or ocean", g: 0, std: "K-ESS3-1" },
      { name: "Four homes", g: 1, std: "K-ESS3-1" },
      { name: "Six homes", g: 3, std: "2-LS4-1" },
    ],
    play(api) {
      BP.sorter(api, {
        set: "habitats",
        bins: [["farm", "ocean"], ["farm", "ocean", "jungle", "polar"], ["farm", "ocean", "jungle", "polar", "desert", "forest"]][api.level - 1],
        count: [8, 12, 12][api.level - 1],
        prompt: "Where does this animal live?",
        say: (it, b) => `The ${it[0]} lives ${b.id === "polar" ? "near the snowy poles" : b.id === "farm" ? "on the farm" : "in the " + b.name.toLowerCase()}.`,
      });
    },
  });
  BP.registerGame({
    id: "healthy-plate",
    world: "science",
    title: "Healthy Plate",
    icon: "🥗",
    how: "Sort the foods into their food groups.",
    levels: [
      { name: "Fruit or veggie", g: 0 },
      { name: "Food groups", g: 2 },
    ],
    play(api) {
      BP.sorter(api, {
        set: "food",
        bins: api.level === 1 ? ["fruit", "veg"] : ["fruit", "veg", "grain", "protein"],
        count: api.level === 1 ? 8 : 12,
        prompt: "Which food group is it?",
        say: (it, b) => `${BP.cap(it[0])}: ${b.id === "veg" ? "a vegetable" : b.id === "fruit" ? "a fruit" : b.id === "grain" ? "a grain" : "protein and dairy"}.`,
      });
    },
  });
  BP.registerGame({
    id: "sink-float",
    world: "science",
    title: "Sink or Float?",
    icon: "🛟",
    how: "Will it float on top of the water, or sink to the bottom?",
    levels: [{ name: "Splash!", g: 0, std: "2-PS1-1" }],
    play(api) {
      BP.sorter(api, {
        set: "float",
        bins: ["float", "sink"],
        count: 10,
        prompt: "Will it sink or float?",
        say: (it, b) => `The ${it[0]} ${b.id === "float" ? "floats" : "sinks"}!`,
      });
    },
  });
  BP.registerGame({
    id: "living",
    world: "science",
    title: "Alive or Not?",
    icon: "🌱",
    how: "Living things grow, eat and breathe. Is it living or not living?",
    levels: [{ name: "Living things", g: 1, std: "K-LS1-1" }],
    play(api) {
      BP.sorter(api, {
        set: "living",
        bins: ["living", "non"],
        count: 10,
        prompt: "Is it living or not living?",
        say: (it, b) => `${BP.cap(it[0])} is ${b.id === "living" ? "living" : "not living"}.`,
      });
    },
  });

  /* Science Sort: classifying for Grades 1 to 3. */
  const SCI = [
    { set: "plantanimal", prompt: "Is it a plant or an animal?", say: (it, b) => `${BP.cap(it[0])} is ${b.id === "plant" ? "a plant" : "an animal"}.` },
    { set: "states", prompt: "Is it a solid, a liquid or a gas?", say: (it, b) => `${BP.cap(it[0])} is a ${b.id}.` },
    { set: "animalgroups", prompt: "Which animal group is it in?", say: (it, b) => `${BP.cap(it[0])} is a ${b.id}${it[0] === "whale" || it[0] === "dolphin" || it[0] === "bat" ? `. Surprise! It is a mammal, like us` : ""}.` },
    { set: "magnets", prompt: "Will it stick to a magnet?", say: (it, b) => (b.id === "yes" ? `The ${it[0]} sticks. It has iron or steel in it.` : `The ${it[0]} does not stick.`) },
  ];
  BP.registerGame({
    id: "science-sort",
    world: "science",
    title: "Science Sort",
    icon: "🔍",
    how: "Sort like a scientist: plants and animals, solids, liquids and gases, animal groups, and magnets.",
    levels: [
      { name: "Plant or animal", g: 2, std: "K-LS1-1" },
      { name: "Solid, liquid, gas", g: 3, std: "2-PS1-1" },
      { name: "Animal groups", g: 4, std: "3-LS4-2" },
      { name: "Magnets", g: 4, std: "3-PS2-3" },
    ],
    play(api) {
      const L = SCI[api.level - 1];
      const set = BP.SORTS[L.set];
      BP.sorter(api, { set: L.set, bins: set.bins.map((b) => b.id), count: set.bins.length > 2 ? 12 : 10, prompt: L.prompt, say: L.say });
    },
  });
  void sample;
})(window.BP);
