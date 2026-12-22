import { describe, expect, it } from "vitest";
import { parseWindowState, windowStateUrl, type WindowState } from "./window-state";

const state: WindowState = {
  version: 1,
  lang: "nn",
  page: "table",
  settings: {
    generations: 100,
    numPops: 2,
    p0: [0.3, 0.7],
    fitness: [
      [1, 0.8, 0.5],
      [0.5, 0.8, 1],
    ],
    mu: 0.001,
    nu: 0,
    useDrift: true,
    N: 200,
    useBottleneck: false,
    bStart: 20,
    bDuration: 10,
    bSize: 20,
    useMigration: true,
    m12: 0.05,
    m21: 0.1,
  },
  run: null,
  resultsExtended: true,
  view: "genotypes",
  readGen: 1,
  readout: "Generasjon 1: 0,3",
  allRows: false,
  ruleErrors: [],
  drafts: { N: "", mu: "0.001000" },
};
state.run = {
  settings: { ...state.settings, N: 100, generations: 700 },
  result: {
    freqs: [
      [0.3, 0.7],
      [0.31, 0.68],
    ],
  },
};

describe("fortsette i eget vindu", () => {
  it("beholder alle felt, tomme utkast, eksisterende tilfeldige resultater og valgt side", () => {
    const url = new URL(windowStateUrl("https://example.test/simulering/?lang=nn", state));
    expect(url.pathname).toBe("/simulering/");
    expect(url.search).toBe("?lang=nn");
    expect(parseWindowState(url.hash)).toEqual(state);
    expect(url.search).not.toContain("simulator-state");
  });
  it("beholder oppsett uten at en simulering er kjørt", () => {
    const setup: WindowState = { ...state, page: "settings", run: null };
    expect(parseWindowState(new URL(windowStateUrl("https://example.test/", setup)).hash)).toEqual(
      setup,
    );
  });
  it("avviser ødelagte eller ugyldige overføringer", () => {
    for (const hash of [
      "",
      "#simulator-state=%",
      "#simulator-state={}",
      "#simulator-state=" + encodeURIComponent(JSON.stringify({ ...state, run: null })),
      "#simulator-state=" +
        encodeURIComponent(JSON.stringify({ ...state, settings: { ...state.settings, N: -1 } })),
    ])
      expect(parseWindowState(hash)).toBeNull();
  });
});
