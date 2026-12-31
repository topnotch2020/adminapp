// Run with: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { test } from "node:test";
import { listingStatus, statusGroupLabel } from "../src/lib/labels.ts";

const rejection = { reason: "Photos are blurred", rejectedAt: "2026-12-28T10:00:00.000Z" };

test("a rejected listing shows as Rejected and an unfinished one as Draft", () => {
  assert.deepEqual(listingStatus({ status: "DRAFTED", rejection }), { label: "Rejected", tone: "danger" });
  assert.equal(listingStatus({ status: "DRAFTED" }).label, "Draft");
});

test("a rejection does not hide any other status", () => {
  assert.equal(listingStatus({ status: "UNVERIFIED", rejection }).label, "Pending Review");
  assert.equal(listingStatus({ status: "VERIFIED" }).label, "Live");
  assert.equal(listingStatus({ status: "EXPIRED", rejection }).label, "Expired");
});

test("filters and totals name both kinds that share a status", () => {
  assert.equal(statusGroupLabel("DRAFTED"), "Draft or rejected");
  assert.equal(statusGroupLabel("VERIFIED"), "Live");
});
