import { expect, test } from "vitest";
import type { ApplicationDraft } from "./types";
import { validateDraft } from "./validation";

const TODAY = "2026-12-17";

const valid: ApplicationDraft = {
  company: "Acme",
  role: "Frontend developer",
  status: "Applied",
  appliedOn: "2026-12-10",
  followUpOn: "2026-12-20",
};

test("accepts a complete draft, with or without a follow-up date", () => {
  expect(validateDraft(valid, TODAY)).toEqual({});
  expect(validateDraft({ ...valid, followUpOn: "" }, TODAY)).toEqual({});
});

test("treats spaces as an empty company or role", () => {
  const errors = validateDraft({ ...valid, company: "  ", role: " " }, TODAY);
  expect(Object.keys(errors)).toEqual(["company", "role"]);
});

test("accepts today as the date applied, but not tomorrow", () => {
  const draft = { ...valid, followUpOn: "" };
  expect(validateDraft({ ...draft, appliedOn: TODAY }, TODAY)).toEqual({});
  expect(validateDraft({ ...draft, appliedOn: "2026-12-18" }, TODAY)).toHaveProperty("appliedOn");
});

test("rejects a follow-up before the date applied", () => {
  expect(validateDraft({ ...valid, followUpOn: "2026-12-09" }, TODAY)).toHaveProperty("followUpOn");
});
