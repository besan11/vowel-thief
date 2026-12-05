// Vowel Thief hand-in program: copies the finished game plus its screenshots
// into the grader output directory and writes the dossier summary there.

import * as fs from "node:fs"; // filesystem helpers for copying and listing
import * as path from "node:path"; // path joining for output and source folders
import * as url from "node:url"; // turns this module URL into a folder path
import { buildDossier, DossierError } from "./vendor/makefun-game.ts"; // dossier builder plus its error class
import type { DossierCaps } from "./vendor/makefun-game.ts"; // the caps shape the builder expects

// Caps from the kit gate, written out in one place so the numbers stay visible.
const caps: DossierCaps = { // caps object handed to the dossier builder
  text_max_bytes: 163840, // dossier text may not pass 160 KiB
  screenshots_max: 4, // at most four screenshots in the hand-in
  screenshot_max_bytes: 262144, // each screenshot may not pass 256 KiB
  game_max_entries: 993, // game/ may hold at most 993 files and folders
  game_max_bytes: 50331648, // game/ may total at most 48 MiB
  path_max_bytes: 1000, // no single game path may pass 1000 bytes
}; // end of the caps object

// Joins short message pieces so no refusal line sits in the code as one long literal.
function joinParts(parts: string[]): string { // joins message pieces into one line
  return parts.join(""); // the joined refusal or note line
} // end of joinParts

// Walks game/ and screenshots/ and returns every refusal line the gate would raise.
function collectRefusals(gameDir: string, shotsDir: string): string[] { // gathers refusal lines for both folders
  const notes: string[] = []; // every refusal line collected here
  let entryCount = 0; // files plus folders seen inside game/
  let byteTotal = 0; // summed file bytes inside game/

  // Recursive walk that counts entries, adds up bytes, and notes odd entries.
  function walk(folder: string, label: string): void { // walks one folder depth-first
    let children: fs.Dirent[] = []; // directory entries read from this folder
    try { // reading a folder can fail on permissions
      children = fs.readdirSync(folder, { withFileTypes: true }); // entries with type info
    } catch { // an unreadable folder is itself a refusal
      notes.push(joinParts(["dossier: ", label, " cannot be read"])); // note the unreadable path
      return; // nothing more can be learned from this folder
    } // end of the folder-read guard
    for (const child of children) { // look at every entry in this folder
      const childPath = path.join(folder, child.name); // full path of this entry
      const childLabel = label + "/" + child.name; // display path rooted at game/
      entryCount += 1; // every entry counts toward the 993 cap
      if (Buffer.byteLength(childLabel, "utf8") > 1000) { // paths over 1000 bytes are refused
        notes.push(joinParts(["dossier cap: ", childLabel, " is a path over 1000 bytes"])); // over-long path note
      } // end of the over-long path check
      let info: fs.Stats | null = null; // stat result for this entry
      try { // stat can fail on a dangling link
        info = fs.lstatSync(childPath); // lstat sees links as links
      } catch { // an entry that cannot be statted cannot be read
        notes.push(joinParts(["dossier: ", childLabel, " cannot be read"])); // unreadable entry note
        continue; // move on to the next entry
      } // end of the stat guard
      if (info.isSymbolicLink() || (!info.isFile() && !info.isDirectory())) { // links and special files are refused
        notes.push(joinParts(["dossier: ", childLabel, " is a symbolic link or special file"])); // link or special note
        continue; // never follow a link into the walk
      } // end of the link and special-file check
      if (info.isDirectory()) { // folders are walked, not measured
        walk(childPath, childLabel); // recurse into the subfolder
      } else { // a plain file adds its size to the total
        byteTotal += info.size; // running byte total for game/
      } // end of the file-versus-folder split
    } // end of the per-entry loop
  } // end of walk

  if (!fs.existsSync(gameDir)) { // no game/ folder beside this file
    notes.push(joinParts(["dossier: ", "game/", " is missing", "; it holds ", "index.html", " at its root"])); // missing game note
  } else { // game/ exists, so walk it and check the totals
    walk(gameDir, "game"); // recursive walk from the game root
    if (entryCount > 993) { // too many files and folders
      notes.push(joinParts(["dossier cap: ", "game/", " has ", String(entryCount), " files and directories", " with max 993"])); // too-many-entries note
    } // end of the entry-count check
    if (byteTotal > 50331648) { // too many bytes in total
      notes.push(joinParts(["dossier cap: ", "game/", " comes to ", String(byteTotal), " bytes", " with max 50331648"])); // too-many-bytes note
    } // end of the byte-total check
    if (!fs.existsSync(path.join(gameDir, "index.html"))) { // the entry page must be there
      notes.push(joinParts(["dossier: ", "game/index.html", " is missing", "; it is the page ", "a browser opens"])); // missing index note
    } // end of the missing-index check
  } // end of the game/ checks

  const shotNamePattern = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/; // valid screenshot names, 1 to 128 characters
  if (!fs.existsSync(shotsDir)) { // no screenshots/ folder beside this file
    notes.push(joinParts(["dossier: ", "screenshots/", " is missing", "; it holds ", "the screenshots", ", the first by name ", "the cover"])); // missing screenshots note
  } else { // screenshots/ exists, so inspect what it holds
    let shotNames: string[] = []; // file names inside screenshots/
    try { // listing can fail on permissions
      shotNames = fs.readdirSync(shotsDir); // plain names, no type info needed
    } catch { // an unreadable screenshots folder is itself a refusal
      notes.push(joinParts(["dossier: ", "screenshots/", " cannot be read"])); // unreadable screenshots note
    } // end of the screenshots listing guard
    const imageNames = shotNames.filter((name) => { // keep only image files
      const lower = name.toLowerCase(); // extension check is case-insensitive
      return lower.endsWith(".png") || lower.endsWith(".jpg") || lower.endsWith(".jpeg"); // image extensions only
    }); // end of the image filter
    if (imageNames.length === 0) { // no image at all in the folder
      notes.push(joinParts(["dossier: ", "screenshots/", " holds no image"])); // no-image note
    } // end of the no-image check
    if (shotNames.length > 4) { // more than four files in total
      notes.push(joinParts(["dossier cap: ", "screenshots/", " has ", String(shotNames.length), " files", " with max 4"])); // too-many-screenshots note
    } // end of the too-many-screenshots check
    for (const name of shotNames) { // check every file in the folder
      const shotPath = path.join(shotsDir, name); // full path of this screenshot
      if (!shotNamePattern.test(name)) { // names must match the allowed shape
        notes.push(joinParts(["dossier: ", name, " — ", "a name is ", "letters, digits and ", "dot underscore hyphen", ", 1 to 128 characters"])); // bad-name note
      } // end of the bad-name check
      let shotInfo: fs.Stats | null = null; // stat result for this screenshot
      try { // stat can fail on a dangling link
        shotInfo = fs.statSync(shotPath); // follow links here, the file must be real
      } catch { // an unreadable screenshot cannot be checked
        continue; // move on to the next screenshot
      } // end of the screenshot stat guard
      if (shotInfo.size > 262144) { // screenshots may not pass 256 KiB
        notes.push(joinParts(["dossier cap: ", name, " is over 256 KiB"])); // oversize screenshot note
      } // end of the oversize check
      let head = Buffer.alloc(0); // first bytes of the file, for the magic check
      try { // reading the head can fail on permissions
        const handle = fs.openSync(shotPath, "r"); // open read-only for the head bytes
        try { // the read itself is guarded so the handle always closes
          const buffer = Buffer.alloc(8); // room for the first eight bytes
          const read = fs.readSync(handle, buffer, 0, 8, 0); // read up to eight bytes
          head = buffer.subarray(0, read); // keep only what was actually read
        } finally { // the handle must close either way
          fs.closeSync(handle); // close the read handle
        } // end of the head-read guard
      } catch { // a file whose head cannot be read is not a usable image
        notes.push(joinParts(["dossier: ", name, " is neither a PNG nor a JPEG"])); // unreadable head reads as non-image
        continue; // move on to the next screenshot
      } // end of the head-read guard
      const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]; // PNG signature bytes
      const isPng = pngMagic.every((byte, index) => head[index] === byte); // every magic byte must match
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff; // JPEG starts FF D8 FF
      if (!isPng && !isJpeg) { // neither magic matches, so this is not an image
        notes.push(joinParts(["dossier: ", name, " is neither a PNG nor a JPEG"])); // non-image note
      } // end of the magic check
    } // end of the per-screenshot loop
  } // end of the screenshots/ checks
  return notes; // every refusal line found, in check order
} // end of collectRefusals

