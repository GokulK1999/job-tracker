import { formatDate } from "./dates";
import type { JobApplication } from "./types";

type Props = {
  applications: JobApplication[];
};

export function ApplicationList({ applications }: Props) {
  if (applications.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">No applications yet</p>
        <p>Add the last job you applied for, and it will appear here.</p>
      </div>
    );
  }

  // toSorted returns a copy. sort would change the array held in state.
  const newestFirst = applications.toSorted((a, b) => b.appliedOn.localeCompare(a.appliedOn));

  return (
    <ul className="list">
      {newestFirst.map((application) => (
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
        </li>
      ))}
    </ul>
  );
}
