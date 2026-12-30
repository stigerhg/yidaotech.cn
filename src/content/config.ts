import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const productSchema = z.object({
  title: z.string(),
  category: z.string(),
  description: z.string(),
  image: z.string().optional(),
  gallery: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  specifications: z.array(z.object({
    label: z.string(),
    value: z.string(),
  })).optional(),
  order: z.number().default(0),
  draft: z.boolean().default(false),
});

const newsSchema = z.object({
  title: z.string(),
  date: z.date(),
  description: z.string(),
  image: z.string().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

// Original shared collections remain the source for the untouched localized
// routes. English-only pages consume the reviewed copies below.
const products = defineCollection({
  type: 'content',
  schema: productSchema,
});

const news = defineCollection({
  type: 'content',
  schema: newsSchema,
});

const productsEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content-en/products' }),
  schema: productSchema,
});

const newsEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content-en/news' }),
  schema: newsSchema,
});

export const collections = { products, news, productsEn, newsEn };
