import { useState } from "react";
import { DamagedData } from "./DamagedData";
import { clearApplications, loadApplications } from "./storage";
import { Tracker } from "./Tracker";

export function App() {
  const [loaded, setLoaded] = useState(loadApplications);

  function startAgain() {
    clearApplications();
    setLoaded({ status: "ok", applications: [] });
  }

  return (
    <div className="page">
      <header>
        <h1>Job tracker</h1>
        <p>Where you applied, how it is going and when to follow up.</p>
      </header>

      <main>
        {/* Tracker saves on every change, so it must not run while the saved data is unreadable */}
        {loaded.status === "damaged" ? (
          <DamagedData raw={loaded.raw} onStartAgain={startAgain} />
        ) : (
          <Tracker initialApplications={loaded.applications} />
        )}
      </main>
    </div>
  );
}
