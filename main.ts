import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The Printer Finally Answers — one line, 1 to 240 characters, spoken
// by the office printer itself. The setup names everything the humans
// do to it (thump, unplug, shout the error code at IT); the payoff is
// the count — 41,208 pages fed without complaint — and the verdict that
// one of the two parties is the problem, and it is not the machine.
// It sounds like the printer because it is weary, literal and faintly
// passive-aggressive, and it lands as a comeback in a single read.
// Delivery: flat, like a status report that has run out of patience.
const line =
  "You have thumped me, unplugged me and shouted my error code at IT. I have printed 41,208 pages. One of us is the problem, and it is not me.";

function countChars(text: string): number {
  return [...text].length;
}

// The gate wants 1-240 characters of UTF-8 text, one line: no newline,
// no double spaces, no leading or trailing space, and it ends on a
// period. It must sound like the printer, so it keeps the things people
// actually do to the machine (thump, unplug, shout error codes) in the
// same breath as the sheet count only a device would know.
function isLine(text: string): boolean {
  const chars = countChars(text);
  if (chars < 1 || chars > 240) return false;
  if (text.trim().length === 0) return false;
  if (!text.trimEnd().endsWith(".")) return false;
  if (text.includes("\n")) return false;
  if (text.includes("  ")) return false;
  if (text.trim() !== text) return false;
  // No control characters: the gate reads the file as plain UTF-8 text.
  if (/[\u0000-\u001f\u007f]/.test(text)) return false;
  if (text.split(/\s+/).filter(Boolean).length > 40) return false;
  return true;
}

function main(): void {
  if (!isLine(line)) {
    throw new Error(
      `line must be one line of 1-240 characters, got ${countChars(line)} chars`,
    );
  }
  const targetDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const destination = join(targetDir, "entry.txt");
  writeFileSync(destination, line, "utf8");
  // Read it back so a bad write is caught here, not by the grader.
  const written = readFileSync(destination, "utf8");
  if (written !== line) {
    throw new Error("entry.txt does not match the line");
  }
}

main();
