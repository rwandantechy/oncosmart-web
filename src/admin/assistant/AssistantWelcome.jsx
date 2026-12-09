import Icon from "../../components/Icon";
import { ASSISTANT } from "../../content/admin";

export default function AssistantWelcome({ suggestions, onSelect }) {
  return (
    <div className="assistant-welcome">
      <div className="assistant-mark" aria-hidden="true">
        <Icon name="assistant" />
      </div>
      <h2>{ASSISTANT.welcome.greeting}</h2>
      <p>{ASSISTANT.welcome.intro}</p>
      <p className="assistant-welcome-label">{ASSISTANT.welcome.startersLabel}</p>
      <div className="suggestion-grid">
        {suggestions.map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => onSelect(suggestion)}>
            {suggestion}
            <Icon name="arrowRight" variant="soft" />
          </button>
        ))}
      </div>
    </div>
  );
}
