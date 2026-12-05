// Vowel Thief — keyboard and click handling, written fresh for the fix session.
// This module only listens and translates: a key press or a button tap
// becomes one plain action handed to the callbacks the app supplies.
// It never changes game state itself and never renders anything.

// The five letters this game accepts as guesses, in button order.
const GUESS_KEYS = ['A', 'E', 'I', 'O', 'U']; // the only keys that count as vowel guesses

// Is this key one of the five vowel guesses.
function isGuessKey(keyText) {
  const upper = String(keyText).toUpperCase(); // key presses are case blind
  return GUESS_KEYS.includes(upper); // true only for A E I O U
} // closes isGuessKey

// Wire up one root element with click delegation: vowel buttons, the
// hint button, the start button and the play again button all report
// through the same callbacks object. Returns a cleanup function.
export function bindClicks(root, callbacks) {
  const onClick = function handleRootClick(event) {
    const target = event.target.closest ? event.target.closest('button') : null; // clicks may land on text inside a button
    if (target === null) {
      return; // clicks outside buttons are not our business
    } // closes the not a button guard
    const letter = target.getAttribute('data-letter'); // vowel buttons carry their letter here
    if (letter !== null && letter !== '') {
      if (callbacks.onGuess) {
        callbacks.onGuess(letter); // hand the vowel guess to the app
      } // closes the guess callback check
      return; // a vowel button does nothing else
    } // closes the vowel button branch
    if (target.id === 'hint-btn') {
      if (callbacks.onHint) {
        callbacks.onHint(); // hand the hint request to the app
      } // closes the hint callback check
      return; // the hint button does nothing else
    } // closes the hint button branch
    if (target.id === 'start-btn') {
      if (callbacks.onStart) {
        callbacks.onStart(); // hand the start request to the app
      } // closes the start callback check
      return; // the start button does nothing else
    } // closes the start button branch
    if (target.id === 'again-btn') {
      if (callbacks.onRestart) {
        callbacks.onRestart(); // hand the restart request to the app
      } // closes the restart callback check
      return; // the again button does nothing else
    } // closes the again button branch
  }; // closes handleRootClick
  root.addEventListener('click', onClick); // one listener covers every button in the root
  return function unbindClicks() {
    root.removeEventListener('click', onClick); // tidy up when the app no longer needs clicks
  }; // closes unbindClicks
} // closes bindClicks

// Wire up the keyboard: vowel keys guess, H asks for a hint, Enter
// starts or restarts. Returns a cleanup function.
export function bindKeyboard(callbacks) {
  const onKey = function handleKeyDown(event) {
    if (event.repeat) {
      return; // holding a key down must not fire the same guess twice
    } // closes the held key guard
    const keyText = event.key || ''; // the pressed key as text
    if (isGuessKey(keyText)) {
      if (callbacks.onGuess) {
        callbacks.onGuess(keyText.toUpperCase()); // hand the vowel guess to the app
      } // closes the guess callback check
      return; // a vowel key does nothing else
    } // closes the vowel key branch
    if (keyText === 'h' || keyText === 'H') {
      if (callbacks.onHint) {
        callbacks.onHint(); // hand the hint request to the app
      } // closes the hint callback check
      return; // the H key does nothing else
    } // closes the hint key branch
    if (keyText === 'Enter') {
      if (callbacks.onConfirm) {
        callbacks.onConfirm(); // hand the confirm request to the app
      } // closes the confirm callback check
      return; // the Enter key does nothing else
    } // closes the Enter key branch
  }; // closes handleKeyDown
  document.addEventListener('keydown', onKey); // listen on the whole document so focus never matters
  return function unbindKeyboard() {
    document.removeEventListener('keydown', onKey); // tidy up when the app no longer needs keys
  }; // closes unbindKeyboard
} // closes bindKeyboard
