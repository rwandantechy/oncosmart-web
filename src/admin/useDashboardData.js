import { useCallback } from "react";
import useAsyncData from "../hooks/useAsyncData";
import { getSources, getSummary } from "../services/insightsService";
import { listPending } from "../services/reviewService";
import { getDataset } from "../services/statusService";

const OPTIONS = {
  initialData: { summary: null, dataset: null, sources: [], pendingReview: null },
};

async function loadDashboard(canReview) {
  const [summary, dataset, sources, pending] = await Promise.allSettled([
    getSummary(),
    getDataset(),
    getSources(),
    canReview ? listPending() : null,
  ]);
  return {
    summary: summary.value ?? null,
    dataset: dataset.value ?? null,
    sources: sources.value ?? [],
    pendingReview: pending.value?.total ?? null,
  };
}

export default function useDashboardData(canReview) {
  const load = useCallback(() => loadDashboard(canReview), [canReview]);
  return useAsyncData(load, OPTIONS);
}
