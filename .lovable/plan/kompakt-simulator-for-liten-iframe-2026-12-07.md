# Kompakt simulator for liten iframe

## Mål
Gjøre innstillingene og resultatvisningen mer plasseffektive i en liten 16:9-innbygging, uten å endre simuleringen eller tekstinnholdet.

## Endringer
- Samle generasjoner, antall populasjoner og startfrekvens i en kompakt rad uten separate bokser rundt enkeltvalg.
- Beholde «Naturlig seleksjon» og «Mutasjon» som tydelige grupper; vise fitness- og mutasjonsfelt side om side når bredden tillater det.
- Vise genetisk drift og genflyt som enkle avkryssinger når de er avslått, med tilhørende felt samlet først når funksjonen åpnes.
- Redusere vertikale mellomrom og toppluft, men beholde minst 44 × 44 px klikkflater og synlige ledetekster.
- Gjøre resultat- og avlesningsområdet litt tettere uten å fjerne grafens tekstresultat eller tabell.

## Filer
- `src/features/simulator/Simulator.tsx`
- `roadmap.md`

## Risiko og testing
- Ingen endring i modell, validering, lagring eller nettverkskall.
- Test bokmål og nynorsk, tastatur og åpne tilstander for drift, flaskehals og genflyt.
- Kontroller 16:9-visning, 320 px bredde, horisontal rulling og axe-brudd.
- Kjør enhetstester, lint, typesjekk og kontroller produksjonsbyggets status.

## Akseptanse
Mutasjonsratene står side om side på vanlig iframe-bredde, enkeltvalg har ikke unødvendige bokser, alle funksjoner og feilmeldinger virker som før, og ingen innholdsoverlap eller horisontal rulling oppstår.
