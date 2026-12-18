# Roadmap

- [x] Holde generasjonsbeskrivelsen på «Utvid» oppdatert uten fokusbytte; kontrollert fra 100 til 700 på nb/nn, også etter fokusretur, med axe uten A/AA-funn. 34 enhetstester, målrettet lint og byggkontroll består.
- [ ] Direkte VoiceOver-/NVDA-kontroll av oppdatert «Utvid»-beskrivelse og eventuell gjentatt opplesning (venter på skjermlesertest hos brukeren).
- [x] Ta inn språkvasken på bokmål og nynorsk og kontrollere de tre sidene, dialoger og skjulte meldinger (31 enhetstester og målrettet nettlesertest med axe på begge målformer).
- [x] Behold de to eksisterende flaskehalsmeldingene i samsvar med beregningene, bekreftet av brukeren.
- [ ] Samlet lint: leverandørkopien av designsystemet har 24 feil; venter på rettet bibliotekversjon. Endrede filer består kodekontrollen.
- [ ] Komplett test:e2e: testkjørerens Chromium mangler i sandkassen. Målrettet Python Playwright-test med tilgjengelig Chromium består på begge målformer.

- [x] Gi innholdet luft til venstre i eget vindu og fullskjerm, og kontrollere iframe-visningen.

- [x] Gi tastaturmarkering plass til venstre og legge fullskjermknapp ved opphavsrett, som i KI-kviss.

- [x] Gi midlertidig fokus på tilbakestillingsknappen statusnavnet «Status: Tilbakestilt», med uendret sluttfokus og avbryt.

- [x] Nullstille avlesningen under «Les av en bestemt generasjon» når visningen byttes.

- [x] Behold oppsettets h2 og dialog ved tilbakestilling; forny felttekst og fokuser h2, uten endring ved Avbryt eller Escape.

- [x] Lik bredde på tilbakeknappene i tabellvisningen og undersøke figur-/tabelltekster.

- [x] Unngå navneendring på fokusert tabellknapp ved veksling, med fokus fortsatt på h2.

- [x] Åpne tabellen med alle tall, veksle mellom alle og utdrag, og fokusere h2 ved hvert valg.

- [x] Parameterliste som dialog med «Ferdig», og lukkeknapp i opphavsrettsboksen.

- [x] Prøve parameterknappen utenfor graframmen, rett under «Utvid», med enkel retur til gammel plassering.

- [x] Endre sammendragsoverskriften og fjerne regionen rundt grafens tekstsammendrag

- [x] Skille fitness ut i eget kulepunkt i parameteroppsummeringen
- [x] Undersøke og rette gjentatt inntasting utenfor tallfeltenes grenser

- [x] Koble til NDLAs designsystem (@ndla/preset-panda)
- [x] Gjenskap appen fra github.com/johanrei78/populasjonsgenetikkweb
- [x] Integrere Plotly.js (selvhostet minste bundle, dynamisk lasting, tilgjengelig tabell)
- [x] Kompetansemål KM6286 i Biologi 2, målgruppe, ansvarlig og endelig adresse dokumentert
- [ ] Godkjenning av avvik fra teknisk standard (venter på NDLA)
- [ ] Fagsjekk (venter på et menneske). Vurder også synlige skilletegn mellom genotype–verdi-par: semikolon eller én verdi per linje.
- [x] Rydde bort ubrukt kode og pakker
- [x] Tilgjengelighetsgjennomgang (axe, tastatur, 320 px, klikkflater)
- [x] Legge til Satoshi-font (same måte som i Betongblanding)
- [x] Gi skjermlesarar resultatet i tekst som kompenserer for grafen
- [x] Komprimere layouten for liten 16:9-iframe og fjerne unødvendige grupperingsbokser
- [x] Fjerne unødvendig luft i toppen av seleksjons- og mutasjonsboksene
- [x] Flytte forklaringane til eit info-ikon rett etter titlane de høyrer til
- [x] Gjemme parametrlista og felt som dukkar opp ved drift/genflyt bak sammanslåtte boksar
- [x] La drift- og genflyt-avkryssingane bruke heile breidda og flytte køyr/tilbakestill-knappane nedanfor
- [x] Plassere migrasjonsboksen til høgre for genetisk drift
- [x] Samanlikne leserekkefølgje med originalen (johanrei78.github.io/populasjonsgenetikkweb)
- [x] Fast høyde: drift- og genflytinnstillinger i modale vinduer
- [x] Marker felt som har feil
- [x] Tabell med alle tall på egen resultatside
- [x] Hvit bakgrunn på forklaringen i grafen
- [x] Radioknapper til høyre for «Velg visning»
- [x] «Les av …» på samme linje som feltet
- [x] Parametere som liten boks nederst til høyre (som ©-knappen)
- [x] Resultatsiden omtrent like høy som innstillingene (fast iframe-høyde)
- [x] Tilpasse til artikkelbredde ca. 600 px
- [x] Fjerne ytre marg og legge farget startlinje i toppen
- [x] Tabeller etter Uutilsynets veileder (synlig caption, th med scope)
- [x] Bekreftelse før Tilbakestill
- [x] Merke tabelltittelen som utdrag og knapp for å vise alle tall
- [x] Bunnstrek i sticky footer, med tabellen rullende bak
- [x] Nullstille resultatvisning, runde aksemerkingar og stable grafar på smal skjerm
- [x] Kutta duplikatteksten «Allelfrekvens A₁» i startfrekvensfeltet
- [x] Kortare feilmelding og raud ramme rundt innstillingsknappen
- [x] Feilmelding i genflytmodalen: «En av verdiene må være større enn 0»
- [x] Flaskehalsfelta i driftmodalen gjentek feilmeldingane frå hovudvinduet
- [x] Tydeleg fokusmarkering på knappen med raud kant, slik at han kan opnast med tastatur
- [x] Fjern flaskehalsfeil ved 2 populasjonar og genflytfeil ved 1 populasjon

- [x] Erstatte navigasjonsknappene med «Tilbake til innstillinger» etter simulering
- [x] Skjule språklenkene ved ?lang=nb eller ?lang=nn

- [x] Lage og plassere en diskret KI-illustrasjon i det hvite området under knappene på startsiden
- [x] Flytte copyright-knappen ned til høyre for den blå bunnstreken
- [x] Bytte copyright-tegnet til et SVG-ikon og flytte parameterknappen til venstre
- [x] Fjerne overflødig «Generasjon»-etikett ved «Les av en bestemt generasjon»
