// The rules of Vowel Thief, as pure state: no DOM here, so the game can be
// driven by the real player, by the keyboard, or by the screenshot scenes.
// A round shows a word with every vowel stolen. The player puts the vowels
// back, one slot at a time. A right vowel locks in green and scores; a wrong
// one flashes red and costs a strike. Three strikes and the thief escapes.
// Recover all five vowels A E I O U across the game and the Vowel Vault
// opens: one bonus word, worth 100 points.
import { VOWELS, VAULT_WORD, WORDS, isVowel } from './words.js';
import { makeRandom, shuffle, timeSeed } from './random.js';

export const ROUNDS_PER_GAME = 10;
export const MAX_STRIKES = 3;
export const SECONDS_PER_WORD = 45;
export const POINTS_PER_VOWEL = 10;
export const HINT_COST = 15;
export const VAULT_BONUS = 100;

/** Rank titles for the end screen, by final score. */
export const RANKS = [
  { min: 400, title: 'MASTER WORD DETECTIVE' },
  { min: 300, title: 'SENIOR WORD DETECTIVE' },
  { min: 200, title: 'WORD DETECTIVE' },
  { min: 100, title: 'ROOKIE WORD SLEUTH' },
  { min: 0, title: 'TRAINEE LETTER HUNTER' },
];

/** The slots of a word: one slot per stolen vowel, in word order. */
export function buildSlots(word) {
  const slots = [];
  for (let index = 0; index < word.length; index += 1) {
    if (isVowel(word[index])) {
      slots.push({ at: index, letter: word[index], filled: null, wrong: null });
    }
  }
  return slots;
}

/** A fresh game: ten shuffled words, an empty vault, three strikes to spend. */
export function createGame(seed) {
  const gameSeed = seed === undefined ? timeSeed() : seed;
  const random = makeRandom(gameSeed);
  const picked = shuffle(WORDS, random).slice(0, ROUNDS_PER_GAME);
  return {
    seed: gameSeed,
    screen: 'title',
    words: picked,
    roundIndex: 0,
    current: null,
    slots: [],
    selectedSlot: 0,
    strikes: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    vault: [],
    vaultUnlocked: false,
    vaultPlayed: false,
    isVaultRound: false,
    secondsLeft: SECONDS_PER_WORD,
    hintsUsed: 0,
    wordsCaught: 0,
    caughtWords: [],
    wordsMissed: 0,
    feedback: { text: 'The thief is on the loose. Pick a word to start.', kind: 'info' },
    lastGuess: null,
    result: null,
  };
}

/** Deal the current round's word and reset its slots, timer and feedback. */
export function startRound(game) {
  const entry = game.isVaultRound ? VAULT_WORD : game.words[game.roundIndex];
  game.current = entry;
  game.slots = buildSlots(entry.word);
  game.selectedSlot = 0;
  game.secondsLeft = SECONDS_PER_WORD;
  game.lastGuess = null;
  game.feedback = {
    text: game.isVaultRound
      ? 'VAULT WORD — solve it for +100!'
      : `Round ${game.roundIndex + 1} of ${ROUNDS_PER_GAME} — put the vowels back.`,
    kind: 'info',
  };
  selectFirstOpenSlot(game);
}

/** Start the game from the title screen. */
export function startGame(game) {
  game.screen = 'play';
  game.roundIndex = 0;
  game.isVaultRound = false;
  startRound(game);
}

/** Point the selection at the first slot that is still empty. */
export function selectFirstOpenSlot(game) {
  const open = game.slots.findIndex((slot) => slot.filled === null);
  game.selectedSlot = open === -1 ? 0 : open;
}

/** True when every slot of the current word holds its vowel. */
export function wordComplete(game) {
  return game.slots.length > 0 && game.slots.every((slot) => slot.filled !== null);
}

/** True when the vault holds all five vowels. */
export function vaultComplete(game) {
  return VOWELS.every((vowel) => game.vault.includes(vowel));
}

/** A vowel counts as recovered once, however it was found. */
export function recoverVowel(game, vowel) {
  if (!game.vault.includes(vowel)) {
    game.vault.push(vowel);
    if (VOWELS.every((item) => game.vault.includes(item)) && !game.vaultUnlocked) {
      game.vaultUnlocked = true;
      return true;
    }
  }
  return false;
}

