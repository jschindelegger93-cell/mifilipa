# Mi Filipa – Website & Shop

Handgravierte Vorratsdosen. Astro (statisch) + Sveltia CMS, gehostet auf Netlify.

## Einrichtung in 5 Schritten
1. `npm install` und `npm run dev` → http://localhost:4321
2. Repo `jschindelegger93-cell/mifilipa` ist mit Netlify verbunden – jeder Push auf `main` baut automatisch neu.
3. Inhalte bearbeiten: `https://<domain>/admin/` → mit GitHub anmelden (Konto braucht Schreibrechte aufs Repo).
4. Netlify → Forms: E-Mail-Benachrichtigung für die Formulare **bestellung** und **kontakt** aktivieren.
5. Go-live: in `src/lib/site.ts` `KLICKDUMMY = false` (entfernt noindex, robots erlaubt Google + KI-Crawler), Domain in `astro.config.mjs`, `src/lib/site.ts` und `public/admin/config.yml` eintragen, Sitemap in der Google Search Console einreichen.

## Struktur
- `src/content/produkte` – Produkte (Preis, Bilder, Details, FAQ, SEO)
- `src/content/anlaesse` – Geschenk-Landingpages (Mama, Oma, Opa, Papa, Hochzeit, Weihnachten)
- `src/content/ratgeber` – Ratgeber-Artikel (Article + FAQPage Schema)
- `src/content/faq.json` – globale FAQ
- `src/data/settings.json` – Firmendaten, Versand, Hinweisleiste, Impressum
- `src/assets/uploads` – Bilder aus dem CMS
- Shop-Logik: `src/scripts/cart.ts` (Warenkorb in localStorage), Bestellung über Netlify Forms (`/warenkorb/`)

## Bestellablauf
Konfigurator (Gravur-Vorschau) → Warenkorb → Kasse → Netlify-Form „bestellung“ → Bestätigung mit Zahlungsinfos per E-Mail → Gravur nach Zahlungseingang.
Später erweiterbar um Stripe Payment Links oder Shopify Buy Button.

## SEO / GEO
Schema.org (Organization, Product/Offer, FAQPage, Article, BreadcrumbList, HowTo), Sitemap, `/llms.txt`, `/llms-full.txt`, Kurzantwort-Box je Ratgeber-Artikel.
