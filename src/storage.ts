import type { JobApplication } from "./types";

const STORAGE_KEY = "job-tracker:applications";

export function loadApplications(): JobApplication[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveApplications(applications: JobApplication[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}
