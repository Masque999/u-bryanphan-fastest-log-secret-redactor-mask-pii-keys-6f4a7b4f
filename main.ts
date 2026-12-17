// Fast log secret redactor: mask API keys, emails and card numbers.
// The three passes run in the brief's exact order, each over the whole
// text left by the previous pass, so a replacement can create or destroy
// a later match exactly as the reference replace chain does.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// API tokens: sk_, pk_ or mfk_ plus at least 12 key characters.
// No word boundary is required, so a token inside a word still matches.
const keyPattern = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;

// Email addresses: a local part, one @, then a dotted domain whose
// final label is at least two letters. Greedy matching with backtracking
// is exactly what the JavaScript engine does for this pattern.
const emailPattern = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

// Card numbers: four groups of four digits, each gap empty or a single
// dash or space, with a word boundary on both sides. Written out group
// by group instead of a repeated group; the match set is identical.
const cardPattern = /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g;

function redact(text: string): string {
  if (text.length === 0) return text;
  let out = text;
  // Cheap native substring probes let a pass be skipped when its
  // trigger character never occurs: keys need "_", emails need "@",
  // and cards need at least one digit somewhere in the text.
  if (out.includes("_")) {
    out = out.replace(keyPattern, "[KEY]");
  }
  if (out.includes("@")) {
    out = out.replace(emailPattern, "[EMAIL]");
  }
  if (/[0-9]/.test(out)) {
    out = out.replace(cardPattern, "[CARD]");
  }
  return out;
}

mkdirSync(outputDir, { recursive: true });

for (const name of readdirSync(inputDir)) {
  if (!name.endsWith(".in")) continue;
  const stem = name.slice(0, -3);
  const raw = readFileSync(inputDir + "/" + name, "utf8");
  const cleaned = redact(raw);
  const target = outputDir + "/" + stem + ".out";
  writeFileSync(target, cleaned, "utf8");
  // Read the file back and verify it holds exactly what we wrote,
  // byte for byte, before moving on to any other input.
  const back = readFileSync(target, "utf8");
  if (back !== cleaned) {
    throw new Error("readback mismatch for " + name);
  }
}
