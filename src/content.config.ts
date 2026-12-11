import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const galleryImage = z.object({
  image: z.string(),
  alt: z.string().default(''),
  caption: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const logo = z.object({
  image: z.string(),
  name: z.string(),
});

/** YAML dates arrive as Date at UTC midnight. Keep the calendar day, not the local one. */
const isoDay = z.preprocess((value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  if (typeof value === 'string') return value.slice(0, 10);
  return value;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

const baseSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  slug: z.string(),
  excerpt: z.string().default(''),
  featuredImage: z.string().optional(),
  featuredImageAlt: z.string().default(''),
  gallery: z.array(galleryImage).default([]),
  categories: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  draft: z.boolean().default(false),
  author: z.string().default(''),
  lead: z.string().optional(),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: baseSchema,
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: baseSchema.extend({
    layout: z.enum(['home', 'team', 'support', 'legal', 'default']).default('default'),
    edition: z.string().optional(),
    openingBlood: z.string().optional(),
    route: z
      .object({
        start: isoDay,
        finish: isoDay,
      })
      .optional(),
    partners: z.array(logo).default([]),
    patrons: z.array(logo).default([]),
    counters: z
      .object({
        bloodLitres: z.number().nonnegative(),
        people: z.number().nonnegative(),
        kilometres: z.number().nonnegative(),
      })
      .optional(),
    bankAccount: z.string().optional(),
    tocDepth: z.number().int().min(2).max(3).optional(),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    date: z.coerce.date(),
    order: z.number().int(),
    look: z.enum(['zima', 'razem', 'lato']),
    kicker: z.string(),
    summary: z.string(),
    when: z.string().optional(),
    detail: z.string().optional(),
    place: z.string().optional(),
    facts: z.string().optional(),
    badge: z.string().optional(),
    note: z.string().optional(),
    link: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, pages, events };
