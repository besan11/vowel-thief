// Vowel Thief — pure game rules, written fresh for the fix session.
// This module knows nothing about the DOM, the keyboard, or the clock:
// it only takes a game state plus an action and returns the new state.
// That keeps it importable and testable in plain Node with no browser.

// The word bank and the vault word come from the shared words module.
import { WORDS, VAULT_WORD, VOWELS, isVowel } from './words.js'; // bring in the bank, the vault word and the vowel helpers
import { dealWords } from './random.js'; // seeded dealing keeps every playthrough reproducible

// Tuning numbers for one round, kept in one place so scoring stays honest.
export const ROUND_COUNT = 10; // ten words make one full game
export const STRIKES_ALLOWED = 3; // three wrong vowels end the current word
export const SECONDS_PER_WORD = 45; // each word gets forty five seconds on the clock
export const BASE_WORD_POINTS = 100; // points for catching a word at all
export const STREAK_POINT_STEP = 10; // each point of streak adds this many bonus points
export const TIME_POINT_STEP = 2; // each second left adds this many bonus points
export const HINT_POINT_COST = 15; // a hint always costs fifteen points
export const VAULT_BONUS_POINTS = 100; // catching the vault word adds a flat hundred

// Build one slot per letter. Consonants arrive already showing, vowels
// arrive hidden, and the engine tracks which vowel each slot holds.
function buildSlots(wordText) {
  const slots = []; // one slot object per letter, in word order
  for (const letter of wordText) {
    const vowelHere = isVowel(letter); // ask the shared helper, never guess by hand
    slots.push({ letter, hidden: vowelHere, filled: !vowelHere }); // vowels start hidden, consonants start shown
  } // closes the slot building loop
  return slots; // hand back the finished row of slots
} // closes buildSlots

// Open a fresh word inside the game: reset strikes, guesses and clock.
function openWord(game, entry, isVaultRound) {
  game.current = { // the word now on the table
    entry, // the word, clue and category straight from the bank
    slots: buildSlots(entry.word), // consonants showing, vowels blank
    guessed: [], // vowels already restored correctly in this word
    wrong: [], // vowels already tried and missed in this word
    strikes: 0, // wrong guesses so far in this word
    secondsLeft: SECONDS_PER_WORD, // a fresh forty five seconds
    status: 'playing', // playing, caught or missed
    isVault: isVaultRound, // true only for the bonus vault round
    hintsUsed: 0, // hints spent on this word
  }; // closes the fresh current word object
  return game; // hand the game back with its new word open
} // closes openWord

// Start a brand new game from a seed. The deck is the first ten words
// of the seeded shuffle, so seed 1 always deals the same ten words.
export function makeFreshGame(seedValue) {
  const deck = dealWords(WORDS, seedValue, ROUND_COUNT); // deal ten words from the shuffled bank
  const game = { // the whole game in one plain object
    seed: seedValue, // the seed that dealt this deck, kept for replays
    deck, // the ten words in play order
    roundIndex: 0, // which deck word is on the table right now
    score: 0, // points banked so far
    streak: 0, // consecutive correct vowel guesses right now
    bestStreak: 0, // longest streak reached anywhere in this game
    vaultRecovered: [], // vowels correctly restored at least once
    vaultUnlocked: false, // true once all five vowels are recovered
    vaultPending: false, // true while the vault round still waits to be played
    vaultPlayed: false, // true once the vault round has been played
    phase: 'ready', // ready, playing, vault or over
    current: null, // no word open until the first one is dealt
    caught: [], // words caught, in play order
    missed: [], // words that got away, in play order
    played: [], // every word finished, in play order, caught or missed
  }; // closes the fresh game object
  return game; // hand back the untouched new game
} // closes makeFreshGame

// Deal the next word: the next deck word, or the vault word when the
// vault round is pending, or finish the game when nothing is left.
export function startNextWord(game) {
  if (game.roundIndex >= game.deck.length) {
    if (game.vaultPending && !game.vaultPlayed) {
      game.vaultPending = false; // the vault round is claimed by this deal
      game.vaultPlayed = true; // it can only ever be played once
      game.phase = 'vault'; // the game is now in its bonus round
      return openWord(game, VAULT_WORD, true); // open TREASURE as the vault word
    } // closes the vault round branch
    game.phase = 'over'; // no words left and no vault round waiting
    game.current = null; // clear the table for the end screen
    return game; // hand back the finished game
  } // closes the out of words branch
  const entry = game.deck[game.roundIndex]; // take the next word off the deck
  game.roundIndex += 1; // move the deck pointer past it
  game.phase = 'playing'; // the game is now mid round
  return openWord(game, entry, false); // open a normal round word
} // closes startNextWord

