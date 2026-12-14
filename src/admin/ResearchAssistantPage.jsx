import AdminLayout from "../components/layout/AdminLayout";
import Icon from "../components/Icon";
import { ROUTES } from "../config/routes";
import { ASSISTANT } from "../content/admin";
import { WORKSPACE_SECTIONS } from "../content/site";
import { formatDate } from "../utils/date";
import AssistantComposer from "./assistant/AssistantComposer";
import AssistantThread from "./assistant/AssistantThread";
import AssistantWelcome from "./assistant/AssistantWelcome";
import useResearchAssistant from "./assistant/useResearchAssistant";
import "./assistant/assistant.css";

export default function ResearchAssistantPage() {
  const reviewRecordId = new URLSearchParams(window.location.search).get("review");
  const {
    health,
    selectedNotice,
    contextError,
    question,
    setQuestion,
    messages,
    loading,
    ask,
    askText,
    clearDraft,
    startOver,
    remove,
    edit,
    stop,
  } = useResearchAssistant(reviewRecordId);
  const hasConversation = messages.length > 0 || loading;
  const awaitingNotice = Boolean(reviewRecordId && !selectedNotice);
  const noticeDetails = selectedNotice && [
    selectedNotice.source_org,
    selectedNotice.source_recall_number,
    selectedNotice.publish_date && formatDate(selectedNotice.publish_date),
  ].filter(Boolean).join(" · ");

  return (
    <AdminLayout
      active={WORKSPACE_SECTIONS.assistant}
      title={ASSISTANT.title}
    >
      <section className="assistant-page research-assistant" aria-labelledby="assistant-topic">
        <div className={`assistant-shell${hasConversation ? " assistant-shell--conversation" : ""}`}>
          <header className={reviewRecordId ? "assistant-rail assistant-rail--review" : "assistant-rail"}>
            <div className="assistant-topic">
              <h2 id="assistant-topic">
                {reviewRecordId ? selectedNotice?.product_name || "Selected notice" : "Ask about medicine notices"}
              </h2>
              {reviewRecordId ? (
                <p role={contextError ? "alert" : undefined}>
                  {contextError || (selectedNotice ? noticeDetails || "Pending review" : "Loading recall details…")}
                </p>
              ) : <p>{ASSISTANT.welcome.intro}</p>}
              {health && !health.ai_available && <p className="assistant-status" role="status">{ASSISTANT.status.snapshot}</p>}
            </div>
            <div className="assistant-controls">
              {reviewRecordId && <a href={ROUTES.adminReview}><Icon name="chevronLeft" /> Notice review</a>}
              {hasConversation && (
                <button type="button" className="thread-reset" onClick={startOver}>
                  {ASSISTANT.actions.startOver}
                </button>
              )}
            </div>
          </header>

          {hasConversation && (
            <AssistantThread
              messages={messages}
              loading={loading}
              onSuggestion={askText}
              onEdit={edit}
              onRemove={remove}
            />
          )}

          <AssistantComposer
            question={question}
            loading={loading}
            unavailable={awaitingNotice}
            reviewingNotice={Boolean(reviewRecordId)}
            onQuestionChange={setQuestion}
            onSubmit={ask}
            onStop={stop}
            onClearDraft={clearDraft}
          />
          {!hasConversation && !awaitingNotice && (
            <AssistantWelcome
              suggestions={reviewRecordId ? ASSISTANT.reviewSuggestions : ASSISTANT.suggestions}
              onSelect={askText}
            />
          )}
        </div>
        <details id={ASSISTANT.scope.id} className="assistant-scope">
          <summary>{ASSISTANT.scope.title}</summary>
          <p>{ASSISTANT.scope.text}</p>
        </details>
      </section>
    </AdminLayout>
  );
}