/** Guess a vowel into the selected slot. Returns what happened, for feedback. */
export function guessVowel(game, vowel) {
  const letter = String(vowel).toUpperCase();
  if (game.screen !== 'play' || !VOWELS.includes(letter)) return { accepted: false };
  const slot = game.slots[game.selectedSlot];
  if (!slot || slot.filled !== null) return { accepted: false };
  if (slot.letter === letter) {
    slot.filled = letter;
    slot.wrong = null;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = POINTS_PER_VOWEL + (game.streak - 1) * 2;
    game.score += gained;
    const unlocked = recoverVowel(game, letter);
    game.lastGuess = { letter, correct: true };
    if (wordComplete(game)) {
      const timeBonus = game.secondsLeft;
      game.score += timeBonus;
      game.wordsCaught += 1;
      game.caughtWords.push(game.current.word);
      game.feedback = {
        text: unlocked
          ? `VAULT UNLOCKED! ${game.current.word} caught (+${gained} + ${timeBonus}s bonus).`
          : `${game.current.word} caught! +${gained} + ${timeBonus}s time bonus.`,
        kind: 'good',
      };
      return { accepted: true, correct: true, wordDone: true, gained, timeBonus, unlocked };
    }
    game.feedback = {
      text: unlocked
        ? `VAULT UNLOCKED! ${letter} fits — +${gained}. One word left to open the vault.`
        : `${letter} fits! +${gained}. Streak ${game.streak}.`,
      kind: 'good',
    };
    selectFirstOpenSlot(game);
    return { accepted: true, correct: true, wordDone: false, gained, unlocked };
  }
  slot.wrong = letter;
  game.strikes += 1;
  game.streak = 0;
  game.lastGuess = { letter, correct: false };
  if (game.strikes >= MAX_STRIKES) {
    game.feedback = { text: `${letter} does not belong here. Strike ${game.strikes} — the thief escapes!`, kind: 'bad' };
    endGame(game, 'strikes');
    return { accepted: true, correct: false, gameOver: true };
  }
  game.feedback = { text: `${letter} does not belong here. Strike ${game.strikes} of ${MAX_STRIKES}.`, kind: 'bad' };
  return { accepted: true, correct: false, gameOver: false };
}

/** Reveal one vowel of the current word, for 15 points. */
export function useHint(game) {
  if (game.screen !== 'play') return { accepted: false };
  const open = game.slots.find((slot) => slot.filled === null);
  if (!open) return { accepted: false };
  open.filled = open.letter;
  open.wrong = null;
  game.score = Math.max(0, game.score - HINT_COST);
  game.hintsUsed += 1;
  const unlocked = recoverVowel(game, open.letter);
  game.feedback = {
    text: unlocked
      ? `Hint: ${open.letter} was hiding there (−${HINT_COST}). VAULT UNLOCKED!`
      : `Hint: ${open.letter} was hiding there (−${HINT_COST}).`,
    kind: 'info',
  };
  if (wordComplete(game)) {
    game.wordsCaught += 1;
    game.caughtWords.push(game.current.word);
    game.score += game.secondsLeft;
    return { accepted: true, wordDone: true, unlocked };
  }
  selectFirstOpenSlot(game);
  return { accepted: true, wordDone: false, unlocked };
}

/** Move on after a word is caught, or end the game when the words run out. */
export function advanceAfterWord(game) {
  if (game.isVaultRound) {
    game.vaultPlayed = true;
    game.score += VAULT_BONUS;
    endGame(game, 'finished');
    return;
  }
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    if (game.vaultUnlocked && !game.vaultPlayed) {
      game.isVaultRound = true;
      startRound(game);
      return;
    }
    endGame(game, 'finished');
    return;
  }
  game.roundIndex += 1;
  startRound(game);
}

/** One second of the word timer passes; a timeout costs a strike. */
export function tickSecond(game) {
  if (game.screen !== 'play') return { timeout: false };
  game.secondsLeft -= 1;
  if (game.secondsLeft > 0) return { timeout: false };
  game.strikes += 1;
  game.streak = 0;
  game.wordsMissed += 1;
  if (game.strikes >= MAX_STRIKES) {
    game.feedback = { text: `Time ran out on ${game.current.word}. Strike ${game.strikes} — the thief escapes!`, kind: 'bad' };
    endGame(game, 'strikes');
    return { timeout: true, gameOver: true };
  }
  game.feedback = { text: `Time ran out on ${game.current.word}. Strike ${game.strikes} of ${MAX_STRIKES}.`, kind: 'bad' };
  return { timeout: true, gameOver: false };
}

/** Skip the current word after a timeout, keeping the strike it cost. */
export function skipAfterTimeout(game) {
  if (game.isVaultRound) {
    endGame(game, 'finished');
    return;
  }
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    if (game.vaultUnlocked && !game.vaultPlayed) {
      game.isVaultRound = true;
      startRound(game);
      return;
    }
    endGame(game, 'finished');
    return;
  }
  game.roundIndex += 1;
  startRound(game);
}

/** Close the game and work out the final rank. */
export function endGame(game, reason) {
  game.screen = 'end';
  game.result = {
    reason,
    won: reason === 'finished',
    score: game.score,
    wordsCaught: game.wordsCaught,
    wordsMissed: game.wordsMissed,
    bestStreak: game.bestStreak,
    vaultUnlocked: game.vaultUnlocked,
    vaultPlayed: game.vaultPlayed,
    rank: RANKS.find((rank) => game.score >= rank.min).title,
  };
}

/** The rank title for a score. */
export function rankFor(score) {
  return RANKS.find((rank) => score >= rank.min).title;
}
