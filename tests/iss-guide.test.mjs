import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

test("ISS guide compiles against the public SDK and returns ordered passes offline", () => {
  const guide = readFileSync("docs/guides/iss-passes.md", "utf8");
  const code = guide.match(/```ts\r?\n([\s\S]+?)\r?\n```/)[1];
  assert.ok(code.includes('from "openlaunch-sdk"'));
  // Keep the temp directory inside the package for Node self-reference.
  const cwd = mkdtempSync(resolve(".iss-guide-"));
  try {
    writeFileSync(resolve(cwd, "passes.mts"), code);
    execFileSync(process.execPath, [resolve("node_modules/typescript/bin/tsc"),
      "passes.mts", "--target", "ES2022", "--module", "NodeNext", "--strict", "--skipLibCheck"], { cwd });
    // Supply historical elements and a matching clock in the child process only.
    writeFileSync(resolve(cwd, "fixture.mjs"), `
      import { OrbitEngine } from "openlaunch-sdk";
      OrbitEngine.prototype.byCatalogNumber = async function (number) {
        if (number !== 25544) throw Error("Unexpected catalog number");
        return this.fromTle(
          "1 25544U 98067A   19156.50900463  .00003075  00000-0  59442-4 0  9992",
          "2 25544  51.6433  59.2583 0008217  16.4489 347.6017 15.51174618173442"
        );
      };
      globalThis.fetch = () => { throw Error("Unexpected network request"); };
      globalThis.Date = class extends Date {
        constructor(...args) { super(...(args.length ? args : ["2019-06-05T12:30:00Z"])); }
      };
      await import("./passes.mjs");
    `);
    const rows = execFileSync(process.execPath, ["fixture.mjs"], { cwd, encoding: "utf8" });
    for (const row of rows.trim().split(/\r?\n/)) {
      const [rise, peak, set, angle] = row.split(" ");
      assert.ok(Date.parse(rise) < Date.parse(peak) && Date.parse(peak) < Date.parse(set));
      assert.ok(parseFloat(angle) >= 10 && parseFloat(angle) <= 90);
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
