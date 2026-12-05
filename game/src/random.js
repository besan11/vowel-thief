// Vowel Thief — seeded randomness, written fresh for the fix session.
// Every number in a playthrough comes from one seed, so the same seed
// always deals the same words in the same order. No browser globals here,
// only plain arithmetic, which keeps this module importable in plain Node.

// Mulberry32 is a small, well behaved seeded generator: it turns one
// integer seed into a long stream of evenly spread fractions.
export function makeSeededRandom(seedValue) {
  let running = (seedValue >>> 0) || 0x9e3779b9; // keep the state unsigned and never zero
  return function nextFraction() {
    running = (running + 0x6d2b79f5) >>> 0; // nudge the state forward by a golden-ratio step
    let mixed = running; // work on a copy so the stored state stays clean
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1); // scramble the high bits downward
    mixed = mixed ^ (mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)); // fold the low bits back in
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296; // scale the 32 bit word into [0, 1)
  }; // closes nextFraction
} // closes makeSeededRandom

// Draw one whole number from 0 up to (but not including) the given limit.
export function seededInt(randomFn, limit) {
  const fraction = randomFn(); // pull the next fraction from the stream
  const picked = Math.floor(fraction * limit); // stretch it across the requested range
  return picked; // hand back the chosen index
} // closes seededInt

// Fisher-Yates shuffle driven by a seeded stream. The input array is
// never mutated: callers always receive a brand new ordering.
export function seededShuffle(sourceItems, seedValue) {
  const randomFn = makeSeededRandom(seedValue); // one stream for the whole shuffle
  const ordered = sourceItems.slice(); // copy first so the caller's list is untouched
  for (let cursor = ordered.length - 1; cursor > 0; cursor -= 1) {
    const swapAt = seededInt(randomFn, cursor + 1); // pick a partner at or before the cursor
    const held = ordered[cursor]; // park the cursor item for a moment
    ordered[cursor] = ordered[swapAt]; // move the partner into the cursor spot
    ordered[swapAt] = held; // drop the parked item into the partner spot
  } // closes the shuffle loop
  return ordered; // hand back the freshly ordered copy
} // closes seededShuffle

// Deal a hand of words: shuffle the whole bank with the seed, then take
// the first few. A fixed seed always deals the same opening hand.
export function dealWords(wordBank, seedValue, handSize) {
  const shuffledBank = seededShuffle(wordBank, seedValue); // shuffle once with the seed
  const wanted = Math.min(handSize, shuffledBank.length); // never ask for more than the bank holds
  return shuffledBank.slice(0, wanted); // cut the opening hand off the front
} // closes dealWords
