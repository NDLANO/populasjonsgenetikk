import evolutionIllustration from "@/assets/billegrupper.png.asset.json";
import { Copyright as CopyrightIcon, Info as InfoIcon } from "lucide-react";
import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PlotlyChart } from "./PlotlyChart";
import { WindowButton } from "./WindowButton";
import { parseWindowState, windowStateUrl, type Settings } from "./window-state";
import { sampleRows } from "./chart";
import { spokenNumberValue, spokenText, spokenValues } from "./spoken";

import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  Checkbox,
  Input,
} from "@/design-system/ndla-designsystem-2be42c";
import { formatNumber, hasExplicitLang, translator, type Lang, type TextKey } from "@/i18n/i18n";
import {
  genotypesFrom,
  simulate,
  validate,
  type SimParams,
  type SimResult,
  type ValidationError,
} from "./model";

const DEFAULTS: Settings = {
  generations: 100,
  numPops: 1,
  p0: [0.5, 0.5],
  fitness: [
    [1, 1, 1],
    [1, 1, 1],
  ],
  mu: 0,
  nu: 0,
  useDrift: false,
  N: 100,
  useBottleneck: false,
  bStart: 20,
  bDuration: 10,
  bSize: 20,
  useMigration: false,
  m12: 0,
  m21: 0,
};

/**
 * Ein valideringsfeil høyrer berre til skjemaet når innstillingane han gjeld, er i bruk.
 * Flaskehals finst ikkje ved to populasjonar, og genflyt ikkje ved éin.
 */
function ruleApplies(code: ValidationError, s: Settings): boolean {
  if (code === "migrationZero") return s.numPops === 2 && s.useMigration;
  if (code === "fitnessPop2") return s.numPops === 2;
  if (code.startsWith("bottleneck")) return s.numPops === 1 && s.useDrift && s.useBottleneck;
  return true;
}

const GENOTYPES = ["A₁A₁", "A₁A₂", "A₂A₂"] as const;

// Linjene skilles også med strek-mønster, ikke bare farge (WCAG 1.4.1).
const SERIES_STYLE = [
  { token: "--colors-primary", fallback: "#2D1B62", dash: undefined },
  { token: "--colors-red-600", fallback: "#AD0000", dash: [6, 4] },
  { token: "--colors-blue-800", fallback: "#155784", dash: [2, 3] },
  { token: "--colors-grey-700", fallback: "#61616B", dash: [10, 3, 2, 3] },
  { token: "--colors-purple-400", fallback: "#D2B4F8", dash: [1, 5] },
  { token: "--colors-red-900", fallback: "#260000", dash: [12, 4] },
];

function toParams(s: Settings, generations = s.generations): SimParams {
  const pops = s.numPops === 1 ? [0] : [0, 1];
  return {
    p0: pops.map((i) => s.p0[i] ?? 0.5),
    fitness: pops.map((i) => {
      const [wAA, wAa, waa] = s.fitness[i] ?? [1, 1, 1];
      return { wAA, wAa, waa };
    }),
    mu: s.mu,
    nu: s.nu,
    generations,
    N: s.useDrift ? s.N : null,
    bottleneck:
      s.useDrift && s.useBottleneck && s.numPops === 1
        ? { start: s.bStart, duration: s.bDuration, size: s.bSize }
        : null,
    m12: s.numPops === 2 && s.useMigration ? s.m12 : 0,
    m21: s.numPops === 2 && s.useMigration ? s.m21 : 0,
  };
}

const box = "min-w-0 space-y-2 rounded-md border border-border bg-card px-3 pt-1 pb-3";
const help = "text-sm text-muted-foreground";
/** Tom linje på høgd med hintet under «Antall populasjoner», så felta i toppraden står på linje. */
const rowSpacer = (
  <span aria-hidden="true" className={`${help} hidden header:block`}>
    &nbsp;
  </span>
);

// Tomme tallfelt meldes hit, slik at simuleringen ikke kjører med en stille 0 (feil i originalen).
type EmptyFields = {
  drafts: Record<string, string>;
  resetVersion: number;
  report: (id: string, label: string, empty: boolean) => void;
  message: string;
  ruleMessage: string;
};
// Tid nettlesaren treng på å gjere sida tilgjengeleg att etter ein modal dialog.
const RESET_FOCUS_DELAY_MS = 150;

/**
 * Når ein modal dialog forsvinn, kan VoiceOver lese det som låg bak dialogen (til dømes
 * grafen) i staden for knappen som fekk fokus tilbake. Fokus blir difor sleppt og sett på
 * nytt i to steg etter lukkinga, slik at skjermlesaren får eit reelt fokusbyte å lese opp.
 */
function refocusAfterDialog(
  button: HTMLButtonElement | null,
  timer: { current: number | undefined },
) {
  window.clearTimeout(timer.current);
  if (!button) return;
  timer.current = window.setTimeout(() => {
    if (document.activeElement !== button) return;
    button.blur();
    timer.current = window.setTimeout(() => {
      // Ikkje ta fokus tilbake dersom brukaren alt har flytta seg vidare.
      const active = document.activeElement;
      if (active === null || active === document.body) button.focus();
    }, RESET_FOCUS_DELAY_MS);
  }, RESET_FOCUS_DELAY_MS);
}

const EmptyFieldsContext = createContext<EmptyFields>({
  drafts: {},
  resetVersion: 0,
  report: () => {},
  message: "",
  ruleMessage: "",
});

/** Viser teksten som før, men skjermlesere får en versjon uten senket skrift. */
function Spoken({ text, values = false }: { text: string; values?: boolean }) {
  const spoken = values ? spokenValues(text) : spokenText(text);
  if (spoken === text) return <>{text}</>;
  return (
    <>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{spoken}</span>
    </>
  );
}

