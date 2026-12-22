# Roadmap

## Gjennomført – bekreftet av brukeren 21. desember 2026

- [x] Nynorsk språkvask.
- [x] Fagsjekk.
- [x] Manuell skjermlesertest, inkludert generasjonsantall ved «Utvid» og opplesning etter lukking av parameterdialogen.
- [x] Oppdatere README og oppgavelisten med bekreftet kvalitetssikring og gjenværende sluttkontroll.
- [x] Forklare hvilke tekniske avvik som trenger godkjenning hos NDLA.

## Gjenstår før teknisk overlevering

- [ ] Formell godkjenning hos NDLA av Tailwind/lokalt designbibliotek, Plotly.js og Bun. TanStack Start/SSR brukes bare i Lovable-forhåndsvisningen.
- [x] Samlet lint etter oppdatering av NDLA Designsystem til v1.7.0: `bun run lint` består med 0 feil (2 advarsler i designsystemets leverandørkopi).
- [ ] Komplett test:e2e og samlet grønn sluttkontroll: tidligere blokkert av manglende Chromium i testkjøreren. Ikke kjørt på nytt i dokumentasjonsoppdateringen.
- [ ] Fersk avhengighetskontroll før overlevering.
- [ ] Teknisk kontroll av endelig NDLA-leveranse: ressurser fra eget opphav, nettverkstest, sikkerhetshoder, fri innbygging, målform, fokus og fullskjerm i faktisk artikkelramme.
- [ ] Oppdatere prosjektstatusen i AGENTS.md §13 ved vedlikehold av harnessen: gamle felt om kompetansemål, ansvarlig og produksjonsadresse står fortsatt tomme/utdaterte. Oppdateringen ble avvist av filens størrelsesgrense; README har korrekte opplysninger.

## Fontshare-endring 21. desember 2026

- [x] Formell NDLA-godkjenning av ekstern Fontshare-lasting for dette prosjektet, bekreftet av Johannes Leiknes Nag.
- [x] Produksjonens sikkerhetsinnstillinger for Fontshare er kontrollert, bekreftet av Johannes Leiknes Nag 21. desember 2026.

- [x] Bytte til samme Fontshare-oppsett som Bananfluer og fjerne lokal Satoshi-distribusjon. Nettleserkontroll på nb/nn bekrefter at Fontshare-stilarket og fontfilen lastes med HTTP 200 og at Satoshi er aktiv.

## Opprydding i ubrukt kode

Avgrensning: fjerne bekreftet ubrukte malpakker og gammel illustrasjonsreferanse. Beholde beregninger, visninger, målformer, leverandørkode og nødvendige verktøypakker. Kontroll: enhetstester, ubrukt-kodekontroll, byggkontroll og nettleserforløp på nb/nn.

- [x] Fjernet 33 ubrukte direkte pakkeoppføringer fra startmalen og gammel illustrasjonsreferanse. Nødvendige verktøypakker og designbibliotekets avhengigheter er beholdt.
- [x] 34 enhetstester, lint med ubrukt-variabelkontroll for appens egen kode og byggkontroll bestod. Nettleserforløp på nb/nn bestod for oppsett, illustrasjon, driftinnstillinger, graf, genotypevisning, utvidelse, parameterdialog, tabell og lisensinformasjon. Axe fant ingen A/AA-brudd på oppsett, driftinnstillinger, resultat eller tabell. Ingen bekreftet ubrukte variabler ble funnet i appens egen kode.

## Statisk utgave for NDLA 21. desember 2026

- [x] `bun run build:static` lager ren HTML, JS og CSS i `dist-static/` med relative stier og forsidebildet fra eget opphav. Kontrollert i nettleser fra undermappa `/simulering/populasjonsgenetikk/` på nb/nn; eneste eksterne kall er Fontshare.
- [ ] Legge innholdet i `dist-static/` på statisk.ndla.no og kontrollere det i den faktiske artikkelrammen (gjøres hos NDLA).

## Fortsette i eget vindu og fullskjerm

Avgrensning: behold feltutkast, innstillinger, eksisterende simuleringsresultater og valgt side ved åpning fra iframe. Ingen serverlagring eller endring av modellen. Kontroller overføring, tomme felt, videre kjøring og fullskjerm på nb/nn, samt statisk bygg.

- [x] Lokal overføring og validering av innhold, med bevaring av allerede beregnede tilfeldige resultater.
- [x] 39 enhetstester og samlet lint bestod (0 feil, 2 eksisterende leverandøradvarsler); statisk produksjonsbygg bestod. Nettleserkontroll på nb/nn i både Lovable-forhåndsvisningen og statisk utgave: oppsett, tomt felt i lukket dialog, feil og tilbakestilling, resultatvisning og avlesning, eksakte tilfeldige resultater i tabellen, fullskjerm inn/ut og videre utvidelse til 650 generasjoner.
- [ ] Bekrefte vindusbytte i den faktiske NDLA-artikkelrammen etter at den nye statiske utgaven er lagt ut (gjøres hos NDLA).
