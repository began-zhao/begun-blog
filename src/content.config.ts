import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { pathToId } from './lib/ids';

const stringList = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) => (v == null ? [] : Array.isArray(v) ? v : [v]));

/** 「古法编程」：从 VuePress 迁过来的旧文章，frontmatter 保持原样，尽量宽松。 */
const legacy = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/legacy',
    generateId: ({ entry }) => pathToId(entry),
  }),
  schema: z.object({
    title: z.string().optional(),
    date: z.coerce.date().optional(),
    category: stringList,
    tag: stringList,
    author: z.string().optional(),
    copyright: z.string().optional(),
    sticky: z.union([z.number(), z.boolean()]).optional(),
    star: z.union([z.number(), z.boolean()]).optional(),
  }),
});

/** 学习路线的五个阶段，顺序即首页路线顺序。 */
export const AI_STAGES = ['basics', 'llm', 'rag', 'agent', 'engineering'] as const;

const ai = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/ai',
    generateId: ({ entry }) => pathToId(entry),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    stage: z.enum(AI_STAGES),
    /** 同一阶段内的排序，小的在前 */
    order: z.number().default(100),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { legacy, ai };
