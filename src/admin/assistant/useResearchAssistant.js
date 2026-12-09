import { useCallback, useEffect, useRef, useState } from "react";
import { ASSISTANT } from "../../content/admin";
import useAsyncData from "../../hooks/useAsyncData";
import { askResearchQuestion } from "../../services/researchService";
import { getPendingReview } from "../../services/reviewService";
import { HEALTH_FALLBACK, getHealth } from "../../services/statusService";

const HEALTH_OPTIONS = { fallbackData: HEALTH_FALLBACK };

export default function useResearchAssistant(reviewRecordId) {
  const { data: health } = useAsyncData(getHealth, HEALTH_OPTIONS);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [contextError, setContextError] = useState("");
  const nextId = useRef(1);
  const pending = useRef(null);

  useEffect(() => () => pending.current?.abort(), []);

  useEffect(() => {
    if (!reviewRecordId) return;
    const controller = new AbortController();
    getPendingReview(reviewRecordId, { signal: controller.signal }).then((notice) => {
      if (!controller.signal.aborted) setSelectedNotice(notice);
    }).catch((error) => {
      if (!controller.signal.aborted) setContextError(error.status === 404
        ? "This notice is no longer pending."
        : "The selected notice could not be loaded.");
    });
    return () => controller.abort();
  }, [reviewRecordId]);

  const stop = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    setLoading(false);
  }, []);

  const askText = useCallback(async (raw) => {
    const submitted = raw.trim();
    if (!submitted || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setQuestion("");
    try {
      const history = reviewRecordId ? messages.filter((message) => !message.failed && message.answer?.answer)
        .slice(-6).map(({ question, answer }) => ({ question, answer: answer.answer.slice(0, 1600) })) : undefined;
      const answer = await askResearchQuestion(submitted, { signal: controller.signal, reviewRecordId, history });
      if (controller.signal.aborted) return;
      setMessages((current) => [
        ...current,
        { id: String(nextId.current++), question: submitted, answer },
      ]);
    } catch (error) {
      if (controller.signal.aborted) return;
      const answer = reviewRecordId && error.status === 404 ? {
        ...ASSISTANT.unreachableAnswer,
        answer: "This notice is no longer pending. Return to Notice review to choose another draft.",
        limitations: [],
      } : ASSISTANT.unreachableAnswer;
      setMessages((current) => [
        ...current,
        { id: String(nextId.current++), question: submitted, answer, failed: true },
      ]);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  }, [messages, reviewRecordId]);

  const ask = useCallback(
    (event) => {
      event.preventDefault();
      askText(question);
    },
    [askText, question],
  );

  const clearDraft = useCallback(() => setQuestion(""), []);

  const startOver = useCallback(() => {
    stop();
    setMessages([]);
    setQuestion("");
  }, [stop]);

  const remove = useCallback((id) => {
    setMessages((current) => current.filter((item) => item.id !== id));
  }, []);

  const edit = useCallback((id) => {
    setMessages((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index < 0) return current;
      setQuestion(current[index].question);
      return current.slice(0, index);
    });
  }, []);

  return {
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
  };
}
