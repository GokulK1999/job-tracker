import type { ApplicationDraft } from "./types";

export type DraftErrors = Partial<Record<keyof ApplicationDraft, string>>;

/** YYYY-MM-DD strings sort in date order, so they can be compared directly. */
export function validateDraft(draft: ApplicationDraft, today: string): DraftErrors {
  const errors: DraftErrors = {};

  if (!draft.company.trim()) {
    errors.company = "Enter the company name.";
  }
  if (!draft.role.trim()) {
    errors.role = "Enter the role you applied for.";
  }
  if (!draft.appliedOn) {
    errors.appliedOn = "Enter the date you applied.";
  } else if (draft.appliedOn > today) {
    errors.appliedOn = "Enter today's date or an earlier one.";
  }
  if (draft.followUpOn && draft.appliedOn && draft.followUpOn < draft.appliedOn) {
    errors.followUpOn = "Enter a date on or after the day you applied.";
  }

  return errors;
}
