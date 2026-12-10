import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const seo = z
  .object({
    title: z.string().max(70).optional(),
    description: z.string().max(170).optional(),
    keyword: z.string().optional(),
    noindex: z.boolean().default(false),
  })
  .default({ noindex: false });

const faqItem = z.object({ frage: z.string(), antwort: z.string() });

const produkte = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produkte' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      kurzname: z.string(),
      sortierung: z.number().default(10),
      groesse: z.enum(['S', 'L', 'Set']),
      volumen: z.string(),
      preis: z.number(),
      preisAlt: z.number().optional(),
      badge: z.string().optional(),
      nutzen: z.string(),
      bullets: z.array(z.string()),
      anlaesse: z.array(z.string()).default([]),
      gravurFelder: z.number().default(1),
      bilder: z.array(z.object({ src: image(), alt: z.string() })).min(1),
      details: z.array(z.object({ label: z.string(), wert: z.string() })),
      faq: z.array(faqItem).default([]),
      verfuegbar: z.boolean().default(true),
      seo,
    }),
});

const ratgeber = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/ratgeber' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kurzantwort: z.string(),
      kategorie: z.enum(['Küche & Vorrat', 'Geschenkideen', 'Gravur & Pflege']),
      datum: z.coerce.date(),
      aktualisiert: z.coerce.date().optional(),
      lesezeit: z.number().default(4),
      bild: image().optional(),
      bildAlt: z.string().optional(),
      faq: z.array(faqItem).default([]),
      seo,
    }),
});

const anlaesse = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/anlaesse' }),
  schema: z.object({
    titel: z.string(),
    gravur: z.string(),
    eyebrow: z.string(),
    h1: z.string(),
    intro: z.string(),
    produkt: z.string(),
    faq: z.array(faqItem).default([]),
    seo,
  }),
});

const faq = defineCollection({
  loader: file('./src/content/faq.json'),
  schema: z.object({ thema: z.string(), frage: z.string(), antwort: z.string() }),
});

export const collections = { produkte, ratgeber, anlaesse, faq };
