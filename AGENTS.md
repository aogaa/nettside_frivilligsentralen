# Arbeidsregler for nettstedet

Les README.md, MANUAL-OVERLEVERING.md og MANUAL-GUTTA-OG-SMA.md før endringer. Dette repoet publiserer hele frivilligsentralen.org fra main via GitHub Pages; en push kan oppdatere nettstedet.

## Synkronisering og bevaring

- Ved starten av hver økt: kontroller `git status --short --branch`, kjør `git fetch origin` og kontroller forskjellen mot upstream. Integrer med `git pull --ff-only` når dette kan gjøres uten å miste lokale endringer. Ved divergens eller konflikt: vurder endringene; ikke erstatt arbeidet med en gammel mappekopi.
- Bevar brukerens lokale og ikke-sporede filer. Stage bare relevante, kontrollerte filer. Ingen force-push, reset --hard, clean -fd eller sletting av andre sider som del av en ny sideleveranse.
- Gutta & små er en publisert side i `guttaogsma/`, lagt til i commit `5fef1f6`. Hele mappen, ressursene og oppføringen i sitemap.xml skal beholdes ved arbeid på andre sider. Endre den bare som del av et oppdrag som omfatter Gutta & små. Den har egen godkjent profil og skal ikke automatisk flyttes til hovednettstedets felles CSS, navigasjon eller footer.
- Før commit/push: gjennomgå `git diff --stat`, `git diff --cached --stat` og eventuelle slettinger. Kjør `python tests/check_guttaogsma.py`. Kontrollen verifiserer at siden, lokale ressurser og sitemap-oppføringen finnes; den er ikke en full visuell revisjon.
- Ikke overskriv nye endringer på nettstedet med eldre eksport fra et annet prosjekt. Publiseringsrepoet er felles kilde for den levende nettsiden. Ved endringer fra et kampanjeprosjekt: hent dette repoets siste versjon, sammenlign og integrer eksplisitt.
- Commit og push ferdige, kvalitetssikrede endringer innenfor brukerens oppdrag. Ikke inkluder hemmeligheter eller interne prosjektfiler i dette offentlige repoet. Kontroller korrekt remote og gren. Ved publisering: følg riktig GitHub Pages-kjøring og kontroller levende URL.

Vanlig commit med nye sider bevarer øvrige sporede filer. Denne arbeidsflyten beskytter mot utdaterte arbeidskopier og utilsiktet fjerning; Git-historikk er også grunnlag for gjenoppretting.

## Mammaflex – fast arbeidsflyt på alle PC-er

- Mammaflex utvikles i privat `aogaa/mammaflex`. Arbeidsordre, `config/content.json`, maler og bilder der er autoritativ kilde for kampanjen. `scripts/build.py` og `scripts/integrate.py --site <denne-klonen>` bygger og overfører nettstedet reproduserbart. `mammaflex/source-manifest.json` dokumenterer kilden og verner mot utilsiktet overskriving. Ikke lag uavhengige håndredigerte kampanjekopier.
- Ved nettsiderelevante endringer: synkroniser begge repoer trygt, bygg/overfør, test Mammaflex og eksisterende sider inkludert `python tests/check_guttaogsma.py`, gjennomgå diff/slettinger, commit og push i begge repoer. Kontroller at push lykkes og at HEAD finnes på remote. Dette utføres automatisk etter hver sammenhengende deloppgave og før økten avsluttes; ikke legg huskearbeidet på oppdragsgiver. Reglene følger repositoryet til andre PC-er. Rene trykk-/SoMe-endringer krever ikke nettstedendring.
- Ved øktstart kontroller status, remote, gren og upstream; fetch og bruk ff-only der det er trygt. Bevar lokale filer. Ved konflikt, divergens eller manglende autentisering: stopp berørt synkronisering og rapporter konkret. Ingen force-push eller overskriving.
- Mammaflex-planen og publisering av foreliggende nettside er godkjent 30. november 2026. Publiseringsinstruks fra oppdragsgiver: «publiser nettsiden». GitHub Pages publiserer `main`; arbeid og push på `mammaflex/production` eller tilsvarende verifisert gren uten produksjonsdeploy. Ikke merge til main, endre deployregler eller deploy før særskilt godkjenning. Bilde-/treningsgodkjenninger kontrolleres i Mammaflex-prosjektet før offentlig bruk. Kun nettstedets nødvendige filer skal hit; interne produksjonsfiler og originalportrett skal bli i privat repository.
