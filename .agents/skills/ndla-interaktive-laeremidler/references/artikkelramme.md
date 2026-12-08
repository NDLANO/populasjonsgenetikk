# Kompakt artikkelramme og tilgjengelig visning

## Layout og høyde

- Samle korte grunnvalg uten egne bokser rundt hvert enkelt felt. Behold grupper når de har en faglig sammenheng, ikke bare fordi et felt finnes.
- Legg relaterte ratefelt side om side når de får plass. La ledetekster gå over flere linjer før du krymper tekst eller klikkflater.
- Bruk bare designsystemets tokens, tokenbaserte klasser og komponentvarianter til stilverdier. Ikke finn på farger, avstander eller størrelser. Ikke endre en komponents utseende med stilpropper uten uttrykkelig ønsket avvik.
- Mål maksimal innstillingsvisning og resultatvisning i den faktiske artikkelbredden. Sikt mot omtrent samme høyde, ikke et absolutt 16:9-forhold som klipper innhold. Tabeller kan ha rulling som avtalt unntak.
- Dersom prosjektet har en bunnmarkering, behold den synlig over rullende tabellinnhold. Kontroller plasseringen både før og etter rulling; ikke skjul siste rad eller siste kontroll.
- La grafpanelene stables ved samme knekkpunkt som toppknappene går under tittelen når prosjektet krever det. Test begge sider av knekkpunktet på begge målformer; tekstlengdene kan gi ulik faktisk plass.
- Ikke kopier simulatorens mål eller egendefinerte brytepunkter til et nytt prosjekt. Finn støttet token eller layoutmønster; avklar nødvendig avvik fremfor å legge inn tilfeldige størrelser.

## Forklaringer og modaler

- Plasser et navngitt info-ikon etter tittelen det forklarer. Bevar tastaturbetjening, synlig fokus og tilstrekkelig klikkflate; ikke bruk et ikon uten tilgjengelig navn.
- Flytt omfattende tilleggsinnstillinger til en modal når de gjør artikkelrammen ustabil. En sammenleggbar boks er ikke en modal og løser ikke høydevariasjon når den åpnes.
- Bruk eksisterende designsystemdialog hvis den finnes; ellers bruk nettleserens dialogfunksjon med tilgjengelig navn. Kontroller initialt fokus, fokus inne i modalen, Escape, synlig lukkekontroll og retur til åpneknappen.
- Bevar feltverdier og blankfelt-feil når modalen lukkes. Ikke la avmontering av felt gjøre en ugyldig kladd til et gyldig gammelt tall. Skill lukkingen fra tilbakestilling.
- Legg korte, sekundære opplysninger som parameteroversikt bak en navngitt knapp eller et lite panel dersom dette passer oppgaven. Parametrene skal beskrive kjøringen som vises, ikke nyere endringer i skjemaet.
- Hold språkvalg ved siden av ©-knappen når prosjektet bruker dette mønsteret. Legg sekundær informasjon sent i DOM, og © som siste interaktive element dersom det er avtalt. Ikke flytt hovedkontroller i leserekkefølgen for å få visuell plassering.

## Grafer og tabeller

- Bruk samme farge og linjetype for samme allel eller genotype i alle populasjonspaneler. Kontroller legend og faktisk kurve; en stiplet legend med heltrukken kurve er feil.
- Ikke la farge være eneste visuelle skille. Velg linjemønstre, markører eller direkte merking etter behov; en alternativ tabell er ikke grunn til automatisk å fjerne det visuelle skillet. Kontroller den relevante WCAG-veiledningen før du begrunner en konkret løsning.
- Bruk lesbar, ugjennomsiktig bakgrunn i grafens avlesningsboks, fra designsystemets overflatetoken. Hent tredjepartsgrafens farger og typografi fra tokenene.
- Gi skjermlesere et tekstalternativ til grafen med meningsfulle resultater, ikke bare «graf». Hold graf, tekst, avlesning og tabell enige om serienavn, populasjon og generasjon.
- Bruk synlig `caption`, kolonneoverskrifter som `th scope="col"` og radoverskrifter som `th scope="row"` når strukturen tilsier det. Gi eventuell rulleregion et navn og tastaturtilgang.
- Legg store tabeller i en egen resultatvisning med tydelig vei tilbake når det sparer rulling. Merk et utvalg som «utdrag»; en handling «Vis alle tall» må faktisk vise alle rader.
- Ikke begrunn en vilkårlig radgrense, som 40, med at WCAG krever den. Test første og siste generasjon i både utdrag og full tabell.