import { useState } from "react";
import { DOWNLOAD_STATES } from "../../config/ui";
import { downloadReport } from "../../services/insightsService";

const labels = {
  [DOWNLOAD_STATES.idle]: "Export all records as CSV",
  [DOWNLOAD_STATES.working]: "Preparing CSV…",
  [DOWNLOAD_STATES.done]: "Export all records as CSV",
  [DOWNLOAD_STATES.failed]: "Retry CSV export",
};

export default function RecordsExport() {
  const [state, setState] = useState(DOWNLOAD_STATES.idle);

  async function download() {
    setState(DOWNLOAD_STATES.working);
    try {
      await downloadReport();
      setState(DOWNLOAD_STATES.done);
    } catch {
      setState(DOWNLOAD_STATES.failed);
    }
  }

  return (
    <div className="dashboard-export">
      <button className="secondary-button" type="button" onClick={download}
        disabled={state === DOWNLOAD_STATES.working}>{labels[state]}</button>
      {state === DOWNLOAD_STATES.done && <small role="status">CSV downloaded.</small>}
      {state === DOWNLOAD_STATES.failed && <small role="alert">CSV export failed.</small>}
    </div>
  );
}
