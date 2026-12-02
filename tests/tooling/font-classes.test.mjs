import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

/**
 * Screens pick an Inter face by its own class (`font-sans-semibold`), never by
 * a Tailwind font-weight class: with Inter loaded as one file per face, a
 * weight on top of a face may be drawn as a synthetic bold or in the system
 * font on Android (change add-design-system).
 */

const WEIGHT_CLASS =
  /(?<![\w-])font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\w-])/;

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(tsx?|jsx?)$/.test(entry.name) ? [full] : [];
  });
}

describe("font classes", () => {
  it("uses no Tailwind font-weight class in the app code", () => {
    const root = fileURLToPath(new URL("../../src/", import.meta.url));
    const offenders = sourceFiles(root).filter((file) =>
      WEIGHT_CLASS.test(fs.readFileSync(file, "utf8")),
    );

    assert.deepEqual(offenders, []);
  });
});
