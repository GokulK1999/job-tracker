import { formatDate } from "./dates";
import type { Filter, JobApplication } from "./types";

type Props = {
  applications: JobApplication[];
  filter: Filter;
  onShowAll: () => void;
  onEdit: (application: JobApplication) => void;
  onDelete: (application: JobApplication) => void;
};

export function ApplicationList({ applications, filter, onShowAll, onEdit, onDelete }: Props) {
  if (applications.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">No applications yet</p>
        <p>Add the last job you applied for, and it will appear here.</p>
      </div>
    );
  }

  const visible = applications.filter(({ status }) => filter === "All" || status === filter);

  // Nothing saved and nothing matching are different, so they say different things
  if (visible.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">No applications with the status {filter}</p>
        <p>Your other applications are hidden by the filter.</p>
        <button type="button" className="secondary" onClick={onShowAll}>
          Show all
        </button>
      </div>
    );
  }

  // toSorted returns a copy. sort would change the array held in state.
  const newestFirst = visible.toSorted((a, b) => b.appliedOn.localeCompare(a.appliedOn));

  return (
    <ul className="list">
      {newestFirst.map((application) => {
        const name = `${application.role} at ${application.company}`;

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
              {application.followUpOn && `, follow up ${formatDate(application.followUpOn)}`}
            </p>
            <div className="actions">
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
