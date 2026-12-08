# Skjema, feil og resultattilstand

## Felt og validering

- Skill feltets kladdtekst fra siste gyldige tall. Et tomt felt skal ikke bli null eller stilletiende bruke en gammel verdi. Vis en forståelig melding og blokker kjøring når et aktivt obligatorisk felt er tomt.
- Knytt feilen til feltet med `aria-invalid` og tilgjengelig beskrivelse. Gjenta den konkrete feilen i modalen i stedet for «Se feilmeldingen over knappene».
- Ved en feil som gjelder to felt samlet, marker begge og forklar den felles regelen. I simulatorens genflytmodal er formuleringen «En av verdiene må være større enn 0.»; nynorsk «Ein av verdiane må vere større enn 0.».
- La oppsummeringen beskrive hva som må rettes, og la hint ved åpneknappen være kort. Simulatorens hint er «Noen verdier her må endres.» / «Nokre verdiar her må endrast.». Ikke bruk en rød ramme alene som feilinformasjon.
- En uttrykkelig ønsket rød ramme og rød tastaturfokusring er et dokumentert avvik fra komponentens standardutseende. Bruk feil-token, behold forklaringsteksten og ikke tolk markeringen som automatisk fokusflytting.
- Avklar og test fokusstrategien ved feil. Ikke flytt vilkårlig fokus til én modalåpner når det finnes flere feil. Ikke fremstill alle fokusflyttinger etter innsending som automatisk WCAG-brudd.

## Valg som gjør regler irrelevante

- Avgjør hvilke regler som gjelder ut fra aktive valg, ikke bare tidligere feilkoder. Oppdater skjema, parameterkonvertering, validering og parameteroversikt samlet.
- I evolusjonssimulatoren skal flaskehalsfeil bort ved to populasjoner og genflytfeil bort ved én. Test feil → bytte av antall populasjoner → både tekst og markering forsvinner.
- Skill «skjult fordi modal er lukket» fra «ikke en del av gjeldende skjema». Lukkede modalers aktive feil skal fortsatt blokkere kjøring; irrelevante valg skal ikke gjøre det.
- Hvis inaktive innstillinger beholdes for senere bruk, ikke anvend dem i modellen eller rapporter dem som brukt. Forklar dette ved endringer i slik oppførsel.

## Nullstilling, navigasjon og videreføring

- Be om bekreftelse før en destruktiv tilbakestilling når dette er valgt. Simulatoren bruker «Vil du starte helt på nytt?» med «OK» og «Avbryt», og setter først fokus på Avbryt. Test avbryt, Escape og bekreftelse hver for seg.
- Test tilbakestilling også med et blankt felt når standardtallet allerede var valgt; ellers kan kladden bli stående selv om talltilstanden er nullstilt.
- Hold Resultater-knappen inaktiv før første vellykkede kjøring når prosjektet krever det, og gi en tilgjengelig forklaring. Test gyldig kjøring og ugyldig kjøring hver for seg.
- I simulatoren skal retur til innstillinger og bekreftet tilbakestilling velge allelfrekvenser igjen. Om tilbakestilling også sletter tidligere resultater er en egen beslutning; ikke anta det.
- Ved utvidelse av en simulering: bruk kjøringens lagrede parametere og siste frekvenser. Test at riktig antall nye generasjoner legges til uten duplisert generasjon eller omstart. Kontroller tidfestede effekter ved skjøten.
- Når flaskehalsgrenser endres, test første berørte, siste berørte og første uberørte generasjon. Validering og faktisk modell må bruke samme forståelse av sluttgrensen.