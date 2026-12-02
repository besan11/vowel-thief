// Vowel Thief bootstrap: read ?shot= and ?seed=, build the game, wire the
// input, and run the word timer. With no shot parameter this is the live
// game a person plays; with one it stages a frozen screenshot scene.
import {
  advanceAfterWord,
  createGame,
  guessVowel,
  skipAfterTimeout,
  startGame,
  tickSecond,
  useHint,
} from './engine.js';
import { grabElements, renderAll } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) ? seedParam : 1;

const game = shotName ? stageShot(shotName, seed) : createGame();
const elements = grabElements();

let advanceTimer = null;

/** After a word ends, linger on the result, then deal the next word. */
function scheduleAdvance(delayMs) {
  if (shotName) return;
  window.clearTimeout(advanceTimer);
  advanceTimer = window.setTimeout(() => {
    advanceAfterWord(game);
    renderAll(elements, game);
  }, delayMs);
}

/** A guess was made: render, and move on if the word is done or the game over. */
function afterGuess(result) {
  renderAll(elements, game);
  if (!result.accepted) return;
  if (result.gameOver || result.wordDone) scheduleAdvance(1700);
}

/** The word timer ran out: show the strike, then move on. */
function afterTimeout(result) {
  renderAll(elements, game);
  if (!result.timeout) return;
  window.clearTimeout(advanceTimer);
  advanceTimer = window.setTimeout(() => {
    skipAfterTimeout(game);
    renderAll(elements, game);
  }, 1700);
}

/** Deal a brand-new game and start playing at once. */
function restart() {
  const fresh = createGame();
  Object.assign(game, fresh);
  startGame(game);
  renderAll(elements, game);
}

bindInput(elements, {
  onStart() {
    if (game.screen !== 'title') return;
    startGame(game);
    renderAll(elements, game);
  },
  onAgain() {
    if (game.screen !== 'end') return;
    restart();
  },
  onGuess(vowel) {
    if (game.screen !== 'play') return;
    afterGuess(guessVowel(game, vowel));
  },
  onHint() {
    if (game.screen !== 'play') return;
    const result = useHint(game);
    renderAll(elements, game);
    if (result.wordDone) scheduleAdvance(1700);
  },
  onSelectSlot(index) {
    if (game.screen !== 'play') return;
    if (game.slots[index] && game.slots[index].filled === null) {
      game.selectedSlot = index;
      renderAll(elements, game);
    }
  },
  onMoveSlot(direction) {
    if (game.screen !== 'play') return;
    const open = game.slots
      .map((slot, index) => ({ slot, index }))
      .filter((entry) => entry.slot.filled === null)
      .map((entry) => entry.index);
    if (open.length === 0) return;
    const at = open.indexOf(game.selectedSlot);
    const next = open[(at + direction + open.length) % open.length];
    game.selectedSlot = next;
    renderAll(elements, game);
  },
  onEnter() {
    if (game.screen === 'title') {
      startGame(game);
      renderAll(elements, game);
    } else if (game.screen === 'end') {
      restart();
    }
  },
});

// The live game ticks once a second; a staged shot stays frozen.
if (!shotName) {
  window.setInterval(() => {
    if (game.screen !== 'play') return;
    afterTimeout(tickSecond(game));
  }, 1000);
}

renderAll(elements, game);