function NumberField(props: {
  fieldKey: string;
  label: string;
  value: number;
  min: number;
  max?: number;
  step: number;
  onChange: (v: number) => void;
  help?: ReactNode;
  /** Egen ID og skjult intern etikett når ledeteksten står utenfor feltet. */
  id?: string;
  hideLabel?: boolean;
  /** Etiketten står under en gruppeoverskrift og får vanlig vekt. */
  subLabel?: boolean;
  /** Feltet inngår i en feil fra valideringen (for eksempel begge migrasjonsrater 0). */
  invalid?: boolean;
  /** Melding om regelen feltet bryter, i stedet for den generelle. */
  invalidMessage?: string;
}) {
  const autoId = useId();
  const id = props.id ?? autoId;
  const errId = `${id}-err`;
  const { drafts, report, message, ruleMessage, resetVersion } = useContext(EmptyFieldsContext);
  const [text, setText] = useState(String(props.value));
  const empty = text.trim() === "" || Number.isNaN(Number(text));
  const invalid = empty || !!props.invalid;

  // Hold teksten i takt med verdien når den endres utenfra (for eksempel Tilbakestill).
  useEffect(() => {
    setText(
      (prev) =>
        drafts[props.fieldKey] ??
        (prev.trim() !== "" && Number(prev) === props.value ? prev : String(props.value)),
    );
  }, [props.value, resetVersion, drafts, props.fieldKey]);

  useEffect(() => {
    report(id, props.label, empty);
    return () => report(id, props.label, false);
  }, [id, props.label, empty, report]);

  return (
    <div className="min-w-0">
      {!props.hideLabel && (
        <label
          htmlFor={id}
          className={`block text-sm ${props.subLabel ? "font-normal" : "font-medium"}`}
        >
          <Spoken text={props.label} />
        </label>
      )}
      {props.help}
      <Input
        id={id}
        type="number"
        className={props.hideLabel ? "max-w-40" : "mt-1 max-w-40"}
        value={text}
        min={props.min}
        max={props.max}
        step={props.step}
        aria-valuetext={spokenNumberValue(text)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errId : undefined}
        onChange={(e) => {
          setText(e.target.value);
          drafts[props.fieldKey] = e.target.value;
          const v = Number(e.target.value);
          if (e.target.value.trim() === "" || Number.isNaN(v)) return;
          const hi = props.max ?? Number.POSITIVE_INFINITY;
          const bounded = Math.min(hi, Math.max(props.min, v));
          if (bounded !== v) {
            setText(String(bounded));
            drafts[props.fieldKey] = String(bounded);
          }
          props.onChange(bounded);
        }}
      />
      {invalid && (
        <p id={errId} className="mt-1 text-sm font-medium text-(--colors-text-error)">
          {empty ? message : (props.invalidMessage ?? ruleMessage)}
        </p>
      )}
    </div>
  );
}

function Check(props: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  className?: string;
}) {
  return (
    // w-0 + grow + max-w-max (brukt i flex-rader): teksten brytast over fleire
    // linjer når plassen er smal, slik at info-ikonet får plass til høgre.
    <label
      className={`flex min-h-11 items-center gap-3 ${props.className ?? "text-sm font-medium"}`}
    >
      <Checkbox checked={props.checked} onCheckedChange={(v) => props.onChange(v === true)} />
      {props.label}
    </label>
  );
}

// display: contents gjer at knappen og forklaringa blir own-postar i raden rundt,
// slik at forklaringsteksten ikkje utvidar breidda til knappen og dyttar tittelen ned.
/**
 * Innstillinger i et modalt vindu (native <dialog>): fast høyde i iframen, fokusfelle og Escape gratis.
 * Innholdet blir i DOM-en også når vinduet er lukket, så verdier og tomfelt-sjekk beholdes.
 */
function SettingsModal(props: {
  title: string;
  closeLabel: string;
  hasError: boolean;
  errorText: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const refocusTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(refocusTimer.current), []);
  const titleId = useId();
  const errId = useId();
  return (
    <div>
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        aria-describedby={props.hasError ? errId : undefined}
        /* Raud ramme og raud fokusring viser at noko i boksen må endrast. */
        className={
          props.hasError
            ? "border-(--colors-stroke-error) [--ring:var(--colors-stroke-error)]"
            : undefined
        }
        onClick={() => {
          ref.current?.showModal();
          // Start lesinga øvst i dialogen; overskrifta er ikkje eit Tab-stopp.
          ref.current?.querySelector<HTMLElement>("h3")?.focus();
        }}
      >
        {props.title}
      </Button>
      {props.hasError && (
        <p id={errId} className="mt-1 text-sm font-medium text-(--colors-text-error)">
          {props.errorText}
        </p>
      )}
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        onClose={() => {
          triggerRef.current?.focus();
          refocusAfterDialog(triggerRef.current, refocusTimer);
        }}
        className="m-auto w-full max-w-md rounded-md border border-border bg-card p-4 text-foreground shadow-hard backdrop:bg-foreground/50"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <h3 id={titleId} tabIndex={-1} className="mb-3 outline-hidden simulator-heading-3">
          {props.title}
        </h3>
        <div className="space-y-2">{props.children}</div>
        <div className="mt-4 flex justify-end">
          <Button type="button" onClick={() => ref.current?.close()}>
            {props.closeLabel}
          </Button>
        </div>
      </dialog>
    </div>
  );
}

function Info({
  summary,
  describedBy,
  children,
}: {
  summary: string;
  describedBy: string;
  children: ReactNode;
}) {
  return (
    <details className="contents text-sm [&::details-content]:basis-full">
      <summary
        className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-(--colors-text-link) hover:bg-(--colors-surface-action-subtle-hover)"
        title={summary}
        aria-describedby={describedBy}
      >
        <InfoIcon aria-hidden="true" className="size-4" />
        <span className="sr-only">{summary}</span>
      </summary>
      <p className="basis-full text-muted-foreground">{children}</p>
    </details>
  );
}

