// The End Is Nigh: Funniest Doomsday Prediction — entry program for make.fun.
// The graded run writes one line — the day the world ends, with a short funny
// reason — to /output/entry.txt and verifies it against the bounty gate:
// UTF-8 text, 1-200 characters, one line, not whitespace-only. No network,
// no randomness, no secrets; the same line every run, byte-identical.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const PREDICTION =
  "December 25, 2030: the world ends when the universe hands humanity its Christmas present — the receipt — and processes the return.";

function fail(message: string): never {
  console.error(`entry failed: ${message}`);
  process.exit(1);
}

// The gate counts characters (code points, not UTF-16 units) and allows at
// most 200; the line must be a single line with no line breaks and more
// than whitespace. It must also be strict UTF-8 with no control characters,
// or the sealed scorer would refuse it as invalid text.
const charCount = Array.from(PREDICTION).length;
if (charCount < 1 || charCount > 200) {
  fail(`prediction must be 1-200 characters, got ${charCount}`);
}
if (/[\r\n]/.test(PREDICTION)) fail("prediction must be a single line");
if (PREDICTION.trim().length === 0) fail("prediction must not be blank");
if (/[\u0000-\u001f\u007f-\u009f]/.test(PREDICTION)) {
  fail("prediction must not contain control characters");
}
try {
  new TextDecoder("utf-8", { fatal: true }).decode(
    Buffer.from(PREDICTION, "utf8"),
  );
} catch {
  fail("prediction is not strict UTF-8");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(target, PREDICTION, "utf8");

const written = readFileSync(target);
if (!written.equals(Buffer.from(PREDICTION, "utf8"))) {
  fail("output is not byte-identical to the prediction");
}

const sha256 = createHash("sha256").update(written).digest("hex");
console.log(
  `wrote ${target} (${charCount} chars, ${written.length} bytes, sha256 ${sha256})`,
);
