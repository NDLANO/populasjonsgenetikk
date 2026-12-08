# Bevis før overlevering

## Automatiserte kontroller

- Les prosjektets testkommandoer og plattformveiledning. Kjør enhetstester for modellregler, oversettelsesnøkler og annen endret logikk, samt lint, typesjekk og produksjonsbygg etter gjeldende kontrollrutine. En eldre grønn logg dekker ikke nye endringer.
- Legg til en liten test per endret brukerregel, med forventede verdier fra brukerens krav. Behold testen. Ikke skriv skjøre stil- eller teksttester som om de var modelltester.
- Kjør nettlesertester med axe for WCAG A/AA på begge målformer, både innstillinger, resultater og relevante åpne modaler. Automatisk axe alene beviser ikke full WCAG-oppfyllelse.
- Ved gjenskaping: kontroller hovedrekkefølgen i tilgjengelighetstreet mot originalen. Dokumenter avtalte avvik, som sent plassert målform og ©. En test av tilgjengelighetstreet er ikke en faktisk skjermlesertest med NVDA eller VoiceOver.
- Test at appen ikke laster kjøretidsressurser eller sender data til andre opphav. Skill appens egne kall fra forhåndsvisningsplattformens injiserte verktøy; ikke skjul et eksternt appkall med et bredt unntak.
- Kjør en reell avhengighetsscan for både produksjonstreet og hele pakketreet med verktøy som støtter lockfilen. Ikke rapporter en scan som vellykket hvis den stoppet fordi feil lockfil manglet.
- Rapporter alvorlighet, direkte eller transitiv avhengighet, produksjon eller utvikling og eventuell rettet versjon. Oppdater bare relevante pakker og test etterpå. Ikke kopier gamle sikkerhetsresultater fra samtalen.

## Manuelle og visuelle kontroller

- Bruk den kjørende appen i den avtalte iframe-størrelsen, ved smal bredde ned til 320 px og med forstørret tekst. Kontroller overflyt, overlapper, siste kontroll og maksimal høyde.
- Test knekkpunkter rett på hver side, på begge målformer. Vent på det som faktisk skal vises eller endres, ikke faste pauser.
- Bruk tastatur gjennom skjema, forklaringer, modalåpnere, modaler, resultatvalg, tabell og lisenspanel. Kontroller synlig fokus, logisk rekkefølge, Escape og fokusretur.
- Test tomt felt → lukk modal → kjør → feilen består → bekreft tilbakestilling → feltet blir gyldig. Test også aktive feil som blir irrelevante når et valg endres.
- Sammenlign samme generasjon i graf, tekst, tabell og avlesning med to forskjellige populasjoner. Kontroller samsvar i farger, linjemønstre, etiketter og runde akseverdier.
- Be om eller utfør en faktisk NVDA/VoiceOver-stikkprøve der harnessen krever den. Rapporter den som åpen hvis den ikke ble gjort.

## Overlevering

- Oppgi hva eleven nå kan gjøre og hvilke kontroller som faktisk passerte. Ikke si at alt er ferdig når obligatoriske kontroller feilet eller ikke kunne kjøres.
- Oppdater README med formål, avklarte kompetansemål, kort lærerveiledning, kjøring, lisenser og kreditering etter oppgavens omfang.
- List åpne menneskelige kontroller som `TODO(fagsjekk)`, `TODO(nn-språkvask)`, gjenbruksrettigheter, NDLA-hosting, tillatte innbyggere og tekniske avvik. Ikke gjør dem grønne på grunnlag av automatiserte tester.
- Lag en liten, beskrivende commit når prosjektets arbeidsflyt tillater det. Ikke bruk skillen til å omgå plattformens regler for git, publisering eller godkjenning.