import { describe, expect, it } from "vitest";
import { buildTraces, sampleRows, tickStep, type ChartRow, type ChartSeries } from "./chart";

const rows: ChartRow[] = [
  { g: 0, s0: 0.5, s1: 0.2 },
  { g: 1, s0: 0.4, s1: 0.3 },
  { g: 2, s0: 0.25, s1: 0.45 },
];

const series: ChartSeries[] = [
  { key: "s0", name: "A₁", color: "#2D1B62", dash: undefined },
  { key: "s1", name: "A₂", color: "#AD0000", dash: [6, 4] },
];

const fmt = (x: number) => x.toFixed(2);

describe("graf-grunnlag", () => {
  it("lagar éin linje per serie med rett generasjon og frekvens", () => {
    const traces = buildTraces(rows, series, fmt);
    expect(traces).toHaveLength(2);
    expect(traces[0]?.name).toBe("A₁");
    expect(traces[0]?.x).toEqual([0, 1, 2]);
    expect(traces[0]?.y).toEqual([0.5, 0.4, 0.25]);
    expect(traces[1]?.y).toEqual([0.2, 0.3, 0.45]);
  });

  it("formaterte tal i hoverfeltet følgjer målforma", () => {
    const traces = buildTraces(rows, series, (x) => `${x.toFixed(2).replace(".", ",")}`);
    expect(traces[0]?.customdata).toEqual(["0,50", "0,40", "0,25"]);
  });

  it("strek-mønster blir berre sett når serien har det", () => {
    const traces = buildTraces(rows, series, fmt);
    expect(traces[0]?.line.dash).toBeUndefined();
    expect(traces[1]?.line.dash).toBe("6px,4px");
  });

  it("manglande kolonne blir 0 i staden for hol", () => {
    const traces = buildTraces(
      [{ g: 0, s0: 0.5 }],
      [{ key: "s9", name: "A₂", color: "#000", dash: undefined }],
      fmt,
    );
    expect(traces[0]?.y).toEqual([0]);
  });

  it("tavla tek med første og siste generasjon og høgst max rader", () => {
    const many: ChartRow[] = Array.from({ length: 101 }, (_, g) => ({ g, s0: g / 100 }));
    const out = sampleRows(many, 11);
    expect(out).toHaveLength(11);
    expect(out[0]?.["g"]).toBe(0);
    expect(out[out.length - 1]?.["g"]).toBe(100);
    expect(new Set(out.map((r) => r["g"])).size).toBe(11);
  });

  it("kort simulering blir ikkje klippa", () => {
    expect(sampleRows(rows, 11)).toBe(rows);
  });

  it("talstigen bruker runde steg med fleire generasjonar", () => {
    expect(tickStep(10)).toBe(1);
    expect(tickStep(100)).toBe(10);
    expect(tickStep(200)).toBe(20);
    expect(tickStep(500)).toBe(50);
    expect(tickStep(1000)).toBe(100);
  });
});
