// Renders the game state into the DOM: the title screen, the round in
// progress with its word tiles and feedback, and the end screen. Rendering
// is a pure function of the engine state, so a screenshot scene and a live
// game paint exactly the same way.
import { MAX_STRIKES, ROUNDS_PER_GAME, SECONDS_PER_WORD } from './engine.js';
import { VOWELS } from './words.js';

/** Grab every element the renderer touches, once. */
export function grabElements() {
  const byId = (id) => document.getElementById(id);
  return {
    hud: byId('hud'),
    hudScore: byId('hud-score'),
    hudRound: byId('hud-round'),
    hudStreak: byId('hud-streak'),
    hudStrikes: byId('hud-strikes'),
    hudTimerFill: byId('hud-timer-fill'),
    hudTimerText: byId('hud-timer-text'),
    screenTitle: byId('screen-title'),
    screenPlay: byId('screen-play'),
    screenEnd: byId('screen-end'),
    vaultTitle: byId('vault-title'),
    vaultPlay: byId('vault-play'),
    playCategory: byId('play-category'),
    playRoundLabel: byId('play-round-label'),
    playVaultTag: byId('play-vault-tag'),
    playClue: byId('play-clue'),
    wordRow: byId('word-row'),
    feedback: byId('feedback'),
    vowelBank: byId('vowel-bank'),
    hintButton: byId('hint-button'),
    roundDots: byId('round-dots'),
    endKicker: byId('end-kicker'),
    endHeadline: byId('end-headline'),
    endSummary: byId('end-summary'),
    endScore: byId('end-score'),
    endCaught: byId('end-caught'),
    endCaughtLabel: byId('end-caught-label'),
    endStreak: byId('end-streak'),
    endVault: byId('end-vault'),
    endWords: byId('end-words'),
    endRank: byId('end-rank'),
    status: byId('status'),
  };
}

/** Paint the Vowel Vault chips: gold for a recovered vowel, dim otherwise. */
export function renderVault(vaultElement, game) {
  if (!vaultElement) return;
  const chips = vaultElement.querySelectorAll('.vault-chip');
  chips.forEach((chip, index) => {
    chip.classList.toggle('collected', game.vault.includes(VOWELS[index]));
  });
}

/** Paint the header HUD: score, round, streak, strikes left, timer bar. */
export function renderHud(elements, game) {
  elements.hud.hidden = game.screen !== 'play';
  if (game.screen !== 'play') return;
  elements.hudScore.textContent = String(game.score);
  elements.hudRound.textContent = game.isVaultRound
    ? 'VAULT'
    : `${game.roundIndex + 1}/${ROUNDS_PER_GAME}`;
  elements.hudStreak.textContent = `×${game.streak}`;
  const left = MAX_STRIKES - game.strikes;
  elements.hudStrikes.innerHTML = '';
  for (let index = 0; index < MAX_STRIKES; index += 1) {
    const heart = document.createElement('span');
    heart.className = index < left ? 'heart on' : 'heart off';
    heart.textContent = index < left ? '♥' : '✕';
    elements.hudStrikes.appendChild(heart);
  }
  const fraction = Math.max(0, game.secondsLeft / SECONDS_PER_WORD);
  elements.hudTimerFill.style.width = `${Math.round(fraction * 100)}%`;
  elements.hudTimerFill.classList.toggle('low', game.secondsLeft <= 10);
  elements.hudTimerText.textContent = `${game.secondsLeft}s`;
}

/** Paint the word: consonants as plain tiles, each stolen vowel as a slot. */
export function renderWord(elements, game) {
  const row = elements.wordRow;
  row.innerHTML = '';
  if (!game.current) return;
  const word = game.current.word;
  let slotIndex = 0;
  for (let index = 0; index < word.length; index += 1) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    const letter = word[index];
    if (!VOWELS.includes(letter)) {
      tile.classList.add('consonant');
      tile.textContent = letter;
    } else {
      const slot = game.slots[slotIndex];
      tile.classList.add('slot');
      tile.dataset.slot = String(slotIndex);
      if (slot.filled !== null) {
        tile.classList.add('filled');
        tile.textContent = slot.filled;
      } else if (slot.wrong !== null) {
        tile.classList.add('wrong');
        tile.textContent = slot.wrong;
      } else {
        tile.classList.add('empty');
        tile.textContent = '?';
      }
      if (slotIndex === game.selectedSlot && slot.filled === null) {
        tile.classList.add('selected');
      }
      slotIndex += 1;
    }
    row.appendChild(tile);
  }
}

