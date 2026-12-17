import type { Filter, JobApplication } from "./types";

export type FollowUp = "overdue" | "today" | "later" | "none";

/** An offer or a rejection ends the process, so there is nothing left to chase. */
export function getFollowUp(application: JobApplication, today: string): FollowUp {
  const isOpen = application.status === "Applied" || application.status === "Interview";
  if (!isOpen || !application.followUpOn) {
    return "none";
  }
  if (application.followUpOn < today) {
    return "overdue";
  }
  return application.followUpOn === today ? "today" : "later";
}

export function isDue(application: JobApplication, today: string): boolean {
  return ["overdue", "today"].includes(getFollowUp(application, today));
}

export function matchesFilter(application: JobApplication, filter: Filter, today: string): boolean {
  if (filter === "All") {
    return true;
  }
  return filter === "Due" ? isDue(application, today) : application.status === filter;
}

/** Due follow-ups first, oldest first. Then everything else, newest application first. */
export function sortApplications(applications: JobApplication[], today: string): JobApplication[] {
  // toSorted returns a copy. sort would change the array held in state.
  return applications.toSorted((a, b) => {
    const aDue = isDue(a, today);
    const bDue = isDue(b, today);
    if (aDue && bDue) {
      return a.followUpOn.localeCompare(b.followUpOn);
    }
    if (aDue !== bDue) {
      return aDue ? -1 : 1;
    }
    return b.appliedOn.localeCompare(a.appliedOn);
  });
}
