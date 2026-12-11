/**
 * Gjør om allelnavn med senket skrift til tekst skjermlesere leser tydelig:
 * «A₁A₂» blir «A1, A2» og «A₁» blir «A1», og «→» blir «til».
 */
export function spokenText(text: string): string {
  return text
    .replace(/A([₁₂])(?=A[₁₂])/g, "A$1, ")
    .replace(/₁/g, "1")
    .replace(/₂/g, "2")
    .replace(/\s*→\s*/g, " til ");
}
