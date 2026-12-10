import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, SITE_URL, euro } from '../lib/site';

export const GET: APIRoute = async () => {
  const produkte = (await getCollection('produkte')).sort((a, b) => a.data.sortierung - b.data.sortierung);
  const posts = await getCollection('ratgeber');
  const faq = await getCollection('faq');
  const out: string[] = [`# ${site.marke} – vollständige Inhalte`, '', `${site.claim}. ${site.bedeutung}`, ''];
  for (const p of produkte) {
    out.push(`## ${p.data.name}`, `URL: ${SITE_URL}/shop/${p.id}/`, `Preis: ${euro(p.data.preis)}`, p.data.nutzen, ...p.data.details.map((d) => `- ${d.label}: ${d.wert}`), '', p.body?.trim() ?? '', '');
  }
  out.push('## FAQ', ...faq.flatMap((f) => [`### ${f.data.frage}`, f.data.antwort, '']));
  for (const p of posts) out.push(`## ${p.data.title}`, `URL: ${SITE_URL}/ratgeber/${p.id}/`, p.data.kurzantwort, '', p.body?.trim() ?? '', '');
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
