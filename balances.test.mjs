// تشغيل: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const pick = (from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a); assert.ok(a >= 0 && b > a, from); return src.slice(a, b); };
const { calcBalances, manualSplitsError, esc } = new Function("people", "expenses", "payments",
  pick("function esc(", "function showErr(") + pick("function manualSplitsError(", "function updateManualPreview(") +
  pick("function calcBalances(", "function calcSettlements(") + "return {calcBalances, manualSplitsError, esc}")([], [], []);

const manual = { amount: 100, payer: "A", split: ["A", "B"], useManual: true, manualSplits: [{ name: "A", amount: 10 }, { name: "B", amount: 90 }] };
const ded = [{ person: "B", amount: 20, onPeople: ["B"] }];

test("balances", () => {
  assert.deepEqual(calcBalances(["A", "B"], [manual], []), { A: 90, B: -90 });
  // بيانات قديمة: خصم محفوظ مع تقسيم يدوي لا يُحسب مرتين
  assert.deepEqual(calcBalances(["A", "B"], [{ ...manual, deductions: ded }], []), { A: 90, B: -90 });
  assert.deepEqual(calcBalances(["A", "B"], [{ amount: 100, payer: "A", split: ["A", "B"], deductions: ded }], [{ from: "B", to: "A", amount: 10 }]), { A: 50, B: -50 });
});
test("manual splits must equal the amount", () => {
  assert.equal(manualSplitsError(manual.manualSplits, 100), "");
  assert.notEqual(manualSplitsError(manual.manualSplits, 200), "");
  assert.notEqual(manualSplitsError([], 100), "");
});
test("esc", () => assert.equal(esc(`<a b="c" d='e'>&`), "&#60;a b=&#34;c&#34; d=&#39;e&#39;&#62;&#38;"));
