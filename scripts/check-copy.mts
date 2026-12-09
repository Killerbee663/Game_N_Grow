// Fails when website copy uses a prohibited term. Run with `npm run lint:copy`.
//
// It scans text files under src/ and public/ that git would commit: tracked files plus untracked
// files that are not ignored. Config, docs and scripts elsewhere in the repo are not website copy.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname } from "node:path";

// GameNGrow runs coaching sessions. The stem also catches "therapist" and "therapeutic".
const PROHIBITED = /therap\w*/gi;
const REPLACEMENT = "coaching";

const COPY_PATHS = ["src/", "public/"];

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".mdx",
  ".css",
  ".html",
  ".svg",
  ".txt",
  ".xml",
  ".webmanifest",
]);

function listCopyFiles(): string[] {
  const output = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", ...COPY_PATHS],
    { encoding: "utf8" },
  );
  return output.split("\0").filter((file) => file !== "" && TEXT_EXTENSIONS.has(extname(file).toLowerCase()));
}

function readCopy(file: string): string | undefined {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    // A file deleted from the working tree but still in the index has no copy to check.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw new Error(`Cannot read ${file}`, { cause: error });
  }
}

const violations: string[] = [];
for (const file of listCopyFiles()) {
  const text = readCopy(file);
  if (text === undefined) continue;
  text.split(/\r?\n/).forEach((line, index) => {
    for (const match of line.matchAll(PROHIBITED)) {
      violations.push(`${file}:${index + 1}:${match.index + 1}  "${match[0]}" is prohibited, use "${REPLACEMENT}"`);
    }
  });
}

if (violations.length > 0) {
  console.error(violations.join("\n"));
  console.error(`\n${violations.length} prohibited term(s) found.`);
  process.exitCode = 1;
}
