import assert from "node:assert/strict";
import test from "node:test";
import {
  assertIndependentReviewer,
  assertRequiredEvidence,
} from "@/lib/quality";

test("reviewer cannot review their own submission", () => {
  assert.throws(
    () =>
      assertIndependentReviewer({
        reviewerId: "worker-1",
        submittingDeveloperId: "worker-1",
      }),
    /independent/,
  );
});

test("required criterion evidence blocks approval when missing", () => {
  assert.throws(
    () =>
      assertRequiredEvidence(
        [
          { checklistItemId: "criterion-1", required: true },
          { checklistItemId: "criterion-2", required: true },
        ],
        [{ checklistItemId: "criterion-1", status: "PASS" }],
      ),
    /criterion-2/,
  );
});

test("passing evidence allows approval", () => {
  assert.doesNotThrow(() =>
    assertRequiredEvidence(
      [{ checklistItemId: "criterion-1", required: true }],
      [{ checklistItemId: "criterion-1", status: "PASS" }],
    ),
  );
});
