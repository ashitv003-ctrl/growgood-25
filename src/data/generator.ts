import { Lesson } from '../types';

// Let's define the 11 core categories with vibrant visual designs
export const LESSON_CATEGORIES = [
  { id: 'math', label: 'Math Adventures', icon: 'Calculator', color: 'bg-amber-100 text-amber-700', border: 'border-amber-200', tint: 'amber' },
  { id: 'science', label: 'Science Explorers', icon: 'Atom', color: 'bg-emerald-100 text-emerald-700', border: 'border-emerald-200', tint: 'emerald' },
  { id: 'reading', label: 'Reading Quests', icon: 'BookOpen', color: 'bg-indigo-100 text-indigo-700', border: 'border-indigo-200', tint: 'indigo' },
  { id: 'creative', label: 'Creative Art & Music', icon: 'Palette', color: 'bg-rose-100 text-rose-700', border: 'border-rose-200', tint: 'rose' },
  { id: 'coding', label: 'Coding Sparks', icon: 'Code', color: 'bg-violet-100 text-violet-700', border: 'border-violet-200', tint: 'violet' },
  { id: 'sports', label: 'Sports & Energy', icon: 'Trophy', color: 'bg-orange-100 text-orange-700', border: 'border-orange-200', tint: 'orange' },
  { id: 'nature', label: 'Nature Seekers', icon: 'Leaf', color: 'bg-green-100 text-green-700', border: 'border-green-200', tint: 'green' },
  { id: 'space', label: 'Space Galaxies', icon: 'Rocket', color: 'bg-sky-100 text-sky-700', border: 'border-sky-200', tint: 'sky' },
  { id: 'animals', label: 'Animal Friends', icon: 'PawPrint', color: 'bg-teal-100 text-teal-700', border: 'border-teal-200', tint: 'teal' },
  { id: 'geography', label: 'Map & Geography', icon: 'Globe', color: 'bg-blue-100 text-blue-700', border: 'border-blue-200', tint: 'blue' },
  { id: 'lifeskills', label: 'Daily Life Skills', icon: 'ShieldCheck', color: 'bg-purple-100 text-purple-700', border: 'border-purple-200', tint: 'purple' }
] as const;

// Master animals used for companion quests
const QUIZ_ANIMALS = ["Penny the Penguin", "Zoomer the Lion", "Hoppy the Rabbit", "Bubbles the Dolphin", "Spike the Squirrel", "Coco the Monkey", "Bramble the Bear", "Pip the Puppy"];

// Generator settings
const AGE_GROUPS: ('3-5' | '6-8' | '9-10')[] = ['3-5', '6-8', '9-10'];

// Background gradients for each category
const GRADIENTS: Record<string, string> = {
  math: 'from-amber-400 to-orange-500',
  science: 'from-emerald-400 to-teal-500',
  reading: 'from-indigo-400 to-purple-600',
  creative: 'from-rose-400 to-pink-500',
  coding: 'from-violet-400 to-purple-600',
  sports: 'from-orange-400 to-red-500',
  nature: 'from-green-400 to-emerald-600',
  space: 'from-sky-400 to-indigo-600',
  animals: 'from-teal-400 to-cyan-600',
  geography: 'from-blue-400 to-indigo-600',
  lifeskills: 'from-purple-400 to-fuchsia-600'
};

const ICONS: Record<string, string> = {
  math: 'Calculator',
  science: 'Atom',
  reading: 'BookOpen',
  creative: 'Palette',
  coding: 'Code',
  sports: 'Trophy',
  nature: 'Leaf',
  space: 'Rocket',
  animals: 'PawPrint',
  geography: 'Globe',
  lifeskills: 'ShieldCheck'
};

