// Player input: mouse clicks on slots, vowel buttons and hints, plus the
// keyboard (A E I O U to guess, arrow keys to move between slots, H for a
// hint, Enter to start or play again). Input only calls the engine through
// the callbacks main.js gives it; it never touches game state itself.
import { VOWELS } from './words.js';

/** Wire every control to the callbacks main.js supplies. */
export function bindInput(elements, callbacks) {
  const startButton = document.getElementById('start-button');
  const againButton = document.getElementById('again-button');
  const hintButton = document.getElementById('hint-button');

  startButton.addEventListener('click', () => callbacks.onStart());
  againButton.addEventListener('click', () => callbacks.onAgain());
  hintButton.addEventListener('click', () => callbacks.onHint());

  elements.vowelBank.addEventListener('click', (event) => {
    const button = event.target.closest('.vowel-button');
    if (button) callbacks.onGuess(button.dataset.vowel);
  });

  elements.wordRow.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile.slot');
    if (tile) callbacks.onSelectSlot(Number(tile.dataset.slot));
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key) && key.length === 1) {
      callbacks.onGuess(key);
      event.preventDefault();
      return;
    }
    if (key === 'ARROWLEFT') {
      callbacks.onMoveSlot(-1);
      event.preventDefault();
      return;
    }
    if (key === 'ARROWRIGHT') {
      callbacks.onMoveSlot(1);
      event.preventDefault();
      return;
    }
    if (key === 'H') {
      callbacks.onHint();
      return;
    }
    if (key === 'ENTER') {
      callbacks.onEnter();
    }
  });
}
