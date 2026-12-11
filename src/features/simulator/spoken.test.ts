import { describe, expect, it } from "vitest";
import { spokenText, spokenValues } from "./spoken";

describe("spokenText", () => {
  it("leser genotyper som to allel", () => {
    expect(spokenText("Fitness A₁A₁")).toBe("Fitness A1, A1");
    expect(spokenText("Fitness A₁A₂")).toBe("Fitness A1, A2");
  });
  it("dropper senket skrift i enkeltallel", () => {
    expect(spokenText("Mutasjonsrate A₁ → A₂")).toBe("Mutasjonsrate A1 til A2");
    expect(spokenText("Startfrekvens A₁")).toBe("Startfrekvens A1");
  });
});

describe("spokenValues", () => {
  it("skiller avleste genotypeverdier med punktum og beholder desimalkomma", () => {
    expect(spokenValues("Generasjon 0: A₁A₁ = 0,250, A₁A₂ = 0,500, A₂A₂ = 0,250")).toBe(
      "Generasjon 0: A1, A1 = 0,250. A1, A2 = 0,500. A2, A2 = 0,250.",
    );
  });
  it("skiller fitnessverdier med punktum", () => {
    expect(spokenValues("A₁A₁ = 1,00, A₁A₂ = 1,00, A₂A₂ = 1,00")).toBe(
      "A1, A1 = 1,00. A1, A2 = 1,00. A2, A2 = 1,00.",
    );
  });
});
