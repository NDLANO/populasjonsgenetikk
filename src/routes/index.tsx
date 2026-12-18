import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Simulator } from "@/features/simulator/Simulator";
import { langFromSearch, type Lang } from "@/i18n/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Evolusjonssimulator" },
      {
        name: "description",
        content: "Utforsk seleksjon, mutasjon, genetisk drift og genflyt i faget biologi 2.",
      },
      { property: "og:title", content: "Evolusjonssimulator" },
      {
        property: "og:description",
        content: "Evolusjonssimulator for populasjonsgenetikk i faget biologi 2 på NDLA",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [lang, setLang] = useState<Lang>("nb");
  useEffect(() => {
    const l = langFromSearch(window.location.search);
    setLang(l);
  }, []);
  useEffect(() => {
    // Static HTML starts in Bokmål. Set the DOM attribute explicitly after
    // hydration; do not rely on React reconciling the <html> attribute.
    document.documentElement.lang = lang;
  }, [lang]);
  return <Simulator key={lang} lang={lang} />;
}
