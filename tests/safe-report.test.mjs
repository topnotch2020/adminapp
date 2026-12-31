// Run with: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { test } from "node:test";
import { onlySafeParts, removePrivateData } from "../src/lib/safe-report.ts";

const PRIVATE =
  'asha@example.com +91 98765 43210 9876543210 https://user:pass@host/x?token=1 ExponentPushToken[abcDEF] ' +
  "eyJhbGciOiJI.eyJpZCI6IjEi.c2lnbmF0dXJl 65f0c1d2e3f4a5b6c7d8e9f0";
const SECRETS = ["asha", "98765", "pass", "abcDEF", "eyJ", "65f0"];

test("private data is removed from error text", () => {
  const safe = removePrivateData(`Cannot read property 'price' of undefined ${PRIVATE}`);
  for (const secret of SECRETS) assert.ok(!safe.includes(secret), safe);
  assert.match(safe, /Cannot read property 'price' of undefined/);
});

test("a report holds only the allowed parts", () => {
  const report = onlySafeParts({
    type: undefined,
    release: "app@1.0.6",
    user: { id: "65f0", email: "asha@example.com" },
    request: { url: "https://host/98765" },
    breadcrumbs: [{ message: PRIVATE }],
    contexts: { device: { name: "asha" } },
    extra: { body: PRIVATE },
    tags: { system: "android 34", phone: "9876543210" },
    exception: { values: [{ type: "TypeError", value: PRIVATE, stacktrace: { frames: [{ filename: "https://host/_next/static/a.js?x=98765", lineno: 1, vars: { a: "asha" } }] } }] },
  });
  const text = JSON.stringify(report);
  for (const secret of SECRETS) assert.ok(!text.includes(secret), text);
  assert.equal(report.release, "app@1.0.6");
  const [line] = report.exception.values[0].stacktrace.frames;
  assert.deepEqual([line.filename, line.lineno], ["app:///_next/static/a.js", 1]);
});

test("failed requests are skipped, and one start sends at most 5 reports", () => {
  assert.equal(onlySafeParts({}, { originalException: { isAxiosError: true } }), null);
  const results = Array.from({ length: 10 }, () => onlySafeParts({}));
  assert.equal(results.filter(Boolean).length, 4, "one was sent by the test above");
  assert.equal(results.at(-1), null);
});
