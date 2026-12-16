# Evolusjonssimulator – populasjonsgenetikk (NDLA, Biologi 2)

Interaktiv simulator for videregående opplæring der elevene utforsker hvordan naturlig seleksjon, mutasjon, genetisk drift (med flaskehals) og genflyt mellom to populasjoner endrer allel- og genotypefrekvenser over generasjoner.

Alt regnes ut lokalt i nettleseren. Appen krever ingen innlogging, lagrer ingen personopplysninger og bruker ingen analyseverktøy eller sporing.

Bygger på [populasjonsgenetikkweb](https://github.com/johanrei78/populasjonsgenetikkweb) av Johan Vikan (`johanrei78`).

## Målgruppe og ansvar

- **Målgruppe:** elever på 17 år som tar Biologi 2, og læreren deres.
- **Ansvarlig hos NDLA:** læremiddelansvarlig Thomas Bedin.
- **Endelig produksjonsadresse:** https://statisk.ndla.no/simulering/populasjonsgenetikk/ (produksjonssetting gjenstår).

## Funksjoner

- **Fire evolusjonsmekanismer:** naturlig seleksjon (fitness for A₁A₁, A₁A₂ og A₂A₂), mutasjon (A₁ → A₂ og A₂ → A₁), genetisk drift (inkludert flaskehals ved én populasjon) og genflyt mellom to populasjoner.
- **Resultatvisning:** interaktive grafer for allel- og genotypefrekvenser (separate paneler per populasjon), avlesning av en valgt generasjon og utvidelse med 100 generasjoner.
- **Tilgjengelige alternativer til graf:** tekstlig oppsummering («Resultat i tekst») og egen tabellvisning som åpner med alle generasjoner og lar deg veksle mellom alle tall og et utdrag.
- **Bokmål og nynorsk:** full støtte for begge målformer via `?lang=nb` og `?lang=nn`.
- **Tilpasset innbygging:** kompakt visning laget for artikkelramme (iframe) hos NDLA, med full tastaturstøtte og automatiserte WCAG 2.1 AA-tester.
- **Fullskjerm:** knappen ved siden av opphavsrett åpner appen i eget vindu fra en artikkelramme. Når appen står alene, veksler knappen mellom vanlig visning og fullskjerm. Åpning fra en innbygd ramme krever at rammen tillater nye vinduer (`allow-popups` ved bruk av `sandbox`).

## Kompetansemål (LK20)

**Biologi 2 – BIO01-02, kompetansemål KM6286:**

> utforske hvordan evolusjonære prosesser påvirker genlageret til populasjoner, og sammenligne ulike mekanismer for artsdannelse

Simulatoren støtter særlig første del av målet: Elevene undersøker hvordan seleksjon, mutasjon, genetisk drift og genflyt endrer allelfrekvenser i populasjoner over generasjoner. Den dekker ikke alene delen om å sammenligne mekanismer for artsdannelse.

Kilde: [Udir – kompetansemål etter Biologi 2](https://www.udir.no/lk20/bio01-02/kompetansemaal-og-vurdering/kv539?lang=nob).

## Lærerveiledning

1. La elevene kjøre simuleringen med lik fitness og ingen andre krefter. Frekvensene endrer seg ikke (Hardy–Weinberg-likevekt).
2. Endre én mekanisme om gangen, for eksempel lavere fitness for A₂A₂. Spør: hvorfor endrer frekvensen seg, og hvor fort?
3. Slå på genetisk drift og sammenlign N = 20 med N = 1000. Kjør flere ganger: resultatet blir forskjellig hver gang.
4. Prøv en flaskehals (én populasjon), og to populasjoner med og uten genflyt.
5. Bruk «Les av» for å finne tall for en bestemt generasjon (regneferdigheter), eller åpne tabellvisningen for å sammenligne verdier over tid.

Etter «Kjør simulering» åpnes resultatene automatisk. Bruk «Tilbake til innstillinger» øverst for å endre oppsettet og kjøre på nytt, eller «Tilbakestill» for å starte på nytt med standardverdier.

## Innbygging og målform

- **Fri innbygging:** det er ingen begrensning på hvem som kan bygge inn appen. Ved produksjonssetting må HTTP-hodene tillate innbygging uten domenebegrensning; øvrige sikkerhetsregler beholdes.
- **Målform via URL:** bruk `?lang=nb` for bokmål og `?lang=nn` for nynorsk. Når parameteren mangler eller er ugyldig, vises bokmål som standard.
- **Språklenker:** lenkene for bokmål/nynorsk øverst til høyre skjules automatisk når URL-en har en gyldig `?lang=nb` eller `?lang=nn`.
- **Iframe-ramme:** appen har en fast bunnstrek nederst som viser rammekanten; tabellvisningen ruller bak denne streken.

## Kom i gang

Prosjektet bruker [Bun](https://bun.sh/) som pakkebehandler og skriptkjører.

```bash
bun install
bun run dev
```

### Kommandoer

| Kommando | Beskrivelse |
| --- | --- |
| `bun run dev` | Starter lokal utviklingsserver |
| `bun run test` | Kjører enhetstester (Vitest) |
| `bun run test:watch` | Kjører enhetstester i overvåkingsmodus |
| `bun run test:e2e` | Kjører nettleser-, skjermleser- og tilgjengelighetstester (Playwright + axe) |
| `bun run lint` | Kjører ESLint |
| `bun run format` | Formaterer kode med Prettier |
| `bun run build` | Lager produksjonsbygg |
| `bun run preview` | Forhåndsviser produksjonsbygget lokalt |

## Prosjektstruktur

```text
├─ AGENTS.md                       NDLAs retningslinjer og prosjektstatus (§13)
├─ LICENSE                         Kildekodens lisens (GPL-3.0)
├─ LICENSE-CONTENT.md              Innholdslisens (CC BY-SA 4.0)
├─ src/
│  ├─ features/simulator/
│  │  ├─ Simulator.tsx             Grensesnitt for innstillinger, resultater og tabell
│  │  ├─ PlotlyChart.tsx           Dynamisk lastet Plotly-graf
│  │  ├─ model.ts / model.test.ts  Populasjonsgenetisk modell og enhetstester
│  │  └─ chart.ts / chart.test.ts  Hjelpere for akser og tabellutdrag
│  ├─ i18n/
│  │  ├─ nb.json, nn.json          Alle synlige tekster på bokmål og nynorsk
│  │  └─ i18n.ts / i18n.test.ts    Språkvalg og tallformatering
│  ├─ routes/                      TanStack Start-ruter (__root.tsx, index.tsx)
│  ├─ design-system/               Tilkoblet NDLA-designsystem (redigeres ikke lokalt)
│  └─ assets/                      Selvhostet font og bakgrunnsillustrasjon
└─ tests/e2e/
   └─ reading-order.spec.ts        Playwright- og axe-tester på bokmål og nynorsk
```

## Matematisk modell

For hver generasjon beregnes mekanismene i fast rekkefølge i `src/features/simulator/model.ts`:

1. **Seleksjon:** `p' = (p² · w₁₁ + pq · w₁₂) / w̄`
2. **Mutasjon:** `p' = p(1 − μ) + (1 − p)ν`
3. **Genetisk drift:** binomisk trekning av `2N` alleler (med redusert `N` i en eventuell flaskehalsperiode)
4. **Genflyt:** migrasjon mellom populasjon 1 og 2 etter oppgitte rater

## Personvern og universell utforming

- **Ingen personopplysninger:** ingen innlogging, ingen database og ingen lagring av elevsvar.
- **Universell utforming:** bygget mot WCAG 2.1 nivå A og AA, med synlig fokus, tastaturnavigasjon, semantiske tabeller, fargeuavhengige linjestiler i grafene og tekstalternativ («Resultat i tekst»).
- **Automatisert kontroll:** `bun run test:e2e` tester leserekkefølge, modaler, feilmeldinger, bokmål/nynorsk og axe-regler.

## Åpne punkter

- `TODO(nn-språkvask)`: `src/i18n/nn.json` må språkvaskes av et menneske.
- `TODO(fagsjekk)`: forklaringstekstene må sjekkes av en fagperson.
- **Tekniske avvik:** avvikene fra NDLAs tekniske standard (TanStack Start, Tailwind/designsystem, Plotly.js, Bun) er dokumentert i `AGENTS.md` §13 og er ikke formelt godkjent ennå.
- **Produksjon og eget opphav:** produksjonssetting på https://statisk.ndla.no/simulering/populasjonsgenetikk/ gjenstår. Bakgrunnsillustrasjonen må også hostes fra eget opphav, og en Playwright-test som feiler ved eksterne nettverkskall bør legges til. HTTP-hodene må kontrolleres for fri innbygging.

## Lisenser og kreditering

- **Tekster og forklaringer:** CC BY-SA 4.0, Johan Vikan / NDLA (se `LICENSE-CONTENT.md`).
- **Bakgrunnsillustrasjon på startsiden:** KI-generert med Lovable (OpenAI), delt under CC BY-SA 4.0. Dekorativ, ikke en faglig graf; kreditering vises også under ©-knappen i appen. Bildet vises bare før første kjøring og fyller ledig plass uten å øke høyden.
- **Kildekode:** GPL-3.0 (se `LICENSE`).
- **NDLAs designtokens:** `@ndla/preset-panda` (GPL-3.0).
- **Grafer:** `plotly.js-basic-dist-min` (MIT), bundet lokalt og lastet dynamisk når resultatene vises.
- **Font:** Satoshi Variable (`src/assets/fonts/Satoshi-Variable.woff2`), selvhostet. Lisensen må bekreftes med NDLA.
