import assert from "node:assert/strict";
import test from "node:test";
import { getOutstandingResultFees } from "../services/resultFeeEligibility.js";

test("allows result access when recorded payments cover current fees and arrears", () => {
  const balance = getOutstandingResultFees(
    [{ school_fees_current: 5000, school_fees_arrears: 2000 }],
    [{ amount_paid: 7000, status: "Paid" }],
  );

  assert.equal(balance, 0);
});

test("keeps result access locked while assigned fees remain unpaid", () => {
  const balance = getOutstandingResultFees(
    [
      { school_fees_current: 5000, school_fees_arrears: 2000 },
      { school_fees_current: 5000, school_fees_arrears: 2000 },
    ],
    [
      { amount_paid: 4000, status: "Paid" },
      { amount_paid: 1000, status: "Partial" },
      { amount_paid: 10000, status: "Pending" },
    ],
  );

  assert.equal(balance, 2000);
});

test("uses the latest recorded payment balance when results have no fee assessment", () => {
  const balance = getOutstandingResultFees(
    [{ school_fees_current: 0, school_fees_arrears: 0 }],
    [
      { balance: 500, payment_date: "2026-01-01", status: "Paid" },
      { balance: 250, payment_date: "2026-02-01", status: "Paid" },
    ],
  );

  assert.equal(balance, 250);
});

test("does not allow access when a pending payment has an outstanding balance", () => {
  const balance = getOutstandingResultFees([], [
    { balance: 1000, status: "Pending" },
  ]);

  assert.equal(balance, 1000);
});
