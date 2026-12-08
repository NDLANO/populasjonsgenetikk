---
name: ndla-interaktive-laeremidler
description: >-
  Bruk ved utvikling, gjenskaping eller forbedring av interaktive læremidler for
  NDLA: kompakte simulatorer i iframe, NDLA-designsystem, bokmål og nynorsk,
  tilgjengelige skjemaer og modaler, resultatgrafer, tabeller og verifisering.
  Relevant når brukeren vil spare plass i en artikkelramme, bevare leserekkefølge,
  forklare valideringsfeil eller teste et læremiddel før overlevering. Ikke bruk
  for generelle nettsider uten NDLA-tilknytning eller som erstatning for prosjektets AGENTS.md.
---

# Interaktive læremidler for NDLA

## Nødvendig grunnlag

- Les brukerens oppgave, prosjektets `AGENTS.md`, prosjektminne og relevante filer før endringer.
- Ved gjenskaping: innhent originalens kildekode eller visning og avklar rettigheter. Manglende kilde er ikke tillatelse til å gjette modellregler.
- Finn fag, målgruppe, målformavtale og kompetansemål i prosjektet. Spør bare om det som mangler og påvirker arbeidet; ikke finn på LK20-mål.
- Be om tilgjengelig iframe-bredde og høyde hvis en bestemt innbygging skal tilpasses. Ikke utled eksakte mål fra et skjermbilde alene.

Denne skillen supplerer harnessen, ikke erstatter den. Den gjør ikke tekniske avvik eller produksjon på en ekstern plattform godkjent. Bruk plattformens pålagte stack- og testveiledninger der de gjelder.

## Arbeidsflyt

1. **Avgrens én brukbar skive.** Beskriv brukerhistorie, filer, risiko, akseptansekriterier og testmåte i en kort plan ved mer enn en liten rettelse. Vurder H5P eller artikkelinnhold før en ny app. Hold modell og data uendret når oppgaven bare gjelder visningen.
2. **Kartlegg det som skal bevares.** Undersøk modell, standardverdier, nullstilling, generasjonsnummerering, tilgjengelighetstre og målformer. Ved gjenskaping: sammenlign med originalen. Skill brukerens beslutninger fra tidligere agentforslag og uverifiserte påstander.
3. **Bruk prosjektets NDLA-designsystem.** Les vedlagt komponentkatalog, tokens, retningslinjer og eventuelle merkevarefiler. Komponer eksisterende komponenter; importer fra dokumentert lokal kilde. Ikke installer et lignende UI-bibliotek eller rediger leverandørkopien. Last designsystemets tema etter prosjektets tilsvarende grunnstil.
4. **Lever begge målformer samtidig.** Legg elevtekst i `src/i18n/nb.json` og `nn.json` med samme nøkler. Følg avtalen for språkvalg; dersom ingen annen avtale finnes, bruk `?lang=nb|nn` og bokmål som standard. Kontroller dokumentets `lang` og direkte åpning av begge målformer. Avklar om et språkbytte skal bevare en kjøring før du endrer den oppførselen.
5. **Tilpass hele brukerforløpet, ikke én skjerm.** Les [artikkelramme.md](references/artikkelramme.md) ved plassproblemer, modaler, forklaringer eller grafer. Mål innstillinger og resultater med de mest plasskrevende valgene på begge målformer.
6. **Gjør feil forståelige der de oppstår.** Les [skjema-og-resultater.md](references/skjema-og-resultater.md) når felt, validering, tilgjengelige valg eller resultater endres. Oppdater regel, feltmarkering, oppsummering og oversettelser samlet.
7. **Verifiser før overlevering.** Les [verifisering.md](references/verifisering.md). Behold tester som beskytter brukerens regler, rapporter faktiske resultater og skill mellom verifisert funksjon og åpne godkjenninger.

## Personvern, sikkerhet og rettigheter

- Hold elevens arbeid lokalt og uten personopplysninger som standard. Ikke legg til serverlagring, innlogging, KI eller eksterne API-er uten avklaring etter harnessen.
- Ikke last fonter, grafskript, analyseverktøy eller andre kjøretidsressurser fra tredjeparter. Bruk lovlig selvhostede ressurser fra appens eget opphav. En CDN-lenke er ikke selvhosting selv om filen tilhører prosjektet.
- Ikke overfør hemmeligheter til klient eller repo. Ikke logg elevtekst eller identifikatorer.
- Avklar produksjon hos NDLA, CSP og hele innbyggingskjeden. Ikke kopier en domeneliste fra en annen app eller anta at publisering av prototypen er godkjent produksjon.
- Skill innholdslisens, kodelisens og tredjepartsrettigheter. En ønsket CC-lisens gir ikke automatisk rett til originalens kode, bilder eller innhold. Vis avtalt kreditering.
- Bruk harnessen sitt stoppformat når den krever avklaring: **STOPP: [hva] – [hvorfor] – [mulige alternativer]**.

## Skille mellom gjenbrukbare erfaringer og prosjektvalg

- Fast artikkelramme, modaler for plasskrevende tilleggsinnstillinger og forståelige feil er gjenbrukbare mønstre; eksakte brytepunkter, grafhøyder og modellregler er prosjektspesifikke.
- I evolusjonssimulatoren ble separate paneler per populasjon, samme serieutseende på tvers av paneler, runde aksetrinn og inaktiv Resultater-knapp før første kjøring valgt. Bevar dem ved arbeid der; ikke tving dem inn i alle læremidler.
- Automatisk fokus til feiloppsummeringen med lenker til feltene ble foreslått, men ikke godkjent i samtalen. En rød fokusring betyr ikke at fokuset er flyttet. Avklar ønsket oppførsel før du innfører fokushopp.
- Økt kontrast på inaktive knapper ble diskutert, ikke vedtatt. Bruk designsystemets variant; et bevisst avvik krever brukerens ønske. Ikke påstå samsvar med designmanualen uten å ha kontrollert den aktuelle visningen.
- Ikke lagre dagens testantall, pakkeversjoner eller «ingen sårbarheter» som varige sannheter. Kjør kontrollene på nytt.