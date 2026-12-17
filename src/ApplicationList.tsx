import { formatDate } from "./dates";
import { getFollowUp, matchesFilter, sortApplications } from "./followUps";
import type { Filter, JobApplication } from "./types";

type Props = {
  applications: JobApplication[];
  filter: Filter;
  today: string;
  onShowAll: () => void;
  onEdit: (application: JobApplication) => void;
  onDelete: (application: JobApplication) => void;
  onFollowedUp: (application: JobApplication) => void;
};

export function ApplicationList({
  applications,
  filter,
  today,
  onShowAll,
  onEdit,
  onDelete,
  onFollowedUp,
}: Props) {
  if (applications.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">No applications yet</p>
        <p>Add the last job you applied for, and it will appear here.</p>
      </div>
    );
  }

  const visible = applications.filter((item) => matchesFilter(item, filter, today));

  // Nothing saved and nothing matching are different, so they say different things
  if (visible.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">
          {filter === "Due"
            ? "No follow-ups due today or overdue"
            : `No applications with the status ${filter}`}
        </p>
        <p>Your other applications are hidden by the filter.</p>
        <button type="button" className="secondary" onClick={onShowAll}>
          Show all
        </button>
      </div>
    );
  }

  return (
    <ul className="list">
      {sortApplications(visible, today).map((application) => {
        const name = `${application.role} at ${application.company}`;
        const followUp = getFollowUp(application, today);
        const due = followUp === "overdue" || followUp === "today";

        return (
          <li key={application.id} className="item">
            <div>
              <h3>{application.role}</h3>
              <p className="company">{application.company}</p>
            </div>
            <span className={`status status-${application.status.toLowerCase()}`}>
              {application.status}
            </span>
            <p className="dates">
              Applied {formatDate(application.appliedOn)}
              {followUp === "later" && `, follow up ${formatDate(application.followUpOn)}`}
            </p>
            {due && (
              <p className="due">
                {followUp === "today"
                  ? "Follow up today"
                  : `Follow-up overdue since ${formatDate(application.followUpOn)}`}
              </p>
            )}
            <div className="actions">
              {due && (
                <button
                  type="button"
                  aria-label={`Mark as followed up: ${name}`}
                  onClick={() => onFollowedUp(application)}
                >
                  Mark as followed up
                </button>
              )}
              <button
                type="button"
                className="secondary"
                id={`edit-${application.id}`}
                aria-label={`Edit ${name}`}
                onClick={() => onEdit(application)}
              >
                Edit
              </button>
              <button
                type="button"
                className="secondary"
                aria-label={`Delete ${name}`}
                onClick={() => onDelete(application)}
              >
                Delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
