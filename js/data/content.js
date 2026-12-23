/* Learning content. Everything is original and age-graded. */
(function (BP) {
  "use strict";

  BP.STICKERS = [
    "🦄", "🐉", "🦖", "🦕", "🐳", "🦋", "🐞", "🦩", "🦚", "🦜", "🐬", "🦭", "🐢", "🦔", "🦦", "🐿️",
    "🌈", "⭐", "🌟", "🌙", "☀️", "🪐", "☄️", "🌋", "🍦", "🍩", "🧁", "🍓", "🍉", "🍕", "🥨", "🍿",
    "🚀", "🛸", "🚂", "🚁", "⛵", "🏎️", "🎈", "🎁", "🏆", "👑", "💎", "🎸", "🥁", "🎨", "🧩", "🪁",
    "🏰", "🎡", "🎢", "🗿", "🌵", "🌻", "🍄", "🌺",
  ];

  /* word -> emoji picture dictionary */
  const P = {
    ant: "🐜", apple: "🍎", ball: "⚽", banana: "🍌", bat: "🦇", bear: "🐻", bed: "🛏️", bee: "🐝", bell: "🔔", bird: "🐦",
    boat: "⛵", book: "📖", box: "📦", bread: "🍞", bug: "🐛", bus: "🚌", cake: "🍰", camel: "🐫", car: "🚗", carrot: "🥕",
    cat: "🐱", cheese: "🧀", cherry: "🍒", clock: "⏰", cookie: "🍪", corn: "🌽", cow: "🐮", crab: "🦀", cup: "🥤", dog: "🐶",
    doll: "🪆", dolphin: "🐬", drum: "🥁", duck: "🦆", egg: "🥚", elephant: "🐘", fish: "🐟", flower: "🌸", fox: "🦊", frog: "🐸",
    gift: "🎁", giraffe: "🦒", goat: "🐐", grapes: "🍇", guitar: "🎸", hat: "🎩", hen: "🐔", horse: "🐴", house: "🏠", ice: "🧊",
    jam: "🍯", jet: "✈️", juice: "🧃", key: "🔑", kite: "🪁", koala: "🐨", lamp: "💡", leaf: "🍃", lemon: "🍋",
    lion: "🦁", map: "🗺️", milk: "🥛", monkey: "🐵", moon: "🌙", mouse: "🐭", nest: "🪺", net: "🥅", nose: "👃", nut: "🥜",
    octopus: "🐙", owl: "🦉", panda: "🐼", pear: "🍐", pen: "🖊️", penguin: "🐧", pig: "🐷", pizza: "🍕", queen: "👸", rabbit: "🐰",
    rain: "🌧️", ring: "💍", robot: "🤖", rocket: "🚀", rose: "🌹", sheep: "🐑", shell: "🐚", ship: "🚢", shoe: "👟", snail: "🐌",
    snake: "🐍", sock: "🧦", spider: "🕷️", star: "⭐", sun: "☀️", tent: "⛺", tiger: "🐯", train: "🚂", tree: "🌳", turtle: "🐢",
    umbrella: "☂️", van: "🚐", violin: "🎻", watch: "⌚", web: "🕸️", whale: "🐳", yak: "🐃", yarn: "🧶", zebra: "🦓", zero: "0️⃣",
    bun: "🥯", pot: "🍲", mop: "🧹", rug: "🧶", dig: "⛏️", fan: "🪭", lip: "👄", leg: "🦵", hand: "✋", foot: "🦶",
    sled: "🛷", frog2: "🐸", shark: "🦈", seal: "🦭", parrot: "🦜", gorilla: "🦍", deer: "🦌", wolf: "🐺", butterfly: "🦋",
    peach: "🍑", broccoli: "🥦", potato: "🥔", tomato: "🍅", onion: "🧅", pepper: "🫑", mushroom: "🍄", rice: "🍚", fishfood: "🐟",
  };
  BP.PIC = P;

  /* phonics: pictures grouped by first letter (all distinct, kid-familiar) */
  BP.FIRST = {
    a: ["ant", "apple"], b: ["ball", "banana", "bear", "bee", "bus", "book"], c: ["cat", "car", "cake", "cow", "corn"],
    d: ["dog", "duck", "drum", "dolphin"], e: ["egg", "elephant"], f: ["fish", "fox", "frog", "flower"], g: ["goat", "grapes", "gift", "giraffe"],
    h: ["hat", "hen", "horse", "house"], j: ["jam", "jet", "juice"], k: ["key", "kite", "koala"],
    l: ["lion", "lemon", "leaf", "lamp"], m: ["moon", "monkey", "mouse", "milk", "map"], n: ["nest", "nose", "net", "nut"],
    o: ["octopus"], p: ["pig", "pizza", "penguin", "pear", "pen"], q: ["queen"], r: ["rabbit", "robot", "rocket", "ring", "rain"],
    s: ["sun", "sock", "snake", "star", "snail"], t: ["tiger", "tree", "train", "turtle", "tent"], u: ["umbrella"], v: ["van", "violin"],
    w: ["whale", "watch", "web"], y: ["yarn", "yak"], z: ["zebra"],
  };
  BP.LETTER_SOUND = {
    a: "a, as in apple", b: "b, as in ball", c: "c, as in cat", d: "d, as in dog", e: "e, as in egg", f: "f, as in fish",
    g: "g, as in goat", h: "h, as in hat", i: "i, as in igloo", j: "j, as in jam", k: "k, as in kite", l: "l, as in lion",
    m: "m, as in moon", n: "n, as in nest", o: "o, as in octopus", p: "p, as in pig", q: "q, as in queen", r: "r, as in robot",
    s: "s, as in sun", t: "t, as in tiger", u: "u, as in umbrella", v: "v, as in van", w: "w, as in whale", x: "x, as in box",
    y: "y, as in yarn", z: "z, as in zebra",
  };

  /* spelling lists by level */
  BP.SPELL = [
    ["cat", "dog", "pig", "hen", "fox", "bus", "sun", "bed", "bat", "hat", "box", "web", "map", "ant", "bug", "van", "cup", "net", "egg", "owl"],
    ["frog", "duck", "fish", "star", "tree", "cake", "bell", "kite", "book", "drum", "moon", "corn", "bear", "lion", "boat", "nest", "ship", "shoe", "sock", "lamp"],
    ["apple", "horse", "sheep", "snake", "whale", "tiger", "zebra", "lemon", "pizza", "house", "clock", "train", "snail", "juice", "robot", "panda", "shell", "bread"],
    ["rocket", "turtle", "monkey", "carrot", "cookie", "rabbit", "spider", "penguin", "octopus", "giraffe", "dolphin", "umbrella", "elephant", "butterfly"],
  ];
  /* Grade 2 dictation list — matches the BrightPath weekly workbook */
  BP.DICTATION = ["spring", "street", "strong", "scratch", "screen", "spread", "smile", "bright", "school", "friend", "splash", "string", "scream", "spray"];

  /* Describer: guess the thing from clues (easiest clue last) */
  BP.RIDDLES = [
    { w: "banana", c: ["It is a fruit.", "It is long and yellow.", "Monkeys love to eat it."] },
    { w: "elephant", c: ["It is a very big animal.", "It is grey.", "It has a long trunk."] },
    { w: "sun", c: ["It is in the sky.", "It is very hot.", "It gives us light in the day."] },
    { w: "fish", c: ["It lives in water.", "It has fins.", "It swims all day."] },
    { w: "umbrella", c: ["You hold it.", "You open it when it rains.", "It keeps you dry."] },
    { w: "cow", c: ["It lives on a farm.", "It says moo.", "It gives us milk."] },
    { w: "bee", c: ["It is small and can fly.", "It is yellow and black.", "It makes honey."] },
    { w: "clock", c: ["It hangs on the wall.", "It has hands but no fingers.", "It tells the time."] },
    { w: "penguin", c: ["It is a bird.", "It cannot fly.", "It lives in the cold and loves to swim."] },
    { w: "carrot", c: ["It is a vegetable.", "It is orange.", "Rabbits love to munch it."] },
    { w: "moon", c: ["You see it at night.", "It goes round the Earth.", "Sometimes it looks like a banana."] },
    { w: "book", c: ["It has pages.", "It has words and pictures.", "You read it."] },
    { w: "snail", c: ["It is very slow.", "It carries its house.", "It has a spiral shell."] },
    { w: "rocket", c: ["It is very fast.", "It goes up, up, up.", "It takes astronauts to space."] },
    { w: "giraffe", c: ["It has spots.", "It eats leaves from tall trees.", "It has a very long neck."] },
    { w: "pizza", c: ["You can eat it.", "It is round and cut in slices.", "It has cheese and tomato on top."] },
    { w: "key", c: ["It is small and made of metal.", "You keep it on a ring.", "It opens a door."] },
    { w: "owl", c: ["It is a bird.", "It is awake at night.", "It says hoo, hoo."] },
    { w: "frog", c: ["It is green.", "It can jump very far.", "It says ribbit."] },
    { w: "train", c: ["It is long.", "It goes on tracks.", "It says choo choo."] },
    { w: "spider", c: ["It has eight legs.", "It is not an insect.", "It spins a web."] },
    { w: "tree", c: ["It is tall.", "It has a trunk and branches.", "Birds build nests in it."] },
    { w: "lemon", c: ["It is a fruit.", "It is yellow.", "It tastes very sour."] },
    { w: "whale", c: ["It lives in the sea.", "It is the biggest animal.", "It sprays water from its head."] },
  ];

  /* Stories (original) with comprehension questions. */
  BP.STORIES = [
    {
      t: "Pip's Red Kite", pic: "🪁🌬️", g: 0,
      s: ["Pip has a red kite.", "The wind is big.", "Up, up goes the kite!", "The kite is in the sky.", "Pip is happy."],
      q: [
        { q: "What color is the kite?", a: "red", o: ["red", "blue", "green"], e: ["🟥", "🟦", "🟩"] },
        { q: "Where is the kite?", a: "in the sky", o: ["in the sky", "in a box", "in the sea"], e: ["☁️", "📦", "🌊"] },
        { q: "How does Pip feel?", a: "happy", o: ["happy", "sad", "sleepy"], e: ["😄", "😢", "😴"] },
      ],
    },
    {
      t: "The Big Red Bus", pic: "🚌🏫", g: 1,
      s: ["Mia gets on the big red bus.", "She sits next to her friend Leo.", "The bus goes past the park and the shop.", "Leo sees a dog on the road.", "The bus stops, and the dog runs away.", "At last, they get to school."],
      q: [
        { q: "What color is the bus?", a: "red", o: ["yellow", "red", "blue"] },
        { q: "Who does Mia sit with?", a: "Leo", o: ["her mom", "Leo", "a dog"] },
        { q: "What does Leo see on the road?", a: "a dog", o: ["a cat", "a dog", "a duck"] },
        { q: "Where are they going?", a: "school", o: ["the park", "school", "the shop"] },
      ],
    },
    {
      t: "A Day at the Park", pic: "🌳⚽🥪", g: 2,
      s: ["Emma and her brother went to the park on Saturday.", "The sun was bright, and the weather was warm.", "Emma played on the swings while her brother played soccer.", "They ate sandwiches and drank orange juice.", "Before going home, they picked up their trash.", "They had a wonderful day."],
      q: [
        { q: "Who went to the park?", a: "Emma and her brother", o: ["Emma and her brother", "Emma and her teacher", "Emma and her friend"] },
        { q: "When did they go?", a: "Saturday", o: ["Monday", "Saturday", "Friday"] },
        { q: "What did Emma play on?", a: "the swings", o: ["the slide", "the swings", "the soccer field"] },
        { q: "What did they do before going home?", a: "picked up their trash", o: ["picked up their trash", "bought toys", "went swimming"] },
        { q: "What is the main idea?", a: "The children enjoyed a day at the park.", o: ["The children enjoyed a day at the park.", "Emma went to school.", "The weather was cold."] },
      ],
    },
    {
      t: "Sam Plants a Seed", pic: "🌱🌻", g: 2,
      s: ["Sam put a tiny seed in a pot of soil.", "Every morning, he gave it a little water.", "He put the pot by the sunny window.", "After one week, a small green shoot came up.", "It grew taller and taller.", "One day, a big yellow sunflower opened!", "Sam smiled. Patience made his flower grow."],
      q: [
        { q: "What did Sam put in the pot?", a: "a seed", o: ["a rock", "a seed", "a toy"] },
        { q: "What did Sam give the seed every morning?", a: "water", o: ["milk", "water", "juice"] },
        { q: "Why did Sam put the pot by the window?", a: "so it could get sunlight", o: ["so it could get sunlight", "so it could see outside", "so it would stay cold"] },
        { q: "What color was the flower?", a: "yellow", o: ["red", "purple", "yellow"] },
        { q: "What helped the flower grow?", a: "water, sun and patience", o: ["water, sun and patience", "shouting at it", "keeping it in the dark"] },
      ],
    },
    {
      t: "The Moon Party", pic: "🌙🦉🎉", g: 3,
      s: ["When the sun went down, Owl sent out invitations.", "\"Come to my Moon Party tonight!\" she hooted.", "Bat flew in first, flapping his leathery wings.", "Firefly arrived next and lit up the dark branches.", "Hedgehog was late because he stopped to eat a beetle.", "They danced under the bright, round moon until morning.", "When the sun came up, everyone went home to sleep."],
      q: [
        { q: "Who had the party?", a: "Owl", o: ["Bat", "Owl", "Hedgehog"] },
        { q: "When was the party?", a: "at night", o: ["at night", "in the morning", "at lunch"] },
        { q: "How did Firefly help?", a: "she lit up the branches", o: ["she lit up the branches", "she brought food", "she sang a song"] },
        { q: "Why was Hedgehog late?", a: "he stopped to eat a beetle", o: ["he got lost", "he stopped to eat a beetle", "he was sleeping"] },
        { q: "Which animals in the story are awake at night?", a: "all of them", o: ["only Owl", "only Bat", "all of them"] },
      ],
    },
    {
      t: "Nia and the Rainy Day", pic: "🌧️☂️🏠", g: 3,
      s: ["Nia wanted to play outside, but it was raining hard.", "She pressed her nose against the window and sighed.", "Then Grandpa had an idea.", "They built a fort with blankets, chairs and pillows.", "Inside the fort, they read stories with a flashlight.", "When the rain stopped, a rainbow stretched across the sky.", "\"Rainy days can be fun too,\" Nia said."],
      q: [
        { q: "Why couldn't Nia play outside?", a: "it was raining", o: ["it was snowing", "it was raining", "it was too dark"] },
        { q: "Who had an idea?", a: "Grandpa", o: ["Mom", "Grandpa", "her friend"] },
        { q: "What did they build the fort with?", a: "blankets, chairs and pillows", o: ["sticks and stones", "blankets, chairs and pillows", "boxes and tape"] },
        { q: "What appeared after the rain?", a: "a rainbow", o: ["a rainbow", "the moon", "a snowman"] },
        { q: "What did Nia learn?", a: "Rainy days can be fun.", o: ["Rainy days are boring.", "Rainy days can be fun.", "Forts are scary."] },
      ],
    },
  ];

  /* Grammar sentences: words tagged n (noun) v (verb) a (adjective). */
  BP.SENTENCES = [
    "The/ big:a dog:n runs:v ./",
    "A/ small:a bird:n sings:v ./",
    "The/ baby:n sleeps:v ./",
    "My/ teacher:n smiles:v ./",
    "The/ red:a ball:n bounces:v ./",
    "Sarah:n jumps:v high/ ./",
    "The/ happy:a cat:n naps:v ./",
    "David:n reads:v a/ funny:a book:n ./",
    "Mom:n cooks:v hot:a soup:n ./",
    "The/ children:n play:v outside/ ./",
    "A/ tall:a tree:n grows:v ./",
    "The/ fast:a horse:n gallops:v ./",
    "We/ eat:v sweet:a apples:n ./",
    "The/ little:a frog:n hops:v ./",
    "Dad:n paints:v the/ blue:a door:n ./",
    "The/ shiny:a fish:n swims:v ./",
  ];

  BP.OPPOSITES = [
    ["happy", "sad"], ["big", "small"], ["hot", "cold"], ["fast", "slow"], ["clean", "dirty"], ["early", "late"],
    ["strong", "weak"], ["open", "closed"], ["up", "down"], ["day", "night"], ["wet", "dry"], ["full", "empty"],
    ["loud", "quiet"], ["tall", "short"], ["old", "new"], ["in", "out"], ["push", "pull"], ["light", "dark"],
  ];
  BP.OPP_PICS = { happy: "😄", sad: "😢", big: "🐘", small: "🐭", hot: "🔥", cold: "🧊", fast: "🐇", slow: "🐢", day: "☀️", night: "🌙", up: "⬆️", down: "⬇️", wet: "🌧️", dry: "🏜️", full: "🍯", empty: "🫙", loud: "📢", quiet: "🤫", open: "📖", closed: "📕", clean: "🛁", dirty: "🐷", old: "👴", new: "👶", tall: "🦒", short: "🐁", strong: "💪", weak: "🥱", light: "💡", dark: "🌑", in: "📥", out: "📤", early: "🌅", late: "🌃" };

  /* Sorting sets for science and words */
  BP.SORTS = {
    habitats: {
      bins: [
        { id: "farm", name: "Farm", emoji: "🚜", c: "#e08a3c" },
        { id: "ocean", name: "Ocean", emoji: "🌊", c: "#1c8fd6" },
        { id: "jungle", name: "Jungle", emoji: "🌴", c: "#2e9d4f" },
        { id: "polar", name: "Snowy Poles", emoji: "❄️", c: "#5aa9c9" },
      ],
      items: [
        ["cow", "🐮", "farm"], ["pig", "🐷", "farm"], ["sheep", "🐑", "farm"], ["hen", "🐔", "farm"], ["horse", "🐴", "farm"], ["goat", "🐐", "farm"],
        ["whale", "🐳", "ocean"], ["shark", "🦈", "ocean"], ["octopus", "🐙", "ocean"], ["crab", "🦀", "ocean"], ["dolphin", "🐬", "ocean"], ["fish", "🐠", "ocean"],
        ["monkey", "🐵", "jungle"], ["tiger", "🐯", "jungle"], ["parrot", "🦜", "jungle"], ["gorilla", "🦍", "jungle"], ["snake", "🐍", "jungle"], ["sloth", "🦥", "jungle"],
        ["penguin", "🐧", "polar"], ["polar bear", "🐻‍❄️", "polar"], ["seal", "🦭", "polar"], ["arctic fox", "🦊", "polar"],
      ],
    },
    food: {
      bins: [
        { id: "fruit", name: "Fruit", emoji: "🍎", c: "#e5484d" },
        { id: "veg", name: "Vegetables", emoji: "🥦", c: "#2e9d4f" },
        { id: "grain", name: "Grains", emoji: "🍞", c: "#c98f00" },
        { id: "protein", name: "Protein & Dairy", emoji: "🥚", c: "#8b5cf6" },
      ],
      items: [
        ["apple", "🍎", "fruit"], ["banana", "🍌", "fruit"], ["grapes", "🍇", "fruit"], ["strawberry", "🍓", "fruit"], ["pear", "🍐", "fruit"], ["watermelon", "🍉", "fruit"], ["orange", "🍊", "fruit"],
        ["carrot", "🥕", "veg"], ["broccoli", "🥦", "veg"], ["corn", "🌽", "veg"], ["potato", "🥔", "veg"], ["cucumber", "🥒", "veg"], ["lettuce", "🥬", "veg"], ["pepper", "🫑", "veg"],
        ["bread", "🍞", "grain"], ["rice", "🍚", "grain"], ["noodles", "🍜", "grain"], ["pretzel", "🥨", "grain"], ["bagel", "🥯", "grain"],
        ["egg", "🥚", "protein"], ["milk", "🥛", "protein"], ["cheese", "🧀", "protein"], ["fish", "🐟", "protein"], ["beans", "🫘", "protein"], ["chicken", "🍗", "protein"],
      ],
    },
    float: {
      bins: [
        { id: "float", name: "Floats", emoji: "🛟", c: "#1c8fd6" },
        { id: "sink", name: "Sinks", emoji: "⚓", c: "#56606f" },
      ],
      items: [
        ["duck toy", "🦆", "float"], ["leaf", "🍃", "float"], ["beach ball", "🏐", "float"], ["boat", "⛵", "float"], ["feather", "🪶", "float"], ["sponge", "🧽", "float"], ["apple", "🍎", "float"], ["wood log", "🪵", "float"], ["balloon", "🎈", "float"],
        ["rock", "🪨", "sink"], ["key", "🔑", "sink"], ["coin", "🪙", "sink"], ["anchor", "⚓", "sink"], ["spoon", "🥄", "sink"], ["ring", "💍", "sink"], ["nail", "🔩", "sink"], ["brick", "🧱", "sink"],
      ],
    },
    living: {
      bins: [
        { id: "living", name: "Living", emoji: "🌱", c: "#2e9d4f" },
        { id: "non", name: "Not living", emoji: "🪨", c: "#7a6f9b" },
      ],
      items: [
        ["dog", "🐶", "living"], ["tree", "🌳", "living"], ["flower", "🌻", "living"], ["bird", "🐦", "living"], ["mushroom", "🍄", "living"], ["baby", "👶", "living"], ["butterfly", "🦋", "living"], ["cactus", "🌵", "living"],
        ["rock", "🪨", "non"], ["car", "🚗", "non"], ["chair", "🪑", "non"], ["phone", "📱", "non"], ["ball", "⚽", "non"], ["robot", "🤖", "non"], ["cup", "🥤", "non"], ["book", "📖", "non"],
      ],
    },
    wordtypes: {
      bins: [
        { id: "n", name: "Noun", emoji: "🏷️", c: "#e5484d" },
        { id: "v", name: "Verb", emoji: "🏃", c: "#1c8fd6" },
        { id: "a", name: "Adjective", emoji: "🌈", c: "#8b5cf6" },
      ],
      items: [
        ["dog", "🐶", "n"], ["school", "🏫", "n"], ["teacher", "🧑‍🏫", "n"], ["apple", "🍎", "n"], ["table", "🪑", "n"], ["friend", "🧒", "n"], ["ball", "⚽", "n"],
        ["run", "🏃", "v"], ["jump", "🦘", "v"], ["swim", "🏊", "v"], ["read", "📖", "v"], ["sing", "🎤", "v"], ["eat", "🍽️", "v"], ["sleep", "😴", "v"],
        ["happy", "😄", "a"], ["tall", "🦒", "a"], ["tiny", "🐜", "a"], ["blue", "🔵", "a"], ["soft", "🧸", "a"], ["loud", "📢", "a"], ["beautiful", "🌸", "a"],
      ],
    },
  };
})(window.BP);
