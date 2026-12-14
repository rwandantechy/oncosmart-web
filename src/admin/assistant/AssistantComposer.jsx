import Icon from "../../components/Icon";
import IconButton from "../../components/ui/IconButton";
import { RESEARCH_QUESTION_MAX_LENGTH } from "../../config/ui";
import { ASSISTANT } from "../../content/admin";

export default function AssistantComposer({
  question,
  loading,
  unavailable,
  reviewingNotice,
  onQuestionChange,
  onSubmit,
  onStop,
  onClearDraft,
}) {
  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && question) {
      event.preventDefault();
      onClearDraft();
      return;
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!loading && !unavailable && question.trim()) onSubmit(event);
    }
  }

  return (
    <form className="assistant-composer" onSubmit={onSubmit}>
      <label htmlFor="assistant-question">{reviewingNotice ? "Ask about this notice" : "Your question"}</label>
      <div className="composer-field">
        <textarea
          id="assistant-question"
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={reviewingNotice ? "Ask about the affected product, source, or missing evidence…" : ASSISTANT.composer.placeholder}
          maxLength={RESEARCH_QUESTION_MAX_LENGTH}
          disabled={loading || unavailable}
          rows={2}
        />
        {question && !loading ? (
          <IconButton
            className="composer-clear"
            name="close"
            label={ASSISTANT.actions.clearDraft}
            onClick={onClearDraft}
          />
        ) : null}
        {loading ? (
          <IconButton
            className="composer-stop"
            name="stop"
            label={ASSISTANT.actions.stop}
            onClick={onStop}
          />
        ) : (
          <button type="submit" className="composer-send" disabled={unavailable || !question.trim()}>
            {ASSISTANT.composer.sendLabel}
            <Icon name="send" />
          </button>
        )}
      </div>
      <small className="composer-hint">{ASSISTANT.composer.hint}</small>
    </form>
  );
}
