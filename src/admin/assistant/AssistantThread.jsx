import { useEffect, useRef } from "react";
import Icon from "../../components/Icon";
import { ASSISTANT } from "../../content/admin";
import ChatExchange from "./ChatExchange";

export default function AssistantThread({
  messages,
  loading,
  onSuggestion,
  onEdit,
  onRemove,
}) {
  const threadRef = useRef(null);

  useEffect(() => {
    const thread = threadRef.current;
    thread.scrollTop = thread.scrollHeight;
  }, [messages, loading]);

  return (
    <div ref={threadRef} className="assistant-thread" aria-label="Conversation" role="log" tabIndex={0}>
      {messages.map((message) => (
        <ChatExchange
          key={message.id}
          question={message.question}
          answer={message.answer}
          busy={loading}
          onEdit={() => onEdit(message.id)}
          onRemove={() => onRemove(message.id)}
          onSuggestion={onSuggestion}
        />
      ))}

      {loading ? (
        <div className="chat-row chat-row--assistant">
          <div className="assistant-mark small" aria-hidden="true">
            <Icon name="assistant" />
          </div>
          <div className="chat-bubble chat-bubble--assistant typing-indicator" role="status">
            <i />
            <i />
            <i />
            <span>{ASSISTANT.typingLabel}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
