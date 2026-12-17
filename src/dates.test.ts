import { afterEach, expect, test, vi } from "vitest";
import { today } from "./dates";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("uses the local date, not the UTC date", () => {
  vi.stubEnv("TZ", "Asia/Kolkata");
  vi.useFakeTimers();
  // 2 am on 17 December in India is still 16 December in UTC
  vi.setSystemTime(new Date("2026-12-16T20:30:00Z"));

  expect(today()).toBe("2026-12-17");
});
