import { describe, expect, it } from "vitest";
import { spokenText } from "./spoken";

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
