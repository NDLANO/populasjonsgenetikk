import nb from "./nb.json";
import nn from "./nn.json";

export type Lang = "nb" | "nn";
export type TextKey = keyof typeof nb;

const texts: Record<Lang, Record<TextKey, string>> = { nb, nn };

/** Målform fra ?lang=nb|nn. Bokmål når parameteren mangler eller er ugyldig (AGENTS.md §8). */
export function langFromSearch(search: string): Lang {
  return new URLSearchParams(search).get("lang") === "nn" ? "nn" : "nb";
}

/** Berre ein eksplisitt, gyldig målform skjuler språklenkene. */
export function hasExplicitLang(search: string): boolean {
  const lang = new URLSearchParams(search).get("lang");
  return lang === "nb" || lang === "nn";
}

export function translator(lang: Lang) {
  return (key: TextKey, vars: Record<string, string | number> = {}) =>
    texts[lang][key].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

export function formatNumber(lang: Lang, x: number, digits = 3) {
  return x.toLocaleString(lang === "nn" ? "nn-NO" : "nb-NO", {
    maximumFractionDigits: digits,
    minimumFractionDigits: Math.min(digits, 3),
  });
}
