// The word bank for Vowel Thief: 100 common English words, each with a short
// clue and a category. Every word is 4 to 9 letters long and carries at least
// two vowels, so every round has something to steal and something to restore.
// Words are the game's own content, written for this game, not copied from
// any other word game or word list.
/** One stealable word: the answer, its clue, and its category. */
export const WORDS = [
  // ---- ANIMALS ----
  { word: 'TIGER', clue: 'Striped big cat that hunts alone', category: 'ANIMAL' },
  { word: 'PANDA', clue: 'Bamboo-eating bear in black and white', category: 'ANIMAL' },
  { word: 'EAGLE', clue: 'Bird of prey with a hooked beak', category: 'ANIMAL' },
  { word: 'WHALE', clue: 'Giant sea mammal that sings and spouts water', category: 'ANIMAL' },
  { word: 'ZEBRA', clue: 'Horse in black-and-white stripes', category: 'ANIMAL' },
  { word: 'MONKEY', clue: 'Tree-swinging primate with a tail', category: 'ANIMAL' },
  { word: 'GIRAFFE', clue: 'Tallest land animal, long neck', category: 'ANIMAL' },
  { word: 'PENGUIN', clue: 'Flightless bird that waddles on ice', category: 'ANIMAL' },
  { word: 'DOLPHIN', clue: 'Clever sea mammal that clicks and leaps', category: 'ANIMAL' },
  { word: 'OCTOPUS', clue: 'Eight-armed sea creature, squirts ink', category: 'ANIMAL' },
  { word: 'COYOTE', clue: 'Wild desert dog that howls at night', category: 'ANIMAL' },
  { word: 'BUFFALO', clue: 'Huge horned grazer of the plains', category: 'ANIMAL' },
  { word: 'LEOPARD', clue: 'Spotted cat that naps in trees', category: 'ANIMAL' },
  { word: 'FALCON', clue: 'Fastest bird, dives like a dart', category: 'ANIMAL' },
  { word: 'JAGUAR', clue: 'Spotted jungle cat of the Americas', category: 'ANIMAL' },
  { word: 'BEAVER', clue: 'Dam-building rodent with a flat tail', category: 'ANIMAL' },
  { word: 'COBRA', clue: 'Hooded snake with a deadly bite', category: 'ANIMAL' },
  { word: 'OTTER', clue: 'Playful river swimmer that slides', category: 'ANIMAL' },
  { word: 'MOOSE', clue: 'Giant deer with wide flat antlers', category: 'ANIMAL' },
  { word: 'BADGER', clue: 'Burrowing mammal with a striped face', category: 'ANIMAL' },
  // ---- FOOD ----
  { word: 'PIZZA', clue: 'Flat bread with cheese and toppings', category: 'FOOD' },
  { word: 'BURGER', clue: 'Beef patty in a bun, hold the fries', category: 'FOOD' },
  { word: 'CHEESE', clue: 'Made from milk, melts on toast', category: 'FOOD' },
  { word: 'BANANA', clue: 'Yellow fruit monkeys love to peel', category: 'FOOD' },
  { word: 'ORANGE', clue: 'Round citrus fruit, also a colour', category: 'FOOD' },
  { word: 'POTATO', clue: 'Underground tuber, fried as chips', category: 'FOOD' },
  { word: 'CARROT', clue: 'Orange root rabbits crunch', category: 'FOOD' },
  { word: 'COFFEE', clue: 'Hot dark drink that wakes you up', category: 'FOOD' },
  { word: 'HONEY', clue: 'Sweet gold made by bees', category: 'FOOD' },
  { word: 'BUTTER', clue: 'Spread it on warm bread', category: 'FOOD' },
  { word: 'PASTA', clue: 'Noodles, spaghetti and friends', category: 'FOOD' },
  { word: 'SALMON', clue: 'Pink fish that swims upstream', category: 'FOOD' },
  { word: 'PEANUT', clue: 'Nut in a shell, buttered on toast', category: 'FOOD' },
  { word: 'MANGO', clue: 'Sweet tropical fruit, orange inside', category: 'FOOD' },
  { word: 'LEMON', clue: 'Sour yellow citrus for lemonade', category: 'FOOD' },
  { word: 'MELON', clue: 'Big juicy summer fruit', category: 'FOOD' },
  { word: 'BREAD', clue: 'Baked daily, best warm from the oven', category: 'FOOD' },
  { word: 'SUGAR', clue: 'Sweet crystals for tea and cakes', category: 'FOOD' },
  { word: 'ONION', clue: 'Makes you cry when you chop it', category: 'FOOD' },
  { word: 'GARLIC', clue: 'Pungent bulb that keeps vampires away', category: 'FOOD' },
  // ---- PLACES ----
  { word: 'DESERT', clue: 'Dry land of sand and scorching sun', category: 'PLACE' },
  { word: 'ISLAND', clue: 'Land surrounded by water', category: 'PLACE' },
  { word: 'CASTLE', clue: 'Stone fortress of kings and queens', category: 'PLACE' },
  { word: 'MARKET', clue: 'Stalls full of fresh food and bargains', category: 'PLACE' },
  { word: 'FOREST', clue: 'Thick woods full of tall trees', category: 'PLACE' },
  { word: 'HARBOR', clue: 'Sheltered water where ships dock', category: 'PLACE' },
  { word: 'VILLAGE', clue: 'Small quiet town in the countryside', category: 'PLACE' },
  { word: 'TEMPLE', clue: 'Sacred building for prayer', category: 'PLACE' },
  { word: 'TUNNEL', clue: 'Passage dug through a hill', category: 'PLACE' },
  { word: 'MEADOW', clue: 'Grassy field dotted with flowers', category: 'PLACE' },
  { word: 'VOLCANO', clue: 'Mountain that can erupt with lava', category: 'PLACE' },
  { word: 'GLACIER', clue: 'Slow river of ancient ice', category: 'PLACE' },
  { word: 'CANYON', clue: 'Deep valley carved by a river', category: 'PLACE' },
  { word: 'PALACE', clue: 'Grand home of a royal family', category: 'PLACE' },
  { word: 'GARDEN', clue: 'Plot where flowers and herbs grow', category: 'PLACE' },
  { word: 'STREET', clue: 'Road lined with houses and shops', category: 'PLACE' },
  { word: 'TOWER', clue: 'Tall narrow building that rises high', category: 'PLACE' },
  { word: 'BEACH', clue: 'Sandy shore where waves meet land', category: 'PLACE' },
  { word: 'JUNGLE', clue: 'Dense hot rainforest, thick and wild', category: 'PLACE' },
  { word: 'BRIDGE', clue: 'It spans a river so you can cross', category: 'PLACE' },
  // ---- THINGS ----
  { word: 'GUITAR', clue: 'Six strings, strummed or plucked', category: 'THING' },
  { word: 'ROCKET', clue: 'It blasts off toward the stars', category: 'THING' },
  { word: 'CAMERA', clue: 'It captures a moment in a photo', category: 'THING' },
  { word: 'LANTERN', clue: 'Portable light for dark nights', category: 'THING' },
  { word: 'PUZZLE', clue: 'Pieces that fit to make a picture', category: 'THING' },
  { word: 'SADDLE', clue: 'Seat you ride a horse in', category: 'THING' },
  { word: 'MIRROR', clue: 'It shows your own reflection', category: 'THING' },
  { word: 'CANDLE', clue: 'Wax stick that burns with a flame', category: 'THING' },
  { word: 'ROBOT', clue: 'Machine that moves and works alone', category: 'THING' },
  { word: 'PLANET', clue: 'Earth is one, Mars is another', category: 'THING' },
  { word: 'COMET', clue: 'Icy traveller with a glowing tail', category: 'THING' },
  { word: 'ANCHOR', clue: 'Heavy hook that holds a ship still', category: 'THING' },
  { word: 'BALLOON', clue: 'Floats up when filled with air', category: 'THING' },
  { word: 'RADIO', clue: 'Music and talk from a little box', category: 'THING' },
  { word: 'COMPASS', clue: 'Needle that always points north', category: 'THING' },
  { word: 'MAGNET', clue: 'It pulls iron close without touching', category: 'THING' },
  { word: 'VIOLIN', clue: 'Played with a bow, sings sweetly', category: 'THING' },
  { word: 'TRUMPET', clue: 'Brass horn with three valves', category: 'THING' },
  { word: 'KEYBOARD', clue: 'Letters and numbers under your fingers', category: 'THING' },
  { word: 'TELESCOPE', clue: 'It brings faraway stars close', category: 'THING' },
  // ---- NATURE ----
  { word: 'OCEAN', clue: 'Vast salty water covering the Earth', category: 'NATURE' },
  { word: 'RIVER', clue: 'Flowing water on its way to the sea', category: 'NATURE' },
  { word: 'MOUNTAIN', clue: 'Tall peak that touches the clouds', category: 'NATURE' },
  { word: 'SUNSET', clue: 'The sky turns gold as day ends', category: 'NATURE' },
  { word: 'RAINBOW', clue: 'Colourful arc after the rain', category: 'NATURE' },
  { word: 'THUNDER', clue: 'The loud rumble after lightning', category: 'NATURE' },
  { word: 'FLOWER', clue: 'Blooms in spring, bees visit it', category: 'NATURE' },
  { word: 'BREEZE', clue: 'A gentle wind that cools a hot day', category: 'NATURE' },
  { word: 'CLOUD', clue: 'White fluff drifting in the sky', category: 'NATURE' },
  { word: 'VALLEY', clue: 'Low land between hills', category: 'NATURE' },
  { word: 'WAVE', clue: 'It rolls in and breaks on the shore', category: 'NATURE' },
  { word: 'HAIL', clue: 'Little balls of ice falling from the clouds', category: 'NATURE' },
  { word: 'LEAF', clue: 'Green, grows on branches, falls in autumn', category: 'NATURE' },
  { word: 'STONE', clue: 'Hard rock, small ones skip on water', category: 'NATURE' },
  { word: 'PEBBLE', clue: 'A small smooth stone from the shore', category: 'NATURE' },
  { word: 'GALE', clue: 'A fierce wind that howls through the trees', category: 'NATURE' },
  { word: 'MOON', clue: 'It glows in the night sky', category: 'NATURE' },
  { word: 'VENUS', clue: 'Bright morning star and neighbour planet', category: 'NATURE' },
  { word: 'CORAL', clue: 'Colourful reef built by tiny animals', category: 'NATURE' },
  { word: 'PEARL', clue: 'Shiny gem grown inside an oyster', category: 'NATURE' },
];

/** The bonus word for the Vowel Vault: long, vowel-rich, worth 100 points. */
export const VAULT_WORD = {
  word: 'TREASURE',
  clue: 'The thief hid it at the end of the rainbow',
  category: 'VAULT',
};

/** Every vowel the thief can steal. */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** True when a letter is a vowel the thief steals. */
export function isVowel(letter) {
  return VOWELS.includes(letter);
}
