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
    astronaut: "🧑‍🚀", alligator: "🐊", axe: "🪓", eagle: "🦅", envelope: "✉️", ear: "👂", orange: "🍊", otter: "🦦", unicorn: "🦄",
    question: "❓", volcano: "🌋", watermelon: "🍉", worm: "🪱", kangaroo: "🦘", king: "🤴", kiwi: "🥝", jeans: "👖", hamburger: "🍔",
    heart: "❤️", hippo: "🦛", lollipop: "🍭", ladybug: "🐞", llama: "🦙", dinosaur: "🦕", donut: "🍩", fire: "🔥", feather: "🪶",
    fork: "🍴", rainbow: "🌈", sandwich: "🥪", taco: "🌮", island: "🏝️", pin: "📌", hut: "🛖", spoon: "🥄", chair: "🪑", cloud: "☁️",
    crown: "👑", ghost: "👻", plant: "🌱", cheetah: "🐆", squirrel: "🐿️", hedgehog: "🦔", candle: "🕯️", tooth: "🦷", bridge: "🌉",
    pumpkin: "🎃", popcorn: "🍿", balloon: "🎈", scissors: "✂️", magnet: "🧲", tractor: "🚜", ladder: "🪜", pineapple: "🍍",
  };
  BP.PIC = P;

  /* phonics: pictures grouped by first letter (all distinct, kid-familiar) */
  BP.FIRST = {
    a: ["ant", "apple", "alligator", "axe", "astronaut"], b: ["ball", "banana", "bear", "bee", "bus", "book", "balloon", "butterfly"], c: ["cat", "car", "cake", "cow", "corn", "camel", "carrot", "candle"],
    d: ["dog", "duck", "drum", "dolphin", "dinosaur", "donut", "deer"], e: ["egg", "elephant", "eagle", "envelope", "ear"], f: ["fish", "fox", "frog", "flower", "fire", "feather", "fork"], g: ["goat", "grapes", "gift", "giraffe", "ghost", "guitar", "gorilla"],
    h: ["hat", "hen", "horse", "house", "hamburger", "heart", "hippo", "hedgehog"], i: ["island", "ice"], j: ["jam", "jet", "juice", "jeans"], k: ["key", "kite", "koala", "kangaroo", "king", "kiwi"],
    l: ["lion", "lemon", "leaf", "lamp", "lollipop", "ladybug", "llama", "ladder"], m: ["moon", "monkey", "mouse", "milk", "map", "mushroom", "magnet"], n: ["nest", "nose", "net", "nut"],
    o: ["octopus", "orange", "otter", "onion"], p: ["pig", "pizza", "penguin", "pear", "pen", "panda", "parrot", "pumpkin", "popcorn"], q: ["queen", "question"], r: ["rabbit", "robot", "rocket", "ring", "rain", "rainbow", "rose"],
    s: ["sun", "sock", "snake", "star", "snail", "sandwich", "seal", "squirrel"], t: ["tiger", "tree", "train", "turtle", "tent", "taco", "tomato", "tooth", "tractor"], u: ["umbrella", "unicorn"], v: ["van", "violin", "volcano"],
    w: ["whale", "watch", "web", "worm", "watermelon", "wolf"], y: ["yarn", "yak"], z: ["zebra", "zero"],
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
    ["cat", "dog", "pig", "hen", "fox", "bus", "sun", "bed", "bat", "hat", "box", "web", "map", "ant", "bug", "van", "cup", "net", "egg", "owl",
     "jam", "jet", "pen", "pot", "mop", "leg", "lip", "bun", "nut", "pin", "hut", "cow", "ear", "key", "yak", "axe"],
    ["frog", "duck", "fish", "star", "tree", "cake", "bell", "kite", "book", "drum", "moon", "corn", "bear", "lion", "boat", "nest", "ship", "shoe", "sock", "lamp",
     "fork", "worm", "kiwi", "taco", "deer", "wolf", "crab", "ring", "rose", "rain", "milk", "hand", "foot", "leaf", "pear", "seal", "goat", "gift", "king", "fire"],
    ["apple", "horse", "sheep", "snake", "whale", "tiger", "zebra", "lemon", "pizza", "house", "clock", "train", "snail", "juice", "robot", "panda", "shell", "bread",
     "eagle", "otter", "llama", "heart", "hippo", "jeans", "koala", "camel", "mouse", "queen", "shark", "spoon", "onion", "peach", "chair", "cloud", "crown", "ghost", "plant"],
    ["rocket", "turtle", "monkey", "carrot", "cookie", "rabbit", "spider", "penguin", "octopus", "giraffe", "dolphin", "umbrella", "elephant", "butterfly",
     "dinosaur", "kangaroo", "unicorn", "volcano", "sandwich", "hamburger", "ladybug", "lollipop", "alligator", "rainbow", "feather", "envelope", "gorilla", "parrot", "potato", "tomato", "mushroom", "pumpkin", "popcorn", "squirrel"],
  ];
  /* Grade 2 dictation list: the BrightPath weekly workbook words first, then more blends and digraphs */
  BP.DICTATION = ["spring", "street", "strong", "scratch", "screen", "spread", "smile", "bright", "school", "friend", "splash", "string", "scream", "spray",
    "stripe", "sprout", "scrub", "shrink", "three", "throw", "thread", "shrimp", "strap", "scarf", "sleep", "plant", "crown", "cloud", "train", "sweet",
    "chalk", "lunch", "teeth", "whale", "thick", "brush", "flash", "spoon", "storm", "frost"];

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
    { w: "kangaroo", c: ["It is an animal from Australia.", "It has strong back legs.", "It carries its baby in a pouch."] },
    { w: "dinosaur", c: ["It lived a very long time ago.", "Some were bigger than a house.", "We find its bones in the ground."] },
    { w: "volcano", c: ["It is a kind of mountain.", "It can be very hot inside.", "Lava can pour out of its top."] },
    { w: "rainbow", c: ["You see it in the sky.", "It comes after rain when the sun shines.", "It has red, orange, yellow, green, blue and purple."] },
    { w: "octopus", c: ["It lives in the sea.", "It can squirt ink.", "It has eight arms."] },
    { w: "turtle", c: ["It moves slowly.", "It can pull its head inside.", "It has a hard shell on its back."] },
    { w: "cheese", c: ["You can eat it.", "It is made from milk.", "Mice love it in cartoons."] },
    { w: "egg", c: ["It can be white or brown.", "It has a yellow yolk inside.", "A hen lays it."] },
    { w: "camel", c: ["It lives in the desert.", "It can go a long time without water.", "It has a hump on its back."] },
    { w: "zebra", c: ["It looks a bit like a horse.", "It lives in Africa.", "It has black and white stripes."] },
    { w: "shark", c: ["It lives in the ocean.", "It has a fin on its back.", "It has lots of sharp teeth."] },
    { w: "crab", c: ["It lives near the sea.", "It walks sideways.", "It has two big claws."] },
    { w: "nest", c: ["It is in a tree.", "It is made of twigs and grass.", "Baby birds live in it."] },
    { w: "snake", c: ["It is long.", "It has no legs.", "It says hiss."] },
    { w: "tent", c: ["You take it camping.", "It folds up small.", "You sleep in it outside."] },
    { w: "guitar", c: ["It makes music.", "It has strings.", "You strum it with your fingers."] },
    { w: "drum", c: ["It makes music.", "It goes boom, boom.", "You hit it with sticks."] },
    { w: "watch", c: ["You wear it.", "It goes on your wrist.", "It tells the time."] },
    { w: "kite", c: ["It has a long string.", "It needs wind.", "It flies high in the sky."] },
    { w: "bus", c: ["It has wheels.", "Lots of people ride in it.", "Some children ride it to school."] },
    { w: "milk", c: ["You drink it.", "It is white.", "It comes from a cow."] },
    { w: "rain", c: ["It falls from the sky.", "It makes puddles.", "It comes from clouds."] },
    { w: "ear", c: ["It is part of your body.", "You have two of them.", "You hear with it."] },
    { w: "nose", c: ["It is part of your face.", "It is in the middle.", "You smell with it."] },
    { w: "koala", c: ["It lives in Australia.", "It sleeps in trees most of the day.", "It looks like a grey teddy bear and eats leaves."] },
    { w: "ladybug", c: ["It is a tiny insect.", "It can fly.", "It is red with black spots."] },
    { w: "pumpkin", c: ["It grows on a vine.", "It is big, round and orange.", "You can carve a face in it."] },
    { w: "magnet", c: ["It is made of metal.", "It pulls on some things.", "Paper clips stick to it."] },
    { w: "squirrel", c: ["It lives in trees.", "It has a big fluffy tail.", "It hides nuts for the winter."] },
    { w: "candle", c: ["It is made of wax.", "It has a wick.", "You light it and it glows."] },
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
    "A/ yellow:a duck:n swims:v ./",
    "The/ sleepy:a bear:n yawns:v ./",
    "Grandma:n bakes:v warm:a bread:n ./",
    "The/ brave:a firefighter:n climbs:v ./",
    "My/ brother:n kicks:v the/ ball:n ./",
    "The/ noisy:a monkey:n swings:v ./",
    "Lily:n draws:v a/ pretty:a flower:n ./",
    "The/ cold:a snow:n melts:v ./",
    "Our/ puppy:n chews:v my/ old:a shoe:n ./",
    "Ben:n builds:v a/ tall:a tower:n ./",
    "The/ bright:a sun:n shines:v ./",
    "A/ hungry:a rabbit:n nibbles:v carrots:n ./",
    "The/ farmer:n feeds:v the/ pigs:n ./",
    "We/ sing:v a/ silly:a song:n ./",
    "The/ soft:a kitten:n purrs:v ./",
    "Mia:n rides:v her/ red:a bike:n ./",
    "The/ huge:a whale:n dives:v ./",
    "Leo:n washes:v the/ dirty:a dishes:n ./",
    "The/ pilot:n flies:v a/ big:a plane:n ./",
    "The/ kind:a nurse:n helps:v ./",
    "A/ tiny:a spider:n spins:v a/ web:n ./",
    "The/ wet:a dog:n shakes:v ./",
    "Sam:n eats:v a/ juicy:a peach:n ./",
    "The/ loud:a drum:n booms:v ./",
  ];

  BP.OPPOSITES = [
    ["happy", "sad"], ["big", "small"], ["hot", "cold"], ["fast", "slow"], ["clean", "dirty"], ["early", "late"],
    ["strong", "weak"], ["open", "closed"], ["up", "down"], ["day", "night"], ["wet", "dry"], ["full", "empty"],
    ["loud", "quiet"], ["tall", "short"], ["old", "new"], ["in", "out"], ["push", "pull"], ["light", "dark"],
    ["hard", "soft"], ["sweet", "sour"], ["awake", "asleep"], ["laugh", "cry"], ["thick", "thin"], ["left", "right"],
    ["start", "finish"], ["above", "below"], ["give", "take"], ["near", "far"], ["win", "lose"], ["smooth", "rough"],
    ["front", "back"], ["first", "last"], ["same", "different"], ["come", "go"], ["catch", "throw"], ["remember", "forget"],
  ];
  BP.OPP_PICS = { happy: "😄", sad: "😢", big: "🐘", small: "🐭", hot: "🔥", cold: "🧊", fast: "🐇", slow: "🐢", day: "☀️", night: "🌙", up: "⬆️", down: "⬇️", wet: "🌧️", dry: "🏜️", full: "🍯", empty: "🫙", loud: "📢", quiet: "🤫", open: "📖", closed: "📕", clean: "🛁", dirty: "🐷", old: "👴", new: "👶", tall: "🦒", short: "🐁", strong: "💪", weak: "🥱", light: "💡", dark: "🌑", in: "📥", out: "📤", early: "🌅", late: "🌃",
    hard: "🪨", soft: "🧸", sweet: "🍬", sour: "🍋", awake: "😃", asleep: "😴", laugh: "😂", cry: "😭", thick: "📚", thin: "📄",
    left: "⬅️", right: "➡️", start: "🚦", finish: "🏁" };

  /* Sorting sets for science and words */
  BP.SORTS = {
    habitats: {
      bins: [
        { id: "farm", name: "Farm", emoji: "🚜", c: "#e08a3c" },
        { id: "ocean", name: "Ocean", emoji: "🌊", c: "#1c8fd6" },
        { id: "jungle", name: "Jungle", emoji: "🌴", c: "#2e9d4f" },
        { id: "polar", name: "Snowy Poles", emoji: "❄️", c: "#5aa9c9" },
        { id: "desert", name: "Desert", emoji: "🏜️", c: "#c9852b" },
        { id: "forest", name: "Forest", emoji: "🌲", c: "#3f7d3a" },
      ],
      items: [
        ["cow", "🐮", "farm"], ["pig", "🐷", "farm"], ["sheep", "🐑", "farm"], ["hen", "🐔", "farm"], ["horse", "🐴", "farm"], ["goat", "🐐", "farm"],
        ["whale", "🐳", "ocean"], ["shark", "🦈", "ocean"], ["octopus", "🐙", "ocean"], ["crab", "🦀", "ocean"], ["dolphin", "🐬", "ocean"], ["fish", "🐠", "ocean"],
        ["monkey", "🐵", "jungle"], ["tiger", "🐯", "jungle"], ["parrot", "🦜", "jungle"], ["gorilla", "🦍", "jungle"], ["snake", "🐍", "jungle"], ["sloth", "🦥", "jungle"],
        ["penguin", "🐧", "polar"], ["polar bear", "🐻‍❄️", "polar"], ["seal", "🦭", "polar"], ["arctic fox", "🦊", "polar"],
        ["turkey", "🦃", "farm"], ["duck", "🦆", "farm"], ["shrimp", "🦐", "ocean"], ["squid", "🦑", "ocean"],
        ["leopard", "🐆", "jungle"], ["orangutan", "🦧", "jungle"],
        ["camel", "🐫", "desert"], ["scorpion", "🦂", "desert"], ["lizard", "🦎", "desert"], ["roadrunner", "🐦", "desert"],
        ["deer", "🦌", "forest"], ["owl", "🦉", "forest"], ["squirrel", "🐿️", "forest"], ["hedgehog", "🦔", "forest"], ["raccoon", "🦝", "forest"], ["badger", "🦡", "forest"], ["wolf", "🐺", "forest"],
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
        ["cherries", "🍒", "fruit"], ["peach", "🍑", "fruit"], ["pineapple", "🍍", "fruit"], ["kiwi", "🥝", "fruit"], ["mango", "🥭", "fruit"], ["blueberries", "🫐", "fruit"], ["lemon", "🍋", "fruit"],
        ["onion", "🧅", "veg"], ["eggplant", "🍆", "veg"], ["garlic", "🧄", "veg"], ["sweet potato", "🍠", "veg"],
        ["pancakes", "🥞", "grain"], ["waffle", "🧇", "grain"], ["croissant", "🥐", "grain"], ["flatbread", "🫓", "grain"], ["oatmeal", "🥣", "grain"],
        ["peanuts", "🥜", "protein"], ["steak", "🥩", "protein"], ["shrimp", "🍤", "protein"], ["butter", "🧈", "protein"],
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
        ["ice cube", "🧊", "float"], ["pencil", "✏️", "float"], ["orange", "🍊", "float"], ["surfboard", "🏄", "float"], ["tennis ball", "🎾", "float"], ["candle", "🕯️", "float"],
        ["scissors", "✂️", "sink"], ["hammer", "🔨", "sink"], ["paper clip", "📎", "sink"], ["battery", "🔋", "sink"], ["fork", "🍴", "sink"], ["padlock", "🔒", "sink"], ["magnet", "🧲", "sink"],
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
        ["fish", "🐟", "living"], ["horse", "🐴", "living"], ["seedling", "🌱", "living"], ["ant", "🐜", "living"], ["whale", "🐳", "living"], ["cat", "🐱", "living"], ["frog", "🐸", "living"], ["tulip", "🌷", "living"],
        ["teddy bear", "🧸", "non"], ["pencil", "✏️", "non"], ["clock", "⏰", "non"], ["shoe", "👟", "non"], ["kite", "🪁", "non"], ["cloud", "☁️", "non"], ["water", "💧", "non"], ["spoon", "🥄", "non"],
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
        ["house", "🏠", "n"], ["car", "🚗", "n"], ["tree", "🌳", "n"], ["bird", "🐦", "n"], ["pencil", "✏️", "n"], ["moon", "🌙", "n"], ["doctor", "🧑‍⚕️", "n"],
        ["climb", "🧗", "v"], ["write", "✍️", "v"], ["dance", "💃", "v"], ["cook", "🍳", "v"], ["clap", "👏", "v"], ["laugh", "😂", "v"], ["fly", "🕊️", "v"],
        ["cold", "🧊", "a"], ["fast", "🐆", "a"], ["sad", "😢", "a"], ["red", "🔴", "a"], ["fluffy", "🐑", "a"], ["sleepy", "🥱", "a"], ["shiny", "✨", "a"],
      ],
    },
    /* Grade 1: plant or animal (K-LS1-1) */
    plantanimal: {
      bins: [
        { id: "plant", name: "Plant", emoji: "🌱", c: "#2e9d4f" },
        { id: "animal", name: "Animal", emoji: "🐾", c: "#c96a2b" },
      ],
      items: [
        ["tree", "🌳", "plant"], ["sunflower", "🌻", "plant"], ["cactus", "🌵", "plant"], ["tulip", "🌷", "plant"], ["palm tree", "🌴", "plant"], ["clover", "☘️", "plant"], ["rose", "🌹", "plant"], ["pine tree", "🌲", "plant"], ["herbs", "🌿", "plant"],
        ["dog", "🐶", "animal"], ["bird", "🐦", "animal"], ["fish", "🐟", "animal"], ["butterfly", "🦋", "animal"], ["snake", "🐍", "animal"], ["frog", "🐸", "animal"], ["ladybug", "🐞", "animal"], ["horse", "🐴", "animal"], ["bee", "🐝", "animal"], ["whale", "🐳", "animal"],
      ],
    },
    /* Grade 3: animal groups */
    animalgroups: {
      bins: [
        { id: "mammal", name: "Mammal", emoji: "🐻", c: "#b0663a" },
        { id: "bird", name: "Bird", emoji: "🪶", c: "#3b82c4" },
        { id: "fish", name: "Fish", emoji: "🐟", c: "#1c9aa0" },
        { id: "reptile", name: "Reptile", emoji: "🦎", c: "#5c8a2e" },
      ],
      items: [
        ["dog", "🐶", "mammal"], ["cow", "🐮", "mammal"], ["whale", "🐳", "mammal"], ["bat", "🦇", "mammal"], ["monkey", "🐵", "mammal"], ["elephant", "🐘", "mammal"], ["dolphin", "🐬", "mammal"], ["mouse", "🐭", "mammal"],
        ["penguin", "🐧", "bird"], ["owl", "🦉", "bird"], ["parrot", "🦜", "bird"], ["eagle", "🦅", "bird"], ["duck", "🦆", "bird"], ["flamingo", "🦩", "bird"], ["chicken", "🐔", "bird"],
        ["shark", "🦈", "fish"], ["clownfish", "🐠", "fish"], ["pufferfish", "🐡", "fish"], ["salmon", "🐟", "fish"],
        ["snake", "🐍", "reptile"], ["turtle", "🐢", "reptile"], ["lizard", "🦎", "reptile"], ["crocodile", "🐊", "reptile"], ["T. rex", "🦖", "reptile"],
      ],
    },
    /* Grade 2: solid, liquid or gas (2-PS1-1) */
    states: {
      bins: [
        { id: "solid", name: "Solid", emoji: "🧱", c: "#8a6d4b" },
        { id: "liquid", name: "Liquid", emoji: "💧", c: "#1c8fd6" },
        { id: "gas", name: "Gas", emoji: "💨", c: "#8b9bb4" },
      ],
      items: [
        ["rock", "🪨", "solid"], ["ice cube", "🧊", "solid"], ["brick", "🧱", "solid"], ["book", "📖", "solid"], ["spoon", "🥄", "solid"], ["chair", "🪑", "solid"], ["coin", "🪙", "solid"], ["apple", "🍎", "solid"],
        ["water", "💧", "liquid"], ["milk", "🥛", "liquid"], ["juice", "🧃", "liquid"], ["honey", "🍯", "liquid"], ["soup", "🍲", "liquid"], ["oil", "🛢️", "liquid"], ["rain", "🌧️", "liquid"],
        ["steam", "♨️", "gas"], ["air in a balloon", "🎈", "gas"], ["wind", "🌬️", "gas"], ["bubbles of air", "🫧", "gas"],
      ],
    },
    /* Grade 3: magnets (3-PS2-3) */
    magnets: {
      bins: [
        { id: "yes", name: "Sticks to a magnet", emoji: "🧲", c: "#d64545" },
        { id: "no", name: "Doesn't stick", emoji: "🚫", c: "#6b7280" },
      ],
      items: [
        ["paper clip", "📎", "yes"], ["iron nail", "🔩", "yes"], ["scissors", "✂️", "yes"], ["frying pan", "🍳", "yes"], ["safety pin", "🧷", "yes"], ["steel can", "🥫", "yes"], ["another magnet", "🧲", "yes"],
        ["wood", "🪵", "no"], ["paper", "📄", "no"], ["rubber duck", "🦆", "no"], ["glass", "🥛", "no"], ["teddy bear", "🧸", "no"], ["pencil", "✏️", "no"], ["apple", "🍎", "no"], ["feather", "🪶", "no"], ["gold ring", "💍", "no"],
      ],
    },
  };
})(window.BP);
