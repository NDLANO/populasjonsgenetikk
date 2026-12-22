# Evolusjonssimulator – populasjonsgenetikk (NDLA, Biologi 2)

Interaktiv simulator for videregående opplæring der elevene utforsker hvordan naturlig seleksjon, mutasjon, genetisk drift (med flaskehals) og genflyt mellom to populasjoner endrer allel- og genotypefrekvenser over generasjoner.

Alt regnes ut lokalt i nettleseren. Appen krever ingen innlogging, lagrer ingen personopplysninger og bruker ingen analyseverktøy eller sporing.

Bygger på [populasjonsgenetikkweb](https://github.com/johanrei78/populasjonsgenetikkweb) av Johan Vikan (`johanrei78`).

## Målgruppe og ansvar

- **Målgruppe:** elever på 17 år som tar Biologi 2, og læreren deres.
- **Ansvarlig hos NDLA:** læremiddelansvarlig Thomas Bedin.
- **Endelig produksjonsadresse:** https://statisk.ndla.no/simulering/populasjonsgenetikk/ (teknisk sluttkontroll av NDLA-leveransen gjenstår).

## Funksjoner

- **Fire evolusjonsmekanismer:** naturlig seleksjon (fitness for A₁A₁, A₁A₂ og A₂A₂), mutasjon (A₁ → A₂ og A₂ → A₁), genetisk drift (inkludert flaskehals ved én populasjon) og genflyt mellom to populasjoner.
- **Resultatvisning:** interaktive grafer for allel- og genotypefrekvenser (separate paneler per populasjon), avlesning av en valgt generasjon og utvidelse med 100 generasjoner.
- **Tilgjengelige alternativer til graf:** egen tabellvisning som åpner med alle generasjoner og lar deg veksle mellom alle tall og et utdrag, samt avlesning av en valgt generasjon. Det er ikke et eget sammendrag av grafens utvikling.
- **Bokmål og nynorsk:** full støtte for begge målformer via `?lang=nb` og `?lang=nn`.
- **Tilpasset innbygging:** kompakt visning laget for artikkelramme (iframe) hos NDLA, med full tastaturstøtte og automatiserte WCAG 2.1 AA-tester.
- **Fullskjerm:** knappen ved siden av opphavsrett åpner appen i eget vindu fra en artikkelramme. Når appen står alene, veksler knappen mellom vanlig visning og fullskjerm. Innstillinger (også tomme felt), eksisterende simulering, valgt side, tabellutvalg og avlesning følger med til det nye vinduet. Inn- og utgang fra fullskjerm beholder innholdet. Overføringen skjer lokalt via et URL-fragment som fjernes etter lasting, uten server- eller nettleserlagring. Åpning fra en innbygd ramme krever at rammen tillater nye vinduer (`allow-popups` ved bruk av `sandbox`).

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
| `bun run test:e2e` | Kjører automatiserte nettleser- og tilgjengelighetstester (Playwright + axe); erstatter ikke manuell skjermlesertest |
| `bun run lint` | Kjører ESLint |
| `bun run format` | Formaterer kode med Prettier |
| `bun run build` | Lager bygget som Lovable bruker til forhåndsvisning og publisering (med server) |
| `bun run build:static` | Lager den statiske utgaven for NDLA i `dist-static/`: ren HTML, JS og CSS uten server |
| `bun run preview` | Forhåndsviser produksjonsbygget lokalt |

### Statisk utgave for NDLA

`bun run build:static` lager mappa `dist-static/` med `index.html`, `favicon.ico` og en `assets/`-mappe med JavaScript, CSS, fonter og forsidebildet. Innholdet kopieres som det er til https://statisk.ndla.no/simulering/populasjonsgenetikk/. Det trengs ingen server ut over vanlig filvisning.

- Alle stier er relative, så mappa virker under en vilkårlig adresse.
- Målformen leses i nettleseren fra `?lang=nb|nn`, og `<html lang>` settes deretter.
- Forsidebildet følger med i bygget (`src/static/billegrupper.png`). Eneste eksterne ressurs er Satoshi fra Fontshare.
- Utgaven bruker samme simulator, tekster og beregninger som forhåndsvisningen i Lovable. Bare inngangen er forskjellig: `src/static/` for den statiske utgaven og `src/routes/` for Lovable.
- `dist-static/` er byggresultat og skal ikke legges i versjonskontrollen.

Kontrollert 21. desember 2026 i nettleser fra undermappa `/simulering/populasjonsgenetikk/` på bokmål og nynorsk: oppsett, forsidebilde, simulering, graf og målformlenker virket uten feil, og eneste eksterne kall gikk til Fontshare.

## Prosjektstruktur

```text
├─ AGENTS.md                       NDLAs retningslinjer og prosjektstatus (§13)
├─ LICENSE                         Kildekodens lisens (GPL-3.0)
├─ LICENSE-CONTENT.md              Innholdslisens (CC BY-SA 4.0)
├─ src/
│  ├─ features/simulator/
│  │  ├─ Simulator.tsx             Grensesnitt for innstillinger, resultater og tabell
│  │  ├─ PlotlyChart.tsx           Dynamisk lastet Plotly-graf
│  │  ├─ WindowButton.tsx          Fullskjerm- og eget-vindu-knapp
│  │  ├─ model.ts / model.test.ts  Populasjonsgenetisk modell og enhetstester
│  │  ├─ chart.ts / chart.test.ts  Hjelpere for akser og tabellutdrag
│  │  └─ spoken.ts / spoken.test.ts Skjermlesertilpasset opplesning av notasjon og tall
│  ├─ i18n/
│  │  ├─ nb.json, nn.json          Alle synlige tekster på bokmål og nynorsk
│  │  └─ i18n.ts / i18n.test.ts    Språkvalg og tallformatering
│  ├─ routes/                      TanStack Start-ruter (__root.tsx, index.tsx) for Lovable
│  ├─ static/                      Inngang for statisk utgave (index.html, main.tsx, forsidebilde)
│  ├─ test/                        Tester for ruting og klientside språkbytte
│  ├─ design-system/               Tilkoblet NDLA-designsystem (redigeres ikke lokalt)
│  └─ assets/                      Referanse til bakgrunnsillustrasjon
├─ vite.static.config.ts           Byggoppsett for den statiske utgaven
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
- **Universell utforming:** laget med WCAG 2.1 nivå A og AA som mål, med synlig fokus, tastaturnavigasjon, semantiske tabeller, fargeuavhengige linjestiler i grafene og avlesning av tall for en valgt generasjon.
- **Automatisert kontroll:** `bun run test:e2e` tester leserekkefølge, modaler, feilmeldinger, bokmål/nynorsk og axe-regler.

## Gjennomført kvalitetssikring

Bekreftet av Johannes Leiknes Nag 21. desember 2026:

- Nynorsktekstene er språkvasket.
- Fagsjekk er gjennomført.
- Manuell skjermlesertest er gjennomført. Brukeren har også bekreftet at opplesningen etter lukking av parameterdialogen fungerer.

Teknisk kontroll kjørt etter oppdatering av NDLA Designsystem til v1.7.0:

- `bun run test`: 34 enhetstester i 6 testfiler bestod.
- `bun run lint`: 0 feil (2 advarsler om fast refresh i designsystemets leverandørkopi, `badge.tsx` og `button.tsx`).

Komplett automatisert nettlesertest (`bun run test:e2e`), avhengighetskontroll og kontroll av den endelige NDLA-leveransen er fortsatt åpne punkter nedenfor.

## Avklart Fontshare-avvik

Ekstern lasting av Satoshi fra Fontshare har formell NDLA-godkjenning for dette prosjektet. Produksjonens sikkerhetsinnstillinger for Fontshare er også kontrollert. Begge deler er bekreftet av Johannes Leiknes Nag 21. desember 2026. Lokale Satoshi-filer distribueres ikke. Dette er ikke et åpent overleveringspunkt.

## Åpne punkter

- **Godkjenning av tekniske avvik hos NDLA:** TanStack Start med SSR brukes bare til forhåndsvisningen i Lovable, mens NDLA-leveransen er et rent statisk Vite-bygg (`bun run build:static`); Tailwind og den lokale designbibliotek-kopien i stedet for Panda CSS/NDLA-primitiver; Plotly.js som ekstra grafbibliotek; Bun i stedet for npm. Avvikene er dokumentert i `AGENTS.md` §13, men formell godkjenning er ikke bekreftet.
- **Komplett automatisert nettlesertest:** tidligere full kjøring var blokkert av manglende Chromium i testkjøreren. Målrettede kontroller er gjennomført, men en komplett grønn sluttkjøring må dokumenteres.
- **Fersk avhengighetskontroll:** kjør og dokumenter en ny kontroll før overlevering.
- **NDLA-leveransen og eget opphav:** kontroller bilde, fonter og øvrige ressurser på https://statisk.ndla.no/simulering/populasjonsgenetikk/. I den statiske utgaven følger forsidebildet med fra eget opphav. Legg til en nettverkstest som avviser uavklarte eksterne kall. Kontroller HTTP-hoder for sikkerhet og fri innbygging, og målform, fokus og fullskjerm i den faktiske artikkelrammen.

## Lisenser og kreditering

- **Tekster og forklaringer:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.no), Johan Vikan / NDLA (se `LICENSE-CONTENT.md`).
- **Oppstartsillustrasjon:** «Oppstartsillustrasjon: KI-generert i Lovable» (vises under ©-knappen i appen). Dekorativ, ikke en faglig graf; vises bare før første kjøring og fyller ledig plass uten å øke høyden.
- **Kildekode:** [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html) (se `LICENSE`).
- **NDLAs designtokens:** `@ndla/preset-panda` (GPL-3.0).
- **Grafer:** `plotly.js-basic-dist-min` (MIT), bundet lokalt og lastet dynamisk når resultatene vises.
- **Font:** Satoshi lastes fra Fontshare med `https://api.fontshare.com/v2/css?f[]=satoshi@1&display=swap`, og preconnect til `https://api.fontshare.com` med `crossorigin="anonymous"`. Designsystemets fonttokens og Arial som reserve beholdes.
