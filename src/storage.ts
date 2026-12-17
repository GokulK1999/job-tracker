import { STATUSES, type JobApplication } from "./types";

export const STORAGE_KEY = "job-tracker:applications";

export type LoadResult =
  | { status: "ok"; applications: JobApplication[] }
  | { status: "damaged"; raw: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isDate(value: unknown): value is string {
  return typeof value === "string" && DATE.test(value) && !Number.isNaN(Date.parse(value));
}

function isJobApplication(value: unknown): value is JobApplication {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.company === "string" &&
    typeof item.role === "string" &&
    STATUSES.some((status) => status === item.status) &&
    isDate(item.appliedOn) &&
    (item.followUpOn === "" || isDate(item.followUpOn))
  );
}

/** Checks saved text instead of trusting it. null means nothing has been saved. */
export function parseApplications(raw: string | null): LoadResult {
  if (raw === null) {
    return { status: "ok", applications: [] };
  }
  try {
    const data: unknown = JSON.parse(raw);
    if (Array.isArray(data) && data.every(isJobApplication)) {
      return { status: "ok", applications: data };
    }
  } catch {
    // Not valid JSON, so it is reported as damaged below
  }
  return { status: "damaged", raw };
}

export function loadApplications(): LoadResult {
  try {
    return parseApplications(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage is blocked. Saving will fail too, and Tracker tells the user then.
    return { status: "ok", applications: [] };
  }
}

/** Returns false when the browser blocks storage or it is full. */
export function saveApplications(applications: JobApplication[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    return true;
  } catch {
    return false;
  }
}

export function clearApplications(): void {
  localStorage.removeItem(STORAGE_KEY);
}
