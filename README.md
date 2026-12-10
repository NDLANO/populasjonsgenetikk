# Evolusjonssimulator – populasjonsgenetikk (NDLA, Biologi 2)

Interaktiv simulator der elevene undersøker hvordan naturlig seleksjon, mutasjon, genetisk drift (med flaskehals) og genflyt mellom to populasjoner endrer allel- og genotypefrekvenser over generasjoner. Alt regnes ut i nettleseren. Appen har ingen innlogging, lagrer ingenting og kontakter ingen andre nettsteder.

Bygger på [populasjonsgenetikkweb](https://github.com/johanrei78/populasjonsgenetikkweb) av johanrei78.

## Kompetansemål (LK20)

Biologi 2. TODO: lim inn de konkrete kompetansemålene.

## Lærerveiledning

1. La elevene kjøre simuleringen med lik fitness og ingen andre krefter. Frekvensene endrer seg ikke (Hardy–Weinberg-likevekt).
2. Endre én mekanisme om gangen, for eksempel lavere fitness for A₂A₂. Spør: hvorfor endrer frekvensen seg, og hvor fort?
3. Slå på genetisk drift og sammenlign N = 20 med N = 1000. Kjør flere ganger: resultatet blir forskjellig hver gang.
4. Prøv en flaskehals, og to populasjoner med og uten genflyt.
   Bruk «Les av» for å finne tall for en bestemt generasjon (regneferdigheter).

Etter «Kjør simulering» åpnes resultatene automatisk. Bruk «Tilbake til innstillinger» øverst for å endre oppsettet og kjøre på nytt. Språklenkene vises bare når URL-en ikke har en gyldig `?lang=nb` eller `?lang=nn`.

## Modell

For hver generasjon: seleksjon (p' = (p²·w₁₁ + pq·w₁₂) / w̄) → mutasjon (p(1−μ) + (1−p)ν) → drift (binomisk trekning av 2N alleler) → genflyt. Koden ligger i `src/features/simulator/model.ts`.

## Kjøring

`bun run dev`, `bun run test`, `bun run build`.

## Åpne punkter

- `TODO(nn-språkvask)`: `src/i18n/nn.json` må språkvaskes av et menneske.
- `TODO(fagsjekk)`: forklaringstekstene må sjekkes av en fagperson.
- Avvikene fra NDLAs tekniske standard er listet i AGENTS.md, seksjon 13.

## Lisenser og kreditering

Startsiden har en dekorativ KI-generert illustrasjon av evolusjonsmekanismene, laget med Lovable (OpenAI) og delt under CC BY-SA 4.0. Den er ikke en faglig graf; kreditering finnes under ©-knappen. Bildet vises bare før første kjøring og fyller ledig plass uten å øke høyden.

- Tekster og forklaringer i appen: CC BY-SA 4.0 (se LICENSE-CONTENT.md).
- Kildekode: GPL-3.0 (se LICENSE).
- NDLAs designtokens: @ndla/preset-panda, GPL-3.0.
- Grafer: Plotly.js (MIT), bunta lokalt som `plotly.js-basic-dist-min` og lasta først når
  resultata blir visde. Ingen grafar blir henta frå internetet.
- Grafen har òg eit tekstalternativ: «Resultat i tekst» nemner start, slutt, lågaste og
  høgaste verdi for kvar serie, i tillegg til talltabellen og avlesinga for ei vald generasjon.
- Fonten Satoshi: sjølvhosta variabel woff2 i `src/assets/fonts/`. Lisensen må stadfestast med NDLA.
