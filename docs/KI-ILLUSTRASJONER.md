# KI-genererte illustrasjoner

Informasjonssiden ligger på /om-oss/ki-illustrasjoner/. Hele artikkelen er gjengitt fra godkjent arbeidsordre. Rekrutteringsdelen kan lenkes direkte med #kreativ-produksjon, skjemaet med #kontakt.

## Gjenbruk av bildemerking

Last /css/ai-image-caption.css og kopier denne HTML-komponenten ved et bilde som er bekreftet KI-generert. Den virker uten JavaScript. Behold lenken som en rotabsolutt sti, også på undersider. Ikke merk ukjente eller faktiske fotografier automatisk.

```html
<link rel="stylesheet" href="/css/ai-image-caption.css">
<figure>
  <img src="/images/eksempel.webp" alt="Beskriv det illustrasjonen viser." width="1536" height="1024">
  <figcaption class="ai-image-caption">KI-generert illustrasjon. <a href="/om-oss/ki-illustrasjoner/">Les hvorfor vi bruker KI-genererte bilder.</a></figcaption>
</figure>
```

I aktivitetskort kan samme tekst og klasse brukes på et p-element rett etter bildelenken, slik at lenker ikke nøstes.

## Bilder og produksjon

Begge bildene ble laget med den innebygde image_gen-tjenesten 1. desember 2026, uten referansebilder. De viser fiktive mennesker og omgivelser. Originale PNG-filer er bevart hos produsenten; nettstedet bruker komprimerte WebP-filer med samme motiv og utsnitt.

- images/ki-illustrasjoner/hero.webp: 2048 × 768, hero og Open Graph.
- images/ki-illustrasjoner/team.webp: 1536 × 1024, rekruttering og lenkekort.

### Endelig prompt for hero

Use case: photorealistic-natural. Asset type: wide website hero illustration, approximately 16:6. Primary request: a warm, natural meeting between generations in a modest Norwegian community cafe. A small group of adults of different ages sharing coffee and conversation around a wooden table, relaxed everyday clothing, genuine attentive gestures. Realistic surroundings, soft natural daylight, believable human anatomy, understated editorial photography aesthetic. Compose for a panoramic landscape crop with all faces and hands within the middle horizontal band. No text, logos, watermark, robots or futuristic elements. Fictional people and place; this is an illustration, not documentation of an actual event.

### Endelig prompt for kreativt team

Use case: photorealistic-natural. Asset type: website recruitment illustration, landscape 3:2. Primary request: a small creative volunteer production team collaborating in an ordinary bright Norwegian community room. Three adult collaborators with different ages plan a simple film shoot together, one beside a camera on a tripod, two looking at a paper storyboard at a table. Relaxed concentration, competence and shared creative enjoyment, believable equipment and anatomy, soft window light and natural textures, candid editorial photography aesthetic. Fictional people and location. No text or legible writing, no logos or watermarks, no futuristic styling.

## Skjema og drift

Siden gjenbruker /js/skjema-client.js og /js/frivillig-form.js samt skjemastilene i /css/bli-frivillig.css. data-form-id gir den nøstede siden en stabil skjema-ID: kreativ-innholdsproduksjon. Eksisterende sider beholder automatisk ID fra første del av URL-en. Valgfrie porteføljelenker valideres som HTTP/HTTPS.

Mottaker, emne, 90 dagers oppbevaring og autoritativ validering ligger i privat aogaa/skjematjeneste, config/kreativ-innholdsproduksjon.json. Bare navn og e-post kreves. Nye eller endrede felt må registreres på serveren før publisering. Ingen nye databehandlere er innført. Personvernlenken går til /om-oss.html#personvern.

python tests/check_ki_illustrasjoner.py starter en isolert lokal server og tester artikkeltekst, lokale lenker, fem skjermbredder, navigasjon og skjemaets validering, alle felt, feilutfall, kvittering og idempotens. Alle skjemakall fanges; testen sender ingen e-post. Krever Python Playwright med Chromium. Kjør også python tests/check_guttaogsma.py. Backend har egen isolert test med fanget e-post og produksjonskontroll uten nye innsendinger.
