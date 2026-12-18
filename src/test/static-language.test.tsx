import { act, waitFor } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/simulator/Simulator", () => ({
  Simulator: ({ lang }: { lang: string }) => <main data-lang={lang}>{lang}</main>,
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: () => React.ReactNode }) => options,
}));

import { Route } from "@/routes/index";

// The mock keeps the real route component but avoids unrelated simulator UI.
const Index = (Route as unknown as { component: () => React.ReactNode }).component;
let root: Root | undefined;

afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  document.documentElement.lang = "nb";
  window.history.replaceState({}, "", "/");
});

describe("målform etter hydrering av statisk bokmåls-HTML", () => {
  it.each([
    ["?lang=nn", "nn"],
    ["?lang=nb", "nb"],
    ["", "nb"],
    ["?lang=ukjent", "nb"],
  ])("setter dokument og innhold til riktig målform ved %s", async (search, lang) => {
    window.history.replaceState({}, "", `/${search}`);
    document.documentElement.lang = "nb";
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Index />);
    document.body.append(container);
    expect(container.querySelector("main")).toHaveAttribute("data-lang", "nb");
    const onRecoverableError = vi.fn();

    await act(async () => {
      root = hydrateRoot(container, <Index />, { onRecoverableError });
    });

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("lang", lang);
      expect(container.querySelector("main")).toHaveAttribute("data-lang", lang);
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
