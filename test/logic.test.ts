import { test } from "node:test";
import assert from "node:assert/strict";
import { byCategory, byMonth, toCsv, total, type Expense } from "../src/logic.ts";

const items: Expense[] = [
  { id: "1", date: "2026-11-03", category: "Groceries", note: "Market", amount: 10.1 },
  { id: "2", date: "2026-12-01", category: "Rent", note: "Room", amount: 300 },
  { id: "3", date: "2026-12-05", category: "Groceries", note: '=SUM(A1) "x"', amount: 20.2 },
];

test("totals without floating point noise", () => assert.equal(total(items), 330.3));

test("groups by category, largest first", () =>
  assert.deepEqual(byCategory(items), [["Rent", 300], ["Groceries", 30.3]]));

test("groups by month in order", () =>
  assert.deepEqual(byMonth(items), [["2026-11", 10.1], ["2026-12", 320.2]]));

test("CSV escapes quotes and formulas", () =>
  assert.match(toCsv(items), /"'=SUM\(A1\) ""x""",20\.20/));
