import assert from "node:assert/strict";
import test from "node:test";
import { rankDispatchCandidates } from "@/lib/dispatch";
import { evaluateEligibility, type EligibilityInput } from "@/lib/eligibility";

const now = new Date("2027-01-01T12:00:00Z");
const eligible: EligibilityInput = {
  requiredDisciplineId: "engineering",
  requiredTemplateVersionId: "release-qa-v1",
  requiredTier: "ENTRY",
  profile: { disciplineId: "engineering", tier: "ENTRY", eligible: true },
  qualification: {
    templateVersionId: "release-qa-v1",
    status: "PASSED",
    expiresAt: new Date("2027-02-01T00:00:00Z"),
  },
  availability: {
    expiresAt: new Date("2027-01-01T14:00:00Z"),
    endedAt: null,
  },
  now,
};

test("eligibility rejects wrong discipline and tier", () => {
  const result = evaluateEligibility({
    ...eligible,
    requiredTier: "QUALIFIED",
    profile: { disciplineId: "accounting", tier: "ENTRY", eligible: true },
  });
  assert.equal(result.eligible, false);
  assert.deepEqual(result.reasonCodes, ["WRONG_DISCIPLINE"]);

  const tierResult = evaluateEligibility({
    ...eligible,
    requiredTier: "QUALIFIED",
  });
  assert.deepEqual(tierResult.reasonCodes, ["TIER_TOO_LOW"]);
});

test("eligibility rejects missing, failed, and expired qualifications", () => {
  assert.deepEqual(
    evaluateEligibility({ ...eligible, qualification: null }).reasonCodes,
    ["QUALIFICATION_MISSING"],
  );
  assert.deepEqual(
    evaluateEligibility({
      ...eligible,
      qualification: { ...eligible.qualification!, status: "PENDING" },
    }).reasonCodes,
    ["QUALIFICATION_NOT_PASSED"],
  );
  assert.deepEqual(
    evaluateEligibility({
      ...eligible,
      qualification: {
        ...eligible.qualification!,
        expiresAt: new Date("2026-12-31T00:00:00Z"),
      },
    }).reasonCodes,
    ["QUALIFICATION_EXPIRED"],
  );
});

test("eligibility requires an active availability session", () => {
  assert.deepEqual(evaluateEligibility({ ...eligible, availability: null }).reasonCodes, [
    "OFFLINE",
  ]);
  assert.deepEqual(
    evaluateEligibility({
      ...eligible,
      availability: {
        expiresAt: new Date("2026-12-31T00:00:00Z"),
        endedAt: null,
      },
    }).reasonCodes,
    ["AVAILABILITY_EXPIRED"],
  );
});

test("dispatch ranking is deterministic with persisted reason-ready output", () => {
  const result = rankDispatchCandidates([
    {
      developerId: "worker-b",
      reviewPassRate: 0.9,
      jobsCompleted: 4,
      eligibility: eligible,
    },
    {
      developerId: "worker-a",
      reviewPassRate: 0.9,
      jobsCompleted: 4,
      eligibility: eligible,
    },
    {
      developerId: "worker-z",
      reviewPassRate: 1,
      jobsCompleted: 0,
      eligibility: { ...eligible, availability: null },
    },
  ]);
  assert.deepEqual(result.map((candidate) => candidate.developerId), [
    "worker-a",
    "worker-b",
    "worker-z",
  ]);
  assert.deepEqual(result[2].reasonCodes, ["OFFLINE"]);
});
