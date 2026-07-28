import type { BookRecord, CatalogRepository, GraphNodeRecord, TreeCategoryRecord } from './catalog.repository.js';
import type { BookListQuery, BookWriteInput, SearchBody } from './catalog.schemas.js';
import { HttpError } from '../lib/http-error.js';

type BookDto = {
  id: string;
  isbn: string | null;
  title: string;
  summary: string | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
  pageCount: number | null;
  languageCode: string;
  format: string;
  availableCopies: number;
  totalCopies: number;
  author: { id: string; name: string };
  publisher: { id: string; name: string } | null;
  category: { id: string; name: string; slug: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type CategoryTreeNode = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  children: CategoryTreeNode[];
  books: BookDto[];
};

function toBookDto(book: BookRecord): BookDto {
  return {
    id: book.id,
    isbn: book.isbn,
    title: book.title,
    summary: book.summary,
    coverImageUrl: book.coverImageUrl,
    publishedAt: book.publishedAt?.toISOString() ?? null,
    pageCount: book.pageCount,
    languageCode: book.languageCode,
    format: book.format,
    availableCopies: book.availableCopies,
    totalCopies: book.totalCopies,
    author: { id: book.author.id, name: book.author.name },
    publisher: book.publisher === null ? null : { id: book.publisher.id, name: book.publisher.name },
    category: book.category === null ? null : { id: book.category.id, name: book.category.name, slug: book.category.slug },
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
  };
}

export function buildCategoryTree(categories: TreeCategoryRecord[]): CategoryTreeNode[] {
  const nodes = new Map<string, CategoryTreeNode>();
  const roots: CategoryTreeNode[] = [];

  for (const category of categories) {
    nodes.set(category.id, {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      children: [],
      books: category.books.map(toBookDto),
    });
  }
  for (const category of categories) {
    const node = nodes.get(category.id);
    if (node === undefined) continue;
    const parent = category.parentId === null ? undefined : nodes.get(category.parentId);
    if (parent === undefined || parent === node) roots.push(node);
    else parent.children.push(node);
  }
  return roots;
}

function toGraphNode(node: GraphNodeRecord) {
  return {
    id: node.id,
    label: node.label,
    type: node.type,
    parentId: node.parentId,
    category: node.category === null ? null : { id: node.category.id, name: node.category.name, slug: node.category.slug },
    book: node.book === null ? null : toBookDto(node.book),
    metadata: node.metadata,
  };
}

export class CatalogService {
  public constructor(private readonly repository: CatalogRepository) {}

  public async listBooks(query: BookListQuery) {
    const { books, total } = await this.repository.findBooks(query);
    return {
      items: books.map(toBookDto),
      pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
    };
  }

  public async getBook(id: string) {
    const book = await this.repository.findBookById(id);
    if (book === null) throw new HttpError(404, 'BOOK_NOT_FOUND', '도서를 찾을 수 없습니다.');
    return toBookDto(book);
  }

  public async createBook(input: BookWriteInput) {
    return toBookDto(await this.repository.createBook(input));
  }

  public async updateBook(id: string, input: BookWriteInput) {
    const book = await this.repository.updateBook(id, input);
    if (book === null) throw new HttpError(404, 'BOOK_NOT_FOUND', '도서를 찾을 수 없습니다.');
    return toBookDto(book);
  }

  public async deleteBook(id: string) {
    if (!(await this.repository.deleteBook(id))) throw new HttpError(404, 'BOOK_NOT_FOUND', '도서를 찾을 수 없습니다.');
    return { deleted: true };
  }

  public async getCategories() {
    return buildCategoryTree(await this.repository.findCategories());
  }

  public async getTree() {
    const [categories, uncategorizedBooks] = await Promise.all([
      this.repository.findCategories(),
      this.repository.findUncategorizedBooks(),
    ]);
    return {
      id: 'library',
      type: 'ROOT',
      label: 'Library',
      categories: buildCategoryTree(categories),
      books: uncategorizedBooks.map(toBookDto),
    };
  }

  public async getGraph() {
    const [nodes, edges] = await Promise.all([this.repository.findGraphNodes(), this.repository.findGraphRelations()]);
    return {
      nodes: nodes.map(toGraphNode),
      edges: edges.map((edge) => ({
        id: edge.id,
        sourceNodeId: edge.sourceNodeId,
        targetNodeId: edge.targetNodeId,
        type: edge.type,
        weight: edge.weight === null ? null : Number(edge.weight),
        metadata: edge.metadata,
      })),
    };
  }

  public async search(input: SearchBody) {
    if (input.userId !== undefined) {
      const user = await this.repository.findUserById(input.userId);
      if (user === null) throw new HttpError(404, 'USER_NOT_FOUND', '사용자를 찾을 수 없습니다.');
      await this.repository.createSearchHistory(user.id, input.keyword);
    }
    return this.listBooks({ q: input.keyword, sort: 'title', order: 'asc', page: 1, limit: 20 });
  }
}