// How many vowel slots are still blank in the word on the table.
function unfilledVowelCount(game) {
  let remaining = 0; // count the blank vowel slots
  for (const slot of game.current.slots) {
    if (slot.hidden && !slot.filled) {
      remaining += 1; // this vowel still waits to be restored
    } // closes the blank slot check
  } // closes the slot counting loop
  return remaining; // hand back the number of vowels still missing
} // closes unfilledVowelCount

// Note a recovered vowel in the vault tracker, ignoring repeats.
function noteVaultRecovery(game, letter) {
  if (!game.vaultRecovered.includes(letter)) {
    game.vaultRecovered.push(letter); // first recovery of this vowel counts
  } // closes the first recovery check
  if (game.vaultRecovered.length >= VOWELS.length && !game.vaultUnlocked) {
    game.vaultUnlocked = true; // all five vowels are back in the vault
    game.vaultPending = true; // the vault round now waits at the end
  } // closes the all five recovered check
  return game; // hand the game back with its vault updated
} // closes noteVaultRecovery

// Pay out a caught word: base points plus streak and time bonuses,
// plus the flat vault bonus when the word is the vault word itself.
function payForCaughtWord(game) {
  const streakBonus = game.streak * STREAK_POINT_STEP; // longer streaks pay more
  const timeBonus = game.current.secondsLeft * TIME_POINT_STEP; // faster catches pay more
  let points = BASE_WORD_POINTS + streakBonus + timeBonus; // add the three parts together
  if (game.current.isVault) {
    points += VAULT_BONUS_POINTS; // the vault word carries its own bonus
  } // closes the vault bonus check
  game.score += points; // bank the points
  game.caught.push(game.current.entry.word); // remember the caught word by name
  game.played.push(game.current.entry.word); // record the finished word in play order
  game.current.status = 'caught'; // mark the round as caught
  return points; // report how many points this word paid
} // closes payForCaughtWord

// Close a word that got away: no points, streak broken, word recorded.
function loseCurrentWord(game) {
  game.missed.push(game.current.entry.word); // remember the lost word by name
  game.played.push(game.current.entry.word); // record the finished word in play order
  game.streak = 0; // a lost word breaks the streak
  game.current.status = 'missed'; // mark the round as missed
  return game; // hand the game back with the loss recorded
} // closes loseCurrentWord

// Apply one vowel guess. Returns a small report describing what happened.
export function guessVowel(game, rawLetter) {
  const report = { kind: 'ignored', letter: '', points: 0 }; // default report for a guess that changes nothing
  if (!game.current || game.current.status !== 'playing') {
    return report; // no open word means the guess has nowhere to go
  } // closes the no open word guard
  const letter = String(rawLetter).toUpperCase(); // guesses are case blind
  report.letter = letter; // record the cleaned letter in the report
  if (!isVowel(letter)) {
    return report; // only vowels can be guessed in this game
  } // closes the not a vowel guard
  if (game.current.guessed.includes(letter) || game.current.wrong.includes(letter)) {
    return report; // a repeated guess is ignored, never punished twice
  } // closes the repeat guess guard
  const appears = game.current.entry.word.includes(letter); // does the word hold this vowel at all
  if (appears) {
    game.current.guessed.push(letter); // remember the good guess
    for (const slot of game.current.slots) {
      if (slot.letter === letter) {
        slot.filled = true; // fill every slot holding this vowel
      } // closes the matching slot check
    } // closes the slot filling loop
    game.streak += 1; // a correct guess extends the streak
    if (game.streak > game.bestStreak) {
      game.bestStreak = game.streak; // a new personal best is remembered
    } // closes the best streak check
    noteVaultRecovery(game, letter); // a restored vowel counts toward the vault
    report.kind = 'correct'; // this guess restored at least one vowel
    if (unfilledVowelCount(game) === 0) {
      report.points = payForCaughtWord(game); // the last vowel pays the whole word out
      report.kind = 'caught'; // the word is fully restored
    } // closes the word completed check
    return report; // hand back the good news
  } // closes the correct guess branch
  game.current.wrong.push(letter); // remember the bad guess
  game.current.strikes += 1; // a wrong vowel costs one strike
  game.streak = 0; // a wrong guess breaks the streak
  report.kind = 'wrong'; // this guess cost a strike
  if (game.current.strikes >= STRIKES_ALLOWED) {
    loseCurrentWord(game); // three strikes ends the word with no points
    report.kind = 'missed'; // the word got away on strikes
  } // closes the third strike check
  return report; // hand back the bad news
} // closes guessVowel

