// Vowel Thief — deterministic screenshot scenes, written fresh for the fix session.
// When the page URL carries ?shot=start, ?shot=play or ?shot=end, this
// module builds one fixed scene and paints it through the renderer.
// The same seed always paints the same scene, which is what makes the
// three screenshots reproducible. No timers run in shot mode.

// The bank, the vault word and the seeded dealer build the fixed scenes.
import { WORDS, VAULT_WORD } from './words.js'; // bank and vault word for the staged scenes
import { dealWords } from './random.js'; // seeded dealing picks the end screen words
import { renderStartScreen, renderPlayScreen, renderEndScreen, findWordEntry } from './render.js'; // the painter for all three scenes

// Fixed values for the staged play scene, chosen once and kept stable.
const PLAY_SCENE_SCORE = 487; // a mid game score that reads clearly in the HUD
const PLAY_SCENE_SECONDS = 23; // twenty three seconds left on the staged clock
const PLAY_SCENE_STREAK = 6; // a healthy mid game streak for the staged HUD
const PLAY_SCENE_ROUND = 6; // the staged scene sits on round six of ten
const PLAY_SCENE_STRIKES = 2; // two strikes spent, one left, in the staged scene

// Fixed values for the staged end scene, matching the brief exactly.
const END_SCENE_SCORE = 1367; // the final score the brief fixes for seed one
const END_SCENE_BEST_STREAK = 22; // the best streak the brief fixes for seed one

// Build the fixed play scene state for OCEAN: O and A restored in green,
// E marked as the wrong guess in red, two strikes spent, vault four of five.
function buildPlaySceneState() {
  const entry = findWordEntry('OCEAN'); // look OCEAN up in the bank for its real clue
  const fallbackEntry = { word: 'OCEAN', clue: 'A large body of salt water.', category: 'NATURE' }; // a plain stand in if the bank moves
  const oceanEntry = entry || fallbackEntry; // prefer the real bank entry every time
  const sceneGame = { // a hand built game state, staged to match the brief
    seed: 1, // the staged scene always uses seed one
    deck: dealWords(WORDS, 1, 10), // the seed one deck, so the dots sit on real words
    roundIndex: PLAY_SCENE_ROUND, // round six is on the table
    score: PLAY_SCENE_SCORE, // the fixed mid game score
    streak: PLAY_SCENE_STREAK, // the fixed mid game streak
    bestStreak: PLAY_SCENE_STREAK, // best streak matches the streak here
    vaultRecovered: ['A', 'I', 'O', 'U'], // four of five vowels recovered, E still missing
    vaultUnlocked: false, // the vault has not opened yet in this scene
    vaultPending: false, // no vault round waits in this scene
    vaultPlayed: false, // the vault round has not been played in this scene
    phase: 'playing', // the staged scene is mid round
    current: { // the staged word on the table
      entry: oceanEntry, // OCEAN with its real clue from the bank
      slots: [ // O and A restored green, E still blank, consonants showing
        { letter: 'O', hidden: true, filled: true }, // O restored, shows green
        { letter: 'C', hidden: false, filled: true }, // C is a consonant, always shows
        { letter: 'E', hidden: true, filled: false }, // E still blank in the slots
        { letter: 'A', hidden: true, filled: true }, // A restored, shows green
        { letter: 'N', hidden: false, filled: true }, // N is a consonant, always shows
      ], // closes the staged slots
      guessed: ['O', 'A'], // the two vowels restored so far
      wrong: ['E'], // E is the wrong guess, shown red on its button
      strikes: PLAY_SCENE_STRIKES, // two strikes spent in this word
      secondsLeft: PLAY_SCENE_SECONDS, // twenty three seconds on the staged clock
      status: 'playing', // the word is still being played
      isVault: false, // OCEAN is a normal round word
      hintsUsed: 0, // no hints spent in this scene
    }, // closes the staged current word
    caught: [], // nothing caught yet in this staged snapshot
    missed: [], // nothing missed yet in this staged snapshot
  }; // closes the staged play scene game
  return sceneGame; // hand back the staged state
} // closes buildPlaySceneState

// Build the fixed end scene summary for the seed one playthrough:
// score 1367, ten of ten plus the vault word, best streak twenty two,
// the ten seed one words plus TREASURE as chips, master title.
function buildEndSceneSummary() {
  const deck = dealWords(WORDS, 1, 10); // the ten words seed one deals
  const deckWords = deck.map(function pickWord(entry) {
    return entry.word; // keep just the word text for the chips
  }); // closes the deck word picker
  const chipWords = deckWords.concat([VAULT_WORD.word]); // ten deck words plus TREASURE makes eleven chips
  const summary = { // the fixed end screen numbers from the brief
    score: END_SCENE_SCORE, // thirteen sixty seven, exactly as briefed
    caughtCount: 11, // ten deck words plus the vault word
    totalWords: 11, // ten deck words plus the vault word
    caughtLabel: '10/10 + V', // ten of ten, plus the vault word
    bestStreak: END_SCENE_BEST_STREAK, // best streak twenty two
    words: chipWords, // all eleven words as chips
    title: 'MASTER WORD DETECTIVE', // the perfect game title
    vaultUnlocked: true, // the vault opened in this playthrough
  }; // closes the staged end summary
  return summary; // hand back the staged summary
} // closes buildEndSceneSummary

// Read the shot name from the URL, or return an empty string when absent.
function readShotName() {
  const params = new URLSearchParams(window.location.search); // parse the query string
  return params.get('shot') || ''; // the shot name, or empty when the game runs live
} // closes readShotName

// Paint one fixed scene into the root when ?shot= is present.
// Returns true when a scene was painted, false when the game runs live.
export function mountShot(root) {
  const shotName = readShotName(); // which scene, if any, was requested
  if (shotName === 'start') {
    renderStartScreen(root, []); // the start screen with a locked vault
    return true; // a scene was painted
  } // closes the start shot branch
  if (shotName === 'play') {
    const sceneGame = buildPlaySceneState(); // build the staged OCEAN scene
    const feedback = { message: 'Strike 2 of 3', tone: 'bad', shake: true }; // the wrong guess message, red with a shake
    renderPlayScreen(root, sceneGame, feedback); // paint the staged play screen
    return true; // a scene was painted
  } // closes the play shot branch
  if (shotName === 'end') {
    const summary = buildEndSceneSummary(); // build the staged perfect game summary
    renderEndScreen(root, summary); // paint the staged end screen
    return true; // a scene was painted
  } // closes the end shot branch
  return false; // no shot was requested, so the game runs live
} // closes mountShot
