# vowel-thief

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/besan11/vowel-thief/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/besan11/vowel-thief/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Vowel Thief** — the thief stole every vowel from every word. You are the Word Detective: read the clue, put the vowels back, and catch him. A small, complete browser word game: 10 words, 3 strikes, 45 seconds a word, and a Vowel Vault meta-goal — recover all five vowels A E I O U across the game to unlock a bonus Vault Word worth +100.

## The twist

Most word games ask you to guess a whole word. Here the consonants stay and only the vowels are gone, so every guess is a small, readable decision: does this vowel belong in this blank? A right vowel locks in green and scores 10 + a streak bonus; a wrong one flashes red and costs a strike. The Vowel Vault turns the whole game into one hunt — each vowel you recover is loot, and all five open the vault.

## Rules

- Each round shows a word with its vowels stolen, plus a clue and a category.
- Click a blank slot, then click a vowel (A E I O U), or type on your keyboard.
- Right vowel: +10 points, +2 per streak step, and the vowel joins your Vault.
- Wrong vowel: one strike. Three strikes and the thief escapes.
- Finish a word before the 45-second timer for a time bonus (seconds left).
- Hint (−15 points) reveals one vowel.
- Collect all five vowels to unlock the Vault Word: solve it for +100.

## Controls

- Mouse: click a slot, then a vowel button; HINT reveals a vowel.
- Keyboard: A E I O U to guess, ← → to move between slots, H for a hint, Enter to start or play again.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, everything is a file under `game/` (the two fonts are DejaVu Sans, bundled under `game/fonts/`).

## Layout

- `game/index.html` — the page: title, play and end screens.
- `game/styles.css` — the detective-noir look.
- `game/src/words.js` — the 100-word bank with clues, written for this game.
- `game/src/engine.js` — the rules: rounds, guesses, strikes, score, Vault.
- `game/src/render.js` — paints the engine state into the DOM.
- `game/src/input.js` — mouse and keyboard input.
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=start|play|end`).
- `game/src/random.js` — the seeded shuffle.
- `game/src/main.js` — bootstrap and the word timer.
- `main.ts` — hands `game/` and `screenshots/` to the grader as a dossier.

## Notes

- The word list is 100 common English words in five categories (animal, food, place, thing, nature), each with its own clue. Words are shuffled with a seeded random generator, so every game deals a fresh ten.
- Screenshot scenes are real renders of the game's own code: the title scene is a fresh game, the play scene solves word one and opens word two with one wrong guess, and the end scene plays a full game through to the final score.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jpgk45b3&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
