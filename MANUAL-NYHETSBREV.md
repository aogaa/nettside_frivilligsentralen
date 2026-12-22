# Drift og feilsøking av nyhetsbrevpåmelding

[Påmeldingssiden](https://frivilligsentralen.org/nyhetsbrev.html) bruker [`js/newsletter.js`](js/newsletter.js) til å sende skjemaet til Firebase-funksjonen `newsletterSignup` i [`functions/index.js`](functions/index.js). Funksjonen kjører i `europe-west1` i Firebase-prosjektet `frivilligsentralen-org`.

Firebase validerer adressen og videresender den til n8n med `N8N_NEWSLETTER_URL` og `N8N_NEWSLETTER_TOKEN` fra Secret Manager. Arbeidsflyten **Møteplass Vinderen NYE MOTTAKER via MailerLite** sjekker tokenet og adressen, legger mottakeren til i MailerLite og svarer til Firebase. Deretter logger den påmeldingen i Google Sheets og sender velkomstmail. Bruk Secret Manager ved kontroll av konfigurasjonen, og hold hemmelighetsverdier og mottakeradresser utenfor Git og hendelsesnotater.

## Finn hvor påmeldingen stopper

1. Åpne **Nettverk** i nettleserens utviklerverktøy og se etter `OPTIONS` og `POST` til `newsletterSignup`. `OPTIONS` skal godta sideopprinnelsen, og en tom e-post i `POST` skal gi `400 Invalid email`. Hvis `POST` mangler, sjekk skjemaets validering og om `js/newsletter.js` lastes.
2. Ved `502 Signup failed`, noter klokkeslettet og slå opp samme forsøk i Firebase og n8n. Kommandoen nedenfor henter de siste loggpostene. Hvis CLI-innloggingen har utløpt, kjør `firebase.cmd login --reauth` med en konto som har tilgang til prosjektet.

   ```powershell
   firebase.cmd functions:log --project frivilligsentralen-org --only newsletterSignup -n 20
   ```

   [Google Cloud Logs Explorer for prosjektet](https://console.cloud.google.com/logs/query?project=frivilligsentralen-org) viser også de strukturerte feltene. Filtrer på `resource.type="cloud_run_revision"` og `resource.labels.service_name="newslettersignup"`.

3. Tolk loggen og sjekk samme tidspunkt i n8n under **Executions** for arbeidsflyten.

   | Funn | Neste kontroll |
   | --- | --- |
   | `Newsletter signup proxy error` og ingen tilsvarende kjøring i n8n | Se etter den underliggende feilkoden i `jsonPayload.code`. Kontroller at Firebase bruker riktig produksjonswebhook, at n8n kan nås over HTTPS og at arbeidsflyten er aktiv. En direkte test mot webhooken kan avgrense en feil mellom Firebase og n8n. |
   | `n8n newsletter webhook failed` | Bruk `jsonPayload.status` for svaret fra n8n. Ved `403`, kontroller tokenet. Ved `400`, sjekk adressevalideringen. Ved `404`, kontroller webhook-stien og om arbeidsflyten er aktiv. |
   | Kjøringen når **Legg til i MailerLite** | Åpne noden i kjøringen for å se svaret fra MailerLite. Ved vellykket påmelding kan senere steg for loggføring eller velkomstmail fortsatt feile. |

## Publiser og verifiser

Fra roten av en oppdatert arbeidskopi kan du publisere bare påmeldingsfunksjonen med Firebase CLI. GitHub Pages publiserer selve nettsiden.

```powershell
node --check functions/index.js
npm.cmd ci --prefix functions --no-audit --no-fund
firebase.cmd deploy --only functions:newsletterSignup --project frivilligsentralen-org
```

Bruk denne testen for å sjekke forbindelsen uten å opprette en mottaker med dagens valideringsregler. Adressen passerer Firebase, men n8n avviser `!` før MailerLite-steget. Firebase svarer da med `502`. Bekreft at den nye Firebase-loggposten viser n8n-status `400`, og at n8n-kjøringen stopper i **Respond 400**. HTTP-statusen fra Firebase alene skiller ikke denne testen fra en driftsfeil.

```powershell
$endpoint = 'https://europe-west1-frivilligsentralen-org.cloudfunctions.net/newsletterSignup'
'{"email":"signup-check!@example.invalid","website":""}' |
  curl.exe -sS -i --max-time 20 -H 'Origin: https://frivilligsentralen.org' `
    -H 'Content-Type: application/json' --data-binary '@-' $endpoint
```

For en full test, bruk en godkjent testadresse som kan motta velkomstmail. Meld den på via den publiserte siden, bekreft suksessmeldingen og kontroller at adressen finnes i riktig MailerLite-gruppe. Sjekk velkomstmailen separat. Ikke send inn samme adresse på nytt før du har sjekket om første forsøk allerede la den til.

## Hendelse 21. desember 2026

- Påmeldingsforsøk svarte med `502` etter omtrent 10,5 sekunder. CORS og Firebase-valideringen svarte som forventet. Feilforsøkene nådde ikke n8n, og en direkte test mot produksjonswebhooken svarte som forventet. Firebase var konfigurert med riktig webhook.
- Bare `newsletterSignup` ble publisert på nytt. Endringen i commit `0c5cf06` la til underliggende feilkode ved videresendingsfeil. Etter utrullingen nådde to testforsøk n8n på under ett sekund og stoppet i **Respond 400**. Den underliggende årsaken til tidsavbruddet ble ikke fastslått.
- Registrering i MailerLite og velkomstmail ble ikke verifisert under hendelsen. Testene opprettet ingen mottakere.
