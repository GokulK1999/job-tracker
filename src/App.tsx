import { useEffect, useState } from "react";
import { ApplicationForm } from "./ApplicationForm";
import { ApplicationList } from "./ApplicationList";
import { loadApplications, saveApplications } from "./storage";
import type { ApplicationDraft, JobApplication } from "./types";

export function App() {
  const [applications, setApplications] = useState<JobApplication[]>(loadApplications);
  const [message, setMessage] = useState("");

  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  function addApplication(draft: ApplicationDraft) {
    setApplications((current) => [...current, { ...draft, id: crypto.randomUUID() }]);
    setMessage(`Added ${draft.role} at ${draft.company}.`);
  }

  return (
    <div className="page">
      <header>
        <h1>Job tracker</h1>
        <p>Where you applied, how it is going and when to follow up.</p>
      </header>

      <main>
        <ApplicationForm onAdd={addApplication} />

        <section aria-labelledby="list-heading">
          <h2 id="list-heading">Applications ({applications.length})</h2>
          <p className="message" role="status">
            {message}
          </p>
          <ApplicationList applications={applications} />
        </section>
      </main>
    </div>
  );
}
