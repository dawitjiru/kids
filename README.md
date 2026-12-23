# BrightPath Kids

Learning games for ages 3–9: phonics, reading, spelling, grammar, math, science, coding and art. There are 26 games in six worlds, plus rewards, themes and a parent zone.

- **No build step and no dependencies.** Open `index.html` directly, or serve the folder (for example with GitHub Pages).
- **Private by design.** There are no ads or trackers. Progress is saved on the device, and with parent accounts switched on it is also saved to the parent's account (see below).
- **Works offline** once it has been opened over http(s), because a service worker caches it (`sw.js`).
- `workbook.html` is the original Grade 2 weekly English workbook. It is linked from the parent zone.

## Worlds and games

| World | Games |
| --- | --- |
| 🔤 Letter Land | Letter Pop · Sound Safari (first, last and middle sounds) · Letter Partners |
| 📚 Word Woods | Word Builder (including Listen & Spell with the Grade 2 list) · What Am I? · Story Time (read-along stories with follow-up questions) · Phonics Fun · Word Detective · Opposite Pairs · Word Sort |
| 🔢 Number Mountain | Count & Tap (to base-ten blocks) · Math Racer (+, −, ×, ÷) · Math Lab (hands-on story problems) · Croc Compare · Tick-Tock Time |
| 🔬 Discovery Lab | Body Builder (face and body labelling) · Animal Homes (up to six habitats) · Healthy Plate · Sink or Float? · Alive or Not? · Science Sort (plant or animal, solid/liquid/gas, animal groups, magnets) |
| 🤖 Robot Bay | Robo Path (15 coding puzzles: sequences, then loops; each board can appear mirrored or flipped) · Pattern Machine |
| 🎨 Puzzle Park | Memory Match · Shapes & Colors · Paint Studio |

Every game has graded levels, and a child only gets the levels for their class, which a grown-up sets. Where a game has nothing for that class, it offers the class just below as review; games with neither are hidden, and nothing harder is ever shown. Getting 2 or more stars moves the child to the next level of their class. Pip, the mascot, reads every instruction aloud using the browser's speech voices, so children who can't read yet can still play.

### Reading, phonics and hands-on math

- **Story Time** has five levels, one for each class from Pre-K to Grade 3, with 5 or more stories each (`js/data/reading.js`). The story is read aloud and each word lights up as it is spoken; children can tap any word to hear it. Then come follow-up questions of three kinds: choose the answer (with pictures for Pre-K), tap the sentence in the story that shows the answer, and put what happened in order. "Look back at the story" is always there.
- **Phonics Fun** has one sound pattern per level, from Pre-K to Grade 3. Every word has a picture and is read aloud. The topic order follows common grade-by-grade phonics sequences (such as K5 Learning's phonics topics); the word lists are our own.

  | Class | Levels |
  | --- | --- |
  | Pre-K | Rhyme time |
  | K | Word families (-at, -en, -ug…) · Read & match short-vowel words |
  | Grade 1 | sh, ch, th, wh, ck · Blends (fr, st, pl…) · Magic e |
  | Grade 2 | Vowel teams (ai, ay, ee, ea, oa, ow, ie, igh) · Bossy R (ar, or, er, ir, ur) |
  | Grade 3 | oi, oy, ou, ow, aw, au · Silent letters (kn, wr, mb, gh, t) · Syllable claps |

  Fill-in levels end every third round with a "read it" round: read the word, then tap its picture.
- **Math Lab** has children build each problem before answering a follow-up question: fill a basket (Pre-K), a ten frame for adding and taking away (K), tens and ones blocks (Grade 1), number line hops (Grade 2), and arrays and fraction bars (Grade 3).

### How much there is

Each game draws its rounds from a larger pool, so replays feel new:

| Game | Pool |
| --- | --- |
| Story Time | 8–9 stories for every class (42 in all) |
| Phonics Fun | 16 to 41 picture words per level |
| Sound Safari | 140 picture words, at least 2 for every letter (except x) |
| Word Builder | 34–40 words per level; Listen & Spell has 40 |
| What Am I? | 54 riddles |
| Word Detective | 40 sentences |
| Opposite Pairs | 36 pairs |
| Sorting games | 16–45 items per set |
| Math games, Math Lab, Pattern Machine | numbers are generated fresh each round, with 6–14 picture themes |

### Reading voices

In the parent zone, under Settings, a grown-up can choose who reads aloud: **Pixel**, **Leo**, **Cypher**, **Spark**, **Rover** or **Nova**. Each has its own pitch and speed, and each uses a different device voice where the device has more than one. Tap 🔊 to hear a voice before choosing it.

## Project layout

```
index.html            app shell; scripts load in order (classic scripts, so file:// works)
css/app.css           design system: 5 themes, components, game styles
js/core/util.js       DOM and random helpers, icons
js/core/store.js      profiles, progress, rewards, settings (localStorage)
js/core/audio.js      Web Audio sound effects, speech, optional music
js/core/ui.js         mascot, themed scenery, confetti, sheets, router
js/core/engine.js     worlds, game registry, play screen, quiz helper, results
js/data/content.js    word lists, riddles, stories, sentences, sorting sets, stickers
js/data/reading.js    Story Time stories for every class, with follow-up questions
js/games/*.js         one file per world; each calls BP.registerGame({...})
js/screens/screens.js onboarding, home, worlds, stickers, shop, parent zone, break
```

## Adding a game

```js
BP.registerGame({
  id: "my-game", world: "math", title: "My Game", icon: "🎯",
  how: "One sentence Pip reads aloud.",
  // g = grade the level teaches (0 Pre-K, 1 K, 2 Grade 1, 3 Grade 2, 4 Grade 3),
  // std = its standard code. Keep levels in grade order: a child gets only the
  // levels of their grade (or the grade below), and the parent zone lists skills by grade.
  levels: [{ name: "Add to 10", g: 1, std: "K.OA.2" }, { name: "Within 20", g: 2, std: "1.OA.6" }],
  play(api) {
    BP.quiz(api, {
      rounds: 8,
      make: () => ({ prompt: "2 + 2 = ?", choices: [3, 4, 5].map((n) => ({ label: n, value: n })), answer: 4 }),
    });
  },
});
```

For games that aren't multiple choice, use `api.stage`, `api.prompt()`, `api.right()` / `api.wrong()`, `api.progress()` and `api.finish({ firstTry, total })`. `BP.sorter` and `BP.memory` are ready-made engines for drag-to-sort and card-matching games.

When you change files, bump `CACHE` in `sw.js` so installed copies update.

## Grown-ups

With parent accounts switched on (see [supabase/README.md](supabase/README.md)), the app opens on a parent sign-in page. Only emails the super admin has approved can create an account. Each parent sets a 4-digit PIN that opens the parent zone and is needed to add a child. Each child's progress is saved to the parent's account and follows them to any device. Games keep working offline and upload changes when the device is back online.

With accounts switched off (empty `js/core/config.js`), everything stays on the device. The first player is made during setup, and adding more needs the grown-up number gate. In both modes, grown-up screens lock again as soon as they're left, so every visit needs the gate or PIN.
