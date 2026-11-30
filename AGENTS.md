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
