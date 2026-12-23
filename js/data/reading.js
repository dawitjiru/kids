/* More Story Time stories (original), from Pre-K to Grade 3, with follow-up
   questions. Question kinds:
     { q, a, o, e? }            choose the answer (e: picture for each option)
     { type: "order", q, steps } tap the events in the order they happened
     { type: "find", q, a }      tap the sentence in the story (a = its index) */
(function (BP) {
  "use strict";
  BP.STORIES.push(
    /* ---------- Pre-K ---------- */
    {
      t: "The Little Duck", pic: "🦆💧", g: 0,
      s: ["A little duck sees a pond.", "Splash! The duck jumps in.", "The duck swims and swims.", "Now the duck is all wet."],
      q: [
        { q: "What animal is in the story?", a: "a duck", o: ["a duck", "a cat", "a dog"], e: ["🦆", "🐱", "🐶"] },
        { q: "Where does the duck jump?", a: "in the pond", o: ["in the pond", "in a tree", "in a bed"], e: ["💧", "🌳", "🛏️"] },
        { q: "What does the duck do in the pond?", a: "swims", o: ["swims", "sleeps", "eats cake"], e: ["🏊", "😴", "🎂"] },
      ],
    },
    {
      t: "Bear's Big Hug", pic: "🐻🤗🐰", g: 0,
      s: ["Bear is sad.", "Bunny gives Bear a big hug.", "Now Bear smiles.", "Hugs make friends happy."],
      q: [
        { q: "Who is sad?", a: "Bear", o: ["Bear", "Bunny", "Fox"], e: ["🐻", "🐰", "🦊"] },
        { q: "What does Bunny give Bear?", a: "a hug", o: ["a hug", "a cake", "a ball"], e: ["🤗", "🎂", "⚽"] },
        { q: "How does Bear feel at the end?", a: "happy", o: ["happy", "sad", "angry"], e: ["😄", "😢", "😠"] },
      ],
    },
    {
      t: "Time for Bed", pic: "🌙🛏️", g: 0,
      s: ["The sun goes down.", "Sam puts on his pajamas.", "Mom reads him a book.", "Sam goes to sleep."],
      q: [
        { q: "What goes down?", a: "the sun", o: ["the sun", "a ball", "a kite"], e: ["☀️", "⚽", "🪁"] },
        { q: "What does Mom read?", a: "a book", o: ["a book", "a map", "a card"], e: ["📖", "🗺️", "💌"] },
        { q: "What does Sam do at the end?", a: "sleep", o: ["sleep", "eat", "run"], e: ["😴", "🍽️", "🏃"] },
      ],
    },
    {
      t: "Five Red Apples", pic: "🍎🧺", g: 0,
      s: ["Gran has a big basket.", "She picks five red apples.", "One, two, three, four, five!", "They make a yummy pie."],
      q: [
        { q: "What does Gran pick?", a: "apples", o: ["apples", "bananas", "grapes"], e: ["🍎", "🍌", "🍇"] },
        { q: "How many apples?", a: "five", o: ["five", "two", "ten"], e: ["5️⃣", "2️⃣", "🔟"] },
        { q: "What do they make?", a: "a pie", o: ["a pie", "a hat", "a boat"], e: ["🥧", "🎩", "⛵"] },
      ],
    },

    /* ---------- Kindergarten ---------- */
    {
      t: "Lily Plants a Seed", pic: "🌱🌻", g: 1,
      s: ["Lily puts a seed in a pot.", "She gives it water every day.", "The sun shines on the pot.", "One day, a green sprout pops up.", "Soon it is a tall yellow flower.", "Lily is so proud."],
      q: [
        { q: "What does Lily put in the pot?", a: "a seed", o: ["a seed", "a rock", "a toy"], e: ["🌱", "🪨", "🧸"] },
        { q: "What does Lily give the seed every day?", a: "water", o: ["water", "milk", "candy"] },
        { q: "What color is the flower?", a: "yellow", o: ["yellow", "blue", "red"], e: ["🟨", "🟦", "🟥"] },
        { type: "order", q: "Put the story in order.", steps: ["Lily puts a seed in a pot.", "A green sprout pops up.", "It is a tall yellow flower."] },
      ],
    },
    {
      t: "The Lost Mitten", pic: "🧤❄️🐕", g: 1,
      s: ["Ben has two blue mittens.", "He plays in the snow.", "Oh no! One mitten is gone.", "Ben looks under the slide.", "His dog Max has the mitten!", "Ben laughs and puts it on."],
      q: [
        { q: "What color are the mittens?", a: "blue", o: ["blue", "green", "pink"], e: ["🟦", "🟩", "🩷"] },
        { q: "Where does Ben play?", a: "in the snow", o: ["in the snow", "in the pool", "in the kitchen"] },
        { type: "find", q: "Tap the sentence that tells who had the mitten.", a: 4 },
        { q: "How does Ben feel at the end?", a: "happy", o: ["happy", "angry", "scared"], e: ["😄", "😠", "😨"] },
      ],
    },
    {
      t: "Bubbles the Fish", pic: "🐠🏰", g: 1,
      s: ["Kai has a fish named Bubbles.", "Bubbles is small and orange.", "Kai feeds Bubbles in the morning.", "Bubbles swims fast to get the food.", "Then Bubbles hides in a little castle."],
      q: [
        { q: "What is the fish's name?", a: "Bubbles", o: ["Bubbles", "Spot", "Sunny"] },
        { q: "When does Kai feed Bubbles?", a: "in the morning", o: ["in the morning", "at night", "at lunch"] },
        { q: "Where does Bubbles hide?", a: "in a castle", o: ["in a castle", "under a rock", "in a shell"], e: ["🏰", "🪨", "🐚"] },
        { type: "order", q: "Put the story in order.", steps: ["Kai feeds Bubbles.", "Bubbles swims fast to get the food.", "Bubbles hides in a little castle."] },
      ],
    },
    {
      t: "Rainy Day Puddles", pic: "☔👢", g: 1,
      s: ["Drip, drop! It is raining.", "Ana puts on her red boots.", "She takes her yellow umbrella.", "Ana jumps in a big puddle.", "Splash! Her dad jumps in too."],
      q: [
        { q: "What is the weather?", a: "rainy", o: ["rainy", "sunny", "snowy"], e: ["🌧️", "☀️", "❄️"] },
        { q: "What color are Ana's boots?", a: "red", o: ["red", "yellow", "blue"], e: ["🟥", "🟨", "🟦"] },
        { type: "find", q: "Tap the sentence that tells what Ana takes with her.", a: 2 },
        { q: "Who jumps in the puddle with Ana?", a: "her dad", o: ["her dad", "her cat", "her teacher"] },
      ],
    },

    /* ---------- Grade 1 ---------- */
    {
      t: "All About Penguins", pic: "🐧❄️", g: 2,
      s: ["Penguins are birds, but they cannot fly.", "They use their wings like flippers to swim.", "Many penguins live where it is very cold.", "A thick layer of fat keeps them warm.", "Penguin dads keep the eggs warm on their feet.", "When the chicks hatch, they are covered in soft gray fluff."],
      q: [
        { q: "Can penguins fly?", a: "No, they cannot fly.", o: ["No, they cannot fly.", "Yes, very high.", "Only at night."] },
        { q: "What do penguins use their wings for?", a: "to swim", o: ["to swim", "to dig", "to sing"] },
        { q: "What keeps penguins warm?", a: "a thick layer of fat", o: ["a thick layer of fat", "warm coats", "a fire"] },
        { type: "find", q: "Tap the sentence that tells who keeps the eggs warm.", a: 4 },
        { q: "What is this mostly about?", a: "penguins", o: ["penguins", "cold weather", "eggs"] },
      ],
    },
    {
      t: "The Best Sand Castle", pic: "🏖️🏰🌊", g: 2,
      s: ["Omar and Zoe went to the beach.", "They wanted to build the best sand castle ever.", "Omar dug the sand, and Zoe made the towers.", "They put shells on top of every tower.", "Then a big wave came and washed it away!", "Zoe was sad, but Omar said, \"Let's build an even bigger one.\"", "So they did, farther from the water."],
      q: [
        { q: "Where did Omar and Zoe go?", a: "to the beach", o: ["to the beach", "to the park", "to school"] },
        { q: "What happened to the first castle?", a: "A wave washed it away.", o: ["A wave washed it away.", "A dog sat on it.", "The wind blew it down."] },
        { type: "order", q: "Put the story in order.", steps: ["Omar dug the sand.", "They put shells on the towers.", "A big wave washed it away.", "They built a bigger one."] },
        { q: "Why did they build farther from the water?", a: "so the waves could not reach it", o: ["so the waves could not reach it", "because it was warmer there", "because they were tired"] },
      ],
    },
    {
      t: "Max Learns to Ride", pic: "🚲🎉", g: 2,
      s: ["Max got a new green bike for his birthday.", "At first he wobbled and fell down.", "His big sister held the back of the seat.", "\"Pedal, pedal, pedal!\" she cheered.", "Max pedaled hard, and she let go.", "He was riding all by himself!", "Max rang his bell with a big grin."],
      q: [
        { q: "Who helped Max?", a: "his big sister", o: ["his big sister", "his dad", "his friend"] },
        { q: "What does \"wobbled\" mean?", a: "shook from side to side", o: ["shook from side to side", "went very fast", "sat down"] },
        { type: "find", q: "Tap the sentence that shows Max could ride alone.", a: 5 },
        { q: "How did Max feel at the end?", a: "proud and happy", o: ["proud and happy", "tired", "scared"], e: ["😁", "🥱", "😨"] },
      ],
    },

    /* ---------- Grade 2 ---------- */
    {
      t: "How Bees Make Honey", pic: "🐝🍯🌼", g: 3,
      s: ["Honeybees live together in a hive.", "Worker bees fly from flower to flower to collect a sweet juice called nectar.", "They carry the nectar back to the hive.", "Inside, they store the nectar in tiny wax rooms called cells.", "The bees fan their wings to dry the nectar until it becomes thick, sticky honey.", "Then they cover each cell with a wax cap.", "The bees eat the honey in winter, when there are no flowers."],
      q: [
        { q: "What is nectar?", a: "a sweet juice in flowers", o: ["a sweet juice in flowers", "a kind of wax", "a baby bee"] },
        { type: "order", q: "Put the steps in order.", steps: ["Bees collect nectar from flowers.", "They carry it back to the hive.", "They fan their wings to dry it.", "They cover each cell with wax."] },
        { type: "find", q: "Tap the sentence that tells how nectar becomes thick.", a: 4 },
        { q: "Why do bees save honey?", a: "to eat in winter", o: ["to eat in winter", "to give to bears", "to build the hive"] },
        { q: "What is the main idea?", a: "how bees make honey", o: ["how bees make honey", "why flowers are pretty", "where bees sleep"] },
      ],
    },
    {
      t: "The Kindness Jar", pic: "🫙💛", g: 3,
      s: ["Ms. Rivera put an empty jar on her desk.", "\"Each time you see someone being kind, add a marble,\" she said.", "On Monday, Jada helped Theo pick up his spilled crayons.", "On Tuesday, Sam shared his snack with a new student.", "By Friday, the jar was almost full.", "The class voted to have a picnic in the park as a reward.", "Jada noticed that kindness spread around the room, like a smile passing from face to face."],
      q: [
        { q: "What did the students add to the jar?", a: "a marble for each kind act", o: ["a marble for each kind act", "a coin for good grades", "a note to the teacher"] },
        { q: "Who shared a snack?", a: "Sam", o: ["Sam", "Theo", "Jada"] },
        { q: "Why was the jar almost full by Friday?", a: "The class was kind many times.", o: ["The class was kind many times.", "Ms. Rivera added marbles.", "The jar was very small."] },
        { type: "find", q: "Tap the sentence that compares kindness to something else.", a: 6 },
      ],
    },
    {
      t: "The Moon Garden", pic: "🌙🌸🦋", g: 3,
      s: ["Grandma Rosa had a garden that bloomed only at night.", "Its flowers were white so they would glow in the moonlight.", "One summer evening, she took Mateo outside with a flashlight.", "Slowly, a moonflower opened its petals like a tiny umbrella.", "A fuzzy moth landed on it to sip the nectar.", "\"Some flowers sleep all day and wake up at night,\" Grandma whispered.", "Mateo decided to plant moonflowers in his own yard."],
      q: [
        { q: "What does \"bloomed\" mean?", a: "opened its flowers", o: ["opened its flowers", "fell over", "got wet"] },
        { q: "Why were the flowers white?", a: "so they would glow in the moonlight", o: ["so they would glow in the moonlight", "because they were sick", "because it snowed"] },
        { q: "What visited the moonflower?", a: "a moth", o: ["a moth", "a bee", "a bird"], e: ["🦋", "🐝", "🐦"] },
        { type: "order", q: "Put the story in order.", steps: ["Grandma took Mateo outside.", "A moonflower opened its petals.", "A moth sipped the nectar.", "Mateo decided to plant moonflowers."] },
      ],
    },

    /* ---------- Grade 3 ---------- */
    {
      t: "The Water Cycle", pic: "💧☁️🌧️", g: 4,
      s: ["The water you drink today might once have been part of a cloud, a river, or an ocean far away.", "When the sun heats water in lakes and oceans, some of it turns into an invisible gas called water vapor.", "This step is called evaporation.", "High in the sky the air is cold, so the vapor cools and forms tiny droplets that gather into clouds.", "This step is called condensation.", "When the droplets join together and get too heavy, they fall as rain, snow, or hail.", "Scientists call this precipitation.", "The water flows into rivers and lakes, and the cycle begins again."],
      q: [
        { type: "order", q: "Put the water cycle in order.", steps: ["Evaporation: the sun turns water into vapor.", "Condensation: vapor cools into clouds.", "Precipitation: rain or snow falls.", "Water flows into rivers and lakes."] },
        { q: "What does \"invisible\" mean?", a: "cannot be seen", o: ["cannot be seen", "very cold", "very heavy"] },
        { type: "find", q: "Tap the sentence that explains how clouds form.", a: 3 },
        { q: "What makes water evaporate?", a: "the sun's heat", o: ["the sun's heat", "the wind", "the moon"] },
        { q: "What is the main idea?", a: "Water moves in a cycle again and again.", o: ["Water moves in a cycle again and again.", "Clouds are made of cotton.", "Oceans are very salty."] },
      ],
    },
    {
      t: "Amara's Science Fair", pic: "🔬🧻💧", g: 4,
      s: ["Amara wanted to know which paper towel soaked up the most water.", "She tested three brands, pouring the same amount of water on each one.", "Then she measured the water left in the cup.", "The first two brands soaked up about half of the water.", "The third brand soaked up almost all of it!", "Her first test was messy, so she did each test three times to be sure.", "At the science fair, the judges praised her for being careful and fair.", "Amara learned that a good scientist checks her results more than once."],
      q: [
        { q: "What question was Amara trying to answer?", a: "Which paper towel soaks up the most water?", o: ["Which paper towel soaks up the most water?", "How fast does water freeze?", "Which cup holds the most?"] },
        { q: "Why did she use the same amount of water each time?", a: "to make the test fair", o: ["to make the test fair", "because she ran out", "to save time"] },
        { q: "Which brand soaked up the most?", a: "the third brand", o: ["the third brand", "the first brand", "the second brand"] },
        { type: "find", q: "Tap the sentence that tells why she did each test three times.", a: 5 },
        { q: "What lesson did Amara learn?", a: "Good scientists check their results more than once.", o: ["Good scientists check their results more than once.", "Science fairs are easy.", "Paper towels are all the same."] },
      ],
    },
    {
      t: "The Lighthouse Cat", pic: "🐈🗼🌊", g: 4,
      s: ["Every night, old Mr. Finn climbed the steps of the lighthouse to light the lamp.", "His orange cat, Captain, always followed close behind.", "One stormy night, the lamp flickered and went dark.", "Mr. Finn searched for a new bulb, but his hands shook in the cold.", "Captain pawed at a wooden box hidden under the stairs.", "Inside was the spare bulb Mr. Finn had forgotten about!", "Moments later, the beam swept across the waves again, guiding a fishing boat safely home.", "The next morning, the fishermen brought Captain a fresh fish as thanks."],
      q: [
        { q: "What does \"flickered\" mean?", a: "went on and off quickly", o: ["went on and off quickly", "got very hot", "broke into pieces"] },
        { q: "Why was the lighthouse lamp important?", a: "It guided boats safely home.", o: ["It guided boats safely home.", "It kept the cat warm.", "It lit up the stairs."] },
        { type: "order", q: "Put the story in order.", steps: ["The lamp went dark.", "Captain pawed at a wooden box.", "The beam shone across the waves.", "The fishermen brought Captain a fish."] },
        { q: "Why did the fishermen bring Captain a fish?", a: "to thank him for helping their boat", o: ["to thank him for helping their boat", "because he was hungry", "because they had too many"] },
      ],
    },
    {
      t: "Why Leaves Change Color", pic: "🍁🍂🌳", g: 4,
      s: ["In spring and summer, leaves are green because of a chemical called chlorophyll.", "Chlorophyll helps trees use sunlight to make food.", "Leaves also have yellow and orange colors, but the green hides them.", "In fall, the days get shorter and cooler.", "Trees stop making chlorophyll, so the green slowly fades away.", "Then the yellow and orange colors can finally be seen.", "Some trees, like maples, also make bright red colors in the fall.", "Soon the leaves drop, and the tree rests until spring."],
      q: [
        { q: "What makes leaves green?", a: "chlorophyll", o: ["chlorophyll", "rain", "dirt"] },
        { q: "Why do yellow and orange show in the fall?", a: "The green fades away.", o: ["The green fades away.", "Someone paints them.", "It rains more."] },
        { q: "What does \"fades\" mean?", a: "slowly disappears", o: ["slowly disappears", "gets brighter", "falls down"] },
        { type: "find", q: "Tap the sentence that tells which trees make red colors.", a: 6 },
      ],
    },
    {
      t: "The Two Builders", pic: "🦫🪵🌧️", g: 4,
      s: ["Two beavers, Tuck and Willa, each needed a new lodge before winter.", "Tuck grabbed the first sticks he could find and finished in one afternoon.", "\"Done already!\" he bragged, and he spent the rest of the week napping.", "Willa chose strong branches, packed the gaps with mud, and worked for many days.", "Then the first big storm roared down the river.", "Tuck's lodge creaked, cracked, and floated away.", "Shivering, he knocked on Willa's door, and she let him in.", "The next spring, Tuck asked Willa to teach him how to build."],
      q: [
        { q: "What did Tuck do after he finished?", a: "He napped all week.", o: ["He napped all week.", "He helped Willa.", "He gathered food."] },
        { q: "Why did Willa's lodge stay standing?", a: "She worked carefully with strong branches and mud.", o: ["She worked carefully with strong branches and mud.", "Her lodge was smaller.", "The storm missed her."] },
        { type: "order", q: "Put the story in order.", steps: ["Tuck finished in one afternoon.", "A big storm came.", "Tuck's lodge floated away.", "Tuck asked Willa to teach him."] },
        { q: "What is the lesson of the story?", a: "Careful work pays off.", o: ["Careful work pays off.", "Fast is always best.", "Storms are fun."] },
      ],
    },
    /* ---------- more Pre-K ---------- */
    {
      t: "The Snowman", pic: "⛄❄️", g: 0,
      s: ["It is cold outside.", "Snow falls on the ground.", "Zara makes a snowman.", "She gives him a carrot nose."],
      q: [
        { q: "What falls on the ground?", a: "snow", o: ["snow", "leaves", "apples"], e: ["❄️", "🍂", "🍎"] },
        { q: "What does Zara make?", a: "a snowman", o: ["a snowman", "a cake", "a kite"], e: ["⛄", "🎂", "🪁"] },
        { q: "What is the snowman's nose?", a: "a carrot", o: ["a carrot", "a banana", "a button"], e: ["🥕", "🍌", "🔘"] },
      ],
    },
    {
      t: "Puppy's Ball", pic: "🐶⚽", g: 0,
      s: ["Puppy has a blue ball.", "The ball rolls under the bed.", "Puppy looks and looks.", "There it is! Puppy is happy."],
      q: [
        { q: "What does Puppy have?", a: "a ball", o: ["a ball", "a bone", "a hat"], e: ["⚽", "🦴", "🎩"] },
        { q: "Where does the ball go?", a: "under the bed", o: ["under the bed", "up a tree", "in the sea"], e: ["🛏️", "🌳", "🌊"] },
        { q: "How does Puppy feel at the end?", a: "happy", o: ["happy", "sad", "sleepy"], e: ["😄", "😢", "😴"] },
      ],
    },
    {
      t: "Bath Time", pic: "🛁🦆", g: 0,
      s: ["Ben gets in the bath.", "He has a yellow duck.", "Bubbles go pop, pop, pop!", "Now Ben is clean."],
      q: [
        { q: "Where is Ben?", a: "in the bath", o: ["in the bath", "in the car", "in bed"], e: ["🛁", "🚗", "🛏️"] },
        { q: "What toy does Ben have?", a: "a duck", o: ["a duck", "a train", "a ball"], e: ["🦆", "🚂", "⚽"] },
        { q: "What go pop, pop, pop?", a: "bubbles", o: ["bubbles", "balloons", "corn"], e: ["🫧", "🎈", "🌽"] },
      ],
    },
    {
      t: "Lunch for Ladybug", pic: "🐞🍃", g: 0,
      s: ["Ladybug is hungry.", "She finds a green leaf.", "Munch, munch, munch!", "Now Ladybug is full."],
      q: [
        { q: "Who is hungry?", a: "Ladybug", o: ["Ladybug", "Bee", "Snail"], e: ["🐞", "🐝", "🐌"] },
        { q: "What does she find?", a: "a leaf", o: ["a leaf", "a cake", "a shoe"], e: ["🍃", "🎂", "👟"] },
        { q: "What color is the leaf?", a: "green", o: ["green", "red", "blue"], e: ["🟩", "🟥", "🟦"] },
      ],
    },
    /* ---------- more Kindergarten ---------- */
    {
      t: "Tom's Tall Tower", pic: "🧱🐱", g: 1,
      s: ["Tom has ten blocks.", "He puts one block on top of another.", "The tower gets tall.", "Then his cat jumps up.", "Crash! The blocks fall down.", "Tom laughs and builds again."],
      q: [
        { q: "How many blocks does Tom have?", a: "ten", o: ["ten", "two", "five"] },
        { q: "Who knocks the tower down?", a: "his cat", o: ["his cat", "his dog", "his mom"], e: ["🐱", "🐶", "👩"] },
        { type: "order", q: "Put the story in order.", steps: ["Tom builds a tower.", "The cat jumps up.", "The blocks fall down."] },
        { type: "find", q: "Tap the sentence that tells what Tom does at the end.", a: 5 },
      ],
    },
    {
      t: "Fox Finds a Friend", pic: "🦊🦔", g: 1,
      s: ["Fox lives in the woods.", "Fox has no one to play with.", "One day, Fox sees a hedgehog.", "\"Do you want to play?\" asks Fox.", "\"Yes!\" says Hedgehog.", "Now they play every day."],
      q: [
        { q: "Where does Fox live?", a: "in the woods", o: ["in the woods", "in the sea", "in a house"], e: ["🌲", "🌊", "🏠"] },
        { q: "Who does Fox meet?", a: "a hedgehog", o: ["a hedgehog", "a bear", "a frog"], e: ["🦔", "🐻", "🐸"] },
        { type: "find", q: "Tap the sentence where Fox asks a question.", a: 3 },
        { q: "How does Fox feel at the end?", a: "happy", o: ["happy", "lonely", "angry"], e: ["😄", "😔", "😠"] },
      ],
    },
    {
      t: "Picnic Day", pic: "🧺🐜", g: 1,
      s: ["Dad and Kai go on a picnic.", "They bring sandwiches and grapes.", "They sit on a big blanket.", "Some ants come to eat too!", "Kai gives the ants a crumb.", "What a fun day."],
      q: [
        { q: "What do they bring?", a: "sandwiches and grapes", o: ["sandwiches and grapes", "pizza and cake", "soup and rice"] },
        { q: "Who comes to eat too?", a: "ants", o: ["ants", "bees", "ducks"], e: ["🐜", "🐝", "🦆"] },
        { type: "order", q: "Put the story in order.", steps: ["They sit on a blanket.", "Ants come to eat.", "Kai gives the ants a crumb."] },
      ],
    },
    {
      t: "Grandma's Garden", pic: "🥕🐰", g: 1,
      s: ["Grandma grows carrots in her garden.", "A rabbit hops in.", "The rabbit eats a carrot.", "Grandma puts up a little fence.", "Now the carrots are safe.", "Grandma gives the rabbit some lettuce."],
      q: [
        { q: "What does Grandma grow?", a: "carrots", o: ["carrots", "apples", "corn"], e: ["🥕", "🍎", "🌽"] },
        { type: "find", q: "Tap the sentence that tells how Grandma keeps the carrots safe.", a: 3 },
        { q: "What does the rabbit get at the end?", a: "lettuce", o: ["lettuce", "a carrot", "a cookie"], e: ["🥬", "🥕", "🍪"] },
        { q: "What kind of person is Grandma?", a: "kind", o: ["kind", "mean", "scared"] },
      ],
    },
    /* ---------- more Grade 1 ---------- */
    {
      t: "The Class Pet", pic: "🐹🏫", g: 2,
      s: ["Our class has a hamster named Peanut.", "Each week, one student takes care of him.", "This week it is Ava's turn.", "She fills his water bottle and gives him seeds.", "She also cleans his cage.", "Peanut runs on his wheel as if to say thank you.", "Ava feels proud of her job."],
      q: [
        { q: "What kind of pet is Peanut?", a: "a hamster", o: ["a hamster", "a fish", "a bird"], e: ["🐹", "🐟", "🐦"] },
        { q: "Whose turn is it this week?", a: "Ava's", o: ["Ava's", "Leo's", "the teacher's"] },
        { type: "find", q: "Tap the sentence that tells what Ava gives Peanut.", a: 3 },
        { type: "order", q: "Put Ava's jobs in order.", steps: ["She fills the water bottle.", "She cleans the cage.", "Peanut runs on his wheel."] },
        { q: "How does Ava feel?", a: "proud", o: ["proud", "scared", "bored"] },
      ],
    },
    {
      t: "Our Sun Is a Star", pic: "☀️⭐🌍", g: 2,
      s: ["The sun is a star.", "It looks big because it is close to Earth.", "Other stars look tiny because they are very far away.", "The sun gives us light and keeps us warm.", "Plants need sunlight to grow.", "Never look right at the sun, because it can hurt your eyes."],
      q: [
        { q: "What is the sun?", a: "a star", o: ["a star", "a planet", "a cloud"] },
        { q: "Why do other stars look tiny?", a: "they are far away", o: ["they are far away", "they are cold", "they are asleep"] },
        { type: "find", q: "Tap the sentence that tells how to stay safe.", a: 5 },
        { q: "What needs sunlight to grow?", a: "plants", o: ["plants", "rocks", "toys"], e: ["🌱", "🪨", "🧸"] },
      ],
    },
    {
      t: "Leo's Loose Tooth", pic: "🦷🍎", g: 2,
      s: ["Leo's front tooth was wiggly.", "He wiggled it at breakfast.", "He wiggled it at school.", "At lunch, he bit into a crunchy apple.", "Pop! The tooth came out.", "Leo smiled a big gap-tooth smile.", "A new tooth will grow in its place."],
      q: [
        { q: "Which tooth was wiggly?", a: "his front tooth", o: ["his front tooth", "his back tooth", "his dog's tooth"] },
        { type: "order", q: "Put the story in order.", steps: ["Leo wiggled it at breakfast.", "Leo bit into an apple.", "The tooth came out."] },
        { q: "What made the tooth come out?", a: "a crunchy apple", o: ["a crunchy apple", "a soft banana", "a cup of milk"], e: ["🍎", "🍌", "🥛"] },
        { type: "find", q: "Tap the sentence that tells what will happen next.", a: 6 },
      ],
    },
    /* ---------- more Grade 2 ---------- */
    {
      t: "How Frogs Grow", pic: "🥚🐸", g: 3,
      s: ["A frog starts life as a tiny egg in a pond.", "Frogs lay hundreds of eggs in a jelly-like clump.", "After about a week, a tadpole wiggles out of each egg.", "A tadpole has a long tail and breathes with gills, like a fish.", "As it grows, it sprouts back legs and then front legs.", "Its tail gets shorter and shorter, and it grows lungs.", "Finally, it hops out of the water as a young frog.", "One day it will lay eggs of its own, and the cycle starts again."],
      q: [
        { type: "order", q: "Put the frog's life cycle in order.", steps: ["egg", "tadpole with a tail", "tadpole with legs", "young frog"] },
        { q: "How does a tadpole breathe?", a: "with gills", o: ["with gills", "with lungs", "through its tail"] },
        { type: "find", q: "Tap the sentence that tells what happens to the tail.", a: 5 },
        { q: "What is the main idea?", a: "A frog changes as it grows.", o: ["A frog changes as it grows.", "Frogs are always green.", "Ponds are very deep."] },
      ],
    },
    {
      t: "The Lemonade Stand", pic: "🍋🥤⚽", g: 3,
      s: ["Jada and Omar wanted to buy a new soccer ball.", "The ball cost ten dollars, but they only had four.", "\"Let's sell lemonade!\" said Jada.", "Omar made a colorful sign, and Jada squeezed the lemons.", "At first, nobody stopped.", "Then Omar had an idea: they moved the stand next to the park.", "Soon, thirsty soccer players lined up.", "By the end of the day, they had enough for the ball and two cookies."],
      q: [
        { q: "Why did they sell lemonade?", a: "to buy a soccer ball", o: ["to buy a soccer ball", "to buy lemons", "to clean the park"] },
        { q: "How much more money did they need at the start?", a: "six dollars", o: ["six dollars", "four dollars", "ten dollars"] },
        { type: "find", q: "Tap the sentence that tells how they solved their problem.", a: 5 },
        { q: "What is the lesson?", a: "Don't give up; try a new idea.", o: ["Don't give up; try a new idea.", "Lemonade is sour.", "Soccer is the best sport."] },
      ],
    },
    {
      t: "Ruby and the Big Storm", pic: "⛈️🐕💙", g: 3,
      s: ["Thunder rumbled, and Ruby's dog, Biscuit, hid under the bed.", "Biscuit was shaking.", "Ruby wanted to help, but she did not know how.", "She remembered that Biscuit loved his old blue blanket.", "She wrapped him in it and sat beside him on the floor.", "She hummed a soft song while the rain tapped on the roof.", "Slowly, Biscuit stopped shaking.", "When the storm passed, he licked Ruby's nose."],
      q: [
        { q: "Why did Biscuit hide?", a: "he was scared of the thunder", o: ["he was scared of the thunder", "he was playing a game", "he wanted a nap"] },
        { type: "find", q: "Tap the sentence that shows Biscuit was feeling better.", a: 6 },
        { type: "order", q: "Put the story in order.", steps: ["Biscuit hid under the bed.", "Ruby wrapped him in his blanket.", "Biscuit licked Ruby's nose."] },
        { q: "Which word describes Ruby?", a: "caring", o: ["caring", "bossy", "lazy"] },
      ],
    },
    /* ---------- more Grade 3 ---------- */
    {
      t: "Bats: Night Helpers", pic: "🦇🌙🍌", g: 4,
      s: ["Many people think bats are scary, but bats are actually helpful animals.", "Bats are the only mammals that can truly fly.", "Most bats sleep during the day, hanging upside down in caves or trees.", "At night, they come out to hunt.", "Many bats find food by echolocation: they make high squeaks and listen for the echoes that bounce back.", "One little brown bat can eat hundreds of mosquitoes in a single night.", "Other bats drink nectar from flowers and spread pollen, which helps new fruit grow.", "Without bats, we would have more pests and fewer bananas, mangoes, and peaches."],
      q: [
        { q: "What is the main idea?", a: "Bats are helpful animals.", o: ["Bats are helpful animals.", "Bats are scary.", "Bats only live in caves."] },
        { type: "find", q: "Tap the sentence that explains echolocation.", a: 4 },
        { q: "What makes bats different from other mammals?", a: "they can truly fly", o: ["they can truly fly", "they have fur", "they sleep"] },
        { q: "What does \"pests\" mean?", a: "animals that cause problems", o: ["animals that cause problems", "animals kept as pets", "kinds of fruit"] },
      ],
    },
    {
      t: "The Map in the Attic", pic: "🗺️🔦📦", g: 4,
      s: ["On a rainy Saturday, Theo and his cousin Mei explored Grandpa's dusty attic.", "Under a pile of old coats, Mei found a rolled-up paper tied with string.", "It was a hand-drawn map of Grandpa's backyard, with an X beside the oak tree.", "The cousins grabbed a shovel and ran outside as soon as the rain stopped.", "They counted ten steps from the oak tree and began to dig.", "Their shovel hit something hard: a rusty tin box.", "Inside were Grandpa's old marbles and a note that said, \"The best treasure is time with family.\"", "Grandpa laughed and taught them a marble game that afternoon."],
      q: [
        { type: "order", q: "Put the story in order.", steps: ["They explored the attic.", "Mei found a map.", "They dug by the oak tree.", "They found a tin box."] },
        { type: "find", q: "Tap the sentence that tells where the X was.", a: 2 },
        { q: "What was in the box?", a: "marbles and a note", o: ["marbles and a note", "gold coins", "a toy car"] },
        { q: "What is the theme of the story?", a: "Time with family is a treasure.", o: ["Time with family is a treasure.", "Attics are scary.", "Digging is hard work."] },
      ],
    },
    {
      t: "Plastic in the Ocean", pic: "🌊🐢♻️", g: 4,
      s: ["Every year, millions of pounds of plastic end up in the ocean.", "Some of it comes from bags, bottles, and straws that blow away or wash down storm drains.", "Plastic does not rot like food does; it breaks into tiny pieces that can last hundreds of years.", "Sea turtles sometimes mistake floating bags for jellyfish, their favorite food.", "Seabirds and fish can swallow small bits of plastic too.", "The good news is that everyone can help.", "We can use reusable bottles and bags, recycle, and pick up litter at the beach.", "Small actions, done by many people, make a big difference."],
      q: [
        { q: "Why do sea turtles eat plastic bags?", a: "the bags look like jellyfish", o: ["the bags look like jellyfish", "the bags taste good", "the bags are warm"] },
        { type: "find", q: "Tap the sentence that lists ways we can help.", a: 6 },
        { q: "What is the author's purpose?", a: "to explain a problem and how to help", o: ["to explain a problem and how to help", "to tell a funny story", "to sell bottles"] },
        { q: "What does \"reusable\" mean?", a: "can be used again", o: ["can be used again", "very small", "made of glass"] },
      ],
    },
  );
})(window.BP);
