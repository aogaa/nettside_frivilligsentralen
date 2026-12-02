# Gutta & små – overlevering til nettsideprosjektet

Publisert og verifisert 30. november 2026 på https://frivilligsentralen.org/guttaogsma/ . Første publiseringscommit: `5fef1f6d020b9c3a6e4228c2185887d95c3d1d9b`. GitHub Pages-kjøring 46398107589 fullførte med success. Adressen uten avsluttende skråstrek omdirigerer til mappen.

## Hva som er levert

- `guttaogsma/index.html`: komplett, selvstendig landingsside med lokal ankermeny, sosial introduksjon, mandagsprogram, tid/sted/pris, spørsmål og kontakt.
- `guttaogsma/styles.css`: avgrenset CSS med .gs-site-prefiks, marinblått #1D2A44, champagne #E8DCC8, offwhite #F6F1E8 og lokal Manrope. Valgt uttrykk er «01-onsdagsavtalen».
- `guttaogsma/assets/`: valgt far/barn-foto i responsive WebP-varianter og JPG-fallback, tekstfri hero for metadata, Vestre Aker-logo med transparens, favicon, Manrope med OFL-lisens og kalenderfil.
- `sitemap.xml`: oppføring for https://frivilligsentralen.org/guttaogsma/ .

Siden er ren HTML/CSS og virker uten JavaScript, byggetrinn, database eller eksterne sporingsressurser. Den har egne header/footer og skal beholde den godkjente profilen. Kartlenken åpner Google Maps ved brukerens klikk; telefon og e-post bruker tel: og mailto:.

## Praktiske fakta ved lansering

Oppstart mandag 11. januar 2027. Mandager kl. 10–12 på Møteplass Vinderen, Slemdalsveien 72. Kr 95 inkludert servering. Drop-in uten påmelding. Kontakt Anita: 23 22 05 80 / anita@vestreaker.frivilligsentral.no.

Program: enkel frokost med yoghurt og granola, 30–40 minutters leken trening med Anita og barna, deretter kaffe, vafler og samvær. Kalenderfilen gjelder kun første treff, 11. januar 2027 kl. 09–11 UTC / 10–12 CET; ingen gjentakelsesregel eller antatt sluttdato. Oppstartstekst og kalender må oppdateres ved behov etter lansering.

Fotoet er et illustrasjonsfoto fra Pixabay, ikke deltakere fra tilbudet. Originalfoto, plakatkilder og øvrig kampanjemateriell ligger i eget privat Gutta-prosjekt og skal ikke kopieres samlet til dette offentlige repoet. Bildenes individuelle sider/modellklarering og juridisk navneklarering er ikke dokumentert ferdig. Ikke legg til slike påstander. 1920-heroen er oppskalert fra eksisterende bilde; dette tilfører ikke detaljer.

## Tester som er utført

Windows/Chromium ved 320/390/768/1024/1440 px, visuell kontroll, ingen observert horisontal overflyt, fungerende ankre og tastaturnavigasjon, innlastet foto/font/logo. Alle tolv produksjonsfiler er kontrollert levende med HTTP 200 og byteidentisk innhold mot godkjente kilder. Kalenderens tidspunkt, filformat og ressurslenker er kontrollert. Ikke full WCAG-revisjon, fysisk mobiltest eller manuell kalenderimport på alle plattformer.

## Én felles kilde for den levende siden

Dette repoets `main` er autoritativ kilde for den publiserte nettsiden. Det private `aogaa/gutta` inneholder kampanjemateriell, nettstedskopi og full produksjonsdokumentasjon. Kopiene synkroniseres ikke automatisk. En senere eksport derfra skal aldri erstatte nyere nettstedskode uten sammenligning.

Ved arbeid på nye sider: hent siste GitHub-versjon først, behold guttaogsma/ og sitemap-oppføringen, og kjør `python tests/check_guttaogsma.py` før push. Kontroller spesielt slettinger i diffen. Ved arbeid på Gutta & små: gjør nettstedets endringer her eller integrer dem inn i denne siste versjonen, og før relevante endringer tilbake til kampanjeprosjektet etterpå.

Lokalt Codex-nettsideprosjekt ble oppdatert med fast-forward fra `9d1a6c1` til `5fef1f6` ved overleveringen. Alle mellomliggende endringer, blant annet Skap noe, fulgte med. Lokale, ikke-sporede filer ble beholdt og ikke committet.

Gjenoppretting ved uhell: bruk Git-historikken og gjennomgå en målrettet revert eller gjenoppretting av de aktuelle filene. Ikke tilbakestill hele nettstedet til en gammel commit, siden det ville fjerne senere arbeid på andre sider.

## Endring 2. desember 2026

Brukeren flyttet tilbudet til mandager kl. 10.00–12.00 og bekreftet oppstart mandag 11. januar 2027. Kalenderens UID beholdes; SEQUENCE er økt til 1 for den flyttede avtalen. Eksisterende filnavn beholdes for å unngå brutte lenker.
