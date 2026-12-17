import { useEffect, useRef, useState } from "react";
import { ApplicationForm } from "./ApplicationForm";
import { ApplicationList } from "./ApplicationList";
import { today } from "./dates";
import { isDue, matchesFilter } from "./followUps";
import { parseApplications, saveApplications, STORAGE_KEY } from "./storage";
import { STATUSES, type ApplicationDraft, type Filter, type JobApplication } from "./types";

type Props = {
  initialApplications: JobApplication[];
};

export function Tracker({ initialApplications }: Props) {
  const [applications, setApplications] = useState(initialApplications);
  const [saveFailed, setSaveFailed] = useState(false);
  const [editing, setEditing] = useState<JobApplication | null>(null);
  const [lastDeleted, setLastDeleted] = useState<JobApplication | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [message, setMessage] = useState("");

  const now = today();

  // The id of an element to focus once the next render has put it on the page
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    setSaveFailed(!saveApplications(applications));
  }, [applications]);

  // Pick up changes made in another tab, so this one does not overwrite them
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY) {
        const result = parseApplications(event.newValue);
        if (result.status === "ok") {
          setApplications(result.applications);
        }
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (focusNext.current) {
      document.getElementById(focusNext.current)?.focus();
      focusNext.current = null;
    }
  });

  function saveDraft(draft: ApplicationDraft) {
    const name = `${draft.role} at ${draft.company}`;
    const saved: JobApplication = { ...draft, id: editing?.id ?? crypto.randomUUID() };

    if (editing) {
      setApplications((current) =>
        current.some((item) => item.id === saved.id)
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : // It was deleted in another tab while being edited here
            [...current, saved],
      );
      setMessage(`Saved changes to ${name}.`);
      focusNext.current = `edit-${editing.id}`;
      setEditing(null);
    } else {
      setApplications((current) => [...current, saved]);
      setMessage(`Added ${name}.`);
    }

    setLastDeleted(null);
    // Do not let the filter hide what was just saved
    if (!matchesFilter(saved, filter, now)) {
      setFilter("All");
    }
  }

  function cancelEditing() {
    if (editing) {
      focusNext.current = `edit-${editing.id}`;
    }
    setEditing(null);
  }

  function deleteApplication(application: JobApplication) {
    setApplications((current) => current.filter((item) => item.id !== application.id));
    setLastDeleted(application);
    setMessage(`Deleted ${application.role} at ${application.company}.`);
    focusNext.current = "undo";

    if (editing?.id === application.id) {
      setEditing(null);
    }
  }

  function undoDelete() {
    if (!lastDeleted) {
      return;
    }
    setApplications((current) => [...current, lastDeleted]);
    setMessage(`Restored ${lastDeleted.role} at ${lastDeleted.company}.`);
    focusNext.current = `edit-${lastDeleted.id}`;
    if (!matchesFilter(lastDeleted, filter, now)) {
      setFilter("All");
    }
    setLastDeleted(null);
  }

  function markFollowedUp(application: JobApplication) {
    setApplications((current) =>
      current.map((item) => (item.id === application.id ? { ...item, followUpOn: "" } : item)),
    );
    setMessage(`Cleared the follow-up for ${application.role} at ${application.company}.`);
    setLastDeleted(null);
    // The item leaves the "due" list, so its own buttons may be gone
    focusNext.current = filter === "Due" ? "filter" : `edit-${application.id}`;
  }

  function showAll() {
    setFilter("All");
    focusNext.current = "filter";
  }

  const dueCount = applications.filter((item) => isDue(item, now)).length;

  return (
    <div className="tracker">
      <ApplicationForm
        // A new key gives the form fresh state when switching between applications
        key={editing?.id ?? "new"}
        editing={editing}
        onSave={saveDraft}
        onCancel={cancelEditing}
      />

      <section aria-labelledby="list-heading">
        {saveFailed && (
          <div className="problem" role="alert">
            <p>
              <strong>Your latest changes are not saved.</strong> This browser is blocking storage,
              or it is full. Keep this tab open, allow site data or free up space, then try again.
            </p>
            <button
              type="button"
              className="secondary"
              onClick={() => setSaveFailed(!saveApplications(applications))}
            >
              Try again
            </button>
          </div>
        )}

        <div className="list-header">
          <h2 id="list-heading">Applications ({applications.length})</h2>
          {applications.length > 0 && (
            <div className="filter">
              <label htmlFor="filter">Show</label>
              <select
                id="filter"
                value={filter}
                onChange={(event) => setFilter(event.target.value as Filter)}
              >
                <option>All</option>
                <option value="Due">Follow-up due ({dueCount})</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status} ({applications.filter((item) => item.status === status).length})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="feedback">
          <p role="status">{message}</p>
          {lastDeleted && (
            <button type="button" id="undo" className="secondary" onClick={undoDelete}>
              Undo
            </button>
          )}
        </div>

        <ApplicationList
          applications={applications}
          filter={filter}
          today={now}
          onShowAll={showAll}
          onEdit={setEditing}
          onDelete={deleteApplication}
          onFollowedUp={markFollowedUp}
        />
      </section>
    </div>
  );
}
