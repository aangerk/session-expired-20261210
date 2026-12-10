// session-expired-20261210 — main.ts
// Writes one line (1-199 chars): the "your session has expired, please
// log in again" notice, rewritten as funny and as painful as possible,
// to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR).
// Deterministic: fixed string, no clock, no randomness, no network.
// Node 22, standard library only.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: the notice itself, then the punchline lands on the final
// words — everything the user had open (cart, form, two hours of life)
// has already "checked out": the cart's own verb, turned into the exit.
const LINE =
  "Your session has expired — please log in again. Your cart, your form, and the last two hours of your life have already checked out.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

// Self-check against the competition gate: UTF-8 text of 1 to 199
// characters, not only white space, exactly one line. Fail loudly
// rather than emit an entry the scorer would mark invalid.
if (LINE.length < 1 || LINE.length > 199) {
  throw new Error(`line is ${LINE.length} chars, must be 1-199`);
}
if (!/\S/.test(LINE)) {
  throw new Error("line is only white space");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("line must be exactly one line");
}
// No leading/trailing whitespace: padding would count toward the gate
// length and could leave a stray space in the entry.
if (LINE !== LINE.trim()) {
  throw new Error("line has leading or trailing white space");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, LINE, "utf8");

// Round-trip check: read the file back and confirm it is byte-for-byte
// the validated line, so a partial or re-encoded write never reaches
// the scorer silently.
if (readFileSync(outFile, "utf8") !== LINE) {
  throw new Error("entry.txt round-trip mismatch");
}

console.log(`wrote ${outFile} (${LINE.length} chars)`);
console.log(LINE);
