# Kontroll – skap-noe.html

## Aktivering 24. november 2026

Etter brukerens publiseringsgodkjenning ble siden publisert. Brukeren ba deretter om å aktivere skjemaet med espen@vestreaker.frivilligsentral.no som mottaker.
Skap-noe er nå registrert i produksjon (versjon 1) med navn, epost og ide, 90 dagers oppbevaring og begge nettstedets HTTPS-origins. Frontend er aktivert og forhåndsvisningsmeldingen fjernet.

Ny isolert test i skjematjenesten besto med PGlite og reell PostgreSQL: feltregler, mottaker, lagring, retensjon, idempotens og fanget e-post med Reply-To. Offentlig HTTPS-kontroll bekreftet serverkonfigurasjon og CORS, og tomme felt ga 422 uten lagring. Nettlesertest av aktiv frontend bekreftet suksess og nettverksfeil med isolerte svar. Ingen syntetiske henvendelser ble sendt til Espen.
Se C:/codex/skjematjeneste/docs/SKAP-NOE.md og tests/skap-noe.test.js.

## Historisk kontroll før første publisering

Kontrollert 24. november 2026 før godkjenning. Punktene nedenfor dokumenterer den opprinnelige, inaktive forhåndsvisningen.

## Gjennomført
- Nettleservisning ved 1440 × 1000, 390 × 844 og 320 × 800. Ingen horisontal overflyt på mobil; mobilmeny åpner og lukker.
- Alle sju originalbilder lastet og vist i rekkefølge 1–7, inkludert 2.JPG. Originalfilene er urørt. Nettleseren bruker EXIF-retningen på gravemaskinbildet; bildet skaleres ikke over originalbredden på 640 px.
- Forrige/Neste, Enter og piltast, overgang 7 til 1 og 1 til 7 samt Home kontrollert. Ingen automatisk bildeveksling.
- Hovedknappen flytter til skjemaet på samme side. Petanquetilbudets URL og lokal side returnerer HTTP 200. Personvernlenken gjenbruker om-oss.html#personvern.
- Tomme felt og ugyldig e-post gir norske feilmeldinger. Gyldige felt i forhåndsvisningen gir beskjed om at ingenting er sendt.
- Isolerte nettlesertester med eksisterende skjema-client.js: HTTP 503, nettbrudd og ufullstendig 200-svar gir feil og beholder feltene. Gyldig 201 med ok=true, status=registered og submissionId gir bekreftelse og nullstiller feltene.
- JavaScript-syntaks og git diff --check kontrollert.

## Opprinnelige aktiveringspunkter (nå utført)
Skjemaet er bevisst inaktivt med data-ready="false". Lokal config/forms.json i C:/codex/skjematjeneste har ingen skap-noe-konfigurasjon. Produksjonsregistrering er ikke verifisert.

1. Avklar mottaker for idéhenvendelser.
2. Registrer skap-noe i eksisterende skjematjeneste med navn (1–200 tegn), epost (gyldig adresse, maks 254) og ide (1–5000), alle påkrevd. Bruk additionalProperties=false, bekreftet mottaker og godkjent personvern-/lagringsoppsett; sett produksjonsorigins eksplisitt.
3. Verifiser servervalidering og e-postkø isolert etter tjenestens integrasjonsveiledning.
4. Sett data-ready="true" og fjern forhåndsvisningsteksten først når mottaket er klart. Behold eksisterende personvernlenke.
5. Publiser bare etter brukerens eksplisitte godkjenning. Foreslått adresse: https://frivilligsentralen.org/skap-noe.html.

## Gjenta isolert test
Kjør `python tests/preview_skap_noe.py` fra prosjektet og åpne http://127.0.0.1:8766/skap-noe.html?test=success.
Bytt test til rejected, network eller malformed for feiltilfellene. Testserveren erstatter fetch med lokale svar i testdokumentet, sender ingen henvendelser og lagrer ingen persondata. Dette verifiserer klientens behandling av tjenestekontrakten, ikke ekte serverregistrering eller e-postleveranse.

Vanlig forhåndsvisning: `python -m http.server 8765 --bind 127.0.0.1` og http://127.0.0.1:8765/skap-noe.html.
