import { z } from "zod";

const finite = z.number().finite();
const frequency = finite.min(0).max(1);
const settingsSchema = z.object({
  // Saved runs can exceed the form limit when extended.
  generations: finite.int().min(10),
  numPops: z.union([z.literal(1), z.literal(2)]),
  p0: z.tuple([frequency, frequency]),
  fitness: z.tuple([
    z.tuple([finite.min(0).max(10), finite.min(0).max(10), finite.min(0).max(10)]),
    z.tuple([finite.min(0).max(10), finite.min(0).max(10), finite.min(0).max(10)]),
  ]),
  mu: finite.min(0).max(0.01),
  nu: finite.min(0).max(0.01),
  useDrift: z.boolean(),
  N: finite.int().min(10).max(10000),
  useBottleneck: z.boolean(),
  bStart: finite.int().min(1),
  bDuration: finite.int().min(1),
  bSize: finite.int().min(2).max(10000),
  useMigration: z.boolean(),
  m12: frequency,
  m21: frequency,
});
export type Settings = z.infer<typeof settingsSchema>;

const snapshotSchema = z
  .object({
    version: z.literal(1),
    lang: z.enum(["nb", "nn"]),
    page: z.enum(["settings", "results", "table"]),
    settings: settingsSchema,
    run: z
      .object({
        settings: settingsSchema,
        result: z.object({ freqs: z.array(z.array(frequency).min(1).max(2)).min(1) }),
      })
      .nullable(),
    resultsExtended: z.boolean(),
    view: z.enum(["alleles", "genotypes"]),
    readGen: finite.int().min(0),
    readout: z.string(),
    allRows: z.boolean(),
    ruleErrors: z.array(
      z.enum([
        "bottleneckStart",
        "bottleneckDuration",
        "bottleneckSize",
        "fitnessPop1",
        "fitnessPop2",
        "migrationZero",
      ]),
    ),
    drafts: z.record(z.string(), z.string()),
  })
  .refine((state) => state.page === "settings" || state.run !== null);
export type WindowState = z.infer<typeof snapshotSchema>;
const PREFIX = "#simulator-state=";

/** Fragmentet sendes ikke i HTTP-forespørsler; ingen server eller nettleserlagring brukes. */
export function windowStateUrl(href: string, state: WindowState): string {
  const url = new URL(href);
  url.hash = PREFIX + encodeURIComponent(JSON.stringify(state));
  return url.href;
}

export function parseWindowState(hash: string): WindowState | null {
  if (!hash.startsWith(PREFIX)) return null;
  try {
    const parsed = snapshotSchema.safeParse(
      JSON.parse(decodeURIComponent(hash.slice(PREFIX.length))),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
