// Vowel Thief tiny static server: serves the game/ folder beside this file
// on localhost for local playtesting. Development convenience only.

import * as fs from "node:fs"; // streaming reads and file stats
import * as http from "node:http"; // the HTTP server creator
import * as path from "node:path"; // path joining and extension checks
import * as url from "node:url"; // turns this module URL into a folder path

// Reads the --port argument, accepting "--port 8901" and "--port=8901" alike.
function pickPort(args: string[]): number { // finds the requested port, or 8080
  for (let index = 0; index < args.length; index += 1) { // scan every argument
    const arg = args[index]; // one argument at a time
    if (arg === "--port") { // the space-separated form
      const next = args[index + 1]; // the value right after --port
      const parsed = Number(next); // numeric conversion, NaN when not a number
      return Number.isFinite(parsed) ? Math.trunc(parsed) : 8080; // non-numeric falls back to 8080
    } // end of the space-separated --port form
    if (arg.startsWith("--port=")) { // the equals form
      const parsed = Number(arg.slice("--port=".length)); // the value after the equals sign
      return Number.isFinite(parsed) ? Math.trunc(parsed) : 8080; // non-numeric falls back to 8080
    } // end of the equals --port form
  } // end of the argument scan
  return 8080; // no --port given, so serve on the default port
} // end of pickPort

// Content type by file extension, with a plain fallback for unknown files.
function contentTypeFor(filePath: string): string { // maps an extension to a MIME type
  const ext = path.extname(filePath).toLowerCase(); // extension in lower case
  const table: Record<string, string> = { // the extension-to-type table
    ".html": "text/html; charset=utf-8", // pages
    ".js": "text/javascript; charset=utf-8", // scripts
    ".mjs": "text/javascript; charset=utf-8", // module scripts
    ".css": "text/css; charset=utf-8", // stylesheets
    ".json": "application/json; charset=utf-8", // data files
    ".png": "image/png", // PNG images
    ".jpg": "image/jpeg", // JPEG images
    ".jpeg": "image/jpeg", // JPEG images, long extension
    ".ttf": "font/ttf", // TrueType fonts
    ".woff2": "font/woff2", // WOFF2 fonts
  }; // end of the content-type table
  return table[ext] ?? "application/octet-stream"; // unknown extensions stream as bytes
} // end of contentTypeFor

const gameRoot = path.join(path.dirname(url.fileURLToPath(import.meta.url)), "game"); // the folder served
const port = pickPort(process.argv.slice(2)); // the chosen port, default 8080

// Answers one request: decodes it, stays inside the game root, streams the file.
function answer(request: http.IncomingMessage, response: http.ServerResponse): void { // handles a single request
  let parsed: URL; // the parsed request URL
  try { // URL parsing itself should not crash the server
    parsed = new URL(request.url ?? "/", "http://localhost"); // localhost base for relative URLs
  } catch { // a URL that cannot parse is a bad request
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" }); // bad request status
    response.end("bad request"); // short plain body
    return; // nothing more to do for this request
  } // end of the URL parse guard
  let pathname: string; // the decoded path part of the URL
  try { // percent-decoding can fail on malformed sequences
    pathname = decodeURIComponent(parsed.pathname); // decode %XX sequences
  } catch { // a decoding failure answers 400
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" }); // bad request status
    response.end("bad request"); // short plain body
    return; // nothing more to do for this request
  } // end of the decode guard
  if (pathname.endsWith("/")) { // a folder path gets its index page
    pathname += "index.html"; // serve the folder's index page
  } // end of the trailing-slash rule
  const joined = path.join(gameRoot, pathname); // the requested file under the game root
  const inside = joined === gameRoot || joined.startsWith(gameRoot + path.sep); // escape check
  if (!inside) { // anything escaping the root is forbidden
    response.writeHead(403, { "content-type": "text/plain; charset=utf-8" }); // forbidden status
    response.end("forbidden"); // short plain body
    return; // nothing more to do for this request
  } // end of the escape guard
  let info: fs.Stats; // stat result for the requested file
  try { // stat fails when the file is missing
    info = fs.statSync(joined); // synchronous stat keeps the handler simple
  } catch { // missing files answer 404
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); // not found status
    response.end("not found"); // short plain body
    return; // nothing more to do for this request
  } // end of the stat guard
  if (!info.isFile()) { // folders and special files are not served
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); // not found status
    response.end("not found"); // short plain body
    return; // nothing more to do for this request
  } // end of the regular-file check
  response.writeHead(200, { // success: stream the file with its type and size
    "content-type": contentTypeFor(joined), // MIME type from the extension
    "content-length": String(info.size), // exact byte size of the file
    "cache-control": "no-store", // never cache during development
  }); // end of the success headers
  fs.createReadStream(joined).pipe(response); // stream the file to the response
} // end of answer

const server = http.createServer(answer); // the server, one handler for every request
server.listen(port, "127.0.0.1", () => { // listen on localhost only
  console.log("Vowel Thief game folder is on http://localhost:" + String(port)); // ready line with the address
}); // end of the listen callback
