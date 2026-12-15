import assert from "node:assert/strict";
import { test } from "node:test";
import { dateInRange, utcDate } from "../../lib/format.ts";

test("utcDate reads the UTC calendar date, not the local one", () => {
  assert.equal(utcDate("2026-12-16T02:00:00Z"), "2026-12-16");
  assert.equal(utcDate("2026-12-16T23:30:00-05:00"), "2026-12-17");
});

test("utcDate keeps date-only values on the same day", () => {
  assert.equal(utcDate("2026-12-16"), "2026-12-16");
  assert.equal(utcDate("2026-12-16T00:00:00.000Z"), "2026-12-16");
});

test("dateInRange includes findings on the same UTC day", () => {
  assert.equal(dateInRange("2026-12-16T02:00:00Z", "2026-12-16", "2026-12-16"), true);
  assert.equal(dateInRange("2026-12-16T23:59:59.999Z", "2026-12-16", "2026-12-16"), true);
});

test("dateInRange excludes a local-midnight finding that falls on the next UTC day", () => {
  assert.equal(dateInRange("2026-12-16T23:30:00-05:00", "2026-12-16", "2026-12-16"), false);
  assert.equal(dateInRange("2026-12-15T23:30:00-05:00", "2026-12-16", "2026-12-16"), true);
});

test("dateInRange treats missing bounds as open", () => {
  assert.equal(dateInRange("2026-12-16T02:00:00Z", "", "2026-12-16"), true);
  assert.equal(dateInRange("2026-12-16T02:00:00Z", "2026-12-17", ""), false);
  assert.equal(dateInRange(undefined, "2026-12-16", "2026-12-16"), false);
});
