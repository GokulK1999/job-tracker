import { expect, test } from "vitest";
import { parseApplications } from "./storage";

const saved = {
  id: "1",
  company: "Acme",
  role: "Frontend developer",
  status: "Applied",
  appliedOn: "2026-12-10",
  followUpOn: "",
};

test("starts with an empty list when nothing is saved", () => {
  expect(parseApplications(null)).toEqual({ status: "ok", applications: [] });
});

test("reads back what was saved", () => {
  const raw = JSON.stringify([saved]);
  expect(parseApplications(raw)).toEqual({ status: "ok", applications: [saved] });
});

test.each([
  ["invalid JSON", "[{"],
  ["something other than a list", "{}"],
  ["an unknown status", JSON.stringify([{ ...saved, status: "Ghosted" }])],
  ["an impossible date", JSON.stringify([{ ...saved, appliedOn: "2026-99-99" }])],
  ["a missing field", JSON.stringify([{ id: "1" }])],
])("reports %s as damaged and keeps the original text", (_, raw) => {
  expect(parseApplications(raw)).toEqual({ status: "damaged", raw });
});
