type Props = {
  /** The saved text, exactly as it was found */
  raw: string;
  onStartAgain: () => void;
};

export function DamagedData({ raw, onStartAgain }: Props) {
  function download() {
    const url = URL.createObjectURL(new Blob([raw], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "job-tracker-damaged.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="problem" role="alert">
      <h2>Your saved applications could not be read</h2>
      <p>
        The data in this browser is damaged. Nothing has been changed or deleted. Download a copy
        first if you want to keep what is there, then start again with an empty list.
      </p>
      <div className="actions">
        <button type="button" onClick={download}>
          Download a copy
        </button>
        <button type="button" className="secondary" onClick={onStartAgain}>
          Delete it and start again
        </button>
      </div>
    </section>
  );
}
