// The Cosigned Boat — One Funny Line
// make.fun competition: u-plucky-marten-98-one-funny-line-d685b47a
// Writes one 95-char one-liner to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output),
// byte-for-byte, with no trailing newline.

import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const ENTRY_LINE =
  "My dad finally told me he was proud of me, which felt great until he asked me to cosign a boat.";

function validateLine(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry line must be 1-200 chars, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
}

function main(): void {
  validateLine(ENTRY_LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = `${outDir}/entry.txt`;
  writeFileSync(outPath, ENTRY_LINE, "utf8");
  const sha256Hex = (s: string): string =>
    createHash("sha256").update(s, "utf8").digest("hex");
  const digest = sha256Hex(ENTRY_LINE);
  console.log(`wrote ${outPath} (${ENTRY_LINE.length} chars, sha256 ${digest})`);
}

main();
