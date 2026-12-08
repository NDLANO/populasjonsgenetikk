// Rene hjelparar for grafen. Ingen Plotly-import her: Plotly krev nettlesar-DOM og
// lastast først når grafen skal visast. Dermed kan desse funksjonane testast vanleg.

export type ChartRow = Record<string, number>;

export type ChartSeries = {
  key: string;
  name: string;
  color: string;
  dash: number[] | undefined;
};

export type ChartTrace = {
  type: "scatter";
  mode: "lines";
  name: string;
  x: number[];
  y: number[];
  customdata: string[];
  line: { color: string; width: number; dash?: string };
  hovertemplate: string;
  showlegend: false;
};

/** Plotly forstår ikkje tal-lister som strek-mønster, berre tekst som «6px,4px». */
export function dashString(dash: number[]): string {
  return dash.map((n) => `${n}px`).join(",");
}

/** Lagar éin Plotly-linje per serie. Talla i hoverfeltet blir formaterte på målforma. */
export function buildTraces(
  rows: ChartRow[],
  series: ChartSeries[],
  format: (x: number) => string,
): ChartTrace[] {
  return series.map((s) => ({
    type: "scatter",
    mode: "lines",
    name: s.name,
    x: rows.map((r) => r["g"] ?? 0),
    y: rows.map((r) => r[s.key] ?? 0),
    customdata: rows.map((r) => format(r[s.key] ?? 0)),
    line: { color: s.color, width: 2.5, ...(s.dash ? { dash: dashString(s.dash) } : {}) },
    hovertemplate: "%{customdata}<extra>%{fullData.name}</extra>",
    showlegend: false,
  }));
}

/**
 * Tavlar for skjermlesarar skal ikkje vere uendeleg lange. Vi tek med første og siste
 * rad og jamt fordelte rader i mellom, til saman høgst `max` rader.
 */
export function sampleRows(rows: ChartRow[], max: number): ChartRow[] {
  if (rows.length <= max) return rows;
  if (max <= 1) return rows.length > 0 ? [rows[rows.length - 1]!] : [];
  const step = (rows.length - 1) / (max - 1);
  const out: ChartRow[] = [];
  for (let i = 0; i < max; i++) {
    const row = rows[Math.round(i * step)];
    if (row) out.push(row);
  }
  return out;
}

/** Runde talstigar (1, 2, 5, 10 …) med omtrent ti merkingar på aksen. */
export function tickStep(lastGen: number): number {
  if (lastGen <= 10) return 1;
  const rough = lastGen / 10;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / magnitude;
  const nice = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}
