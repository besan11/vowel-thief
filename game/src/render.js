// Vowel Thief — DOM rendering, written fresh for the fix session.
// This module turns plain game state into HTML. It never changes the
// rules and never touches the clock: it only paints what it is given.
// Every screen is built as one string and dropped into the root element.

// The shared word bank supplies the worked example and the vault word.
import { WORDS, VAULT_WORD, VOWELS } from './words.js'; // bank, vault word and the five vowels

// Find one word entry by its exact word text, for worked examples.
export function findWordEntry(wordText) {
  for (const entry of WORDS) {
    if (entry.word === wordText) {
      return entry; // this is the entry the caller asked for
    } // closes the matching entry check
  } // closes the bank search loop
  return null; // no entry in the bank spells that word
} // closes findWordEntry

// Escape the few characters that could break HTML when a clue is printed.
function escapeHtml(rawText) {
  return String(rawText)
    .replace(/&/g, '&amp;') // ampersands first so later replacements stay safe
    .replace(/</g, '&lt;') // opening brackets become harmless text
    .replace(/>/g, '&gt;') // closing brackets become harmless text
    .replace(/"/g, '&quot;'); // quotes become harmless text
} // closes escapeHtml

// One row of letter tiles for a word: consonants plain, vowels as slots.
export function slotsHtml(slots, shakeIt) {
  const shakeClass = shakeIt ? ' slots-shake' : ''; // shake only when the caller asked for it
  let tiles = ''; // the tiles accumulate here
  for (const slot of slots) {
    if (!slot.hidden) {
      tiles += '<span class="slot slot-consonant">' + escapeHtml(slot.letter) + '</span>'; // consonants always show
    } // closes the consonant branch
    if (slot.hidden && slot.filled) {
      tiles += '<span class="slot slot-filled">' + escapeHtml(slot.letter) + '</span>'; // restored vowels show green
    } // closes the filled vowel branch
    if (slot.hidden && !slot.filled) {
      tiles += '<span class="slot slot-empty">?</span>'; // missing vowels show a question mark
    } // closes the empty vowel branch
  } // closes the tile building loop
  return '<div class="slots' + shakeClass + '">' + tiles + '</div>'; // wrap the tiles in their shaking row
} // closes slotsHtml

// The five vowel tiles of the vault panel, locked or recovered.
function vaultTilesHtml(recovered) {
  let tiles = ''; // the vault tiles accumulate here
  for (const vowel of VOWELS) {
    const gotIt = recovered.includes(vowel); // has this vowel been restored yet
    const tileClass = gotIt ? 'vault-tile vault-open' : 'vault-tile vault-locked'; // open tiles glow, locked tiles stay dim
    const mark = gotIt ? '&#10003;' : '&#128274;'; // a tick for recovered, a lock for missing
    tiles += '<span class="' + tileClass + '">' + vowel + ' ' + mark + '</span>'; // one tile per vowel
  } // closes the vault tile loop
  return '<div class="vault-tiles">' + tiles + '</div>'; // wrap the five tiles
} // closes vaultTilesHtml

// Round dots: one dot per deck word, done, current or still to come.
function roundDotsHtml(roundIndex, totalRounds, isVaultRound) {
  let dots = ''; // the dots accumulate here
  for (let spot = 0; spot < totalRounds; spot += 1) {
    let dotClass = 'dot dot-todo'; // future rounds start dim
    if (spot < roundIndex) {
      dotClass = 'dot dot-done'; // finished rounds glow green
    } // closes the finished round check
    if (spot === roundIndex && !isVaultRound) {
      dotClass = 'dot dot-now'; // the round on the table glows amber
    } // closes the current round check
    dots += '<span class="' + dotClass + '"></span>'; // one dot per round
  } // closes the dot building loop
  if (isVaultRound) {
    dots += '<span class="dot dot-vault" title="Vault round">V</span>'; // the vault round gets its own marker
  } // closes the vault dot check
  return '<div class="round-dots">' + dots + '</div>'; // wrap the dots in their row
} // closes roundDotsHtml

// Strike pips: three marks, filled red for each strike taken.
function strikePipsHtml(strikes, allowed) {
  let pips = ''; // the pips accumulate here
  for (let spot = 0; spot < allowed; spot += 1) {
    const pipClass = spot < strikes ? 'strike-pip strike-spent' : 'strike-pip strike-left'; // spent pips are red, spare pips are dim
    pips += '<span class="' + pipClass + '">&times;</span>'; // one pip per allowed strike
  } // closes the pip building loop
  return '<div class="strike-pips">' + pips + '</div>'; // wrap the pips in their row
} // closes strikePipsHtml

// The worked example on the start screen: DETECTIVE with vowels hidden,
// then the same word with vowels filled in green, plus its real clue.
function detectiveExampleHtml() {
  const entry = findWordEntry('DETECTIVE'); // look the example word up in the bank
  const clueText = entry ? entry.clue : 'A person who solves mysteries.'; // fall back to a plain clue if the bank moves
  const hiddenRow = '<div class="slots"><span class="slot slot-consonant">D</span><span class="slot slot-empty">?</span><span class="slot slot-consonant">T</span><span class="slot slot-empty">?</span><span class="slot slot-consonant">C</span><span class="slot slot-consonant">T</span><span class="slot slot-empty">?</span><span class="slot slot-consonant">V</span><span class="slot slot-empty">?</span></div>'; // DETECTIVE with every vowel blanked
  const filledRow = '<div class="slots"><span class="slot slot-consonant">D</span><span class="slot slot-filled">E</span><span class="slot slot-consonant">T</span><span class="slot slot-filled">E</span><span class="slot slot-consonant">C</span><span class="slot slot-consonant">T</span><span class="slot slot-filled">I</span><span class="slot slot-consonant">V</span><span class="slot slot-filled">E</span></div>'; // the same word with every vowel restored in green
  return '<section class="panel example-panel"><h2>See it in action</h2><p class="example-label">The thief stole the vowels from DETECTIVE:</p>' + hiddenRow + '<p class="example-label">Restore them and the word is caught:</p>' + filledRow + '<p class="clue">Clue: ' + escapeHtml(clueText) + '</p></section>'; // the full example panel
} // closes detectiveExampleHtml

// The start screen: title, tagline, worked example, how to play, vault.
export function renderStartScreen(root, recovered) {
  const safeRecovered = recovered || []; // no vault progress yet means an empty list
  const vaultCount = safeRecovered.length; // how many vowels the vault already holds
  root.innerHTML = '<div class="screen screen-start">'
    + '<header class="hero"><h1 class="game-title">VOWEL THIEF</h1>'
    + '<p class="tagline">The thief stole every vowel. Steal them back, one letter at a time.</p></header>'
    + detectiveExampleHtml()
    + '<section class="panel howto-panel"><h2>How to play</h2><ul class="howto-list">'
    + '<li>Catch 10 words. Each word shows its consonants; its vowels are blank.</li>'
    + '<li>Type a vowel or tap A E I O U. A right vowel fills every slot it sits in.</li>'
    + '<li>A wrong vowel costs one strike. Three strikes and the word gets away.</li>'
    + '<li>Each word gets 45 seconds. Faster catches and longer streaks pay more.</li>'
    + '<li>Stuck? The hint button reveals one vowel for 15 points.</li>'
    + '<li>Recover all five vowels to unlock the Vault Word: ' + escapeHtml(VAULT_WORD.word) + ' is worth 100 bonus points.</li>'
    + '</ul><p class="controls-line">Controls: keyboard A E I O U, H for hint, Enter to start.</p></section>'
    + '<section class="panel vault-panel"><h2>The Vowel Vault</h2><p class="vault-count">Vault ' + vaultCount + '/5</p>' + vaultTilesHtml(safeRecovered) + '<p class="vault-note">Recover every vowel once to open the vault.</p></section>'
    + '<button id="start-btn" class="big-btn" type="button">Start the hunt</button>'
    + '<p class="start-hint">or press Enter</p>'
    + '</div>'; // closes the start screen markup
} // closes renderStartScreen

// The play screen: HUD, clue, word slots, vowel buttons, hint, feedback.
export function renderPlayScreen(root, game, feedback) {
  const current = game.current; // the word on the table
  const message = feedback && feedback.message ? feedback.message : ''; // feedback text, if any was passed
  const messageClass = feedback && feedback.tone === 'bad' ? 'feedback feedback-bad' : 'feedback feedback-good'; // red for bad news, green for good
  const shakeIt = feedback ? feedback.shake === true : false; // shake the slots only on a wrong guess
  const roundLabel = current.isVault ? 'Vault Word' : 'Word ' + game.roundIndex + ' of ' + game.deck.length; // name the round on the table
  let vowelButtons = ''; // the five vowel buttons accumulate here
  for (const vowel of VOWELS) {
    const guessedRight = current.guessed.includes(vowel); // this vowel already restored this word
    const guessedWrong = current.wrong.includes(vowel); // this vowel already missed this word
    let buttonClass = 'vowel-btn'; // plain buttons start unmarked
    if (guessedRight) {
      buttonClass = 'vowel-btn vowel-right'; // restored vowels glow green
    } // closes the guessed right check
    if (guessedWrong) {
      buttonClass = 'vowel-btn vowel-wrong'; // missed vowels glow red
    } // closes the guessed wrong check
    vowelButtons += '<button class="' + buttonClass + '" type="button" data-letter="' + vowel + '">' + vowel + '</button>'; // one button per vowel
  } // closes the vowel button loop
  root.innerHTML = '<div class="screen screen-play">'
    + '<div class="hud">'
    + '<div class="hud-item"><span class="hud-label">Score</span><span class="hud-value" id="hud-score">' + game.score + '</span></div>'
    + '<div class="hud-item"><span class="hud-label">Time</span><span class="hud-value" id="hud-time">' + current.secondsLeft + 's</span></div>'
    + '<div class="hud-item"><span class="hud-label">Streak</span><span class="hud-value">x' + game.streak + '</span></div>'
    + '<div class="hud-item"><span class="hud-label">Vault</span><span class="hud-value">' + game.vaultRecovered.length + '/5</span></div>'
    + '</div>'
    + roundDotsHtml(current.isVault ? game.deck.length : game.roundIndex - 1, game.deck.length, current.isVault)
    + '<p class="round-label">' + roundLabel + '</p>'
    + '<div class="strikes-row"><span class="strikes-label">Strikes ' + current.strikes + ' of 3</span>' + strikePipsHtml(current.strikes, 3) + '</div>'
    + '<p class="clue clue-play">Clue: ' + escapeHtml(current.entry.clue) + '</p>'
    + '<p class="category-line">Category: ' + escapeHtml(current.entry.category) + '</p>'
    + slotsHtml(current.slots, shakeIt)
    + '<p class="' + messageClass + '">' + escapeHtml(message) + '</p>'
    + '<div class="vowel-row">' + vowelButtons + '</div>'
    + '<button id="hint-btn" class="hint-btn" type="button">Hint: reveal one vowel (&minus;15 pts)</button>'
    + '</div>'; // closes the play screen markup
} // closes renderPlayScreen

// The end screen: final score, words caught, best streak, word chips, rank.
export function renderEndScreen(root, summary) {
  let chips = ''; // the word chips accumulate here
  for (const word of summary.words) {
    chips += '<span class="word-chip">' + escapeHtml(word) + '</span>'; // one chip per word played
  } // closes the chip building loop
  root.innerHTML = '<div class="screen screen-end">'
    + '<header class="hero"><h1 class="game-title">CASE CLOSED</h1>'
    + '<p class="tagline">The vowel thief has been caught.</p></header>'
    + '<div class="final-score"><span class="final-label">Final score</span><span class="final-number">' + summary.score + '</span></div>'
    + '<p class="caught-line">Words caught: ' + escapeHtml(summary.caughtLabel) + '</p>'
    + '<p class="streak-line">Best streak: x' + summary.bestStreak + '</p>'
    + '<p class="rank-title">' + escapeHtml(summary.title) + '</p>'
    + '<section class="panel chips-panel"><h2>Every word this game</h2><div class="chips">' + chips + '</div></section>'
    + '<button id="again-btn" class="big-btn" type="button">Play again</button>'
    + '<p class="start-hint">or press Enter</p>'
    + '</div>'; // closes the end screen markup
} // closes renderEndScreen

// A small word reveal shown between rounds: the word, how it ended, points.
export function renderWordReveal(root, game, points, caughtIt) {
  const wordText = game.current ? game.current.entry.word : ''; // the word that just ended
  const headline = caughtIt ? 'Word caught!' : 'The word got away'; // celebrate a catch, mourn a loss
  const pointsLine = caughtIt ? '+' + points + ' points' : 'No points this word'; // show the payout or the lack of one
  root.innerHTML = '<div class="screen screen-reveal">'
    + '<header class="hero"><h1 class="game-title">' + headline + '</h1></header>'
    + slotsHtml(game.current ? game.current.slots : [], false)
    + '<p class="reveal-word">' + escapeHtml(wordText) + '</p>'
    + '<p class="reveal-points">' + pointsLine + '</p>'
    + '<p class="reveal-score">Score: ' + game.score + '</p>'
    + '</div>'; // closes the reveal screen markup
} // closes renderWordReveal
