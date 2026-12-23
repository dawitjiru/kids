/* Phonics Fun (Word Woods): one sound pattern per level, from rhymes in
   Pre-K to silent letters and syllables in Grade 3. Every word has a picture
   and is read aloud, so children hear the pattern as they see it.
     Pre-K  Rhyme time                       RF.K.2a
     K      Word families (-at, -en, -ug...)   RF.K.2e
     K      Read & match short-vowel words    RF.K.3b
     G1     Digraphs sh, ch, th, wh, ck       RF.1.3a
     G1     Blends (fr, st, pl...)            RF.1.3
     G1     Magic e                           RF.1.3c
     G2     Vowel teams (ai, ee, oa, igh...)  RF.2.3b
     G2     Bossy R (ar, or, er, ir, ur)      RF.2.3
     G3     Oi, oy, ou, ow, aw, au            RF.3.3
     G3     Silent letters (kn, wr, mb...)    RF.3.3
     G3     Syllable claps                    RF.3.3c
   The topic order follows common grade-by-grade phonics sequences; the word
   lists are our own. */
(function (BP) {
  "use strict";
  const { h, shuffle, pick, sample } = BP;
  const NUM = ["zero", "one", "two", "three", "four", "five"];

  /* ---------- word banks: [word, picture, pattern] ---------- */
  const RHYMES = [
    ["cat", "🐱", "hat", "🎩"], ["dog", "🐶", "log", "🪵"], ["bee", "🐝", "tree", "🌳"], ["cake", "🎂", "snake", "🐍"],
    ["moon", "🌙", "spoon", "🥄"], ["star", "⭐", "car", "🚗"], ["goat", "🐐", "boat", "⛵"], ["mouse", "🐭", "house", "🏠"],
    ["bear", "🐻", "chair", "🪑"], ["bell", "🔔", "shell", "🐚"], ["king", "🤴", "ring", "💍"], ["sock", "🧦", "clock", "🕐"],
    ["fox", "🦊", "box", "📦"], ["hen", "🐔", "pen", "🖊️"], ["fish", "🐟", "dish", "🍽️"],
    ["nose", "👃", "rose", "🌹"], ["rain", "🌧️", "train", "🚂"], ["snail", "🐌", "whale", "🐳"], ["fly", "🪰", "pie", "🥧"], ["bed", "🛏️", "bread", "🍞"],
    ["shoe", "👟", "two", "2️⃣"], ["cook", "🧑‍🍳", "book", "📖"], ["light", "💡", "kite", "🪁"], ["corn", "🌽", "horn", "📯"], ["nut", "🥜", "hut", "🛖"],
  ];
  const FAMILIES = [
    ["cat", "🐱", "at"], ["bat", "🦇", "at"], ["hat", "🎩", "at"], ["rat", "🐀", "at"],
    ["van", "🚐", "an"], ["pan", "🍳", "an"], ["can", "🥫", "an"],
    ["pig", "🐷", "ig"], ["hen", "🐔", "en"], ["pen", "🖊️", "en"], ["ten", "🔟", "en"],
    ["net", "🥅", "et"], ["jet", "✈️", "et"], ["fox", "🦊", "ox"], ["box", "📦", "ox"],
    ["bug", "🐛", "ug"], ["mug", "☕", "ug"], ["sun", "☀️", "un"],
    ["map", "🗺️", "ap"], ["cap", "🧢", "ap"], ["pin", "📌", "in"], ["bin", "🗑️", "in"], ["hot", "🔥", "ot"], ["mop", "🧹", "op"],
    ["log", "🪵", "og"], ["dog", "🐶", "og"], ["bed", "🛏️", "ed"], ["red", "🟥", "ed"], ["hug", "🤗", "ug"], ["run", "🏃", "un"], ["six", "6️⃣", "ix"],
  ];
  const ONSETS = ["b", "c", "h", "r", "m", "p", "s", "t", "f", "j", "n", "v", "d", "w"];
  const CVC = [...FAMILIES.filter(([w], k, a) => a.findIndex((x) => x[0] === w) === k).map(([w, e]) => [w, e]), ["web", "🕸️"], ["cup", "🥤"], ["kid", "🧒"], ["leg", "🦵"], ["bus", "🚌"], ["jam", "🍯"], ["lip", "👄"], ["yak", "🐃"], ["ant", "🐜"], ["egg", "🥚"]];
  const DIGRAPHS = [
    ["ship", "🚢", "sh"], ["shell", "🐚", "sh"], ["sheep", "🐑", "sh"], ["fish", "🐟", "sh"], ["brush", "🪥", "sh"],
    ["chick", "🐥", "ch"], ["cheese", "🧀", "ch"], ["chair", "🪑", "ch"], ["peach", "🍑", "ch"],
    ["thumb", "👍", "th"], ["three", "3️⃣", "th"], ["bath", "🛁", "th"],
    ["whale", "🐳", "wh"], ["wheat", "🌾", "wh"],
    ["duck", "🦆", "ck"], ["sock", "🧦", "ck"], ["truck", "🚚", "ck"], ["rock", "🪨", "ck"],
    ["shoe", "👟", "sh"], ["shark", "🦈", "sh"], ["shirt", "👕", "sh"], ["cherry", "🍒", "ch"], ["chicken", "🐔", "ch"], ["teeth", "🦷", "th"], ["white", "⚪", "wh"], ["clock", "🕐", "ck"],
  ];
  const BLENDS = [
    ["frog", "🐸", "fr"], ["flag", "🚩", "fl"], ["crab", "🦀", "cr"], ["drum", "🥁", "dr"], ["star", "⭐", "st"],
    ["snake", "🐍", "sn"], ["spoon", "🥄", "sp"], ["plant", "🌱", "pl"], ["clock", "🕐", "cl"], ["tree", "🌳", "tr"],
    ["sled", "🛷", "sl"], ["glove", "🧤", "gl"], ["grapes", "🍇", "gr"], ["bread", "🍞", "br"], ["swan", "🦢", "sw"],
    ["skate", "⛸️", "sk"], ["snail", "🐌", "sn"], ["train", "🚆", "tr"],
    ["flower", "🌸", "fl"], ["crown", "👑", "cr"], ["cloud", "☁️", "cl"], ["globe", "🌍", "gl"], ["stop", "🛑", "st"], ["sleep", "😴", "sl"],
    ["smile", "😊", "sm"], ["blue", "🔵", "bl"], ["present", "🎁", "pr"], ["scarf", "🧣", "sc"], ["snow", "❄️", "sn"], ["spider", "🕷️", "sp"],
  ];
  const BLEND_SET = ["fr", "fl", "cr", "dr", "st", "sn", "sp", "pl", "cl", "tr", "sl", "gl", "gr", "br", "sw", "sk", "sm", "bl", "pr", "sc"];
  /** Short word → magic-e word, with a picture of the magic-e word. */
  const MAGIC_E = [["kit", "kite", "🪁"], ["cub", "cube", "🧊"], ["pin", "pine", "🌲"], ["plan", "plane", "✈️"], ["slid", "slide", "🛝"], ["glob", "globe", "🌍"], ["not", "note", "📝"], ["tub", "tube", "🧪"],
    ["man", "mane", "🦁"], ["cap", "cape", "🦸"], ["rid", "ride", "🎠"], ["shin", "shine", "✨"], ["cut", "cute", "🐱"], ["dim", "dime", "🪙"], ["tap", "tape", "📼"], ["pan", "pane", "🪟"]];
  const LONG_NAME = { a: "A", e: "E", i: "I", o: "O", u: "U" };
  // Vowel teams and r-controlled vowels: the pattern, plus its sound group so
  // wrong choices never spell the same sound another way.
  const TEAMS = [
    ["rain", "🌧️", "ai"], ["train", "🚆", "ai"], ["snail", "🐌", "ai"], ["crayon", "🖍️", "ay"], ["hay", "🌾", "ay"],
    ["tree", "🌳", "ee"], ["sheep", "🐑", "ee"], ["bee", "🐝", "ee"], ["feet", "🦶", "ee"],
    ["leaf", "🍃", "ea"], ["seal", "🦭", "ea"], ["peach", "🍑", "ea"],
    ["boat", "⛵", "oa"], ["goat", "🐐", "oa"], ["soap", "🧼", "oa"], ["road", "🛣️", "oa"], ["snow", "❄️", "ow"], ["bowl", "🥣", "ow"],
    ["pie", "🥧", "ie"], ["tie", "👔", "ie"], ["light", "💡", "igh"], ["night", "🌙", "igh"],
    ["paint", "🎨", "ai"], ["chain", "⛓️", "ai"], ["mail", "📬", "ai"], ["birthday", "🎂", "ay"], ["queen", "👸", "ee"], ["green", "🟩", "ee"],
    ["beach", "🏖️", "ea"], ["tea", "🍵", "ea"], ["sea", "🌊", "ea"], ["coat", "🧥", "oa"], ["bow", "🎀", "ow"], ["window", "🪟", "ow"], ["yellow", "🟨", "ow"],
    ["fries", "🍟", "ie"], ["right", "➡️", "igh"], ["lightning", "⚡", "igh"],
  ];
  const TEAM_SOUND = { ai: "a", ay: "a", ee: "e", ea: "e", oa: "o", ow: "o", ie: "i", igh: "i" };
  const BOSSY_R = [
    ["car", "🚗", "ar"], ["star", "⭐", "ar"], ["shark", "🦈", "ar"], ["yarn", "🧶", "ar"], ["scarf", "🧣", "ar"],
    ["corn", "🌽", "or"], ["fork", "🍴", "or"], ["horse", "🐴", "or"], ["storm", "⛈️", "or"], ["horn", "📯", "or"],
    ["bird", "🐦", "ir"], ["girl", "👧", "ir"], ["shirt", "👕", "ir"],
    ["turtle", "🐢", "ur"], ["nurse", "🧑‍⚕️", "ur"], ["purse", "👛", "ur"], ["church", "⛪", "ur"],
    ["spider", "🕷️", "er"], ["ladder", "🪜", "er"], ["tiger", "🐯", "er"],
    ["arm", "💪", "ar"], ["park", "🏞️", "ar"], ["card", "🃏", "ar"], ["guitar", "🎸", "ar"], ["popcorn", "🍿", "or"], ["unicorn", "🦄", "or"], ["store", "🏪", "or"],
    ["butter", "🧈", "er"], ["letter", "✉️", "er"], ["flower", "🌸", "er"], ["first", "🥇", "ir"], ["circle", "⭕", "ir"], ["surf", "🏄", "ur"], ["purple", "🟣", "ur"],
  ];
  const R_SOUND = { ar: "ar", or: "or", er: "er", ir: "er", ur: "er" };
  const DIPHTHONGS = [
    ["coin", "🪙", "oi"], ["oil", "🛢️", "oi"], ["boy", "👦", "oy"], ["toy", "🧸", "oy"],
    ["cloud", "☁️", "ou"], ["house", "🏠", "ou"], ["mouse", "🐭", "ou"], ["mouth", "👄", "ou"],
    ["cow", "🐄", "ow"], ["owl", "🦉", "ow"], ["crown", "👑", "ow"], ["clown", "🤡", "ow"],
    ["paw", "🐾", "aw"], ["saw", "🪚", "aw"], ["straw", "🥤", "aw"], ["astronaut", "🧑‍🚀", "au"], ["yawn", "🥱", "aw"],
    ["point", "👉", "oi"], ["noise", "📢", "oi"], ["oyster", "🦪", "oy"], ["cowboy", "🤠", "oy"], ["couch", "🛋️", "ou"], ["fountain", "⛲", "ou"], ["mountain", "⛰️", "ou"],
    ["flower", "🌸", "ow"], ["down", "⬇️", "ow"], ["brown", "🟫", "ow"], ["tower", "🗼", "ow"], ["claw", "🦞", "aw"], ["draw", "✏️", "aw"], ["laundry", "🧺", "au"], ["dinosaur", "🦕", "au"], ["autumn", "🍂", "au"],
  ];
  const DI_SOUND = { oi: "oi", oy: "oi", ou: "ou", ow: "ou", aw: "aw", au: "aw" };
  /** Word, picture, index of the silent letter. */
  const SILENT = [
    ["knife", "🔪", 0], ["knee", "🦵", 0], ["knot", "🪢", 0], ["knock", "🚪", 0], ["write", "✍️", 0], ["wrench", "🔧", 0],
    ["lamb", "🐑", 3], ["thumb", "👍", 4], ["climb", "🧗", 4], ["ghost", "👻", 1], ["castle", "🏰", 3], ["wrist", "⌚", 0],
    ["knit", "🧶", 0], ["wrap", "🎁", 0], ["wrong", "❌", 0], ["hour", "⏰", 0], ["listen", "👂", 3], ["sign", "🪧", 2], ["island", "🏝️", 1],
    ["scissors", "✂️", 1], ["walk", "🚶", 2], ["talk", "🗣️", 2], ["two", "2️⃣", 1],
  ];
  const SYLLABLES = [
    ["rabbit", "🐰", "rab·bit"], ["pencil", "✏️", "pen·cil"], ["tiger", "🐯", "ti·ger"], ["rainbow", "🌈", "rain·bow"], ["monkey", "🐒", "mon·key"],
    ["banana", "🍌", "ba·na·na"], ["butterfly", "🦋", "but·ter·fly"], ["dinosaur", "🦕", "di·no·saur"], ["kangaroo", "🦘", "kan·ga·roo"],
    ["umbrella", "☂️", "um·brel·la"], ["elephant", "🐘", "el·e·phant"], ["computer", "💻", "com·pu·ter"],
    ["watermelon", "🍉", "wa·ter·mel·on"], ["alligator", "🐊", "al·li·ga·tor"], ["caterpillar", "🐛", "cat·er·pil·lar"], ["helicopter", "🚁", "hel·i·cop·ter"],
    ["frog", "🐸", "frog"], ["sun", "☀️", "sun"],
    ["pumpkin", "🎃", "pump·kin"], ["popcorn", "🍿", "pop·corn"], ["robot", "🤖", "ro·bot"], ["pizza", "🍕", "piz·za"], ["zebra", "🦓", "ze·bra"],
    ["octopus", "🐙", "oc·to·pus"], ["tomato", "🍅", "to·ma·to"], ["potato", "🥔", "po·ta·to"], ["volcano", "🌋", "vol·ca·no"], ["gorilla", "🦍", "go·ril·la"],
    ["broccoli", "🥦", "broc·co·li"], ["avocado", "🥑", "av·o·ca·do"], ["hippopotamus", "🦛", "hip·po·pot·a·mus"], ["cat", "🐱", "cat"],
  ];

  /** Every word the game teaches, per level: shown to grown-ups and used by tests. */
  BP.PHONICS = { RHYMES, FAMILIES, CVC, DIGRAPHS, BLENDS, MAGIC_E, TEAMS, BOSSY_R, DIPHTHONGS, SILENT, SYLLABLES };

  /* ---------- round runner ---------- */
  function rounds(api, total, make) {
    let i = 0, firstTry = 0;
    function next() {
      if (i >= total) return api.finish({ firstTry, total });
      api.progress(i, total);
      api.clear();
      const fb = h("div.feedback", { "aria-hidden": "true" });
      let missed = false, over = false;
      const t = {
        miss(el, hint) {
          missed = true;
          fb.className = "feedback bad";
          fb.textContent = hint || BP.encourage();
          api.wrong(el, fb.textContent);
          BP.say(fb.textContent);
        },
        /** A gentle nudge that doesn't count as a miss. */
        note(text) {
          fb.className = "feedback";
          fb.textContent = text;
          BP.say(text);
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
        /** A row of choices; options are { label | node, value, aria }. */
        choose(options, answer, { cols, onRight, hint, short } = {}) {
          const n = cols || Math.min(4, options.length);
          const grid = h("div.choices.ph-choices" + (n === 3 ? ".c3" : "") + (short ? ".short" : ""), { style: `--cols:${n}` }, options.map((o) => {
            const b = h("button.choice", { "aria-label": o.aria || o.label }, o.node || h("span", o.label));
            b.onclick = () => {
              if (b.disabled || over) return;
              if (o.value === answer) {
                b.classList.add("right");
                grid.querySelectorAll(".choice").forEach((x) => (x.disabled = true));
                t.good(b);
                onRight?.(b);
              } else {
                b.classList.add("wrong");
                b.disabled = true;
                t.miss(b, typeof hint === "function" ? hint(o) : hint);
              }
            };
            return b;
          }));
          return grid;
        },
      };
      make(i, t);
      api.stage.append(fb);
    }
    next();
  }

  /** Picks `n` items without repeats from a bank. */
  const draw = (bank, n) => sample(bank, Math.min(n, bank.length));
  const picChoice = (word, emoji) => ({ node: BP.pic(emoji, null), value: word, aria: word });
  const hero = (emoji, word) => h("button.ph-hero", { "aria-label": "Hear " + word, onclick: () => BP.say(word) }, h("span.emoji", emoji), h("small", "🔊"));

  /** A word as letter slots; the pattern chunk is blank until filled. */
  function slotWord(word, chunk) {
    const at = word.indexOf(chunk);
    const parts = [];
    for (let k = 0; k < word.length; ) {
      if (k === at) {
        parts.push(h("span.sl.ph-gap", { "data-chunk": chunk }, "?"));
        k += chunk.length;
      } else parts.push(h("span.sl.filled", word[k++]));
    }
    const row = h("div.slots.ph-slots", parts);
    row.fill = () => {
      const g = row.querySelector(".ph-gap");
      g.textContent = chunk;
      g.classList.add("filled", "ph-hot");
    };
    return row;
  }

  /** Fill-the-pattern round: picture + word with a gap; choose the letters. */
  function fillRound(api, t, [word, emoji, chunk], pool, { say, sameSound } = {}) {
    const wrong = shuffle(pool.filter((c) => c !== chunk && (!sameSound || sameSound[c] !== sameSound[chunk])));
    const opts = shuffle([chunk, ...wrong.slice(0, 2)]);
    api.prompt(`Which letters finish <em>${word}</em>?`, say || `${word}. Which letters make the missing sound in ${word}?`);
    const slots = slotWord(word, chunk);
    api.stage.append(h("div.ph-card", hero(emoji, word), slots));
    api.stage.append(t.choose(opts.map((c) => ({ label: c, value: c, aria: "Letters " + c.split("").join(" ") })), chunk, {
      cols: 3,
      short: true,
      hint: "Say the word slowly and listen. Try again!",
      onRight: () => {
        slots.fill();
        t.done(`${word}! ${chunk.split("").join(" ")} in ${word}.`);
      },
    }));
  }

  /** Read-it round: a word in big letters; choose its picture. */
  function readRound(api, t, [word, emoji], bank) {
    const others = draw(bank.filter(([w, e]) => w !== word && e !== emoji), 2);
    api.prompt(`Read the word. Which picture is it?`, `Read the word. Then tap its picture.`);
    api.stage.append(h("div.ph-card", h("button.ph-read", { "aria-label": "Hear the word", onclick: () => BP.say(word) }, word)));
    api.stage.append(t.choose(shuffle([[word, emoji], ...others]).map(([w, e]) => picChoice(w, e)), word, {
      cols: 3,
      hint: (o) => `That is ${o.value}. Sound out ${word.split("").join(", ")}.`,
      onRight: () => t.done(`${word}!`),
    }));
  }

  /* ---------- level makers ---------- */
  function rhyme(api, t, pair) {
    const [a, ea, b, eb] = Math.random() < 0.5 ? pair : [pair[2], pair[3], pair[0], pair[1]];
    const others = draw(RHYMES.filter((r) => r !== pair), 2).map((r) => (Math.random() < 0.5 ? [r[0], r[1]] : [r[2], r[3]]));
    api.prompt(`Which one rhymes with <em>${a}</em>?`, `${a}. Which one rhymes with ${a}?`);
    api.stage.append(h("div.ph-card", hero(ea, a)));
    api.stage.append(t.choose(shuffle([[b, eb], ...others]).map(([w, e]) => ({ node: BP.pic(e, w), value: w, aria: w })), b, {
      cols: 3,
      hint: (o) => `${a}, ${o.value}. Do they sound the same at the end? Try again.`,
      onRight: () => t.done(`${a}, ${b}. They rhyme!`),
    }));
  }

  function family(api, t, [word, emoji, rime]) {
    const onset = word.slice(0, word.length - rime.length);
    const wrong = shuffle(ONSETS.filter((o) => o !== onset)).slice(0, 2);
    api.prompt(`Make <em>${word}</em> with the <b>-${rime}</b> family.`, `${word}. Which letter starts ${word}? It is in the ${rime.split("").join(" ")} family.`);
    const row = h("div.slots.ph-slots", h("span.sl.ph-gap", "?"), ...rime.split("").map((c) => h("span.sl.filled.ph-rime", c)));
    api.stage.append(h("div.ph-card", hero(emoji, word), row));
    api.stage.append(t.choose(shuffle([onset, ...wrong]).map((c) => ({ label: c, value: c, aria: "Letter " + c })), onset, {
      cols: 3,
      short: true,
      hint: (o) => `That makes ${o.value}${rime}. Listen to the first sound in ${word}.`,
      onRight: () => {
        const g = row.querySelector(".ph-gap");
        g.textContent = onset;
        g.classList.add("filled", "ph-hot");
        t.done(`${onset}, ${rime}. ${word}!`);
      },
    }));
  }

  function magicE(api, t, [short, long, emoji]) {
    const v = short.match(/[aeiou]/)[0];
    api.prompt(`This says <em>${short}</em>. Add a magic e!`, `This word says ${short}. Tap the magic e and see what happens.`);
    const letters = short.split("").map((c) => h("span.sl.filled" + (c === v ? ".ph-vowel" : ""), c));
    const row = h("div.slots.ph-slots", letters);
    const wand = h("button.btn.ph-wand", "✨ Add magic e");
    const card = h("div.ph-card", h("button.ph-read.small", { "aria-label": "Hear " + short, onclick: () => BP.say(short) }, "🔊 " + short), row, wand);
    api.stage.append(card);
    wand.onclick = () => {
      if (wand.disabled) return;
      wand.disabled = true;
      BP.sfx("pop");
      row.append(h("span.sl.filled.ph-e", "e"));
      row.querySelector(".ph-vowel").classList.add("ph-hot");
      const others = draw(MAGIC_E.filter((m) => m[1] !== long), 2);
      const ask = h("div.lab-ask", h("p.lab-q", `Now it says ${long}! Which picture is ${long}?`));
      ask.append(t.choose(shuffle([[long, emoji], ...others.map((m) => [m[1], m[2]])]).map(([w, e]) => picChoice(w, e)), long, {
        cols: 3,
        hint: (o) => `That is a ${o.value}. Find the ${long}.`,
        onRight: () => t.done(`${short}, ${long}. The magic e makes the ${LONG_NAME[v]} say its name!`),
      }));
      wand.replaceWith(ask);
      BP.say(`${short}... ${long}! The magic e makes the ${LONG_NAME[v]} say its name. Which picture is ${long}?`);
      setTimeout(() => ask.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
    };
  }

  function silent(api, t, [word, emoji, at]) {
    api.prompt(`Tap the <b>silent</b> letter in <em>${word}</em>.`, `${word}. One letter is quiet. You see it, but you don't hear it. Tap the silent letter.`);
    const row = h("div.slots.ph-slots.ph-tap", word.split("").map((c, k) => {
      const b = h("button.sl.filled.ph-letter", { "aria-label": `Letter ${c}, number ${k + 1}` }, c);
      b.onclick = () => {
        if (b.disabled) return;
        if (k !== at && c === "e" && k === word.length - 1 && !/[aeiou]/.test(word[k - 1])) {
          // A final e after a consonant is quiet too: steer without marking it wrong.
          b.disabled = true;
          t.note("Good ear! The e at the end is quiet too. Find the other quiet letter.");
          return;
        }
        if (k === at) {
          row.querySelectorAll("button").forEach((x) => (x.disabled = true));
          b.classList.add("ph-quiet");
          t.good(b, `Shh! The ${c} is silent.`);
          t.done(`${word}. The ${c} is silent.`);
        } else {
          b.disabled = true;
          b.classList.add("ph-no");
          t.miss(b, `You can hear the ${c} in ${word}. Say it slowly.`);
        }
      };
      return b;
    }));
    api.stage.append(h("div.ph-card", hero(emoji, word), row));
  }

  function syllables(api, t, [word, emoji, split]) {
    const n = split.split("·").length;
    let claps = 0;
    api.prompt(`Clap the parts in <em>${word}</em>.`, `${word}. Clap once for each part you hear. Then tap check.`);
    const count = h("div.ph-claps", { "aria-live": "polite" }, "0");
    const clap = h("button.ph-clap", { "aria-label": "Clap" }, h("span.emoji", "👏"), h("small", "Clap"));
    const undo = h("button.btn.small.ghost", { "aria-label": "Start over" }, "↺ Start over");
    const check = h("button.btn.good.lab-check", "Check ✓");
    clap.onclick = () => {
      if (claps >= 6) return;
      claps++;
      BP.sfx("tap");
      count.textContent = claps;
      clap.animate([{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 200 });
    };
    undo.onclick = () => ((claps = 0), (count.textContent = "0"));
    check.onclick = () => {
      if (check.disabled) return;
      if (claps === n) {
        check.disabled = clap.disabled = undo.disabled = true;
        const parts = h("div.ph-split", split.split("·").map((s) => h("span", s)));
        count.after(parts);
        t.good(parts, `${NUM[n] || n} ${n === 1 ? "part" : "parts"}!`);
        t.done(`${split.split("·").join(", ")}. ${word} has ${NUM[n] || n} ${n === 1 ? "part" : "parts"}.`);
      } else {
        t.miss(check, claps < n ? `Say ${word} slowly. Listen for more parts.` : `That's too many claps. Start over and try again.`);
      }
    };
    api.stage.append(h("div.ph-card", hero(emoji, word), h("div.row.ph-clap-row", clap, count)), h("div.row", { style: "justify-content:center;gap:10px;flex-wrap:wrap" }, undo, check));
  }

  BP.registerGame({
    id: "phonics",
    world: "words",
    title: "Phonics Fun",
    icon: "🔤",
    how: "Hear it, see it, build it: rhymes, word families, blends, digraphs, magic e, vowel teams, silent letters and syllables.",
    levels: [
      { name: "Rhyme time", g: 0, std: "RF.K.2a" },
      { name: "Word families", g: 1, std: "RF.K.2e" },
      { name: "Read & match", g: 1, std: "RF.K.3b" },
      { name: "sh, ch, th, wh, ck", g: 2, std: "RF.1.3a" },
      { name: "Blends", g: 2, std: "RF.1.3" },
      { name: "Magic e", g: 2, std: "RF.1.3c" },
      { name: "Vowel teams", g: 3, std: "RF.2.3b" },
      { name: "Bossy R", g: 3, std: "RF.2.3" },
      { name: "oi, ou, aw", g: 4, std: "RF.3.3" },
      { name: "Silent letters", g: 4, std: "RF.3.3" },
      { name: "Syllable claps", g: 4, std: "RF.3.3c" },
    ],
    play(api) {
      const L = api.level, N = 6;
      // Fill-in levels end every third round with a read-it round, so children
      // decode the pattern as well as spell it.
      const mixed = (bank, pool, opts) => {
        const words = draw(bank, N);
        return (i, t) => ((i + 1) % 3 === 0 ? readRound(api, t, words[i], bank) : fillRound(api, t, words[i], pool, opts));
      };
      const DIG = ["sh", "ch", "th", "wh", "ck"];
      const make = {
        1: () => { const w = draw(RHYMES, N); return (i, t) => rhyme(api, t, w[i]); },
        2: () => { const w = draw(FAMILIES, N); return (i, t) => family(api, t, w[i]); },
        3: () => { const w = draw(CVC, N); return (i, t) => readRound(api, t, w[i], CVC); },
        4: () => mixed(DIGRAPHS, DIG),
        5: () => mixed(BLENDS, BLEND_SET),
        6: () => { const w = draw(MAGIC_E, N); return (i, t) => magicE(api, t, w[i]); },
        7: () => mixed(TEAMS, Object.keys(TEAM_SOUND), { sameSound: TEAM_SOUND }),
        8: () => mixed(BOSSY_R, Object.keys(R_SOUND), { sameSound: R_SOUND }),
        9: () => mixed(DIPHTHONGS, Object.keys(DI_SOUND), { sameSound: DI_SOUND }),
        10: () => { const w = draw(SILENT, N); return (i, t) => silent(api, t, w[i]); },
        11: () => { const w = shuffle([...draw(SYLLABLES.filter((s) => s[2].split("·").length <= 2), 2), ...draw(SYLLABLES.filter((s) => s[2].split("·").length >= 3), 4)]); return (i, t) => syllables(api, t, w[i]); },
      }[L]();
      rounds(api, N, make);
    },
  });
})(window.BP);
