// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game for a fixed, scripted sequence of guesses,
// so the frame is what a real game looks like at that moment and the same
// seed always gives the same frame. No scene edits the game by hand except
// the timer, which is frozen so the shot does not depend on when it is taken.
import { VOWELS } from './words.js';
import {
  advanceAfterWord,
  createGame,
  guessVowel,
  startGame,
} from './engine.js';

/** Guess every slot of the current word correctly, in order. */
function solveWord(game) {
  for (let index = 0; index < game.slots.length; index += 1) {
    game.selectedSlot = index;
    guessVowel(game, game.slots[index].letter);
  }
}

/** The title scene: a fresh game, nothing played yet. */
function stageStart(game) {
  return game;
}

/**
 * The play scene: word one solved cleanly, word two opened with one wrong
 * guess, two vowels already recovered, and a second wrong guess sitting red
 * on the open slot — so the frame shows the green feedback, the red
 * feedback, the strikes, the timer and the vault half full, all at once.
 */
function stagePlay(game) {
  startGame(game);
  solveWord(game);
  advanceAfterWord(game);
  const first = game.slots[0];
  const wrong = VOWELS.find((vowel) => vowel !== first.letter);
  game.selectedSlot = 0;
  guessVowel(game, wrong);
  guessVowel(game, first.letter);
  game.selectedSlot = 1;
  guessVowel(game, game.slots[1].letter);
  const open = game.slots.find((slot) => slot.filled === null);
  if (open) {
    game.selectedSlot = game.slots.indexOf(open);
    const wrongAgain = VOWELS.find((vowel) => vowel !== open.letter);
    guessVowel(game, wrongAgain);
  }
  game.secondsLeft = 32;
  return game;
}

/**
 * The end scene: a full game played through, one wrong guess on the third
 * word, every word caught, the Vault Word solved when the vault opened.
 */
function stageEnd(game) {
  startGame(game);
  for (let round = 0; round < 10; round += 1) {
    if (round === 2) {
      const first = game.slots[0];
      const wrong = VOWELS.find((vowel) => vowel !== first.letter);
      game.selectedSlot = 0;
      guessVowel(game, wrong);
    }
    solveWord(game);
    advanceAfterWord(game);
    if (game.screen === 'end') return game;
  }
  if (game.isVaultRound) {
    solveWord(game);
    advanceAfterWord(game);
  }
  return game;
}

/**
 * Set the game to the named scene (start, play or end; any other name is
 * start) from the given seed, and return it ready to render.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name === 'play') return stagePlay(game);
  if (name === 'end') return stageEnd(game);
  return stageStart(game);
}