export function Simulator({ lang }: { lang: Lang }) {
  const t = translator(lang);
  // Same intrinsiske breidd i begge målformer, utan eit fast pikselmål.
  // Dei usynlege tekstane tek plass, men er ikkje med i skjermlesarnamnet.
  const resultButtonWidthGuide = (["nb", "nn"] as const).flatMap((language) =>
    (["tableToggle", "extend"] as const).map((key) => (
      <span
        key={`${language}-${key}`}
        aria-hidden="true"
        className="invisible col-start-1 row-start-1"
      >
        {translator(language)(key)}
      </span>
    )),
  );
  const fmt = (x: number, d = 3) => formatNumber(lang, x, d);
  const [page, setPage] = useState<"settings" | "results" | "table">("settings");
  const [s, setS] = useState<Settings>(DEFAULTS);
  // Fokus på overskriften når resultatsiden vises, slik at skjermleseren starter øverst.
  const settingsHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const tableHeadingRef = useRef<HTMLHeadingElement>(null);
  const backToSettingsRef = useRef<HTMLButtonElement>(null);
  const [backButtonWidth, setBackButtonWidth] = useState<number>();
  useEffect(() => {
    const button = backToSettingsRef.current;
    if (!button) return;
    const measure = () => setBackButtonWidth(button.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    return () => observer.disconnect();
  }, [page, lang]);
  useEffect(() => {
    if (page === "results") resultsHeadingRef.current?.focus();
  }, [page]);
  const [run, setRun] = useState<{ settings: Settings; result: SimResult } | null>(null);
  const [resultsExtended, setResultsExtended] = useState(false);
  // Valideringsfeil fra siste forsøk, brukt til å markere feltene de gjelder.
  const [ruleErrors, setRuleErrors] = useState<ValidationError[]>([]);
  // Forny felttekst også når den numeriske standardverdien er uendret.
  const [resetCount, setResetCount] = useState(0);
  // Medan dialogen er open, er resten av sida utilgjengeleg for skjermlesaren. Vent til
  // nettlesaren har gjort ho tilgjengeleg att før fokus flyttast, elles finn ikkje NVDA
  // overskrifta og les frå toppen av artikkelen rundt ramma.
  const resetFocusTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(resetFocusTimer.current), []);
  const draftsRef = useRef<Record<string, string>>({});
  const [emptyFields, setEmptyFields] = useState<Record<string, string>>({});
  const emptyCtx = useMemo<EmptyFields>(
    () => ({
      drafts: draftsRef.current,
      resetVersion: resetCount,
      message: t("errEmptyField"),
      ruleMessage: t("errSeeSummary"),
      report: (id, label, isEmpty) =>
        setEmptyFields((prev) => {
          if (isEmpty === id in prev && (!isEmpty || prev[id] === label)) return prev;
          const next = { ...prev };
          if (isEmpty) next[id] = label;
          else delete next[id];
          return next;
        }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, resetCount],
  );
  const emptyErrors = Object.values(emptyFields).map((label) => t("err_empty", { label }));
  // Feil som ikkje lenger høyrer til skjemaet, skal verken markere felt eller visast.
  const visibleRuleErrors = ruleErrors.filter((e) => ruleApplies(e, s));
  const bad = (e: ValidationError) => visibleRuleErrors.includes(e);
  const shownErrors = [...emptyErrors, ...visibleRuleErrors.map((e) => t(`err_${e}` as TextKey))];
  const [view, setView] = useState<"alleles" | "genotypes">("alleles");
  const [readGen, setReadGen] = useState(0);
  const [readout, setReadout] = useState("");
  const [licenseOpen, setLicenseOpen] = useState(false);
  const licenseButtonRef = useRef<HTMLButtonElement>(null);
  const licensePanelId = useId();
  // Skjul språkvalet til URL-en er lesen, så det ikkje blinkar fram i innbygginga.
  const [showLanguageLinks, setShowLanguageLinks] = useState(false);
  useEffect(() => {
    setShowLanguageLinks(!hasExplicitLang(window.location.search));
  }, []);
  // Tabellsida opnast med alle generasjonane; fokus følgjer kvar veksling av utvalet.
  const [allRows, setAllRows] = useState(true);
  useEffect(() => {
    if (page === "table") tableHeadingRef.current?.focus();
  }, [page, allRows]);
  const restoredWindow = useRef(false);
  useEffect(() => {
    if (restoredWindow.current) return;
    const state = parseWindowState(window.location.hash);
    // Preview starts in nb before resolving the URL; wait for the matching language.
    if (!state || state.lang !== lang) return;
    restoredWindow.current = true;
    draftsRef.current = state.drafts;
    setS(state.settings);
    setRun(state.run);
    setResultsExtended(state.resultsExtended);
    setView(state.view);
    setReadGen(state.readGen);
    setReadout(state.readout);
    setAllRows(state.allRows);
    setRuleErrors(state.ruleErrors);
    setResetCount((n) => n + 1);
    setPage(state.page);
    // Remove the transfer payload from history once it has been consumed.
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );
  }, [lang]);

  const readGenId = useId();
  const displayedGenerationsId = useId();
  const resetDialogRef = useRef<HTMLDialogElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const resetCancelRef = useRef<HTMLButtonElement>(null);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    setS((prev) => ({ ...prev, [k]: v }));
  const setP0 = (i: 0 | 1, v: number) =>
    setS((prev) => ({
      ...prev,
      p0: (i === 0 ? [v, prev.p0[1]] : [prev.p0[0], v]) as Settings["p0"],
    }));
  const setFit = (pop: 0 | 1, g: 0 | 1 | 2, v: number) =>
    setS((prev) => {
      const f = prev.fitness.map((row) => [...row]) as Settings["fitness"];
      f[pop][g] = v;
      return { ...prev, fitness: f };
    });

  const pops = s.numPops === 1 ? ([0] as const) : ([0, 1] as const);

  function runSimulation() {
    const params = toParams(s);
    const rules = validate(params, s.numPops === 2 && s.useMigration);
    setRuleErrors(rules);
    if (emptyErrors.length > 0 || rules.length > 0) return;
    setRun({ settings: s, result: simulate(params) });
    setResultsExtended(false);
    setReadout("");
    delete draftsRef.current["readGen"];
    setReadGen(0);
    setAllRows(false);
    setPage("results");
  }

  function extend() {
    if (!run) return;
    const last = run.result.freqs.at(-1);
    if (!last) return;
    const firstGeneration = run.result.freqs.length;
    const more = simulate(toParams(run.settings, 100), Math.random, last, firstGeneration);
    setResultsExtended(true);
    setRun({
      settings: { ...run.settings, generations: run.settings.generations + 100 },
      result: { freqs: [...run.result.freqs, ...more.freqs] },
    });
  }

  const multi = run?.settings.numPops === 2;
  const series = useMemo(() => {
    if (!run) return [];
    const names: string[] = [];
    const popLabel = (i: number) => (multi ? ` (${t("population", { n: i + 1 })})` : "");
    const nPops = run.settings.numPops;
    for (let i = 0; i < nPops; i++) {
      if (view === "alleles") names.push(`A₁${popLabel(i)}`);
      else GENOTYPES.forEach((g) => names.push(`${g}${popLabel(i)}`));
    }
    return names;
  }, [run, view, multi, t]);

  const chartData = useMemo(() => {
    if (!run) return [];
    return run.result.freqs.map((ps, g) => {
      const row: Record<string, number> = { g };
      let k = 0;
      ps.forEach((p) => {
        if (view === "alleles") row[`s${k++}`] = p;
        else {
          const gt = genotypesFrom(p);
          row[`s${k++}`] = gt.AA;
          row[`s${k++}`] = gt.Aa;
          row[`s${k++}`] = gt.aa;
        }
      });
      return row;
    });
  }, [run, view]);

  const perPop = view === "alleles" ? 1 : GENOTYPES.length;
  const baseNames: readonly string[] = view === "alleles" ? ["A₁"] : GENOTYPES;
  const plotSeries = useMemo(
    () =>
      series.map((name, k) => {
        // Lik genotype får lik stil i alle populasjonar.
        const st = SERIES_STYLE[k % perPop] ?? SERIES_STYLE[0]!;
        return { key: `s${k}`, name, token: st.token, fallback: st.fallback, dash: st.dash };
      }),
    [series, perPop],
  );

  const lastGen = run ? run.result.freqs.length - 1 : 0;

  function readOff() {
    if (!run) return;
    if (emptyErrors.length > 0) {
      setReadout(emptyErrors.join(" "));
      return;
    }
    const ps = run.result.freqs[readGen];
    if (!Number.isInteger(readGen) || !ps) {
      setReadout(t("readOutOfRange", { max: lastGen }));
      return;
    }
    const row = chartData[readGen] ?? {};
    const values = series.map((name, k) => `${name} = ${fmt(row[`s${k}`] ?? 0)}`).join(", ");
    setReadout(t("readValue", { g: readGen, values }));
  }

  return (
    <EmptyFieldsContext.Provider value={emptyCtx}>
      <div
        lang={lang}
        className={`simulator-frame relative flex min-h-screen flex-col px-(--spacing-xxsmall) ${showLanguageLinks ? "pt-12" : "pt-4"}`}
      >
        <header className="mb-3 flex flex-wrap items-end gap-x-4 gap-y-2">
          <div className="min-w-0 flex-1 basis-80 space-y-1">
            <h1 className="break-words text-2xl font-bold text-(--colors-text-strong)">
              {t("title")}
            </h1>
            <p className="text-sm text-muted-foreground">{t("intro")}</p>
          </div>
          {page !== "settings" && (
            <nav aria-label={t("navLabel")}>
              <Button
                ref={backToSettingsRef}
                type="button"
                variant="secondary"
                onClick={() => {
                  setView("alleles");
                  setPage("settings");
                }}
              >
                {t("backToSettings")}
              </Button>
            </nav>
          )}
        </header>

        <main className="flex flex-1 flex-col">
          {page === "settings" ? (
            <section aria-labelledby="settings-h" className="shrink-0 space-y-3">
              <h2
                ref={settingsHeadingRef}
                tabIndex={-1}
                id="settings-h"
                className="text-xl font-semibold"
              >
                {t("settingsHeading")}
              </h2>
              {/* Éi rad: ledetekst øvst, hint/populasjonsnamn i midten, felt nedst på linje. */}
              <div className="flex flex-wrap items-start gap-x-6 gap-y-3 header:grid header:grid-cols-[1fr_auto_1fr_1fr]">
                <NumberField
                  fieldKey="generations"
                  help={rowSpacer}
                  label={t("generations")}
                  value={s.generations}
                  min={10}
                  max={500}
                  step={1}
                  onChange={(v) => set("generations", Math.round(v))}
                />
                <fieldset className="min-w-0">
                  <legend className="text-sm font-medium">{t("numPops")}</legend>
                  <p className={help}>{t("geneFlowOnlyTwo")}</p>
                  <div className="flex gap-5">
                    {([1, 2] as const).map((n) => (
                      <label
                        key={n}
                        className="flex min-h-11 items-center gap-2 text-sm font-medium"
                      >
                        <input
                          type="radio"
                          name="num-pops"
                          className="size-5 accent-(--colors-primary)"
                          checked={s.numPops === n}
                          onChange={() => set("numPops", n)}
                        />
                        {n}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {s.numPops === 1 ? (
                  /* Én populasjon: feltet får overskrifta som ledetekst, så teksten står bare én gang. */
                  <div className="min-w-0">
                    <NumberField
                      fieldKey="p0-0"
                      help={rowSpacer}
                      label={t("startFreq")}
                      value={s.p0[0]}
                      min={0}
                      max={1}
                      step={0.001}
                      onChange={(v) => setP0(0, v)}
                    />
                  </div>
                ) : (
                  <fieldset className="min-w-0 header:col-span-2">
                    <legend className="text-sm font-medium">
                      <Spoken text={t("startFreq")} />
                    </legend>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 header:grid header:grid-cols-2">
                      {pops.map((i) => (
                        <NumberField
                          fieldKey={`p0-${i}`}
                          key={i}
                          label={t("population", { n: i + 1 })}
                          subLabel
                          value={s.p0[i]}
                          min={0}
                          max={1}
                          step={0.001}
                          onChange={(v) => setP0(i, v)}
                        />
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>

              <div className="grid items-start gap-3 xs:grid-cols-[5fr_4fr]">
                <div className={box} role="group" aria-labelledby="selection-h">
                  <div className="flex flex-wrap items-center gap-x-1">
                    <h3 id="selection-h" className="text-foreground simulator-heading-3">
                      {t("selection")}
                    </h3>
                    <Info summary={t("explain")} describedBy="selection-h">
                      {t("selectionHelp")}
                    </Info>
                  </div>
                  <div className="space-y-3">
                    {pops.map((pop) => (
                      <div key={pop} className="space-y-1">
                        {s.numPops === 2 && (
                          <h4 className="simulator-heading-4">{t("population", { n: pop + 1 })}</h4>
                        )}
                        <div className="grid grid-cols-3 gap-2">
                          {([0, 1, 2] as const).map((g) => (
                            <NumberField
                              fieldKey={`fitness-${pop}-${g}`}
                              key={g}
                              label={t("fitness", { g: GENOTYPES[g] })}
                              value={s.fitness[pop][g]}
                              invalid={bad(pop === 0 ? "fitnessPop1" : "fitnessPop2")}
                              min={0}
                              max={10}
                              step={0.01}
                              onChange={(v) => setFit(pop, g, v)}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={box} role="group" aria-labelledby="mutation-h">
                  <div className="flex flex-wrap items-center gap-x-1">
                    <h3 id="mutation-h" className="text-foreground simulator-heading-3">
                      {t("mutation")}
                    </h3>
                    <Info summary={t("explain")} describedBy="mutation-h">
                      {t("mutationHelp")}
                    </Info>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <NumberField
                      fieldKey="mu"
                      label={t("mu")}
                      value={s.mu}
                      min={0}
                      max={0.01}
                      step={0.000001}
                      onChange={(v) => set("mu", v)}
                    />
                    <NumberField
                      fieldKey="nu"
                      label={t("nu")}
                      value={s.nu}
                      min={0}
                      max={0.01}
                      step={0.000001}
                      onChange={(v) => set("nu", v)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {/* Drift og migrasjon under kvarandre til venstre, så migrasjon ikkje ser ut til å høyre til «Mutasjon». */}
                <div className="grid items-start gap-1">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-1">
                      {/* h3 som «Naturlig seleksjon» og «Mutasjon»: same nivå, kan nåast med H. */}
                      <h3 id="drift-h" className="w-0 grow max-w-max simulator-heading-3">
                        <Check
                          className="simulator-heading-3"
                          label={t("useDrift")}
                          checked={s.useDrift}
                          onChange={(v) => set("useDrift", v)}
                        />
                      </h3>
                      <Info summary={t("explain")} describedBy="drift-h">
                        {t("driftHelp")}
                      </Info>
                    </div>
                    {s.useDrift && (
                      <SettingsModal
                        title={t("driftSettings")}
                        closeLabel={t("done")}
                        errorText={t("errInSettings")}
                        hasError={
                          bad("bottleneckStart") ||
                          bad("bottleneckDuration") ||
                          bad("bottleneckSize")
                        }
                      >
                        <div className="space-y-2">
                          <NumberField
                            fieldKey="N"
                            label={t("popSize")}
                            value={s.N}
                            min={10}
                            max={10000}
                            step={1}
                            onChange={(v) => set("N", Math.round(v))}
                          />
                          {s.numPops === 1 && (
                            <>
                              <Check
                                label={t("useBottleneck")}
                                checked={s.useBottleneck}
                                onChange={(v) => set("useBottleneck", v)}
                              />
                              <p className={help}>{t("bottleneckHelp")}</p>
                              {s.useBottleneck && (
                                <div className="grid gap-2">
                                  <NumberField
                                    fieldKey="bStart"
                                    label={t("bottleneckStart")}
                                    value={s.bStart}
                                    invalid={bad("bottleneckStart")}
                                    invalidMessage={t("err_bottleneckStart")}
                                    min={1}
                                    step={1}
                                    onChange={(v) => set("bStart", Math.round(v))}
                                  />
                                  <NumberField
                                    fieldKey="bDuration"
                                    label={t("bottleneckDuration")}
                                    value={s.bDuration}
                                    invalid={bad("bottleneckDuration")}
                                    invalidMessage={t("err_bottleneckDuration")}
                                    min={1}
                                    step={1}
                                    onChange={(v) => set("bDuration", Math.round(v))}
                                  />
                                  <NumberField
                                    fieldKey="bSize"
                                    label={t("bottleneckSize")}
                                    value={s.bSize}
                                    invalid={bad("bottleneckSize")}
                                    invalidMessage={t("err_bottleneckSize")}
                                    min={2}
                                    max={10000}
                                    step={1}
                                    onChange={(v) => set("bSize", Math.round(v))}
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </SettingsModal>
                    )}
                  </div>

                  {s.numPops === 2 && (
                    <div>
                      <>
                        <div className="flex flex-wrap items-center gap-x-1">
                          {/* h3 som «Naturlig seleksjon» og «Mutasjon»: same nivå, kan nåast med H. */}
                          <h3 id="migration-h" className="w-0 grow max-w-max simulator-heading-3">
                            <Check
                              className="simulator-heading-3"
                              label={t("useMigration")}
                              checked={s.useMigration}
                              onChange={(v) => set("useMigration", v)}
                            />
                          </h3>
                          <Info summary={t("explain")} describedBy="migration-h">
                            {t("migrationHelp")}
                          </Info>
                        </div>
                        {s.useMigration && (
                          <SettingsModal
                            title={t("migrationSettings")}
                            closeLabel={t("done")}
                            errorText={t("errInSettings")}
                            hasError={bad("migrationZero")}
                          >
                            <div className="grid gap-2">
                              <NumberField
                                fieldKey="m12"
                                label={t("m12")}
                                value={s.m12}
                                invalid={bad("migrationZero")}
                                invalidMessage={t("errOneValueAboveZero")}
                                min={0}
                                max={1}
                                step={0.01}
                                onChange={(v) => set("m12", v)}
                              />
                              <NumberField
                                fieldKey="m21"
                                label={t("m21")}
                                value={s.m21}
                                invalid={bad("migrationZero")}
                                invalidMessage={t("errOneValueAboveZero")}
                                min={0}
                                max={1}
                                step={0.01}
                                onChange={(v) => set("m21", v)}
                              />
                            </div>
                          </SettingsModal>
                        )}
                      </>
                    </div>
                  )}
                </div>

                <div role="alert" className="empty:hidden">
                  {shownErrors.length > 0 && (
                    <div className="rounded-md border-2 border-(--colors-stroke-error) bg-(--colors-surface-danger-subtle) p-4">
                      <p className="font-semibold">{t("errorsHeading")}</p>
                      <ul className="ml-5 list-disc">
                        {shownErrors.map((e) => (
                          <li key={e}>{e}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button type="button" onClick={runSimulation}>
                    {t("run")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    ref={resetButtonRef}
                    onClick={() => {
                      resetDialogRef.current?.showModal();
                      resetCancelRef.current?.focus();
                    }}
                  >
                    {t("reset")}
                  </Button>
                  {/* Angremoglegheit: Avbryt får fokus først, og Escape avbryt òg. */}
                  <dialog
                    ref={resetDialogRef}
                    aria-labelledby="reset-confirm-h"
                    onClose={() => {
                      // OK flyttar fokus til overskrifta; då har knappen statusnamnet sitt.
                      const button = resetButtonRef.current;
                      if (!button || button.hasAttribute("aria-label")) return;
                      // Avbryt og Escape: nytt fokus etter lukkinga, så VoiceOver les namnet på knappen.
                      refocusAfterDialog(button, resetFocusTimer);
                    }}
                    className="m-auto w-full max-w-sm rounded-md border border-border bg-card p-4 text-foreground shadow-hard backdrop:bg-foreground/50"
                  >
                    <h3 id="reset-confirm-h" className="simulator-heading-3">
                      {t("resetConfirm")}
                    </h3>
                    <div className="mt-4 flex justify-end gap-3">
                      <Button
                        type="button"
                        onClick={() => {
                          draftsRef.current = {};
                          setS(DEFAULTS);
                          setView("alleles");
                          setRuleErrors([]);
                          setResetCount((n) => n + 1);
                          // close() gir først fokus tilbake til opnaren. Set namnet før
                          // dette skjer, utan ei ekstra live-melding som kan lesast samtidig.
                          resetButtonRef.current?.setAttribute("aria-label", t("resetStatus"));
                          resetDialogRef.current?.close();
                          window.clearTimeout(resetFocusTimer.current);
                          resetFocusTimer.current = window.setTimeout(() => {
                            settingsHeadingRef.current?.focus();
                            // Gjenopprett namnet først etter at knappen har mista fokus.
                            resetButtonRef.current?.removeAttribute("aria-label");
                          }, RESET_FOCUS_DELAY_MS);
                        }}
                      >
                        {t("resetOk")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        ref={resetCancelRef}
                        onClick={() => resetDialogRef.current?.close()}
                      >
                        {t("resetCancel")}
                      </Button>
                    </div>
                  </dialog>
                </div>
              </div>
            </section>
          ) : page === "table" && run ? (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="table-h"
                  ref={tableHeadingRef}
                  tabIndex={-1}
                  className="text-xl font-semibold"
                >
                  {t("tableCaption")}{" "}
                  <span className="font-normal">({t(allRows ? "tableAll" : "tableExcerpt")})</span>
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    key={allRows ? "excerpt" : "all"}
                    type="button"
                    variant="outline"
                    onClick={() => {
                      // Flytt fokus før knappen blir bytt ut, så namnet ikkje endrast medan han har fokus.
                      tableHeadingRef.current?.focus();
                      setAllRows((all) => !all);
                    }}
                  >
                    {t(allRows ? "showExcerptRows" : "showAllRows")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    style={{ width: backButtonWidth }}
                    onClick={() => {
                      setAllRows(false);
                      setPage("results");
                    }}
                  >
                    {t("backToResults")}
                  </Button>
                </div>
              </div>
              {/* Synleg <caption> koplar tittelen til tabellen (Uutilsynet). Rullefeltet kan nåast med tastatur. */}
              <div
                role="region"
                aria-labelledby="table-caption"
                tabIndex={0}
                className="max-w-full overflow-x-auto"
              >
                <table className="mt-2 w-full max-w-md border-collapse text-sm">
                  <caption id="table-caption" className="mb-1 text-left font-semibold">
                    <Spoken text={t(view === "alleles" ? "chartAlleles" : "chartGenotypes")} />
                  </caption>
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="border-b border-border px-2 py-1 text-left font-semibold"
                      >
                        {t("axisGeneration")}
                      </th>
                      {series.map((name) => (
                        <th
                          key={name}
                          scope="col"
                          className="border-b border-border px-2 py-1 text-right font-semibold"
                        >
                          <Spoken text={name} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(allRows ? chartData : sampleRows(chartData, 40)).map((row) => (
                      <tr key={row["g"] ?? 0}>
                        <th
                          scope="row"
                          className="border-b border-border px-2 py-1 text-left font-normal"
                        >
                          {row["g"] ?? 0}
                        </th>
                        {series.map((name, k) => (
                          <td
                            key={name}
                            className="border-b border-border px-2 py-1 text-right tabular-nums"
                          >
                            {fmt(row[`s${k}`] ?? 0)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section aria-labelledby="results-h" className="space-y-4 pb-16">
              <h2
                id="results-h"
                ref={resultsHeadingRef}
                tabIndex={-1}
                className="text-xl font-semibold outline-hidden"
              >
                {t("resultsHeading")}
              </h2>
              {!run ? (
                <p>{t("noResults")}</p>
              ) : (
                <>
                  <p aria-live="polite" className="sr-only">
                    {t(resultsExtended ? "displayedGenerations" : "simDone", { n: lastGen })}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <fieldset className="min-w-0 flex flex-wrap items-center gap-x-4">
                      {/* float gjer at legend står på same linje som radioknappane. */}
                      <legend className="float-left mr-2 flex min-h-11 items-center text-sm font-medium">
                        {t("viewLegend")}
                      </legend>
                      {(["alleles", "genotypes"] as const).map((v) => (
                        <label
                          key={v}
                          className="flex min-h-11 items-center gap-2 text-sm font-medium"
                        >
                          <input
                            type="radio"
                            name="view"
                            className="size-5 accent-(--colors-primary)"
                            checked={view === v}
                            onChange={() => {
                              setView(v);
                              // Avlesningen gjelder forrige visning og skal ikke bli stående.
                              setReadout("");
                            }}
                          />
                          {t(v === "alleles" ? "viewAlleles" : "viewGenotypes")}
                        </label>
                      ))}
                    </fieldset>
                    <div className="ml-auto max-w-full shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setAllRows(true);
                          setPage("table");
                        }}
                      >
                        <span className="grid">
                          {resultButtonWidthGuide}
                          <span className="col-start-1 row-start-1">{t("tableToggle")}</span>
                        </span>
                      </Button>
                    </div>
                  </div>

                  <figure className="rounded-md border border-border bg-card p-2">
                    <figcaption className="mb-1 text-sm font-medium">
                      <Spoken text={t(view === "alleles" ? "chartAlleles" : "chartGenotypes")} />
                    </figcaption>
                    <div className={multi ? "grid gap-2 charts:grid-cols-2" : undefined}>
                      {Array.from({ length: run.settings.numPops }, (_, i) => (
                        <div key={i}>
                          {multi && (
                            <p className="text-center text-sm font-medium">
                              {t("population", { n: i + 1 })}
                            </p>
                          )}
                          <PlotlyChart
                            rows={chartData}
                            series={plotSeries.slice(i * perPop, (i + 1) * perPop)}
                            xTitle={t("axisGeneration")}
                            yTitle={t("axisFreq")}
                            lastGen={lastGen}
                            format={fmt}
                            loadingLabel={t("chartLoading")}
                            failedLabel={t("chartFailed")}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-5">
                      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-hidden="true">
                        {baseNames.map((name, k) => {
                          const st = SERIES_STYLE[k] ?? SERIES_STYLE[0]!;
                          return (
                            <li key={name} className="flex items-center gap-2">
                              <svg width="28" height="8">
                                <line
                                  x1="0"
                                  y1="4"
                                  x2="28"
                                  y2="4"
                                  stroke={`var(${st.token})`}
                                  strokeWidth="2.5"
                                  strokeDasharray={st.dash ? st.dash.join(" ") : undefined}
                                />
                              </svg>
                              {name}
                            </li>
                          );
                        })}
                      </ul>
                      <div className="ml-auto max-w-full shrink-0">
                        <p id={displayedGenerationsId} className="sr-only">
                          {t("displayedGenerations", { n: lastGen })}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          aria-describedby={displayedGenerationsId}
                          onClick={extend}
                        >
                          <span className="grid">
                            {resultButtonWidthGuide}
                            <span className="col-start-1 row-start-1">{t("extend")}</span>
                          </span>
                        </Button>
                      </div>
                    </div>
                  </figure>

                  <div className="flex flex-wrap items-start gap-(--spacing-small)">
                    <div className="space-y-2">
                      <form
                        className="flex flex-wrap items-end gap-3"
                        noValidate
                        onSubmit={(event) => {
                          event.preventDefault();
                          readOff();
                        }}
                      >
                        <h3 className="flex min-h-11 items-center simulator-heading-3">
                          <label htmlFor={readGenId}>{t("readHeading")}</label>
                        </h3>
                        <NumberField
                          fieldKey="readGen"
                          id={readGenId}
                          label={t("readHeading")}
                          hideLabel
                          value={readGen}
                          min={0}
                          max={lastGen}
                          step={1}
                          onChange={(v) => setReadGen(Math.round(v))}
                        />
                        <Button type="submit">{t("readButton")}</Button>
                      </form>
                      <p aria-live="polite">
                        <Spoken text={readout} values />
                      </p>
                    </div>
                    {/* Parameterknappen held plasseringa; lista brukar same dialog som innstillingane. */}
                    <div className="ml-auto">
                      <SettingsModal
                        title={t("paramsHeading")}
                        closeLabel={t("done")}
                        hasError={false}
                        errorText=""
                      >
                        <ul className="ml-5 list-disc text-sm">
                          <li>
                            {t("generations")}: {lastGen}
                          </li>
                          <li>
                            {t("numPops")}: {run.settings.numPops}
                          </li>
                          {(run.settings.numPops === 1 ? [0] : [0, 1]).map((i) => (
                            <Fragment key={i}>
                              <li>
                                {multi ? `${t("population", { n: i + 1 })}: ` : ""}
                                <Spoken text={t("startFreq")} /> = {fmt(run.settings.p0[i] ?? 0)}
                              </li>
                              <li>
                                {multi ? `${t("population", { n: i + 1 })}: ` : ""}
                                {t("fitnessHeading")}:{" "}
                                <Spoken
                                  values
                                  text={GENOTYPES.map(
                                    (g, k) => `${g} = ${fmt(run.settings.fitness[i]?.[k] ?? 0, 2)}`,
                                  ).join(", ")}
                                />
                              </li>
                            </Fragment>
                          ))}
                          <li>
                            <Spoken text={t("mu")} /> = {run.settings.mu}; <Spoken text={t("nu")} />{" "}
                            = {run.settings.nu}
                          </li>
                          <li>
                            {t("drift")}:{" "}
                            {run.settings.useDrift ? `${t("yes")}, N = ${run.settings.N}` : t("no")}
                          </li>
                          {run.settings.useDrift &&
                            run.settings.useBottleneck &&
                            run.settings.numPops === 1 && (
                              <li>
                                {t("useBottleneck")}: {t("bottleneckStart")} {run.settings.bStart},{" "}
                                {t("bottleneckDuration")} {run.settings.bDuration}, N ={" "}
                                {run.settings.bSize}
                              </li>
                            )}
                          {multi && (
                            <li>
                              {t("geneFlow")}:{" "}
                              {run.settings.useMigration ? (
                                <Spoken
                                  text={`${t("m12")} = ${run.settings.m12}; ${t("m21")} = ${run.settings.m21}`}
                                />
                              ) : (
                                t("no")
                              )}
                            </li>
                          )}
                        </ul>
                      </SettingsModal>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}
          {page === "settings" && !run && (
            <div aria-hidden="true" className="relative min-h-0 flex-1 overflow-hidden">
              <img
                data-testid="start-illustration"
                src={evolutionIllustration.url}
                alt=""
                width={1186}
                height={662}
                fetchPriority="high"
                className="pointer-events-none absolute inset-0 size-full object-contain object-bottom"
              />
            </div>
          )}
        </main>
        {/*
          Topplinja og språkvalet står etter hovudinnhaldet i DOM, slik at
          skjermlesarar les innhaldet først.
        */}
        <div className="absolute left-0 right-(--spacing-xxsmall) top-0 z-10 flex items-center gap-2">
          {/* Farga strek markerer kvar simuleringa startar i artikkelen. */}
          <div aria-hidden="true" className="h-1 flex-1 bg-(--colors-surface-brand-2-bold)" />
          {showLanguageLinks && (
            <nav aria-label={t("language")} className="flex gap-2 text-sm">
              <a
                href="?lang=nb"
                aria-current={lang === "nb" ? "true" : undefined}
                className="inline-flex min-h-11 items-center px-1 underline aria-[current]:font-bold aria-[current]:no-underline"
              >
                Bokmål
              </a>
              <a
                href="?lang=nn"
                aria-current={lang === "nn" ? "true" : undefined}
                className="inline-flex min-h-11 items-center px-1 underline aria-[current]:font-bold aria-[current]:no-underline"
              >
                Nynorsk
              </a>
            </nav>
          )}
        </div>
        {/*
          Bunnmarkør for iframe med lisensknappen nede til høgre.
          Står heilt til slutt i DOM slik at skjermlesarar les innhaldet først,
          og tabellradene ruller bak den ugjennomsiktige bunnlinja.
        */}
        <footer
          data-testid="iframe-bottom-line"
          className="sticky bottom-0 z-10 mt-3 shrink-0 bg-background pb-(--spacing-xxsmall)"
          onKeyDown={(e) => {
            if (e.key === "Escape" && licenseOpen) {
              setLicenseOpen(false);
              licenseButtonRef.current?.focus();
            }
          }}
        >
          <div className="relative flex w-full items-center gap-2">
            <div aria-hidden="true" className="h-1 flex-1 bg-(--colors-surface-brand-2-bold)" />
            <WindowButton
              getWindowUrl={() =>
                windowStateUrl(window.location.href, {
                  version: 1,
                  lang,
                  page,
                  settings: s,
                  run,
                  resultsExtended,
                  view,
                  readGen,
                  readout,
                  allRows,
                  ruleErrors,
                  drafts: draftsRef.current,
                })
              }
              embeddedLabel={t("openWindow")}
              fullscreenLabel={t("openFullscreen")}
              exitLabel={t("exitFullscreen")}
            />
            <Button
              ref={licenseButtonRef}
              type="button"
              variant="outline"
              size="icon"
              aria-expanded={licenseOpen}
              aria-controls={licensePanelId}
              onClick={() => setLicenseOpen((open) => !open)}
            >
              <CopyrightIcon aria-hidden="true" />
              <span className="sr-only">{t("licenseButton")}</span>
            </Button>
            {licenseOpen && (
              <Card id={licensePanelId} className="absolute right-0 bottom-full mb-2 max-w-xs">
                <CardHeader>
                  {(["license", "illustrationCredit"] as const).map((key) => (
                    <CardDescription key={key}>
                      {t(key)
                        .split(/(CC BY-SA 4\.0|GPL-3\.0)/)
                        .map((part, index) =>
                          part === "CC BY-SA 4.0" || part === "GPL-3.0" ? (
                            <a
                              key={index}
                              className="underline"
                              href={
                                part === "CC BY-SA 4.0"
                                  ? "https://creativecommons.org/licenses/by-sa/4.0/deed.no"
                                  : "https://www.gnu.org/licenses/gpl-3.0.html"
                              }
                            >
                              {part}
                            </a>
                          ) : (
                            part
                          ),
                        )}
                    </CardDescription>
                  ))}
                </CardHeader>
                <CardFooter>
                  <Button
                    type="button"
                    onClick={() => {
                      setLicenseOpen(false);
                      licenseButtonRef.current?.focus();
                    }}
                  >
                    {t("close")}
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
        </footer>
      </div>
    </EmptyFieldsContext.Provider>
  );
}
