import type { APIRoute } from 'astro';
import { KLICKDUMMY, SITE_URL } from '../lib/site';

// BEI GO-LIVE: KLICKDUMMY = false in src/lib/site.ts → Indexierung + KI-Crawler erlaubt
export const GET: APIRoute = () => {
  const body = KLICKDUMMY
    ? `# Klickdummy – BEI GO-LIVE ENTFERNEN\nUser-agent: *\nDisallow: /\n`
    : [
        'User-agent: *', 'Allow: /', 'Disallow: /admin/', 'Disallow: /warenkorb/', 'Disallow: /danke/', '',
        ...['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'].flatMap((b) => [`User-agent: ${b}`, 'Allow: /', '']),
        `Sitemap: ${SITE_URL}/sitemap-index.xml`, '',
      ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
