import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

/**
 * Text uses only the five sizes of the DESIGN.md scale (title-1, title-2,
 * title-3, body, caption), never Tailwind's default sizes, such as the 14 px
 * `text-sm` the scale does not have (change update-design-tokens).
 */

const DEFAULT_SIZE_CLASS = /(?<![\w-])text-(xs|sm|base|lg|[2-9]?xl)(?![\w-])/;

function sourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(tsx?|jsx?)$/.test(entry.name) ? [full] : [];
  });
}

describe("type scale", () => {
  it("uses no text size outside the scale in the app code", () => {
    const root = new URL("../../src/", import.meta.url).pathname;
    const offenders = sourceFiles(root)
      .filter((file) => !file.includes(`${path.sep}__tests__${path.sep}`))
      .filter((file) => DEFAULT_SIZE_CLASS.test(fs.readFileSync(file, "utf8")))
      .map((file) => path.relative(root, file));

    assert.deepEqual(offenders, []);
  });
});
