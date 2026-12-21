// Inngang for den statiske utgaven (HTML, JS og CSS uten server), slik NDLA hoster appen.
// Lovable-forhåndsvisningen bruker src/routes/index.tsx; begge viser samme Simulator.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "../styles.css";
import { Simulator } from "@/features/simulator/Simulator";
import { langFromSearch } from "@/i18n/i18n";

const lang = langFromSearch(window.location.search);
document.documentElement.lang = lang;

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Simulator lang={lang} />
    </StrictMode>,
  );
}
