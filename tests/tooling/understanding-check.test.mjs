import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import {
  BLOCKED_MESSAGE,
  hasMarker,
  hookDecision,
  markerPath,
  opensPullRequest,
  writeMarker,
} from "../../scripts/understanding-check.mjs";

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "understanding-check-"));
}

describe("opensPullRequest", () => {
  it("sees a pull request", () => {
    assert.equal(opensPullRequest("gh pr create --base develop --fill"), true);
    assert.equal(opensPullRequest("cd app && gh  pr   create -t x"), true);
  });

  it("ignores other commands", () => {
    for (const command of [
      "gh pr view 40",
      "gh pr list",
      "git push",
      "echo pr create",
    ]) {
      assert.equal(opensPullRequest(command), false, command);
    }
  });
});

describe("hookDecision", () => {
  it("blocks a pull request before the check", () => {
    assert.deepEqual(
      hookDecision({ command: "gh pr create", markerExists: false }),
      { block: true, message: BLOCKED_MESSAGE },
    );
  });

  it("lets a pull request through after the check or the skip", () => {
    assert.deepEqual(
      hookDecision({ command: "gh pr create", markerExists: true }),
      { block: false },
    );
  });

  it("never blocks other commands", () => {
    assert.deepEqual(
      hookDecision({ command: "pnpm verify", markerExists: false }),
      { block: false },
    );
    assert.deepEqual(
      hookDecision({ command: undefined, markerExists: false }),
      { block: false },
    );
  });

  it("names the check and the skip command", () => {
    assert.match(BLOCKED_MESSAGE, /\/citi-understanding-check/);
    assert.match(BLOCKED_MESSAGE, /pnpm understanding:skip/);
  });
});

describe("marker", () => {
  it("is kept per repository and branch, outside the repository", () => {
    const tmpDir = tempDir();
    const options = { root: "/repo/a", branch: "feat/x", tmpDir };

    assert.equal(hasMarker(options), false);
    writeMarker(options, "done");

    assert.equal(hasMarker(options), true);
    assert.equal(hasMarker({ ...options, branch: "feat/y" }), false);
    assert.equal(hasMarker({ ...options, root: "/repo/b" }), false);
    assert.ok(markerPath(options).startsWith(tmpDir));
  });

  it("records whether the check ran or was skipped", () => {
    const tmpDir = tempDir();
    const file = writeMarker({ root: "/repo", branch: "main", tmpDir }, "skip");

    assert.match(fs.readFileSync(file, "utf8"), /^skip /);
  });
});