// Generates 20 high quality lessons per category (total 200)
export function generateLessons(): Lesson[] {
  const list: Lesson[] = [];

  LESSON_CATEGORIES.forEach(cat => {
    let globalIndex = 0;

    // We distribute 20 lessons across 3 age groups:
    // Age '3-5': 7 lessons
    // Age '6-8': 7 lessons
    // Age '9-10': 6 lessons
    // Total = 20 lessons per category!
    AGE_GROUPS.forEach(ageGroup => {
      const lessonsCount = ageGroup === '9-10' ? 6 : 7;

      for (let i = 0; i < lessonsCount; i++) {
        globalIndex++;
        const id = `${cat.id}-${ageGroup.replace('-', '')}-${i + 1}`;
        const animal = QUIZ_ANIMALS[(i + globalIndex) % QUIZ_ANIMALS.length];
        
        let title = '';
        let description = '';
        let steps: any[] = [];
        let points = 100;
        let isPremium = (i + globalIndex) % 3 !== 0; // Some free, most premium

        // Duration of activities
        const dur = ageGroup === '3-5' ? '5 mins' : ageGroup === '6-8' ? '8 mins' : '12 mins';

        // Custom curriculum metadata based on index and category-age combo
        if (cat.id === 'math') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 140 : 180;
          if (ageGroup === '3-5') {
            const countTarget = 3 + i;
            title = `${animal}'s ${countTarget} Shiny Stars Trail`;
            description = `Help ${animal} count shiny stars in the sky and group them together up to ${countTarget}!`;
            steps = [
              {
                story: `Hello young explorer! Today we are visiting ${animal}. They are sitting in a soft grass field looking at a sky full of shiny gold stars! ${animal} wants to count them.`,
                fact: "Counting is a warm superpower. It helps you share berries, socks, and toys equally!"
              },
              {
                question: `If ${animal} points to ${countTarget - 1} stars, and then 1 more pops up in a cloud, how many stars do we have now?`,
                options: [`${countTarget - 2} stars`, `${countTarget - 1} stars`, `${countTarget} stars`, `${countTarget + 1} stars`],
                answer: `${countTarget} stars`
              },
              {
                story: "Fascinating job! The sky lights up with glowing patterns because of your magnificent counting. Let's do one more warm puzzle!",
                fact: "Patterns are everywhere, like the black and yellow stripes of a busy honeybee!"
              },
              {
                question: `Look at this shape: Circle, Square, Circle, Square. What shape comes next in our starry trail?`,
                options: ["Circle", "Square", "Triangle", "Star"],
                answer: "Circle"
              }
            ];
          } else if (ageGroup === '6-8') {
            const baseVal = 5 + i * 2;
            const addVal = 3 + i;
            title = `Safari Expedition: Adding ${baseVal} + ${addVal}`;
            description = `Track desert gazelles with ${animal} and learn additions up to 50 with exciting jungle puzzles.`;
            steps = [
              {
                story: `Welcome to the Safari Wilderness! ${animal} has binoculars and is counting how many wild giraffes and zebras are playing near the river pond.`,
                fact: "Adding is just sliding two piles of blocks together into one big pile!"
              },
              {
                question: `We see exactly ${baseVal} striped zebras on the left bank and ${addVal} spotted giraffes on the right bank. How many animals are there in total?`,
                options: [`${baseVal + addVal - 2}`, `${baseVal + addVal}`, `${baseVal + addVal + 3}`],
                answer: `${baseVal + addVal}`
              },
              {
                story: "Splendid safari tracking! Those giraffes are waving their long necks to say thank you. Now, let's explore fractions with Chef Pepperoni's pies!",
                fact: "A quarter is when you cut one tasty pie into exactly 4 equal parts!"
              },
              {
                question: "If a pizza has 4 slices and you eat 1 slice, what fraction of the pizza is represented by that eaten slice?",
                options: ["1/4", "1/2", "3/4"],
                answer: "1/4"
              }
            ];
          } else {
            // 9-10
            const mulFactor = 5 + i;
            title = `Brain Benders: Grouping by ${mulFactor}s`;
            description = `Engage in advanced algebraic trails, fractional coordinates, and multiplication grids with ${animal}.`;
            steps = [
              {
                story: `Welcome, Tech Master! ${animal} is programming code blocks to categorize space junk. We are using grids to multiply elements.`,
                fact: "Multiplication is super-speed multiplication! 5 times 4 is just writing four 5s and adding them up!"
              },
              {
                question: `If there are 6 boxes, and each box contains precisely ${mulFactor} solar microchips, how many microchips are there in total? (6 x ${mulFactor})`,
                options: [`${6 * mulFactor - 5}`, `${6 * mulFactor}`, `${6 * mulFactor + 6}`],
                answer: `${6 * mulFactor}`
              },
              {
                story: "Code compiled successfully! Now, we need to balance a numeric equation to solve the reactor coordinate puzzle.",
                fact: "The word algebra comes from Arabic, meaning 'reunion of broken parts'!"
              },
              {
                question: "Let's find the secret variable: If 'Y - 4 = 12', what is the exact value of Y?",
                options: ["8", "16", "20"],
                answer: "16"
              }
            ];
          }
        } 

        else if (cat.id === 'science') {
          points = ageGroup === '3-5' ? 110 : ageGroup === '6-8' ? 150 : 190;
          if (ageGroup === '3-5') {
            title = `${animal}'s Bubble Lab: Float or Sink?`;
            description = `Splash water inside ${animal}'s laboratory to find which toys float on top and which sink down!`;
            steps = [
              {
                story: `Bubbles arise! ${animal} is standing beside a blue wooden bucket filled with fresh water. Let's drop different toys in to observe!`,
                fact: "Heavy metal keys sink down, but light yellow rubber ducks float happily on top!"
              },
              {
                question: `If we drop a light, hollow plastic ball into the water bucket, what will it do?`,
                options: ["It will float on top of the water", "It will sink straight to the bottom"],
                answer: "It will float on top of the water"
              },
              {
                story: "Superb science guessing! The ball stays light and stays top! Now, let's look at the five warm senses we use to explore.",
                fact: "Your tongue has tiny spots called taste buds that tell if an apple is sweet or salty!"
              },
              {
                question: `Which body organ do we use to hear ${animal}'s beautiful whistle song?`,
                options: ["Our eyes", "Our nose", "Our ears", "Our hands"],
                answer: "Our ears"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `The Secret World of Seed Growth`;
            description = `Learn how soil, water, and warm golden sunlight turn tiny seeds into giant trees with ${animal}.`;
            steps = [
              {
                story: `${animal} has just planted a shiny acorn seed in rich brown soil. To make it grow, we need to care for its daily needs.`,
                fact: "Plants drink mineral water through their roots and eat sunlight using their bright green leaves!"
              },
              {
                question: "What is the magical green process called when leaves turn warm sunlight into delicious natural plant food?",
                options: ["Photosynthesis", "Metamorphosis", "Eruption", "Respiration"],
                answer: "Photosynthesis"
              },
              {
                story: "Nature is amazing! Our seed has popped a small green leaf. Let's look at the three states of water in the clouds.",
                fact: "Ice is frozen solid water, steam is hot gas water, and rain is liquid water!"
              },
              {
                question: "When liquid water gets extremely, ice-cold inside a glacier, what does it turn into?",
                options: ["Steam vapor", "Solid ice", "Warm water"],
                answer: "Solid ice"
              }
            ];
          } else {
            title = `Volcanic Eruptions & Tectonic Plates`;
            description = `Deep dive beneath the Earth's crust with ${animal} to explore magma, rock pressure, and active volcanoes.`;
            steps = [
              {
                story: `Welcome to the Earth's Deep Core! ${animal} has deployed a heat-resistant probe to study the movement of subterranean tectonic plates.`,
                fact: "Geologists study tectonic plates, which slide and bump into each other, creating giant mountain ranges and seismic tremors!"
              },
              {
                question: "What is the boiling liquid rock called when it is still inside the Earth's mantle, before it flows out of a volcano?",
                options: ["Magma", "Lava", "Obsidian"],
                answer: "Magma"
              },
              {
                story: "Magma bursts out as lava! When it cools down, it solidifies into magnificent dark volcanic rock. Let's inspect atmospheric weather fronts next.",
                fact: "High atmospheric pressure usually brings crisp, sunny skies, while low pressure brings swirling storm rain!"
              },
              {
                question: "What weather instrument do meteorologists use to record atmospheric pressure?",
                options: ["Thermometer", "Barometer", "Anemometer"],
                answer: "Barometer"
              }
            ];
          }
        }

        else if (cat.id === 'reading') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 130 : 170;
          if (ageGroup === '3-5') {
            const letter = String.fromCharCode(65 + (i % 5));
            title = `The Alphabet Castle: Letter ${letter}`;
            description = `Help ${animal} unlock the castle gate of Galahad by matching letters and pronouncing sight words!`;
            steps = [
              {
                story: `Welcome Galahads! ${animal} has arrived outside the massive gates of the Alphabet Castle. Word sounds are the keys!`,
                fact: "Letters are blocks that pack together to make sight words, and words make beautiful stories!"
              },
              {
                question: `Look around! We see a giant, shiny, yellow 'SUN'. Which of these letters makes the 'S-S-S' sound at the start of 'SUN'?`,
                options: ["Letter B", "Letter M", "Letter S", "Letter P"],
                answer: "Letter S"
              },
              {
                story: "The castle drawbridge drops! Outstanding. Now Galahad wants us to find a cute rhyming word to feed his horse.",
                fact: "Rhymes are words that share the same happy sound pattern, like Cat, Hat, and Bat!"
              },
              {
                question: "Which of these words rhymes with 'DOG' and sits in a pond?",
                options: ["FROG", "CAT", "PIG", "COW"],
                answer: "FROG"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `Adjective Forest: Descriptive Secrets`;
            description = `Help ${animal} embellish short stories by capturing sparkling descriptive adjective keys hidden in the trees.`;
            steps = [
              {
                story: `You are walking in the Adjective Forest with ${animal}. We are writing a cozy storybook, but we need descriptive words to make it pop!`,
                fact: "Adjectives are descriptive words that turn 'a tiger' into 'a fluffy, bright orange, fast-bounding tiger'!"
              },
              {
                question: "In the sentence: 'The sleepy turtle crawled under a wet log', which word is an adjective describing the turtle?",
                options: ["sleepy", "turtle", "under", "crawled"],
                answer: "sleepy"
              },
              {
                story: "Super descriptive word choosing! The turtle is fast asleep. Let's seek synonyms to expand our vocabulary database.",
                fact: "A synonym is a word that means the same thing, like huge, giant, and massive!"
              },
              {
                question: "What is an excellent synonym for the word 'HAPPY'?",
                options: ["Cheerful", "Gloomy", "Tired", "Brave"],
                answer: "Cheerful"
              }
            ];
          } else {
            title = `Context Clues & Metaphor Hunt`;
            description = `Crack narrative mysteries with ${animal} by deducing complex compound words, prefixes, and active metaphors.`;
            steps = [
              {
                story: `Greetings, Literary Detective! ${animal} is analyzing an ancient medieval diary. Some pages are faded, so we must use context clues to find missing details.`,
                fact: "Context clues are hint elements in a sentence that reveal the meaning of difficult, unfamiliar words!"
              },
              {
                question: "Read this: 'The weather was so chilly that we could see our breath, so we decided to put on our thick parkas.' What is a 'parka'?",
                options: ["A type of swim shorts", "A heavy winter coat", "A cold beverage"],
                answer: "A heavy winter coat"
              },
              {
                story: "Brilliant deduction! The winter coat keeps us very warm. Let's finish the puzzle by identifying a metaphor in the diary.",
                fact: "A metaphor compares two unrelated things by stating one IS the other, like 'Your eyes are sparkly stars'!"
              },
              {
                question: "Which of these phrases is a METAPHOR representing bravery?",
                options: ["He fought like a lion in battle", "He is a lion in the face of fear", "He is very brave and strong"],
                answer: "He is a lion in the face of fear"
              }
            ];
          }
        }

        else if (cat.id === 'creative') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 140 : 180;
          if (ageGroup === '3-5') {
            title = `Rhythm Clapping Dojo with ${animal}`;
            description = `Clap your hands to visual beats, combine primary paints, and unleash colorful virtual wall murals.`;
            steps = [
              {
                story: `Welcome to the Dojo! ${animal} has two wooden clapping sticks. Tap, tap! Let's follow a beautiful pattern of music together.`,
                fact: "Rhythm is the happy heartbeat of a song! When you clap, you make a dance beat!"
              },
              {
                question: `Look on the djembe drum: Tap-Clap-Tap-Clap-Tap. What action comes next to keep the rhythm going?`,
                options: ["Tap", "Clap", "Sleep", "Jump"],
                answer: "Clap"
              },
              {
                story: "Marvelous clapping skills! Now, let's enter the painting workshop to mix some primary paint bottles together.",
                fact: "Mixing primary colors is like magic! Two colors blend to make an entirely brand new shade!"
              },
              {
                question: "If we mix Blue paint and Red paint together in our bucket, what secondary color will appear?",
                options: ["Orange", "Green", "Purple", "Pink"],
                answer: "Purple"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `The Instrument Ensemble Symphony`;
            description = `Discover orchestral woodwinds, brass systems, and percussion rhythms in our virtual music hall with ${animal}.`;
            steps = [
              {
                story: `You are the Maestro! ${animal} has handed you a gold conductor wand. Woodwinds, strings, and brass instruments are ready.`,
                fact: "Vibrations are the core of all sounds! String bows vibrate, and metal brass horns bend wind into tunes!"
              },
              {
                question: "Which of these classical instruments belongs to the Woodwind family and is played by blowing wind across a keys flute?",
                options: ["Violin", "Flute", "Snare Drum", "Trumpet"],
                answer: "Flute"
              },
              {
                story: "Perfect pitch! The flute sings a sweet high-frequency song. Let's investigate visual storytelling by folding origami paper next.",
                fact: "Origami is the traditional Japanese art of folding a flat square sheet of paper into structural animals!"
              },
              {
                question: "What animal can we make by folding paper corners inwards and drawing eyes on the pointy wings?",
                options: ["Paper crane bird", "Paper submarine", "Paper rocketship"],
                answer: "Paper crane bird"
              }
            ];
          } else {
            title = `Lateral Thinking & Creative Inventions`;
            description = `Brainstorm physical inventions, draft architectural blueprints, and solve mind-bending lateral riddles with ${animal}.`;
            steps = [
              {
                story: `Welcome, Young Inventor! ${animal} is drafting a blueprint for a trash-collecting marine drone. We are using lateral thinking.`,
                fact: "Lateral thinking means solving deep, tricky problems by looking at them from unexpected directions instead of direct routes!"
              },
              {
                question: "Solve this riddle: 'What has a face and two hands, but has no arms, legs, or body?'",
                options: ["A mirror", "A clock", "A shadow", "A robot"],
                answer: "A clock"
              },
              {
                story: "Clock is correct! Amazing logical reasoning. Now, let's explore optical illusions and how colors interact in balanced canvases.",
                fact: "Complementary colors sit directly opposite each other on the color wheel, like blue and bright orange, making both look super vivid!"
              },
              {
                question: "Which of these is the complementary color of Red, which makes red letters pop out brilliantly?",
                options: ["Yellow", "Orange", "Green", "Purple"],
                answer: "Green"
              }
            ];
          }
        }

        else if (cat.id === 'sports') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 130 : 175;
          if (ageGroup === '3-5') {
            title = `Animal Hop-Scotch & Stretching`;
            description = `Hop like a rabbit, balance on one soft foot, and stretch arms high into the clouds with ${animal}!`;
            steps = [
              {
                story: `Let's move your body! ${animal} is wearing a bright red sweatband. We are doing a warm-up sequence to wake up our leg muscles!`,
                fact: "Moving your body daily sends fresh oxygen to your brain, making you twice as smart and happy!"
              },
              {
                question: `To hop like a speedy rabbit, which body muscles are we using to push ourselves off the floor grid?`,
                options: ["Our tummy muscles", "Our strong leg muscles", "Our ears", "Our nose"],
                answer: "Our strong leg muscles"
              },
              {
                story: "Sensational jumps! Your heart is beating a little faster now. Let's do a relaxing tree stretch to calm down.",
                fact: "Stretching makes your joints flexible, like a long, bendy palm leaf in the wind!"
              },
              {
                question: "Take a deep breath and stretch your hands up as high as you can. What are you reaching for in this stretch?",
                options: ["The floor", "The sky and clouds", "Your shoes"],
                answer: "The sky and clouds"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `Soccer Passing Angles & Rules`;
            description = `Learn how coordinates, passing angles, and soccer goals connect physics with physical game fields with ${animal}.`;
            steps = [
              {
                story: `Welcome to the Soccer Pitch! ${animal} is setting up yellow training cones. We are learning how passing angles help teamwork.`,
                fact: " টিমওয়ার্ক (Teamwork) ensures that everyone works together to score goals and cheer on friends!"
              },
              {
                question: "If you want to pass the ball directly to a teammate on your right side, what direction should your foot strike the ball?",
                options: ["Straight backward", "At a angled side pass", "Straight up in the sky"],
                answer: "At a angled side pass"
              },
              {
                story: "Perfect pass! Straight to their shoes. Now, let's discover safety measures when riding our favorite bicycles.",
                fact: "Wearing a well-fitting helmet protects your head and brain during fun road bike adventures!"
              },
              {
                question: "Before crossing an active road with your bicycle, what must you always do at the pedestrian crossing?",
                options: ["Ride as fast as you can", "Stop, look left, right, and listen for cars", "Close your eyes"],
                answer: "Stop, look left, right, and listen for cars"
              }
            ];
          } else {
            title = `Aerobic Heart Rates & Nutrition Energy`;
            description = `Measure your active cardiovascular heartbeats, design nutritious meal power-ups, and balance exercises with ${animal}.`;
            steps = [
              {
                story: `Welcome, Senior Athletic Trainer! ${animal} is reviewing heart rate telemetry logs after a jogging sprint.`,
                fact: "Your heart is a strong muscle that pumps blood faster during sprint exercises to feed oxygen to active leg muscles!"
              },
              {
                question: "What is your heart rate called when you are resting quietly, reading a book or sleeping?",
                options: ["Resting Heart Rate", "Maximum Sprint Rate", "Active Echo Rate"],
                answer: "Resting Heart Rate"
              },
              {
                story: "Exactly! Your heart is beating calm and low. Let's coordinate healthy nutrition foods that act as premium battery fuels.",
                fact: "Carbohydrates from oats, whole wheat and sweet bananas provide slow, long-lasting energy for outdoor trail runs!"
              },
              {
                question: "Which of these food groups is essential for repairing athletic muscles after heavy climbing exercises?",
                options: ["Sugary carbonated sodas", "Proteins (like eggs, nuts, and fish)", "Refined sweet candies"],
                answer: "Proteins (like eggs, nuts, and fish)"
              }
            ];
          }
        }

        else if (cat.id === 'nature') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 140 : 185;
          if (ageGroup === '3-5') {
            title = `Forest Garden: Finding Textures`;
            description = `Touch soft pine bark, listen to rain puddle splatters, and plant tiny seeds with ${animal} in the garden.`;
            steps = [
              {
                story: `Welcome to the Sensory Garden! ${animal} wants to feel the different sensations in nature. Trees and soil have beautiful touch patterns!`,
                fact: "Some leaves are fuzzy and soft like teddy bears, while pine cones can feel bumpy and prickle!"
              },
              {
                question: "If we touch the trunk of an old, giant oak tree in the forest, how does the bark texture feel?",
                options: ["Extremely soft and smooth", "Rough and bumpy", "Sticky like grape jelly"],
                answer: "Rough and bumpy"
              },
              {
                story: "Superb sensory discovery! You are a nature expert. Next, let's find out how the rain puddle cycle feeds the garden.",
                fact: "Clouds gather rain droplets and drop them down to give clean drinking water to flowers and grass!"
              },
              {
                question: "What beautiful colorful arc appears in the sky after a rainstorm when sunlight shines through the water droplets?",
                options: ["A flying saucer", "A colorful rainbow", "A bright lightning bolt"],
                answer: "A colorful rainbow"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `The Busy Honeybee Pollination Quest`;
            description = `Fly from pollen flower gardens to cozy hives to explore how bees, trees, and insect lifecycles work with ${animal}.`;
            steps = [
              {
                story: `Bzzz! You have wings! ${animal} is watching bees fly from red tulips to yellow dandelions to gather sugary nectar.`,
                fact: "Bees carry yellow dust called pollen from flower to flower, which helps plants grow new fruits and delicious berries!"
              },
              {
                question: "What is this crucial ecological process called when bees spread pollen, helping flowers multiply and make fruits?",
                options: ["Pollination", "Photosynthesis", "Metamorphosis", "Epitrophy"],
                answer: "Pollination"
              },
              {
                story: "Yes! Without busy bees, we would have no delicious apples, pumpkins, or watermelons. Let's see how bugs change shapes.",
                fact: "A crawling caterpillar weaves a cozy cocoon shell called a chrysalis, then awakens as a beautiful flying butterfly!"
              },
              {
                question: "What is the scientific name for this incredible shape-shifting journey from caterpillar to butterfly?",
                options: ["Metamorphosis", "Gravity fall", "Ecosystem drift"],
                answer: "Metamorphosis"
              }
            ];
          } else {
            title = `Symbiotic Ecosystems & Forest Overstory`;
            description = `Explore wildlife canopies, air-filtering forests, and deep desert desert adaptation with ${animal}.`;
            steps = [
              {
                story: `Welcome, Senior Ecologist! ${animal} has set up an air-monitoring system in the ancient Redwood Forest. We are tracking gas exchanges.`,
                fact: "Redwood trees absorb massive clouds of carbon dioxide and release fresh, pure oxygen for animals and humans to breathe!"
              },
              {
                question: "What are the specialized microscopic pores on the underside of green leaves that breathe carbon dioxide called?",
                options: ["Stomata", "Chloroplasts", "Mycelium", "Root hairs"],
                answer: "Stomata"
              },
              {
                story: "Correct scientific term! Stomata open and breathe. Now, let's inspect the symbiotic networking beneath the forest floor.",
                fact: "Mycelium is a massive underground web of fungal threads that allows different forest trees to communicate and share nutrient assets!"
              },
              {
                question: "What is this underground network often jokingly referred to by forest ecologists?",
                options: ["The Wood Wide Web", "The Earth internet cable", "The Spore Matrix"],
                answer: "The Wood Wide Web"
              }
            ];
          }
        }

        else if (cat.id === 'space') {
          points = ageGroup === '3-5' ? 110 : ageGroup === '6-8' ? 150 : 200;
          if (ageGroup === '3-5') {
            title = `Blasting Off: Counting Rocket Launch!`;
            description = `Put on a shiny silver helmet, countdown 5-4-3-2-1, and meet the shiny moon and stars with ${animal}.`;
            steps = [
              {
                story: `Bleep-bloop! Grab your flight suit! ${animal} is typing codes on the space rocket console. The booster engines are heating up!`,
                fact: "Rockets need heavy engines to push them straight up into the sky and break past gravity clouds!"
              },
              {
                question: `Let's help ${animal} complete the launch countdown: '5, 4, 3, 2...' What space number drops next?`,
                options: ["Number 0", "Number 1", "Number 6", "Number 3"],
                answer: "Number 1"
              },
              {
                story: "BLAST OFF! We are floating in weightless space! Astronauts can bounce and float around because there is no gravity.",
                fact: "The moon doesn't shine its own light, it just reflects the bright yellow sunbeams like a big space mirror!"
              },
              {
                question: "Look at the night sky! Sometimes the moon looks like a thin crescent banana, and sometimes it looks like a round white circle. What shape is a FULL moon?",
                options: ["A square", "A triangle", "A circle"],
                answer: "A circle"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `The Great Solar System Planet Tour`;
            description = `Sail across solar orbits, examine hot Mars, and navigate asteroid ice rings with ${animal}.`;
            steps = [
              {
                story: `Welcome aboard the Solar Cruiser! ${animal} has dialed the telescope coordinates. We are looking at the planets orbiting the Sun.`,
                fact: "There are exactly eight majestic planets in our Solar System, and they all orbit clockwise around our giant star, the Sun!"
              },
              {
                question: "Which of these neighbor planets is known as the 'Red Planet' because of its dusty, rusty red volcanic soil?",
                options: ["Venus", "Earth", "Mars", "Neptune"],
                answer: "Mars"
              },
              {
                story: "Perfect planetary navigation! Mars is beautiful. Now, let's look at the outer gas giants. Saturn is wearing icy rings!",
                fact: "Saturn's beautiful rings are NOT solid! They are made of billions of sparkly pieces of ice, moon rocks, and space dust!"
              },
              {
                question: "Which solar system gas giant is famous for being the largest planet of all, easily holding 1,300 Earths inside?",
                options: ["Jupiter", "Saturn", "Uranus"],
                answer: "Jupiter"
              }
            ];
          } else {
            title = `Galaxies, Supernovas & Kepler Exoplanets`;
            description = `Investigate stellar lifecycle collapses, spiral galaxy structures, and distant habitable exoplanets with ${animal}.`;
            steps = [
              {
                story: `Welcome, Senior Astrophysicist! ${animal} has activated the Hubble Space Database. We are tracking the lifecycle of star collapses.`,
                fact: "When a supermassive star runs out of fuel, it collapses under its own gravity, creating a spectacular galactic explosion called a Supernova!"
              },
              {
                question: "What dense gravity sink is formed if the dying star's leftover core is enormously heavy, letting nothing, not even light, escape?",
                options: ["A Nebula cloud", "A Black Hole", "A Red Giant star", "A Pulsar"],
                answer: "A Black Hole"
              },
              {
                story: "Astounding astrophysics work! The black hole has immense gravity. Let's redirect our satellite sensors to scan Kepler exoplanets.",
                fact: "An exoplanet is a planet that orbits a distant star outside our solar system, sometimes in the habitable 'Goldilocks' zone!"
              },
              {
                question: "What physical metric makes the 'Goldilocks' zone perfect for the potential of living carbon organisms?",
                options: ["It is extremely close to the star", "It is just the right distance for liquid water to exist", "It has zero light and gravity"],
                answer: "It is just the right distance for liquid water to exist"
              }
            ];
          }
        }

        else if (cat.id === 'animals') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 130 : 170;
          if (ageGroup === '3-5') {
            title = `Meeting Fuzzy Panda & Tail Wags`;
            description = `Feed virtual bamboo stalks, inspect puppy prints, and splash dolphins under the sea with ${animal}.`;
            steps = [
              {
                story: `Splish splash! Today we are meeting a fuzzy giant panda. She is cozy and hungry. ${animal} has brought green stalks of bamboo!`,
                fact: "Pandas spend almost 12 hours every single day chewing crunchy bamboo because it makes their tummy feel very warm!"
              },
              {
                question: "What color is the soft fur of our beautiful giant panda friend?",
                options: ["Bright Pink", "Black and White stripes", "Pure Blue"],
                answer: "Black and White stripes"
              },
              {
                story: "Wonderful panda feeding! The panda gives you a warm hug. Next, let's dive underwater to visit Bubbles the Dolphin.",
                fact: "Dolphins are not fish, they are mammals! They need to swim to the surface and breathe fresh air using a blowhole on their heads!"
              },
              {
                question: "How do ocean fish breathe underwater without blowholes, unlike dolphins?",
                options: ["Using their gills", "Using their fluffy ears", "Using snorkels"],
                answer: "Using their gills"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `Cheetah Velocity & Butterfly Lifecycles`;
            description = `Map speeds of mammalian sprinting, track beaver construction dams, and insect lifecycles with ${animal}.`;
            steps = [
              {
                story: `Sprint! We are standing on the grasslands track with ${animal}. A beautiful wild cheetah is stretching its fast legs.`,
                fact: "Cheetahs are the fastest land mammals on Earth, reaching speeds of 70 miles per hour in just three quick running bounds!"
              },
              {
                question: "What physical body adaptation keeps a running cheetah balanced and stable while turning fast corners at high speeds?",
                options: ["Its long sports tail", "Its whiskers", "Its floppy ears"],
                answer: "Its long sports tail"
              },
              {
                story: "Incredible velocity! Now, let's hike to the river woods to visit the local beaver family engineering a water dam.",
                fact: "Beavers use their razor-sharp front teeth to chew tree logs, building giant dome dams that protect them from wild animals!"
              },
              {
                question: "What shape do beavers utilize to construct their river homes, keeping water from flooding inside?",
                options: ["Cozy log dome lodge", "Tall sky tower", "Hollow underground tube"],
                answer: "Cozy log dome lodge"
              }
            ];
          } else {
            title = `Symbiotic Adaptations & Echolocation`;
            description = `Explore bat echolocation sensors, marine animal symbiosis, and reptile thermoregulation with ${animal}.`;
            steps = [
              {
                story: `Welcome, Senior Zoologist! ${animal} has equipped research microphone sensors inside a dark limestone cavern. We are listening to acoustic frequencies.`,
                fact: "Bats navigate pitch-black caves by emitting high-frequency clicks and listening to the returning echoes, a process called Echolocation!"
              },
              {
                question: "Which of these ocean mammals also uses advanced echolocation clicks to hunt and communicate in deep water?",
                options: ["Great Blue Whales", "Orcas and Bottlenose Dolphins", "Reef Sharks"],
                answer: "Orcas and Bottlenose Dolphins"
              },
              {
                story: "Correct acoustic science! Dolphins and bats are master sound sensors. Let's examine cold-blooded reptile thermoregulation.",
                fact: "Ectothermic reptiles cannot generate their own body heat, so they must bask on warm sunlit rocks to heat their skeletal systems!"
              },
              {
                question: "What is the common term used to specify animals that rely on warm, external environments to regulate body temperature?",
                options: ["Warm-blooded", "Cold-blooded", "Bioluminescent"],
                answer: "Cold-blooded"
              }
            ];
          }
        }

        else if (cat.id === 'geography') {
          points = ageGroup === '3-5' ? 100 : ageGroup === '6-8' ? 140 : 180;
          if (ageGroup === '3-5') {
            title = `${animal}'s Treasure Sandbox Map`;
            description = `Create sandbox landmarks, explore mountains, and trace winding rivers on the global map.`;
            steps = [
              {
                story: `Welcome, little Geographer! ${animal} has opened a sandbox map. We are drawing mountains, blue oceans, and cozy homes!`,
                fact: "A map is a beautiful, flat drawing that shows where rivers, houses, and green parks sit!"
              },
              {
                question: `Look on our sandbox map! There is a high, rocky landform peaking up into the sky clouds. What is this landmark called?`,
                options: ["A wide ocean", "A high mountain", "A flat sandbox garden"],
                answer: "A high mountain"
              },
              {
                story: "Excellent map reading! We have successfully climbed the sandbox mountain. Now, let's cross the wide blue ocean.",
                fact: "Oceans are massive, deep bodies of salty water that cover more than half of our planet Earth!"
              },
              {
                question: "What color is our planet Earth usually represented as on a globe because of all the oceans?",
                options: ["Vibrant Pink", "Deep Blue", "Bright Yellow"],
                answer: "Deep Blue"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `The Seven Continents & Compass Quest`;
            description = `Navigate the physical world globe, identify major rainforests, and master compass directions with ${animal}.`;
            steps = [
              {
                story: `Welcome aboard! ${animal} has spun the giant classroom globe. We are pointing to the massive landmasses we call Continents.`,
                fact: "There are exactly seven major continents on Earth, with Asia being the largest and Antarctica being the coldest!"
              },
              {
                question: "If you look at a compass rose, what direction arrow is pointing straight up towards the North Pole?",
                options: ["North", "South", "East", "West"],
                answer: "North"
              },
              {
                story: "True geographical direction! North leads to polar bears. Let's find out about dense rainforests near the equator.",
                fact: "The Amazon Rainforest is so giant and green that it produces 20% of the Earth's fresh oxygen supply!"
              },
              {
                question: "On which continent is the spectacular Amazon Rainforest located?",
                options: ["Africa", "South America", "Europe", "Australia"],
                answer: "South America"
              }
            ];
          } else {
            title = `Tectonic Rifts, Latitudes & Timezones`;
            description = `Master global tectonic plate coordinates, timezone offsets, and topographical reading with ${animal}.`;
            steps = [
              {
                story: `Greetings, Senior Cartographer! ${animal} has loaded high-resolution GPS coordinates onto the flat layout system.`,
                fact: "Latitude lines run horizontally parallel around the globe, while longitude meridians run vertically from North to South Poles!"
              },
              {
                question: "What is the primary latitude line at 0 degrees that splits the Earth into Northern and Southern Hemispheres?",
                options: ["The Prime Meridian", "The Tropic of Cancer", "The Equator"],
                answer: "The Equator"
              },
              {
                story: "Correct coordinate grid plotting! The Equator is warm and sunny. Let's look at relative timezones and tectonic plate boundaries.",
                fact: "Tectonic plates float on the hot mantle, and boundaries can create deep oceanic trenches, like the Mariana Trench!"
              },
              {
                question: "What is the deepest known location on Earth, plunging almost 36,000 feet down in the Western Pacific?",
                options: ["The Grand Canyon", "The Mariana Trench", "The Bengal basin"],
                answer: "The Mariana Trench"
              }
            ];
          }
        }

        else if (cat.id === 'lifeskills') {
          // lifeskills
          points = ageGroup === '3-5' ? 110 : ageGroup === '6-8' ? 140 : 190;
          if (ageGroup === '3-5') {
            title = `Sparkly Teeth Brushing & Washing Hands`;
            description = `Help ${animal} clean hands with warm soapy bubbles and brush every single tooth to look bright and happy!`;
            steps = [
              {
                story: `Bubble scrub! ${animal} is standing in front of the classroom sink. We have a green bar of soap and warm running water!`,
                fact: "Washing your hands with soap removes tiny invisible bugs called germs, keeping your tummy happy and strong!"
              },
              {
                question: `For how long should we happily scrub and sing our hand-washing song to wash away all the silly germs?`,
                options: ["Just 2 seconds", "At least 20 seconds", "One full hour"],
                answer: "At least 20 seconds"
              },
              {
                story: "Pristine clean claws! They smell like sweet strawberries. Now, Galahad the Tutor wants us to brush our teeth.",
                fact: "Brushing your white teeth twice a day keeps your smile sparkles bright and your breath smelling super fresh!"
              },
              {
                question: "What active wizard tool do we put a small drop of mint paste on to sweep our teeth clean?",
                options: ["A shiny hairbrush", "A soft toothbrush", "A paint roller"],
                answer: "A soft toothbrush"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `Road Crossing Safety & Green Recycling`;
            description = `Explore pedestrian navigation rules, pocket money budgeting, and green recycling bins with ${animal}.`;
            steps = [
              {
                story: `Stay alert! You and ${animal} are heading to the local library. We need to cross a busy road with striped pedestrian markings.`,
                fact: "Pedestrian crosswalks are marked with stripes, often called Zebra Crossings, indicating where cars must slow down!"
              },
              {
                question: "Before stepping onto the pedestrian crosswalk to walk across, what is the absolute layout safety sequence?",
                options: ["Run as fast as you can without looking", "Stop, look left, look right, look left again, and listen for vehicle sounds", "Check your phone screen"],
                answer: "Stop, look left, look right, look left again, and listen for vehicle sounds"
              },
              {
                story: "Super safe road crossing! Now, let's separate waste envelopes in the green and blue recycling bins back at home.",
                fact: "Recycling turns old milk cartons, plastic jugs and newspapers into clean cardboard boxes instead of piling waste up!"
              },
              {
                question: "In which recycling bin should you place empty, clean aluminum soda cans and cardboard boxes to save trees?",
                options: ["The organic food scraps compost bin", "The designated paper and metal recycling bin", "The general trash backyard dump"],
                answer: "The designated paper and metal recycling bin"
              }
            ];
          } else {
            title = `First Aid Bandaging & Digital Wellness`;
            description = `Learn minor wound antiseptic care, basic home safety, digital screen limits, and daily budgets with ${animal}.`;
            steps = [
              {
                story: `Welcome, Smart House Marshal! ${animal} was running in the backyard, tripped on a branch, and scraped his arm. We need to apply basic first aid.`,
                fact: "First aid prevents minor scrapes from getting irritated by cleansing them and applying a clean sterile bandage barrier!"
              },
              {
                question: "Before placing a sticky bandage over ${animal}'s minor arm scrape, what must you do first?",
                options: ["Squeeze the scrape as hard as you can", "Wash the area gently with clean soapy water or aseptic wipes", "Apply deep oil paint"],
                answer: "Wash the area gently with clean soapy water or aseptic wipes"
              },
              {
                story: "Perfect wound dressing! ${animal}'s arm is healing cleanly under a star bandage. Now, let's review digital wellbeing.",
                fact: "Giving your eyes a regular screen break every 20 minutes by looking 20 feet away helps keep your eyesight strong and healthy!"
              },
              {
                question: "What is this relaxing eyesight safety practice commonly recommended by doctors around the globe?",
                options: ["The 20-20-20 rule", "The Screen Lock-out law", "The Dark Lens protocol"],
                answer: "The 20-20-20 rule"
              }
            ];
          }
        }

        else {
          // coding
          points = ageGroup === '3-5' ? 120 : ageGroup === '6-8' ? 150 : 200;
          if (ageGroup === '3-5') {
            title = `${animal}'s Puzzle Path Robot`;
            description = `Guide a cute toy robot step-by-step through a colorful brick maze with simple arrows.`;
            steps = [
              {
                story: `Pip the Robot needs to get to the puppy snack! ${animal} has a controller card. To make Pip move forward, we use a blue UP arrow!`,
                fact: "Programs are just orders we give to computer robots in the perfect order, step-by-step!"
              },
              {
                question: `If Pip needs to go forward 2 steps and then turn right, what is the sequence of cards we need?`,
                options: ["Forward, Turn Right, Forward", "Forward, Forward, Turn Right", "Turn Right, Forward, Forward"],
                answer: "Forward, Forward, Turn Right"
              },
              {
                story: "Beep boop! Success! The little puppy robot dances and wiggles its metal tail. You are a super programmer!",
                fact: "Programmers are creative problem solvers who teach computers how to play fun games with us!"
              },
              {
                question: "Wait, a loop is a special card that repeats an action. If we want to move Forward 4 times, can we use a 'Repeat 4 times: [Forward]' loop?",
                options: ["Yes, loops save time and energy!", "No, robots do not like loops", "Maybe, if the sun is sparkling"],
                answer: "Yes, loops save time and energy!"
              }
            ];
          } else if (ageGroup === '6-8') {
            title = `Looping Sparks with Robo-Puppy`;
            description = `Code blocks for repetitive actions to make a cute companion puppy complete gymnastics loops.`;
            steps = [
              {
                story: `Welcome to the Robot Gym! ${animal} wants Robo-Puppy to do 3 backflips. In coding, writing 'Backflip' three times is a bit long!`,
                fact: "Loops help programmers run the same block of code multiple times without rewriting it again!"
              },
              {
                question: "What code block block does Robo-Puppy need to perform 3 exciting backflips smoothly?",
                options: ["Repeat 3 times: [Backflip]", "If ground is soft: [Backflip]", "Wait 3 seconds"],
                answer: "Repeat 3 times: [Backflip]"
              },
              {
                story: "Robo-Puppy executes a dazzling triple-flip in mid-air! Lights flash blue. Let's explore Conditional logic next.",
                fact: "An 'If statement' checks a condition, like 'if it is raining' then 'open your umbrella'!"
              },
              {
                question: "If we write: IF (button is pressed) { turn on light }. What happens when we press the button?",
                options: ["The light turns on!", "Nothing at all", "The light turns purple"],
                answer: "The light turns on!"
              }
            ];
          } else {
            title = `Syntax Academy: Variables & Bug Hunting`;
            description = `Master variable stores, debug simple broken loops, and write smart algorithms with ${animal}.`;
            steps = [
              {
                story: `Welcome, Software Engineer! ${animal} has a digital store. We need to save the number of shiny emeralds we collect in a place called a Variable.`,
                fact: "A Variable is like a labeled cardboard storage container that holds data, like age, names, or scores, which can change!"
              },
              {
                question: "If we set our variable 'emeralds = 10', and then we find 5 more emeralds and code 'emeralds = emeralds + 5', what is the value of 'emeralds' now?",
                options: ["10", "15", "5"],
                answer: "15"
              },
              {
                story: "Perfect memory allocation! Our emerald score variable is updated to 15. Now, we have a broken loop in our machine that is causing a bug!",
                fact: "Debugging refers to finding and removing small mistakes or 'bugs' in your computer instructions!"
              },
              {
                question: "Our robot program is stuck repeating 'Beep' forever because we forgot to tell the loop when to stop! What is this type of bug called?",
                options: ["An infinite loop bug", "An invisible lizard bug", "An optional variable"],
                answer: "An infinite loop bug"
              }
            ];
          }
        }

        const generatedLesson: Lesson = {
          id,
          title,
          description,
          category: cat.id,
          ageRange: ageGroup,
          duration: dur,
          points,
          isPremium,
          thumbnailColor: `bg-gradient-to-br ${GRADIENTS[cat.id]}`,
          iconName: ICONS[cat.id],
          content: {
            type: 'quiz',
            steps
          }
        };

        list.push(generatedLesson);
      }
    });
  });

  return list;
}
