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
    counters: z
      .object({
        bloodLitres: z.number().nonnegative(),
        people: z.number().nonnegative(),
        kilometres: z.number().nonnegative(),
      })
      .optional(),
    bankAccount: z.string().optional(),
  }),
});

export const collections = { posts, pages };
