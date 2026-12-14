import { useEffect, useState } from "react";
import { CROSS_MARKET } from "../../content/crossMarket";
import { saveAssessment } from "../../services/crossMarketService";
import { formatDateTime } from "../../utils/date";

const TEXT = CROSS_MARKET.assessment;

function blankForm(assessment) {
  return {
    notice_type: assessment?.notice_type || "unclear",
    scope: assessment?.scope || "unclear",
    note: assessment?.note || "",
  };
}

export default function AssessmentPanel({ recordId, assessment, questions, available, suggestion, onSaved }) {
  const [form, setForm] = useState(() => blankForm(assessment));
  const [state, setState] = useState({ busy: false, error: "", message: "" });

  const savedAt = assessment?.reviewed_at;
  useEffect(() => {
    setForm(blankForm(assessment));
    // Reset the fields when a new assessment is stored, but keep any
    // "saved" message: it belongs to the same notice.
  }, [recordId, savedAt]);
  useEffect(() => setState({ busy: false, error: "", message: "" }), [recordId]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setState((current) => ({ ...current, message: "" }));
  }

  async function submit(event) {
    event.preventDefault();
    setState({ busy: true, error: "", message: "" });
    try {
      await saveAssessment(recordId, form);
      setState({ busy: false, error: "", message: TEXT.saved });
      onSaved();
    } catch (error) {
      setState({ busy: false, error: error.message || TEXT.error, message: "" });
    }
  }

  return (
    <section className="cm-section" aria-labelledby="cm-assessment-heading">
      <h3 id="cm-assessment-heading">{TEXT.heading}</h3>
      <p className="cm-muted">{TEXT.intro}</p>
      {suggestion && suggestion !== "unclear" ? (
        <p className="cm-hint-line">{TEXT.aiSuggests(CROSS_MARKET.noticeTypes[suggestion])}</p>
      ) : null}
      {assessment ? (
        <p className={assessment.outdated ? "cm-warning" : "cm-muted"}>
          {assessment.outdated ? TEXT.outdated : TEXT.by(assessment.reviewed_by, formatDateTime(assessment.reviewed_at))}
        </p>
      ) : null}
      <form className="cm-form" onSubmit={submit}>
        <label>
          {TEXT.typeLabel}
          <select value={form.notice_type} onChange={(event) => update("notice_type", event.target.value)}>
            {Object.entries(CROSS_MARKET.noticeTypes).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          {TEXT.scopeLabel}
          <select value={form.scope} onChange={(event) => update("scope", event.target.value)}>
            {Object.entries(CROSS_MARKET.scopes).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="cm-form-wide">
          {TEXT.noteLabel}
          <textarea rows={2} maxLength={2000} value={form.note} onChange={(event) => update("note", event.target.value)} />
        </label>
        <div className="cm-form-wide cm-form-actions">
          <button type="submit" className="review-btn review-btn-approve" disabled={!available || state.busy}>
            {state.busy ? TEXT.saving : TEXT.save}
          </button>
          <span role="status" className="cm-muted">{state.message}</span>
        </div>
        {state.error ? <p className="cm-error cm-form-wide">{state.error}</p> : null}
      </form>
      <h4>{TEXT.questionsHeading}</h4>
      <table className="cm-questions">
        <tbody>
          {Object.entries(questions).map(([question, { status, reason }]) => (
            <tr key={question}>
              <th scope="row">{CROSS_MARKET.questions[question]}</th>
              <td>
                <span className={`cm-status cm-status--${status}`}>{CROSS_MARKET.questionStatus[status]}</span>
              </td>
              <td>{reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
