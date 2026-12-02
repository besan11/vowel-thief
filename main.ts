// Vowel Thief hand-in (Node 22, standard library only): the game is this
// directory's game/ folder, plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library, no network
// request), and this program hands it in. It copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library. The game
// itself: a word detective restores the vowels a thief stole from ten
// words, collecting all five vowels to open a bonus Vault Word.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, as the kit's gate.json states them: the dossier text
// is capped at 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most
// 993 files and directories and 48 MiB in all.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  for (const line of listRefusals(out)) console.error(`main.ts: ${line}`);
  console.error(`main.ts: buildDossier stopped at: ${err.message}`);
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of the output directory, one line
 * each: a cap with the path over it, or another rule a file breaks. It reads
 * only directory listings, file sizes and each screenshot's first 8 bytes.
 */
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, shown: string): void => {
    let listing;
    try {
      listing = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return;
    }
    for (const entry of listing) {
      const child = join(path, entry.name);
      const childShown = `${shown}${entry.name}`;
      entries += 1;
      if (Buffer.byteLength(childShown) > caps.game_path_max_bytes) {
        found.push(`dossier cap: ${childShown} is a path over ${caps.game_path_max_bytes} bytes`);
      }
      let stat;
      try {
        stat = lstatSync(child);
      } catch {
        found.push(`dossier: ${childShown} cannot be read`);
        continue;
      }
      if (stat.isDirectory()) walk(child, `${childShown}/`);
      else if (stat.isFile()) bytes += stat.size;
      else found.push(`dossier: ${childShown} is a symbolic link or special file`);
    }
  };
  if (!existsSync(gameDir)) found.push('dossier: game/ is missing (it holds index.html at its root)');
  else walk(gameDir, 'game/');
  if (entries > caps.game_max_files) {
    found.push(`dossier cap: game/ has ${entries} files and directories (max ${caps.game_max_files})`);
  }
  if (bytes > caps.game_max_bytes) {
    found.push(`dossier cap: game/ comes to ${bytes} bytes (max ${caps.game_max_bytes})`);
  }
  const indexPath = join(gameDir, 'index.html');
  if (existsSync(gameDir) && !existsSync(indexPath)) {
    found.push('dossier: game/index.html is missing (the page a browser opens)');
  }
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing (it holds the screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters`);
      }
      if (lstatSync(path).size > 262144) {
        found.push(`dossier cap: screenshots/${name} is over 256 KiB`);
      }
      const head = readFileSync(path).subarray(0, 8);
      const isPng = head.equals(pngMagic);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}
