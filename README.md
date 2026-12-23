# BrightPath Kids

Learning games for ages 3–9: phonics, reading, spelling, grammar, math, science, coding and art. There are 23 games in six worlds, plus rewards, themes and a parent zone.

- **No build step and no dependencies.** Open `index.html` directly, or serve the folder (for example with GitHub Pages).
- **Private by design.** There are no accounts, ads or trackers. Progress is saved in the browser's `localStorage` on the device.
- **Works offline** once it has been opened over http(s), because a service worker caches it (`sw.js`).
- `workbook.html` is the original Grade 2 weekly English workbook. It is linked from the parent zone.

## Worlds and games

| World | Games |
| --- | --- |
| 🔤 Letter Land | Letter Pop · Sound Safari (first, last and middle sounds) · Letter Partners |
| 📚 Word Woods | Word Builder (including Listen & Spell with the Grade 2 list) · What Am I? · Story Time · Word Detective · Opposite Pairs · Word Sort |
| 🔢 Number Mountain | Count & Tap (to base-ten blocks) · Math Racer (+, −, ×, ÷) · Croc Compare · Tick-Tock Time |
| 🔬 Discovery Lab | Body Builder (face and body labelling) · Animal Homes · Healthy Plate · Sink or Float? · Alive or Not? |
| 🤖 Robot Bay | Robo Path (15 coding puzzles: sequences, then loops) · Pattern Machine |
| 🎨 Puzzle Park | Memory Match · Shapes & Colors · Paint Studio |

Every game has graded levels, and a child only gets the levels for their class, which a grown-up sets. Where a game has nothing for that class, it offers the class just below as review; games with neither are hidden, and nothing harder is ever shown. Getting 2 or more stars moves the child to the next level of their class. Pip, the mascot, reads every instruction aloud using the browser's speech voices, so children who can't read yet can still play.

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