// Spend a hint: reveal the first still hidden vowel slot, for fifteen points.
export function useHint(game) {
  const report = { kind: 'ignored', letter: '', points: 0 }; // default report for a hint that changes nothing
  if (!game.current || game.current.status !== 'playing') {
    return report; // hints need an open word to work on
  } // closes the no open word guard
  let target = null; // the slot the hint will reveal
  for (const slot of game.current.slots) {
    if (slot.hidden && !slot.filled && target === null) {
      target = slot; // take the earliest still hidden vowel slot
    } // closes the first hidden slot check
  } // closes the hint target search loop
  if (target === null) {
    return report; // every vowel is already showing, so no hint is needed
  } // closes the nothing to reveal guard
  target.filled = true; // the hint fills that one slot
  game.current.hintsUsed += 1; // count the hint against this word
  game.score = Math.max(0, game.score - HINT_POINT_COST); // hints cost fifteen, never below zero
  report.letter = target.letter; // report which vowel the hint revealed
  report.kind = 'hint'; // this action was a hint
  // Deliberately NOT marking the letter guessed: the hint reveals one
  // single slot, so other slots holding the same vowel still wait, and
  // the player must guess that vowel to fill the rest of them.
  noteVaultRecovery(game, target.letter); // a hinted vowel still counts toward the vault
  if (unfilledVowelCount(game) === 0) {
    report.points = payForCaughtWord(game); // the hint finished the word, so it still pays out
    report.kind = 'caught'; // the word is fully restored
  } // closes the hint completed the word check
  return report; // hand back the hint report
} // closes useHint

// The clock ran out on the word on the table: it gets away, no points.
export function expireCurrentWord(game) {
  if (!game.current || game.current.status !== 'playing') {
    return game; // nothing open means nothing can expire
  } // closes the no open word guard
  return loseCurrentWord(game); // a timeout loses the word exactly like three strikes
} // closes expireCurrentWord

// Tick the clock down by one second. Returns true while the word is
// still alive, false the moment the timer hits zero and the word ends.
export function tickClock(game) {
  if (!game.current || game.current.status !== 'playing') {
    return false; // no open word means the clock has nothing to tick
  } // closes the no open word guard
  game.current.secondsLeft -= 1; // one second passes
  if (game.current.secondsLeft <= 0) {
    game.current.secondsLeft = 0; // never show a negative clock
    expireCurrentWord(game); // the word gets away on time
    return false; // the word is over
  } // closes the time ran out check
  return true; // the word lives for another second
} // closes tickClock

// Rank titles for the end screen, from a perfect run down to a first try.
export function rankTitleFor(caughtCount, totalCount) {
  if (caughtCount >= totalCount) {
    return 'MASTER WORD DETECTIVE'; // every word caught, vault included
  } // closes the perfect game check
  if (caughtCount >= totalCount - 1) {
    return 'SENIOR WORD DETECTIVE'; // one word short of perfect
  } // closes the near perfect check
  if (caughtCount >= Math.ceil(totalCount * 0.7)) {
    return 'WORD DETECTIVE'; // most of the words caught
  } // closes the solid result check
  if (caughtCount >= Math.ceil(totalCount * 0.4)) {
    return 'ROOKIE WORD SLEUTH'; // a respectable first haul
  } // closes the middling result check
  return 'APPRENTICE THIEF CATCHER'; // the thief got away this time
} // closes rankTitleFor

// Summarise a finished game for the end screen: score, words caught
// as "caught/total + V" when the vault word was caught, best streak,
// every word in play order, and the rank title earned.
export function buildSummary(game) {
  const totalWords = game.deck.length + (game.vaultPlayed ? 1 : 0); // ten words, plus the vault round if it was played
  const caughtCount = game.caught.length; // how many words were caught in total
  const vaultCaught = game.vaultPlayed && game.caught.includes(VAULT_WORD.word); // did the vault word itself get caught
  const caughtLabel = vaultCaught ? caughtCount - 1 + '/' + game.deck.length + ' + V' : caughtCount + '/' + game.deck.length; // show the vault catch as "+ V"
  const wordChips = game.played.slice(); // every word in the order it was played
  if (game.vaultPlayed && !wordChips.includes(VAULT_WORD.word)) {
    wordChips.push(VAULT_WORD.word); // the vault word belongs on the board even if it got away
  } // closes the vault word chip check
  const summary = { // the end screen numbers in one plain object
    score: game.score, // final points
    caughtCount, // words caught, vault included
    totalWords, // words played, vault included
    caughtLabel, // the "10/10 + V" style label
    bestStreak: game.bestStreak, // longest streak of the game
    words: wordChips, // every word as a chip label
    title: rankTitleFor(caughtCount, totalWords), // the rank title earned
    vaultUnlocked: game.vaultUnlocked, // whether the vault ever opened
  }; // closes the summary object
  return summary; // hand back the finished summary
} // closes buildSummary
