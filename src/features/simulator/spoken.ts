/**
 * Gjør om allelnavn med senket skrift til tekst skjermlesere leser tydelig:
 * «A₁A₂» blir «A 1, A 2» og «A₁» blir «A 1», og «→» blir «til».
 * Kolon etter en innledende ledetekst skiller den fra første allel.
 */
export function spokenText(text: string): string {
  return text
    .replace(/^([^:]*\p{Ll}) (?=A[₁₂])/u, "$1: ")
    .replace(/A([₁₂])(?=A[₁₂])/g, "A$1, ")
    .replace(/A([₁₂])/g, "A $1")
    .replace(/₁/g, "1")
    .replace(/₂/g, "2")
    .replace(/\s*→\s*/g, " til ");
}

/** Skiller allel-/genotypeverdier med punktum uten å endre desimalkomma. */
export function spokenValues(text: string): string {
  if (!text.includes(" = ")) return spokenText(text);
  return spokenText(text.replace(/,\s*(?=A[₁₂])/g, ". ")).replace(/\.?$/, ".");
}

/** Oppgi feltets faktiske tall, ikke plasseringen i min–maks-området. */
export function spokenNumberValue(text: string): string | undefined {
  if (text.trim() === "" || !Number.isFinite(Number(text))) return undefined;
  return Number(text).toLocaleString("nb-NO", { maximumFractionDigits: 20 });
}
