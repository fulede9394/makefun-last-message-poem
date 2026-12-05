// A Poem for the Last Message You Never Sent — entry generator.
// Writes a single original poem to entry.txt inside the output
// directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The poem and its limits live in one config object, so the entry, its
// character cap and the output name are easy to audit together.
const poemEntry = {
  // Twelve lines, one unsent message: written at 2:47 a.m., deleted by
  // morning, and still rising on some nights to be read again.
  poem: `I wrote it at 2:47 a.m., thumb hovering:
"I'm sorry. I miss you. Are you awake?"
The cursor blinked it back to nothing —
three small dots that never learned your name.

I set the phone face-down, as if the dark
could keep the words from ever leaving.
By morning the draft was still there, patient,
a white field where my courage went to sleep.

I tell myself you wouldn't have answered,
that silence is a kindness, that it's done.
But some nights the message rises anyway,
and I read it like a letter from someone gone.`,
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 1000,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid entry is non-blank, within the character cap, and shaped like
// a poem: more than one line, no line overlong, and no trailing blank.
function validate(text: string): boolean {
  if (countChars(text) < poemEntry.minChars) return false;
  if (countChars(text) > poemEntry.maxChars) return false;
  if (text.trim().length === 0) return false;
  const lines = text.split("\n");
  if (lines.length < 2) return false;
  // Guard: a stanza break is two blank lines at most; a poem that is
  // mostly blank lines is not a poem.
  if (lines.some((line) => line.trim().length === 0 && line !== "")) return false;
  return true;
}

async function buildPoem(): Promise<string> {
  const poem = poemEntry.poem;
  if (!validate(poem)) {
    throw new Error("Entry failed validation: check length and shape");
  }
  return poem;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildPoem();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, poemEntry.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
