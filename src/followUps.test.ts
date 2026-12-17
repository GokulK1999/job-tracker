import { expect, test } from "vitest";
import { getFollowUp, sortApplications } from "./followUps";
import type { JobApplication } from "./types";

const TODAY = "2026-12-17";

function application(changes: Partial<JobApplication>): JobApplication {
  return {
    id: "1",
    company: "Acme",
    role: "Frontend developer",
    status: "Applied",
    appliedOn: "2026-12-01",
    followUpOn: "",
    ...changes,
  };
}

test("tells overdue, today and later apart", () => {
  expect(getFollowUp(application({ followUpOn: "2026-12-16" }), TODAY)).toBe("overdue");
  expect(getFollowUp(application({ followUpOn: "2026-12-17" }), TODAY)).toBe("today");
  expect(getFollowUp(application({ followUpOn: "2026-12-18" }), TODAY)).toBe("later");
  expect(getFollowUp(application({ followUpOn: "" }), TODAY)).toBe("none");
});

test("does not chase an offer or a rejection", () => {
  const followUpOn = "2026-12-16";
  expect(getFollowUp(application({ status: "Offer", followUpOn }), TODAY)).toBe("none");
  expect(getFollowUp(application({ status: "Rejected", followUpOn }), TODAY)).toBe("none");
});

test("puts due follow-ups first, then the newest applications", () => {
  const list = [
    application({ id: "old", appliedOn: "2026-11-01" }),
    application({ id: "new", appliedOn: "2026-12-15" }),
    application({ id: "due today", followUpOn: "2026-12-17" }),
    application({ id: "overdue", followUpOn: "2026-12-10" }),
  ];

  const sorted = sortApplications(list, TODAY);

  expect(sorted.map((item) => item.id)).toEqual(["overdue", "due today", "new", "old"]);
  // The original must not change, because it is React state
  expect(list[0].id).toBe("old");
});
