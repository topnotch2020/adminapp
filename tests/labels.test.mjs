// Run with: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { test } from "node:test";
import { expiryText, formatPhone, sanitizeIndianMobile } from "../src/lib/labels.ts";

test("a pasted phone number is reduced to its 10 digits", () => {
  for (const pasted of ["9876543210", "+91 98765 43210", "09876543210"]) {
    assert.equal(sanitizeIndianMobile(pasted), "9876543210");
  }
  assert.equal(formatPhone("919876543210"), "+91 98765 43210");
});

test("expiry reads correctly before, on and after the day", () => {
  const inHours = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString();
  assert.equal(expiryText(inHours(11.5 * 24)), "12d left");
  assert.equal(expiryText(inHours(-1)), "Expires today");
  assert.equal(expiryText(inHours(-3.5 * 24)), "Expired 3d ago");
  assert.equal(expiryText(undefined), "No expiry");
});
