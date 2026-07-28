import { BookFormat, Prisma } from '@prisma/client';
import { z } from '../lib/zod.js';

const booleanQuery = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');

export const bookListQuerySchema = z.object({
  q: z.string().trim().min(1).max(200).optional(),
  categoryId: z.string().trim().min(1).max(191).optional(),
  categorySlug: z.string().trim().min(1).max(180).optional(),
  authorId: z.string().trim().min(1).max(191).optional(),
  publisherId: z.string().trim().min(1).max(191).optional(),
  format: z.nativeEnum(BookFormat).optional(),
  languageCode: z.string().trim().min(2).max(10).optional(),
  available: booleanQuery.optional(),
  sort: z.enum(['title', 'publishedAt', 'createdAt']).default('title'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const bookIdParamsSchema = z.object({
  id: z.string().trim().min(1).max(191),
});

export const searchBodySchema = z.object({
  keyword: z.string().trim().min(1).max(200),
  userId: z.string().trim().min(1).max(191).optional(),
});

export const bookWriteBodySchema = z.object({
  title: z.string().trim().min(1).max(500),
  authorName: z.string().trim().min(1).max(200),
  summary: z.string().trim().max(10000).nullable().optional(),
  isbn: z.string().trim().max(17).nullable().optional(),
  publisherName: z.string().trim().min(1).max(200).nullable().optional(),
  categorySlug: z.string().trim().min(1).max(180).nullable().optional(),
  publishedAt: z.string().datetime().nullable().optional(),
  pageCount: z.number().int().min(1).max(100000).nullable().optional(),
  coverImageUrl: z.string().url().max(2048).nullable().optional(),
  availableCopies: z.number().int().min(0).max(100000).default(0),
  totalCopies: z.number().int().min(0).max(100000).default(0),
}).refine((book) => book.totalCopies >= book.availableCopies, {
  message: '전체 보유 권수는 대출 가능 권수보다 작을 수 없습니다.',
  path: ['totalCopies'],
});

export type BookListQuery = z.infer<typeof bookListQuerySchema>;
export type SearchBody = z.infer<typeof searchBodySchema>;
export type BookWriteInput = z.infer<typeof bookWriteBodySchema>;

export function toBookWhere(query: Pick<BookListQuery, 'q' | 'categoryId' | 'categorySlug' | 'authorId' | 'publisherId' | 'format' | 'languageCode' | 'available'>): Prisma.BookWhereInput {
  const filters: Prisma.BookWhereInput[] = [];

  if (query.q !== undefined) {
    filters.push({
      OR: [
        { title: { contains: query.q, mode: 'insensitive' } },
        { summary: { contains: query.q, mode: 'insensitive' } },
        { isbn: { contains: query.q, mode: 'insensitive' } },
        { author: { name: { contains: query.q, mode: 'insensitive' } } },
      ],
    });
  }
  if (query.categoryId !== undefined) filters.push({ categoryId: query.categoryId });
  if (query.categorySlug !== undefined) filters.push({ category: { slug: query.categorySlug } });
  if (query.authorId !== undefined) filters.push({ authorId: query.authorId });
  if (query.publisherId !== undefined) filters.push({ publisherId: query.publisherId });
  if (query.format !== undefined) filters.push({ format: query.format });
  if (query.languageCode !== undefined) filters.push({ languageCode: query.languageCode });
  if (query.available !== undefined) {
    filters.push(query.available ? { availableCopies: { gt: 0 } } : { availableCopies: 0 });
  }

  return filters.length === 0 ? {} : { AND: filters };
}

export function toBookOrderBy(query: Pick<BookListQuery, 'sort' | 'order'>): Prisma.BookOrderByWithRelationInput[] {
  return [{ [query.sort]: query.order }, { id: 'asc' }];
}
