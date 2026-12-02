// A tiny seeded random number generator (mulberry32) so the screenshot scenes
// and the daily shuffle are deterministic: the same seed always deals the
// same words in the same order, which is what makes a screenshot a real,
// repeatable render of the game instead of a one-off picture.
/** Build a random function from a 32-bit seed. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh shuffled copy of an array, drawn with the given random function. */
export function shuffle(array, random) {
  const copy = array.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = copy[index];
    copy[index] = copy[other];
    copy[other] = held;
  }
  return copy;
}

/** A seed from the current time, for a fresh game on every visit. */
export function timeSeed() {
  return (Date.now() % 2147483647) >>> 0;
}
