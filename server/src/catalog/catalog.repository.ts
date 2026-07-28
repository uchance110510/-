import type { Prisma, PrismaClient } from '@prisma/client';

import type { BookListQuery, BookWriteInput } from './catalog.schemas.js';
import { toBookOrderBy, toBookWhere } from './catalog.schemas.js';

const bookInclude = {
  author: true,
  publisher: true,
  category: true,
} satisfies Prisma.BookInclude;

const treeCategoryInclude = {
  books: {
    include: bookInclude,
    orderBy: [{ title: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.CategoryInclude;

const treeNodeInclude = {
  category: true,
  book: { include: bookInclude },
} satisfies Prisma.TreeNodeInclude;

export type BookRecord = Prisma.BookGetPayload<{ include: typeof bookInclude }>;
export type TreeCategoryRecord = Prisma.CategoryGetPayload<{ include: typeof treeCategoryInclude }>;
export type GraphNodeRecord = Prisma.TreeNodeGetPayload<{ include: typeof treeNodeInclude }>;

export class CatalogRepository {
  public constructor(private readonly db: PrismaClient) {}

  public async findBooks(query: BookListQuery): Promise<{ books: BookRecord[]; total: number }> {
    const where = toBookWhere(query);
    const [books, total] = await this.db.$transaction([
      this.db.book.findMany({
        where,
        include: bookInclude,
        orderBy: toBookOrderBy(query),
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.db.book.count({ where }),
    ]);
    return { books, total };
  }

  public findBookById(id: string): Promise<BookRecord | null> {
    return this.db.book.findUnique({ where: { id }, include: bookInclude });
  }

  public async createBook(input: BookWriteInput): Promise<BookRecord> {
    return this.db.book.create({ data: this.bookWriteData(input), include: bookInclude });
  }

  public async updateBook(id: string, input: BookWriteInput): Promise<BookRecord | null> {
    const existing = await this.db.book.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return null;
    return this.db.book.update({ where: { id }, data: this.bookWriteData(input), include: bookInclude });
  }

  public async deleteBook(id: string): Promise<boolean> {
    const result = await this.db.book.deleteMany({ where: { id } });
    return result.count > 0;
  }

  public findCategories(): Promise<TreeCategoryRecord[]> {
    return this.db.category.findMany({ include: treeCategoryInclude, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
  }

  public findUncategorizedBooks(): Promise<BookRecord[]> {
    return this.db.book.findMany({ where: { categoryId: null }, include: bookInclude, orderBy: [{ title: 'asc' }, { id: 'asc' }] });
  }

  public findGraphNodes(): Promise<GraphNodeRecord[]> {
    return this.db.treeNode.findMany({ include: treeNodeInclude, orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }] });
  }

  public findGraphRelations() {
    return this.db.graphRelation.findMany({ orderBy: { createdAt: 'asc' } });
  }

  public findUserById(id: string) {
    return this.db.user.findUnique({ where: { id }, select: { id: true } });
  }

  public createSearchHistory(userId: string, keyword: string): Promise<unknown> {
    return this.db.searchHistory.create({ data: { userId, query: keyword } });
  }

  private bookWriteData(input: BookWriteInput) {
    return {
      title: input.title,
      summary: input.summary ?? null,
      isbn: input.isbn ?? null,
      publishedAt: input.publishedAt ? new Date(input.publishedAt) : null,
      pageCount: input.pageCount ?? null,
      coverImageUrl: input.coverImageUrl ?? null,
      availableCopies: input.availableCopies,
      totalCopies: input.totalCopies,
      author: { create: { name: input.authorName } },
      publisher: input.publisherName ? { connectOrCreate: { where: { name: input.publisherName }, create: { name: input.publisherName } } } : { disconnect: true },
      category: input.categorySlug ? { connect: { slug: input.categorySlug } } : { disconnect: true },
    };
  }
}
