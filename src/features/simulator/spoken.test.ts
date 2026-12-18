import { describe, expect, it } from "vitest";
import { spokenNumberValue, spokenText, spokenValues } from "./spoken";

describe("spokenText", () => {
  it("leser genotyper som to allel", () => {
    expect(spokenText("Fitness A₁A₁")).toBe("Fitness: A 1, A 1");
    expect(spokenText("Fitness A₁A₂")).toBe("Fitness: A 1, A 2");
  });
  it("dropper senket skrift i enkeltallel", () => {
    expect(spokenText("Mutasjonsrate A₁ → A₂")).toBe("Mutasjonsrate: A 1 til A 2");
    expect(spokenText("Startfrekvens A₁")).toBe("Startfrekvens: A 1");
  });
});

describe("spokenValues", () => {
  it("skiller avleste genotypeverdier med punktum og beholder desimalkomma", () => {
    expect(spokenValues("Generasjon 0: A₁A₁ = 0,250, A₁A₂ = 0,500, A₂A₂ = 0,250")).toBe(
      "Generasjon 0: A 1, A 1 = 0,250. A 1, A 2 = 0,500. A 2, A 2 = 0,250.",
    );
  });
  it("skiller fitnessverdier med punktum", () => {
    expect(spokenValues("A₁A₁ = 1,00, A₁A₂ = 1,00, A₂A₂ = 1,00")).toBe(
      "A 1, A 1 = 1,00. A 1, A 2 = 1,00. A 2, A 2 = 1,00.",
    );
  });
});

describe("spokenNumberValue", () => {
  it("oppgir selve tallet uten å gjenta feltnavnet", () => {
    expect(spokenNumberValue("100")).toBe("100");
    expect(spokenNumberValue("200")).toBe("200");
  });
  it("beholder presise rater som tall med desimalkomma, uten prosent", () => {
    expect(spokenNumberValue("0.000001")).toBe("0,000001");
    expect(spokenNumberValue("0.25")).toBe("0,25");
  });
  it("oppgir ikke en gammel tallverdi når feltet er tomt eller ugyldig", () => {
    expect(spokenNumberValue("")).toBeUndefined();
    expect(spokenNumberValue("ugyldig")).toBeUndefined();
  });
});
