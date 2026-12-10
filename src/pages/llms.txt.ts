import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, SITE_URL, euro } from '../lib/site';

export const GET: APIRoute = async () => {
  const produkte = (await getCollection('produkte')).sort((a, b) => a.data.sortierung - b.data.sortierung);
  const posts = await getCollection('ratgeber');
  const anlaesse = await getCollection('anlaesse');
  const lines = [
    `# ${site.marke}`,
    '',
    `> ${site.marke} ist ein österreichisches Atelier für kalligrafische Handgravur. Eine junge Gravur-Künstlerin graviert Namen und Worte von Hand. Die erste Kollektion sind Glas-Vorratsdosen mit Deckel und Silikondichtung, graviert mit einem Wunschnamen oder mit „Mama“, „Oma“, „Opa“ oder „Papa“. ${site.bedeutung}`,
    '',
    `- Größen: 13 oz (ca. 380 ml) und 34 oz (ca. 1 Liter), auch als Set`,
    `- Preise: ab ${euro(Math.min(...produkte.map((p) => p.data.preis)))} inkl. Handgravur und MwSt.`,
    `- Fertigung: ${site.fertigungszeit}; Versand in ${site.versandLaender}; gratis Versand in Österreich ab € ${site.versandfreiAb}`,
    `- Kontakt: ${site.email}`,
    '',
    '## Produkte',
    ...produkte.map((p) => `- [${p.data.name}](${SITE_URL}/shop/${p.id}/): ${p.data.volumen}, ${euro(p.data.preis)}. ${p.data.nutzen}`),
    '',
    '## Geschenkideen',
    ...anlaesse.map((a) => `- [${a.data.titel}](${SITE_URL}/geschenke/${a.id}/): ${a.data.intro}`),
    '',
    '## Ratgeber',
    ...posts.map((p) => `- [${p.data.title}](${SITE_URL}/ratgeber/${p.id}/): ${p.data.kurzantwort}`),
    '',
    '## Service',
    `- [Die Handgravur](${SITE_URL}/gravur/)`,
    `- [FAQ](${SITE_URL}/faq/)`,
    `- [Versand & Rückgabe](${SITE_URL}/versand/)`,
    `- [Kontakt](${SITE_URL}/kontakt/)`,
    '',
    `Vollständige Inhalte: ${SITE_URL}/llms-full.txt`,
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
