import { useEffect, useRef, useState } from "react";
import { ApplicationForm } from "./ApplicationForm";
import { ApplicationList } from "./ApplicationList";
import { loadApplications, saveApplications } from "./storage";
import { STATUSES, type ApplicationDraft, type Filter, type JobApplication } from "./types";

export function App() {
  const [applications, setApplications] = useState<JobApplication[]>(loadApplications);
  const [editing, setEditing] = useState<JobApplication | null>(null);
  const [lastDeleted, setLastDeleted] = useState<JobApplication | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [message, setMessage] = useState("");

  // The id of an element to focus once the next render has put it on the page
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  useEffect(() => {
    if (focusNext.current) {
      document.getElementById(focusNext.current)?.focus();
      focusNext.current = null;
    }
  });

  function saveDraft(draft: ApplicationDraft) {
    const name = `${draft.role} at ${draft.company}`;

    if (editing) {
      setApplications((current) =>
        current.map((item) => (item.id === editing.id ? { ...draft, id: item.id } : item)),
      );
      setMessage(`Saved changes to ${name}.`);
      focusNext.current = `edit-${editing.id}`;
      setEditing(null);
    } else {
      setApplications((current) => [...current, { ...draft, id: crypto.randomUUID() }]);
      setMessage(`Added ${name}.`);
    }

    setLastDeleted(null);
    // Do not let the filter hide what was just saved
    if (filter !== draft.status) {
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
    if (filter !== lastDeleted.status) {
      setFilter("All");
    }
    setLastDeleted(null);
  }

  function showAll() {
    setFilter("All");
    focusNext.current = "filter";
  }

  return (
    <div className="page">
      <header>
        <h1>Job tracker</h1>
        <p>Where you applied, how it is going and when to follow up.</p>
      </header>

      <main>
        <ApplicationForm
          // A new key gives the form fresh state when switching between applications
          key={editing?.id ?? "new"}
          editing={editing}
          onSave={saveDraft}
          onCancel={cancelEditing}
        />

        <section aria-labelledby="list-heading">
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
            onShowAll={showAll}
            onEdit={setEditing}
            onDelete={deleteApplication}
          />
        </section>
      </main>
    </div>
  );
}
