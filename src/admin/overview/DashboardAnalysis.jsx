import { useMemo, useState } from "react";
import ErrorBanner from "../../components/ui/ErrorBanner";
import useAsyncData from "../../hooks/useAsyncData";
import { getCompleteness, getResearch, getTimeline } from "../../services/insightsService";
import CategoryBoard from "./CategoryBoard";
import CompletenessBoard from "./CompletenessBoard";
import GeographyBoard from "./GeographyBoard";
import ProductsBoard from "./ProductsBoard";
import TimelineBoard from "./TimelineBoard";

const options = { initialData: {}, errorMessage: "Some analysis is temporarily unavailable." };

async function loadAnalysis() {
  const [timeline, completeness, research] = await Promise.allSettled([
    getTimeline(), getCompleteness(), getResearch(),
  ]);
  return {
    timeline: timeline.value,
    completeness: completeness.value || [],
    research: research.value,
    incomplete: [timeline, completeness, research].some(({ status }) => status === "rejected"),
  };
}

export default function DashboardAnalysis({ sources, onFilter }) {
  const { data, loading } = useAsyncData(loadAnalysis, options);
  const [mapCountry, setMapCountry] = useState("");
  const countries = useMemo(() => {
    const counts = new Map();
    for (const { country_in_source_record: country, records } of sources) {
      if (country) counts.set(country, (counts.get(country) || 0) + records);
    }
    return Array.from(counts, ([country, records]) => ({ country, records }))
      .sort((first, second) => second.records - first.records);
  }, [sources]);

  function apply(patch) {
    setMapCountry(patch.country || "");
    onFilter(patch);
  }

  return (
    <div className="dashboard-analysis">
      <ErrorBanner message={data.incomplete ? options.errorMessage : ""} />
      <div className="dashboard-analysis-grid">
        <div>
          <TimelineBoard timeline={data.timeline} loading={loading} onSelectMonth={apply} />
          <GeographyBoard countries={countries} sources={sources} loading={loading}
            selectedCountry={mapCountry} onSelectCountry={(country) => apply({ country })} />
        </div>
        <div>
          <CompletenessBoard items={data.completeness} loading={loading} />
          <CategoryBoard research={data.research} loading={loading}
            onSelectCategory={(q) => apply({ q })} />
          <ProductsBoard products={data.research?.top_products} loading={loading}
            onSelectProduct={(q) => apply({ q })} />
        </div>
      </div>
    </div>
  );
}
