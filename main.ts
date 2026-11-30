// One Funny Line — "The Cosigned Boat"
// Writes one 95-character one-liner to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Gate: UTF-8 text, 1-200 characters, not whitespace-only, single line, no trailing newline.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const ENTRY_LINE = "My dad finally told me he was proud of me, which felt great until he asked me to cosign a boat.";
const EXPECTED_SHA256 = "c10ea19302cac193190e85a18d32295af1003f78fe689cecd3c73f4f2eb92a4e";

function validateLine(line: string): void {
  if (!line || line.trim().length === 0) throw new Error("entry is empty or whitespace-only");
  if (line.length < 1 || line.length > 200) throw new Error(`entry length ${line.length} is outside the gate 1-200`);
  if (line.includes("\n") || line.includes("\r")) throw new Error("entry must be a single line");
}

function validateOutput(outPath: string, line: string): void {
  const back = readFileSync(outPath, "utf8");
  if (back !== line) throw new Error("output is not byte-identical to the entry line");
  const digest = createHash("sha256").update(back, "utf8").digest("hex");
  if (digest !== EXPECTED_SHA256) throw new Error(`sha256 mismatch: ${digest}`);
  console.log(`wrote ${outPath} (${line.length} chars, sha256 ${digest})`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
validateLine(ENTRY_LINE);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY_LINE, "utf8");

// Re-read and verify byte-identity plus sha256.
validateOutput(outPath, ENTRY_LINE);
