import { describe, expect, it } from "vitest";
import {
  afterMutation,
  afterSelection,
  genotypesFrom,
  populationSizeAt,
  simulate,
  validate,
  type SimParams,
} from "./model";

const neutral = { wAA: 1, wAa: 1, waa: 1 };
const base: SimParams = {
  p0: [0.5],
  fitness: [neutral],
  mu: 0,
  nu: 0,
  generations: 10,
  N: null,
  bottleneck: null,
  m12: 0,
  m21: 0,
};

describe("populasjonsgenetikk-modell", () => {
  it("lik fitness og ingen andre krefter gir uendret allelfrekvens (Hardy–Weinberg)", () => {
    const r = simulate(base);
    expect(r.freqs).toHaveLength(11);
    expect(r.freqs.every(([p]) => Math.abs((p ?? 0) - 0.5) < 1e-12)).toBe(true);
  });

  it("genotypefrekvensene følger p², 2pq og q²", () => {
    expect(genotypesFrom(0.3)).toEqual({ AA: 0.09, Aa: 0.42, aa: expect.closeTo(0.49, 10) });
  });

  it("seleksjon mot A2A2 øker frekvensen av A1", () => {
    expect(afterSelection(0.5, { wAA: 1, wAa: 1, waa: 0.5 })).toBeCloseTo(0.5714, 3);
  });

  it("mutasjon flytter frekvens fra A1 til A2", () => {
    expect(afterMutation(1, 0.01, 0)).toBeCloseTo(0.99);
  });

  it("flaskehalsen gjelder fra startgenerasjonen i det oppgitte antallet generasjoner", () => {
    const b = { start: 20, duration: 10, size: 5 };
    expect(populationSizeAt(19, 100, b)).toBe(100);
    expect(populationSizeAt(20, 100, b)).toBe(5);
    expect(populationSizeAt(29, 100, b)).toBe(5);
    expect(populationSizeAt(30, 100, b)).toBe(100);
  });

  it("full migrasjon begge veier bytter frekvensene mellom populasjonene", () => {
    const r = simulate({
      ...base,
      p0: [1, 0],
      fitness: [neutral, neutral],
      generations: 1,
      m12: 1,
      m21: 1,
    });
    expect(r.freqs[1]).toEqual([0, 1]);
  });

  it("drift med tilfeldighet gir frekvenser som er multipler av 1/2N", () => {
    const r = simulate({ ...base, N: 10 }, () => 0.3);
    expect(r.freqs[1]?.[0]).toBe(1); // alle trekninger < 0.5
  });

  it("avviser flaskehals som er større enn populasjonen, og fitness 0 for alle genotyper", () => {
    expect(validate({ ...base, N: 50, bottleneck: { start: 2, duration: 3, size: 60 } })).toContain(
      "bottleneckSize",
    );
    expect(validate({ ...base, fitness: [{ wAA: 0, wAa: 0, waa: 0 }] })).toContain("fitnessPop1");
  });

  it("avviser avkrysset genflyt når begge migrasjonsratene er 0", () => {
    const two = { ...base, p0: [0.5, 0.5], fitness: [neutral, neutral] };
    expect(validate(two, true)).toContain("migrationZero");
    expect(validate({ ...two, m12: 0.05 }, true)).not.toContain("migrationZero");
    expect(validate(two, false)).not.toContain("migrationZero");
  });
});
