export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"] as const;

export type Status = (typeof STATUSES)[number];

export type JobApplication = {
  id: string;
  company: string;
  role: string;
  status: Status;
  /** YYYY-MM-DD */
  appliedOn: string;
  /** YYYY-MM-DD, or an empty string when no follow-up is planned */
  followUpOn: string;
};

/** Which applications the list shows. */
export type Filter = Status | "All";

/** What the form collects. The id is added when it is saved. */
export type ApplicationDraft = Omit<JobApplication, "id">;
