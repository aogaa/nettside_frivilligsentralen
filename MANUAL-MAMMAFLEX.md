# Mammaflex – publisering og videre drift

Ny side: `mammaflex/index.html`, vedtatt offentlig adresse `https://frivilligsentralen.org/mammaflex`. Kataloghosting omdirigerer normalt til avsluttende skråstrek. Siden er ikke godkjent publisert. Arbeidet ligger på `mammaflex/production`; **ikke merge eller push til main uten særskilt publiseringsgodkjenning**. GitHub Pages er kontrollert til main/rot.

## Kilde og videre arbeid

Privat produksjonsrepository: `https://github.com/aogaa/mammaflex`. `config/content.json`, designtokens, bilderegister og maler der er autoritativ kilde for Mammaflex. Bygg med `python scripts/rebuild.py`. Overfør med `python scripts/integrate.py --site <denne-klonen>`. `mammaflex/source-manifest.json` dokumenterer kildedata og de overførte filenes SHA-256. Uventede manuelle endringer i denne mappen stopper neste overføring. Ikke håndrediger en separat versjon uten å føre endringen tilbake til kilden.

Felles navigasjon hentes fra dette nettstedets header ved overføring. Mobilmenyen bruker eksisterende `js/site-nav.js`; kontaktfeltet bruker `js/site-footer.js`. Mammaflex-CSS er avgrenset til `.mf-page`/`.mf-site`, og siden har sin egen vedtatte palett og lokale fonter. Ingen ny analytics, skjema, database eller betalingsløsning.

Forsiden lenker til Mammaflex. `faste-aktiviteter.html` erstatter gammel Foreldreflex-oppføring på mandag med Mammaflex på fredag, inkludert korrekt pris og målgruppe. Andre aktiviteter bevares. Sitemap inneholder den vedtatte adressen. Gutta & små og andre sider er ikke overskrevet.

## Tester og godkjenninger

Testet lokalt ved 320/390/768/1024/1440 px, med bilder/font, meny, FAQ, tastatur, canonical og direkte kataloginnlasting. Ingen observert overflyt, JS-feil eller manglende Mammaflex-ressurser. Forside, aktivitetsoversikt, om oss og Gutta & små returnerer 200 lokalt. `python tests/check_guttaogsma.py` består. Andre sider er bevart via målrettet diff; dette er ikke full testing av hver eksisterende funksjon.

Oppdragsgiver har bekreftet Anitas portrettsamtykke og valgt eksisterende Vestre Aker-logo. Oppdragsgivers publiseringsinstruks gjelder foreliggende nettside. Godkjenningshistorikk og avgrensning mot øvrig kampanjemateriell finnes i det private prosjektet. Bare nødvendig bearbeidet portrett og kampanjeressurser overføres hit. Ingen interne produksjonsdokumenter eller originalportrett er lagt i nettsidemappen.

Etter godkjent publisering: følg riktig Pages-kjøring, kontroller levende URL og omdirigering, alle assets, Open Graph og QR-destinasjon. Oppdater oppstartsteksten etter lansering; ikke la oppstartsdato bli stående som en ny kommende begivenhet. Fremtidige nettstedendringer skal testes, committes og pushes i begge repositories etter reglene i AGENTS.md.
