import { useEffect, useRef, useState } from "react";

import { buildTraces, tickStep, type ChartRow, type ChartSeries } from "./chart";

// Plotly teiknar i nettlesaren og kan ikkje køyrast under serverrendering. Derfor blir
// pakken henta med ein dynamisk import først når grafen faktisk skal visast.
type PlotlyApi = {
  newPlot: (
    root: HTMLElement,
    data: unknown[],
    layout: unknown,
    config?: unknown,
  ) => Promise<unknown>;
  react: (
    root: HTMLElement,
    data: unknown[],
    layout: unknown,
    config?: unknown,
  ) => Promise<unknown>;
  purge: (root: HTMLElement) => void;
};

async function loadPlotly(): Promise<PlotlyApi> {
  const mod = await import("plotly.js-basic-dist-min");
  // UMD-bunten blir eksportert som default av Vite. Vi slår feil dersom bunten endrar seg.
  return ((mod as unknown as { default?: PlotlyApi }).default ?? mod) as unknown as PlotlyApi;
}

const FALLBACK_FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

/** NDLA-tokenen blirlesen frå stilarket, slik at grafen brukar designsystemets fargar. */
function tokenColor(token: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return value.length > 0 ? value : fallback;
}

type Props = {
  rows: ChartRow[];
  series: (Omit<ChartSeries, "color"> & { token: string; fallback: string })[];
  xTitle: string;
  yTitle: string;
  lastGen: number;
  format: (x: number) => string;
  loadingLabel: string;
  failedLabel: string;
};

export function PlotlyChart(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const plotted = useRef(false);
  const formatRef = useRef(props.format);
  formatRef.current = props.format;
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  const { rows, series, xTitle, yTitle, lastGen } = props;

  useEffect(() => {
    let cancelled = false;
    setState("loading");

    loadPlotly()
      .then((Plotly) => {
        if (cancelled || !ref.current) return;
        const el = ref.current;
        const font = {
          family: getComputedStyle(el).fontFamily || FALLBACK_FONT,
          color: tokenColor("--colors-text-default", "#18181B"),
          size: 13,
        };
        const grid = tokenColor("--colors-stroke-discrete", "#E4E4E7");
        // Plotly forventer pikselverdier; avstanden hentes fra NDLAs spacing-token.
        const tickLabelGap = Number.parseFloat(
          getComputedStyle(el).getPropertyValue("--spacing-xxsmall"),
        );
        const resolved: ChartSeries[] = series.map((s) => ({
          key: s.key,
          name: s.name,
          dash: s.dash,
          color: tokenColor(s.token, s.fallback),
        }));
        const layout = {
          margin: { t: 10, r: 18, b: 52, l: 62 },
          showlegend: false,
          hovermode: "x unified",
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          font,
          // Forklaringsboksen ved peking får ugjennomsiktig bakgrunn, så linjene under ikke skjuler teksten.
          hoverlabel: {
            bgcolor: tokenColor("--colors-background-default", "#FFFFFF"),
            bordercolor: tokenColor("--colors-stroke-default", "#71717A"),
            font,
          },
          xaxis: {
            title: { text: xTitle, font },
            ticklabelstandoff: tickLabelGap,
            range: [0, lastGen],
            dtick: tickStep(lastGen),
            gridcolor: grid,
            zerolinecolor: grid,
          },
          yaxis: {
            title: { text: yTitle, font },
            ticklabelstandoff: tickLabelGap,
            range: [0, 1],
            dtick: 0.2,
            tickformat: ".1f",
            gridcolor: grid,
            zerolinecolor: grid,
          },
        };
        const config = { responsive: true, displayModeBar: false };
        const traces = buildTraces(rows, resolved, formatRef.current);
        const draw = plotted.current
          ? Plotly.react(el, traces, layout, config)
          : Plotly.newPlot(el, traces, layout, config);
        return draw.then(() => {
          if (cancelled) return;
          plotted.current = true;
          setState("ready");
        });
      })
      .catch(() => {
        if (!cancelled) setState("failed");
      });

    return () => {
      cancelled = true;
    };
  }, [rows, series, xTitle, yTitle, lastGen]);

  // Fjern grafen frå DOM-en når komponenten forsvinn, slik at minnet blir slept.
  useEffect(() => {
    const el = ref.current;
    return () => {
      if (!el) return;
      void loadPlotly()
        .then((Plotly) => Plotly.purge(el))
        .catch(() => {});
    };
  }, []);

  return (
    <>
      <div className="h-64 w-full" aria-hidden="true" ref={ref} />
      {state === "loading" && <p className="text-sm text-muted-foreground">{props.loadingLabel}</p>}
      {state === "failed" && (
        <p role="alert" className="text-sm font-medium text-(--colors-text-error)">
          {props.failedLabel}
        </p>
      )}
    </>
  );
}