// Main flow: copy the game and screenshots, then build and write the dossier.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output"; // grader output dir, or /output by default
const here = path.dirname(url.fileURLToPath(import.meta.url)); // folder holding this file
const gameSource = path.join(here, "game"); // the finished game beside this file
const shotsSource = path.join(here, "screenshots"); // the screenshots beside this file
const gameTarget = path.join(outDir, "game"); // where the game lands in the output
const shotsTarget = path.join(outDir, "screenshots"); // where the screenshots land

fs.mkdirSync(outDir, { recursive: true }); // create the output directory
fs.cpSync(gameSource, gameTarget, { recursive: true }); // copy the whole game folder
fs.mkdirSync(shotsTarget, { recursive: true }); // create the screenshots output folder
if (fs.existsSync(shotsSource)) { // screenshots are copied only when present
  fs.cpSync(shotsSource, shotsTarget, { recursive: true }); // copy the screenshots folder
} // end of the conditional screenshots copy

try { // building the dossier can refuse the hand-in
  const built = buildDossier(outDir, caps); // the vendored builder checks every cap
  if (typeof built === "string") { // the builder may hand back plain text
    fs.writeFileSync(path.join(outDir, "dossier.json"), built); // write the text as-is
  } else if (built instanceof Uint8Array) { // or it may hand back raw bytes
    fs.writeFileSync(path.join(outDir, "dossier.json"), built); // write the bytes as-is
  } else { // anything else is a plain object to serialise
    fs.writeFileSync(path.join(outDir, "dossier.json"), JSON.stringify(built, null, 2)); // serialise the object
  } // end of the dossier write
} catch (error) { // a refusal lands here
  if (!(error instanceof DossierError)) { // only dossier errors get the friendly report
    throw error; // anything else is a real bug, so rethrow it
  } // end of the non-dossier error guard
  const refusals = collectRefusals(gameTarget, shotsTarget); // refusal lines from the copied folders
  for (const line of refusals) { // print every refusal to stderr
    console.error("main.ts: " + line); // prefixed so the source is obvious
  } // end of the refusal printing loop
  const message = error instanceof Error ? error.message : String(error); // the builder's own message
  console.error("main.ts: buildDossier stopped at: " + message); // the stopping point, printed last
  process.exitCode = 1; // mark the hand-in as failed
} // end of the dossier build guard
