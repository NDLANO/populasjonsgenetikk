// Simuleringsmodell for populasjonsgenetikk, portert fra github.com/johanrei78/populasjonsgenetikkweb.
// Rekkefølge per generasjon: seleksjon → mutasjon → drift (binomisk trekning) → genflyt.

export type Fitness = { wAA: number; wAa: number; waa: number };
export type Genotypes = { AA: number; Aa: number; aa: number };
export type Bottleneck = { start: number; duration: number; size: number };

export type SimParams = {
  p0: number[]; // én startfrekvens per populasjon (1 eller 2)
  fitness: Fitness[];
  mu: number; // A1 → A2
  nu: number; // A2 → A1
  generations: number;
  N: number | null; // null = ingen drift
  bottleneck: Bottleneck | null; // bare for én populasjon
  m12: number;
  m21: number;
};

/** freqs[g][pop] = frekvensen av A1 i generasjon g */
export type SimResult = { freqs: number[][] };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function genotypesFrom(p: number): Genotypes {
  return { AA: p * p, Aa: 2 * p * (1 - p), aa: (1 - p) * (1 - p) };
}

export function afterSelection(p: number, f: Fitness): number {
  const p2 = p * p;
  const pq = 2 * p * (1 - p);
  const q2 = (1 - p) * (1 - p);
  const mean = p2 * f.wAA + pq * f.wAa + q2 * f.waa;
  if (mean === 0) return p;
  return (p2 * f.wAA + 0.5 * pq * f.wAa) / mean;
}

export function afterMutation(p: number, mu: number, nu: number): number {
  return p * (1 - mu) + (1 - p) * nu;
}

export function sampleBinomial(n: number, prob: number, rng: () => number): number {
  let k = 0;
  for (let i = 0; i < n; i++) if (rng() < prob) k++;
  return k;
}

export function populationSizeAt(generation: number, N: number, b: Bottleneck | null): number {
  if (b && generation >= b.start && generation < b.start + b.duration) return b.size;
  return N;
}

/** Simulerer videre fra startFreqs. firstGeneration brukes for flaskehalsen ved utvidelse. */
export function simulate(
  params: SimParams,
  rng: () => number = Math.random,
  startFreqs: number[] = params.p0,
  firstGeneration = 1,
): SimResult {
  let ps = [...startFreqs];
  const freqs: number[][] = firstGeneration === 1 ? [[...ps]] : [];
  const last = firstGeneration + params.generations - 1;

  for (let g = firstGeneration; g <= last; g++) {
    let next = ps.map((p, i) => {
      const f = params.fitness[i] ?? params.fitness[0] ?? { wAA: 1, wAa: 1, waa: 1 };
      const pm = afterMutation(afterSelection(p, f), params.mu, params.nu);
      if (params.N === null) return clamp01(pm);
      const n = populationSizeAt(g, params.N, ps.length === 1 ? params.bottleneck : null);
      return clamp01(sampleBinomial(2 * n, pm, rng) / (2 * n));
    });
    if (next.length === 2) {
      const a = next[0] ?? 0;
      const b = next[1] ?? 0;
      next = [
        clamp01((1 - params.m21) * a + params.m21 * b),
        clamp01((1 - params.m12) * b + params.m12 * a),
      ];
    }
    ps = next;
    freqs.push([...ps]);
  }
  return { freqs };
}

export type ValidationError =
  | "bottleneckStart"
  | "bottleneckDuration"
  | "bottleneckSize"
  | "fitnessPop1"
  | "fitnessPop2"
  | "migrationZero";

export function validate(params: SimParams, useMigration = false): ValidationError[] {
  const errors: ValidationError[] = [];
  // Avkrysset genflyt med begge rater 0 ville ikke gjort noe (feil i originalen).
  if (useMigration && params.p0.length === 2 && params.m12 === 0 && params.m21 === 0)
    errors.push("migrationZero");
  const zero = (f: Fitness) => f.wAA === 0 && f.wAa === 0 && f.waa === 0;
  const [f1, f2] = params.fitness;
  if (f1 && zero(f1)) errors.push("fitnessPop1");
  if (f2 && zero(f2)) errors.push("fitnessPop2");
  const b = params.bottleneck;
  if (b && params.N !== null && params.p0.length === 1) {
    if (b.start >= params.generations) errors.push("bottleneckStart");
    if (b.start + b.duration > params.generations) errors.push("bottleneckDuration");
    if (b.size > params.N) errors.push("bottleneckSize");
  }
  return errors;
}
