// Vowel Thief — entry point, written fresh for the fix session.
// This module wires the pieces together: it picks shot mode or live
// mode, starts games, runs the one second clock, and moves between
// screens. All rules live in the engine, all painting in the renderer.

// The engine owns the rules, the renderer owns the paint, input owns
// the listening, and shots own the fixed screenshot scenes.
import { makeFreshGame, startNextWord, guessVowel, useHint, tickClock, buildSummary } from './engine.js'; // rules and scoring
import { renderStartScreen, renderPlayScreen, renderEndScreen, renderWordReveal } from './render.js'; // the three screens plus the between round reveal
import { bindClicks, bindKeyboard } from './input.js'; // click and keyboard listening
import { mountShot } from './shots.js'; // the deterministic screenshot scenes

// How long the between round reveal stays on screen before the next word.
const REVEAL_PAUSE_MS = 1200; // a little over a second to read the result

// The live app: one game, one timer, one root element, one feedback line.
function runLiveGame(root) {
  let game = makeFreshGame((Date.now() % 2147483647) || 7); // a fresh game from the clock, never zero
  let timerId = null; // the one second clock handle, empty while no word runs
  let feedback = { message: '', tone: 'good', shake: false }; // the feedback line under the slots
  let betweenRounds = false; // true while the reveal screen is showing

  // Stop the one second clock whenever a word ends or the game resets.
  function stopClock() {
    if (timerId !== null) {
      clearInterval(timerId); // halt the ticking
      timerId = null; // forget the old handle
    } // closes the clock running check
  } // closes stopClock

  // Deal the next word and paint it, or paint the end screen when done.
  function dealNext() {
    betweenRounds = false; // the reveal is over, play resumes
    feedback = { message: '', tone: 'good', shake: false }; // clear the old feedback line
    startNextWord(game); // deal the next word, or finish the game
    if (game.phase === 'over' || game.current === null) {
      stopClock(); // no word left means no clock either
      renderEndScreen(root, buildSummary(game)); // paint the final numbers
      return; // the game is over, nothing else to deal
    } // closes the game over check
    renderPlayScreen(root, game, feedback); // paint the fresh word
    stopClock(); // clear any old clock before starting a new one
    timerId = setInterval(function tickOnce() {
      const alive = tickClock(game); // one second passes in the engine
      if (!alive) {
        stopClock(); // the clock stops the moment the word ends
        showReveal(0, false, 'Time ran out!'); // the word got away on time
        return; // the tick is done, the reveal takes over
      } // closes the time ran out check
      renderPlayScreen(root, game, feedback); // repaint with the new clock value
    }, 1000); // closes the one second ticker
  } // closes dealNext

  // Show the between round reveal, then deal the next word after a pause.
  function showReveal(points, caughtIt, note) {
    betweenRounds = true; // block guesses while the reveal shows
    feedback = { message: note || '', tone: caughtIt ? 'good' : 'bad', shake: false }; // keep the note for the next paint
    renderWordReveal(root, game, points, caughtIt); // paint the reveal screen
    setTimeout(dealNext, REVEAL_PAUSE_MS); // move on after the pause
  } // closes showReveal

  // One guess from a button or a key: apply it, paint the result,
  // and move on when the word ends.
  function handleGuess(letter) {
    if (betweenRounds) {
      return; // guesses wait while the reveal is showing
    } // closes the between rounds guard
    if (!game.current || game.current.status !== 'playing') {
      return; // guesses need a live word to land on
    } // closes the no live word guard
    const report = guessVowel(game, letter); // let the engine judge the guess
    if (report.kind === 'correct') {
      feedback = { message: 'Nice! ' + letter + ' belongs here.', tone: 'good', shake: false }; // praise a good guess
      renderPlayScreen(root, game, feedback); // repaint with the new fills
      return; // the word continues
    } // closes the correct guess branch
    if (report.kind === 'caught') {
      feedback = { message: 'Word caught! +' + report.points + ' points.', tone: 'good', shake: false }; // celebrate the catch
      renderPlayScreen(root, game, feedback); // repaint the finished word once
      stopClock(); // the clock stops with the catch
      showReveal(report.points, true, feedback.message); // show the reveal, then move on
      return; // the word is done
    } // closes the caught word branch
    if (report.kind === 'wrong') {
      feedback = { message: 'Strike ' + game.current.strikes + ' of 3', tone: 'bad', shake: true }; // name the strike and shake the slots
      renderPlayScreen(root, game, feedback); // repaint with the red mark and the shake
      return; // the word continues with one fewer life
    } // closes the wrong guess branch
    if (report.kind === 'missed') {
      feedback = { message: 'Strike 3 of 3 — the word got away.', tone: 'bad', shake: true }; // the last strike ends the word
      renderPlayScreen(root, game, feedback); // repaint the lost word once
      stopClock(); // the clock stops with the loss
      showReveal(0, false, feedback.message); // show the reveal, then move on
      return; // the word is done
    } // closes the missed word branch
  } // closes handleGuess

  // One hint request: apply it, paint the result, move on if it finished the word.
  function handleHint() {
    if (betweenRounds) {
      return; // hints wait while the reveal is showing
    } // closes the between rounds guard
    if (!game.current || game.current.status !== 'playing') {
      return; // hints need a live word to work on
    } // closes the no live word guard
    const report = useHint(game); // let the engine spend the hint
    if (report.kind === 'hint') {
      feedback = { message: 'Hint revealed ' + report.letter + ' (−15 pts).', tone: 'good', shake: false }; // name the revealed vowel
      renderPlayScreen(root, game, feedback); // repaint with the new fill
      return; // the word continues
    } // closes the plain hint branch
    if (report.kind === 'caught') {
      feedback = { message: 'Word caught! +' + report.points + ' points.', tone: 'good', shake: false }; // the hint finished the word
      renderPlayScreen(root, game, feedback); // repaint the finished word once
      stopClock(); // the clock stops with the catch
      showReveal(report.points, true, feedback.message); // show the reveal, then move on
      return; // the word is done
    } // closes the hint finished the word branch
  } // closes handleHint

  // Start a new game from the start screen, or restart from the end screen.
  function handleStart() {
    stopClock(); // clear any clock from a previous game
    game = makeFreshGame((Date.now() % 2147483647) || 7); // a fresh deck from the clock
    dealNext(); // deal the first word
  } // closes handleStart

  // Enter on the start or end screen starts the game; mid game it does nothing.
  function handleConfirm() {
    if (game.phase === 'ready' || game.phase === 'over') {
      handleStart(); // Enter starts fresh from the bookend screens
    } // closes the bookend screen check
  } // closes handleConfirm

  // Wire the listeners once; every button and key reports through these.
  bindClicks(root, { onGuess: handleGuess, onHint: handleHint, onStart: handleStart, onRestart: handleStart }); // clicks for guesses, hints, start and restart
  bindKeyboard({ onGuess: handleGuess, onHint: handleHint, onConfirm: handleConfirm }); // keys for guesses, hints and Enter
  renderStartScreen(root, []); // paint the start screen first
} // closes runLiveGame

// Boot: find the root, try a fixed shot scene first, otherwise run live.
function bootApp() {
  const root = document.getElementById('app'); // the one container every screen paints into
  if (root === null) {
    return; // without a root there is nowhere to paint
  } // closes the missing root guard
  const shotPainted = mountShot(root); // paint a fixed scene when ?shot= is present
  if (shotPainted) {
    return; // shot mode needs no clock and no listeners
  } // closes the shot mode check
  runLiveGame(root); // no shot requested, so run the interactive game
} // closes bootApp

// The script loads as a module, so the document is already parsed.
bootApp(); // start the app
