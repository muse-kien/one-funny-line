// Tests for main.ts — "The Cosigned Boat" one-liner.
// Run: node test.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const LINE = "My dad finally told me he was proud of me, which felt great until he asked me to cosign a boat.";
const EXPECTED_SHA256 = "c10ea19302cac193190e85a18d32295af1003f78fe689cecd3c73f4f2eb92a4e";

let passed = 0;
let failed = 0;
function check(name, ok, extra = "") {
  if (ok) { passed++; console.log(`PASS ${name}`); }
  else { failed++; console.log(`FAIL ${name} ${extra}`); }
}

function runMain(outDir) {
  execFileSync("node", ["--experimental-strip-types", "main.ts"], {
    cwd: new URL(".", import.meta.url).pathname,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
}

const dirA = mkdtempSync(join(tmpdir(), "one-funny-a-"));
const dirB = mkdtempSync(join(tmpdir(), "one-funny-b-"));

// 1. Runs and writes entry.txt.
runMain(dirA);
const outA = join(dirA, "entry.txt");
check("entry.txt exists", existsSync(outA));

// 2. Byte-identical to the line.
const text = readFileSync(outA, "utf8");
check("byte-identical to entry line", text === LINE);

// 3. Valid UTF-8 (read as utf8 without replacement chars).
check("valid UTF-8, no replacement chars", !text.includes("\uFFFD"));

// 4. Single line, no trailing newline.
check("single line", !text.includes("\n") && !text.includes("\r"));
check("no trailing newline", !text.endsWith("\n"));

// 5. 95 chars, inside gate 1-200.
check("95 chars", text.length === 95, `got ${text.length}`);
check("inside gate 1-200", text.length >= 1 && text.length <= 200);

// 6. sha256 matches.
const digest = createHash("sha256").update(text, "utf8").digest("hex");
check("sha256 matches", digest === EXPECTED_SHA256, `got ${digest}`);

// 7. Stable across a second run in the same dir.
runMain(dirA);
check("stable across 2 runs", readFileSync(outA, "utf8") === LINE);

// 8. Same bytes in a different output dir (MAKEFUN_OUTPUT_DIR override).
runMain(dirB);
check("override dir gives identical bytes", readFileSync(join(dirB, "entry.txt"), "utf8") === LINE);

// 9. Not whitespace-only.
check("not whitespace-only", text.trim().length > 0);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
