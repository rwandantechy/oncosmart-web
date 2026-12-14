import Icon from "../../components/Icon";
import { ASSISTANT } from "../../content/admin";

export default function AssistantWelcome({ suggestions, onSelect }) {
  return (
    <div className="assistant-welcome">
      <h3>{ASSISTANT.welcome.startersLabel}</h3>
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