/** Paint the vowel buttons: gold-green for a vowel already recovered here. */
export function renderVowelBank(elements, game) {
  const buttons = elements.vowelBank.querySelectorAll('.vowel-button');
  buttons.forEach((button) => {
    const vowel = button.dataset.vowel;
    const recoveredHere = game.slots.some((slot) => slot.filled === vowel);
    button.classList.toggle('used-good', recoveredHere);
    const lastBad = game.lastGuess && !game.lastGuess.correct && game.lastGuess.letter === vowel;
    button.classList.toggle('used-bad', Boolean(lastBad));
  });
}

/** Paint the ten round dots: green done, gold current, dim ahead. */
export function renderRoundDots(elements, game) {
  const dots = elements.roundDots;
  dots.innerHTML = '';
  for (let index = 0; index < ROUNDS_PER_GAME; index += 1) {
    const dot = document.createElement('span');
    dot.className = 'round-dot'
      + (index < game.roundIndex ? ' done' : index === game.roundIndex ? ' current' : '');
    dot.textContent = String(index + 1);
    dots.appendChild(dot);
  }
  if (game.vaultUnlocked) {
    const vaultDot = document.createElement('span');
    vaultDot.className = 'round-dot vault-dot' + (game.vaultPlayed ? ' done' : ' current');
    vaultDot.textContent = 'V';
    dots.appendChild(vaultDot);
  }
}

/** Paint the play screen: clue, tiles, feedback, bank, vault, progress. */
export function renderPlay(elements, game) {
  elements.playCategory.textContent = game.current.category;
  elements.playRoundLabel.textContent = game.isVaultRound
    ? 'BONUS ROUND'
    : `ROUND ${game.roundIndex + 1} OF ${ROUNDS_PER_GAME}`;
  elements.playVaultTag.hidden = !game.isVaultRound;
  elements.playClue.textContent = game.current.clue;
  renderWord(elements, game);
  elements.feedback.textContent = game.feedback.text;
  elements.feedback.className = `feedback ${game.feedback.kind}`;
  renderVowelBank(elements, game);
  renderVault(elements.vaultPlay, game);
  renderRoundDots(elements, game);
  elements.status.textContent = game.feedback.text;
}

/** Paint the end screen: headline, stats, rank, and the words caught. */
export function renderEnd(elements, game) {
  const result = game.result;
  const plainCaught = result.vaultPlayed ? result.wordsCaught - 1 : result.wordsCaught;
  elements.endKicker.textContent = result.won ? 'CASE CLOSED' : 'THE THIEF ESCAPED';
  elements.endHeadline.textContent = result.won
    ? 'THE THIEF IS CAUGHT!'
    : 'THE THIEF GOT AWAY…';
  if (result.won && result.vaultPlayed) {
    elements.endSummary.textContent = `You caught all 10 words plus the Vault Word and scored ${result.score} points.`;
  } else if (result.won) {
    elements.endSummary.textContent = `You caught ${plainCaught} of ${ROUNDS_PER_GAME} words and scored ${result.score} points.`;
  } else if (plainCaught >= ROUNDS_PER_GAME) {
    elements.endSummary.textContent = 'Three strikes on the Vault Word — so close, the thief slipped away.';
  } else {
    elements.endSummary.textContent = `Three strikes — the thief slipped away with ${ROUNDS_PER_GAME - plainCaught} words still vowel-less.`;
  }
  elements.endScore.textContent = String(result.score);
  elements.endCaught.textContent = result.vaultPlayed ? `${plainCaught}/10 + V` : `${plainCaught}/${ROUNDS_PER_GAME}`;
  elements.endCaughtLabel.textContent = result.vaultPlayed ? 'WORDS + VAULT' : 'WORDS CAUGHT';
  elements.endStreak.textContent = `×${result.bestStreak}`;
  elements.endVault.textContent = result.vaultPlayed ? 'SOLVED +100' : result.vaultUnlocked ? 'OPENED' : 'LOCKED';
  elements.endWords.innerHTML = '';
  const caught = game.caughtWords.slice();
  caught.forEach((word) => {
    const chip = document.createElement('span');
    chip.className = 'end-word-chip';
    chip.textContent = word;
    elements.endWords.appendChild(chip);
  });
  elements.endRank.textContent = result.rank;
  elements.status.textContent = `${elements.endHeadline.textContent} Final score ${result.score}.`;
}

/** Paint whichever screen the game is on. */
export function renderAll(elements, game) {
  elements.screenTitle.hidden = game.screen !== 'title';
  elements.screenPlay.hidden = game.screen !== 'play';
  elements.screenEnd.hidden = game.screen !== 'end';
  renderHud(elements, game);
  renderVault(elements.vaultTitle, game);
  if (game.screen === 'play') renderPlay(elements, game);
  if (game.screen === 'end') renderEnd(elements, game);
}
